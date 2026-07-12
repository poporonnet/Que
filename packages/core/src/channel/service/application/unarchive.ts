import { Cat, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import { ChannelAuthorizer } from "#/channel/model/authorize.js";
import type { Channel, ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { UnarchiveChannelDomainService } from "#/channel/service/domain/unarchive.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class UnarchiveChannelService {
  readonly #channelRepository: ChannelRepository;
  readonly #unarchiveChannelDomainService: UnarchiveChannelDomainService;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
    this.#unarchiveChannelDomainService = new UnarchiveChannelDomainService(
      channelRepository,
    );
  }

  handle(
    actor: AccountId,
    channelId: ChannelId,
  ): PromiseResult<Error, Channel> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .addM("channel", this.#channelRepository.findById(channelId))
      .runWith(({ channel }) =>
        monad.map(() => [])(
          Promise.resolve(
            ChannelAuthorizer.authorize(actor, {
              type: "channel",
              action: "unarchive",
              channel,
            }),
          ),
        ),
      )
      .addMWith("targets", ({ channel }) =>
        this.#unarchiveChannelDomainService.handle(channel, actor),
      )
      .runWith(({ targets }) =>
        this.#channelRepository.saveMany(targets).then(Result.map(() => [])),
      )
      .finish(({ channel }) => channel);
  }
}
