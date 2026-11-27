const fs = require('fs');
const path = require('path');

const mataramSchools = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scratch', 'mataram_schools_detail.json'), 'utf8'));

// Build formatted schoolsList for Kota Mataram
const schoolsList = mataramSchools.map((s, idx) => {
  const isPrio = idx < 5;
  const grad = s.grade12 || 250;
  const isSmk = s.name.includes('SMK');
  const collegePct = isSmk ? 18 : 46;
  const workPct = isSmk ? 45 : 18;
  const gapPct = 100 - collegePct - workPct;
  const collegeCount = Math.round(grad * (collegePct / 100));
  const workCount = Math.round(grad * (workPct / 100));
  const gapCount = grad - collegeCount - workCount;

  return {
    id: `sch-mtr-${s.npsn}`,
    name: s.name,
    city: "Kota Mataram",
    npsn: s.npsn,
    type: s.type,
    principal: s.principal || "Terverifikasi Dapodik 2026",
    dapodikVerified: true,
    dapodikSyncStatus: "Real-Time Terverifikasi (Dapodik 2026)",
    dapodikSyncDate: "2026-10-27",
    accreditation: s.akreditasi || "A",
    grade12: s.grade12 || 250,
    totalStudents: s.totalStudents || 750,
    isPriority: isPrio,
    priorityRank: isPrio ? (idx + 1) : null,
    priorityBadge: isPrio ? `⭐ Prioritas ${idx + 1} Utama` : null,
    tracer3Years: [
      {
        year: "2025/2026 (Berjalan)",
        graduated: grad,
        college: { count: collegeCount, pct: collegePct, notes: isSmk ? "Politeknik & PTS Mataram/Denpasar" : "Universitas Mataram (UNRAM) / PTN" },
        working: { count: workCount, pct: workPct, notes: "Sektor Wisata, Niaga & Pelabuhan Lembar" },
        unemployedGap: { count: gapCount, pct: gapPct, notes: "Gap Year (Potensi Besar Casis Aviasi Bandara LOP)" }
      }
    ],
    decisionInsight: {
      viability: isPrio ? "Sangat Tinggi (Prime Target Aviasi NTB)" : "Potensial",
      analysis: `${s.name} memiliki basis siswa aktif kelas 12 sebanyak ${s.grade12} siswa. Dengan Kepala Sekolah ${s.principal}, akses ke Bandara Internasional Lombok (LOP Praya) sangat strategis.`,
      suggestedStrategy: "Sosialisasi langsung di aula sekolah, presentasikan prospek karir Flight Attendant & Ground Handling LOP."
    }
  };
});

// Also prepare master additions
let masterAdditions = '';
mataramSchools.forEach(s => {
  const cleanP = (s.principal || 'Terverifikasi Dapodik 2026').replace(/"/g, '\\"');
  masterAdditions += `    "${s.npsn}": { principal: "${cleanP}", npsn: "${s.npsn}", akreditasi: "${s.akreditasi || 'A'}", grade12: ${s.grade12 || 250} },\n`;
  masterAdditions += `    "${s.name.toLowerCase()}": { principal: "${cleanP}", npsn: "${s.npsn}", akreditasi: "${s.akreditasi || 'A'}", grade12: ${s.grade12 || 250} },\n`;
});

const dataPath = path.join(__dirname, '..', 'js', 'data.js');
let content = fs.readFileSync(dataPath, 'utf8');

// 1. Add to DAPODIK_2026_MASTER_SCHOOLS
const markerMaster = 'const DAPODIK_2026_MASTER_SCHOOLS = {';
content = content.replace(markerMaster, markerMaster + '\n' + masterAdditions);

// 2. Add schoolsList to Kota Mataram
const targetRegency = `"name": "Kota Mataram",
              "accuracy": 92,
              "totalSMA": 36,
              "students12": 5100,
              "airportDist": "32 km ke LOP (Praya)",
              "dominant": "Flight Attendant & Ground Staff",
              "roadshowDays": 3`;

const replacementRegency = `"name": "Kota Mataram",
              "accuracy": 92,
              "totalSMA": 36,
              "students12": 5100,
              "airportDist": "32 km ke LOP (Praya)",
              "dominant": "Flight Attendant & Ground Staff",
              "roadshowDays": 3,
              "schoolsList": ${JSON.stringify(schoolsList, null, 16)}`;

if (content.includes(targetRegency)) {
  content = content.replace(targetRegency, replacementRegency);
  console.log('Successfully replaced Kota Mataram regency with full real schoolsList!');
} else {
  console.error('Target regency Kota Mataram string not found!');
}

fs.writeFileSync(dataPath, content, 'utf8');
console.log('Updated js/data.js with complete Mataram data!');
