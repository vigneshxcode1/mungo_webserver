-- CreateTable (only the OtpSession table creation remains; other changes were already applied)
CREATE TABLE IF NOT EXISTS "OtpSession" (
    "id" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OtpSession_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "OtpSession_phone_idx" ON "OtpSession"("phone");
