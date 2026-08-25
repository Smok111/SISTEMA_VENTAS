'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function crearProducto(formData: FormData) {
  try {
    const nombre = formData.get('nombre') as string;
    const precio = parseFloat(formData.get('precio') as string);
    const stock = parseFloat(formData.get('stock') as string);
    const codigoBarrasStr = formData.get('codigoBarras') as string;
    const codigoBarras = codigoBarrasStr && codigoBarrasStr.trim() !== '' ? codigoBarrasStr.trim() : null;
    const categoria = (formData.get('categoria') as string) || 'General';
    const imagenStr = formData.get('imagen') as string;
    const imagen = imagenStr && imagenStr.trim() !== '' ? imagenStr.trim() : null;
    const esPesable = formData.get('esPesable') === 'true';

    if (!nombre || isNaN(precio) || isNaN(stock)) {
      return { success: false, error: 'Datos inválidos' };
    }

    const producto = await prisma.producto.create({
      data: {
        nombre,
        precio,
        stock,
        codigoBarras,
        categoria,
        imagen,
        esPesable,
        ventas: 0,
        ingresos: 0,
        kardex: {
          create: {
            tipo: 'ENTRADA',
            motivo: 'INICIAL',
            cantidad: stock,
            stockPrevio: 0,
            stockNuevo: stock,
            usuario: 'ADMIN'
          }
        }
      },
    });

    revalidatePath('/productos');
    revalidatePath('/ventas');
    return { success: true, data: producto };
  } catch (error: any) {
    console.error('Error creando producto:', error);
    return { success: false, error: 'Error al crear el producto' };
  }
}

export async function editarProducto(id: number, formData: FormData) {
  try {
    const nombre = formData.get('nombre') as string;
    const precio = parseFloat(formData.get('precio') as string);
    const stock = parseFloat(formData.get('stock') as string);
    const codigoBarrasStr = formData.get('codigoBarras') as string;
    const codigoBarras = codigoBarrasStr && codigoBarrasStr.trim() !== '' ? codigoBarrasStr.trim() : null;
    const categoria = (formData.get('categoria') as string) || 'General';
    const imagenStr = formData.get('imagen') as string;
    const imagen = imagenStr && imagenStr.trim() !== '' ? imagenStr.trim() : null;
    const esPesable = formData.get('esPesable') === 'true';

    if (!nombre || isNaN(precio) || isNaN(stock)) {
      return { success: false, error: 'Datos inválidos' };
    }

    const productoAntiguo = await prisma.producto.findUnique({ where: { id } });
    if (!productoAntiguo) return { success: false, error: 'Producto no encontrado' };

    const diff = stock - productoAntiguo.stock;

    const updateData: any = {
      nombre,
      precio,
      stock,
      codigoBarras,
      categoria,
      imagen,
      esPesable,
    };

    if (diff !== 0) {
      updateData.kardex = {
        create: {
          tipo: diff > 0 ? 'ENTRADA' : 'SALIDA',
          motivo: 'AJUSTE_MANUAL',
          cantidad: Math.abs(diff),
          stockPrevio: productoAntiguo.stock,
          stockNuevo: stock,
          usuario: 'ADMIN'
        }
      };
    }

    const producto = await prisma.producto.update({
      where: { id },
      data: updateData,
    });

    revalidatePath('/productos');
    revalidatePath('/ventas');
    return { success: true, data: producto };
  } catch (error: any) {
    console.error('Error editando producto:', error);
    return { success: false, error: 'Error al actualizar el producto' };
  }
}

export async function eliminarProducto(id: number) {
  try {
    // Intentar borrarlo físicamente
    await prisma.producto.delete({
      where: { id },
    });

    revalidatePath('/productos');
    revalidatePath('/ventas');
    return { success: true };
  } catch (error: any) {
    console.error('Error eliminando producto:', error);
    // Si falla porque ya está en una orden o en otra relación
    return { 
      success: false, 
      error: 'No se puede eliminar porque este producto ya tiene un historial de ventas registrado.' 
    };
  }
}
