const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const ids = [
  'modal-tracer-type',
  'modal-tracer-acc',
  'modal-tracer-name',
  'modal-tracer-npsn',
  'modal-tracer-city',
  'modal-tracer-students',
  'modal-tracer-principal',
  'modal-tracer-nip',
  'modal-tracer-dapodik-link',
  'modal-tracer-dapodik-pill',
  'modal-kpi-graduates',
  'modal-kpi-college',
  'modal-kpi-college-sub',
  'modal-kpi-working',
  'modal-kpi-working-sub',
  'modal-kpi-gap',
  'modal-kpi-gap-sub',
  'modal-tracer-table-body',
  'modal-decision-viability',
  'modal-decision-analysis',
  'modal-decision-strategy',
  'school-tracer-modal'
];

ids.forEach(id => {
  if (!html.includes(`id="${id}"`)) {
    console.log('MISSING:', id);
  }
});
console.log('ID check complete');
