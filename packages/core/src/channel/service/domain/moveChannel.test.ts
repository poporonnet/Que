import { Option, Result } from "@mikuroxina/mini-fn";
import { DefaultClock, SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import {
  beforeEach,
  describe,
  expect,
  it,
  type MockedObject,
  vi,
} from "vitest";
import type { Account } from "#/account/model/account.js";
import { Channel } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { MoveChannelDomainService } from "./moveChannel.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const ACTOR = idGenerator.encodeWithBase32<Account>();

const mockedChannelRepository = {
  save: vi.fn(),
  saveMany: vi.fn(),
  find: vi.fn(),
  findById: vi.fn(),
  findAncestorsById: vi.fn(),
} as const satisfies MockedObject<ChannelRepository>;

const service = new MoveChannelDomainService(mockedChannelRepository);

function makeChannel(): Channel {
  return Result.unwrap(
    Channel.new({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "general",
      topic: "",
      actor: ACTOR,
      parentChannelId: Option.none(),
      ancestors: [],
    }),
  );
}

function makeAncestors(count: number): Channel[] {
  return Array.from({ length: count }, () =>
    Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "ancestor",
      topic: "",
      parentChannelId: Option.none(),
      isArchived: false,
    }),
  );
}

describe("MoveChannelDomainService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedChannelRepository.find.mockResolvedValue(Result.ok([]));
  });

  it("トップレベルに移動できる", async () => {
    const channel = makeChannel();

    const result = await service.handle(channel, ACTOR, Option.none());

    expect(Result.isOk(result)).toBe(true);
    expect(Option.isNone(channel.getParentChannelId())).toBe(true);
    expect(mockedChannelRepository.findById).not.toHaveBeenCalled();
  });

  it("別の親チャンネルに移動できる", async () => {
    const channel = makeChannel();
    const newParent = makeChannel();
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(newParent));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(Result.ok([]));

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent.getId()),
    );

    expect(Result.isOk(result)).toBe(true);
    expect(channel.getParentChannelId()).toEqual(
      Option.some(newParent.getId()),
    );
  });

  it("移動後に positionChanged イベントが発行される", async () => {
    const channel = makeChannel();
    channel.pullEvents();
    const newParent = makeChannel();
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(newParent));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(Result.ok([]));

    await service.handle(channel, ACTOR, Option.some(newParent.getId()));

    const events = channel.pullEvents();
    expect(events).toHaveLength(1);
    expect(events[0].eventName).toBe("channel.position.changed");
  });

  it("移動先の親チャンネルがアーカイブ済みの場合はエラーになる", async () => {
    const channel = makeChannel();
    const archivedParent = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "archived",
      topic: "",
      parentChannelId: Option.none(),
      isArchived: true,
    });
    mockedChannelRepository.findById.mockResolvedValue(
      Result.ok(archivedParent),
    );

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(archivedParent.getId()),
    );

    expect(Result.isErr(result)).toBe(true);
  });

  it("移動先の親チャンネルが存在しない場合はエラーになる", async () => {
    const channel = makeChannel();
    const newParentId = idGenerator.encodeWithBase32<Channel>();
    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParentId),
    );

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe(
      "Parent channel is not found",
    );
  });

  it("深さが最大(5)を超える場合はエラーになる", async () => {
    const channel = makeChannel();
    const newParent = makeChannel();
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(newParent));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok(makeAncestors(4)),
    );

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent.getId()),
    );

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe(
      "Channel depth exceeds maximum (5)",
    );
  });

  it("深さが最大(5)ちょうどの場合は移動できる", async () => {
    const channel = makeChannel();
    const newParent = makeChannel();
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(newParent));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok(makeAncestors(3)),
    );

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent.getId()),
    );

    expect(Result.isOk(result)).toBe(true);
  });

  it("子孫を含めると深さが最大(5)を超える場合はエラーになる", async () => {
    const channel = makeChannel();
    const child = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "child",
      topic: "",
      parentChannelId: Option.some(channel.getId()),
      isArchived: false,
    });
    const newParent = makeChannel();
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(newParent));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok(makeAncestors(3)),
    );
    mockedChannelRepository.find.mockResolvedValue(Result.ok([child]));

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent.getId()),
    );

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe(
      "Channel depth exceeds maximum (5)",
    );
  });

  it("子孫を含めて深さが最大(5)ちょうどの場合は移動できる", async () => {
    const channel = makeChannel();
    const child = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "child",
      topic: "",
      parentChannelId: Option.some(channel.getId()),
      isArchived: false,
    });
    const newParent = makeChannel();
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(newParent));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok(makeAncestors(2)),
    );
    mockedChannelRepository.find.mockResolvedValue(Result.ok([child]));

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParent.getId()),
    );

    expect(Result.isOk(result)).toBe(true);
  });

  it("自分自身を親に指定するとエラーになる", async () => {
    const channel = makeChannel();

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(channel.getId()),
    );

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.findById).not.toHaveBeenCalled();
  });

  it("自分を祖先に持つチャンネル(子孫)を親に指定するとエラーになる", async () => {
    const channel = makeChannel();
    const descendant = makeChannel();
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(descendant));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok([channel]),
    );

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(descendant.getId()),
    );

    expect(Result.isErr(result)).toBe(true);
  });

  it("findById がエラーを返した場合はエラーになる", async () => {
    const channel = makeChannel();
    const newParentId = idGenerator.encodeWithBase32<Channel>();
    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("repository error")),
    );

    const result = await service.handle(
      channel,
      ACTOR,
      Option.some(newParentId),
    );

    expect(Result.isErr(result)).toBe(true);
  });
});
