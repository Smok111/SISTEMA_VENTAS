'use client';

import React, { useState } from 'react';
import styles from './caja.module.css';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { abrirCaja, agregarMovimiento, cerrarCaja } from './actions';
import * as XLSX from 'xlsx';
import { Download, FileSpreadsheet } from 'lucide-react';

type CajaClientProps = {
  caja: any;
  historial: any[];
  rol: string;
};

export default function CajaClient({ caja, historial, rol }: CajaClientProps) {
  const [modalOpen, setModalOpen] = useState<'NONE' | 'OPEN' | 'ADD' | 'CLOSE'>('NONE');
  const [montoFinalDeclarado, setMontoFinalDeclarado] = useState<string>('');

  // Cálculos de la caja activa
  const fondoInicial = caja ? caja.fondoInicial : 0;
  const ingresos = caja?.movimientos.filter((m: any) => m.tipo === 'INGRESO').reduce((sum: number, m: any) => sum + m.monto, 0) || 0;
  const egresos = caja?.movimientos.filter((m: any) => m.tipo === 'EGRESO').reduce((sum: number, m: any) => sum + m.monto, 0) || 0;
  const totalEstimado = fondoInicial + ingresos - egresos;
  
  // Cálculo de descuadre en tiempo real en el modal de cierre
  const declaradoNum = parseFloat(montoFinalDeclarado || '0');
  const descuadre = declaradoNum - totalEstimado;

  const chartData = [
    { name: 'Ingresos', amount: ingresos, fill: '#22c55e' },
    { name: 'Egresos', amount: egresos, fill: '#ef4444' },
  ];

  async function handleAbrirCaja(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await abrirCaja(formData);
    setModalOpen('NONE');
  }

  async function handleAgregarMovimiento(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append('cajaId', caja.id.toString());
    await agregarMovimiento(formData);
    setModalOpen('NONE');
  }

  async function handleCerrarCaja(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.append('cajaId', caja.id.toString());
    await cerrarCaja(formData);
    setModalOpen('NONE');
    printTicket(caja.id);
  }

  const printTicket = (id: number) => {
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = `/caja/ticket/${id}`;
    document.body.appendChild(iframe);
    
    // El iframe se limpia después de unos segundos
    setTimeout(() => {
      if (document.body.contains(iframe)) {
        document.body.removeChild(iframe);
      }
    }, 10000);
  };

  const exportToExcel = (cajaData: any) => {
    const movimientos = cajaData.movimientos || [];
    const ingresosTurno = movimientos.filter((m: any) => m.tipo === 'INGRESO').reduce((sum: number, m: any) => sum + m.monto, 0);
    const egresosTurno = movimientos.filter((m: any) => m.tipo === 'EGRESO').reduce((sum: number, m: any) => sum + m.monto, 0);
    const esperado = cajaData.fondoInicial + ingresosTurno - egresosTurno;
    const diferencia = cajaData.montoFinal - esperado;

    // HOJA 1: Resumen
    const resumenData = [
      { Parametro: 'Turno ID', Valor: cajaData.id },
      { Parametro: 'Fecha Apertura', Valor: new Date(cajaData.createdAt).toLocaleString() },
      { Parametro: 'Fecha Cierre', Valor: new Date(cajaData.updatedAt).toLocaleString() },
      { Parametro: 'Fondo Inicial', Valor: cajaData.fondoInicial },
      { Parametro: 'Total Ingresos', Valor: ingresosTurno },
      { Parametro: 'Total Egresos', Valor: egresosTurno },
      { Parametro: 'Monto Esperado', Valor: esperado },
      { Parametro: 'Monto Declarado', Valor: cajaData.montoFinal },
      { Parametro: 'Descuadre', Valor: diferencia },
      { Parametro: 'Observaciones', Valor: cajaData.observaciones || 'Ninguna' }
    ];

    // HOJA 2: Detalle de Movimientos
    const movimientosData = movimientos.map((m: any) => ({
      Fecha: new Date(m.createdAt).toLocaleString(),
      Concepto: m.concepto,
      Tipo: m.tipo,
      Método: m.metodoPago,
      Monto: m.monto
    }));

    const wb = XLSX.utils.book_new();
    const wsResumen = XLSX.utils.json_to_sheet(resumenData);
    const wsMovimientos = XLSX.utils.json_to_sheet(movimientosData);

    XLSX.utils.book_append_sheet(wb, wsResumen, 'Resumen Arqueo');
    XLSX.utils.book_append_sheet(wb, wsMovimientos, 'Movimientos');

    XLSX.writeFile(wb, `Cierre_Caja_${cajaData.id}_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Administración de Caja <span className="emoji">💵</span></h1>
        <div className={styles.actions}>
          {!caja && (
            <button className={styles.btnPrimary} onClick={() => setModalOpen('OPEN')}>
              Abrir Caja
            </button>
          )}
          {caja && (
            <>
              <button className={styles.btnSecondary} onClick={() => setModalOpen('ADD')}>
                Agregar Movimiento
              </button>
              <button className={styles.btnDanger} onClick={() => setModalOpen('CLOSE')}>
                Cerrar Caja
              </button>
            </>
          )}
        </div>
      </header>

      {/* Tarjetas de Resumen */}
      <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <p className={styles.metricLabel}>Fondo Inicial</p>
          <h2 className={styles.metricValue}>S/ {fondoInicial.toLocaleString('en-US', {minimumFractionDigits: 2})}</h2>
        </div>
        <div className={styles.metricCard}>
          <p className={styles.metricLabel}>Ingresos</p>
          <h2 className={`${styles.metricValue} ${styles.green}`}>+S/ {ingresos.toLocaleString('en-US', {minimumFractionDigits: 2})}</h2>
        </div>
        <div className={styles.metricCard}>
          <p className={styles.metricLabel}>Gastos (Devoluciones/Otros)</p>
          <h2 className={`${styles.metricValue} ${styles.red}`}>-S/ {egresos.toLocaleString('en-US', {minimumFractionDigits: 2})}</h2>
        </div>
        <div className={styles.metricCard}>
          <p className={styles.metricLabel}>Total Estimado en Caja</p>
          <h2 className={styles.metricValue}>S/ {totalEstimado.toLocaleString('en-US', {minimumFractionDigits: 2})}</h2>
        </div>
      </div>

      {caja && (
        <div className={styles.mainGrid}>
          {/* Histórico */}
          <div className={styles.tableCard}>
            <h3 className={styles.cardTitle}>Movimientos del Turno Actual</h3>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Concepto</th>
                  <th>Tipo</th>
                  <th>Método</th>
                  <th>Monto</th>
                  <th>Hora</th>
                </tr>
              </thead>
              <tbody>
                {caja.movimientos.map((m: any) => (
                  <tr key={m.id}>
                    <td>{m.concepto}</td>
                    <td style={{ color: m.tipo === 'INGRESO' ? 'var(--accent-green)' : '#ef4444', fontWeight: 'bold' }}>
                      {m.tipo}
                    </td>
                    <td>{m.metodoPago}</td>
                    <td>S/ {m.monto.toLocaleString('en-US', {minimumFractionDigits: 2})}</td>
                    <td suppressHydrationWarning>{new Date(m.createdAt).toLocaleTimeString()}</td>
                  </tr>
                ))}
                {caja.movimientos.length === 0 && (
                  <tr>
                    <td colSpan={5} style={{ textAlign: 'center', opacity: 0.5, padding: '24px' }}>
                      No hay movimientos aún.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Gráfico */}
          <div className={styles.chartCard}>
            <h3 className={styles.cardTitle}>Balance Gráfico</h3>
            <div className={styles.chartWrapper}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="name" stroke="#9ca3af" axisLine={false} tickLine={false} />
                  <YAxis hide />
                  <Tooltip 
                    cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                    contentStyle={{ backgroundColor: '#1c212a', border: 'none', borderRadius: '8px' }} 
                  />
                  <Bar dataKey="amount" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Historial de Arqueos Pasados (Solo ADMIN) */}
      {!caja && rol === 'ADMIN' && historial.length > 0 && (
        <div className={styles.tableCard} style={{ marginTop: '24px' }}>
          <h3 className={styles.cardTitle}>Historial de Cierres de Caja (Arqueos)</h3>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Turno ID</th>
                <th>Apertura</th>
                <th>Cierre</th>
                <th>Declarado</th>
                <th>Descuadre</th>
                <th>Exportar</th>
              </tr>
            </thead>
            <tbody>
              {historial.map((hc: any) => {
                const inc = hc.movimientos.filter((m: any) => m.tipo === 'INGRESO').reduce((s: number, m: any) => s + m.monto, 0);
                const out = hc.movimientos.filter((m: any) => m.tipo === 'EGRESO').reduce((s: number, m: any) => s + m.monto, 0);
                const esp = hc.fondoInicial + inc - out;
                const diff = hc.montoFinal - esp;
                
                return (
                  <tr key={hc.id}>
                    <td>#{hc.id}</td>
                    <td suppressHydrationWarning>{new Date(hc.createdAt).toLocaleString()}</td>
                    <td suppressHydrationWarning>{new Date(hc.updatedAt).toLocaleString()}</td>
                    <td>S/ {hc.montoFinal.toLocaleString('en-US', {minimumFractionDigits: 2})}</td>
                    <td>
                      <span style={{ 
                        color: diff === 0 ? 'var(--accent-green)' : (diff > 0 ? 'var(--accent-blue)' : 'var(--accent-danger)'),
                        fontWeight: 'bold',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        background: diff === 0 ? 'rgba(0, 255, 102, 0.1)' : (diff > 0 ? 'rgba(0, 240, 255, 0.1)' : 'rgba(255, 0, 60, 0.1)'),
                        border: diff === 0 ? '1px solid rgba(0, 255, 102, 0.3)' : (diff > 0 ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid rgba(255, 0, 60, 0.3)'),
                        textShadow: diff === 0 ? '0 0 5px rgba(0, 255, 102, 0.3)' : (diff > 0 ? '0 0 5px rgba(0, 240, 255, 0.3)' : '0 0 5px rgba(255, 0, 60, 0.3)')
                      }}>
                        {diff === 0 ? 'Exacto' : (diff > 0 ? `Sobrante S/ ${diff.toLocaleString('en-US', {minimumFractionDigits: 2})}` : `Faltante S/ ${Math.abs(diff).toLocaleString('en-US', {minimumFractionDigits: 2})}`)}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button 
                          onClick={() => printTicket(hc.id)}
                          className={styles.btnSecondary} 
                          style={{ padding: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}
                          title="Imprimir Ticket Z"
                        >
                          🖨️
                        </button>
                        <button 
                          onClick={() => exportToExcel(hc)}
                          className={styles.btnSecondary} 
                          style={{ padding: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}
                          title="Exportar a Excel"
                        >
                          <FileSpreadsheet size={16} /> Excel
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {modalOpen === 'OPEN' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Abrir Caja</h2>
            <form onSubmit={handleAbrirCaja}>
              <div className={styles.formGroup}>
                <label>Fondo Inicial (S/) - Dinero base para dar cambio</label>
                <input type="number" step="0.01" name="fondoInicial" required autoFocus />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setModalOpen('NONE')}>Cancelar</button>
                <button type="submit" className={styles.btnPrimary}>Abrir Caja</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalOpen === 'ADD' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Agregar Movimiento Manual</h2>
            <form onSubmit={handleAgregarMovimiento}>
              <div className={styles.formGroup}>
                <label>Concepto (Ej. Pago de proveedores, Limpieza)</label>
                <input type="text" name="concepto" required autoFocus />
              </div>
              <div className={styles.formGroup}>
                <label>Tipo de movimiento</label>
                <select name="tipo">
                  <option value="EGRESO">Salida de Dinero (Gasto)</option>
                  <option value="INGRESO">Entrada de Dinero (Ingreso Extra)</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Método</label>
                <select name="metodoPago">
                  <option value="EFECTIVO">Efectivo</option>
                  <option value="TARJETA">Tarjeta de Débito/Crédito</option>
                  <option value="YAPE">Yape</option>
                  <option value="PLIN">Plin</option>
                  <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>Monto (S/)</label>
                <input type="number" step="0.01" name="monto" required />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setModalOpen('NONE')}>Cancelar</button>
                <button type="submit" className={styles.btnPrimary}>Guardar Movimiento</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalOpen === 'CLOSE' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Cerrar Caja (Arqueo)</h2>
            <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: '16px' }}>
              El sistema espera encontrar: <strong>S/ {totalEstimado.toLocaleString('en-US', {minimumFractionDigits: 2})}</strong>
            </p>
            <form onSubmit={handleCerrarCaja}>
              <div className={styles.formGroup}>
                <label>Monto Real (¿Cuánto dinero físico hay en total?)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  name="montoFinal" 
                  value={montoFinalDeclarado}
                  onChange={(e) => setMontoFinalDeclarado(e.target.value)}
                  required 
                  autoFocus 
                />
              </div>

              {montoFinalDeclarado !== '' && (
                <div style={{
                  padding: '12px',
                  borderRadius: '8px',
                  marginBottom: '16px',
                  background: descuadre === 0 ? 'rgba(0, 255, 102, 0.1)' : (descuadre > 0 ? 'rgba(0, 240, 255, 0.1)' : 'rgba(255, 0, 60, 0.1)'),
                  color: descuadre === 0 ? 'var(--accent-green)' : (descuadre > 0 ? 'var(--accent-blue)' : 'var(--accent-danger)'),
                  border: descuadre === 0 ? '1px solid rgba(0, 255, 102, 0.3)' : (descuadre > 0 ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid rgba(255, 0, 60, 0.3)'),
                  fontWeight: 'bold',
                  textAlign: 'center',
                  textShadow: descuadre === 0 ? '0 0 5px rgba(0, 255, 102, 0.3)' : (descuadre > 0 ? '0 0 5px rgba(0, 240, 255, 0.3)' : '0 0 5px rgba(255, 0, 60, 0.3)')
                }}>
                  {descuadre === 0 ? 'Caja Perfectamente Cuadrada ✅' : 
                    (descuadre > 0 ? `Sobrante de S/ ${descuadre.toLocaleString('en-US', {minimumFractionDigits: 2})} ⚠️` : 
                    `Faltante de S/ ${Math.abs(descuadre).toLocaleString('en-US', {minimumFractionDigits: 2})} 🚨`)}
                </div>
              )}

              <div className={styles.formGroup}>
                <label>Observaciones (Obligatorio si hay descuadre)</label>
                <input 
                  type="text" 
                  name="observaciones" 
                  placeholder="Justificación del sobrante/faltante" 
                  required={descuadre !== 0}
                />
              </div>
              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setModalOpen('NONE')}>Revisar Caja de nuevo</button>
                <button type="submit" className={styles.btnDanger}>Confirmar Cierre y Arqueo</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
