'use client';
import React from 'react';
import { 
  AreaChart, Area, XAxis, Tooltip, ResponsiveContainer, CartesianGrid, 
  PieChart, Pie, Cell, Legend
} from 'recharts';
import { 
  ArrowUpRight, ArrowDownRight, PackageX, TrendingUp, 
  DollarSign, Users, ShoppingCart, AlertTriangle, 
  CheckCircle2, Box, Activity, CreditCard, Clock, Check
} from 'lucide-react';
import styles from '../app/page.module.css';
import Link from 'next/link';

type DashboardProps = {
  stats: {
    ventasTotales: number;
    ordenes: number;
    clientes: number;
    tendenciaVentas: number;
    tendenciaOrdenes: number;
    ticketPromedio: number;
    tasaAnulacion: number;
    productosActivos: number;
  };
  chartData: any[];
  paymentData: any[];
  lowStock: any[];
  topProducts: any[];
  ordenesRecientes: any[];
  topClientes: any[];
  cajaAbierta: boolean;
};

const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function DashboardClient({ 
  stats, chartData, paymentData, lowStock, 
  ordenesRecientes, topClientes, cajaAbierta 
}: DashboardProps) {
  
  const TrendIndicator = ({ value }: { value: number }) => {
    if (value === 0) return <div className={styles.metricTrend} style={{ color: '#94a3b8', background: 'rgba(148, 163, 184, 0.1)' }}><span>0% vs ayer</span></div>;
    const isPositive = value > 0;
    return (
      <div className={styles.metricTrend} style={{ 
        color: isPositive ? '#10b981' : '#ef4444', 
        background: isPositive ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)' 
      }}>
        {isPositive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
        <span>{Math.abs(value).toFixed(1)}% vs ayer</span>
      </div>
    );
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Panel de Control Principal <Activity size={32} style={{ display: 'inline', color: 'var(--accent-blue)', verticalAlign: 'middle' }}/></h1>
          <p className={styles.subtitle}>Supervisión en tiempo real del ecosistema de ventas.</p>
        </div>
        <div style={{ position: 'absolute', top: '32px', right: '48px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '0.85rem', color: '#fff', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Estado Global:</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'rgba(16, 185, 129, 0.2)', color: '#10b981', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: 800 }}>
            <span style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%', boxShadow: '0 0 10px #10b981' }}></span>
            OPERACIONAL
          </span>
        </div>
      </header>

      {/* Row 1: 6 KPIs */}
      <div className={styles.kpiGrid}>
        <div className={styles.metricCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIcon} style={{ color: '#4f46e5' }}><DollarSign size={20} /></div>
            <p className={styles.metricLabel}>Ventas Totales</p>
          </div>
          <h2 className={styles.metricValue}>
            S/ {stats.ventasTotales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </h2>
          <TrendIndicator value={stats.tendenciaVentas} />
        </div>

        <div className={styles.metricCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIcon} style={{ color: '#10b981' }}><ShoppingCart size={20} /></div>
            <p className={styles.metricLabel}>Órdenes Completadas</p>
          </div>
          <h2 className={styles.metricValue}>{stats.ordenes.toLocaleString('en-US')}</h2>
          <TrendIndicator value={stats.tendenciaOrdenes} />
        </div>

        <div className={styles.metricCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIcon} style={{ color: '#ef4444' }}><AlertTriangle size={20} /></div>
            <p className={styles.metricLabel}>Tasa de Anulación</p>
          </div>
          <h2 className={styles.metricValue}>{stats.tasaAnulacion.toFixed(2)}%</h2>
          <div className={styles.metricTrend} style={{ color: stats.tasaAnulacion > 5 ? '#ef4444' : '#10b981', background: stats.tasaAnulacion > 5 ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)' }}>
            {stats.tasaAnulacion > 5 ? <TrendingUp size={14}/> : <ArrowDownRight size={14}/>}
            <span>{stats.tasaAnulacion > 5 ? 'Requiere atención' : 'En rango óptimo'}</span>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIcon} style={{ color: '#f59e0b' }}><CreditCard size={20} /></div>
            <p className={styles.metricLabel}>Ticket Promedio</p>
          </div>
          <h2 className={styles.metricValue}>S/ {stats.ticketPromedio.toFixed(2)}</h2>
          <div className={styles.metricTrend} style={{ color: '#f59e0b', background: 'rgba(245, 158, 11, 0.1)' }}>
            <span>Promedio global</span>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIcon} style={{ color: '#8b5cf6' }}><Box size={20} /></div>
            <p className={styles.metricLabel}>Productos Activos</p>
          </div>
          <h2 className={styles.metricValue}>{stats.productosActivos.toLocaleString('en-US')}</h2>
          <div className={styles.metricTrend} style={{ color: '#8b5cf6', background: 'rgba(139, 92, 246, 0.1)' }}>
            <span>En catálogo</span>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.kpiHeader}>
            <div className={styles.kpiIcon} style={{ color: '#06b6d4' }}><Users size={20} /></div>
            <p className={styles.metricLabel}>Clientes Registrados</p>
          </div>
          <h2 className={styles.metricValue}>{stats.clientes.toLocaleString('en-US')}</h2>
          <div className={styles.metricTrend} style={{ color: '#06b6d4', background: 'rgba(6, 182, 212, 0.1)' }}>
            <span>Fidelización</span>
          </div>
        </div>
      </div>

      {/* Row 2: Main Area Chart | Pie Chart | Top Consumers */}
      <div className={styles.midGrid}>
        
        {/* Gráfico Principal */}
        <div className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Volumen de Ventas <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Últimos 7 días</span></h3>
            <Link href="/ventas"><span className={styles.viewAllBtn}>Ver Analíticas</span></Link>
          </div>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIngresos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.5}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" stroke="#64748b" axisLine={false} tickLine={false} tick={{ fontSize: 12, fontWeight: 600 }} />
                <Tooltip 
                  formatter={(value: any) => [`S/ ${value.toFixed(2)}`, 'Ventas']}
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', border: '1px solid var(--accent-blue)', borderRadius: '12px', boxShadow: '0 0 20px rgba(0, 240, 255, 0.2)' }}
                  itemStyle={{ color: '#4f46e5', fontWeight: 700 }}
                />
                <Area type="monotone" dataKey="ingresos" stroke="#4f46e5" strokeWidth={3} fillOpacity={1} fill="url(#colorIngresos)" activeDot={{ r: 6, strokeWidth: 0, fill: '#00f0ff' }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Gráfico Circular de Pagos */}
        <div className={styles.chartCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Ventas por Método</h3>
          </div>
          <div style={{ height: '300px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="rgba(0,0,0,0.5)"
                  strokeWidth={2}
                >
                  {paymentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: any) => `S/ ${value.toFixed(2)}`} 
                  contentStyle={{ backgroundColor: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(10px)', border: '1px solid var(--accent-blue)', borderRadius: '12px' }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" wrapperStyle={{ fontSize: '12px', color: '#fff' }}/>
              </PieChart>
            </ResponsiveContainer>
            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', textAlign: 'center' }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>S/ {(paymentData.reduce((a,b)=>a+b.value,0)).toLocaleString('en-US',{minimumFractionDigits:0})}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase' }}>Total</div>
            </div>
          </div>
        </div>

        {/* Mejores Clientes */}
        <div className={styles.tableCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Mejores Clientes</h3>
            <Link href="/clientes"><span className={styles.viewAllBtn}>Ver Todos</span></Link>
          </div>
          <div className={styles.listContainer}>
            {topClientes.map((cliente, i) => (
              <div key={i} className={styles.listItem}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div className={styles.rankBadge}>{i+1}</div>
                  <span style={{ fontWeight: 600, color: '#fff', fontSize: '0.9rem' }}>{cliente.nombre}</span>
                </div>
                <span style={{ fontWeight: 800, color: '#10b981' }}>S/ {cliente.total.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Row 3: Recent Activity | System Health | Alerts */}
      <div className={styles.bottomGrid}>
        
        {/* Actividad Reciente */}
        <div className={styles.tableCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Actividad Reciente de Ventas</h3>
            <Link href="/historial"><span className={styles.viewAllBtn}>Ver Historial <ArrowUpRight size={14}/></span></Link>
          </div>
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Tiempo</th>
                  <th>ID Orden</th>
                  <th>Cliente</th>
                  <th>Estado</th>
                  <th>Monto</th>
                </tr>
              </thead>
              <tbody>
                {ordenesRecientes.map((orden) => {
                  const timeDiff = Math.floor((new Date().getTime() - new Date(orden.createdAt).getTime()) / 60000);
                  const timeStr = timeDiff < 60 ? `${timeDiff}m ago` : `${Math.floor(timeDiff/60)}h ago`;
                  return (
                  <tr key={orden.id}>
                    <td style={{ color: 'var(--text-secondary)' }}>{timeStr}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent-blue)' }}>#{orden.id.toString().padStart(5,'0')}</td>
                    <td>{orden.cliente?.nombre || 'Cliente General'}</td>
                    <td>
                      <span style={{ 
                        color: orden.estado === 'COMPLETADA' ? '#10b981' : '#ef4444',
                        fontWeight: 700, fontSize: '0.8rem'
                      }}>
                        {orden.estado === 'COMPLETADA' ? '200 OK' : '429 ANUL'}
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>S/ {orden.total.toFixed(2)}</td>
                  </tr>
                )})}
              </tbody>
            </table>
          </div>
        </div>

        {/* System Health */}
        <div className={styles.tableCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Estado del Sistema</h3>
          </div>
          <div className={styles.listContainer}>
            <div className={styles.healthItem}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Activity size={18} color="var(--text-secondary)"/>
                <span style={{ fontSize: '0.9rem', color: '#fff' }}>Servicio de Caja</span>
              </div>
              <div className={styles.healthStatus} style={{ color: cajaAbierta ? '#10b981' : '#ef4444' }}>
                {cajaAbierta ? <Check size={14}/> : <AlertTriangle size={14}/>}
                {cajaAbierta ? 'Operativa' : 'Cerrada'}
              </div>
            </div>
            <div className={styles.healthItem}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <CheckCircle2 size={18} color="var(--text-secondary)"/>
                <span style={{ fontSize: '0.9rem', color: '#fff' }}>Conexión Base de Datos</span>
              </div>
              <div className={styles.healthStatus} style={{ color: '#10b981' }}><Check size={14}/> Estable</div>
            </div>
            <div className={styles.healthItem}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <Clock size={18} color="var(--text-secondary)"/>
                <span style={{ fontSize: '0.9rem', color: '#fff' }}>Última Sincronización</span>
              </div>
              <div className={styles.healthStatus} style={{ color: '#10b981' }}><Check size={14}/> Reciente</div>
            </div>
            <div className={styles.healthItem}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <PackageX size={18} color="var(--text-secondary)"/>
                <span style={{ fontSize: '0.9rem', color: '#fff' }}>Inventario</span>
              </div>
              <div className={styles.healthStatus} style={{ color: '#10b981' }}><Check size={14}/> Activo</div>
            </div>
          </div>
        </div>

        {/* Alertas */}
        <div className={styles.tableCard}>
          <div className={styles.cardHeader}>
            <h3 className={styles.cardTitle}>Alertas</h3>
            <Link href="/productos"><span className={styles.viewAllBtn}>Ir a Inventario</span></Link>
          </div>
          <div className={styles.listContainer}>
            {!cajaAbierta && (
              <div className={styles.alertItem}>
                <AlertTriangle size={20} color="#ef4444"/>
                <div style={{ flex: 1 }}>
                  <p style={{ fontWeight: 700, color: '#ef4444', fontSize: '0.85rem' }}>Caja Principal Cerrada</p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>No se pueden registrar nuevas ventas.</p>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Ahora</span>
              </div>
            )}
            {lowStock.length === 0 ? (
               <div style={{ padding: '20px', textAlign: 'center', color: '#10b981', fontSize: '0.9rem' }}>
                  No hay alertas del sistema.
               </div>
            ) : (
              lowStock.slice(0, 4).map(p => (
                <div key={p.id} className={`${styles.alertItem} ${styles.alertWarning}`}>
                  <AlertTriangle size={20} color="#f59e0b"/>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontWeight: 700, color: '#f59e0b', fontSize: '0.85rem' }}>Stock Crítico: {p.nombre}</p>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Quedan solo {p.stock} unidades en el almacén.</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
