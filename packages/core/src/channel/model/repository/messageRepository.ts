import type { Option } from "@mikuroxina/mini-fn";
import type { PromiseResult } from "#/types/miniFn.js";
import type { ChannelId } from "../channel.js";
import type { Message, MessageId } from "../message.js";

/**
 * before/afterは両方同時に指定できない
 */
export interface MessageCursor {
  cursor: Option.Option<{ before: MessageId } | { after: MessageId }>;
  limit: Option.Option<number>;
}

export interface MessageRepository {
  /**
   * メッセージを新規作成または更新する
   * @param message 更新または新規作成するメッセージ
   */
  save(message: Message): PromiseResult<Error, Message>;

  /**
   * チャンネルIDでメッセージを検索する
   * @param channelId チャンネルのID
   * @param cursor カーソル
   */
  findByChannelId(
    channelId: ChannelId,
    cursor: MessageCursor,
  ): PromiseResult<Error, Message[]>;

  /**
   * メッセージIDでメッセージを取得する
   * @param messageId 取得するメッセージのID
   */
  findById(messageId: MessageId): PromiseResult<Error, Message>;

  /**
   * メッセージを削除する
   * @param messageId 削除するメッセージのID
   */
  delete(messageId: MessageId): PromiseResult<Error, void>;
}
