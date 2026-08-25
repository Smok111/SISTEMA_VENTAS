import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const codigo = searchParams.get('codigo');

  if (!codigo) {
    return NextResponse.json({ error: 'Falta el código de barras' }, { status: 400 });
  }

  try {
    const producto = await prisma.producto.findUnique({
      where: { codigoBarras: codigo },
    });

    if (!producto) {
      return NextResponse.json({ error: 'Producto no encontrado' }, { status: 404 });
    }

    if (producto.stock <= 0) {
      return NextResponse.json({ error: 'Producto agotado' }, { status: 400 });
    }

    return NextResponse.json({ success: true, producto });
  } catch (error) {
    console.error('Error buscando por código de barras:', error);
    return NextResponse.json({ error: 'Error interno del servidor' }, { status: 500 });
  }
}
