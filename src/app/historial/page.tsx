import { prisma } from '@/lib/prisma';
import HistorialClient from './HistorialClient';
import { cookies } from 'next/headers';
import { verifyJwtToken } from '@/lib/auth';

export default async function HistorialPage() {
  const ordenes = await prisma.orden.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      cliente: true,
      items: {
        include: {
          producto: true
        }
      }
    }
  });

  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;
  let rol = 'CAJERO';
  if (token) {
    const payload = await verifyJwtToken(token);
    if (payload) rol = payload.rol as string;
  }

  return <HistorialClient ordenesIniciales={ordenes} rol={rol} />;
}
