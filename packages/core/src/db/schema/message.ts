import { relations } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { AccountId } from "#/account/model/account.js";
import type { ChannelId } from "#/channel/model/channel.js";
import type { MessageId } from "#/channel/model/message.js";
import { account } from "./account.js";
import { channel } from "./channel.js";

export const message = pgTable("message", {
  id: text("id").$type<MessageId>().primaryKey(),
  channelId: text("channel_id")
    .$type<ChannelId>()
    .references(() => channel.id)
    .notNull(),
  authorId: text("author_id")
    .$type<AccountId>()
    .references(() => account.id)
    .notNull(),
  text: text("text").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});

export const messageRelations = relations(message, ({ one }) => ({
  channel: one(channel, {
    fields: [message.channelId],
    references: [channel.id],
  }),
  author: one(account, {
    fields: [message.authorId],
    references: [account.id],
  }),
}));
