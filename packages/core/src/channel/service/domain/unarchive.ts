import { Cat, Option, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { Channel } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class UnarchiveChannelDomainService {
  readonly #channelRepository: ChannelRepository;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
  }

  handle(channel: Channel, actor: AccountId): PromiseResult<Error, Channel[]> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM(
        "ancestors",
        this.#channelRepository.findAncestorsById(channel.getId()),
      )
      .runWith(({ ancestors }) =>
        Promise.resolve(
          ancestors.some((ancestor) => ancestor.isArchived())
            ? Result.err(new Error("Ancestor channel is archived"))
            : Result.ok([]),
        ),
      )
      .addMWith("descendants", () =>
        this.#channelRepository.find(
          Option.some(channel.getId()),
          Option.none(),
        ),
      )
      .addWith("targets", ({ descendants }) => [channel, ...descendants])
      .runWith(({ targets }) => {
        for (const target of targets) {
          target.unarchive(actor);
        }
        return Promise.resolve(Result.ok([]));
      })
      .finish(({ targets }) => targets);
  }
}
