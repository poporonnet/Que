import { Result } from "@mikuroxina/mini-fn";
import type { ID } from "@poporonnet/snowflakegen";
import * as v from "valibot";
import type { AccountId } from "#/account/model/account.js";
import type { ChannelId } from "./channel.js";
import type { MessageEvent } from "./event/messageEvents.js";
import { messageEventFactory } from "./event/messageEvents.js";

export const createMessageArgsSchema = v.object({
  text: v.pipe(
    v.string(),
    v.transform((s) => s.trim()),
    // Note: アタッチメントが存在するときは0文字も許可する
    // ToDo: Attachmentは未実装だが，将来的にこうなるので0文字にしてある
    v.minLength(0),
    v.maxLength(4000),
  ),
});

export interface MessageConstructorArgs {
  id: MessageId;

  text: string;

  channelId: ChannelId;
  authorId: AccountId;
}
export type CreateMessageArgs = Omit<MessageConstructorArgs, "authorId"> & {
  actor: AccountId;
};

export type MessageId = ID<Message>;

export class Message {
  #events: MessageEvent[];

  readonly #id: MessageId;
  readonly #channelId: ChannelId;
  readonly #authorId: AccountId;
  #text: string;

  private constructor(
    args: MessageConstructorArgs,
    events: MessageEvent[] = [],
  ) {
    this.#id = args.id;
    this.#channelId = args.channelId;
    this.#authorId = args.authorId;
    this.#text = args.text;

    this.#events = events;
  }

  static reconstruct(args: MessageConstructorArgs): Message {
    return new Message(args);
  }

  static new(args: CreateMessageArgs): Result.Result<Error, Message> {
    const parsedRes = v.safeParse(createMessageArgsSchema, args);
    if (!parsedRes.success) {
      return Result.err(
        new Error("Invalid CreateMessageArgs", {
          cause: { issues: parsedRes.issues },
        }),
      );
    }

    if (parsedRes.output.text.length === 0) {
      // ToDo: Attachmentが存在するときだけ0文字のtextが許可されるが，現在未実装なのでエラーにする
      return Result.err(new Error("Text must be at least 1 character long"));
    }

    const createdEvent = messageEventFactory.created({
      actor: args.actor,
      target: args.id,
      eventName: "message.created",
      changes: {
        before: "",
        after: parsedRes.output.text,
      },
    });

    return Result.ok(
      new Message(
        {
          id: args.id,
          channelId: args.channelId,
          authorId: args.actor,
          text: parsedRes.output.text,
        },
        [createdEvent],
      ),
    );
  }

  edit(text: string): Result.Result<Error, void> {
    const parsedRes = v.safeParse(createMessageArgsSchema.entries.text, text);
    if (!parsedRes.success) {
      return Result.err(
        new Error("Invalid text", { cause: { issues: parsedRes.issues } }),
      );
    }
    if (parsedRes.output.length === 0) {
      return Result.err(new Error("Text must be at least 1 character long"));
    }

    const oldText = this.#text;
    this.#text = parsedRes.output;

    const editedEvent = messageEventFactory.edited({
      actor: this.#authorId,
      target: this.#id,
      eventName: "message.edited",
      changes: { before: oldText, after: this.#text },
    });
    this.#events.push(editedEvent);

    return Result.ok(undefined);
  }

  delete(actor: AccountId): Result.Result<Error, void> {
    if (this.#authorId !== actor) {
      return Result.err(
        new Error("Only the message author can delete this message"),
      );
    }

    const deletedEvent = messageEventFactory.deleted({
      actor,
      target: this.#id,
      eventName: "message.deleted",
      changes: { before: this.#text, after: "" },
    });
    this.#text = "";
    this.#events.push(deletedEvent);

    return Result.ok(undefined);
  }

  pullEvents(): MessageEvent[] {
    return this.#events.splice(0);
  }

  // getter
  getId(): MessageId {
    return this.#id;
  }

  getChannelId(): ChannelId {
    return this.#channelId;
  }

  getAuthorId(): AccountId {
    return this.#authorId;
  }

  getText(): string {
    return this.#text;
  }
}
