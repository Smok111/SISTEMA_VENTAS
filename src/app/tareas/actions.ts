'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function crearTarea(formData: FormData) {
  try {
    const titulo = formData.get('titulo') as string;
    const descripcion = formData.get('descripcion') as string;

    if (!titulo || titulo.trim() === '') {
      return { success: false, error: 'El título es obligatorio' };
    }

    const tarea = await prisma.tarea.create({
      data: {
        titulo,
        descripcion: descripcion || null,
        estado: 'PENDIENTE',
      },
    });

    revalidatePath('/tareas');
    return { success: true, data: tarea };
  } catch (error: any) {
    console.error('Error creando tarea:', error);
    return { success: false, error: 'Error al crear la tarea' };
  }
}

export async function cambiarEstadoTarea(id: number, completada: boolean) {
  try {
    const estado = completada ? 'COMPLETADA' : 'PENDIENTE';
    await prisma.tarea.update({
      where: { id },
      data: { estado },
    });

    revalidatePath('/tareas');
    return { success: true };
  } catch (error: any) {
    console.error('Error actualizando tarea:', error);
    return { success: false, error: 'Error al actualizar la tarea' };
  }
}

export async function eliminarTarea(id: number) {
  try {
    await prisma.tarea.delete({
      where: { id },
    });

    revalidatePath('/tareas');
    return { success: true };
  } catch (error: any) {
    console.error('Error eliminando tarea:', error);
    return { success: false, error: 'Error al eliminar la tarea' };
  }
}
