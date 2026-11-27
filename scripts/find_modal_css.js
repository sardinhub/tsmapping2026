const fs = require('fs');
const css = fs.readFileSync('css/style.css', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');

const findIn = (name, str) => {
  str.split('\n').forEach((l, i) => {
    if (l.includes('school-tracer-modal') || l.includes('tracer-modal') || l.includes('modal-overlay')) {
      console.log(`${name}:${i+1}: ${l.slice(0, 100)}`);
    }
  });
};
findIn('css', css);
findIn('html', html);
