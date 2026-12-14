-- CreateEnum
CREATE TYPE "CargoCategory" AS ENUM ('FOOD', 'FRUIT_VEG', 'GRAIN', 'DRINKS', 'FURNITURE', 'DISHES', 'APPLIANCES', 'TEXTILE', 'COTTON', 'BUILDING', 'METAL', 'EQUIPMENT', 'CHEMICALS', 'CONSUMER', 'AUTO', 'MOVING', 'OTHER');

-- CreateEnum
CREATE TYPE "VehicleKind" AS ENUM ('TRUCK', 'SEMI', 'HITCH');

-- CreateEnum
CREATE TYPE "LoadMode" AS ENUM ('FULL', 'PARTIAL', 'PARTIAL_OK');

-- CreateEnum
CREATE TYPE "PriceUnit" AS ENUM ('TOTAL', 'PER_KM', 'PER_TON');

-- CreateEnum
CREATE TYPE "Messenger" AS ENUM ('TELEGRAM', 'WHATSAPP', 'VIBER');

-- AlterTable
ALTER TABLE "Listing" ADD COLUMN     "category" "CargoCategory",
ADD COLUMN     "from2Id" TEXT,
ADD COLUMN     "hasGps" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "heightM" DECIMAL(5,2),
ADD COLUMN     "lengthM" DECIMAL(5,2),
ADD COLUMN     "loadMode" "LoadMode" NOT NULL DEFAULT 'FULL',
ADD COLUMN     "messengers" "Messenger"[] DEFAULT ARRAY[]::"Messenger"[],
ADD COLUMN     "priceUnit" "PriceUnit" NOT NULL DEFAULT 'TOTAL',
ADD COLUMN     "to2Id" TEXT,
ADD COLUMN     "trucks" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "vehicleKind" "VehicleKind",
ADD COLUMN     "widthM" DECIMAL(5,2);

-- CreateIndex
CREATE INDEX "Listing_category_idx" ON "Listing"("category");

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_from2Id_fkey" FOREIGN KEY ("from2Id") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Listing" ADD CONSTRAINT "Listing_to2Id_fkey" FOREIGN KEY ("to2Id") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;
