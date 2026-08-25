import { prisma } from '@/lib/prisma';
import TareasClient from './TareasClient';

export default async function TareasPage() {
  const tareas = await prisma.tarea.findMany({
    orderBy: [
      { estado: 'desc' }, // PENDIENTE primero, luego COMPLETADA (por orden alfabético: P > C)
      { createdAt: 'desc' }
    ]
  });

  return <TareasClient tareas={tareas} />;
}
