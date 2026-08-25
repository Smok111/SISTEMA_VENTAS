const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src');

function getAllFiles(dirPath, arrayOfFiles) {
  const files = fs.readdirSync(dirPath);

  arrayOfFiles = arrayOfFiles || [];

  files.forEach(function(file) {
    if (fs.statSync(dirPath + "/" + file).isDirectory()) {
      arrayOfFiles = getAllFiles(dirPath + "/" + file, arrayOfFiles);
    } else {
      if (file.endsWith('.css')) {
        arrayOfFiles.push(path.join(dirPath, "/", file));
      }
    }
  });

  return arrayOfFiles;
}

const cssFiles = getAllFiles(directoryPath);

// Mapeo de reemplazos de Dark a Light
const replacements = [
  // Fondos base
  { regex: /background-color:\s*#0f111a/g, replacement: 'background-color: #ffffff' },
  { regex: /background:\s*#1e1e2d/g, replacement: 'background: #ffffff' },
  { regex: /background-color:\s*#1e1e2d/g, replacement: 'background-color: #ffffff' },
  { regex: /background:\s*rgba\(0,\s*0,\s*0,\s*0\.2\)/g, replacement: 'background: #f8fafc' },
  { regex: /background:\s*rgba\(255,\s*255,\s*255,\s*0\.02\)/g, replacement: 'background: #ffffff' },
  { regex: /background:\s*rgba\(255,\s*255,\s*255,\s*0\.03\)/g, replacement: 'background: #f1f5f9' },
  { regex: /background:\s*rgba\(255,\s*255,\s*255,\s*0\.05\)/g, replacement: 'background: #f1f5f9' },
  { regex: /background:\s*#1c212a/g, replacement: 'background: #ffffff' },
  
  // Textos
  { regex: /color:\s*#fff/gi, replacement: 'color: #1e293b' },
  { regex: /color:\s*#ffffff/gi, replacement: 'color: #1e293b' },
  { regex: /color:\s*#e5e7eb/gi, replacement: 'color: #334155' },
  { regex: /color:\s*#9ca3af/gi, replacement: 'color: #64748b' },
  { regex: /color:\s*#6b7280/gi, replacement: 'color: #94a3b8' },
  
  // Bordes y separadores
  { regex: /rgba\(255,\s*255,\s*255,\s*0\.05\)/g, replacement: '#e2e8f0' },
  { regex: /rgba\(255,\s*255,\s*255,\s*0\.1\)/g, replacement: '#cbd5e1' },
  
  // Sombras y otros (ajustar opacidad de cajas)
  { regex: /box-shadow:\s*0 25px 50px -12px rgba\(0,\s*0,\s*0,\s*0\.5\)/g, replacement: 'box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15)' },
  { regex: /border:\s*1px solid transparent/g, replacement: 'border: 1px solid #e2e8f0' },
  
  // Gradients de texto
  { regex: /linear-gradient\(135deg,\s*#fff\s*0%,\s*#a5b4fc\s*100%\)/g, replacement: 'linear-gradient(135deg, #1e293b 0%, #4f46e5 100%)' },
  { regex: /linear-gradient\(to right,\s*#ffffff,\s*#a5b4fc\)/g, replacement: 'linear-gradient(to right, #1e293b, #4f46e5)' },
  
  // Inputs options background (los select option no pueden tener rgba)
  { regex: /#1e1e2d/g, replacement: '#ffffff' }
];

cssFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Excepción para globals.css, lo cambiamos directamente
  if (file.endsWith('globals.css')) {
    content = content.replace(/background-color:\s*#0f111a/g, 'background-color: #f3f6f9');
    content = content.replace(/color:\s*#e5e7eb/g, 'color: #1e293b');
  }

  replacements.forEach(r => {
    content = content.replace(r.regex, r.replacement);
  });
  
  // Casos especiales adicionales
  // Box-shadow en Sidebar
  content = content.replace(/box-shadow: 4px 0 24px rgba\(0,0,0,0\.2\)/g, 'box-shadow: 4px 0 24px rgba(0,0,0,0.05)');
  
  // Si algo quedó con #fff que debió ser blanco (como un botón primario)
  // Fix btnPrimary text color back to white
  content = content.replace(/\.btnPrimary \{[^}]*color:\s*#1e293b/g, match => match.replace('color: #1e293b', 'color: white'));
  content = content.replace(/\.btnCobrar \{[^}]*color:\s*#1e293b/g, match => match.replace('color: #1e293b', 'color: white'));
  
  // Fix background en los metric cards
  content = content.replace(/background: linear-gradient\(145deg,\s*rgba\(255,255,255,0\.03\)\s*0%,\s*rgba\(255,255,255,0\.01\)\s*100%\)/g, 'background: #ffffff');
  
  // Fix background-color de card
  content = content.replace(/background-color: var\(--bg-card\)/g, 'background-color: #ffffff');

  fs.writeFileSync(file, content);
  console.log(`Updated ${file}`);
});
