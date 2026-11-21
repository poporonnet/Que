import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import { ChannelModuleAuthorizer } from "#/channel/model/authorize.js";
import type { ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { EnsureChannelNameUniqueDomainService } from "#/channel/service/domain/ensureChannelNameUnique.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class UpdateChannelNameService {
  readonly #channelRepository: ChannelRepository;
  readonly #ensureChannelNameUnique: EnsureChannelNameUniqueDomainService;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
    this.#ensureChannelNameUnique = new EnsureChannelNameUniqueDomainService(
      channelRepository,
    );
  }

  handle(args: {
    actor: AccountId;
    channelId: ChannelId;
    newName: string;
  }): PromiseResult<Error, string> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("channel", this.#channelRepository.findById(args.channelId))
      .runWith(({ channel }) =>
        monad.map(() => [])(
          Promise.resolve(
            ChannelModuleAuthorizer.authorize(args.actor, "updateName", {
              type: "channel",
              channel,
            }),
          ),
        ),
      )
      .runWith(({ channel }) =>
        Promise.resolve(
          channel.isArchived()
            ? Result.err(new Error("Channel is archived"))
            : Result.ok([]),
        ),
      )
      .runWith(({ channel }) =>
        this.#ensureChannelNameUnique
          .handle(args.newName, channel.getId())
          .then(Result.map(() => [])),
      )
      .runWith(({ channel }) =>
        Promise.resolve(channel.updateName(args.actor, args.newName)).then(
          Result.map(() => []),
        ),
      )
      .runWith(({ channel }) =>
        this.#channelRepository.save(channel).then(Result.map(() => [])),
      )
      .finish(({ channel }) => channel.getName());
  }
}
