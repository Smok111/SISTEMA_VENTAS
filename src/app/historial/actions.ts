'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function anularVenta(ordenId: number) {
  try {
    // 1. Verificar que la orden exista y no esté anulada
    const orden = await prisma.orden.findUnique({
      where: { id: ordenId },
      include: { items: true } // El modelo de schema actual se llama "items" no "ordenItems"
    });

    if (!orden) {
      return { success: false, error: 'Orden no encontrada.' };
    }

    if (orden.estado === 'ANULADA') {
      return { success: false, error: 'La orden ya está anulada.' };
    }

    // 2. Ejecutar transacción para devolver el stock, cambiar estado y registrar egreso en caja
    await prisma.$transaction(async (tx) => {
      // Devolver stock de cada item y restar la estadística de ventas/ingresos del producto
      for (const item of orden.items) {
        const productoDb = await tx.producto.findUnique({ where: { id: item.productoId } });
        if (!productoDb) continue;

        await tx.producto.update({
          where: { id: item.productoId },
          data: {
            stock: { increment: item.cantidad },
            ventas: { decrement: item.cantidad },
            ingresos: { decrement: (item.precio * item.cantidad) },
            kardex: {
              create: {
                tipo: 'ENTRADA',
                motivo: 'ANULACION',
                cantidad: item.cantidad,
                stockPrevio: productoDb.stock,
                stockNuevo: productoDb.stock + item.cantidad,
                usuario: 'ADMIN' // o CAJERO
              }
            }
          },
        });
      }

      // Cambiar el estado de la orden a ANULADA
      await tx.orden.update({
        where: { id: ordenId },
        data: { estado: 'ANULADA' }
      });

      // Si hay caja abierta, registrar la salida de dinero
      const cajaAbierta = await tx.caja.findFirst({ where: { estado: 'ABIERTA' } });
      if (cajaAbierta) {
        await tx.movimientoCaja.create({
          data: {
            cajaId: cajaAbierta.id,
            concepto: `Anulación de Ticket #${ordenId}`,
            tipo: 'EGRESO',
            monto: orden.total,
            metodoPago: 'EFECTIVO' // Asumimos efectivo por defecto para devoluciones, a futuro se puede mejorar
          }
        });
      }
    });

    revalidatePath('/historial');
    revalidatePath('/ventas');
    revalidatePath('/productos');
    revalidatePath('/');
    
    return { success: true };
  } catch (error: any) {
    console.error('Error anulando venta:', error);
    return { success: false, error: 'Error interno al anular la venta.' };
  }
}

export async function saldarDeuda(ordenId: number, metodoPago: string) {
  try {
    const orden = await prisma.orden.findUnique({ where: { id: ordenId } });
    
    if (!orden) return { success: false, error: 'Orden no encontrada.' };
    if (orden.estadoCredito !== 'PENDIENTE') return { success: false, error: 'Esta orden no está pendiente de pago.' };

    const cajaAbierta = await prisma.caja.findFirst({ where: { estado: 'ABIERTA' } });
    if (!cajaAbierta) return { success: false, error: 'Debes abrir una caja para cobrar la deuda.' };

    await prisma.$transaction(async (tx) => {
      await tx.orden.update({
        where: { id: ordenId },
        data: { estadoCredito: 'PAGADO' }
      });

      await tx.movimientoCaja.create({
        data: {
          cajaId: cajaAbierta.id,
          concepto: `Pago de Deuda Ticket #${ordenId}`,
          tipo: 'INGRESO',
          monto: orden.total,
          metodoPago: metodoPago
        }
      });
    });

    revalidatePath('/historial');
    revalidatePath('/caja');
    revalidatePath('/');
    
    return { success: true };
  } catch (error: any) {
    console.error('Error saldando deuda:', error);
    return { success: false, error: 'Error interno al saldar la deuda.' };
  }
}
