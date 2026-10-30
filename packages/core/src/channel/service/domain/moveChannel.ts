import { Option, Result } from "@mikuroxina/mini-fn";
import type { AccountId } from "#/account/model/account.js";
import type { Channel, ChannelId } from "#/channel/model/channel.js";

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
  handle(
    channel: Channel,
    actor: AccountId,
    newParent: Option.Option<Channel>,
    ancestors: readonly Channel[],
    descendants: readonly Channel[],
  ): Result.Result<Error, void> {
    const newParentChannelId = Option.map((parent: Channel) => parent.getId())(
      newParent,
    );
    if (Option.isSome(newParent)) {
      const parent = Option.unwrap(newParent);
      if (parent.getId() === channel.getId()) {
        return Result.err(new Error("Cannot set channel itself as parent"));
      }
      if (parent.isArchived()) {
        return Result.err(new Error("Parent channel is archived"));
      }
    }

    // Note: 最深ノードの祖先数が 4 を超えると深さ 5 を超える（Channel.new と同じ）
    const ancestorCount =
      ancestors.length +
      (Option.isSome(newParent) ? 1 : 0) +
      maxDescendantDepth(channel.getId(), descendants);
    if (ancestorCount > 4) {
      return Result.err(new Error("Channel depth exceeds maximum"));
    }
    if (ancestors.some((ancestor) => ancestor.getId() === channel.getId())) {
      return Result.err(new Error("Cannot set a descendant channel as parent"));
    }
    return channel.changeParent(actor, newParentChannelId);
  }
}
