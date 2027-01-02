-- Sync schema drift between 20261217060900_init and prisma/schema.prisma
-- Adds ContactMessage CRM notes/status index, BlogPost SEO fields, and PageView analytics table.

-- AlterTable ContactMessage
ALTER TABLE "ContactMessage"
  ADD COLUMN "internalNotes" TEXT,
  ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX "ContactMessage_status_createdAt_idx" ON "ContactMessage"("status", "createdAt");

-- AlterTable BlogPost
ALTER TABLE "BlogPost"
  ADD COLUMN "seoTitle" TEXT,
  ADD COLUMN "metaDescription" TEXT;

-- CreateTable PageView
CREATE TABLE "PageView" (
  "id" TEXT NOT NULL,
  "path" TEXT NOT NULL,
  "referrer" TEXT NOT NULL DEFAULT 'Direct',
  "sessionHash" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT "PageView_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PageView_createdAt_idx" ON "PageView"("createdAt");
CREATE INDEX "PageView_path_createdAt_idx" ON "PageView"("path", "createdAt");
CREATE INDEX "PageView_sessionHash_createdAt_idx" ON "PageView"("sessionHash", "createdAt");
