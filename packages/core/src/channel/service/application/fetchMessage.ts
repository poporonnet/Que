import type { ChannelId } from "#/channel/model/channel.js";
import type { Message } from "#/channel/model/message.js";
import type {
  MessageCursor,
  MessageRepository,
} from "#/channel/model/repository/messageRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class FetchMessageService {
  readonly #messageRepository: MessageRepository;

  constructor(messageRepository: MessageRepository) {
    this.#messageRepository = messageRepository;
  }

  handle(args: {
    channelId: ChannelId;
    cursor: MessageCursor;
  }): PromiseResult<Error, Message[]> {
    return this.#messageRepository.findByChannelId(args.channelId, args.cursor);
  }
}
