'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

// Obtiene la caja que esté actualmente abierta
export async function getCajaActual() {
  try {
    const caja = await prisma.caja.findFirst({
      where: { estado: 'ABIERTA' },
      include: {
        movimientos: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    return { success: true, data: caja };
  } catch (error) {
    console.error('Error fetching caja:', error);
    return { success: false, error: 'Error al obtener la caja actual' };
  }
}

// Obtiene el historial de cajas cerradas
export async function getCajasCerradas() {
  try {
    const cajas = await prisma.caja.findMany({
      where: { estado: 'CERRADA' },
      include: {
        movimientos: {
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 20 // Últimos 20 turnos por rendimiento
    });
    return { success: true, data: cajas };
  } catch (error) {
    console.error('Error fetching cajas cerradas:', error);
    return { success: false, error: 'Error al obtener el historial de cajas' };
  }
}

// Abre un nuevo turno de caja
export async function abrirCaja(formData: FormData) {
  try {
    const fondoInicial = parseFloat(formData.get('fondoInicial') as string);

    // Verificar si ya hay una abierta
    const existente = await prisma.caja.findFirst({ where: { estado: 'ABIERTA' } });
    if (existente) {
      return { success: false, error: 'Ya existe una caja abierta' };
    }

    const nuevaCaja = await prisma.caja.create({
      data: {
        fondoInicial,
        estado: 'ABIERTA',
      },
    });

    revalidatePath('/caja');
    return { success: true, data: nuevaCaja };
  } catch (error) {
    console.error('Error opening caja:', error);
    return { success: false, error: 'Error al abrir la caja' };
  }
}

// Agrega un movimiento (Ingreso/Egreso) a la caja actual
export async function agregarMovimiento(formData: FormData) {
  try {
    const cajaId = parseInt(formData.get('cajaId') as string);
    const concepto = formData.get('concepto') as string;
    const tipo = formData.get('tipo') as string; // INGRESO o EGRESO
    const monto = parseFloat(formData.get('monto') as string);
    const metodoPago = formData.get('metodoPago') as string;

    const caja = await prisma.caja.findUnique({ where: { id: cajaId } });
    if (!caja || caja.estado !== 'ABIERTA') {
      return { success: false, error: 'La caja no está abierta' };
    }

    const movimiento = await prisma.movimientoCaja.create({
      data: {
        cajaId,
        concepto,
        tipo,
        monto,
        metodoPago,
      },
    });

    revalidatePath('/caja');
    return { success: true, data: movimiento };
  } catch (error) {
    console.error('Error adding movimiento:', error);
    return { success: false, error: 'Error al registrar el movimiento' };
  }
}

// Cierra la caja actual
export async function cerrarCaja(formData: FormData) {
  try {
    const cajaId = parseInt(formData.get('cajaId') as string);
    const montoFinal = parseFloat(formData.get('montoFinal') as string);
    const observaciones = formData.get('observaciones') as string;

    const caja = await prisma.caja.findUnique({ where: { id: cajaId } });
    if (!caja || caja.estado !== 'ABIERTA') {
      return { success: false, error: 'La caja ya está cerrada o no existe' };
    }

    const cajaCerrada = await prisma.caja.update({
      where: { id: cajaId },
      data: {
        estado: 'CERRADA',
        montoFinal,
        observaciones,
      },
    });

    revalidatePath('/caja');
    return { success: true, data: cajaCerrada };
  } catch (error) {
    console.error('Error closing caja:', error);
    return { success: false, error: 'Error al cerrar la caja' };
  }
}
