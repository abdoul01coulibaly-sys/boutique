-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "paymentRef" TEXT,
ADD COLUMN     "paymentToken" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Order_paymentRef_key" ON "Order"("paymentRef");

