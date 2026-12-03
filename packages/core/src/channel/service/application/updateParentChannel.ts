import { Cat, Option, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import { ChannelModuleAuthorizer } from "#/channel/model/authorize.js";
import type { Channel, ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { MoveChannelDomainService } from "#/channel/service/domain/moveChannel.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class UpdateParentChannelService {
  readonly #channelRepository: ChannelRepository;
  readonly #moveChannelDomainService: MoveChannelDomainService;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
    this.#moveChannelDomainService = new MoveChannelDomainService();
  }

  handle(args: {
    actor: AccountId;
    channelId: ChannelId;
    newParentChannelId: Option.Option<ChannelId>;
  }): PromiseResult<Error, void> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("channel", this.#channelRepository.findById(args.channelId))
      .runWith(({ channel }) =>
        monad.map(() => [])(
          Promise.resolve(
            ChannelModuleAuthorizer.authorize(args.actor, "changeParent", {
              type: "channel",
              channel,
            }),
          ),
        ),
      )
      .addMWith(
        "newParent",
        async (): PromiseResult<Error, Option.Option<Channel>> => {
          if (Option.isNone(args.newParentChannelId)) {
            return Result.ok(Option.none());
          }
          return this.#channelRepository
            .findById(Option.unwrap(args.newParentChannelId))
            .then(Result.map(Option.some))
            .then(
              Result.mapErr((error: Error) =>
                error.message === "Channel not found"
                  ? new Error("Parent channel is not found")
                  : error,
              ),
            );
        },
      )
      .addMWith("ancestors", async (): PromiseResult<Error, Channel[]> => {
        if (Option.isNone(args.newParentChannelId)) {
          return Result.ok([]);
        }
        return this.#channelRepository.findAncestorsById(
          Option.unwrap(args.newParentChannelId),
        );
      })
      .addMWith("descendants", ({ channel }) =>
        this.#channelRepository.find(
          Option.some(channel.getId()),
          Option.none(),
        ),
      )
      .runWith(async ({ channel, newParent, ancestors, descendants }) =>
        Result.map(() => [])(
          this.#moveChannelDomainService.handle(
            channel,
            args.actor,
            newParent,
            ancestors,
            descendants,
          ),
        ),
      )
      .runWith(({ channel }) =>
        this.#channelRepository.save(channel).then(Result.map(() => [])),
      )
      .finish(() => undefined);
  }
}
