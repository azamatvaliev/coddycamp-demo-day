-- AlterEnum
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "BodyType" ADD VALUE 'COVERED_WAGON';
ALTER TYPE "BodyType" ADD VALUE 'GONDOLA';
ALTER TYPE "BodyType" ADD VALUE 'PLATFORM';
ALTER TYPE "BodyType" ADD VALUE 'HOPPER';

-- AlterEnum
ALTER TYPE "LocationKind" ADD VALUE 'COUNTRY';

-- AlterEnum
ALTER TYPE "VehicleKind" ADD VALUE 'WAGON';
