const https = require('https');
const fs = require('fs');
const path = require('path');

const token = '6d04941d7990b3b5270fe4a2d48dbe2a2eea962ebc7dce8d5b18d9a5017fec43d1c1be738f7479a6e14f8a64d81751fe906c95c416565db6747715be9aaf218846357cc5524d9bfae710652f165b248cc968a62f49d6ac738bf7ea3ac3c74cc9e4dfa7d14bc9bdea26b5f217971af447b4c1346a5611bce1a06a76a099e59b3f';

function fetchJson(reqPath) {
  return new Promise((resolve) => {
    https.get({
      hostname: 'dapo.kemendikdasmen.go.id',
      path: reqPath,
      headers: { 'Authorization': 'Bearer ' + token, 'User-Agent': 'Mozilla/5.0' }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch(e) { resolve(null); }
      });
    }).on('error', () => resolve(null));
  });
}

async function getSchool(q) {
  const sRes = await fetchJson('/api/detail-sekolah/search?q=' + encodeURIComponent(q));
  if (!sRes || !sRes.data || !sRes.data.length) return null;
  const match = sRes.data.find(x => x.jenjang === 'SMA' || x.jenjang === 'SMK') || sRes.data[0];
  const dRes = await fetchJson('/api/detail-sekolah?npsn=' + encodeURIComponent(match.npsn));
  if (!dRes || !dRes.data || !dRes.data.length) return null;
  const sorted = [...dRes.data].sort((a,b) => (b.semester || '').localeCompare(a.semester || ''));
  const d = sorted[0];
  if (!d || !d.nama_kepsek) return null;
  return { name: d.nama, npsn: d.npsn, principal: d.nama_kepsek, akreditasi: d.akreditasi, pd_tk_12: d.pd_tk_12 };
}

(async () => {
  const targets = [
    'SMAN 1 Surabaya', 'SMAN 2 Surabaya', 'SMAN 5 Surabaya', 'SMKN 1 Surabaya',
    'SMAN 1 Malang', 'SMAN 3 Malang', 'SMKN 1 Malang',
    'SMAN 1 Sidoarjo', 'SMAN 2 Sidoarjo',
    'SMAN 1 Padang', 'SMKN 1 Padang',
    'SMAN 1 Pekanbaru', 'SMKN 1 Pekanbaru',
    'SMAN 1 Banjarmasin', 'SMKN 1 Banjarmasin',
    'SMAN 1 Pontianak', 'SMKN 1 Pontianak',
    'SMAN 1 Balikpapan', 'SMKN 1 Balikpapan',
    'SMA Negeri 1 Samarinda', 'SMKN 1 Samarinda',
    'SMAN 1 Ambon', 'SMKN 1 Ambon',
    'SMAN 1 Jayapura', 'SMKN 1 Jayapura'
  ];
  let additions = '';
  for (const t of targets) {
    try {
      const s = await getSchool(t);
      if (s) {
        console.log('✓', s.name, '|', s.npsn, '|', s.principal);
        const cleanP = s.principal.replace(/"/g, '\\"');
        const akred = s.akreditasi || 'A';
        const g12 = s.pd_tk_12 || 350;
        additions += `    "${t.toLowerCase()}": { principal: "${cleanP}", npsn: "${s.npsn}", akreditasi: "${akred}", grade12: ${g12} },\n`;
        additions += `    "${s.name.toLowerCase()}": { principal: "${cleanP}", npsn: "${s.npsn}", akreditasi: "${akred}", grade12: ${g12} },\n`;
        additions += `    "${s.npsn}": { principal: "${cleanP}", npsn: "${s.npsn}", akreditasi: "${akred}", grade12: ${g12} },\n`;
      }
    } catch (e) {
      console.warn('Error fetching', t, e.message);
    }
  }

  const dataPath = path.join(__dirname, '..', 'js', 'data.js');
  let code = fs.readFileSync(dataPath, 'utf8');
  const marker = 'const DAPODIK_2026_MASTER_SCHOOLS = {';
  code = code.replace(marker, marker + '\n' + additions);
  fs.writeFileSync(dataPath, code, 'utf8');
  console.log('Successfully injected remaining major cities into js/data.js!');
})();
