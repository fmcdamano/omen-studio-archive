-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "lastName" TEXT NOT NULL,
    "firstName" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "folderName" TEXT NOT NULL,
    "tags" TEXT NOT NULL,
    "fileCount" INTEGER NOT NULL DEFAULT 0,
    "storageBytes" BIGINT NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FileRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sessionId" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "sizeBytes" BIGINT NOT NULL,
    "r2Key" TEXT NOT NULL,
    "uploadedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FileRecord_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "Session" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Session_folderName_key" ON "Session"("folderName");

-- CreateIndex
CREATE INDEX "Session_lastName_idx" ON "Session"("lastName");

-- CreateIndex
CREATE INDEX "Session_firstName_idx" ON "Session"("firstName");

-- CreateIndex
CREATE INDEX "Session_year_idx" ON "Session"("year");

-- CreateIndex
CREATE INDEX "Session_month_idx" ON "Session"("month");

-- CreateIndex
CREATE UNIQUE INDEX "FileRecord_r2Key_key" ON "FileRecord"("r2Key");

-- CreateIndex
CREATE INDEX "FileRecord_sessionId_idx" ON "FileRecord"("sessionId");
