import type { ID } from "@poporonnet/snowflakegen";
import { idGenerator } from "#/id/idGenerator.js";
import type { DomainEvent, DomainEventNameOf } from "#/types/event.js";
import type { Channel } from "../channel.js";

type ChannelID = ID<Channel>;

export type ChannelEvents =
  | ChannelCreatedEvent
  | ChannelNameChangedEvent
  | ChannelTopicChangedEvent
  | ChannelArchivedEvent
  | ChannelUnarchivedEvent
  | ChannelPositionChangedEvent;

export type ChannelEventName = DomainEventNameOf<ChannelEvents>;

type ChannelEventArgs<T extends ChannelEvents> = Omit<
  T,
  "id" | "timestamp" | "version"
>;

export const channelEventFactory = {
  created(args: ChannelEventArgs<ChannelCreatedEvent>): ChannelCreatedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  nameChanged(
    args: ChannelEventArgs<ChannelNameChangedEvent>,
  ): ChannelNameChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  topicChanged(
    args: ChannelEventArgs<ChannelTopicChangedEvent>,
  ): ChannelTopicChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  archived(args: ChannelEventArgs<ChannelArchivedEvent>): ChannelArchivedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  unarchived(
    args: ChannelEventArgs<ChannelUnarchivedEvent>,
  ): ChannelUnarchivedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  positionChanged(
    args: ChannelEventArgs<ChannelPositionChangedEvent>,
  ): ChannelPositionChangedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
};

export interface ChannelCreatedEvent
  extends DomainEvent<ChannelID, "channel.created", string> {}
export interface ChannelNameChangedEvent
  extends DomainEvent<ChannelID, "channel.name.changed", string> {}
export interface ChannelTopicChangedEvent
  extends DomainEvent<ChannelID, "channel.topic.changed", string> {}
export interface ChannelArchivedEvent
  extends DomainEvent<ChannelID, "channel.archived", void> {}
export interface ChannelUnarchivedEvent
  extends DomainEvent<ChannelID, "channel.unarchived", void> {}
export interface ChannelPositionChangedEvent
  extends DomainEvent<ChannelID, "channel.position.changed", string> {}
