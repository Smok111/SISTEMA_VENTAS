import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const { password } = await request.json();

    if (!password) {
      return NextResponse.json({ success: false, error: 'Se requiere contraseña' }, { status: 400 });
    }

    const adminUser = await prisma.usuario.findFirst({
      where: { rol: 'ADMIN' },
    });

    if (!adminUser || !adminUser.password) {
      return NextResponse.json({ success: false, error: 'No hay administradores configurados' }, { status: 404 });
    }

    const isValid = await bcrypt.compare(password, adminUser.password);

    if (isValid) {
      return NextResponse.json({ success: true });
    } else {
      return NextResponse.json({ success: false, error: 'Contraseña incorrecta' }, { status: 401 });
    }
  } catch (error) {
    console.error('Error verificando admin:', error);
    return NextResponse.json({ success: false, error: 'Error del servidor' }, { status: 500 });
  }
}
