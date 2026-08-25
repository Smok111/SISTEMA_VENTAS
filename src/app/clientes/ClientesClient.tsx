'use client';

import React, { useState } from 'react';
import styles from './clientes.module.css';
import { Plus, Trash2 } from 'lucide-react';
import { crearCliente, eliminarCliente } from './actions';

type Cliente = {
  id: number;
  nombre: string;
  documento: string | null;
  tipoDocumento: string;
  direccion: string | null;
  telefono: string | null;
  email: string | null;
  createdAt: Date;
  _count: {
    ordenes: number;
  };
};

export default function ClientesClient({ clientes }: { clientes: Cliente[] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg('');

    const formData = new FormData(e.currentTarget);
    const res = await crearCliente(formData);

    if (res.success) {
      setModalOpen(false);
    } else {
      setErrorMsg(res.error || 'Ocurrió un error inesperado');
    }
    setIsProcessing(false);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar a este cliente?')) return;
    
    const res = await eliminarCliente(id);
    if (!res.success) {
      alert(res.error);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Directorio de Clientes <span className="emoji">👥</span></h1>
        <button className={styles.btnPrimary} onClick={() => setModalOpen(true)}>
          <Plus size={20} />
          Nuevo Cliente
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.styledTable}>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>DNI/RUC</th>
              <th>Contacto</th>
              <th>Compras Registradas</th>
              <th>Registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className={styles.clientNameCell}>
                    <div className={styles.avatar}>
                      {c.nombre.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontWeight: 500 }}>{c.nombre}</span>
                  </div>
                </td>
                <td>
                  <span style={{ 
                    fontSize: '12px', 
                    padding: '2px 6px', 
                    background: c.tipoDocumento === 'RUC' ? '#dbeafe' : '#f1f5f9', 
                    color: c.tipoDocumento === 'RUC' ? '#1e40af' : '#475569',
                    borderRadius: '4px',
                    marginRight: '8px'
                  }}>
                    {c.tipoDocumento}
                  </span>
                  {c.documento || '-'}
                </td>
                <td>
                  <div style={{ fontSize: '14px' }}>{c.email || <span style={{ color: '#94a3b8' }}>Sin email</span>}</div>
                  <div style={{ fontSize: '13px', color: '#64748b' }}>{c.telefono || ''}</div>
                </td>
                <td>{c._count.ordenes} {c._count.ordenes === 1 ? 'compra' : 'compras'}</td>
                <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                <td>
                  <button 
                    className={styles.btnDanger} 
                    onClick={() => handleDelete(c.id)}
                    title="Eliminar cliente"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {clientes.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                  No hay clientes registrados en el sistema.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Añadir Cliente</h2>
            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label>DNI o RUC (Opcional)</label>
                <input type="text" name="documento" placeholder="Ej. 12345678 o 20123456789" />
              </div>
              <div className={styles.formGroup}>
                <label>Nombre o Razón Social</label>
                <input type="text" name="nombre" required autoFocus placeholder="Ej. Juan Pérez" />
              </div>
              <div className={styles.formGroup}>
                <label>Dirección (Opcional)</label>
                <input type="text" name="direccion" placeholder="Ej. Av. Siempreviva 123" />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className={styles.formGroup}>
                  <label>Teléfono</label>
                  <input type="text" name="telefono" placeholder="Ej. 987654321" />
                </div>
                <div className={styles.formGroup}>
                  <label>Correo Electrónico</label>
                  <input type="email" name="email" placeholder="Ej. juan@correo.com" />
                </div>
              </div>

              {errorMsg && <p style={{color: '#ef4444', fontSize: '0.9rem', marginBottom: '1rem'}}>{errorMsg}</p>}

              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={isProcessing}>
                  {isProcessing ? 'Guardando...' : 'Guardar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
