import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import type { AccountId } from "#/account/model/account.js";
import type { ChannelId } from "#/channel/model/channel.js";
import { Message } from "#/channel/model/message.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { MessageRepository } from "#/channel/model/repository/messageRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class PostMessageService {
  readonly #idGenerator: SnowflakeIdGenerator;
  readonly #channelRepository: ChannelRepository;
  readonly #messageRepository: MessageRepository;

  constructor(
    idGenerator: SnowflakeIdGenerator,
    channelRepository: ChannelRepository,
    messageRepository: MessageRepository,
  ) {
    this.#idGenerator = idGenerator;
    this.#channelRepository = channelRepository;
    this.#messageRepository = messageRepository;
  }

  handle(args: {
    actor: AccountId;
    channelId: ChannelId;
    text: string;
  }): PromiseResult<Error, Message> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("channel", this.#channelRepository.findById(args.channelId))
      .runWith(({ channel }) =>
        Promise.resolve(
          channel.isArchived()
            ? Result.err(new Error("Cannot post to an archived channel"))
            : Result.ok([]),
        ),
      )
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
