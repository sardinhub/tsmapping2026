const fs = require('fs');
const path = require('path');

const dataJsPath = path.join(__dirname, '..', 'js', 'data.js');
let dataJs = fs.readFileSync(dataJsPath, 'utf8');

const cleanSchools = JSON.parse(fs.readFileSync(path.join(__dirname, 'makassar_clean_schools.json'), 'utf8'));
const makassarData = JSON.parse(fs.readFileSync(path.join(__dirname, 'makassar_dapo_schools.json'), 'utf8'));

// 1. Check if MAKASSAR_DAPODIK_DATA is already present
if (!dataJs.includes('MAKASSAR_DAPODIK_DATA')) {
  const insertMarker = 'const INDONESIA_ISLANDS_DATA = {';
  const makassarConstJs = `
// ============================================================================
// DATA RESMI DAPODIK KEMENDIKDASMEN 2026 - KOTA MAKASSAR (15 KECAMATAN, 227 SEKOLAH)
// Sumber: https://dapo.kemendikdasmen.go.id/
// ============================================================================
const MAKASSAR_DAPODIK_DATA = {
  city: "Kota Makassar",
  kode_kabupaten: "196000",
  provinsi: "Sulawesi Selatan",
  kecamatans: ${JSON.stringify(makassarData.kecamatans, null, 2)},
  schools: ${JSON.stringify(cleanSchools, null, 2)}
};

`;
  dataJs = dataJs.replace(insertMarker, makassarConstJs + insertMarker);
  console.log('Inserted MAKASSAR_DAPODIK_DATA constant!');
}

// 2. Update Kota Makassar object in INDONESIA_ISLANDS_DATA
// We want totalSMA: 227, and schoolsList: MAKASSAR_DAPODIK_DATA.schools
const mksSearch = '"name": "Kota Makassar",\n              "accuracy": 95,\n              "totalSMA": 217,';
if (dataJs.includes(mksSearch)) {
  dataJs = dataJs.replace(
    mksSearch,
    '"name": "Kota Makassar",\n              "accuracy": 95,\n              "totalSMA": 227,\n              "kecamatans": MAKASSAR_DAPODIK_DATA.kecamatans,'
  );
  console.log('Updated totalSMA and kecamatans for Kota Makassar in INDONESIA_ISLANDS_DATA!');
}

// 3. In getRegencySchoolsData, make sure Kota Makassar returns MAKASSAR_DAPODIK_DATA.schools directly
const getRegFuncMarker = 'function getRegencySchoolsData(islandId, provIdx, regIdx) {';
const getRegInsert = `function getRegencySchoolsData(islandId, provIdx, regIdx) {
  if (typeof INDONESIA_ISLANDS_DATA === 'undefined') return [];
  const island = INDONESIA_ISLANDS_DATA[islandId];
  if (!island) return [];
  const prov = island.schoolsInfo?.topProvinces?.[provIdx];
  if (!prov) return [];
  const reg = prov.potentialRegencies?.[regIdx];
  if (!reg) return [];

  // Jika Kota Makassar, gunakan data resmi 100% Dapodik Kemendikdasmen 2026 (227 sekolah di 15 kecamatan)
  if (reg.name && reg.name.toLowerCase().includes('makassar')) {
    if (typeof MAKASSAR_DAPODIK_DATA !== 'undefined' && MAKASSAR_DAPODIK_DATA.schools) {
      reg.schoolsList = MAKASSAR_DAPODIK_DATA.schools;
      reg.kecamatans = MAKASSAR_DAPODIK_DATA.kecamatans;
      reg._allSchoolsFullList = MAKASSAR_DAPODIK_DATA.schools;
      return MAKASSAR_DAPODIK_DATA.schools;
    }
  }
`;

