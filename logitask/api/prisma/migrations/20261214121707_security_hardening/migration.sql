-- Xavfsizlik va ishlash tezligi: avatarlar alohida jadvalga, tasdiqlash kodlari, hisobni o'chirish.
-- Mavjud avatarlar (data URL) yo'qolmasligi uchun avval Avatar jadvaliga ko'chiriladi.

-- CreateEnum
CREATE TYPE "CodePurpose" AS ENUM ('LINK_PHONE', 'RESET_PASSWORD');

-- AlterTable (yangi ustunlar)
ALTER TABLE "User"
ADD COLUMN     "avatarVersion" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "deletedAt" TIMESTAMP(3),
ADD COLUMN     "referralRewarded" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "Avatar" (
    "userId" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "data" BYTEA NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Avatar_pkey" PRIMARY KEY ("userId")
);

-- Mavjud avatarlarni ko'chirish: "data:image/png;base64,XXXX" → mime + bayt
INSERT INTO "Avatar" ("userId", "mime", "data", "updatedAt")
SELECT "id",
       substring("avatarUrl" from '^data:(image/[a-z]+);base64,'),
       decode(substring("avatarUrl" from ';base64,(.*)$'), 'base64'),
       CURRENT_TIMESTAMP
FROM "User"
WHERE "avatarUrl" ~ '^data:image/(png|jpeg|jpg|webp);base64,';

UPDATE "User" SET "avatarVersion" = 1 WHERE "id" IN (SELECT "userId" FROM "Avatar");

-- Avval ro'yxatdan o'tganlar uchun taklif bonusi allaqachon berilgan
UPDATE "User" SET "referralRewarded" = true WHERE "referredById" IS NOT NULL;

ALTER TABLE "User" DROP COLUMN "avatarUrl";

-- CreateTable
CREATE TABLE "VerifyCode" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "purpose" "CodePurpose" NOT NULL,
    "target" TEXT NOT NULL,
    "codeHash" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "consumedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerifyCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "VerifyCode_userId_purpose_createdAt_idx" ON "VerifyCode"("userId", "purpose", "createdAt");

-- AddForeignKey
ALTER TABLE "Avatar" ADD CONSTRAINT "Avatar_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerifyCode" ADD CONSTRAINT "VerifyCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
