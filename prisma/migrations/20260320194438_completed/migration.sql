-- CreateEnum
CREATE TYPE "QrEntryStatus" AS ENUM ('PENDING', 'SELFIE_SENT', 'SELFIE_DONE', 'QR_SENT', 'SCANNED', 'EXPIRED');

-- CreateTable
CREATE TABLE "Department" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "isPreset" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Department_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QrEntry" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "rollNo" TEXT,
    "departmentId" TEXT,
    "departmentName" TEXT,
    "validDate" TIMESTAMP(3) NOT NULL,
    "status" "QrEntryStatus" NOT NULL DEFAULT 'PENDING',
    "photoBlob" BYTEA,
    "photoMimeType" TEXT,
    "mailSent" BOOLEAN NOT NULL DEFAULT false,
    "mailSentAt" TIMESTAMP(3),
    "selfieMailSentAt" TIMESTAMP(3),
    "scanned" BOOLEAN NOT NULL DEFAULT false,
    "scannedAt" TIMESTAMP(3),
    "scannedById" TEXT,
    "addedByName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QrEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Department_name_key" ON "Department"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Department_code_key" ON "Department"("code");

-- CreateIndex
CREATE INDEX "QrEntry_validDate_idx" ON "QrEntry"("validDate");

-- CreateIndex
CREATE INDEX "QrEntry_email_idx" ON "QrEntry"("email");

-- CreateIndex
CREATE INDEX "QrEntry_status_idx" ON "QrEntry"("status");

-- CreateIndex
CREATE UNIQUE INDEX "QrEntry_email_validDate_key" ON "QrEntry"("email", "validDate");

-- AddForeignKey
ALTER TABLE "QrEntry" ADD CONSTRAINT "QrEntry_departmentId_fkey" FOREIGN KEY ("departmentId") REFERENCES "Department"("id") ON DELETE SET NULL ON UPDATE CASCADE;
