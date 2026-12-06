import { Option, Result } from "@mikuroxina/mini-fn";
import { eq, type InferSelectModel, isNull, lt, sql } from "drizzle-orm";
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

  async findByName(name: string): PromiseResult<Error, Channel[]> {
    try {
      const rows = await this.#db.query.channel.findMany({
        where: eq(channelTable.name, name),
      });
      return Result.ok(rows.map((row) => this.#deserialize(row)));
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
      // Note: 再帰クエリをループさせないために上限を設けておく
      const MAX_CHANNEL_DEPTH = 5;
      const depthLimit = Option.unwrapOr(MAX_CHANNEL_DEPTH)(depth);

      const rootCondition = Option.mapOr(isNull(channelTable.parentChannelId))(
        (id: ChannelId) => eq(channelTable.parentChannelId, id),
      )(parentChannelId);

      const alias = "channel_tree";
      const cteRef = sql.raw(`"${alias}"`);

      // Note: 起点を取得する
      const topChannelsQuery = this.#db
        .select({
          id: channelTable.id,
          name: channelTable.name,
          topic: channelTable.topic,
          // Note: 実際のDBのカラム名はparent_channel_idなので、明示的にマッピングしないといけない
          parentChannelId: sql`${channelTable.parentChannelId}`.as(
            "parentChannelId",
          ),
          isArchived: sql`${channelTable.isArchived}`.as("isArchived"),
          depth: sql<number>`0`.as("depth"),
        })
        .from(channelTable)
        .where(rootCondition);

      const cteAlias = topChannelsQuery.as(alias);

      /*
       Note: 再帰する部分．WHERE の対象は親行の depth。子の depth = 親 + 1 < depthLimit なので 親 < depthLimit - 1
      */
      const recursiveQuery = topChannelsQuery.unionAll(
        this.#db
          .select({
            id: channelTable.id,
            name: channelTable.name,
            topic: channelTable.topic,
            parentChannelId: channelTable.parentChannelId,
            isArchived: channelTable.isArchived,
            depth: sql<number>`${cteAlias.depth} + 1`,
          })
          .from(channelTable)
          .innerJoin(cteRef, eq(channelTable.parentChannelId, cteAlias.id))
          .where(lt(cteAlias.depth, depthLimit - 1)),
      );

      const result = await this.#db.execute<ChannelRow>(sql`
        WITH RECURSIVE ${cteRef} AS ${recursiveQuery}
        SELECT id, name, topic, "parentChannelId", "isArchived" FROM ${cteRef}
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
      const alias = "ancestors";
      const cteRef = sql.raw(`"${alias}"`);

      // Note: 起点を取得する (channelId の直接の親チャンネル)
      const baseQuery = this.#db
        .select({
          id: channelTable.id,
          name: channelTable.name,
          topic: channelTable.topic,
          // Note: 実際のDBのカラム名はparent_channel_idなので、明示的にマッピングしないといけない
          parentChannelId: sql`${channelTable.parentChannelId}`.as(
            "parentChannelId",
          ),
          isArchived: sql`${channelTable.isArchived}`.as("isArchived"),
        })
        .from(channelTable)
        .where(
          eq(
            channelTable.id,
            this.#db
              .select({ parentChannelId: channelTable.parentChannelId })
              .from(channelTable)
              .where(eq(channelTable.id, channelId)),
          ),
        );

      const cteAlias = baseQuery.as(alias);

      // Note: 再帰する部分．parentChannelId を辿って木の根方向へ進む
      const recursiveQuery = baseQuery.unionAll(
        this.#db
          .select({
            id: channelTable.id,
            name: channelTable.name,
            topic: channelTable.topic,
            parentChannelId: channelTable.parentChannelId,
            isArchived: channelTable.isArchived,
          })
          .from(channelTable)
          .innerJoin(cteRef, eq(channelTable.id, cteAlias.parentChannelId)),
      );

      const result = await this.#db.execute<ChannelRow>(sql`
        WITH RECURSIVE ${cteRef} AS ${recursiveQuery}
        SELECT id, name, topic, "parentChannelId", "isArchived" FROM ${cteRef}
      `);

      return Result.ok(result.rows.map((row) => this.#deserialize(row)));
    } catch (e) {
      return Result.err(e as Error);
    }
  }
}
