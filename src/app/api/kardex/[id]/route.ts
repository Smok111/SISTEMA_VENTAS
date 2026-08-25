import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const productoId = parseInt(id);
    if (isNaN(productoId)) {
      return NextResponse.json({ success: false, error: 'ID inválido' }, { status: 400 });
    }

    const kardex = await prisma.kardex.findMany({
      where: { productoId },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, data: kardex });
  } catch (error) {
    console.error('Error obteniendo kardex:', error);
    return NextResponse.json({ success: false, error: 'Error del servidor' }, { status: 500 });
  }
}
