import type { ID } from "@poporonnet/snowflakegen";
import type { DomainEvent, DomainEventNameOf } from "#/types/event.js";

type ChannelID = ID<"ChannelID">;

export type ChannelEvents =
  | ChannelCreatedEvent
  | ChannelNameChangedEvent
  | ChannelTopicChangedEvent
  | ChannelArchivedEvent
  | ChannelUnarchivedEvent
  | ChannelPositionChangedEvent;

export type ChannelEventName = DomainEventNameOf<ChannelEvents>;

export interface ChannelCreatedEvent
  extends DomainEvent<ChannelID, "channel.created", string> {}
export interface ChannelNameChangedEvent
  extends DomainEvent<ChannelID, "channel.name.changed", string> {}
export interface ChannelTopicChangedEvent
  extends DomainEvent<ChannelID, "channel.topic.changed", string> {}
export interface ChannelArchivedEvent
  extends DomainEvent<ChannelID, "channel.archived", string> {}
export interface ChannelUnarchivedEvent
  extends DomainEvent<ChannelID, "channel.unarchived", string> {}
export interface ChannelPositionChangedEvent
  extends DomainEvent<ChannelID, "channel.position.changed", string> {}
