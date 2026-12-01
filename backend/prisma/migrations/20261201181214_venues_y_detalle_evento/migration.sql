-- CreateEnum
CREATE TYPE "Category" AS ENUM ('CONCIERTO', 'TEATRO', 'STANDUP', 'DANZA', 'CONFERENCIA', 'INFANTIL');

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "category" "Category" NOT NULL DEFAULT 'TEATRO',
ADD COLUMN     "durationMin" INTEGER,
ADD COLUMN     "minAge" INTEGER,
ADD COLUMN     "venueId" TEXT,
ADD COLUMN     "videoUrl" TEXT;

-- CreateTable
CREATE TABLE "Venue" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "district" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "template" "VenueTemplate" NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Venue_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Venue_slug_key" ON "Venue"("slug");

-- AddForeignKey
ALTER TABLE "Event" ADD CONSTRAINT "Event_venueId_fkey" FOREIGN KEY ("venueId") REFERENCES "Venue"("id") ON DELETE SET NULL ON UPDATE CASCADE;
