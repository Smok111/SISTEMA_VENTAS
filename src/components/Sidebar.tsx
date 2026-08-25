'use client';
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Image from 'next/image';
import { LayoutDashboard, ShoppingCart, Users, Package, Settings, FileText, Wallet, LogOut, Sun, Moon } from 'lucide-react';
import styles from './Sidebar.module.css';

const MENU_ITEMS = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/', adminOnly: true },
  { name: 'Punto de Venta', icon: ShoppingCart, path: '/ventas', adminOnly: false },
  { name: 'Historial Tickets', icon: FileText, path: '/historial', adminOnly: false },
  { name: 'Control de Caja', icon: Wallet, path: '/caja', adminOnly: false },
  { name: 'Inventario', icon: Package, path: '/productos', adminOnly: false },
  { name: 'Clientes', icon: Users, path: '/clientes', adminOnly: false },
  { name: 'Reportes', icon: FileText, path: '/reportes', adminOnly: true },
  { name: 'Usuarios', icon: Users, path: '/usuarios', adminOnly: true },
  { name: 'Configuración', icon: Settings, path: '/configuracion', adminOnly: true },
];

export default function Sidebar({ nombreEmpresa = 'Mi Negocio', usuario }: { nombreEmpresa?: string, usuario?: any }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setIsDark(true);
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, []);

  const toggleTheme = () => {
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
      setIsDark(false);
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      setIsDark(true);
    }
  };

  // Filtrar el menú basado en el rol del usuario
  const role = usuario?.rol || 'CAJERO';
  const visibleItems = MENU_ITEMS.filter(item => role === 'ADMIN' || !item.adminOnly);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoContainer}>
        <div className={styles.logoIcon}>
          <Image src="/logo.png" alt="Logo" width={36} height={36} style={{ borderRadius: '8px' }} />
        </div>
        <div className={styles.brandName}>
          {nombreEmpresa} <span className="emoji">🚀</span>
        </div>
      </div>

      <nav className={styles.nav}>
        {visibleItems.map(item => {
          const Icon = item.icon;
          const isActive = item.path === '/' ? pathname === '/' : pathname.startsWith(item.path);
          return (
            <Link key={item.path} href={item.path} className={`${styles.navItem} ${isActive ? styles.active : ''}`}>
              <div className={styles.iconWrapper}><Icon size={22} /></div>
              <span className={styles.navText}>{item.name}</span>
            </Link>
          );
        })}

        <div style={{ flex: 1 }}></div>

        <button onClick={toggleTheme} className={styles.navItem} style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer', marginBottom: '10px' }}>
          <div className={styles.iconWrapper}>{isDark ? <Sun size={22} /> : <Moon size={22} />}</div>
          <span className={styles.navText}>{isDark ? 'Modo Claro' : 'Modo Oscuro'}</span>
        </button>

        <button onClick={handleLogout} className={styles.navItem} style={{ border: 'none', background: 'transparent', width: '100%', cursor: 'pointer', color: 'var(--accent-danger)' }}>
          <div className={styles.iconWrapper} style={{ color: 'var(--accent-danger)' }}><LogOut size={22} /></div>
          <span className={styles.navText} style={{ color: 'var(--accent-danger)', fontWeight: 'bold' }}>Cerrar Sesión</span>
        </button>
      </nav>
    </aside>
  );
}
