const fs = require('fs');
const code = fs.readFileSync('js/data.js', 'utf8');
const vm = require('vm');
const sandbox = { window: {}, INDONESIA_ISLANDS_DATA: null };
vm.createContext(sandbox);
vm.runInContext(code, sandbox);
const islands = sandbox.window.INDONESIA_ISLANDS_DATA || sandbox.INDONESIA_ISLANDS_DATA;
const getSchools = sandbox.window.getRegencySchoolsData || sandbox.getRegencySchoolsData;

function checkCity(islandId, cityName) {
  const isl = islands[islandId];
  if (!isl) return console.log('Island not found:', islandId);
  isl.schoolsInfo.topProvinces.forEach((p, pIdx) => {
    p.potentialRegencies.forEach((r, rIdx) => {
      if (r.name.toLowerCase().includes(cityName.toLowerCase())) {
        console.log(`\n=== ${r.name} (${isl.name}) ===`);
        const list = getSchools(islandId, pIdx, rIdx);
        list.slice(0, 10).forEach(s => {
          console.log(`  - ${s.name.padEnd(30)} | NPSN: ${s.npsn} | Kepsek: ${s.principal}`);
        });
      }
    });
  });
}

checkCity('maluku', 'Ambon');
checkCity('bali_nusra', 'Mataram');
checkCity('sulawesi', 'Parepare');
checkCity('sulawesi', 'Makassar');
checkCity('sumatra', 'Medan');
checkCity('papua', 'Jayapura');
checkCity('kalimantan', 'Balikpapan');
