import { Cat, Option, Promise, Result } from "@mikuroxina/mini-fn";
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
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .runWith(async () =>
        Option.isSome(newParentChannelId) &&
        Option.unwrap(newParentChannelId) === channel.getId()
          ? Result.err(new Error("Cannot set channel itself as parent"))
          : Result.ok([]),
      )
      .when(
        () => Option.isSome(newParentChannelId),
        () =>
          this.#channelRepository
            .findById(Option.unwrap(newParentChannelId))
            .then(
              Result.andThen((parent: Channel) =>
                parent.isArchived()
                  ? Result.err(new Error("Parent channel is archived"))
                  : Result.ok([]),
              ),
            ),
      )
      .addMWith("ancestors", async () =>
        Option.mapOr<PromiseResult<Error, Channel[]>>(
          Promise.resolve(Result.ok([])),
        )(this.#channelRepository.findAncestorsById)(newParentChannelId),
      )
      .runWith(async ({ ancestors }) =>
        ancestors.length > 4
          ? Result.err(new Error("Channel depth exceeds maximum (5)"))
          : Result.ok([]),
      )
      .runWith(async ({ ancestors }) =>
        ancestors.some((ancestor) => ancestor.getId() === channel.getId())
          ? Result.err(new Error("Cannot set a descendant channel as parent"))
          : Result.ok([]),
      )
      .addMWith("result", async () =>
        channel.changeParent(actor, newParentChannelId),
      )
      .finish(({ result }) => result);
  }
}
