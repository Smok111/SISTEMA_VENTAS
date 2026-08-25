import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyJwtToken } from './lib/auth';

// Rutas protegidas que solo el ADMIN puede ver
const adminOnlyRoutes = ['/', '/reportes', '/usuarios', '/configuracion'];

// Rutas protegidas que cualquier usuario (ADMIN o CAJERO) puede ver
const authRequiredRoutes = ['/caja', '/ventas', '/inventario', '/clientes'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  
  // Ignorar assets y rutas de API públicas
  if (
    pathname.startsWith('/_next') || 
    pathname.startsWith('/api/auth') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // Si está yendo a la página de login
  if (pathname === '/login') {
    const token = request.cookies.get('auth-token')?.value;
    if (token) {
      const payload = await verifyJwtToken(token);
      if (payload) {
        // Ya está logueado, redirigir al dashboard o caja según el rol
        if (payload.rol === 'CAJERO') {
          return NextResponse.redirect(new URL('/caja', request.url));
        }
        return NextResponse.redirect(new URL('/', request.url));
      }
    }
    return NextResponse.next();
  }

  // Verificamos si la ruta actual requiere autenticación o ser Admin
  const isAuthRequired = authRequiredRoutes.some(route => pathname.startsWith(route)) || pathname === '/';
  const isAdminOnly = adminOnlyRoutes.includes(pathname === '/' ? '/' : pathname) || adminOnlyRoutes.some(route => route !== '/' && pathname.startsWith(route));

  if (isAuthRequired || isAdminOnly) {
    const token = request.cookies.get('auth-token')?.value;
    
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    const payload = await verifyJwtToken(token);
    
    if (!payload) {
      // Token inválido o expirado
      return NextResponse.redirect(new URL('/login', request.url));
    }

    // Control de acceso basado en ROLES
    if (isAdminOnly && payload.rol !== 'ADMIN') {
      // Un CAJERO intentando acceder a una zona de ADMIN
      return NextResponse.redirect(new URL('/caja', request.url));
    }
  }

  return NextResponse.next();
}

// Configuración opcional para acelerar el middleware (solo ejecutarse en estas rutas)
export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
