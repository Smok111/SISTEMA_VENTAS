'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

type CartItem = {
  id: number;
  nombre: string;
  precio: number;
  cantidad: number;
};

export async function procesarVenta(
  items: CartItem[], 
  metodoPago: string, 
  clienteId: number | null = null, 
  clienteInfo?: { documento: string, nombre: string, tipoDocumento: string, direccion?: string },
  opciones: { esCotizacion?: boolean, descuento?: number, esCredito?: boolean, pagoMixto?: { efectivo: number, tarjeta: number } } = {}
) {
  try {
    const { esCotizacion = false, descuento = 0, esCredito = false } = opciones;

    // 1. Validar que exista una caja ABIERTA solo si NO es cotización y NO es a crédito
    let cajaAbierta = null;
    if (!esCotizacion && !esCredito) {
      cajaAbierta = await prisma.caja.findFirst({
        where: { estado: 'ABIERTA' },
      });
      if (!cajaAbierta) {
        return { success: false, error: 'No hay ninguna caja abierta. Ve a la sección de Caja para abrir tu turno.' };
      }
    }

    if (items.length === 0) {
      return { success: false, error: 'El carrito está vacío.' };
    }

    const subtotal = items.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
    const totalVenta = Math.max(0, subtotal - descuento);

    // 2. Transacción de Prisma (Todo o nada)
    const result = await prisma.$transaction(async (tx) => {
      let finalClienteId = clienteId;

      // Si nos pasaron un documento nuevo, lo buscamos o creamos
      if (clienteInfo && clienteInfo.documento && clienteInfo.nombre) {
        const existingCliente = await tx.cliente.findUnique({
          where: { documento: clienteInfo.documento }
        });
        if (existingCliente) {
          finalClienteId = existingCliente.id;
        } else {
          const newCliente = await tx.cliente.create({
            data: {
              documento: clienteInfo.documento,
              nombre: clienteInfo.nombre,
              tipoDocumento: clienteInfo.tipoDocumento,
              direccion: clienteInfo.direccion || null
            }
          });
          finalClienteId = newCliente.id;
        }
      }

      // A. Crear la orden y sus items
      const nuevaOrden = await tx.orden.create({
        data: {
          total: totalVenta,
          clienteId: finalClienteId || null,
          esCotizacion,
          descuento,
          estadoCredito: esCredito ? 'PENDIENTE' : null,
          items: {
            create: items.map(item => ({
              productoId: item.id,
              cantidad: item.cantidad,
              precio: item.precio
            }))
          }
        },
      });

      // B. Si es cotización, detenemos aquí (no resta stock ni caja)
      if (esCotizacion) {
        return nuevaOrden;
      }

      // C. Actualizar cada producto (Stock, Ventas, Ingresos)
      for (const item of items) {
        const productoDb = await tx.producto.findUnique({ where: { id: item.id } });
        
        if (!productoDb || productoDb.stock < item.cantidad) {
          throw new Error(`No hay suficiente stock para el producto: ${item.nombre}`);
        }

        await tx.producto.update({
          where: { id: item.id },
          data: {
            stock: { decrement: item.cantidad },
            ventas: { increment: item.cantidad },
            ingresos: { increment: item.precio * item.cantidad },
            kardex: {
              create: {
                tipo: 'SALIDA',
                motivo: 'VENTA',
                cantidad: item.cantidad,
                stockPrevio: productoDb.stock,
                stockNuevo: productoDb.stock - item.cantidad,
                usuario: 'CAJERO'
              }
            }
          },
        });
      }

      // D. Registrar el ingreso en la Caja Activa solo si NO es crédito
      if (!esCredito && cajaAbierta) {
        if (opciones.pagoMixto && metodoPago === 'MIXTO') {
          if (opciones.pagoMixto.efectivo > 0) {
            await tx.movimientoCaja.create({
              data: {
                cajaId: cajaAbierta.id,
                concepto: 'Venta (Mixto - Efectivo)',
                tipo: 'INGRESO',
                monto: opciones.pagoMixto.efectivo,
                metodoPago: 'EFECTIVO',
              },
            });
          }
          if (opciones.pagoMixto.tarjeta > 0) {
            await tx.movimientoCaja.create({
              data: {
                cajaId: cajaAbierta.id,
                concepto: 'Venta (Mixto - Tarjeta)',
                tipo: 'INGRESO',
                monto: opciones.pagoMixto.tarjeta,
                metodoPago: 'TARJETA',
              },
            });
          }
        } else {
          await tx.movimientoCaja.create({
            data: {
              cajaId: cajaAbierta.id,
              concepto: 'Venta en Mostrador',
              tipo: 'INGRESO',
              monto: totalVenta,
              metodoPago: metodoPago,
            },
          });
        }
      }

      return nuevaOrden;
    });

    // Refrescar las páginas para que se vean los nuevos datos
    revalidatePath('/ventas');
    revalidatePath('/caja');
    revalidatePath('/clientes');
    revalidatePath('/');
    
    // Retornamos también el ID de la orden para el ticket
    return { success: true, ordenId: result.id };
  } catch (error: any) {
    console.error('Error procesando venta:', error);
    return { success: false, error: error.message || 'Error interno al procesar la venta.' };
  }
}
