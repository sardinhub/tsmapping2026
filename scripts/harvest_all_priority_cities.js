const https = require('https');
const fs = require('fs');
const path = require('path');

const token = '6d04941d7990b3b5270fe4a2d48dbe2a2eea962ebc7dce8d5b18d9a5017fec43d1c1be738f7479a6e14f8a64d81751fe906c95c416565db6747715be9aaf218846357cc5524d9bfae710652f165b248cc968a62f49d6ac738bf7ea3ac3c74cc9e4dfa7d14bc9bdea26b5f217971af447b4c1346a5611bce1a06a76a099e59b3f';

function fetchJson(reqPath) {
  return new Promise((resolve) => {
    const req = https.get({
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
    });
    req.on('error', () => resolve(null));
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

// Generate target queries
const targets = [];

// Kota Ambon
for (let i = 1; i <= 15; i++) {
  targets.push({ q: `SMAN ${i} Ambon`, city: 'Ambon' });
  targets.push({ q: `SMA NEGERI ${i} AMBON`, city: 'Ambon' });
}
for (let i = 1; i <= 7; i++) {
  targets.push({ q: `SMKN ${i} Ambon`, city: 'Ambon' });
  targets.push({ q: `SMK NEGERI ${i} AMBON`, city: 'Ambon' });
}
targets.push({ q: 'SMAS Xaverius Ambon', city: 'Ambon' });
targets.push({ q: 'SMA Swasta Xaverius Ambon', city: 'Ambon' });
targets.push({ q: 'SMA PGRI 1 Ambon', city: 'Ambon' });
targets.push({ q: 'SMA Kristen YPKPM Ambon', city: 'Ambon' });

// Kota Mataram
for (let i = 1; i <= 10; i++) {
  targets.push({ q: `SMAN ${i} Mataram`, city: 'Mataram' });
  targets.push({ q: `SMA NEGERI ${i} MATARAM`, city: 'Mataram' });
}
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMKN ${i} Mataram`, city: 'Mataram' });
  targets.push({ q: `SMK NEGERI ${i} MATARAM`, city: 'Mataram' });
}
targets.push({ q: 'SMA Katolik Kesuma Mataram', city: 'Mataram' });
targets.push({ q: 'SMA Swasta Xaverius Mataram', city: 'Mataram' });
targets.push({ q: 'SMA Muhammadiyah 1 Mataram', city: 'Mataram' });

// Kota Kupang
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMAN ${i} Kupang`, city: 'Kupang' });
}
for (let i = 1; i <= 5; i++) {
  targets.push({ q: `SMKN ${i} Kupang`, city: 'Kupang' });
}

// Kota Jayapura
for (let i = 1; i <= 6; i++) {
  targets.push({ q: `SMAN ${i} Jayapura`, city: 'Jayapura' });
  targets.push({ q: `SMA NEGERI ${i} JAYAPURA`, city: 'Jayapura' });
}
for (let i = 1; i <= 5; i++) {
  targets.push({ q: `SMKN ${i} Jayapura`, city: 'Jayapura' });
  targets.push({ q: `SMK NEGERI ${i} JAYAPURA`, city: 'Jayapura' });
}

// Kota Sorong
for (let i = 1; i <= 5; i++) {
  targets.push({ q: `SMAN ${i} Sorong`, city: 'Sorong' });
}
for (let i = 1; i <= 4; i++) {
  targets.push({ q: `SMKN ${i} Sorong`, city: 'Sorong' });
}

// Kota Ternate
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMAN ${i} Kota Ternate`, city: 'Ternate' });
  targets.push({ q: `SMAN ${i} Ternate`, city: 'Ternate' });
}
for (let i = 1; i <= 4; i++) {
  targets.push({ q: `SMKN ${i} Kota Ternate`, city: 'Ternate' });
  targets.push({ q: `SMKN ${i} Ternate`, city: 'Ternate' });
}

// Kota Denpasar
for (let i = 1; i <= 10; i++) {
  targets.push({ q: `SMAN ${i} Denpasar`, city: 'Denpasar' });
}
for (let i = 1; i <= 6; i++) {
  targets.push({ q: `SMKN ${i} Denpasar`, city: 'Denpasar' });
}

// Kota Balikpapan
for (let i = 1; i <= 9; i++) {
  targets.push({ q: `SMAN ${i} Balikpapan`, city: 'Balikpapan' });
}
for (let i = 1; i <= 6; i++) {
  targets.push({ q: `SMKN ${i} Balikpapan`, city: 'Balikpapan' });
}

// Kota Samarinda
for (let i = 1; i <= 10; i++) {
  targets.push({ q: `SMAN ${i} Samarinda`, city: 'Samarinda' });
}
for (let i = 1; i <= 6; i++) {
  targets.push({ q: `SMKN ${i} Samarinda`, city: 'Samarinda' });
}

// Kota Banjarmasin
for (let i = 1; i <= 10; i++) {
  targets.push({ q: `SMAN ${i} Banjarmasin`, city: 'Banjarmasin' });
}
for (let i = 1; i <= 5; i++) {
  targets.push({ q: `SMKN ${i} Banjarmasin`, city: 'Banjarmasin' });
}

// Kota Pontianak
for (let i = 1; i <= 10; i++) {
  targets.push({ q: `SMAN ${i} Pontianak`, city: 'Pontianak' });
}
for (let i = 1; i <= 6; i++) {
  targets.push({ q: `SMKN ${i} Pontianak`, city: 'Pontianak' });
}

// Kota Makassar
for (let i = 1; i <= 22; i++) {
  targets.push({ q: `SMAN ${i} Makassar`, city: 'Makassar' });
}
for (let i = 1; i <= 10; i++) {
  targets.push({ q: `SMKN ${i} Makassar`, city: 'Makassar' });
}

// Kota Medan
for (let i = 1; i <= 15; i++) {
  targets.push({ q: `SMAN ${i} Medan`, city: 'Medan' });
}
for (let i = 1; i <= 10; i++) {
  targets.push({ q: `SMKN ${i} Medan`, city: 'Medan' });
}

// Kota Batam
for (let i = 1; i <= 12; i++) {
  targets.push({ q: `SMAN ${i} Batam`, city: 'Batam' });
}
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMKN ${i} Batam`, city: 'Batam' });
}

