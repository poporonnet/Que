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
import { CreateChannelService } from "./create.js";

const mockedChannelRepository = {
  save: vi.fn(),
  saveMany: vi.fn(),
  find: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAncestorsById: vi.fn(),
} as const satisfies MockedObject<ChannelRepository>;

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

describe("CreateChannelService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("チャンネルを作成できる", async () => {
    const service = new CreateChannelService(
      idGenerator,
      mockedChannelRepository,
    );

    const args = {
      actor: idGenerator.encodeWithBase32<Account>(),
      name: "general",
      topic: "",
      parentChannelId: Option.none(),
    };

    mockedChannelRepository.save.mockImplementation((channel) =>
      Promise.resolve(Result.ok(channel)),
    );

    const result = await service.handle(args);
    expect(Result.isOk(result)).toBe(true);

    const savedChannel = mockedChannelRepository.save.mock.calls[0][0];
    expect(savedChannel.getName()).toBe(args.name);
    expect(savedChannel.getTopic()).toBe(args.topic);
    expect(savedChannel.getParentChannelId()).toEqual(args.parentChannelId);
    expect(mockedChannelRepository.findById).not.toHaveBeenCalled();
  });

  it("指定した親チャンネルの下に作成できる", async () => {
    const parent = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "parent",
      topic: "",
      parentChannelId: Option.none(),
      isArchived: false,
    });
    const service = new CreateChannelService(
      idGenerator,
      mockedChannelRepository,
    );
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(parent));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(Result.ok([]));
    mockedChannelRepository.save.mockImplementation((channel) =>
      Promise.resolve(Result.ok(channel)),
    );

    const result = await service.handle({
      actor: idGenerator.encodeWithBase32<Account>(),
      name: "child",
      topic: "",
      parentChannelId: Option.some(parent.getId()),
    });

    expect(Result.isOk(result)).toBe(true);
    expect(mockedChannelRepository.findById).toHaveBeenCalledWith(
      parent.getId(),
    );
    expect(mockedChannelRepository.findAncestorsById).toHaveBeenCalledWith(
      parent.getId(),
    );
    expect(
      mockedChannelRepository.save.mock.calls[0][0].getParentChannelId(),
    ).toEqual(Option.some(parent.getId()));
  });

  it("親チャンネルがアーカイブ済みの場合は保存しない", async () => {
    const parent = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "parent",
      topic: "",
      parentChannelId: Option.none(),
      isArchived: true,
    });
    const service = new CreateChannelService(
      idGenerator,
      mockedChannelRepository,
    );
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(parent));

    const result = await service.handle({
      actor: idGenerator.encodeWithBase32<Account>(),
      name: "child",
      topic: "",
      parentChannelId: Option.some(parent.getId()),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe("Parent channel is archived");
    expect(mockedChannelRepository.findAncestorsById).not.toHaveBeenCalled();
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });

  it("親チャンネルが存在しない場合は保存しない", async () => {
    const parentId = idGenerator.encodeWithBase32<Channel>();
    const service = new CreateChannelService(
      idGenerator,
      mockedChannelRepository,
    );
    mockedChannelRepository.findById.mockResolvedValue(
      Result.err(new Error("Channel not found")),
    );

    const result = await service.handle({
      actor: idGenerator.encodeWithBase32<Account>(),
      name: "child",
      topic: "",
      parentChannelId: Option.some(parentId),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(mockedChannelRepository.findAncestorsById).not.toHaveBeenCalled();
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });

  it("5階層を超える場合は保存しない", async () => {
    const parent = Channel.reconstruct({
      id: idGenerator.encodeWithBase32<Channel>(),
      name: "parent",
      topic: "",
      parentChannelId: Option.none(),
      isArchived: false,
    });
    const service = new CreateChannelService(
      idGenerator,
      mockedChannelRepository,
    );
    mockedChannelRepository.findById.mockResolvedValue(Result.ok(parent));
    mockedChannelRepository.findAncestorsById.mockResolvedValue(
      Result.ok(
        Array.from({ length: 4 }, () =>
          Channel.reconstruct({
            id: idGenerator.encodeWithBase32<Channel>(),
            name: "ancestor",
            topic: "",
            parentChannelId: Option.none(),
            isArchived: false,
          }),
        ),
      ),
    );

    const result = await service.handle({
      actor: idGenerator.encodeWithBase32<Account>(),
      name: "child",
      topic: "",
      parentChannelId: Option.some(parent.getId()),
    });

    expect(Result.isErr(result)).toBe(true);
    expect(Result.unwrapErr(result).message).toBe(
      "Channel depth exceeds maximum (5)",
    );
    expect(mockedChannelRepository.save).not.toHaveBeenCalled();
  });
});
