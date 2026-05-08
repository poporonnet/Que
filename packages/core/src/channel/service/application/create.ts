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
      .addM(
        "ancestorChannels",
        Option.isSome(args.parentChannelId)
          ? this.#channelRepository.findAncestorsById(
              Option.unwrap(args.parentChannelId),
            )
          : Promise.resolve(Result.ok([])),
      )
      .addMWith("channel", async ({ id, ancestorChannels }) => {
        // Note: parentが指定されていてancestorChannelsが空の場合は親チャンネルが見つからなかったとみなす
        if (
          Option.isSome(args.parentChannelId) &&
          ancestorChannels.length === 0
        ) {
          return Result.err(new Error("Parent channel not found"));
        }
        return Channel.new({
          ...args,
          id,
          ancestors: ancestorChannels.map((c) => c.getId()),
        });
      })
      .addMWith("result", ({ channel }) =>
        this.#channelRepository.save(channel),
      )
      .finish(({ result }) => result);
  }
}
