-- AlterTable
ALTER TABLE "forum_replies" ADD COLUMN     "attachments" JSONB;

-- AlterTable
ALTER TABLE "forum_topics" ADD COLUMN     "attachments" JSONB;
