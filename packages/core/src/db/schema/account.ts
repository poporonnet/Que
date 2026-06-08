import { relations, sql } from "drizzle-orm";
import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import type { AccountId, AvatarId } from "#/account/model/account.js";
import type { InactiveAccountId } from "#/account/model/inactiveAccount.js";
import type { PendingAccountId } from "#/account/model/pendingAccount.js";
import { auth_user } from "./betterAuth.js";
import { message } from "./message.js";

export const avatar = pgTable("avatar", {
  id: text("id").$type<AvatarId>().primaryKey(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => sql`now()`)
    .notNull(),
});

// AccountとInactiveAccountはdeactivatedAtカラムで区別する
export const account = pgTable("account", {
  id: text("id").$type<AccountId | InactiveAccountId>().primaryKey(),
  authUserId: text("auth_user_id")
    .notNull()
    .references(() => auth_user.id),
  name: text("name").notNull().unique(),
  nickname: text("nickname"),
  avatarId: text("avatar_id").references(() => avatar.id),
  bio: text("bio").notNull(),
  deactivatedAt: timestamp("deactivated_at"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => sql`now()`)
    .notNull(),
});

export const pendingAccount = pgTable("pending_account", {
  id: text("id").$type<PendingAccountId>().primaryKey(),
  authUserId: text("auth_user_id")
    .notNull()
    .references(() => auth_user.id),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .$onUpdate(() => sql`now()`)
    .notNull(),
});

export const accountRelations = relations(account, ({ one, many }) => ({
  authUser: one(auth_user, {
    fields: [account.authUserId],
    references: [auth_user.id],
  }),
  avatar: one(avatar, {
    fields: [account.avatarId],
    references: [avatar.id],
  }),
  messages: many(message),
}));

export const pendingAccountRelations = relations(pendingAccount, ({ one }) => ({
  authUser: one(auth_user, {
    fields: [pendingAccount.authUserId],
    references: [auth_user.id],
  }),
}));
