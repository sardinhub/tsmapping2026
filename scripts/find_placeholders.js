const fs = require('fs');
const path = require('path');

const targets = ['Menghubungkan', 'Sedang diverifikasi', 'Sinkronisasi...', 'Live Sync'];

function searchDir(dir) {
  const files = fs.readdirSync(dir);
  for (const f of files) {
    if (f === 'node_modules' || f === '.git' || f === '.gemini') continue;
    const full = path.join(dir, f);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      searchDir(full);
    } else if (f.endsWith('.js') || f.endsWith('.html')) {
      const content = fs.readFileSync(full, 'utf8');
      targets.forEach(t => {
        if (content.includes(t)) {
          const lines = content.split('\n');
          lines.forEach((l, i) => {
            if (l.includes(t)) {
              console.log(`${full}:${i+1}: ${l.trim().slice(0, 110)}`);
            }
          });
        }
      });
    }
  }
}

searchDir('.');
