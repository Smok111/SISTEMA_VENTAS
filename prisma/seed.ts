import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import 'dotenv/config';

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Start seeding...');

  // 1. Create some customers
  const cliente1 = await prisma.cliente.create({
    data: {
      nombre: 'Luis Anthony',
      email: 'luis@example.com',
    },
  });

  const cliente2 = await prisma.cliente.create({
    data: {
      nombre: 'Empresa XYZ',
      email: 'contacto@xyz.com',
    },
  });

  // 2. Create products
  const p1 = await prisma.producto.create({
    data: { nombre: 'Teclado Mecánico', precio: 120.5, stock: 50, ventas: 1245, ingresos: 150022.5 },
  });
  const p2 = await prisma.producto.create({
    data: { nombre: 'Mouse Inalámbrico', precio: 45.0, stock: 120, ventas: 842, ingresos: 37890.0 },
  });
  const p3 = await prisma.producto.create({
    data: { nombre: 'Monitor 27" 144Hz', precio: 320.0, stock: 30, ventas: 607, ingresos: 194240.0 },
  });
  const p4 = await prisma.producto.create({
    data: { nombre: 'Auriculares Gaming', precio: 85.0, stock: 80, ventas: 512, ingresos: 43520.0 },
  });

  // 3. Create some orders (Ventas)
  await prisma.orden.create({ data: { total: 165.5, clienteId: cliente1.id } });
  await prisma.orden.create({ data: { total: 320.0, clienteId: cliente2.id } });
  await prisma.orden.create({ data: { total: 120.5, clienteId: cliente1.id } });
  await prisma.orden.create({ data: { total: 450.0, clienteId: cliente2.id } });

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
