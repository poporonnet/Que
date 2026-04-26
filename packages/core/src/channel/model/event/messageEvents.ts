import type { ID } from "@poporonnet/snowflakegen";
import type { DomainEvent, DomainEventNameOf } from "../../../types/event.js";

type MessageID = ID<"MessageID">;

export type MessageEvents =
  | MessageCreatedEvent
  | MessageEditedEvent
  | MessageDeletedEvent;

export type MessageEventName = DomainEventNameOf<MessageEvents>;

export interface MessageCreatedEvent
  extends DomainEvent<MessageID, "message.created", string> {}
export interface MessageEditedEvent
  extends DomainEvent<MessageID, "message.edited", string> {}
export interface MessageDeletedEvent
  extends DomainEvent<MessageID, "message.deleted", string> {}
