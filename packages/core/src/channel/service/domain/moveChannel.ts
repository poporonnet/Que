import {
  Cat,
  Promise as MiniFnPromise,
  Option,
  Result,
} from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { Channel, ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class MoveChannelDomainService {
  readonly #channelRepository: ChannelRepository;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
  }

  handle(
    channel: Channel,
    actor: AccountId,
    newParentChannelId: Option.Option<ChannelId>,
  ): PromiseResult<Error, void> {
    const monad = MiniFnPromise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM(
        "ancestors",
        Option.mapOr<PromiseResult<Error, Channel[]>>(
          Promise.resolve(Result.ok([])),
        )(this.#channelRepository.findAncestorsById)(newParentChannelId),
      )
      .runWith(async ({ ancestors }) =>
        ancestors.length > 4
          ? Result.err(new Error("Channel depth exceeds maximum (5)"))
          : Result.ok([]),
      )
      .addMWith("result", async () =>
        channel.changeParent(actor, newParentChannelId),
      )
      .finish(({ result }) => result);
  }
}
