import { prisma } from '@/lib/prisma';
import ClientesClient from './ClientesClient';

export default async function ClientesPage() {
  const clientes = await prisma.cliente.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { ordenes: true }
      }
    }
  });

  return <ClientesClient clientes={clientes} />;
}
