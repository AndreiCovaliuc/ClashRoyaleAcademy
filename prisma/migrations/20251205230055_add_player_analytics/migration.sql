-- CreateTable
CREATE TABLE "player_profiles" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "player_tag" TEXT NOT NULL,
    "player_name" TEXT NOT NULL,
    "trophies" INTEGER NOT NULL DEFAULT 0,
    "best_trophies" INTEGER NOT NULL DEFAULT 0,
    "exp_level" INTEGER NOT NULL DEFAULT 1,
    "wins" INTEGER NOT NULL DEFAULT 0,
    "losses" INTEGER NOT NULL DEFAULT 0,
    "arena_name" TEXT,
    "clan_name" TEXT,
    "last_updated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "player_profiles_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "battles" (
    "id" TEXT NOT NULL,
    "player_profile_id" TEXT NOT NULL,
    "battle_time" TEXT NOT NULL,
    "battle_type" TEXT NOT NULL,
    "game_mode" TEXT,
    "deck_type" TEXT,
    "team_crowns" INTEGER NOT NULL,
    "opponent_crowns" INTEGER NOT NULL,
    "team_cards" JSONB NOT NULL,
    "opponent_cards" JSONB NOT NULL,
    "result" TEXT NOT NULL,
    "raw_data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "battles_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "player_profiles_player_tag_key" ON "player_profiles"("player_tag");

-- CreateIndex
CREATE INDEX "player_profiles_user_id_idx" ON "player_profiles"("user_id");

-- CreateIndex
CREATE INDEX "battles_player_profile_id_battle_time_idx" ON "battles"("player_profile_id", "battle_time");

-- CreateIndex
CREATE UNIQUE INDEX "battles_player_profile_id_battle_time_key" ON "battles"("player_profile_id", "battle_time");

-- AddForeignKey
ALTER TABLE "player_profiles" ADD CONSTRAINT "player_profiles_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "battles" ADD CONSTRAINT "battles_player_profile_id_fkey" FOREIGN KEY ("player_profile_id") REFERENCES "player_profiles"("id") ON DELETE CASCADE ON UPDATE CASCADE;
