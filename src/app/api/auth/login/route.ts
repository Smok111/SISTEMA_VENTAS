import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';
import { signJwtToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json({ error: 'Email y contraseña son requeridos' }, { status: 400 });
    }

    const usuario = await prisma.usuario.findUnique({
      where: { email },
    });

    if (!usuario) {
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
    }

    // Si no tiene password en BD (usuario antiguo), denegar o pedir migrar (por seguridad denegamos)
    if (!usuario.password) {
      return NextResponse.json({ error: 'Esta cuenta requiere un reseteo de contraseña' }, { status: 401 });
    }

    // Verificar la contraseña cifrada
    const isValid = await bcrypt.compare(password, usuario.password);
    
    if (!isValid) {
      return NextResponse.json({ error: 'Credenciales inválidas' }, { status: 401 });
    }

    // Firmar JWT
    const token = await signJwtToken({
      id: usuario.id,
      nombre: usuario.nombre,
      email: usuario.email,
      rol: usuario.rol
    });

    // Crear la respuesta y añadir la cookie
    const response = NextResponse.json({ 
      success: true, 
      user: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol } 
    });

    response.cookies.set({
      name: 'auth-token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 8, // 8 horas
      path: '/'
    });

    return response;

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
