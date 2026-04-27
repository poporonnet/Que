import type { ID } from "@poporonnet/snowflakegen";

// ToDo: AccountIDが定義されたらそちらを使う
type AccountID = ID<"AccountID">;

// Note: 本来はDomainEventを入れるべきだが，DomainEventがジェネリックなのでとりあえずstringを入れておく
export type EventID = ID<"EventID">;

/**
 * @description DomainEvent.eventNameのリテラル型を取得する型
 */
export type DomainEventNameOf<T extends DomainEvent<unknown, string, unknown>> =
  T["eventName"];

// Note: DOMか何かに "Event" クラスがあるので避ける
export interface DomainEvent<TargetID, EventName, Diff> {
  id: EventID;
  actor: AccountID;
  target: TargetID;
  eventName: EventName;
  changes: {
    before: Diff;
    after: Diff;
  };
  timestamp: Date;
  version: 1;
}
