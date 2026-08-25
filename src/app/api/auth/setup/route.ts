import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function GET() {
  try {
    const hash = await bcrypt.hash('admin123', 10);
    
    const user = await prisma.usuario.upsert({
      where: { email: 'admin@demo.com' },
      update: { password: hash, rol: 'ADMIN' },
      create: { 
        nombre: 'Administrador Master', 
        email: 'admin@demo.com', 
        password: hash, 
        rol: 'ADMIN' 
      }
    });
    
    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
