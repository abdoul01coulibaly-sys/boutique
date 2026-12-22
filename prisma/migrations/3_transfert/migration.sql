-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "transferAt" TIMESTAMP(3),
ADD COLUMN     "transferOperator" TEXT,
ADD COLUMN     "transferPhone" TEXT,
ADD COLUMN     "transferRef" TEXT;

