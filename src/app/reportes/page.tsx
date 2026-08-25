import { prisma } from '@/lib/prisma';
import ReportesClient from './ReportesClient';

export default async function ReportesPage() {
  // 1. Obtener todas las órdenes
  const ordenes = await prisma.orden.findMany({
    include: {
      items: {
        include: {
          producto: true
        }
      }
    }
  });

  // Calcular métricas del día (desde las 00:00:00 de hoy)
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);

  const ordenesDeHoy = ordenes.filter(o => new Date(o.createdAt) >= hoy);
  const ventasHoy = ordenesDeHoy.reduce((sum, o) => sum + o.total, 0);
  
  const ingresosTotales = ordenes.reduce((sum, o) => sum + o.total, 0);

  // 2. Calcular los productos más vendidos usando OrdenItem
  const productStats = new Map<number, { nombre: string; totalVendido: number; ingresosTotales: number }>();

  ordenes.forEach(orden => {
    orden.items.forEach(item => {
      const existing = productStats.get(item.productoId);
      if (existing) {
        existing.totalVendido += item.cantidad;
        existing.ingresosTotales += (item.cantidad * item.precio);
      } else {
        productStats.set(item.productoId, {
          nombre: item.producto.nombre,
          totalVendido: item.cantidad,
          ingresosTotales: item.cantidad * item.precio
        });
      }
    });
  });

  // Convertir a array y ordenar por mayor cantidad vendida
  const topProductos = Array.from(productStats.entries())
    .map(([id, data]) => ({
      id,
      ...data
    }))
    .sort((a, b) => b.totalVendido - a.totalVendido)
    .slice(0, 10); // Top 10

  const stats = {
    ventasHoy,
    ordenesHoy: ordenesDeHoy.length,
    ingresosTotales,
    totalOrdenes: ordenes.length,
  };

  return <ReportesClient stats={stats} topProductos={topProductos} />;
}
