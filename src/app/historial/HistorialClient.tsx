'use client';

import React, { useState } from 'react';
import { anularVenta, saldarDeuda } from './actions';
import { Search, Printer, Ban, FileText } from 'lucide-react';

export default function HistorialClient({ ordenesIniciales, rol }: { ordenesIniciales: any[], rol: string }) {
  const [busqueda, setBusqueda] = useState('');
  const [ordenes, setOrdenes] = useState(ordenesIniciales);
  const [isProcessing, setIsProcessing] = useState(false);

  const filteredOrdenes = ordenes.filter(o => 
    o.id.toString().includes(busqueda) || 
    (o.cliente?.nombre || '').toLowerCase().includes(busqueda.toLowerCase()) ||
    (o.cliente?.documento || '').includes(busqueda)
  );

  const handleImprimir = (id: number) => {
    window.open(`/ventas/ticket/${id}`, '_blank', 'width=380,height=600');
  };

  const handleAnular = async (id: number) => {
    if (!confirm(`¿Estás seguro de que deseas ANULAR el ticket #${id}? Esta acción devolverá los productos al inventario y restará las ganancias.`)) return;

    const adminPwd = window.prompt('Se requiere autorización del ADMIN para anular tickets. Ingrese la contraseña:');
    if (!adminPwd) return;

    setIsProcessing(true);
    try {
      const authRes = await fetch('/api/auth/verify-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPwd })
      });
      const authData = await authRes.json();
      
      if (!authData.success) {
        alert('Contraseña de administrador incorrecta.');
        setIsProcessing(false);
        return;
      }
    } catch (err) {
      alert('Error de conexión.');
      setIsProcessing(false);
      return;
    }

    const res = await anularVenta(id);
    if (res.success) {
      setOrdenes(prev => prev.map(o => o.id === id ? { ...o, estado: 'ANULADA' } : o));
    } else {
      alert(res.error || 'Error al anular la venta.');
    }
    setIsProcessing(false);
  };

  const handleSaldarDeuda = async (id: number) => {
    if (!confirm(`¿Confirmas que el cliente ya pagó la deuda del ticket #${id}? Esto ingresará el dinero a la caja actual en EFECTIVO.`)) return;

    setIsProcessing(true);
    const res = await saldarDeuda(id, 'EFECTIVO');
    if (res.success) {
      setOrdenes(prev => prev.map(o => o.id === id ? { ...o, estadoCredito: 'PAGADO' } : o));
    } else {
      alert(res.error || 'Error al cobrar deuda.');
    }
    setIsProcessing(false);
  };

  return (
    <div style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '800', color: 'var(--accent-blue)', textTransform: 'uppercase', letterSpacing: '0.1em', textShadow: '0 0 10px var(--accent-blue-glow)' }}>Historial de Tickets <span className="emoji">🧾</span></h1>
      </div>

      <div style={{ 
        background: 'var(--bg-card)', 
        backdropFilter: 'blur(16px)', 
        padding: '24px', 
        borderRadius: '24px', 
        border: '1px solid var(--border-color)',
        boxShadow: '0 0 30px rgba(0, 240, 255, 0.05)'
      }}>
        
        {/* Barra de Búsqueda */}
        <div style={{ position: 'relative', marginBottom: '24px', maxWidth: '400px' }}>
          <Search size={20} color="var(--accent-blue)" style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', filter: 'drop-shadow(0 0 5px var(--accent-blue))' }} />
          <input 
            type="text" 
            placeholder="Buscar por # Ticket, Cliente o DNI..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px 12px 48px',
              borderRadius: '12px',
              border: '1px solid rgba(0, 240, 255, 0.3)',
              background: 'rgba(0, 0, 0, 0.5)',
              outline: 'none',
              fontSize: '15px',
              color: '#fff',
              fontFamily: 'monospace',
              transition: 'all 0.3s'
            }}
          />
        </div>

        {/* Tabla */}
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-color)', color: 'var(--accent-blue)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                <th style={{ padding: '12px 16px' }}>Ticket</th>
                <th style={{ padding: '12px 16px' }}>Fecha</th>
                <th style={{ padding: '12px 16px' }}>Cliente</th>
                <th style={{ padding: '12px 16px' }}>Estado</th>
                <th style={{ padding: '12px 16px' }}>Total</th>
                <th style={{ padding: '12px 16px', textAlign: 'right' }}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrdenes.map(orden => {
                const isAnulada = orden.estado === 'ANULADA';
                return (
                  <tr key={orden.id} style={{ borderBottom: '1px solid rgba(0, 240, 255, 0.1)', opacity: isAnulada ? 0.6 : 1, transition: 'background 0.3s' }}>
                    <td style={{ padding: '16px', fontWeight: 'bold' }}>#{orden.id.toString().padStart(6, '0')}</td>
                    <td style={{ padding: '16px' }} suppressHydrationWarning>{new Date(orden.createdAt).toLocaleString()}</td>
                    <td style={{ padding: '16px' }}>
                      {orden.cliente ? (
                        <div>
                          <div style={{ fontWeight: 500 }}>{orden.cliente.nombre}</div>
                          <div style={{ fontSize: '12px', color: '#64748b' }}>{orden.cliente.tipoDocumento}: {orden.cliente.documento}</div>
                        </div>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>Público General</span>
                      )}
                    </td>
                    <td style={{ padding: '16px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'flex-start' }}>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '6px',
                          fontSize: '12px',
                          fontWeight: 'bold',
                          background: isAnulada ? '#fee2e2' : '#dcfce3',
                          color: isAnulada ? '#ef4444' : '#16a34a'
                        }}>
                          {orden.estado}
                        </span>
                        {orden.esCotizacion && (
                          <span style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', background: '#fef3c7', color: '#d97706' }}>
                            PROFORMA
                          </span>
                        )}
                        {orden.estadoCredito === 'PENDIENTE' && (
                          <span style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', background: '#fee2e2', color: '#ef4444' }}>
                            A CRÉDITO (DEUDA)
                          </span>
                        )}
                        {orden.estadoCredito === 'PAGADO' && (
                          <span style={{ padding: '4px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 'bold', background: '#e0e7ff', color: '#4f46e5' }}>
                            CRÉDITO PAGADO
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ padding: '16px', fontWeight: 'bold' }}>
                      <span style={{ textDecoration: isAnulada ? 'line-through' : 'none' }}>
                        S/ {orden.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                        <button 
                          onClick={() => handleImprimir(orden.id)}
                          title="Imprimir Ticket"
                          style={{
                            padding: '8px',
                            background: '#f1f5f9',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            color: '#475569'
                          }}
                        >
                          <Printer size={18} />
                        </button>

                        {!isAnulada && !orden.esCotizacion && orden.estadoCredito === 'PENDIENTE' && (
                          <button 
                            onClick={() => handleSaldarDeuda(orden.id)}
                            disabled={isProcessing}
                            title="Cobrar Deuda"
                            style={{
                              padding: '8px',
                              background: '#dcfce3',
                              border: 'none',
                              borderRadius: '8px',
                              cursor: isProcessing ? 'default' : 'pointer',
                              color: '#16a34a',
                              opacity: isProcessing ? 0.5 : 1
                            }}
                          >
                            Cobrar
                          </button>
                        )}

                        {!isAnulada && !orden.esCotizacion && (
                          <button 
                            onClick={() => handleAnular(orden.id)}
                            disabled={isProcessing}
                            title="Anular Venta (Requiere Admin)"
                            style={{
                              padding: '8px',
                              background: '#fee2e2',
                              border: 'none',
                              borderRadius: '8px',
                              cursor: isProcessing ? 'default' : 'pointer',
                              color: '#ef4444',
                              opacity: isProcessing ? 0.5 : 1
                            }}
                          >
                            <Ban size={18} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredOrdenes.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    <FileText size={48} style={{ margin: '0 auto 16px', opacity: 0.5 }} />
                    No se encontraron tickets.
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
