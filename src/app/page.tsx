import { prisma } from '@/lib/prisma';
import DashboardClient from '@/components/DashboardClient';

export default async function Home() {
  const ahora = new Date();
  const hace7Dias = new Date(ahora);
  hace7Dias.setDate(ahora.getDate() - 6);
  hace7Dias.setHours(0, 0, 0, 0);

  const ayer = new Date(ahora);
  ayer.setDate(ahora.getDate() - 1);
  ayer.setHours(0, 0, 0, 0);
  const hoy = new Date(ahora);
  hoy.setHours(0, 0, 0, 0);

  // 1. Obtener todas las órdenes de los últimos 7 días
  const ordenes7Dias = await prisma.orden.findMany({
    where: { createdAt: { gte: hace7Dias }, estado: 'COMPLETADA' },
    orderBy: { createdAt: 'asc' }
  });

  // 2. Agrupar ingresos por día para el gráfico principal
  const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const chartDataMap = new Map();
  for (let i = 0; i < 7; i++) {
    const d = new Date(hace7Dias);
    d.setDate(d.getDate() + i);
    const dayName = diasSemana[d.getDay()];
    const dateStr = d.toISOString().split('T')[0];
    chartDataMap.set(dateStr, { name: dayName, dateStr, ingresos: 0, ordenes: 0 });
  }

  let ventasHoy = 0;
  let ventasAyer = 0;
  let ordenesHoy = 0;
  let ordenesAyer = 0;

  ordenes7Dias.forEach(o => {
    const dateStr = o.createdAt.toISOString().split('T')[0];
    const data = chartDataMap.get(dateStr);
    if (data) {
      data.ingresos += o.total;
      data.ordenes += 1;
    }

    if (o.createdAt >= hoy) {
      ventasHoy += o.total;
      ordenesHoy += 1;
    } else if (o.createdAt >= ayer && o.createdAt < hoy) {
      ventasAyer += o.total;
      ordenesAyer += 1;
    }
  });

  const chartData = Array.from(chartDataMap.values());

  // Tendencias (%)
  const calcTrend = (hoy: number, ayer: number) => {
    if (ayer === 0) return hoy > 0 ? 100 : 0;
    return ((hoy - ayer) / ayer) * 100;
  };
  const tendenciaVentas = calcTrend(ventasHoy, ventasAyer);
  const tendenciaOrdenes = calcTrend(ordenesHoy, ordenesAyer);

  // 3. Distribución de métodos de pago (últimos 30 días para mejor muestra)
  const hace30Dias = new Date();
  hace30Dias.setDate(hace30Dias.getDate() - 30);
  
  const movimientos = await prisma.movimientoCaja.groupBy({
    by: ['metodoPago'],
    where: { tipo: 'INGRESO', createdAt: { gte: hace30Dias } },
    _sum: { monto: true }
  });

  const paymentData = movimientos.map(m => ({
    name: m.metodoPago,
    value: m._sum.monto || 0
  }));

  if (paymentData.length === 0) {
    paymentData.push({ name: 'SIN DATOS', value: 1 });
  }

  // 4. Productos con Stock Bajo (< 10)
  const lowStock = await prisma.producto.findMany({
    where: { stock: { lt: 10 } },
    orderBy: { stock: 'asc' },
    take: 6
  });

  // 5. Top Productos (Generales)
  const topProducts = await prisma.producto.findMany({
    orderBy: { ventas: 'desc' },
    take: 5,
  });

  const totalClientes = await prisma.cliente.count();

  // Calcular ventas totales históricas para el KPI superior
  const aggResult = await prisma.orden.aggregate({
    _sum: { total: true },
    _count: { id: true },
    where: { estado: 'COMPLETADA' }
  });
  
  // 6. Actividad Reciente (Últimas 5-6 órdenes)
  const ordenesRecientes = await prisma.orden.findMany({
    orderBy: { createdAt: 'desc' },
    take: 6,
    include: { cliente: true }
  });

  // 7. Top 5 Clientes por monto gastado
  const topClientesData = await prisma.orden.groupBy({
    by: ['clienteId'],
    _sum: { total: true },
    orderBy: { _sum: { total: 'desc' } },
    take: 5,
    where: { clienteId: { not: null }, estado: 'COMPLETADA' }
  });

  const clientIds = topClientesData.map(c => c.clienteId).filter(id => id !== null) as number[];
  const clientesInfo = await prisma.cliente.findMany({ where: { id: { in: clientIds } } });
  
  const topClientes = topClientesData.map(c => {
    const info = clientesInfo.find(info => info.id === c.clienteId);
    return { 
      nombre: info?.nombre || 'Desconocido', 
      total: c._sum.total || 0,
      id: info?.id || 0
    };
  });

  // 8. Estado del Sistema
  const cajaAbierta = await prisma.caja.findFirst({
    where: { estado: 'ABIERTA' }
  });

  // 9. Calcular KPIs Adicionales
  const totalProductosActivos = await prisma.producto.count();
  const ordenesAnuladas = await prisma.orden.count({ where: { estado: 'ANULADA' } });
  const ordenesTotalesStats = aggResult._count.id || 0;
  
  const tasaAnulacion = (ordenesTotalesStats + ordenesAnuladas) > 0 
    ? (ordenesAnuladas / (ordenesTotalesStats + ordenesAnuladas)) * 100 
    : 0;

  const ticketPromedio = ordenesTotalesStats > 0 
    ? (aggResult._sum.total || 0) / ordenesTotalesStats 
    : 0;
  
  const stats = {
    ventasTotales: aggResult._sum.total || 0,
    ordenes: aggResult._count.id || 0,
    clientes: totalClientes,
    tendenciaVentas,
    tendenciaOrdenes,
    ticketPromedio,
    tasaAnulacion,
    productosActivos: totalProductosActivos
  };

  return (
    <DashboardClient 
      stats={stats} 
      chartData={chartData} 
      paymentData={paymentData} 
      lowStock={lowStock} 
      topProducts={topProducts}
      ordenesRecientes={ordenesRecientes}
      topClientes={topClientes}
      cajaAbierta={!!cajaAbierta}
    />
  );
}
