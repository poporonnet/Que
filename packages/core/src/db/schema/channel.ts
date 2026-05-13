import { relations, sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
  pgTable,
  text,
  timestamp,
} from "drizzle-orm/pg-core";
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
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => sql`now()`)
    .notNull(),
});

export const channelRelations = relations(channel, ({ one, many }) => ({
  parentChannel: one(channel, {
    fields: [channel.parentChannelId],
    references: [channel.id],
  }),
  messages: many(message),
}));
