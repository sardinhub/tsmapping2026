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
    total_pd: d.pd,
    sekolah_id: d.sekolah_id
  };
}

const list = [
  // Makassar & Sulsel
  'SMAN 1 Makassar', 'SMAN 2 Makassar', 'SMAN 3 Makassar', 'SMAN 5 Makassar', 'SMKN 1 Makassar', 'SMKN 2 Makassar', 'SMKN 3 Makassar',
  'SMAN 1 Parepare', 'SMAN 2 Parepare', 'SMAN 3 Parepare', 'SMAN 4 Parepare', 'SMAN 5 Parepare', 'SMKN 1 Parepare', 'SMKN 2 Parepare', 'SMKN 3 Parepare',
  'SMAN 1 Palopo', 'SMAN 3 Palopo', 'SMKN 1 Palopo', 'SMKN 2 Palopo',
  'SMAN 1 Maros', 'SMAN 2 Maros', 'SMKN 1 Maros',
  'SMAN 1 Gowa', 'SMAN 2 Gowa', 'SMKN 1 Gowa',
  'SMAN 1 Bone', 'SMAN 2 Bone', 'SMKN 1 Bone',
  // Sulut, Sulteng, Sultra, Gorontalo, Sulbar
  'SMAN 1 Manado', 'SMAN 9 Manado', 'SMKN 1 Manado', 'SMKN 2 Manado',
  'SMAN 1 Bitung', 'SMAN 2 Bitung', 'SMKN 1 Bitung',
  'SMAN 1 Palu', 'SMAN 2 Palu', 'SMAN 3 Palu', 'SMKN 1 Palu', 'SMKN 2 Palu',
  'SMAN 1 Kendari', 'SMAN 4 Kendari', 'SMKN 1 Kendari', 'SMKN 2 Kendari',
  'SMAN 1 Baubau', 'SMAN 2 Baubau', 'SMKN 1 Baubau',
  'SMAN 1 Gorontalo', 'SMAN 3 Gorontalo',
  'UPTD SMAN 1 Mamuju',
  // Surabaya & Jatim
  'SMAN 1 Surabaya', 'SMAN 2 Surabaya', 'SMAN 5 Surabaya', 'SMKN 1 Surabaya', 'SMKN 2 Surabaya', 'SMKN 5 Surabaya',
  'SMAN 1 Malang', 'SMAN 3 Malang', 'SMKN 1 Malang', 'SMKN 4 Malang',
  'SMAN 1 Sidoarjo', 'SMAN 2 Sidoarjo', 'SMKN 1 Sidoarjo',
  'SMAN 1 Gresik', 'SMKN 1 Gresik',
  // Bandung & Jabar & Banten
  'SMAN 1 Bandung', 'SMAN 3 Bandung', 'SMAN 5 Bandung', 'SMKN 1 Bandung', 'SMKN 3 Bandung',
  'SMAN 1 Bogor', 'SMAN 3 Bogor', 'SMKN 1 Bogor',
  'SMAN 1 Bekasi', 'SMKN 1 Bekasi',
  'SMAN 1 Depok', 'SMKN 1 Depok',
  'SMAN 1 Tangerang', 'SMKN 1 Tangerang',
  // Jateng & DIY
  'SMA Negeri 1 Semarang', 'SMA Negeri 3 Semarang', 'SMK Negeri 1 Semarang',
  'SMA Negeri 1 Surakarta', 'SMA Negeri 3 Surakarta', 'SMK Negeri 2 Surakarta',
  'SMAN 1 Yogyakarta', 'SMAN 3 Yogyakarta', 'SMKN 2 Yogyakarta',
  // Bali & Nusra
  'SMA Negeri 1 Denpasar', 'SMA Negeri 3 Denpasar', 'SMKN 1 Denpasar', 'SMKN 2 Denpasar',
  'SMAN 1 Tabanan', 'SMKN 1 Tabanan',
  'SMA Negeri 1 Mataram', 'SMAN 2 Mataram', 'SMKN 1 Mataram',
  'SMAN 1 Kupang', 'SMKN 1 Kupang',
  // Sumatera
  'SMAN 1 Medan', 'SMAN 2 Medan', 'SMAN 3 Medan', 'SMKN 1 Medan',
  'SMA Negeri 01 Palembang', 'SMKN 2 Palembang',
  'SMAN 1 Padang', 'SMKN 1 Padang',
  'SMAN 1 Pekanbaru', 'SMKN 1 Pekanbaru',
  'SMAN 1 Batam', 'SMKN 1 Batam',
  'SMAN 1 Banda Aceh', 'SMKN 1 Banda Aceh',
  'SMAN 1 Bandar Lampung', 'SMKN 1 Bandar Lampung',
  // Kalimantan
  'SMAN 1 Balikpapan', 'SMAN 2 Balikpapan', 'SMKN 1 Balikpapan',
  'SMA Negeri 1 Samarinda', 'SMKN 1 Samarinda',
  'SMAN 1 Banjarmasin', 'SMKN 1 Banjarmasin',
  'SMAN 1 Pontianak', 'SMKN 1 Pontianak',
  // Maluku & Papua
  'SMAN 1 Ambon', 'SMAN 2 Ambon', 'SMKN 1 Ambon',
  'SMAN 1 Jayapura', 'SMAN 2 Jayapura', 'SMKN 1 Jayapura',
  'SMAN 1 Sorong', 'SMKN 1 Sorong',
  'SMA NEGERI 1 MERAUKE', 'SMKN 1 Merauke'
];

async function run() {
  console.log('Starting harvest for ' + list.length + ' schools from dapo.kemendikdasmen.go.id...');
  const map = {};
  let count = 0;
  for (const q of list) {
    try {
      const s = await searchAndDetail(q);
      if (s) {
        count++;
        const lowerQ = q.toLowerCase().trim();
        const lowerName = s.name.toLowerCase().trim();
        const entry = {
          principal: s.principal,
          npsn: s.npsn,
          name: s.name,
          city: s.city,
          akreditasi: s.akreditasi,
          grade12: s.pd_tk_12 || 280,
          totalStudents: s.total_pd || 850
        };
        map[lowerQ] = entry;
        map[lowerName] = entry;
        map[s.npsn] = entry;
        console.log(`[${count}] OK: ${s.name} | NPSN: ${s.npsn} | Kepsek: ${s.principal} (${s.city})`);
      } else {
        console.log(`MISS: ${q}`);
      }
    } catch (err) {
      console.warn(`ERR ${q}: ${err.message}`);
    }
  }

  const outDir = path.join(__dirname, '..', 'scratch');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'harvested_schools.json'), JSON.stringify(map, null, 2), 'utf8');
  console.log('Successfully harvested ' + count + ' schools! Saved to scratch/harvested_schools.json');
}

run();
