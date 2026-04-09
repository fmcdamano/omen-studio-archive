-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "token" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'CONFIRMED',
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "sessionType" TEXT NOT NULL,
    "packageId" TEXT NOT NULL,
    "preferredDate" DATETIME NOT NULL,
    "contactNumber" TEXT NOT NULL,
    "email" TEXT,
    "notes" TEXT,
    "googleCalendarEventId" TEXT,
    "archivePayloadJson" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "Booking_token_key" ON "Booking"("token");

-- CreateIndex
CREATE INDEX "Booking_preferredDate_idx" ON "Booking"("preferredDate");

-- CreateIndex
CREATE INDEX "Booking_status_idx" ON "Booking"("status");

-- CreateIndex
CREATE INDEX "Booking_source_idx" ON "Booking"("source");
