import { getCajaActual, getCajasCerradas } from './actions';
import CajaClient from './CajaClient';
import { cookies } from 'next/headers';
import { verifyJwtToken } from '@/lib/auth';

export default async function CajaPage() {
  const { data: caja } = await getCajaActual();
  const { data: historialCajas } = await getCajasCerradas();
  
  const cookieStore = await cookies();
  const token = cookieStore.get('auth-token')?.value;
  let rol = 'CAJERO';
  if (token) {
    const payload = await verifyJwtToken(token);
    if (payload) rol = payload.rol as string;
  }

  return <CajaClient caja={caja} historial={historialCajas || []} rol={rol} />;
}
