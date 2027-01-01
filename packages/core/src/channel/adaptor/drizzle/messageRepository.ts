import { Option, Result } from "@mikuroxina/mini-fn";
import {
  and,
  asc,
  desc,
  eq,
  gt,
  type InferSelectModel,
  lt,
  type SQL,
} from "drizzle-orm";
import type { DrizzleClient } from "#/adaptor/drizzle.js";
import type { ChannelId } from "#/channel/model/channel.js";
import { Message, type MessageId } from "#/channel/model/message.js";
import type {
  MessageCursor,
  MessageRepository,
} from "#/channel/model/repository/messageRepository.js";
import { message as messageTable } from "#/db/schema.js";
import type { PromiseResult } from "#/types/miniFn.js";

export class DrizzleMessageRepository implements MessageRepository {
  #db: DrizzleClient;

  constructor(db: DrizzleClient) {
    this.#db = db;
  }

  #deserialize(
    row: Pick<
      InferSelectModel<typeof messageTable>,
      "id" | "channelId" | "authorId" | "text" | "createdAt" | "updatedAt"
    >,
  ): Message {
    return Message.reconstruct({
      id: row.id,
      channelId: row.channelId,
      authorId: row.authorId,
      text: row.text,
      createdAt: row.createdAt,
      updatedAt:
        row.updatedAt !== null ? Option.some(row.updatedAt) : Option.none(),
    });
  }

  async save(message: Message): PromiseResult<Error, Message> {
    try {
      await this.#db
        .insert(messageTable)
        .values({
          id: message.getId(),
          channelId: message.getChannelId(),
          authorId: message.getAuthorId(),
          text: message.getText(),
          createdAt: message.getCreatedAt(),
          updatedAt: Option.unwrapOr<Date | null>(null)(message.getUpdatedAt()),
        })
        .onConflictDoUpdate({
          target: messageTable.id,
          set: {
            text: message.getText(),
            updatedAt: Option.unwrapOr<Date | null>(null)(
              message.getUpdatedAt(),
            ),
          },
        });
      return Result.ok(message);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findByChannelId(
    channelId: ChannelId,
    cursor: MessageCursor,
  ): PromiseResult<Error, Message[]> {
    try {
      const limit = Option.unwrapOr<number | undefined>(25)(cursor.limit);

      const cursorCondition = Option.mapOr<SQL | undefined>(undefined)(
        (c: { before: MessageId } | { after: MessageId }) => {
          if ("before" in c) return lt(messageTable.id, c.before);
          return gt(messageTable.id, c.after);
        },
      )(cursor.cursor);

      const isBefore = Option.mapOr(false)(
        (c: { before: MessageId } | { after: MessageId }) => "before" in c,
      )(cursor.cursor);

      const rows = await this.#db.query.message.findMany({
        where: and(eq(messageTable.channelId, channelId), cursorCondition),
        orderBy: isBefore ? desc(messageTable.id) : asc(messageTable.id),
        limit,
      });

      if (isBefore) rows.reverse();

      return Result.ok(rows.map((row) => this.#deserialize(row)));
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findById(messageId: MessageId): PromiseResult<Error, Message> {
    try {
      const row = await this.#db.query.message.findFirst({
        where: eq(messageTable.id, messageId),
      });
      if (!row) return Result.err(new Error("Message not found"));
      return Result.ok(this.#deserialize(row));
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async delete(messageId: MessageId): PromiseResult<Error, void> {
    try {
      await this.#db.delete(messageTable).where(eq(messageTable.id, messageId));
      return Result.ok(undefined);
    } catch (e) {
      return Result.err(e as Error);
    }
  }
}
