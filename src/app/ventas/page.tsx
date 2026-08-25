import { prisma } from '@/lib/prisma';
import { cookies } from 'next/headers';
import PosClient from './PosClient';

export default async function VentasPage() {
  const cookieStore = await cookies();
  const rol = cookieStore.get('rol')?.value || 'CAJERO';

  const productos = await prisma.producto.findMany({
    orderBy: { nombre: 'asc' },
  });

  const clientes = await prisma.cliente.findMany({
    orderBy: { nombre: 'asc' },
  });

  return <PosClient productos={productos} clientes={clientes} rol={rol} />;
}
