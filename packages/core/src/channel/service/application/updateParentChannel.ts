import { Cat, type Option, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import { ChannelAuthorizer } from "#/channel/model/authorize.js";
import type { ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { MoveChannelDomainService } from "#/channel/service/domain/moveChannel.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class UpdateParentChannelService {
  readonly #channelRepository: ChannelRepository;
  readonly #moveChannelDomainService: MoveChannelDomainService;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
    this.#moveChannelDomainService = new MoveChannelDomainService(
      channelRepository,
    );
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
            ChannelAuthorizer.authorize(args.actor, {
              type: "channel",
              action: "changeParent",
              channel,
            }),
          ),
        ),
      )
      .runWith(({ channel }) =>
        this.#moveChannelDomainService
          .handle(channel, args.actor, args.newParentChannelId)
          .then(Result.map(() => [])),
      )
      .runWith(({ channel }) =>
        this.#channelRepository.save(channel).then(Result.map(() => [])),
      )
      .finish(() => undefined);
  }
}
