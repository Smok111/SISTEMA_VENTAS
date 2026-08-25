'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getConfiguracion() {
  let config = await prisma.configuracion.findUnique({
    where: { id: 1 },
  });

  if (!config) {
    config = await prisma.configuracion.create({
      data: {
        id: 1,
        nombreEmpresa: 'Mi Negocio',
        moneda: 'S/',
        tasaImpuesto: 18.0,
      },
    });
  }
  return config;
}

export async function actualizarConfiguracion(formData: FormData) {
  try {
    const nombreEmpresa = formData.get('nombreEmpresa') as string;
    const moneda = formData.get('moneda') as string;
    const tasaImpuesto = parseFloat(formData.get('tasaImpuesto') as string);

    if (!nombreEmpresa || !moneda || isNaN(tasaImpuesto)) {
      return { success: false, error: 'Revisa los datos ingresados.' };
    }

    const config = await prisma.configuracion.update({
      where: { id: 1 },
      data: {
        nombreEmpresa,
        moneda,
        tasaImpuesto,
      },
    });

    // Como la configuración puede afectar a toda la app, revalidamos todo
    revalidatePath('/', 'layout');
    
    return { success: true, data: config };
  } catch (error: any) {
    console.error('Error actualizando configuración:', error);
    return { success: false, error: 'Error al actualizar configuración' };
  }
}
