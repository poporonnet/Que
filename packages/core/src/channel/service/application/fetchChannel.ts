import { Cat, Option, Promise, Result } from "@mikuroxina/mini-fn";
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
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM(
        "parent",
        Option.mapOr<PromiseResult<Error, Channel | undefined>>(
          Promise.resolve(Result.ok(undefined)),
        )((parentId: ChannelId) => this.#channelRepository.findById(parentId))(
          args.parentChannelId,
        ),
      )
      .addMWith("channels", () =>
        this.#channelRepository.find(args.parentChannelId, args.depth),
      )
      .finish(({ channels }) => channels);
  }
}
