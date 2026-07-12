import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import { ChannelAuthorizer } from "#/channel/model/authorize.js";
import type { ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class UpdateChannelNameService {
  readonly #channelRepository: ChannelRepository;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
  }

  handle(args: {
    actor: AccountId;
    channelId: ChannelId;
    newName: string;
  }): PromiseResult<Error, void> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("channel", this.#channelRepository.findById(args.channelId))
      .runWith(({ channel }) =>
        monad.map(() => [])(
          Promise.resolve(
            ChannelAuthorizer.authorize(args.actor, {
              type: "channel",
              action: "updateName",
              channel,
            }),
          ),
        ),
      )
      .runWith(({ channel }) =>
        Promise.resolve(channel.updateName(args.actor, args.newName)).then(
          Result.map(() => []),
        ),
      )
      .runWith(({ channel }) =>
        this.#channelRepository.save(channel).then(Result.map(() => [])),
      )
      .finish(() => undefined);
  }
}
