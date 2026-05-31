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
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { CreateChannelService } from "./create.js";

const mockedChannelRepository = {
  save: vi.fn(),
  saveMany: vi.fn(),
  find: vi.fn(),
  findById: vi.fn(),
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
  });
});
