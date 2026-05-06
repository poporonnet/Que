import type { Option } from "@mikuroxina/mini-fn";
import type { PromiseResult } from "#/types/minifn.js";
import type { ChannelId } from "../channel.js";
import type { Message, MessageId } from "../message.js";

/**
 * before/afterは両方同時に指定できない
 */
export interface MessageCursor {
  cursor: Option.Option<
    { before: MessageId; after: never } | { before: never; after: MessageId }
  >;
  limit: Option.Option<number>;
}

export interface MessageRepository {
  /**
   * メッセージを新規作成または更新する
   * @param message 更新または新規作成するメッセージ
   */
  save(message: Message): PromiseResult<Error, void>;

  /**
   * チャンネルIDでメッセージを検索する
   * @param channelId チャンネルのID
   * @param cursor カーソル
   */
  findByChannelId(
    channelId: ChannelId,
    cursor: MessageCursor,
  ): PromiseResult<Error, Message[]>;
}
