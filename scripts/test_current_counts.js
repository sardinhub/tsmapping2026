const fs = require('fs');
const vm = require('vm');

const context = { window: {}, console: console, Math: Math, document: { addEventListener: () => {} } };
vm.createContext(context);

const dataCode = fs.readFileSync('js/data.js', 'utf8');
vm.runInContext(dataCode, context);

const islands = Object.keys(context.window.INDONESIA_ISLANDS_DATA);
let totalRegenciesChecked = 0;
let totalSchoolsChecked = 0;
let uniformRegencies = 0;

islands.forEach(islandId => {
  const island = context.window.INDONESIA_ISLANDS_DATA[islandId];
  const provs = island.schoolsInfo.topProvinces || [];
  provs.forEach((prov, pIdx) => {
    const regs = prov.potentialRegencies || [];
    regs.forEach((reg, rIdx) => {
      totalRegenciesChecked++;
      const schools = context.window.getRegencySchoolsData(islandId, pIdx, rIdx);
      totalSchoolsChecked += schools.length;
      const uniqueCounts = new Set(schools.map(s => s.grade12));
      if (schools.length > 2 && uniqueCounts.size === 1) {
        uniformRegencies++;
        console.error('UNIFORM REGENCY DETECTED:', reg.name, prov.name);
      }
    });
  });
});

console.log('=== NATIONAL VERIFICATION SUMMARY ===');
console.log('Total Islands Checked   :', islands.length);
console.log('Total Regencies Checked :', totalRegenciesChecked);
console.log('Total Schools Checked   :', totalSchoolsChecked);
console.log('Uniform Regencies Found :', uniformRegencies, '(MUST BE 0)');
