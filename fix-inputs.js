const fs = require('fs');
const path = require('path');
const files = [
  'src/app/caja/caja.module.css',
  'src/app/clientes/clientes.module.css',
  'src/app/configuracion/configuracion.module.css',
  'src/app/productos/productos.module.css',
  'src/app/tareas/tareas.module.css',
  'src/app/usuarios/usuarios.module.css',
  'src/app/ventas/ventas.module.css'
];

files.forEach(f => {
  const p = path.join(__dirname, f);
  if (fs.existsSync(p)) {
    let c = fs.readFileSync(p, 'utf8');
    
    // Encontrar bloques de inputs y selects y cambiar color: white a color: var(--text-primary)
    c = c.replace(/(\.formGroup input[\s\S]*?\{[\s\S]*?)color:\s*white;/g, '$1color: var(--text-primary);');
    c = c.replace(/(\.formGroup select[\s\S]*?\{[\s\S]*?)color:\s*white;/g, '$1color: var(--text-primary);');
    
    fs.writeFileSync(p, c);
    console.log('Fixed inputs in ' + f);
  }
});
