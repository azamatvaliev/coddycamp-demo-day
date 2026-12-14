-- CreateEnum
CREATE TYPE "AdminActionType" AS ENUM ('BLOCK_USER', 'UNBLOCK_USER', 'REMOVE_LISTING', 'RESTORE_LISTING', 'RESOLVE_COMPLAINT');

-- DropIndex
DROP INDEX "Conversation_ownerId_idx";

-- DropIndex
DROP INDEX "Conversation_starterId_idx";

-- DropIndex
DROP INDEX "Listing_fromId_idx";

-- DropIndex
DROP INDEX "Listing_ownerId_idx";

-- CreateTable
CREATE TABLE "AdminAction" (
    "id" TEXT NOT NULL,
    "adminId" TEXT NOT NULL,
    "action" "AdminActionType" NOT NULL,
    "targetId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AdminAction_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AdminAction_adminId_createdAt_idx" ON "AdminAction"("adminId", "createdAt");

-- CreateIndex
CREATE INDEX "AdminAction_targetId_idx" ON "AdminAction"("targetId");

-- CreateIndex
CREATE INDEX "Complaint_reporterId_idx" ON "Complaint"("reporterId");

-- CreateIndex
CREATE INDEX "Conversation_starterId_lastMessageAt_idx" ON "Conversation"("starterId", "lastMessageAt");

-- CreateIndex
CREATE INDEX "Conversation_ownerId_lastMessageAt_idx" ON "Conversation"("ownerId", "lastMessageAt");

-- CreateIndex
CREATE INDEX "Listing_type_status_createdAt_idx" ON "Listing"("type", "status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Listing_fromId_toId_idx" ON "Listing"("fromId", "toId");

-- CreateIndex
CREATE INDEX "Listing_from2Id_idx" ON "Listing"("from2Id");

-- CreateIndex
CREATE INDEX "Listing_to2Id_idx" ON "Listing"("to2Id");

-- CreateIndex
CREATE INDEX "Listing_ownerId_createdAt_idx" ON "Listing"("ownerId", "createdAt");

-- CreateIndex
CREATE INDEX "Listing_boostedUntil_idx" ON "Listing"("boostedUntil");

-- CreateIndex
CREATE INDEX "Message_senderId_idx" ON "Message"("senderId");

-- CreateIndex
CREATE INDEX "Rating_conversationId_idx" ON "Rating"("conversationId");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE INDEX "User_referredById_idx" ON "User"("referredById");

-- CreateIndex
CREATE INDEX "User_createdAt_idx" ON "User"("createdAt");

-- AddForeignKey
ALTER TABLE "AdminAction" ADD CONSTRAINT "AdminAction_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;


-- Ma'lumot to'g'riligi bazaning o'zida kafolatlanadi (dastur xato qilsa ham noto'g'ri qator yozilmaydi)
ALTER TABLE "User" ADD CONSTRAINT "User_boostDays_check" CHECK ("boostDays" >= 0);
ALTER TABLE "Rating" ADD CONSTRAINT "Rating_stars_check" CHECK ("stars" BETWEEN 1 AND 5);
ALTER TABLE "Rating" ADD CONSTRAINT "Rating_self_check" CHECK ("fromId" <> "toId");
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_self_check" CHECK ("starterId" <> "ownerId");
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_weight_check" CHECK ("weightT" > 0);
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_price_check" CHECK ("price" IS NULL OR "price" >= 0);
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_trucks_check" CHECK ("trucks" >= 1);
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_dates_check" CHECK ("dateTo" IS NULL OR "dateTo" >= "dateFrom");
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_cargo_to_check" CHECK ("type" = 'TRANSPORT' OR "toId" IS NOT NULL);
