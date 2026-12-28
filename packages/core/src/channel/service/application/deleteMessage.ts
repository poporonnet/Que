import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import { ChannelModuleAuthorizer } from "#/channel/model/authorize.js";
import type { ChannelId } from "#/channel/model/channel.js";
import type { MessageId } from "#/channel/model/message.js";
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import type { DeleteMessageDomainService } from "#/channel/service/domain/deleteMessage.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DeleteMessageService {
  readonly #messageRepository: MessageRepository;
  readonly #deleteMessageDomainService: DeleteMessageDomainService;

  constructor(
    messageRepository: MessageRepository,
    deleteMessageDomainService: DeleteMessageDomainService,
  ) {
    this.#messageRepository = messageRepository;
    this.#deleteMessageDomainService = deleteMessageDomainService;
  }

  handle(args: {
    actor: AccountId;
    channelId: ChannelId;
    messageId: MessageId;
  }): PromiseResult<Error, void> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("message", this.#messageRepository.findById(args.messageId))
      .runWith(({ message }) =>
        Promise.resolve(
          message.getChannelId() === args.channelId
            ? Result.ok([])
            : Result.err(new Error("Message not found")),
        ),
      )
      .runWith(({ message }) =>
        monad.map(() => [])(
          Promise.resolve(
            ChannelModuleAuthorizer.authorize(args.actor, "delete", {
              type: "message",
              message,
            }),
          ),
        ),
      )
      .runWith(({ message }) =>
        this.#deleteMessageDomainService
          .handle(message, args.actor)
          .then(Result.map(() => [])),
      )
      .runWith(({ message }) =>
        this.#messageRepository
          .delete(message.getId())
          .then(Result.map(() => [])),
      )
      .finish(() => undefined);
  }
}
