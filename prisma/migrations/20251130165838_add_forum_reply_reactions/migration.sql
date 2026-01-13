-- CreateTable
CREATE TABLE "forum_reply_reactions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "reply_id" TEXT NOT NULL,
    "emote_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forum_reply_reactions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "forum_reply_reactions_reply_id_idx" ON "forum_reply_reactions"("reply_id");

-- CreateIndex
CREATE UNIQUE INDEX "forum_reply_reactions_user_id_reply_id_emote_id_key" ON "forum_reply_reactions"("user_id", "reply_id", "emote_id");

-- AddForeignKey
ALTER TABLE "forum_reply_reactions" ADD CONSTRAINT "forum_reply_reactions_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_reply_reactions" ADD CONSTRAINT "forum_reply_reactions_reply_id_fkey" FOREIGN KEY ("reply_id") REFERENCES "forum_replies"("id") ON DELETE CASCADE ON UPDATE CASCADE;
