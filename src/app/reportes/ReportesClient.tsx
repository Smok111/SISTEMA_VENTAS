'use client';

import React, { useState } from 'react';
import styles from './reportes.module.css';
import { TrendingUp, ShoppingBag, CreditCard, DollarSign, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

type TopProducto = {
  id: number;
  nombre: string;
  totalVendido: number;
  ingresosTotales: number;
};

type ReportesClientProps = {
  stats: {
    ventasHoy: number;
    ordenesHoy: number;
    ingresosTotales: number;
    totalOrdenes: number;
  };
  topProductos: TopProducto[];
};

export default function ReportesClient({ stats, topProductos }: ReportesClientProps) {
  const [isExporting, setIsExporting] = useState(false);

  const exportPDF = async () => {
    setIsExporting(true);
    const element = document.getElementById('reporte-content');
    if (!element) {
      setIsExporting(false);
      return;
    }

    try {
      const canvas = await html2canvas(element, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Reporte_Ventas_${new Date().toLocaleDateString().replace(/\//g, '-')}.pdf`);
    } catch (err) {
      console.error('Error exportando PDF:', err);
      alert('Hubo un error al exportar el reporte a PDF.');
    }
    setIsExporting(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className={styles.title}>Reportes y Estadísticas <span className="emoji">📊</span></h1>
        <button 
          onClick={exportPDF} 
          disabled={isExporting}
          style={{
            display: 'flex', alignItems: 'center', gap: '8px',
            padding: '10px 20px', background: 'var(--accent-blue)',
            color: 'white', border: 'none', borderRadius: '8px',
            fontWeight: 'bold', cursor: isExporting ? 'default' : 'pointer',
            opacity: isExporting ? 0.7 : 1
          }}
        >
          <Download size={20} /> {isExporting ? 'Generando PDF...' : 'Exportar a PDF'}
        </button>
      </div>

      <div id="reporte-content" style={{ padding: '20px', background: 'var(--bg-primary)', borderRadius: '12px' }}>
        <div className={styles.metricsGrid}>
        <div className={styles.metricCard}>
          <div className={styles.metricIconWrapper}>
            <DollarSign size={28} />
          </div>
          <div className={styles.metricInfo}>
            <span className={styles.metricLabel}>Ingresos de Hoy</span>
            <span className={styles.metricValue}>S/ {stats.ventasHoy.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
          </div>
        </div>
        
        <div className={styles.metricCard}>
          <div className={styles.metricIconWrapper}>
            <ShoppingBag size={28} />
          </div>
          <div className={styles.metricInfo}>
            <span className={styles.metricLabel}>Órdenes de Hoy</span>
            <span className={styles.metricValue}>{stats.ordenesHoy}</span>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricIconWrapper}>
            <TrendingUp size={28} />
          </div>
          <div className={styles.metricInfo}>
            <span className={styles.metricLabel}>Ingresos Históricos</span>
            <span className={styles.metricValue}>S/ {stats.ingresosTotales.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
          </div>
        </div>

        <div className={styles.metricCard}>
          <div className={styles.metricIconWrapper}>
            <CreditCard size={28} />
          </div>
          <div className={styles.metricInfo}>
            <span className={styles.metricLabel}>Órdenes Totales</span>
            <span className={styles.metricValue}>{stats.totalOrdenes}</span>
          </div>
        </div>
      </div>

      <h2 className={styles.sectionTitle}>Productos Más Vendidos (Histórico)</h2>
      <div className={styles.tableContainer}>
        <table className={styles.styledTable}>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Unidades Vendidas</th>
              <th>Ingresos Generados</th>
            </tr>
          </thead>
          <tbody>
            {topProductos.map((prod) => (
              <tr key={prod.id}>
                <td style={{ fontWeight: 500 }}>{prod.nombre}</td>
                <td>{prod.totalVendido} un.</td>
                <td style={{ color: 'var(--accent-green)', fontWeight: 600 }}>
                  S/ {prod.ingresosTotales.toLocaleString('en-US', {minimumFractionDigits: 2})}
                </td>
              </tr>
            ))}
            {topProductos.length === 0 && (
              <tr>
                <td colSpan={3} style={{ textAlign: 'center', color: '#9ca3af', padding: '2rem' }}>
                  Aún no hay ventas registradas en el sistema.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      </div>
    </div>
  );
}
