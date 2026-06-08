ALTER TABLE "account" DROP CONSTRAINT "account_id_auth_user_id_fk";
--> statement-breakpoint
ALTER TABLE "pending_account" DROP CONSTRAINT "pending_account_id_auth_user_id_fk";
--> statement-breakpoint
ALTER TABLE "account" ADD PRIMARY KEY ("id");--> statement-breakpoint
ALTER TABLE "account" ALTER COLUMN "id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "pending_account" ADD PRIMARY KEY ("id");--> statement-breakpoint
ALTER TABLE "pending_account" ALTER COLUMN "id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "account" ADD COLUMN "auth_user_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "pending_account" ADD COLUMN "auth_user_id" text NOT NULL;--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_auth_user_id_auth_user_id_fk" FOREIGN KEY ("auth_user_id") REFERENCES "public"."auth_user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pending_account" ADD CONSTRAINT "pending_account_auth_user_id_auth_user_id_fk" FOREIGN KEY ("auth_user_id") REFERENCES "public"."auth_user"("id") ON DELETE no action ON UPDATE no action;