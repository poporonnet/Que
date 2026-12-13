ALTER TABLE "message" ALTER COLUMN "updated_at" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "message" ALTER COLUMN "updated_at" DROP NOT NULL;
