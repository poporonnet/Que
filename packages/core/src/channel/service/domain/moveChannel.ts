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
        Option.mapOr(
          Promise.resolve(Result.ok([])) as PromiseResult<Error, Channel[]>,
        )((parentId: ChannelId) =>
          this.#channelRepository.findAncestorsById(parentId),
        )(newParentChannelId),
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
