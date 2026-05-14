import { Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class UpdateChannelNameService {
  readonly #channelRepository: ChannelRepository;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
  }

  handle(args: {
    actor: AccountId;
    channelId: ChannelId;
    newName: string;
  }): PromiseResult<Error, void> {
    return this.#channelRepository
      .findById(args.channelId)
      .then(
        Result.andThen((channel) =>
          Result.map(() => channel)(
            channel.updateName(args.actor, args.newName),
          ),
        ),
      )
      .then(
        Result.asyncAndThen((channel) =>
          this.#channelRepository
            .save(channel)
            .then(Result.map(() => undefined)),
        ),
      );
  }
}
