'use client';

import React, { useState } from 'react';
import styles from './productos.module.css';
import { Plus, Edit2, Trash2, History, Tag } from 'lucide-react';
import { crearProducto, editarProducto, eliminarProducto } from './actions';
import JsBarcode from 'jsbarcode';

type Producto = {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  codigoBarras: string | null;
  ventas: number;
  ingresos: number;
  categoria: string;
  imagen: string | null;
  esPesable: boolean;
};

type ProductosClientProps = {
  productos: Producto[];
};

export default function ProductosClient({ productos }: ProductosClientProps) {
  const [modalMode, setModalMode] = useState<'NONE' | 'CREATE' | 'EDIT' | 'DELETE' | 'KARDEX'>('NONE');
  const [selectedProduct, setSelectedProduct] = useState<Producto | null>(null);
  const [kardexData, setKardexData] = useState<any[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [stock, setStock] = useState('');
  const [codigoBarras, setCodigoBarras] = useState('');
  const [categoria, setCategoria] = useState('General');
  const [imagen, setImagen] = useState('');
  const [esPesable, setEsPesable] = useState(false);

  const handleOpenCreate = () => {
    setSelectedProduct(null);
    setNombre('');
    setPrecio('');
    setStock('');
    setCodigoBarras('');
    setCategoria('General');
    setImagen('');
    setEsPesable(false);
    setErrorMsg('');
    setModalMode('CREATE');
  };

  const handleOpenEdit = (prod: Producto) => {
    setSelectedProduct(prod);
    setNombre(prod.nombre);
    setPrecio(prod.precio.toString());
    setStock(prod.stock.toString());
    setCodigoBarras(prod.codigoBarras || '');
    setCategoria(prod.categoria || 'General');
    setImagen(prod.imagen || '');
    setEsPesable(prod.esPesable || false);
    setErrorMsg('');
    setModalMode('EDIT');
  };

  const handleOpenDelete = (prod: Producto) => {
    setSelectedProduct(prod);
    setErrorMsg('');
    setModalMode('DELETE');
  };

  const handleCreateOrEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg('');
    const formData = new FormData();
    formData.append('nombre', nombre);
    formData.append('precio', precio);
    formData.append('stock', stock);
    if (codigoBarras) formData.append('codigoBarras', codigoBarras);
    if (categoria) formData.append('categoria', categoria);
    if (imagen) formData.append('imagen', imagen);
    formData.append('esPesable', esPesable ? 'true' : 'false');

    let res;
    if (modalMode === 'CREATE') {
      res = await crearProducto(formData);
    } else if (modalMode === 'EDIT' && selectedProduct) {
      res = await editarProducto(selectedProduct.id, formData);
    }

    if (res?.success) {
      setModalMode('NONE');
    } else {
      setErrorMsg(res?.error || 'Ocurrió un error inesperado');
    }
    setIsProcessing(false);
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    setIsProcessing(true);
    setErrorMsg('');

    const res = await eliminarProducto(selectedProduct.id);
    if (res.success) {
      setModalMode('NONE');
    } else {
      setErrorMsg(res.error || 'Ocurrió un error inesperado');
    }
    setIsProcessing(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setErrorMsg('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();

      if (res.ok && data.url) {
        setImagen(data.url);
      } else {
        setErrorMsg(data.error || 'Error al subir la imagen');
      }
    } catch (error) {
      setErrorMsg('Error de conexión al subir la imagen');
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpenKardex = async (prod: Producto) => {
    setSelectedProduct(prod);
    setModalMode('KARDEX');
    setKardexData([]);
    try {
      const res = await fetch(`/api/kardex/${prod.id}`);
      const data = await res.json();
      if (data.success) {
        setKardexData(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePrintBarcode = (prod: Producto) => {
    if (!prod.codigoBarras) {
      alert('Este producto no tiene un código de barras asignado.');
      return;
    }
    
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    JsBarcode(svg, prod.codigoBarras, {
      format: 'CODE128',
      lineColor: '#000',
      width: 1.5,
      height: 40,
      displayValue: true
    });
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <html>
          <head>
            <title>Imprimir Etiqueta</title>
            <style>
              body { margin: 0; padding: 20px; display: flex; justify-content: center; align-items: center; }
              .label { border: 1px solid #ccc; padding: 10px; text-align: center; width: 200px; border-radius: 8px; font-family: sans-serif; }
              .name { font-size: 14px; font-weight: bold; margin-bottom: 5px; }
              .price { font-size: 18px; font-weight: bold; margin-bottom: 10px; }
              @media print {
                .no-print { display: none; }
              }
              .btn { padding: 10px 20px; background: #000; color: #fff; border: none; cursor: pointer; border-radius: 4px; font-size: 16px; margin-bottom: 20px; }
            </style>
          </head>
          <body>
            <div style="text-align: center;">
              <button class="no-print btn" onclick="window.print()">🖨️ Imprimir Etiqueta</button>
              <div class="label">
                <div class="name">${prod.nombre}</div>
                <div class="price">S/ ${prod.precio.toFixed(2)}</div>
                ${svg.outerHTML}
              </div>
            </div>
            <script>
              window.onload = function() {
                setTimeout(() => window.print(), 500);
              }
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    }
  };

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>Inventario de Productos <span className="emoji">📦</span></h1>
        <button className={styles.btnPrimary} onClick={handleOpenCreate}>
          <Plus size={18} /> Nuevo Producto
        </button>
      </header>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Código de Barras</th>
              <th>Nombre del Producto</th>
              <th>Categoría</th>
              <th>Precio</th>
              <th>Stock</th>
              <th>Ventas</th>
              <th>Ingresos</th>
              <th style={{ textAlign: 'right' }}>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((prod) => (
              <tr key={prod.id}>
                <td style={{ color: 'var(--text-secondary)' }}>#{prod.id}</td>
                <td>{prod.codigoBarras || '-'}</td>
                <td style={{ fontWeight: 500 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {prod.imagen ? <img src={prod.imagen} alt="img" style={{ width: '32px', height: '32px', borderRadius: '4px', objectFit: 'cover' }} /> : null}
                    {prod.nombre}
                  </div>
                </td>
                <td>
                  <span style={{ padding: '2px 8px', borderRadius: '12px', background: 'var(--bg-secondary)', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    {prod.categoria}
                  </span>
                </td>
                <td style={{ color: 'var(--accent-green)' }}>S/ {prod.precio.toLocaleString('en-US')}</td>
                <td className={prod.stock <= 5 ? styles.lowStock : ''}>
                  {prod.stock} {prod.esPesable ? 'kg' : 'un.'} {prod.stock <= 5 && '⚠️'}
                </td>
                <td>{prod.ventas} {prod.esPesable ? 'kg' : 'un.'}</td>
                <td>S/ {prod.ingresos.toLocaleString('en-US')}</td>
                <td>
                  <div className={styles.actionsCell}>
                    <button className={styles.iconBtn} onClick={() => handlePrintBarcode(prod)} title="Imprimir Código de Barras">
                      <Tag size={16} />
                    </button>
                    <button className={styles.iconBtn} onClick={() => handleOpenKardex(prod)} title="Kardex (Historial)">
                      <History size={16} />
                    </button>
                    <button className={styles.iconBtn} onClick={() => handleOpenEdit(prod)} title="Editar">
                      <Edit2 size={16} />
                    </button>
                    <button className={`${styles.iconBtn} ${styles.delete}`} onClick={() => handleOpenDelete(prod)} title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {productos.length === 0 && (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', opacity: 0.5 }}>
                  No hay productos en el inventario.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal Crear/Editar */}
      {(modalMode === 'CREATE' || modalMode === 'EDIT') && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>
              {modalMode === 'CREATE' ? 'Crear Nuevo Producto' : 'Editar Producto'}
            </h2>
            <form onSubmit={handleCreateOrEdit}>
              <div className={styles.formGroup}>
                <label>Nombre del Producto</label>
                <input 
                  type="text" 
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required 
                  autoFocus 
                />
              </div>
              <div className={styles.formGroup}>
                <label>Precio de Venta (S/)</label>
                <input 
                  type="number" 
                  step="0.01" 
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                  required 
                />
              </div>
              <div className={styles.formGroup}>
                <label>Stock Disponible {esPesable ? '(kg o gr)' : '(unidades)'}</label>
                <input 
                  type="number" 
                  step="any"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  required 
                />
              </div>
              <div className={styles.formGroup} style={{ flexDirection: 'row', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  id="esPesable"
                  checked={esPesable}
                  onChange={(e) => setEsPesable(e.target.checked)}
                  style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                />
                <label htmlFor="esPesable" style={{ cursor: 'pointer', marginBottom: 0 }}>
                  ¿Es producto pesable? (Granel, Carnes, Frutas)
                </label>
              </div>
              <div className={styles.formGroup}>
                <label>Código de Barras (Opcional)</label>
                <input 
                  type="text" 
                  value={codigoBarras} 
                  onChange={(e) => setCodigoBarras(e.target.value)} 
                  placeholder="Escanea o escribe el código"
                />
              </div>
              <div className={styles.formGroup}>
                <label>Categoría</label>
                <input 
                  type="text" 
                  value={categoria} 
                  onChange={(e) => setCategoria(e.target.value)} 
                  placeholder="Ej. Bebidas, Snacks, Lácteos..."
                  required
                />
              </div>
              <div className={styles.formGroup}>
                <label>Imagen del Producto</label>
                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <input 
                    type="text" 
                    value={imagen} 
                    onChange={(e) => setImagen(e.target.value)} 
                    placeholder="URL o sube una foto ➡️"
                    style={{ flex: 1 }}
                  />
                  <div>
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                      id="upload-button"
                    />
                    <label 
                      htmlFor="upload-button" 
                      className={styles.btnSecondary}
                      style={{ cursor: 'pointer', display: 'inline-block', padding: '10px 16px', background: '#e2e8f0' }}
                    >
                      {isUploading ? 'Subiendo...' : '📂 Subir'}
                    </label>
                  </div>
                </div>
                {imagen && (
                  <div style={{ marginTop: '12px', textAlign: 'center', background: '#f8fafc', padding: '8px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <img src={imagen} alt="Vista previa" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
                  </div>
                )}
              </div>

              {errorMsg && <p style={{color: '#ef4444', marginTop: '12px', fontSize: '14px'}}>{errorMsg}</p>}

              <div className={styles.modalActions}>
                <button type="button" className={styles.btnSecondary} onClick={() => setModalMode('NONE')} disabled={isProcessing}>
                  Cancelar
                </button>
                <button type="submit" className={styles.btnPrimary} disabled={isProcessing}>
                  {isProcessing ? 'Guardando...' : 'Guardar Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Eliminar */}
      {modalMode === 'DELETE' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Eliminar Producto</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              ¿Estás seguro de que deseas eliminar <strong>{selectedProduct?.nombre}</strong>? 
              Esta acción no se puede deshacer.
            </p>
            
            {errorMsg && <p style={{color: '#ef4444', marginBottom: '24px', fontSize: '14px'}}>{errorMsg}</p>}

            <div className={styles.modalActions}>
              <button className={styles.btnSecondary} onClick={() => setModalMode('NONE')} disabled={isProcessing}>
                Cancelar
              </button>
              <button className={styles.btnDanger} onClick={handleDelete} disabled={isProcessing}>
                {isProcessing ? 'Eliminando...' : 'Sí, Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Kardex */}
      {modalMode === 'KARDEX' && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent} style={{ maxWidth: '700px' }}>
            <h2 className={styles.modalTitle}>Kardex: {selectedProduct?.nombre}</h2>
            <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Tipo</th>
                    <th>Motivo</th>
                    <th>Cant.</th>
                    <th>Antes</th>
                    <th>Nuevo</th>
                    <th>Usuario</th>
                  </tr>
                </thead>
                <tbody>
                  {kardexData.map((k: any) => (
                    <tr key={k.id}>
                      <td>{new Date(k.createdAt).toLocaleString()}</td>
                      <td style={{ color: k.tipo === 'ENTRADA' ? '#16a34a' : '#ef4444', fontWeight: 'bold' }}>{k.tipo}</td>
                      <td>{k.motivo}</td>
                      <td>{k.cantidad}</td>
                      <td>{k.stockPrevio}</td>
                      <td>{k.stockNuevo}</td>
                      <td>{k.usuario || 'Sistema'}</td>
                    </tr>
                  ))}
                  {kardexData.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', opacity: 0.5 }}>No hay registros en el Kardex.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className={styles.modalActions}>
              <button className={styles.btnSecondary} onClick={() => setModalMode('NONE')}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
