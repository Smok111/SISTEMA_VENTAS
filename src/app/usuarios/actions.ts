'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function crearUsuario(formData: FormData) {
  try {
    const nombre = formData.get('nombre') as string;
    const email = formData.get('email') as string;
    const rol = formData.get('rol') as string;

    if (!nombre || !email || !rol) {
      return { success: false, error: 'Todos los campos son obligatorios' };
    }

    // Validar si el email ya existe
    const existe = await prisma.usuario.findUnique({
      where: { email },
    });

    if (existe) {
      return { success: false, error: 'Ya existe un usuario con ese correo electrónico' };
    }

    const usuario = await prisma.usuario.create({
      data: { nombre, email, rol },
    });

    revalidatePath('/usuarios');
    return { success: true, data: usuario };
  } catch (error: any) {
    console.error('Error creando usuario:', error);
    return { success: false, error: 'Error al crear el usuario en la base de datos' };
  }
}

export async function eliminarUsuario(id: number) {
  try {
    await prisma.usuario.delete({
      where: { id },
    });

    revalidatePath('/usuarios');
    return { success: true };
  } catch (error: any) {
    console.error('Error eliminando usuario:', error);
    return { success: false, error: 'Error al eliminar el usuario' };
  }
}
