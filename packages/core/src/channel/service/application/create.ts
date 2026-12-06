import { Cat, Option, Promise, Result } from "@mikuroxina/mini-fn";
import type { SnowflakeIdGenerator } from "@poporonnet/snowflakegen";
import type { AccountId } from "#/account/model/account.js";
import { ChannelModuleAuthorizer } from "#/channel/model/authorize.js";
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
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM(
        "id",
        Promise.resolve(
          Result.ok(this.#idGenerator.encodeWithBase32<Channel>()),
        ),
      )
      .when(
        () => Option.isSome(args.parentChannelId),
        () =>
          this.#channelRepository
            .findById(Option.unwrap(args.parentChannelId))
            .then(
              Result.andThen((parent) =>
                parent.isArchived()
                  ? Result.err(new Error("Parent channel is archived"))
                  : Result.ok([]),
              ),
            ),
      )
      .addMWith(
        "ancestorIds",
        () =>
          Cat.cat(args.parentChannelId).feed(
            Option.mapOr<PromiseResult<Error, ChannelId[]>>(
              Promise.resolve(Result.ok([])),
            )((parentId: ChannelId) =>
              // Note: findAncestorsByIdは親チャンネル自身を含まないので先頭に付け足す
              this.#channelRepository
                .findAncestorsById(parentId)
                .then(
                  Result.map((ancestors) => [
                    parentId,
                    ...ancestors.map((ancestor) => ancestor.getId()),
                  ]),
                ),
            ),
          ).value,
      )
      .addMWith("channel", ({ id, ancestorIds }) =>
        Promise.resolve(
          Channel.new({
            ...args,
            id,
            ancestors: ancestorIds,
          }),
        ),
      )
      .runWith(({ channel }) =>
        monad.map(() => [])(
          Promise.resolve(
            ChannelModuleAuthorizer.authorize(args.actor, "create", {
              type: "channel",
              channel,
            }),
          ),
        ),
      )
      .addMWith("result", ({ channel }) =>
        this.#channelRepository.save(channel),
      )
      .finish(({ result }) => result);
  }
}
