import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { Message } from "#/channel/model/message.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DeleteMessageDomainService {
  readonly #channelRepository: ChannelRepository;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
  }

  handle(
    message: Message,
    actor: AccountId,
  ): PromiseResult<Error, void> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("channel", this.#channelRepository.findById(message.getChannelId()))
      .runWith(({ channel }) =>
        Promise.resolve(
          channel.isArchived()
            ? Result.err(new Error("Cannot delete message in archived channel"))
            : Result.ok([]),
        ),
      )
      .runWith(() =>
        Promise.resolve(message.delete(actor)).then(Result.map(() => [])),
      )
      .finish(() => undefined);
  }
}
