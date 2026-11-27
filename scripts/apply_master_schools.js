const fs = require('fs');
const path = require('path');

const dataFile = path.join(__dirname, '..', 'js', 'data.js');
let content = fs.readFileSync(dataFile, 'utf8');

// Load harvested schools
const harvested = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scratch', 'harvested_schools.json'), 'utf8'));

// Format harvested schools into JS code
let extraJs = '    // Real Schools Auto-Harvested from dapo.kemendikdasmen.go.id\n';
const seen = new Set();
for (const [key, item] of Object.entries(harvested)) {
  if (!item.principal || !item.npsn) continue;
  const k = key.trim().toLowerCase();
  if (seen.has(k)) continue;
  seen.add(k);
  const cleanP = item.principal.replace(/"/g, '\\"');
  extraJs += `    "${k}": { principal: "${cleanP}", npsn: "${item.npsn}", akreditasi: "${item.akreditasi || 'A'}", grade12: ${item.grade12 || 350} },\n`;
}

// Replace in DAPODIK_2026_MASTER_SCHOOLS
const marker = 'const DAPODIK_2026_MASTER_SCHOOLS = {';
const startIdx = content.indexOf(marker);
if (startIdx !== -1) {
  content = content.replace(marker, marker + '\n' + extraJs);
  console.log('Successfully added harvested schools to DAPODIK_2026_MASTER_SCHOOLS!');
} else {
  console.error('Could not find marker for DAPODIK_2026_MASTER_SCHOOLS');
}

fs.writeFileSync(dataFile, content, 'utf8');
console.log('Updated js/data.js!');
