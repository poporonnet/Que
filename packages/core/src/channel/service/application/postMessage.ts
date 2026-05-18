import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import type { AccountId } from "#/account/model/account.js";
import type { ChannelId } from "#/channel/model/channel.js";
import { Message } from "#/channel/model/message.js";
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class PostMessageService {
  readonly #idGenerator: SnowflakeIdGenerator;
  readonly #messageRepository: MessageRepository;

  constructor(
    idGenerator: SnowflakeIdGenerator,
    messageRepository: MessageRepository,
  ) {
    this.#idGenerator = idGenerator;
    this.#messageRepository = messageRepository;
  }

  handle(args: {
    actor: AccountId;
    channelId: ChannelId;
    text: string;
  }): PromiseResult<Error, Message> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM(
        "message",
        Promise.resolve(
          Message.new({
            id: this.#idGenerator.encodeWithBase32<Message>(),
            actor: args.actor,
            authorId: args.actor,
            channelId: args.channelId,
            text: args.text,
          }),
        ),
      )
      .runWith(({ message }) =>
        this.#messageRepository.save(message).then(Result.map(() => [])),
      )
      .finish(({ message }) => message);
  }
}
