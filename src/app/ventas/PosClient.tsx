'use client';

import React, { useState } from 'react';
import styles from './ventas.module.css';
import { ShoppingCart, Plus, Minus, Trash2, Search, Loader2 } from 'lucide-react';
import { procesarVenta } from './actions';

type Producto = {
  id: number;
  nombre: string;
  precio: number;
  stock: number;
  codigoBarras: string | null;
  categoria: string;
  imagen: string | null;
  esPesable: boolean;
};

type CartItem = Producto & { cantidad: number };

type Cliente = {
  id: number;
  nombre: string;
};

type PosClientProps = {
  productos: Producto[];
  clientes: Cliente[];
  rol?: string;
};

export default function PosClient({ productos, clientes, rol = 'CAJERO' }: PosClientProps) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [montoRecibido, setMontoRecibido] = useState<string>('');
  const [montoEfectivo, setMontoEfectivo] = useState<string>('');
  const [montoTarjeta, setMontoTarjeta] = useState<string>('');
  const [metodoPago, setMetodoPago] = useState('EFECTIVO');
  const [clienteId, setClienteId] = useState<string>('');
  const [documentoBusqueda, setDocumentoBusqueda] = useState('');
  const [nombreBusqueda, setNombreBusqueda] = useState('');
  const [direccionBusqueda, setDireccionBusqueda] = useState('');
  const [isSearchingDocumento, setIsSearchingDocumento] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [descuento, setDescuento] = useState<number>(0);
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState<string>('Todas');

  const categorias = ['Todas', ...Array.from(new Set(productos.map(p => p.categoria)))];

  const subtotal = cart.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
  const total = Math.max(0, subtotal - descuento);
  
  let cambio = parseFloat(montoRecibido || '0') - total;
  if (metodoPago === 'MIXTO') {
    cambio = (parseFloat(montoEfectivo || '0') + parseFloat(montoTarjeta || '0')) - total;
  }

  const addToCart = (prod: Producto) => {
    if (prod.stock <= 0) return;
    
    let cantidadAAgregar = 1;
    if (prod.esPesable) {
      const pesoPrompt = window.prompt(`¿Cuántos KG/GR de ${prod.nombre}? (Ej: 0.5 para medio kilo)`);
      if (!pesoPrompt) return;
      const peso = parseFloat(pesoPrompt);
      if (isNaN(peso) || peso <= 0) {
        setErrorMsg('Peso inválido.');
        return;
      }
      cantidadAAgregar = peso;
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.id === prod.id);
      if (existing) {
        if (existing.cantidad + cantidadAAgregar > prod.stock) {
          setErrorMsg('No hay suficiente stock.');
          return prev;
        }
        return prev.map((i) => (i.id === prod.id ? { ...i, cantidad: i.cantidad + cantidadAAgregar } : i));
      }
      if (cantidadAAgregar > prod.stock) {
        setErrorMsg('No hay suficiente stock.');
        return prev;
      }
      return [...prev, { ...prod, cantidad: cantidadAAgregar }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const decreaseQuantity = (id: number) => {
    setCart((prev) =>
      prev.map((i) => {
        if (i.id === id) {
          if (i.esPesable) {
            const pesoPrompt = window.prompt(`Nuevo peso para ${i.nombre} (actual: ${i.cantidad}):`);
            if (!pesoPrompt) return i;
            const peso = parseFloat(pesoPrompt);
            if (isNaN(peso) || peso <= 0) return i;
            return { ...i, cantidad: Math.min(peso, i.stock) };
          }
          return { ...i, cantidad: Math.max(1, i.cantidad - 1) };
        }
        return i;
      })
    );
  };

  React.useEffect(() => {
    let buffer = '';
    let lastTime = Date.now();

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return;

      const currentTime = Date.now();
      if (currentTime - lastTime > 300) {
        buffer = ''; // 300ms permite que humanos rápidos prueben la función
      }

      if (e.key !== 'Enter') {
        buffer += e.key;
      } else if (buffer.length > 3) {
        e.preventDefault();
        const code = buffer;
        buffer = '';
        
        const producto = productos.find(p => p.codigoBarras === code);
        if (producto) {
          addToCart(producto);
        } else {
          setErrorMsg(`Producto con código ${code} no encontrado.`);
          setTimeout(() => setErrorMsg(''), 3000);
        }
      }
      lastTime = currentTime;
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [productos, cart]);

  const handleCobrarClick = () => {
    if (cart.length === 0) return;
    setMontoRecibido(total.toString());
    setErrorMsg('');
    setDocumentoBusqueda('');
    setNombreBusqueda('');
    setDireccionBusqueda('');
    setModalOpen(true);
  };

  const handleBuscarDocumento = async () => {
    if (documentoBusqueda.length !== 8 && documentoBusqueda.length !== 11) {
      setErrorMsg('El documento debe tener 8 (DNI) o 11 (RUC) dígitos');
      return;
    }
    setIsSearchingDocumento(true);
    setErrorMsg('');
    try {
      if (documentoBusqueda.length === 8) {
        const res = await fetch(`/api/consulta-dni?dni=${documentoBusqueda}`);
        const data = await res.json();
        if (res.ok) {
          setNombreBusqueda(`${data.nombres} ${data.apellidoPaterno} ${data.apellidoMaterno}`.trim());
          setDireccionBusqueda('');
        } else {
          setErrorMsg(data.error || 'DNI no encontrado');
          setNombreBusqueda('');
        }
      } else {
        const res = await fetch(`/api/consulta-ruc?ruc=${documentoBusqueda}`);
        const data = await res.json();
        if (res.ok) {
          setNombreBusqueda(data.nombre);
          setDireccionBusqueda(data.direccion || '');
        } else {
          setErrorMsg(data.error || 'RUC no encontrado');
          setNombreBusqueda('');
          setDireccionBusqueda('');
        }
      }
    } catch (error) {
      setErrorMsg('Error al consultar el documento');
    } finally {
      setIsSearchingDocumento(false);
    }
  };

  const confirmSale = async (esCotizacion = false) => {
    if (descuento > 0 && rol !== 'ADMIN') {
      const adminPwd = window.prompt('Se requiere autorización del ADMIN para aplicar descuentos. Ingrese la contraseña:');
      if (!adminPwd) return;
      
      const res = await fetch('/api/auth/verify-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPwd })
      });
      const data = await res.json();
      if (!data.success) {
        setErrorMsg('Contraseña de administrador incorrecta.');
        return;
      }
    }

    // Si es venta o cotización, no importa el cambio si es CREDITO
    if (!esCotizacion && metodoPago !== 'CREDITO' && cambio < 0) {
      setErrorMsg('El monto recibido es menor al total.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg('');

    const res = await procesarVenta(
      cart.map(i => ({ id: i.id, nombre: i.nombre, precio: i.precio, cantidad: i.cantidad })),
      metodoPago,
      clienteId ? parseInt(clienteId) : null,
      (documentoBusqueda && nombreBusqueda) ? { 
        documento: documentoBusqueda, 
        nombre: nombreBusqueda,
        tipoDocumento: documentoBusqueda.length === 11 ? 'RUC' : 'DNI',
        direccion: direccionBusqueda
      } : undefined,
      { 
        esCotizacion, 
        descuento, 
        esCredito: metodoPago === 'CREDITO',
        pagoMixto: metodoPago === 'MIXTO' ? { efectivo: parseFloat(montoEfectivo||'0'), tarjeta: parseFloat(montoTarjeta||'0') } : undefined
      }
    );

    if (res.success) {
      setCart([]);
      setModalOpen(false);
      setDocumentoBusqueda('');
      setNombreBusqueda('');
      setDireccionBusqueda('');
      setDescuento(0);
      if (res.ordenId) {
        const iframe = document.createElement('iframe');
        iframe.style.display = 'none';
        iframe.src = `/ventas/ticket/${res.ordenId}`;
        document.body.appendChild(iframe);
        setTimeout(() => {
          if (document.body.contains(iframe)) document.body.removeChild(iframe);
        }, 10000);
      }
    } else {
      setErrorMsg(res.error || 'Ocurrió un error');
    }
    setIsProcessing(false);
  };

  return (
    <div className={styles.container}>
      {/* Catálogo de Productos */}
      <section className={styles.catalogSection}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h2 className={styles.title} style={{ margin: 0 }}>Catálogo <span className="emoji">🛍️</span> <span style={{ fontSize: '12px', background: '#10b981', color: 'white', padding: '4px 8px', borderRadius: '12px', marginLeft: '8px' }}>🔫 Modo Láser Activo</span></h2>
          <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {categorias.map(cat => (
              <button 
                key={cat}
                onClick={() => setCategoriaSeleccionada(cat)}
                style={{
                  padding: '6px 12px',
                  borderRadius: '16px',
                  border: 'none',
                  background: categoriaSeleccionada === cat ? 'var(--accent-blue)' : 'var(--bg-card)',
                  color: categoriaSeleccionada === cat ? '#fff' : 'var(--text-secondary)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap'
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.productGrid}>
          {productos.filter(p => categoriaSeleccionada === 'Todas' || p.categoria === categoriaSeleccionada).map((prod) => {
            const cartItem = cart.find(i => i.id === prod.id);
            const remainingStock = prod.stock - (cartItem?.cantidad || 0);
            const disabled = remainingStock <= 0;

            return (
              <div 
                key={prod.id} 
                className={`${styles.productCard} ${disabled ? styles.disabled : ''}`}
                onClick={() => addToCart(prod)}
                style={{ 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center', 
                  textAlign: 'center',
                  background: prod.imagen ? `linear-gradient(rgba(0,0,0,0.6), rgba(0,0,0,0.6)), url(${prod.imagen}) center/cover` : 'var(--bg-card)',
                  color: prod.imagen ? '#fff' : 'inherit'
                }}
              >
                <div className={styles.productName} style={{ color: prod.imagen ? '#fff' : 'inherit' }}>{prod.nombre}</div>
                <div style={{ marginTop: 'auto', width: '100%' }}>
                  <div className={styles.productPrice} style={{ color: prod.imagen ? '#bbf7d0' : 'var(--accent-green)' }}>S/ {prod.precio.toLocaleString('en-US')} {prod.esPesable ? '/kg' : ''}</div>
                  <div className={styles.productStock} style={{ color: prod.imagen ? '#cbd5e1' : 'var(--text-secondary)' }}>Stock: {remainingStock.toFixed(2)} {prod.esPesable ? 'kg' : ''}</div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Carrito de Compras */}
      <section className={styles.cartSection}>
        <h2 className={styles.title}>Ticket Actual <span className="emoji">🧾</span></h2>
        
        {cart.length === 0 ? (
          <div className={styles.emptyState}>
            <ShoppingCart size={48} />
            <p>El carrito está vacío</p>
          </div>
        ) : (
          <div className={styles.cartList}>
            {cart.map((item) => (
              <div key={item.id} className={styles.cartItem}>
                <div className={styles.cartItemInfo}>
                  <span className={styles.cartItemName}>{item.nombre}</span>
                  <span className={styles.cartItemPrice}>
                    S/ {item.precio.toLocaleString('en-US')} x {item.cantidad.toFixed(2)} {item.esPesable ? 'kg' : ''}
                  </span>
                </div>
                <div className={styles.cartItemControls}>
                  <button className={styles.qtyBtn} onClick={() => decreaseQuantity(item.id)}>{item.esPesable ? '⚖️' : <Minus size={14} />}</button>
                  <span>{item.cantidad.toFixed(item.esPesable ? 2 : 0)}</span>
                  <button className={styles.qtyBtn} onClick={() => addToCart(item)}><Plus size={14} /></button>
                  <button className={styles.qtyBtn} onClick={() => removeFromCart(item.id)} style={{color: '#ef4444', marginLeft: '8px'}}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div className={styles.cartTotals}>
          <div className={styles.totalRow} style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
            <span className={styles.totalLabel}>Subtotal:</span>
            <span className={styles.totalAmount}>S/ {subtotal.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
          </div>
          <div className={styles.totalRow} style={{ fontSize: '0.9rem', color: '#ef4444', marginBottom: '8px' }}>
            <span className={styles.totalLabel}>Descuento:</span>
            <input 
              type="number" 
              value={descuento || ''} 
              onChange={e => setDescuento(parseFloat(e.target.value) || 0)}
              style={{ width: '80px', padding: '4px', textAlign: 'right', border: '1px solid #cbd5e1', borderRadius: '4px' }}
              placeholder="0.00"
            />
          </div>
          <div className={styles.totalRow} style={{ borderTop: '1px solid var(--border-color)', paddingTop: '8px' }}>
            <span className={styles.totalLabel}>Total:</span>
            <span className={styles.totalAmount}>S/ {total.toLocaleString('en-US', {minimumFractionDigits: 2})}</span>
          </div>
        </div>

        <button 
          className={styles.btnCobrar} 
          disabled={cart.length === 0}
          onClick={handleCobrarClick}
        >
          <span className="emoji">💳</span> Cobrar Ahora
        </button>
      </section>

      {/* Modal de Cobro */}
      {modalOpen && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalContent}>
            <h2 className={styles.modalTitle}>Completar Venta <span className="emoji">💳</span></h2>
            
            <div className={styles.cobroInfo}>
              <span className={styles.totalLabel}>Total a Pagar:</span>
              <span className={styles.totalAmount}>S/ {total.toLocaleString('en-US')}</span>
            </div>

            <div className={styles.formGroup}>
              <label>Cliente DNI / RUC (Opcional)</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="text" 
                  placeholder="Ingrese DNI o RUC" 
                  value={documentoBusqueda} 
                  onChange={(e) => setDocumentoBusqueda(e.target.value.replace(/\D/g, '').slice(0, 11))}
                  style={{ flex: 1 }}
                />
                <button 
                  type="button"
                  onClick={handleBuscarDocumento}
                  disabled={isSearchingDocumento || (documentoBusqueda.length !== 8 && documentoBusqueda.length !== 11)}
                  style={{ padding: '0 16px', borderRadius: '8px', background: '#e2e8f0', border: 'none', cursor: 'pointer' }}
                >
                  {isSearchingDocumento ? <Loader2 size={20} className="lucide-spin" style={{ animation: 'spin 1s linear infinite' }} /> : <Search size={20} />}
                </button>
              </div>
              {nombreBusqueda && (
                <div style={{ marginTop: '8px', fontSize: '0.9rem', color: '#059669', fontWeight: 600 }}>
                  ✓ {nombreBusqueda}
                </div>
              )}
            </div>

            <div className={styles.formGroup}>
              <label>Método de Pago</label>
              <select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
                <option value="EFECTIVO">Efectivo</option>
                <option value="TARJETA">Tarjeta de Débito/Crédito</option>
                <option value="YAPE">Yape</option>
                <option value="PLIN">Plin</option>
                <option value="TRANSFERENCIA">Transferencia Bancaria</option>
                <option value="MIXTO">Mixto (Efectivo + Tarjeta)</option>
                <option value="CREDITO">A Crédito (Fiado)</option>
              </select>
            </div>

            {metodoPago === 'MIXTO' && (
              <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                <div className={styles.formGroup} style={{ flex: 1, marginBottom: 0 }}>
                  <label>Efectivo (S/)</label>
                  <input type="number" step="0.01" value={montoEfectivo} onChange={(e) => setMontoEfectivo(e.target.value)} />
                </div>
                <div className={styles.formGroup} style={{ flex: 1, marginBottom: 0 }}>
                  <label>Tarjeta (S/)</label>
                  <input type="number" step="0.01" value={montoTarjeta} onChange={(e) => setMontoTarjeta(e.target.value)} />
                </div>
              </div>
            )}

            {metodoPago !== 'CREDITO' && metodoPago !== 'MIXTO' && (
              <>
                <div className={styles.formGroup}>
                  <label>Monto Recibido (S/)</label>
                  <input 
                    type="number" 
                    step="0.01" 
                    value={montoRecibido} 
                    onChange={(e) => setMontoRecibido(e.target.value)} 
                    autoFocus 
                  />
                </div>

                <div className={styles.cambioDestacado}>
                  Cambio: S/ {cambio > 0 ? cambio.toLocaleString('en-US', {minimumFractionDigits: 2}) : '0.00'}
                </div>
              </>
            )}

            {errorMsg && <p style={{color: '#ef4444', textAlign: 'center', marginBottom: '16px'}}>{errorMsg}</p>}

            <div className={styles.modalActions} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              <button className={styles.btnSecondary} onClick={() => setModalOpen(false)} disabled={isProcessing}>
                Cancelar
              </button>
              <button className={styles.btnSecondary} onClick={() => confirmSale(true)} disabled={isProcessing} style={{ background: '#f59e0b', color: 'white', border: 'none' }}>
                Generar Proforma
              </button>
              <button className={styles.btnCobrar} onClick={() => confirmSale(false)} disabled={isProcessing || (metodoPago !== 'CREDITO' && cambio < 0)}>
                {isProcessing ? 'Procesando...' : (metodoPago === 'CREDITO' ? 'Vender a Crédito' : 'Confirmar Venta')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
