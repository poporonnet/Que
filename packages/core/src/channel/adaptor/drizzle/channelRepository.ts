import { Option, Result } from "@mikuroxina/mini-fn";
import { eq, type InferSelectModel, isNull, sql } from "drizzle-orm";
import type { DrizzleClient } from "#/adaptor/drizzle.js";
import { Channel, type ChannelId } from "#/channel/model/channel.js";
import type { ChannelRepository } from "#/channel/model/repository/channelRepository.js";
import { channel as channelTable } from "#/db/schema.js";
import type { PromiseResult } from "#/types/miniFn.js";

type ChannelRow = Pick<
  InferSelectModel<typeof channelTable>,
  "id" | "name" | "topic" | "parentChannelId" | "isArchived"
>;

const excluded = (col: { name: string }) => sql.raw(`excluded.${col.name}`);

export class DrizzleChannelRepository implements ChannelRepository {
  #db: DrizzleClient;

  constructor(db: DrizzleClient) {
    this.#db = db;
  }

  #deserialize(row: ChannelRow): Channel {
    return Channel.reconstruct({
      id: row.id,
      name: row.name,
      topic: row.topic ?? "",
      parentChannelId:
        row.parentChannelId !== null
          ? Option.some(row.parentChannelId as ChannelId)
          : Option.none(),
      isArchived: row.isArchived,
    });
  }

  async save(channel: Channel): PromiseResult<Error, Channel> {
    try {
      const parentChannelId = Option.unwrapOr<string | null>(null)(
        channel.getParentChannelId(),
      );
      await this.#db
        .insert(channelTable)
        .values({
          id: channel.getId(),
          name: channel.getName(),
          topic: channel.getTopic(),
          parentChannelId,
          isArchived: channel.isArchived(),
        })
        .onConflictDoUpdate({
          target: channelTable.id,
          set: {
            name: channel.getName(),
            topic: channel.getTopic(),
            parentChannelId,
            isArchived: channel.isArchived(),
          },
        });
      return Result.ok(channel);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async saveMany(channels: Channel[]): PromiseResult<Error, Channel[]> {
    if (channels.length === 0) return Result.ok([]);

    try {
      const values = channels.map((channel) => ({
        id: channel.getId(),
        name: channel.getName(),
        topic: channel.getTopic(),
        parentChannelId: Option.unwrapOr<string | null>(null)(
          channel.getParentChannelId(),
        ),
        isArchived: channel.isArchived(),
      }));

      await this.#db
        .insert(channelTable)
        .values(values)
        .onConflictDoUpdate({
          target: channelTable.id,
          set: {
            name: excluded(channelTable.name),
            topic: excluded(channelTable.topic),
            parentChannelId: excluded(channelTable.parentChannelId),
            isArchived: excluded(channelTable.isArchived),
          },
        });

      return Result.ok(channels);
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findById(channelId: ChannelId): PromiseResult<Error, Channel> {
    try {
      const row = await this.#db.query.channel.findFirst({
        where: eq(channelTable.id, channelId),
      });
      if (!row) return Result.err(new Error("Channel not found"));
      return Result.ok(this.#deserialize(row));
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async find(
    parentChannelId: Option.Option<ChannelId>,
    depth: Option.Option<number>,
  ): PromiseResult<Error, Channel[]> {
    try {
      const rootCondition = Option.mapOr(isNull(channelTable.parentChannelId))(
        (id: ChannelId) => eq(channelTable.parentChannelId, id),
      )(parentChannelId);

      const depthCondition = Option.mapOr(sql``)(
        (limit: number) => sql`WHERE ct._depth < ${limit}`,
      )(depth);

      const result = await this.#db.execute<ChannelRow>(sql`
        WITH RECURSIVE channel_tree(id, name, topic, "parentChannelId", "isArchived", _depth) AS (
          SELECT id, name, topic, parent_channel_id, is_archive, 0
          FROM channel WHERE ${rootCondition}
          UNION ALL
          SELECT c.id, c.name, c.topic, c.parent_channel_id, c.is_archive, ct._depth + 1
          FROM channel c
          INNER JOIN channel_tree ct ON c.parent_channel_id = ct.id
          ${depthCondition}
        )
        SELECT id, name, topic, "parentChannelId", "isArchived" FROM channel_tree
      `);

      return Result.ok(result.rows.map((row) => this.#deserialize(row)));
    } catch (e) {
      return Result.err(e as Error);
    }
  }

  async findAncestorsById(
    channelId: ChannelId,
  ): PromiseResult<Error, Channel[]> {
    try {
      const result = await this.#db.execute<ChannelRow>(sql`
        WITH RECURSIVE ancestors(id, name, topic, "parentChannelId", "isArchived") AS (
          SELECT c.id, c.name, c.topic, c.parent_channel_id, c.is_archive
          FROM channel c
          WHERE c.id = (SELECT parent_channel_id FROM channel WHERE id = ${channelId})
          UNION ALL
          SELECT c.id, c.name, c.topic, c.parent_channel_id, c.is_archive
          FROM channel c
          INNER JOIN ancestors a ON c.id = a.parent_channel_id
        )
        SELECT id, name, topic, "parentChannelId", "isArchived" FROM ancestors
      `);
      return Result.ok(result.rows.map((row) => this.#deserialize(row)));
    } catch (e) {
      return Result.err(e as Error);
    }
  }
}
