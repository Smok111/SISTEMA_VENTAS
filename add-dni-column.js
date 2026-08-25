const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  try {
    console.log('Adding DNI column to Cliente table...');
    await prisma.$executeRawUnsafe('ALTER TABLE "Cliente" ADD COLUMN "dni" TEXT');
    await prisma.$executeRawUnsafe('CREATE UNIQUE INDEX "Cliente_dni_key" ON "Cliente"("dni")');
    console.log('DNI column added successfully!');
  } catch (error) {
    console.error('Error (might already exist):', error.message);
  } finally {
    await prisma.$disconnect();
  }
}

main();
