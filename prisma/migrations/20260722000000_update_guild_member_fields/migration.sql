-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_GuildMember" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "nickname" TEXT NOT NULL,
    "avatar" TEXT,
    "uid" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'PLAYER',
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "joinedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "favoriteGame" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "country" TEXT,
    "about" TEXT,
    "rank" TEXT,
    "level" INTEGER,
    "favoriteWeapon" TEXT,
    "favoriteCharacter" TEXT,
    "favoritePet" TEXT,
    "guildStanding" TEXT DEFAULT 'Active Roster',
    "device" TEXT,
    "deviceBrand" TEXT,
    "ram" TEXT,
    "refreshRate" TEXT,
    "profileScreenshot" TEXT,
    "youtube" TEXT,
    "instagram" TEXT,
    "discord" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_GuildMember" ("about", "avatar", "country", "createdAt", "device", "discord", "displayOrder", "favoriteCharacter", "favoriteGame", "favoritePet", "favoriteWeapon", "id", "instagram", "isActive", "joinedAt", "level", "name", "nickname", "rank", "role", "status", "uid", "updatedAt", "youtube") SELECT "about", "avatar", "country", "createdAt", "device", "discord", "displayOrder", "favoriteCharacter", "favoriteGame", "favoritePet", "favoriteWeapon", "id", "instagram", "isActive", "joinedAt", "level", "name", "nickname", "rank", "role", "status", "uid", "updatedAt", "youtube" FROM "GuildMember";
DROP TABLE "GuildMember";
ALTER TABLE "new_GuildMember" RENAME TO "GuildMember";
CREATE UNIQUE INDEX "GuildMember_uid_key" ON "GuildMember"("uid");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
