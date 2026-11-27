const fs = require('fs');
const appJs = fs.readFileSync('js/app.js', 'utf8');

const matches = [];
const lines = appJs.split('\n');
lines.forEach((l, i) => {
  if (l.includes('featuredSchools') || l.includes('openSchool') || l.includes('school-item') || l.includes('school-card')) {
    matches.push(`${i + 1}: ${l.trim().slice(0, 100)}`);
  }
});
console.log(matches.slice(0, 40).join('\n'));
