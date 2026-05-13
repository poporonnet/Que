import { relations, sql } from "drizzle-orm";
import { type AnyPgColumn, boolean, pgTable, text } from "drizzle-orm/pg-core";
import type { ChannelId } from "#/channel/model/channel.js";
import { message } from "./message.js";

export const channel = pgTable("channel", {
  id: text("id").$type<ChannelId>().primaryKey(),
  name: text("name").notNull(),
  topic: text("topic"),
  parentChannelId: text("parent_channel_id").references(
    (): AnyPgColumn => channel.id,
  ),
  isArchived: boolean("is_archive").notNull(),
});

export const channelRelations = relations(channel, ({ one, many }) => ({
  parentChannel: one(channel, {
    fields: [channel.parentChannelId],
    references: [channel.id],
  }),
  messages: many(message),
}));
