import { Cat, Option, Promise, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { Channel, ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import type { PromiseResult } from "#/types/miniFn.js";

// Note: 移動するチャンネル自身からの深さ。子孫がなければ 0
const maxDescendantDepth = (
  rootId: ChannelId,
  descendants: readonly Channel[],
): number => {
  const childrenByParent = new Map<ChannelId, ChannelId[]>();
  for (const descendant of descendants) {
    const parentChannelId = descendant.getParentChannelId();
    if (Option.isNone(parentChannelId)) continue;
    const parentId = Option.unwrap(parentChannelId);
    const children = childrenByParent.get(parentId) ?? [];
    children.push(descendant.getId());
    childrenByParent.set(parentId, children);
  }

  let max = 0;
  const stack: { id: ChannelId; depth: number }[] = [{ id: rootId, depth: 0 }];
  const seen = new Set<ChannelId>();

  while (stack.length > 0) {
    const current = stack.pop();
    if (!current || seen.has(current.id)) continue;
    seen.add(current.id);
    max = Math.max(max, current.depth);

    for (const childId of childrenByParent.get(current.id) ?? []) {
      stack.push({ id: childId, depth: current.depth + 1 });
    }
  }

  return max;
};

export class MoveChannelDomainService {
  readonly #channelRepository: ChannelRepository;

  constructor(channelRepository: ChannelRepository) {
    this.#channelRepository = channelRepository;
  }

  handle(
    channel: Channel,
    actor: AccountId,
    newParentChannelId: Option.Option<ChannelId>,
  ): PromiseResult<Error, void> {
    const monad = Promise.monadT(Result.traversableMonad<Error>());

    return Cat.doT(monad)
      .runWith(async () =>
        Option.isSome(newParentChannelId) &&
        Option.unwrap(newParentChannelId) === channel.getId()
          ? Result.err(new Error("Cannot set channel itself as parent"))
          : Result.ok([]),
      )
      .when(
        () => Option.isSome(newParentChannelId),
        () =>
          this.#channelRepository
            .findById(Option.unwrap(newParentChannelId))
            .then(
              Result.mapErr((error: Error) =>
                error.message === "Channel not found"
                  ? new Error("Parent channel is not found")
                  : error,
              ),
            )
            .then(
              Result.andThen((parent: Channel) =>
                parent.isArchived()
                  ? Result.err(new Error("Parent channel is archived"))
                  : Result.ok([]),
              ),
            ),
      )
      .addMWith("ancestors", async () =>
        Option.mapOr<PromiseResult<Error, Channel[]>>(
          Promise.resolve(Result.ok([])),
        )(this.#channelRepository.findAncestorsById)(newParentChannelId),
      )
      .addM(
        "descendants",
        this.#channelRepository.find(
          Option.some(channel.getId()),
          Option.none(),
        ),
      )
      .runWith(async ({ ancestors, descendants }) => {
        // Note: 最深ノードの祖先数が 4 を超えると深さ 5 を超える（Channel.new と同じ）
        const ancestorCount =
          ancestors.length +
          (Option.isSome(newParentChannelId) ? 1 : 0) +
          maxDescendantDepth(channel.getId(), descendants);
        return ancestorCount > 4
          ? Result.err(new Error("Channel depth exceeds maximum (5)"))
          : Result.ok([]);
      })
      .runWith(async ({ ancestors }) =>
        ancestors.some((ancestor) => ancestor.getId() === channel.getId())
          ? Result.err(new Error("Cannot set a descendant channel as parent"))
          : Result.ok([]),
      )
      .addMWith("result", async () =>
        channel.changeParent(actor, newParentChannelId),
      )
      .finish(({ result }) => result);
  }
}
