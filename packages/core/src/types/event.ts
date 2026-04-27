import type { ID } from "@poporonnet/snowflakegen";

// ToDo: AccountIdが定義されたらそちらを使う
type AccountId = ID<"AccountId">;

// Note: 本来はDomainEventを入れるべきだが，DomainEventがジェネリックなのでとりあえずstringを入れておく
export type EventId = ID<"EventId">;

/**
 * @description DomainEvent.eventNameのリテラル型を取得する型
 */
export type DomainEventNameOf<T extends DomainEvent<unknown, string, unknown>> =
  T["eventName"];

// Note: DOMか何かに "Event" クラスがあるので避ける
export interface DomainEvent<TargetId, EventName, Diff> {
  id: EventId;
  actor: AccountId;
  target: TargetId;
  eventName: EventName;
  changes: {
    before: Diff;
    after: Diff;
  };
  timestamp: Date;
  version: 1;
}
