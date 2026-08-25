import { prisma } from '@/lib/prisma';
import ProductosClient from './ProductosClient';

export default async function ProductosPage() {
  const productos = await prisma.producto.findMany({
    orderBy: { nombre: 'asc' },
  });

  return <ProductosClient productos={productos} />;
}
