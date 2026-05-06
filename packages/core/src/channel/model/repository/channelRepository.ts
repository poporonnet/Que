import type { Option } from "@mikuroxina/mini-fn";
import type { PromiseResult } from "#/types/minifn.js";
import type { Channel, ChannelId } from "../channel.js";

export interface ChannelRepository {
  /**
   * チャンネルを新規作成または更新する
   * @param channel 更新または新規作成するチャンネル
   */
  save(channel: Channel): PromiseResult<Error, void>;

  /**
   * チャンネルを取得する
   * @param parentChannelId 親チャンネルのid。noneの場合はルートチャンネルから取得する
   * @param depth 取得するチャンネルの深さ。noneの場合は全チャンネルを取得する
   */
  find(
    parentChannelId: Option.Option<ChannelId>,
    depth: Option.Option<number>,
  ): PromiseResult<Error, Channel[]>;
}
