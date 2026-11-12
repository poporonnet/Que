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
import { Channel, type ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { FetchChannelService } from "./fetchChannel.js";

const idGenerator = new SnowflakeIdGenerator({
  clock: DefaultClock,
  epochSecond: 166985280n,
  workerId: 0,
});

const mockedChannelRepository = {
  save: vi.fn(),
  saveMany: vi.fn(),
  find: vi.fn(),
  findById: vi.fn(),
  findByName: vi.fn(),
  findAncestorsById: vi.fn(),
} as const satisfies MockedObject<ChannelRepository>;

const createChannel = (
  parentChannelId: Option.Option<ChannelId> = Option.none(),
) =>
  Channel.reconstruct({
    id: idGenerator.encodeWithBase32<Channel>(),
    name: "general",
    topic: "",
    parentChannelId,
    isArchived: false,
  });

describe("FetchChannelService", () => {
  beforeEach(() => vi.clearAllMocks());

  describe("fetchSingleChannel", () => {
    it("IDでチャンネルを取得できる", async () => {
      const channel = createChannel();
      const service = new FetchChannelService(mockedChannelRepository);

      mockedChannelRepository.findById.mockResolvedValue(Result.ok(channel));

      const result = await service.fetchSingleChannel({
        channelId: channel.getId(),
      });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toBe(channel);
      expect(mockedChannelRepository.findById).toHaveBeenCalledWith(
        channel.getId(),
      );
    });

    it("チャンネルが存在しない場合はエラーを返す", async () => {
      const service = new FetchChannelService(mockedChannelRepository);

      mockedChannelRepository.findById.mockResolvedValue(
        Result.err(new Error("not found")),
      );

      const result = await service.fetchSingleChannel({
        channelId: idGenerator.encodeWithBase32<Channel>(),
      });

      expect(Result.isErr(result)).toBe(true);
    });
  });

  describe("fetchChannelTree", () => {
    it("ルートチャンネルを一括取得できる", async () => {
      const channels = [createChannel(), createChannel()];
      const service = new FetchChannelService(mockedChannelRepository);

      mockedChannelRepository.find.mockResolvedValue(Result.ok(channels));

      const result = await service.fetchChannelTree({
        parentChannelId: Option.none(),
        depth: Option.none(),
      });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toHaveLength(2);
      expect(mockedChannelRepository.find).toHaveBeenCalledWith(
        Option.none(),
        Option.none(),
      );
    });

    it("親チャンネルと深さを指定して取得できる", async () => {
      const parentId = idGenerator.encodeWithBase32<Channel>();
      const child = createChannel(Option.some(parentId));
      const service = new FetchChannelService(mockedChannelRepository);

      mockedChannelRepository.findById.mockResolvedValue(
        Result.ok(createChannel()),
      );
      mockedChannelRepository.find.mockResolvedValue(Result.ok([child]));

      const result = await service.fetchChannelTree({
        parentChannelId: Option.some(parentId),
        depth: Option.some(2),
      });

      expect(Result.isOk(result)).toBe(true);
      expect(mockedChannelRepository.find).toHaveBeenCalledWith(
        Option.some(parentId),
        Option.some(2),
      );
    });

    it("指定した親チャンネルが存在しない場合はエラーを返す", async () => {
      const parentId = idGenerator.encodeWithBase32<Channel>();
      const service = new FetchChannelService(mockedChannelRepository);

      mockedChannelRepository.findById.mockResolvedValue(
        Result.err(new Error("Channel not found")),
      );

      const result = await service.fetchChannelTree({
        parentChannelId: Option.some(parentId),
        depth: Option.none(),
      });

      expect(Result.isErr(result)).toBe(true);
      expect(mockedChannelRepository.find).not.toHaveBeenCalled();
    });

    it("ルートチャンネルが1つも存在しない場合は空配列を返す", async () => {
      const service = new FetchChannelService(mockedChannelRepository);

      mockedChannelRepository.find.mockResolvedValue(Result.ok([]));

      const result = await service.fetchChannelTree({
        parentChannelId: Option.none(),
        depth: Option.none(),
      });

      expect(Result.isOk(result)).toBe(true);
      expect(Result.unwrap(result)).toHaveLength(0);
    });

    it("リポジトリのエラーが伝播する", async () => {
      const service = new FetchChannelService(mockedChannelRepository);

      mockedChannelRepository.find.mockResolvedValue(
        Result.err(new Error("DB error")),
      );

      const result = await service.fetchChannelTree({
        parentChannelId: Option.none(),
        depth: Option.none(),
      });

      expect(Result.isErr(result)).toBe(true);
    });
  });
});
