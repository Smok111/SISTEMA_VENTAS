const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const hash = await bcrypt.hash('admin123', 10);
  
  await prisma.usuario.upsert({
    where: { email: 'admin@demo.com' },
    update: { password: hash, rol: 'ADMIN' },
    create: { 
      nombre: 'Administrador Master', 
      email: 'admin@demo.com', 
      password: hash, 
      rol: 'ADMIN' 
    }
  });
  
  console.log('Usuario admin@demo.com creado/actualizado con exito.');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
