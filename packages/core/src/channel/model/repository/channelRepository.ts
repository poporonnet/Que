import type { Option } from "@mikuroxina/mini-fn";
import type { PromiseResult } from "#/types/miniFn.js";
import type { Channel, ChannelId } from "../channel.js";

export interface ChannelRepository {
  /**
   * チャンネルを新規作成または更新する
   * @param channel 更新または新規作成するチャンネル
   */
  save(channel: Channel): PromiseResult<Error, Channel>;

  /**
   * チャンネルを取得する
   * @param parentChannelId 親チャンネルのid。noneの場合はルートチャンネルから取得する
   * @param depth 取得するチャンネルの深さ。noneの場合は全チャンネルを取得する
   */
  find(
    parentChannelId: Option.Option<ChannelId>,
    depth: Option.Option<number>,
  ): PromiseResult<Error, Channel[]>;

  /**
   * 複数のチャンネルを一括で新規作成または更新する
   * @param channels 更新または新規作成するチャンネルの配列
   */
  saveMany(channels: Channel[]): PromiseResult<Error, Channel[]>;

  /**
   * チャンネルをIDで取得する
   * @param channelId 取得するチャンネルのid
   */
  findById(channelId: ChannelId): PromiseResult<Error, Channel>;

  /**
   * あるチャンネルの祖先をすべて取得する(自分自身は含まない)
   * @param channelId 起点となるチャンネルのid
   */
  findAncestorsById(channelId: ChannelId): PromiseResult<Error, Channel[]>;

  /**
   * 名前が一致するチャンネルをすべて取得する。該当がなければ空配列
   * @param name チャンネル名
   */
  findByName(name: string): PromiseResult<Error, Channel[]>;
}
