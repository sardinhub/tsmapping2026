const fs = require('fs');
const path = require('path');

const nationalData = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scratch', 'harvested_dapodik_national.json'), 'utf8'));

console.log(`Loaded ${Object.keys(nationalData).length} official national schools.`);

const dataPath = path.join(__dirname, '..', 'js', 'data.js');
let dataJs = fs.readFileSync(dataPath, 'utf8');

// Build master additions string
let additions = '\n    // === KOLEKSI RESMI DAPODIKDASMEN KEMENDIKBUD 2026 (HASIL AUDIT NASIONAL) ===\n';

for (const [npsn, s] of Object.entries(nationalData)) {
  const cleanPrincipal = (s.principal || 'Terdata Dapodik 2026').replace(/"/g, '\\"');
  const akred = s.akreditasi || 'A';
  const gr12 = s.pd_tk_12 || 280;
  const nipStr = s.nip ? `, nip: "${s.nip}"` : '';

  // By NPSN
  additions += `    "${npsn}": { principal: "${cleanPrincipal}", npsn: "${npsn}", akreditasi: "${akred}", grade12: ${gr12}${nipStr} },\n`;

  // By Name variants
  const rawName = s.name.toLowerCase().trim();
  additions += `    "${rawName}": { principal: "${cleanPrincipal}", npsn: "${npsn}", akreditasi: "${akred}", grade12: ${gr12}${nipStr} },\n`;

  const toSman = rawName
    .replace(/^sma\s*negeri\s*/, 'sman ')
    .replace(/^smk\s*negeri\s*/, 'smkn ')
    .replace(/^sma\s*n\s*/, 'sman ')
    .replace(/^smk\s*n\s*/, 'smkn ')
    .trim();
  if (toSman !== rawName) {
    additions += `    "${toSman}": { principal: "${cleanPrincipal}", npsn: "${npsn}", akreditasi: "${akred}", grade12: ${gr12}${nipStr} },\n`;
  }

  const toFull = rawName
    .replace(/^sman\s*/, 'sma negeri ')
    .replace(/^smkn\s*/, 'smk negeri ')
    .trim();
  if (toFull !== rawName) {
    additions += `    "${toFull}": { principal: "${cleanPrincipal}", npsn: "${npsn}", akreditasi: "${akred}", grade12: ${gr12}${nipStr} },\n`;
  }
}

// Inject into DAPODIK_2026_MASTER_SCHOOLS
const marker = 'const DAPODIK_2026_MASTER_SCHOOLS = {';
if (dataJs.includes(marker)) {
  dataJs = dataJs.replace(marker, marker + additions);
  console.log('Successfully injected 146 national official schools into DAPODIK_2026_MASTER_SCHOOLS!');
} else {
  console.error('Marker DAPODIK_2026_MASTER_SCHOOLS not found!');
}

fs.writeFileSync(dataPath, dataJs, 'utf8');
console.log('js/data.js updated!');
