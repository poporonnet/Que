import { Result } from "@mikuroxina/mini-fn";
import type { ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class EnsureChannelNameUniqueDomainService {
  readonly #channelRepository: ChannelRepository;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
  }

  async handle(name: string, channelId: ChannelId): PromiseResult<Error, void> {
    const found = await this.#channelRepository.findByName(name);
    if (Result.isErr(found)) return found;

    const duplicated = Result.unwrap(found).some(
      (channel) => channel.getId() !== channelId,
    );
    if (duplicated) {
      return Result.err(new Error("Channel name is duplicated"));
    }
    return Result.ok(undefined);
  }
}
