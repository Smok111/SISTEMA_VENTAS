'use client';

import React, { useState } from 'react';
import styles from './tareas.module.css';
import { Plus, Trash2, CheckCircle2, Circle } from 'lucide-react';
import { crearTarea, cambiarEstadoTarea, eliminarTarea } from './actions';

type Tarea = {
  id: number;
  titulo: string;
  descripcion: string | null;
  estado: string;
  createdAt: Date;
};

export default function TareasClient({ tareas }: { tareas: Tarea[] }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg('');

    const formData = new FormData(e.currentTarget);
    const res = await crearTarea(formData);

    if (res.success) {
      setModalOpen(false);
    } else {
      setErrorMsg(res.error || 'Error inesperado');
    }
    setIsProcessing(false);
  };

  const handleToggleEstado = async (id: number, estadoActual: string) => {
    const nuevoEstado = estadoActual !== 'COMPLETADA';
    const res = await cambiarEstadoTarea(id, nuevoEstado);
    if (!res.success) {
      alert(res.error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Seguro que deseas eliminar esta tarea?')) return;
    const res = await eliminarTarea(id);
    if (!res.success) {
      alert(res.error);
    }
  };

  // Separar tareas por estado
  const pendientes = tareas.filter(t => t.estado === 'PENDIENTE');
  const completadas = tareas.filter(t => t.estado === 'COMPLETADA');

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Gestión de Tareas <span className="emoji">📋</span></h1>
        <button className={styles.btnPrimary} onClick={() => setModalOpen(true)}>
          <Plus size={20} />
          Nueva Tarea
        </button>
      </div>

      <div className={styles.tasksGrid}>
        {/* Tareas Pendientes */}
        {pendientes.map((tarea) => (
          <div key={tarea.id} className={styles.taskCard}>
            <div 
              className={styles.checkboxContainer} 
              onClick={() => handleToggleEstado(tarea.id, tarea.estado)}
            >
              <Circle size={24} />
            </div>
            
            <div className={styles.taskInfo}>
              <h3 className={styles.taskTitle}>{tarea.titulo}</h3>
              {tarea.descripcion && <p className={styles.taskDescription}>{tarea.descripcion}</p>}
              <span className={styles.taskDate}>Agregada: {new Date(tarea.createdAt).toLocaleDateString()}</span>
            </div>

            <button className={styles.btnDelete} onClick={() => handleDelete(tarea.id)}>
              <Trash2 size={20} />
            </button>
          </div>
        ))}

        {/* Tareas Completadas */}
        {completadas.map((tarea) => (
          <div key={tarea.id} className={`${styles.taskCard} ${styles.completed}`}>
            <div 
              className={`${styles.checkboxContainer} ${styles.completed}`} 
              onClick={() => handleToggleEstado(tarea.id, tarea.estado)}
            >
              <CheckCircle2 size={24} />
            </div>
            
            <div className={styles.taskInfo}>
              <h3 className={`${styles.taskTitle} ${styles.completed}`}>{tarea.titulo}</h3>
              {tarea.descripcion && <p className={styles.taskDescription}>{tarea.descripcion}</p>}
              <span className={styles.taskDate}>Agregada: {new Date(tarea.createdAt).toLocaleDateString()}</span>
            </div>

            <button className={styles.btnDelete} onClick={() => handleDelete(tarea.id)}>
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>

      {tareas.length === 0 && (
        <div style={{ textAlign: 'center', padding: '4rem', color: '#9ca3af' }}>
          <p>No tienes tareas anotadas en este momento.</p>
        </div>
      )}

      {/* Modal */}
      {modalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Añadir Tarea</h2>
            <form onSubmit={handleSubmit}>
              <div className={styles.formGroup}>
                <label>Título de la Tarea</label>
                <input type="text" name="titulo" required autoFocus placeholder="Ej. Comprar papel de ticket" />
              </div>
              <div className={styles.formGroup}>
                <label>Detalles / Descripción (Opcional)</label>
                <textarea name="descripcion" placeholder="Anotaciones extra sobre esta tarea..." />
              </div>

              {errorMsg && <p style={{color: '#ef4444', fontSize: '0.9rem', marginBottom: '1rem'}}>{errorMsg}</p>}

              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setModalOpen(false)}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={isProcessing}>
                  {isProcessing ? 'Guardando...' : 'Guardar Tarea'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
