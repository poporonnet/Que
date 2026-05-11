import {
  Cat,
  Promise as MiniFnPromise,
  Option,
  Result,
} from "@mikuroxina/mini-fn";
import type { SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import type { AccountId } from "#/account/model/account.js";
import { Channel, type ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class CreateChannelService {
  readonly #idGenerator: SnowflakeIdGenerator;
  readonly #channelRepository: ChannelRepository;

  constructor(
    idGenerator: SnowflakeIdGenerator,
    channelRepository: ChannelRepository,
  ) {
    this.#idGenerator = idGenerator;
    this.#channelRepository = channelRepository;
  }

  async handle(args: {
    actor: AccountId;
    name: string;
    topic: string;
    parentChannelId: Option.Option<ChannelId>;
  }): PromiseResult<Error, Channel> {
    const monad = MiniFnPromise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM(
        "id",
        Promise.resolve(
          Result.ok(this.#idGenerator.encodeWithBase32<Channel>()),
        ),
      )
      .addMWith(
        "ancestorChannels",
        (_) =>
          Cat.cat(args.parentChannelId).feed(
            Option.mapOr<PromiseResult<Error, Channel[]>>(
              Promise.resolve(Result.ok([])),
            )((id: ChannelId) => this.#channelRepository.findAncestorsById(id)),
          ).value,
      )
      .addMWith("channel", ({ id, ancestorChannels }) =>
        Promise.resolve(
          Channel.new({
            ...args,
            id,
            ancestors: Option.mapOr<ChannelId[]>([])(
              // Note: ancestorChannelsは親チャンネルの祖先を取ったものだが，findAncestorsByIdは親チャンネルを含まないので手動でくっつける
              (parentId: ChannelId) => [
                parentId,
                ...ancestorChannels.map((c) => c.getId()),
              ],
            )(args.parentChannelId),
          }),
        ),
      )
      .addMWith("result", ({ channel }) =>
        this.#channelRepository.save(channel),
      )
      .finish(({ result }) => result);
  }
}
