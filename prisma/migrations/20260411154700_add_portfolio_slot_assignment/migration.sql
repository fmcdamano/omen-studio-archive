-- CreateTable
CREATE TABLE "PortfolioSlotAssignment" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slotId" TEXT NOT NULL,
    "tierLabel" TEXT NOT NULL,
    "fileId" TEXT NOT NULL,
    "sourceR2Key" TEXT NOT NULL,
    "processedR2Key" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'READY',
    "version" INTEGER NOT NULL DEFAULT 1,
    "checksum" TEXT,
    "lastSyncedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PortfolioSlotAssignment_fileId_fkey" FOREIGN KEY ("fileId") REFERENCES "FileRecord" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "WebsiteIntegrationConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "websiteBaseUrl" TEXT NOT NULL,
    "slotManifestPath" TEXT NOT NULL DEFAULT '/api/slot-manifest',
    "ingestPath" TEXT NOT NULL DEFAULT '/api/integrations/archive/ingest',
    "protocolVersion" TEXT NOT NULL DEFAULT 'v1',
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "PortfolioSlotAssignment_slotId_key" ON "PortfolioSlotAssignment"("slotId");

-- CreateIndex
CREATE INDEX "PortfolioSlotAssignment_fileId_idx" ON "PortfolioSlotAssignment"("fileId");

-- CreateIndex
CREATE INDEX "PortfolioSlotAssignment_tierLabel_idx" ON "PortfolioSlotAssignment"("tierLabel");

-- CreateIndex
CREATE INDEX "PortfolioSlotAssignment_status_idx" ON "PortfolioSlotAssignment"("status");
