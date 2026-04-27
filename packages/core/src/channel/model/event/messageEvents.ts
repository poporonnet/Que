import type { ID } from "@poporonnet/snowflakegen";
import { idGenerator } from "#/id/idGenerator.js";
import type { DomainEvent, DomainEventNameOf } from "#/types/event.js";

type MessageID = ID<"MessageID">;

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
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  edited(args: MessageEventArgs<MessageEditedEvent>): MessageEditedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
  deleted(args: MessageEventArgs<MessageDeletedEvent>): MessageDeletedEvent {
    return {
      ...args,
      id: idGenerator.encodeWithBase32<"EventID">(),
      timestamp: new Date(),
      version: 1,
    };
  },
};

export interface MessageCreatedEvent
  extends DomainEvent<MessageID, "message.created", string> {}
export interface MessageEditedEvent
  extends DomainEvent<MessageID, "message.edited", string> {}
export interface MessageDeletedEvent
  extends DomainEvent<MessageID, "message.deleted", string> {}
