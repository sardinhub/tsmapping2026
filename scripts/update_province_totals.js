const fs = require('fs');
const path = require('path');
const dataPath = path.join(__dirname, '..', 'js', 'data.js');
let dataJs = fs.readFileSync(dataPath, 'utf8');

const vm = require('vm');
const sandbox = { window: {}, INDONESIA_ISLANDS_DATA: null };
vm.createContext(sandbox);
vm.runInContext(dataJs, sandbox);
const islands = sandbox.window.INDONESIA_ISLANDS_DATA || sandbox.INDONESIA_ISLANDS_DATA;

for (const [id, isl] of Object.entries(islands)) {
  if (!isl.schoolsInfo || !isl.schoolsInfo.topProvinces) continue;
  isl.schoolsInfo.topProvinces.forEach(p => {
    const sum = (p.potentialRegencies || []).reduce((acc, r) => acc + (r.totalSMA || 0), 0);
    if (p.schools !== sum) {
      const escaped = p.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const reg = new RegExp('("name":\\s*"' + escaped + '",\\s*"schools":\\s*)\\d+', 'g');
      dataJs = dataJs.replace(reg, '$1' + sum);
      console.log(`Updated ${p.name}: ${p.schools} -> ${sum}`);
    }
  });
}
fs.writeFileSync(dataPath, dataJs, 'utf8');
console.log('Province school counts updated!');
