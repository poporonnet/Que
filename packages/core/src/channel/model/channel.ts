import { Option, Result } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";
import * as v from "valibot";
import { idGenerator } from "#/id/idGenerator.js";
import {
  channelEventFactory,
  type ChannelEvents,
} from "./event/channelEvents.js";

// ToDo: AccountIDが定義されたらそちらを使う
type AccountID = ID<"AccountID">;

export interface ChannelConstructorArgs {
  id: ChannelID;
  name: string;
  topic: string;
  parentChannelId: Option.Option<ChannelID>;
  isArchived: boolean;
}

export type CreateChannelArgs = Omit<
  ChannelConstructorArgs,
  "id" | "isArchived"
> & {
  actor: AccountID;
};

export const createChannelArgsSchema = v.object({
  /*
  Note: UTF-8可視文字のみ許可している
  Letter(L), Number(N), Punctuation(P), Symbol(S), Space Separator(Zs)
  */
  name: v.pipe(
    v.string(),
    v.regex(/^[\p{L}\p{N}\p{P}\p{S}\p{Zs}]+$/u),
    v.minLength(1),
    v.maxLength(32),
  ),
  topic: v.pipe(
    v.string(),
    v.regex(/^[\p{L}\p{N}\p{P}\p{S}\p{Zs}]*$/u),
    v.maxLength(256),
  ),
  // Note: valibotにBase32の表現がないのでパディングつきBase32の正規表現を書いておく
  parentChannelId: v.optional(v.pipe(v.string(), v.regex(/^[A-Z2-7]+=*$/))),
});

export type ChannelID = ID<Channel>;

export class Channel {
  #events: ChannelEvents[];

  readonly #id: ChannelID;
  #name: string;
  #topic: string;
  #parentChannelId: Option.Option<ChannelID>;
  #isArchived: boolean;

  private constructor(
    args: ChannelConstructorArgs,
    events: ChannelEvents[] = [],
  ) {
    this.#id = args.id;
    this.#name = args.name;
    this.#topic = args.topic;
    this.#parentChannelId = args.parentChannelId;
    this.#isArchived = args.isArchived;
    this.#events = events;
  }

  static new(args: CreateChannelArgs): Result.Result<Error, Channel> {
    const parsedRes = v.safeParse(createChannelArgsSchema, args);
    if (!parsedRes.success) {
      return Result.err(
        new Error(`Invalid args`, { cause: { issues: parsedRes.issues } }),
      );
    }

    const id = idGenerator.encodeWithBase32<Channel>();
    const parentChannelId = parsedRes.output.parentChannelId
      ? Option.some(parsedRes.output.parentChannelId as ChannelID)
      : Option.none();

    const createdEvent = channelEventFactory.created({
      actor: args.actor,
      target: id,
      eventName: "channel.created",
      changes: { before: "", after: args.name },
    });

    return Result.ok(
      new Channel(
        {
          id,
          isArchived: false,
          name: args.name,
          topic: args.topic,
          parentChannelId,
        },
        [createdEvent],
      ),
    );
  }

  static reconstruct(args: ChannelConstructorArgs): Channel {
    return new Channel(args);
  }

  updateName(actor: AccountID, newName: string): Result.Result<Error, void> {
    const parsedRes = v.safeParse(
      createChannelArgsSchema.entries.name,
      newName,
    );
    if (!parsedRes.success) {
      return Result.err(
        new Error(`Invalid name`, { cause: { issues: parsedRes.issues } }),
      );
    }

    const oldName = this.#name;
    this.#name = newName;

    const nameChangedEvent = channelEventFactory.nameChanged({
      actor,
      target: this.#id,
      eventName: "channel.name.changed",
      changes: { before: oldName, after: newName },
    });
    this.#events.push(nameChangedEvent);
    return Result.ok(undefined);
  }

  updateTopic(actor: AccountID, newTopic: string): Result.Result<Error, void> {
    const parsedRes = v.safeParse(
      createChannelArgsSchema.entries.topic,
      newTopic,
    );
    if (!parsedRes.success) {
      return Result.err(
        new Error(`Invalid topic`, { cause: { issues: parsedRes.issues } }),
      );
    }

    const oldTopic = this.#topic;
    this.#topic = newTopic;

    this.#events.push(
      channelEventFactory.topicChanged({
        actor,
        target: this.#id,
        eventName: "channel.topic.changed",
        changes: { before: oldTopic, after: newTopic },
      }),
    );
    return Result.ok(undefined);
  }

  archive(actor: AccountID): void {
    // Note: すでにアーカイブ済みなら無視
    if (this.isArchived()) return;

    this.#isArchived = true;

    this.#events.push(
      channelEventFactory.archived({
        actor,
        target: this.#id,
        eventName: "channel.archived",
        changes: { before: undefined, after: undefined },
      }),
    );
  }

  unarchive(actor: AccountID): void {
    if (!this.isArchived()) return;

    this.#isArchived = false;
    
    this.#events.push(
      channelEventFactory.unarchived({
        actor,
        target: this.#id,
        eventName: "channel.unarchived",
        changes: { before: undefined, after: undefined },
      }),
    );
  }

  /**
   * @param actor 
   * @param newParentChannelId Option.none()であればトップレベルに移動する
   */
  changeParent(
    actor: AccountID,
    newParentChannelId: Option.Option<ChannelID>,
  ): void {
    const oldParentChannelId = this.#parentChannelId;
    this.#parentChannelId = newParentChannelId;

    this.#events.push(
      channelEventFactory.positionChanged({
        actor,
        target: this.#id,
        eventName: "channel.position.changed",
        changes: {
          before: Option.unwrapOr("")(oldParentChannelId),
          after: Option.unwrapOr("")(newParentChannelId),
        },
      }),
    );
  }

  pullEvents(): ChannelEvents[] {
    return this.#events.splice(0);
  }

  // getter
  getId(): ChannelID {
    return this.#id;
  }
  getName(): string {
    return this.#name;
  }
  getTopic(): string {
    return this.#topic;
  }
  getParentChannelId(): Option.Option<ChannelID> {
    return this.#parentChannelId;
  }

  isArchived(): boolean {
    return this.#isArchived;
  }
}
