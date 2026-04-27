import type { Option } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";
import { idGenerator } from "#/id/idGenerator.js";
import type { DomainEvent, DomainEventNameOf } from "#/types/event.js";
import type { Channel } from "../channel.js";

type ChannelId = ID<Channel>;

export type ChannelEvent =
  | ChannelCreatedEvent
  | ChannelNameChangedEvent
  | ChannelTopicChangedEvent
  | ChannelArchivedEvent
  | ChannelUnarchivedEvent
  | ChannelPositionChangedEvent;

export type ChannelEventName = DomainEventNameOf<ChannelEvent>;

type ChannelEventArgs<T extends ChannelEvent> = Omit<
  T,
  "id" | "timestamp" | "version"
>;

export const channelEventFactory = {
  created(args: ChannelEventArgs<ChannelCreatedEvent>): ChannelCreatedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  nameChanged(
    args: ChannelEventArgs<ChannelNameChangedEvent>,
  ): ChannelNameChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  topicChanged(
    args: ChannelEventArgs<ChannelTopicChangedEvent>,
  ): ChannelTopicChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  archived(args: ChannelEventArgs<ChannelArchivedEvent>): ChannelArchivedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  unarchived(
    args: ChannelEventArgs<ChannelUnarchivedEvent>,
  ): ChannelUnarchivedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  positionChanged(
    args: ChannelEventArgs<ChannelPositionChangedEvent>,
  ): ChannelPositionChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
};

export interface ChannelCreatedEvent
  extends DomainEvent<ChannelId, "channel.created", Option.Option<string>> {}
export interface ChannelNameChangedEvent
  extends DomainEvent<ChannelId, "channel.name.changed", string> {}
export interface ChannelTopicChangedEvent
  extends DomainEvent<ChannelId, "channel.topic.changed", string> {}
export interface ChannelArchivedEvent
  extends DomainEvent<ChannelId, "channel.archived", void> {}
export interface ChannelUnarchivedEvent
  extends DomainEvent<ChannelId, "channel.unarchived", void> {}
export interface ChannelPositionChangedEvent
  extends DomainEvent<ChannelId, "channel.position.changed", string> {}
