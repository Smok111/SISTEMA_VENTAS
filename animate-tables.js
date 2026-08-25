const fs = require('fs');
const path = require('path');
const files = [
  'src/app/clientes/clientes.module.css',
  'src/app/productos/productos.module.css',
  'src/app/tareas/tareas.module.css',
  'src/app/usuarios/usuarios.module.css',
  'src/app/reportes/reportes.module.css',
  'src/app/page.module.css'
];

files.forEach(f => {
  const p = path.join(__dirname, f);
  if (fs.existsSync(p)) {
    let c = fs.readFileSync(p, 'utf8');
    // For styledTable and normal table
    c = c.replace(/tr \{\s*transition: background 0\.2s;\s*\}/g, 'tr {\n  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);\n}');
    c = c.replace(/tr:hover \{\s*background: #f1f5f9;\s*\}/g, 'tr:hover {\n  background: #f1f5f9;\n  transform: translateX(6px);\n}');
    fs.writeFileSync(p, c);
    console.log('Updated ' + f);
  }
});
