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

async function searchAndDetail(query, expectedCity) {
  const sRes = await fetchJson('/api/detail-sekolah/search?q=' + encodeURIComponent(query));
  if (!sRes || !sRes.data || !sRes.data.length) return null;
  
  // Filter for matching city if provided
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

const targets = [
  // JAWA
  { q: 'SMAN 1 Surabaya', city: 'Surabaya' },
  { q: 'SMAN 2 Surabaya', city: 'Surabaya' },
  { q: 'SMAN 3 Surabaya', city: 'Surabaya' },
  { q: 'SMAN 5 Surabaya', city: 'Surabaya' },
  { q: 'SMAN 6 Surabaya', city: 'Surabaya' },
  { q: 'SMAN 15 Surabaya', city: 'Surabaya' },
  { q: 'SMKN 1 Surabaya', city: 'Surabaya' },
  { q: 'SMKN 2 Surabaya', city: 'Surabaya' },
  { q: 'SMKN 5 Surabaya', city: 'Surabaya' },
  { q: 'SMAN 1 Bandung', city: 'Bandung' },
  { q: 'SMAN 2 Bandung', city: 'Bandung' },
  { q: 'SMAN 3 Bandung', city: 'Bandung' },
  { q: 'SMAN 4 Bandung', city: 'Bandung' },
  { q: 'SMAN 5 Bandung', city: 'Bandung' },
  { q: 'SMAN 8 Bandung', city: 'Bandung' },
  { q: 'SMKN 1 Bandung', city: 'Bandung' },
  { q: 'SMKN 2 Bandung', city: 'Bandung' },
  { q: 'SMKN 3 Bandung', city: 'Bandung' },
  { q: 'SMKN 4 Bandung', city: 'Bandung' },
  { q: 'SMA Negeri 1 Semarang', city: 'Semarang' },
  { q: 'SMA Negeri 2 Semarang', city: 'Semarang' },
  { q: 'SMA Negeri 3 Semarang', city: 'Semarang' },
  { q: 'SMA Negeri 5 Semarang', city: 'Semarang' },
  { q: 'SMK Negeri 1 Semarang', city: 'Semarang' },
  { q: 'SMK Negeri 2 Semarang', city: 'Semarang' },
  { q: 'SMAN 1 Yogyakarta', city: 'Yogyakarta' },
  { q: 'SMAN 2 Yogyakarta', city: 'Yogyakarta' },
  { q: 'SMAN 3 Yogyakarta', city: 'Yogyakarta' },
  { q: 'SMAN 8 Yogyakarta', city: 'Yogyakarta' },
  { q: 'SMKN 1 Yogyakarta', city: 'Yogyakarta' },
  { q: 'SMKN 2 Yogyakarta', city: 'Yogyakarta' },
  { q: 'SMKN 3 Yogyakarta', city: 'Yogyakarta' },
  { q: 'SMA Negeri 1 Surakarta', city: 'Surakarta' },
  { q: 'SMA Negeri 3 Surakarta', city: 'Surakarta' },
  { q: 'SMA Negeri 4 Surakarta', city: 'Surakarta' },
  { q: 'SMK Negeri 1 Surakarta', city: 'Surakarta' },
  { q: 'SMK Negeri 2 Surakarta', city: 'Surakarta' },
  { q: 'SMAN 1 Malang', city: 'Malang' },
  { q: 'SMAN 3 Malang', city: 'Malang' },
  { q: 'SMKN 1 Malang', city: 'Malang' },
  { q: 'SMKN 4 Malang', city: 'Malang' },
  { q: 'SMAN 1 Sidoarjo', city: 'Sidoarjo' },
  { q: 'SMAN 2 Sidoarjo', city: 'Sidoarjo' },
  { q: 'SMKN 1 Sidoarjo', city: 'Sidoarjo' },
  { q: 'SMAN 1 Bogor', city: 'Bogor' },
  { q: 'SMAN 3 Bogor', city: 'Bogor' },
  { q: 'SMKN 1 Bogor', city: 'Bogor' },
  { q: 'SMAN 1 Depok', city: 'Depok' },
  { q: 'SMKN 1 Depok', city: 'Depok' },
  { q: 'SMAN 1 Bekasi', city: 'Bekasi' },
  { q: 'SMKN 1 Bekasi', city: 'Bekasi' },
  { q: 'SMAN 1 Tangerang', city: 'Tangerang' },
  { q: 'SMKN 1 Tangerang', city: 'Tangerang' },

  // BALI & NUSRA
  { q: 'SMA Negeri 1 Denpasar', city: 'Denpasar' },
  { q: 'SMA Negeri 2 Denpasar', city: 'Denpasar' },
  { q: 'SMA Negeri 3 Denpasar', city: 'Denpasar' },
  { q: 'SMA Negeri 4 Denpasar', city: 'Denpasar' },
  { q: 'SMA Negeri 5 Denpasar', city: 'Denpasar' },
  { q: 'SMA Negeri 7 Denpasar', city: 'Denpasar' },
  { q: 'SMKN 1 Denpasar', city: 'Denpasar' },
  { q: 'SMKN 2 Denpasar', city: 'Denpasar' },
  { q: 'SMKN 3 Denpasar', city: 'Denpasar' },
  { q: 'SMKN 4 Denpasar', city: 'Denpasar' },
  { q: 'SMKN 5 Denpasar', city: 'Denpasar' },
  { q: 'SMAN 1 Kuta', city: 'Badung' },
  { q: 'SMAN 1 Mengwi', city: 'Badung' },
  { q: 'SMKN 1 Kuta Selatan', city: 'Badung' },
  { q: 'SMAN 1 Tabanan', city: 'Tabanan' },
  { q: 'SMAN 2 Tabanan', city: 'Tabanan' },
  { q: 'SMKN 1 Tabanan', city: 'Tabanan' },
  { q: 'SMAN 1 Kupang', city: 'Kupang' },
  { q: 'SMAN 2 Kupang', city: 'Kupang' },
  { q: 'SMAN 3 Kupang', city: 'Kupang' },
  { q: 'SMAN 5 Kupang', city: 'Kupang' },
  { q: 'SMKN 1 Kupang', city: 'Kupang' },
  { q: 'SMKN 2 Kupang', city: 'Kupang' },
  { q: 'SMKN 3 Kupang', city: 'Kupang' },

  // SUMATERA
  { q: 'SMAN 1 Medan', city: 'Medan' },
  { q: 'SMAN 2 Medan', city: 'Medan' },
  { q: 'SMAN 3 Medan', city: 'Medan' },
  { q: 'SMAN 4 Medan', city: 'Medan' },
  { q: 'SMAN 5 Medan', city: 'Medan' },
  { q: 'SMKN 1 Medan', city: 'Medan' },
  { q: 'SMKN 2 Medan', city: 'Medan' },
  { q: 'SMKN 3 Medan', city: 'Medan' },
  { q: 'SMAN 1 Padang', city: 'Padang' },
  { q: 'SMAN 2 Padang', city: 'Padang' },
  { q: 'SMAN 3 Padang', city: 'Padang' },
  { q: 'SMAN 10 Padang', city: 'Padang' },
  { q: 'SMKN 1 Padang', city: 'Padang' },
  { q: 'SMKN 2 Padang', city: 'Padang' },
  { q: 'SMA Negeri 01 Palembang', city: 'Palembang' },
  { q: 'SMA Negeri 03 Palembang', city: 'Palembang' },
  { q: 'SMA Negeri 05 Palembang', city: 'Palembang' },
  { q: 'SMKN 1 Palembang', city: 'Palembang' },
  { q: 'SMKN 2 Palembang', city: 'Palembang' },
  { q: 'SMAN 1 Pekanbaru', city: 'Pekanbaru' },
  { q: 'SMAN 2 Pekanbaru', city: 'Pekanbaru' },
  { q: 'SMAN 8 Pekanbaru', city: 'Pekanbaru' },
  { q: 'SMKN 1 Pekanbaru', city: 'Pekanbaru' },
  { q: 'SMKN 2 Pekanbaru', city: 'Pekanbaru' },
  { q: 'SMAN 1 Batam', city: 'Batam' },
  { q: 'SMAN 3 Batam', city: 'Batam' },
  { q: 'SMAN 4 Batam', city: 'Batam' },
  { q: 'SMKN 1 Batam', city: 'Batam' },
  { q: 'SMAN 1 Banda Aceh', city: 'Banda Aceh' },
  { q: 'SMAN 2 Banda Aceh', city: 'Banda Aceh' },
  { q: 'SMKN 1 Banda Aceh', city: 'Banda Aceh' },
  { q: 'SMAN 1 Bandar Lampung', city: 'Bandar Lampung' },
  { q: 'SMAN 2 Bandar Lampung', city: 'Bandar Lampung' },
  { q: 'SMKN 1 Bandar Lampung', city: 'Bandar Lampung' },

  // KALIMANTAN
  { q: 'SMAN 1 Balikpapan', city: 'Balikpapan' },
  { q: 'SMAN 2 Balikpapan', city: 'Balikpapan' },
  { q: 'SMAN 3 Balikpapan', city: 'Balikpapan' },
  { q: 'SMKN 1 Balikpapan', city: 'Balikpapan' },
  { q: 'SMKN 2 Balikpapan', city: 'Balikpapan' },
  { q: 'SMKN 3 Balikpapan', city: 'Balikpapan' },
  { q: 'SMA Negeri 1 Samarinda', city: 'Samarinda' },
  { q: 'SMA Negeri 2 Samarinda', city: 'Samarinda' },
  { q: 'SMA Negeri 3 Samarinda', city: 'Samarinda' },
  { q: 'SMKN 1 Samarinda', city: 'Samarinda' },
  { q: 'SMKN 2 Samarinda', city: 'Samarinda' },
  { q: 'SMAN 1 Banjarmasin', city: 'Banjarmasin' },
  { q: 'SMAN 2 Banjarmasin', city: 'Banjarmasin' },
  { q: 'SMAN 7 Banjarmasin', city: 'Banjarmasin' },
  { q: 'SMKN 1 Banjarmasin', city: 'Banjarmasin' },
  { q: 'SMKN 2 Banjarmasin', city: 'Banjarmasin' },
  { q: 'SMAN 1 Pontianak', city: 'Pontianak' },
  { q: 'SMAN 3 Pontianak', city: 'Pontianak' },
  { q: 'SMKN 1 Pontianak', city: 'Pontianak' },

  // SULAWESI
  { q: 'SMAN 1 Manado', city: 'Manado' },
  { q: 'SMAN 9 Manado', city: 'Manado' },
  { q: 'SMKN 1 Manado', city: 'Manado' },
  { q: 'SMKN 2 Manado', city: 'Manado' },
  { q: 'SMAN 1 Palu', city: 'Palu' },
  { q: 'SMAN 2 Palu', city: 'Palu' },
  { q: 'SMKN 1 Palu', city: 'Palu' },
  { q: 'SMAN 1 Kendari', city: 'Kendari' },
  { q: 'SMAN 4 Kendari', city: 'Kendari' },
  { q: 'SMKN 1 Kendari', city: 'Kendari' },
  { q: 'SMAN 1 Gorontalo', city: 'Gorontalo' },
  { q: 'SMAN 3 Gorontalo', city: 'Gorontalo' },

  // MALUKU
  { q: 'SMAN 1 Ternate', city: 'Ternate' },
  { q: 'SMAN 2 Ternate', city: 'Ternate' },
  { q: 'SMKN 1 Ternate', city: 'Ternate' },

  // PAPUA
  { q: 'SMAN 1 Jayapura', city: 'Jayapura' },
  { q: 'SMAN 2 Jayapura', city: 'Jayapura' },
  { q: 'SMAN 3 Jayapura', city: 'Jayapura' },
  { q: 'SMKN 1 Jayapura', city: 'Jayapura' },
  { q: 'SMKN 2 Jayapura', city: 'Jayapura' },
  { q: 'SMAN 1 Sorong', city: 'Sorong' },
  { q: 'SMAN 2 Sorong', city: 'Sorong' },
  { q: 'SMKN 1 Sorong', city: 'Sorong' },
  { q: 'SMA NEGERI 1 MERAUKE', city: 'Merauke' },
  { q: 'SMKN 1 Merauke', city: 'Merauke' }
];

async function harvestAll() {
  console.log(`Starting national harvest of ${targets.length} schools from Dapodikdasmen...`);
  const results = {};
  let count = 0;

  for (const t of targets) {
    try {
      const res = await searchAndDetail(t.q, t.city);
      if (res) {
        results[res.npsn] = res;
        count++;
        console.log(`[${count}/${targets.length}] ${res.name} (${res.city}) | NPSN: ${res.npsn} | Kepsek: ${res.principal}`);
      } else {
        console.log(`[FAILED] ${t.q} in ${t.city}`);
      }
    } catch (e) {
      console.error(`[ERROR] ${t.q}:`, e.message);
    }
  }

  const scratchDir = path.join(__dirname, '..', 'scratch');
  if (!fs.existsSync(scratchDir)) fs.mkdirSync(scratchDir, { recursive: true });
  fs.writeFileSync(path.join(scratchDir, 'harvested_dapodik_national.json'), JSON.stringify(results, null, 2), 'utf8');
  console.log(`Finished harvesting! Successfully harvested ${count} official schools.`);
}

harvestAll();
