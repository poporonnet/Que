import { Option, Result } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";
import * as v from "valibot";
import type { AccountId } from "#/account/model/account.js";
import {
  type ChannelEvent,
  channelEventFactory,
} from "./event/channelEvents.js";

export interface ChannelConstructorArgs {
  id: ChannelId;
  name: string;
  topic: string;
  parentChannelId: Option.Option<ChannelId>;
  isArchived: boolean;
}

export type CreateChannelArgs = Omit<ChannelConstructorArgs, "isArchived"> & {
  actor: AccountId;
  ancestors: ChannelId[];
};

// Note: valibotにBase32の表現がないのでパディングつきBase32の正規表現を書いておく
const parentChannelIdSchema = v.pipe(v.string(), v.regex(/^[A-Z2-7]+=*$/));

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
});

export type ChannelId = ID<Channel>;

export class Channel {
  #events: ChannelEvent[];

  readonly #id: ChannelId;
  #name: string;
  #topic: string;
  #parentChannelId: Option.Option<ChannelId>;
  #isArchived: boolean;

  private constructor(
    args: ChannelConstructorArgs,
    events: ChannelEvent[] = [],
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

    // Note: 自分自身を含まないので4
    if (args.ancestors.length > 4) {
      return Result.err(new Error("Channel depth exceeds maximum (5)"));
    }

    if (Option.isSome(args.parentChannelId)) {
      const parentIdParsed = v.safeParse(
        parentChannelIdSchema,
        Option.unwrap(args.parentChannelId),
      );
      if (!parentIdParsed.success) {
        return Result.err(
          new Error(`Invalid parentChannelId`, {
            cause: { issues: parentIdParsed.issues },
          }),
        );
      }
    }

    const createdEvent = channelEventFactory.created({
      actor: args.actor,
      target: args.id,
      eventName: "channel.created",
      changes: { before: Option.none(), after: Option.some(args.name) },
    });

    return Result.ok(
      new Channel(
        {
          id: args.id,
          isArchived: false,
          name: args.name,
          topic: args.topic,
          parentChannelId: args.parentChannelId,
        },
        [createdEvent],
      ),
    );
  }

  static reconstruct(args: ChannelConstructorArgs): Channel {
    return new Channel(args);
  }

  updateName(actor: AccountId, newName: string): Result.Result<Error, void> {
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

  updateTopic(actor: AccountId, newTopic: string): Result.Result<Error, void> {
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

  archive(actor: AccountId): void {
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

  unarchive(actor: AccountId): void {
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
   * @param ancestors 新しい親チャンネルの祖先チャンネルIDリスト(自分自身を含む)。トップレベルに移動する場合は空配列
   */
  changeParent(
    actor: AccountId,
    newParentChannelId: Option.Option<ChannelId>,
    ancestors: ChannelId[],
  ): Result.Result<Error, void> {
    if (ancestors.length > 4) {
      return Result.err(new Error("Channel depth exceeds maximum (5)"));
    }
    if (Option.isSome(newParentChannelId) && ancestors.length === 0) {
      return Result.err(
        new Error(
          "Ancestors must be provided when newParentChannelId is specified",
        ),
      );
    }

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
    return Result.ok(undefined);
  }

  pullEvents(): ChannelEvent[] {
    return this.#events.splice(0);
  }

  // getter
  getId(): ChannelId {
    return this.#id;
  }
  getName(): string {
    return this.#name;
  }
  getTopic(): string {
    return this.#topic;
  }
  getParentChannelId(): Option.Option<ChannelId> {
    return this.#parentChannelId;
  }

  isArchived(): boolean {
    return this.#isArchived;
  }
}