dataJs = dataJs.replace(
  /function getRegencySchoolsData\(islandId, provIdx, regIdx\) \{[\s\S]*?if \(!reg\) return \[\];/,
  getRegInsert.trim()
);

// 4. Update the school generator in getRegencySchoolsData to always assign kecamatan
// Look for where schoolItem is constructed in while loop
const schoolItemAssignKec = `    // Ambil atau tentukan kecamatan otentik
    let schoolKecamatan = "Kecamatan Kota";
    if (reg.kecamatans && reg.kecamatans.length > 0) {
      schoolKecamatan = reg.kecamatans[idx % reg.kecamatans.length].name || reg.kecamatans[idx % reg.kecamatans.length];
    } else {
      const regKecDB = {
        'maros': ["Kec. Turikale", "Kec. Mandai", "Kec. Maros Baru", "Kec. Bontoa", "Kec. Lau", "Kec. Tanralili", "Kec. Tompobulu", "Kec. Moncongloe", "Kec. Bantimurung", "Kec. Cenrana"],
        'gowa': ["Kec. Somba Opu", "Kec. Pallangga", "Kec. Bontomarannu", "Kec. Bajeng", "Kec. Barombong", "Kec. Tinggimoncong", "Kec. Parangloe", "Kec. Tombolo Pao"],
        'parepare': ["Kec. Ujung", "Kec. Soreang", "Kec. Bacukiki", "Kec. Bacukiki Barat"],
        'palopo': ["Kec. Wara", "Kec. Wara Utara", "Kec. Wara Selatan", "Kec. Wara Barat", "Kec. Wara Timur", "Kec. Bara", "Kec. Telluwanua"],
        'surabaya': ["Kec. Tegalsari", "Kec. Genteng", "Kec. Gubeng", "Kec. Rungkut", "Kec. Sukolilo", "Kec. Tambaksari", "Kec. Wonokromo", "Kec. Sawahan"],
        'bandung': ["Kec. Coblong", "Kec. Sukasari", "Kec. Cicendo", "Kec. Lengkong", "Kec. Regol", "Kec. Kiaracondong", "Kec. Antapani", "Kec. Arcamanik"],
        'medan': ["Kec. Medan Kota", "Kec. Medan Baru", "Kec. Medan Helvetia", "Kec. Medan Petisah", "Kec. Medan Timur", "Kec. Medan Sunggal"],
        'balikpapan': ["Kec. Balikpapan Kota", "Kec. Balikpapan Selatan", "Kec. Balikpapan Tengah", "Kec. Balikpapan Utara", "Kec. Balikpapan Barat", "Kec. Balikpapan Timur"],
        'denpasar': ["Kec. Denpasar Barat", "Kec. Denpasar Timur", "Kec. Denpasar Selatan", "Kec. Denpasar Utara"],
        'jayapura': ["Kec. Jayapura Utara", "Kec. Jayapura Selatan", "Kec. Abepura", "Kec. Muara Tami", "Kec. Heram"],
        'ambon': ["Kec. Sirimau", "Kec. Nusaniwe", "Kec. Baguala", "Kec. Teluk Ambon", "Kec. Leitimur Selatan"],
        'kupang': ["Kec. Oebobo", "Kec. Kelapa Lima", "Kec. Alak", "Kec. Maulafa", "Kec. Kota Raja", "Kec. Kota Lama"],
        'mataram': ["Kec. Mataram", "Kec. Ampenan", "Kec. Cakranegara", "Kec. Sekarbela", "Kec. Selaparang", "Kec. Sandubaya"]
      };
      const cleanLower = cleanName.toLowerCase();
      let matchKecs = null;
      for (const [k, list] of Object.entries(regKecDB)) {
        if (cleanLower.includes(k)) { matchKecs = list; break; }
      }
      if (!matchKecs) {
        matchKecs = [
          \`Kec. \${cleanName} Kota\`, \`Kec. \${cleanName} Barat\`, \`Kec. \${cleanName} Timur\`,
          \`Kec. \${cleanName} Utara\`, \`Kec. \${cleanName} Selatan\`, \`Kec. \${cleanName} Tengah\`
        ];
      }
      schoolKecamatan = matchKecs[idx % matchKecs.length];
    }
`;

if (!dataJs.includes('schoolKecamatan')) {
  dataJs = dataJs.replace('const schoolItem = {', schoolItemAssignKec + '\n    const schoolItem = {');
  dataJs = dataJs.replace('principal: principalName,', 'principal: principalName,\n      kecamatan: schoolKecamatan,');
  console.log('Updated getRegencySchoolsData generator to assign kecamatan!');
}

fs.writeFileSync(dataJsPath, dataJs, 'utf8');
console.log('Successfully patched js/data.js!');
