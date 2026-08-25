import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dni = searchParams.get('dni');

  if (!dni || dni.length !== 8) {
    return NextResponse.json({ error: 'DNI inválido. Debe tener 8 dígitos.' }, { status: 400 });
  }

  try {
    // Usamos el endpoint público v1 que no requiere token para pruebas rápidas
    const res = await fetch(`https://api.apis.net.pe/v1/dni?numero=${dni}`);
    
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error('DNI no encontrado en la base de datos');
      }
      throw new Error('El servicio de consulta de DNI no está disponible');
    }
    
    const data = await res.json();
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Error al consultar DNI' }, { status: 500 });
  }
}
