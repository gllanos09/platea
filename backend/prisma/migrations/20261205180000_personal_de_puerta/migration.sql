-- Personal de puerta: cuentas que solo validan entradas de un organizador.
ALTER TYPE "Role" ADD VALUE 'STAFF';

ALTER TABLE "User" ADD COLUMN "organizerId" TEXT;

ALTER TABLE "User" ADD CONSTRAINT "User_organizerId_fkey" FOREIGN KEY ("organizerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
