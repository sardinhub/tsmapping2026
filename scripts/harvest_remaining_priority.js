const https = require('https');
const fs = require('fs');
const path = require('path');

const token = '6d04941d7990b3b5270fe4a2d48dbe2a2eea962ebc7dce8d5b18d9a5017fec43d1c1be738f7479a6e14f8a64d81751fe906c95c416565db6747715be9aaf218846357cc5524d9bfae710652f165b248cc968a62f49d6ac738bf7ea3ac3c74cc9e4dfa7d14bc9bdea26b5f217971af447b4c1346a5611bce1a06a76a099e59b3f';

function fetchJson(reqPath) {
  return new Promise((resolve) => {
    https.get({
      hostname: 'dapo.kemendikdasmen.go.id',
      path: reqPath,
      headers: {
        'Authorization': 'Bearer ' + token,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch(e) { resolve(null); }
      });
    }).on('error', () => resolve(null));
  });
}

async function searchAndDetail(query, expectedCity) {
  const sRes = await fetchJson('/api/detail-sekolah/search?q=' + encodeURIComponent(query));
  if (!sRes || !sRes.data || !sRes.data.length) return null;

  let match = null;
  if (expectedCity) {
    match = sRes.data.find(x =>
      (x.jenjang === 'SMA' || x.jenjang === 'SMK') &&
      (x.kabupaten || '').toLowerCase().includes(expectedCity.toLowerCase())
    );
  }
  if (!match) {
    match = sRes.data.find(x => x.jenjang === 'SMA' || x.jenjang === 'SMK') || sRes.data[0];
  }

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

const queries = [
  // Mataram SMKN
  { q: 'SMKN 1 MATARAM', city: 'Mataram' },
  { q: 'SMKN 2 MATARAM', city: 'Mataram' },
  { q: 'SMKN 3 MATARAM', city: 'Mataram' },
  { q: 'SMKN 4 MATARAM', city: 'Mataram' },
  { q: 'SMKN 5 MATARAM', city: 'Mataram' },
  { q: 'SMKN 6 MATARAM', city: 'Mataram' },
  { q: 'SMKN 7 MATARAM', city: 'Mataram' },
  { q: 'SMAS KESUMA MATARAM', city: 'Mataram' },

  // Makassar SMAN & SMKN
  { q: 'SMAN 1 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 2 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 3 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 4 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 5 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 6 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 7 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 8 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 9 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 10 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 11 MAKASSAR', city: 'Makassar' },
  { q: 'SMAN 12 MAKASSAR', city: 'Makassar' },
  { q: 'SMKN 1 MAKASSAR', city: 'Makassar' },
  { q: 'SMKN 2 MAKASSAR', city: 'Makassar' },
  { q: 'SMKN 3 MAKASSAR', city: 'Makassar' },
  { q: 'SMKN 4 MAKASSAR', city: 'Makassar' },
  { q: 'SMKN 5 MAKASSAR', city: 'Makassar' },
  { q: 'SMKN 6 MAKASSAR', city: 'Makassar' },
  { q: 'SMKN 7 MAKASSAR', city: 'Makassar' },
  { q: 'SMKN 8 MAKASSAR', city: 'Makassar' },

  // Denpasar SMAN & SMKN
  { q: 'SMAN 1 DENPASAR', city: 'Denpasar' },
  { q: 'SMAN 2 DENPASAR', city: 'Denpasar' },
  { q: 'SMAN 3 DENPASAR', city: 'Denpasar' },
  { q: 'SMAN 4 DENPASAR', city: 'Denpasar' },
  { q: 'SMAN 5 DENPASAR', city: 'Denpasar' },
  { q: 'SMAN 6 DENPASAR', city: 'Denpasar' },
  { q: 'SMAN 7 DENPASAR', city: 'Denpasar' },
  { q: 'SMAN 8 DENPASAR', city: 'Denpasar' },
  { q: 'SMKN 1 DENPASAR', city: 'Denpasar' },
  { q: 'SMKN 2 DENPASAR', city: 'Denpasar' },
  { q: 'SMKN 3 DENPASAR', city: 'Denpasar' },
  { q: 'SMKN 4 DENPASAR', city: 'Denpasar' },
  { q: 'SMKN 5 DENPASAR', city: 'Denpasar' },

  // Balikpapan
  { q: 'SMAN 1 BALIKPAPAN', city: 'Balikpapan' },
  { q: 'SMAN 2 BALIKPAPAN', city: 'Balikpapan' },
  { q: 'SMAN 3 BALIKPAPAN', city: 'Balikpapan' },
  { q: 'SMAN 4 BALIKPAPAN', city: 'Balikpapan' },
  { q: 'SMAN 5 BALIKPAPAN', city: 'Balikpapan' },
  { q: 'SMKN 1 BALIKPAPAN', city: 'Balikpapan' },
  { q: 'SMKN 2 BALIKPAPAN', city: 'Balikpapan' },
  { q: 'SMKN 3 BALIKPAPAN', city: 'Balikpapan' },

  // Samarinda
  { q: 'SMAN 1 SAMARINDA', city: 'Samarinda' },
  { q: 'SMAN 2 SAMARINDA', city: 'Samarinda' },
  { q: 'SMAN 3 SAMARINDA', city: 'Samarinda' },
  { q: 'SMAN 4 SAMARINDA', city: 'Samarinda' },
  { q: 'SMAN 5 SAMARINDA', city: 'Samarinda' },
  { q: 'SMKN 1 SAMARINDA', city: 'Samarinda' },
  { q: 'SMKN 2 SAMARINDA', city: 'Samarinda' },

  // Banjarmasin
  { q: 'SMAN 1 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMAN 2 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMAN 3 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMAN 4 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMAN 7 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMKN 1 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMKN 2 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMKN 3 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMKN 4 BANJARMASIN', city: 'Banjarmasin' },
  { q: 'SMKN 5 BANJARMASIN', city: 'Banjarmasin' },

  // Pontianak
  { q: 'SMAN 1 PONTIANAK', city: 'Pontianak' },
  { q: 'SMAN 2 PONTIANAK', city: 'Pontianak' },
  { q: 'SMAN 3 PONTIANAK', city: 'Pontianak' },
  { q: 'SMAN 4 PONTIANAK', city: 'Pontianak' },
  { q: 'SMKN 1 PONTIANAK', city: 'Pontianak' },
  { q: 'SMKN 2 PONTIANAK', city: 'Pontianak' },
  { q: 'SMKN 3 PONTIANAK', city: 'Pontianak' },

  // Jayapura & Sorong
  { q: 'SMAN 1 JAYAPURA', city: 'Jayapura' },
  { q: 'SMAN 2 JAYAPURA', city: 'Jayapura' },
  { q: 'SMAN 3 JAYAPURA', city: 'Jayapura' },
  { q: 'SMKN 1 JAYAPURA', city: 'Jayapura' },
  { q: 'SMKN 2 JAYAPURA', city: 'Jayapura' },
  { q: 'SMKN 3 JAYAPURA', city: 'Jayapura' },
  { q: 'SMAN 1 SORONG', city: 'Sorong' },
  { q: 'SMAN 2 SORONG', city: 'Sorong' },
  { q: 'SMAN 3 SORONG', city: 'Sorong' },
  { q: 'SMKN 1 SORONG', city: 'Sorong' },

  // Ternate
  { q: 'SMAN 1 KOTA TERNATE', city: 'Ternate' },
  { q: 'SMAN 2 KOTA TERNATE', city: 'Ternate' },
  { q: 'SMAN 3 KOTA TERNATE', city: 'Ternate' },
  { q: 'SMAN 4 KOTA TERNATE', city: 'Ternate' },
  { q: 'SMKN 1 KOTA TERNATE', city: 'Ternate' },
  { q: 'SMKN 2 KOTA TERNATE', city: 'Ternate' },

  // Kupang
  { q: 'SMAN 1 KUPANG', city: 'Kupang' },
  { q: 'SMAN 2 KUPANG', city: 'Kupang' },
  { q: 'SMAN 3 KUPANG', city: 'Kupang' },
  { q: 'SMKN 1 KUPANG', city: 'Kupang' },
  { q: 'SMKN 2 KUPANG', city: 'Kupang' },
  { q: 'SMKN 3 KUPANG', city: 'Kupang' }
];

async function run() {
  const existingPath = path.join(__dirname, '..', 'scratch', 'harvested_dapodik_national.json');
  let db = JSON.parse(fs.readFileSync(existingPath, 'utf8'));

  console.log(`Starting with ${Object.keys(db).length} schools.`);
  let added = 0;

  for (const item of queries) {
    const r = await searchAndDetail(item.q, item.city);
    if (r && r.npsn) {
      if (!db[r.npsn]) {
        added++;
        console.log(`[+] [${added}] ${r.name} (${r.npsn}) | Kepsek: ${r.principal} | ${r.city}`);
      }
      db[r.npsn] = r;
    }
    await new Promise(res => setTimeout(res, 150));
  }

  fs.writeFileSync(existingPath, JSON.stringify(db, null, 2), 'utf8');
  console.log(`Finished! Total in DB: ${Object.keys(db).length} (Added/Updated: ${added})`);
}

run();