// Kota Pekanbaru
for (let i = 1; i <= 12; i++) {
  targets.push({ q: `SMAN ${i} Pekanbaru`, city: 'Pekanbaru' });
}
for (let i = 1; i <= 7; i++) {
  targets.push({ q: `SMKN ${i} Pekanbaru`, city: 'Pekanbaru' });
}

// Kota Palembang
for (let i = 1; i <= 15; i++) {
  targets.push({ q: `SMAN ${i} Palembang`, city: 'Palembang' });
}
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMKN ${i} Palembang`, city: 'Palembang' });
}

// Kota Padang
for (let i = 1; i <= 12; i++) {
  targets.push({ q: `SMAN ${i} Padang`, city: 'Padang' });
}
for (let i = 1; i <= 6; i++) {
  targets.push({ q: `SMKN ${i} Padang`, city: 'Padang' });
}

// Kota Surabaya
for (let i = 1; i <= 15; i++) {
  targets.push({ q: `SMAN ${i} Surabaya`, city: 'Surabaya' });
}
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMKN ${i} Surabaya`, city: 'Surabaya' });
}

// Kota Bandung
for (let i = 1; i <= 15; i++) {
  targets.push({ q: `SMAN ${i} Bandung`, city: 'Bandung' });
}
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMKN ${i} Bandung`, city: 'Bandung' });
}

// Kota Semarang
for (let i = 1; i <= 12; i++) {
  targets.push({ q: `SMAN ${i} Semarang`, city: 'Semarang' });
}
for (let i = 1; i <= 7; i++) {
  targets.push({ q: `SMKN ${i} Semarang`, city: 'Semarang' });
}

// Kota Surakarta
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMAN ${i} Surakarta`, city: 'Surakarta' });
}
for (let i = 1; i <= 5; i++) {
  targets.push({ q: `SMKN ${i} Surakarta`, city: 'Surakarta' });
}

// Kota Yogyakarta
for (let i = 1; i <= 8; i++) {
  targets.push({ q: `SMAN ${i} Yogyakarta`, city: 'Yogyakarta' });
}
for (let i = 1; i <= 5; i++) {
  targets.push({ q: `SMKN ${i} Yogyakarta`, city: 'Yogyakarta' });
}

async function run() {
  const existingPath = path.join(__dirname, '..', 'scratch', 'harvested_dapodik_national.json');
  let db = {};
  if (fs.existsSync(existingPath)) {
    try {
      db = JSON.parse(fs.readFileSync(existingPath, 'utf8'));
    } catch(e) {}
  }

  console.log(`Initial DB has ${Object.keys(db).length} schools. Targets to process: ${targets.length}`);
  let added = 0;

  // Process in batches of 4 with small delay
  for (let i = 0; i < targets.length; i += 4) {
    const chunk = targets.slice(i, i + 4);
    const promises = chunk.map(t => searchAndDetail(t.q, t.city));
    const results = await Promise.all(promises);

    for (const r of results) {
      if (r && r.npsn && !db[r.npsn]) {
        db[r.npsn] = r;
        added++;
        console.log(`[+] [${added}] Harvested: ${r.name} (${r.npsn}) | Kepsek: ${r.principal} | ${r.city}`);
      }
    }

    if (added % 20 === 0 && added > 0) {
      fs.writeFileSync(existingPath, JSON.stringify(db, null, 2), 'utf8');
      console.log(`--> Saved checkpoint: ${Object.keys(db).length} total schools.`);
    }

    // Gentle sleep to avoid rate limiting
    await new Promise(res => setTimeout(res, 200));
  }

  fs.writeFileSync(existingPath, JSON.stringify(db, null, 2), 'utf8');
  console.log(`=== HARVEST COMPLETE ===`);
  console.log(`Total Official Schools in DB: ${Object.keys(db).length} (Newly added: ${added})`);
}

run();
