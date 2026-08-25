import { jwtVerify, SignJWT } from 'jose';

// En producción esto debería estar en un .env (NEXTAUTH_SECRET o JWT_SECRET)
const getJwtSecretKey = () => {
  const secret = process.env.JWT_SECRET || 'mi-secreto-ultra-seguro-para-jwt-12345';
  return new TextEncoder().encode(secret);
};

export async function signJwtToken(payload: any) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('8h') // La sesión dura 8 horas (un turno de trabajo)
    .sign(getJwtSecretKey());
}

export async function verifyJwtToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretKey());
    return payload;
  } catch (error) {
    return null;
  }
}
