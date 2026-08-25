const fs = require('fs');
const path = require('path');

const emojis = ['🚀', '👋', '💰', '📦', '👥', '📈', '🏆', '🔥', '💵', '📊', '📋', '🧑‍💻', '⚙️', '💳', '🛍️', '🧾'];

function processDir(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) {
      processDir(p);
    } else if (p.endsWith('.tsx')) {
      let content = fs.readFileSync(p, 'utf8');
      let originalContent = content;
      
      emojis.forEach(emoji => {
        // Use a regex to find the emoji. To avoid double wrapping, 
        // we make sure it's not already preceded by <span className="emoji">
        const regex = new RegExp(`(?<!<span className="emoji">)${emoji}`, 'g');
        content = content.replace(regex, `<span className="emoji">${emoji}</span>`);
      });

      if (content !== originalContent) {
        fs.writeFileSync(p, content);
        console.log(`Wrapped emojis in ${p}`);
      }
    }
  }
}

processDir(path.join(__dirname, 'src'));
console.log('Done wrapping emojis.');
