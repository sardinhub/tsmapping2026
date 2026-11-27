const fs = require('fs');
const path = require('path');

const db = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scratch', 'harvested_dapodik_national.json'), 'utf8'));

// Helper find in db by query
function findInDb(name) {
  const clean = name.toLowerCase().trim();
  for (const s of Object.values(db)) {
    if (s.name.toLowerCase().trim() === clean) return s;
    if (s.name.toLowerCase().replace(/^(sma|smk)\s*negeri\s*/, '$1n ').trim() === clean) return s;
    if (s.name.toLowerCase().replace(/^(sman|smkn)\s*/, 'sma negeri ').trim() === clean) return s;
  }
  return null;
}

console.log('--- Checking Featured Schools ---');
const testSchools = [
  'SMAN 1 Medan', 'SMKN 1 Batam', 'SMAN 1 Pekanbaru', 'SMKN 2 Palembang', 'SMAN 1 Padang',
  'SMAN 5 Surabaya', 'SMKN 1 Tangerang', 'SMAN 3 Bandung', 'SMKN 5 Surabaya', 'SMAN 1 Surakarta',
  'SMAN 1 Balikpapan', 'SMKN 1 Balikpapan', 'SMAN 1 Samarinda', 'SMKN 2 Banjarmasin',
  'SMAN 1 Makassar', 'SMKN 2 Makassar', 'SMAN 1 Maros', 'SMAN 1 Manado', 'SMAN 1 Parepare',
  'SMAN 1 Denpasar', 'SMAN 1 Tabanan', 'SMAN 1 Mataram', 'SMAN 7 Mataram',
  'SMAN 1 Ambon', 'SMKN 2 Ambon', 'SMAS Xaverius Ambon', 'SMAN 1 Ternate',
  'SMAN 1 Jayapura', 'SMKN 1 Jayapura', 'SMAN 1 Sorong'
];

testSchools.forEach(sch => {
  const f = findInDb(sch);
  if (f) {
    console.log(`[MATCH] ${sch} -> ${f.name} | NPSN: ${f.npsn} | Kepsek: ${f.principal} | Kls12: ${f.pd_tk_12}`);
  } else {
    console.log(`[MISSING] ${sch}`);
  }
});
