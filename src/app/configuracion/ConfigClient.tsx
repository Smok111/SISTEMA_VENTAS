'use client';

import React, { useState } from 'react';
import styles from './configuracion.module.css';
import { Save, Store, Receipt } from 'lucide-react';
import { actualizarConfiguracion } from './actions';
import { useRouter } from 'next/navigation';

type Config = {
  id: number;
  nombreEmpresa: string;
  moneda: string;
  tasaImpuesto: number;
};

export default function ConfigClient({ config }: { config: Config }) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg('');
    setSuccessMsg('');

    const formData = new FormData(e.currentTarget);
    const res = await actualizarConfiguracion(formData);

    if (res.success) {
      setSuccessMsg('Configuración guardada exitosamente.');
      // Refresca la ventana por completo para que el layout.tsx recargue el nombre de la empresa
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } else {
      setErrorMsg(res.error || 'Ocurrió un error inesperado');
    }
    setIsProcessing(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Configuración del Negocio <span className="emoji">⚙️</span></h1>
        <p className={styles.subtitle}>Ajusta los parámetros generales de tu punto de venta.</p>
      </div>

      <form onSubmit={handleSubmit} className={styles.card}>
        <h2 className={styles.sectionTitle}>
          <Store size={22} color="#a5b4fc" />
          Información General
        </h2>
        
        <div className={styles.formGrid}>
          <div className={`${styles.formGroup} ${styles.fullWidth}`}>
            <label>Nombre de la Empresa</label>
            <input 
              type="text" 
              name="nombreEmpresa" 
              defaultValue={config.nombreEmpresa} 
              required 
              placeholder="Ej. Comercial Los Andes"
            />
          </div>
        </div>

        <h2 className={styles.sectionTitle} style={{ marginTop: '2rem' }}>
          <Receipt size={22} color="#a5b4fc" />
          Ajustes Financieros
        </h2>

        <div className={styles.formGrid}>
          <div className={styles.formGroup}>
            <label>Símbolo de Moneda</label>
            <select name="moneda" defaultValue={config.moneda} required>
              <option value="S/">Soles (S/)</option>
              <option value="$">Dólares ($)</option>
              <option value="€">Euros (€)</option>
              <option value="MXN">Pesos Mexicanos (MXN)</option>
              <option value="COP">Pesos Colombianos (COP)</option>
              <option value="CLP">Pesos Chilenos (CLP)</option>
              <option value="ARS">Pesos Argentinos (ARS)</option>
            </select>
          </div>
          <div className={styles.formGroup}>
            <label>Porcentaje de Impuesto (IGV/IVA) %</label>
            <input 
              type="number" 
              name="tasaImpuesto" 
              defaultValue={config.tasaImpuesto} 
              step="0.1"
              min="0"
              max="100"
              required 
            />
          </div>
        </div>

        {errorMsg && <p style={{color: '#ef4444', marginBottom: '1rem', fontWeight: 500}}>{errorMsg}</p>}
        {successMsg && <p style={{color: '#4ade80', marginBottom: '1rem', fontWeight: 500}}>{successMsg}</p>}

        <div className={styles.actions}>
          <button type="submit" className={styles.btnPrimary} disabled={isProcessing}>
            <Save size={20} />
            {isProcessing ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  );
}
