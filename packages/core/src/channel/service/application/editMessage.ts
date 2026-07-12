import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import { ChannelAuthorizer } from "#/channel/model/authorize.js";
import type { Message, MessageId } from "#/channel/model/message.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class EditMessageService {
  readonly #messageRepository: MessageRepository;
  readonly #channelRepository: ChannelRepository;

  constructor(
    messageRepository: MessageRepository,
    channelRepository: ChannelRepository,
  ) {
    this.#messageRepository = messageRepository;
    this.#channelRepository = channelRepository;
  }

  handle(args: {
    actor: AccountId;
    messageId: MessageId;
    newText: string;
  }): PromiseResult<Error, Message> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("message", this.#messageRepository.findById(args.messageId))
      .runWith(({ message }) =>
        monad.map(() => [])(
          Promise.resolve(
            ChannelAuthorizer.authorize(args.actor, {
              type: "message",
              action: "edit",
              message,
            }),
          ),
        ),
      )
      .addMWith("channel", ({ message }) =>
        this.#channelRepository.findById(message.getChannelId()),
      )
      .runWith(({ channel }) => {
        if (channel.isArchived()) {
          return Promise.resolve(
            Result.err(new Error("Cannot edit message in archived channel")),
          );
        }
        return Promise.resolve(Result.ok([]));
      })
      .runWith(({ message }) =>
        Promise.resolve(message.edit(args.newText)).then(Result.map(() => [])),
      )
      .addMWith("result", ({ message }) =>
        this.#messageRepository.save(message),
      )
      .finish(({ result }) => result);
  }
}
