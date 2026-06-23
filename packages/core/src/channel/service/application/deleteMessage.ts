import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { Message, MessageId } from "#/channel/model/message.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import { DeleteMessageDomainService } from "#/channel/service/domain/deleteMessage.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DeleteMessageService {
  readonly #messageRepository: MessageRepository;
  readonly #deleteMessageDomainService: DeleteMessageDomainService;

  constructor(
    messageRepository: MessageRepository,
    channelRepository: ChannelRepository,
  ) {
    this.#messageRepository = messageRepository;
    this.#deleteMessageDomainService = new DeleteMessageDomainService(
      channelRepository,
    );
  }
  handle(args: {
    actor: AccountId;
    messageId: MessageId;
  }): PromiseResult<Error, Message> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("message", this.#messageRepository.findById(args.messageId))
      .runWith(({ message }) =>
        this.#deleteMessageDomainService
          .handle(message, args.actor)
          .then(Result.map(() => [])),
      )
      .addMWith("result", ({ message }) =>
        this.#messageRepository.save(message),
      )
      .finish(({ result }) => result);
  }
}
