const fs = require('fs');
const data = JSON.parse(fs.readFileSync('scratch/harvested_dapodik_national.json', 'utf8'));
console.log('Total harvested:', data.length);
const medan = data.filter(s => s.name.toLowerCase().includes('medan') || (s.city && s.city.toLowerCase().includes('medan')));
console.log('Medan:', JSON.stringify(medan, null, 2));
const batam = data.filter(s => s.name.toLowerCase().includes('batam') || (s.city && s.city.toLowerCase().includes('batam')));
console.log('Batam:', JSON.stringify(batam, null, 2));
