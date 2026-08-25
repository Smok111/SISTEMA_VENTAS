'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function crearCliente(formData: FormData) {
  try {
    const nombre = formData.get('nombre') as string;
    const email = formData.get('email') as string;
    const documento = formData.get('documento') as string;
    const direccion = formData.get('direccion') as string;
    const telefono = formData.get('telefono') as string;

    if (!nombre || nombre.trim() === '') {
      return { success: false, error: 'El nombre es obligatorio' };
    }

    const tipoDocumento = (documento && documento.length === 11) ? 'RUC' : 'DNI';

    const cliente = await prisma.cliente.create({
      data: {
        nombre,
        documento: documento || null,
        tipoDocumento,
        direccion: direccion || null,
        telefono: telefono || null,
        email: email || null,
      },
    });

    revalidatePath('/clientes');
    return { success: true, data: cliente };
  } catch (error: any) {
    console.error('Error creando cliente:', error);
    return { success: false, error: error.message || 'Error al crear el cliente' };
  }
}

export async function eliminarCliente(id: number) {
  try {
    // Verificar si el cliente tiene órdenes asociadas
    const cliente = await prisma.cliente.findUnique({
      where: { id },
      include: {
        _count: {
          select: { ordenes: true }
        }
      }
    });

    if (cliente && cliente._count.ordenes > 0) {
      return { success: false, error: 'No se puede eliminar un cliente con historial de compras.' };
    }

    await prisma.cliente.delete({
      where: { id },
    });

    revalidatePath('/clientes');
    return { success: true };
  } catch (error: any) {
    console.error('Error eliminando cliente:', error);
    return { success: false, error: 'Error al eliminar el cliente' };
  }
}
