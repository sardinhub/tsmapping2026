const fs = require('fs');
const vm = require('vm');

const appJs = fs.readFileSync('js/app.js', 'utf8');
const dataJs = fs.readFileSync('js/data.js', 'utf8');

const sandbox = {
  window: {},
  document: {
    addEventListener: () => {},
    getElementById: (id) => {
      // Return dummy element
      return {
        textContent: '',
        innerHTML: '',
        style: {},
        classList: {
          add: (cls) => console.log('classList.add:', id, cls),
          remove: (cls) => console.log('classList.remove:', id, cls)
        }
      };
    }
  },
  console: console,
  fetch: () => Promise.resolve({ ok: false })
};
sandbox.window = sandbox;

vm.createContext(sandbox);
vm.runInContext(dataJs, sandbox);
vm.runInContext(appJs, sandbox);

// Let's test island 'bali_nusra', provIdx 1 (Nusa Tenggara Barat), regIdx 0 (Kota Mataram)
const islandId = 'bali_nusra';
const provIdx = 1;
const regIdx = 0;

const allSchools = sandbox.window.getRegencySchoolsData(islandId, provIdx, regIdx);
console.log('allSchools count:', allSchools.length);

const s = allSchools.find(item => item.name.includes('7'));
console.log('Found s:', s ? s.name : 'none', 'id:', s ? s.id : 'none');

const originalIdx = allSchools.findIndex(item => item.id === s.id);
console.log('originalIdx:', originalIdx);

console.log('Now calling openSchoolTracerModal(islandId, provIdx, regIdx, originalIdx)...');
try {
  sandbox.window.AERO_EXPLORER.openSchoolTracerModal(islandId, provIdx, regIdx, originalIdx);
  console.log('Call succeeded!');
} catch (e) {
  console.error('CRASH in openSchoolTracerModal:', e);
}
