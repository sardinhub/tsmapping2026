const https = require('https');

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
  const dRes = await fetchJson('/api/detail-sekolah?npsn=' + encodeURIComponent(match.npsn));
  if (!dRes || !dRes.data || !dRes.data.length) return null;
  const sorted = [...dRes.data].sort((a,b) => (b.semester || '').localeCompare(a.semester || ''));
  const d = sorted[0];
  if (!d || !d.nama_kepsek) return null;
  return {
    name: d.nama,
    npsn: d.npsn,
    principal: d.nama_kepsek,
    city: d.kabupaten,
    akreditasi: d.akreditasi,
    pd_tk_12: d.pd_tk_12,
    total_pd: d.pd
  };
}

async function testBatch() {
  const testList = [
    'SMAN 1 Surabaya', 'SMAN 2 Surabaya', 'SMAN 3 Surabaya',
    'SMAN 1 Denpasar', 'SMAN 2 Denpasar', 'SMAN 3 Denpasar',
    'SMAN 1 Medan', 'SMAN 2 Medan', 'SMAN 3 Medan',
    'SMAN 1 Balikpapan', 'SMAN 2 Balikpapan',
    'SMAN 1 Jayapura', 'SMAN 2 Jayapura',
    'SMAN 1 Kupang', 'SMAN 2 Kupang'
  ];

  console.log('Fetching test batch...');
  for (const q of testList) {
    const res = await searchAndDetail(q);
    if (res) {
      console.log(`[SUCCESS] ${res.name} (${res.city}) | NPSN: ${res.npsn} | Kepsek: ${res.principal} | Kls 12: ${res.pd_tk_12}`);
    } else {
      console.log(`[FAILED] ${q}`);
    }
  }
}

testBatch();
