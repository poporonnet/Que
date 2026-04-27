import type { ID } from "@poporonnet/snowflakegen";
import { idGenerator } from "#/id/idGenerator.js";
import type { DomainEvent, DomainEventNameOf } from "#/types/event.js";

type MessageId = ID<"MessageId">;

export type MessageEvents =
  | MessageCreatedEvent
  | MessageEditedEvent
  | MessageDeletedEvent;

export type MessageEventName = DomainEventNameOf<MessageEvents>;

type MessageEventArgs<T extends MessageEvents> = Omit<
  T,
  "id" | "timestamp" | "version"
>;

export const messageEventFactory = {
  created(args: MessageEventArgs<MessageCreatedEvent>): MessageCreatedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  edited(args: MessageEventArgs<MessageEditedEvent>): MessageEditedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  deleted(args: MessageEventArgs<MessageDeletedEvent>): MessageDeletedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventId">(),
      timestamp: new Date(),
      version: 1,
    };
  },
};

export interface MessageCreatedEvent
  extends DomainEvent<MessageId, "message.created", string> {}
export interface MessageEditedEvent
  extends DomainEvent<MessageId, "message.edited", string> {}
export interface MessageDeletedEvent
  extends DomainEvent<MessageId, "message.deleted", string> {}
