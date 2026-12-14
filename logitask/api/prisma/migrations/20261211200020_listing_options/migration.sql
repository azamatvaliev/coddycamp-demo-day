-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "humanitarian" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "optionValues" JSONB,
ADD COLUMN     "options" TEXT[] DEFAULT ARRAY[]::TEXT[];
