-- AlterTable
ALTER TABLE "equipment" ADD COLUMN     "stationId" TEXT;

-- CreateTable
CREATE TABLE "stations" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "institutionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "stations_institutionId_idx" ON "stations"("institutionId");

-- CreateIndex
CREATE UNIQUE INDEX "stations_institutionId_name_key" ON "stations"("institutionId", "name");

-- CreateIndex
CREATE INDEX "equipment_stationId_idx" ON "equipment"("stationId");

-- AddForeignKey
ALTER TABLE "stations" ADD CONSTRAINT "stations_institutionId_fkey" FOREIGN KEY ("institutionId") REFERENCES "institutions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "equipment" ADD CONSTRAINT "equipment_stationId_fkey" FOREIGN KEY ("stationId") REFERENCES "stations"("id") ON DELETE SET NULL ON UPDATE CASCADE;
