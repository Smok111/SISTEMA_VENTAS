'use client';

import React, { useState } from 'react';
import styles from './usuarios.module.css';
import { Plus, Trash2, User } from 'lucide-react';
import { crearUsuario, eliminarUsuario } from './actions';

type Usuario = {
  id: number;
  nombre: string;
  email: string;
  rol: string;
  createdAt: Date;
};

export default function UsuariosClient({ usuarios }: { usuarios: Usuario[] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg('');

    const formData = new FormData(e.currentTarget);
    const res = await crearUsuario(formData);

    if (res.success) {
      setModalOpen(false);
    } else {
      setErrorMsg(res.error || 'Error inesperado');
    }
    setIsProcessing(false);
  };

  const handleDelete = async (id: number, rol: string) => {
    if (rol === 'ADMIN' && usuarios.filter(u => u.rol === 'ADMIN').length === 1) {
      alert('No puedes eliminar al único administrador del sistema.');
      return;
    }

    if (!confirm('¿Estás seguro de quitarle el acceso a esta persona?')) return;
    
    const res = await eliminarUsuario(id);
    if (!res.success) {
      alert(res.error);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Usuarios del Sistema <span className="emoji">🧑‍💻</span></h1>
        <button className={styles.btnPrimary} onClick={() => setModalOpen(true)}>
          <Plus size={20} />
          Nuevo Usuario
        </button>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.styledTable}>
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Correo / Login</th>
              <th>Rol / Permisos</th>
              <th>Fecha de Creación</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>
                  <div className={styles.userInfo}>
                    <div className={styles.avatar}>
                      <User size={20} />
                    </div>
                    <span style={{ fontWeight: 500 }}>{u.nombre}</span>
                  </div>
                </td>
                <td>{u.email}</td>
                <td>
                  <span className={`${styles.badge} ${u.rol === 'ADMIN' ? styles.badgeAdmin : styles.badgeCajero}`}>
                    {u.rol}
                  </span>
                </td>
                <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td>
                  <button 
                    className={styles.btnDanger} 
                    onClick={() => handleDelete(u.id, u.rol)}
                    title="Eliminar acceso"
                  >
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
            {usuarios.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '3rem', color: '#9ca3af' }}>
                  No hay usuarios registrados en el sistema.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Crear Cuenta</h2>
            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label>Nombre del Empleado</label>
                <input type="text" name="nombre" required autoFocus placeholder="Ej. Ana Gómez" />
              </div>
              <div className={styles.formGroup}>
                <label>Correo Electrónico (Acceso)</label>
                <input type="email" name="email" required placeholder="ana@empresa.com" />
              </div>
              <div className={styles.formGroup}>
                <label>Rol de Usuario</label>
                <select name="rol" required defaultValue="CAJERO">
                  <option value="CAJERO">CAJERO - Solo ventas y caja</option>
                  <option value="ADMIN">ADMIN - Acceso total</option>
                </select>
              </div>

              {errorMsg && <p style={{color: '#ef4444', fontSize: '0.9rem', marginBottom: '1rem'}}>{errorMsg}</p>}

              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={isProcessing}>
                  {isProcessing ? 'Guardando...' : 'Crear Acceso'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
