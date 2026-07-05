import type { Option } from "@mikuroxina/mini-fn";
import type { Channel, ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class FetchChannelService {
  readonly #channelRepository: ChannelRepository;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
  }

  fetchSingleChannel(args: {
    channelId: ChannelId;
  }): PromiseResult<Error, Channel> {
    return this.#channelRepository.findById(args.channelId);
  }

  fetchChannelTree(args: {
    parentChannelId: Option.Option<ChannelId>;
    depth: Option.Option<number>;
  }): PromiseResult<Error, Channel[]> {
    return this.#channelRepository.find(args.parentChannelId, args.depth);
  }

  fetchAncestors(args: {
    channelId: ChannelId;
  }): PromiseResult<Error, Channel[]> {
    return this.#channelRepository.findAncestorsById(args.channelId);
  }
}
