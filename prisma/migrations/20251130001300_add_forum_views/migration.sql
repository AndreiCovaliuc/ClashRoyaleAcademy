-- CreateTable
CREATE TABLE "forum_views" (
    "id" TEXT NOT NULL,
    "user_id" TEXT,
    "topic_id" TEXT NOT NULL,
    "ip_hash" TEXT,
    "viewed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "forum_views_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "forum_views_ip_hash_topic_id_idx" ON "forum_views"("ip_hash", "topic_id");

-- CreateIndex
CREATE UNIQUE INDEX "forum_views_user_id_topic_id_key" ON "forum_views"("user_id", "topic_id");

-- AddForeignKey
ALTER TABLE "forum_views" ADD CONSTRAINT "forum_views_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "forum_views" ADD CONSTRAINT "forum_views_topic_id_fkey" FOREIGN KEY ("topic_id") REFERENCES "forum_topics"("id") ON DELETE CASCADE ON UPDATE CASCADE;
