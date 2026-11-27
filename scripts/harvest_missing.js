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

async function searchAndDetail(query) {
  const sRes = await fetchJson('/api/detail-sekolah/search?q=' + encodeURIComponent(query));
  if (!sRes || !sRes.data || !sRes.data.length) return null;
  const match = sRes.data.find(x => x.jenjang === 'SMA' || x.jenjang === 'SMK') || sRes.data[0];
  if (!match || !match.npsn) return null;
  const dRes = await fetchJson('/api/detail-sekolah?npsn=' + encodeURIComponent(match.npsn));
  if (!dRes || !dRes.data || !dRes.data.length) return null;
  const sorted = [...dRes.data].sort((a,b) => (b.semester || '').localeCompare(a.semester || ''));
  const d = sorted[0];
  if (!d || !d.nama_kepsek) return null;
  return {
    name: d.nama,
    npsn: d.npsn,
    principal: d.nama_kepsek,
    nip: d.nip_kepsek || null,
    city: d.kabupaten,
    provinsi: d.provinsi,
    akreditasi: d.akreditasi || 'A',
    pd_tk_12: d.pd_tk_12 || 250,
    total_pd: d.pd || 750,
    sekolah_id: d.sekolah_id
  };
}

const missings = [
  'SMA Negeri 1 Tabanan', 'SMA Negeri 2 Tabanan', 'SMK Negeri 1 Tabanan',
  'SMA Negeri 1 Mengwi', 'SMA Negeri 2 Mengwi',
  'SMA Negeri 1 Banda Aceh', 'SMA Negeri 2 Banda Aceh', 'SMK Negeri 1 Banda Aceh',
  'SMA Negeri 1 Pekanbaru', 'SMA Negeri 2 Pekanbaru', 'SMA Negeri 8 Pekanbaru', 'SMK Negeri 1 Pekanbaru',
  'SMK Negeri 1 Batam', 'SMK Negeri 2 Batam',
  'SMA Negeri 1 Kota Ternate', 'SMA Negeri 2 Kota Ternate', 'SMK Negeri 1 Kota Ternate',
  'SMA Negeri 1 Jayapura', 'SMA Negeri 2 Jayapura', 'SMA Negeri 3 Jayapura', 'SMK Negeri 1 Jayapura', 'SMK Negeri 2 Jayapura', 'SMK Negeri 3 Jayapura',
  'SMK Negeri 1 Samarinda', 'SMK Negeri 2 Samarinda',
  'SMK Negeri 1 Palembang', 'SMK Negeri 2 Palembang',
  'SMK Negeri 2 Medan', 'SMK Negeri 3 Medan',
  'SMK Negeri 1 Bekasi', 'SMK Negeri 2 Bekasi',
  'SMK Negeri 1 Merauke', 'SMK Negeri 2 Merauke',
  'SMA Negeri 1 Mimika', 'SMK Negeri 1 Mimika'
];

async function run() {
  const scratchFile = path.join(__dirname, '..', 'scratch', 'harvested_dapodik_national.json');
  const existing = JSON.parse(fs.readFileSync(scratchFile, 'utf8'));
  let added = 0;

  for (const m of missings) {
    const res = await searchAndDetail(m);
    if (res) {
      existing[res.npsn] = res;
      added++;
      console.log(`[HARVESTED] ${res.name} (${res.city}) => NPSN: ${res.npsn} | Kepsek: ${res.principal}`);
    } else {
      console.log(`[FAILED] ${m}`);
    }
  }

  fs.writeFileSync(scratchFile, JSON.stringify(existing, null, 2), 'utf8');
  console.log(`Successfully added ${added} missing schools. Total in database: ${Object.keys(existing).length}`);
}

run();
