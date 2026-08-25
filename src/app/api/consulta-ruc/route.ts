import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const ruc = searchParams.get('ruc');

  if (!ruc || ruc.length !== 11) {
    return NextResponse.json({ error: 'RUC inválido. Debe tener 11 dígitos.' }, { status: 400 });
  }

  try {
    // Usamos el endpoint público v1 que no requiere token para pruebas rápidas
    const res = await fetch(`https://api.apis.net.pe/v1/ruc?numero=${ruc}`);
    
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('RUC no encontrado en la base de datos de SUNAT');
      }
      throw new Error('El servicio de consulta de RUC no está disponible');
    }
    
    const data = await res.json();
    return NextResponse.json({
      nombre: data.nombre,
      direccion: data.direccion,
      estado: data.estado,
      condicion: data.condicion
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al consultar RUC' }, { status: 500 });
  }
}
