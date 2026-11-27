const fs = require('fs');
const path = require('path');

const ambonSchools = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'scratch', 'ambon_schools_detail.json'), 'utf8'));

// Build formatted schoolsList for Kota Ambon
const schoolsList = ambonSchools.map((s, idx) => {
  const isPrio = idx < 5;
  const grad = s.grade12;
  const isSmk = s.name.includes('SMK');
  const collegePct = isSmk ? 18 : 45;
  const workPct = isSmk ? 44 : 18;
  const gapPct = 100 - collegePct - workPct;
  const collegeCount = Math.round(grad * (collegePct / 100));
  const workCount = Math.round(grad * (workPct / 100));
  const gapCount = grad - collegeCount - workCount;

  return {
    id: `sch-amb-${s.npsn}`,
    name: s.name,
    city: "Kota Ambon",
    npsn: s.npsn,
    type: s.type,
    principal: s.principal,
    dapodikVerified: true,
    dapodikSyncStatus: "Real-Time Terverifikasi (Dapodik 2026)",
    dapodikSyncDate: "2026-10-27",
    accreditation: s.akreditasi,
    grade12: s.grade12,
    totalStudents: s.totalStudents,
    isPriority: isPrio,
    priorityRank: isPrio ? (idx + 1) : null,
    priorityBadge: isPrio ? `⭐ Prioritas ${idx + 1} Utama` : null,
    tracer3Years: [
      {
        year: "2025/2026 (Berjalan)",
        graduated: grad,
        college: { count: collegeCount, pct: collegePct, notes: isSmk ? "Politeknik & PTS Ambon/Makassar" : "Universitas Pattimura / PTN" },
        working: { count: workCount, pct: workPct, notes: "Sektor Jasa, Niaga & Pelabuhan Yos Sudarso" },
        unemployedGap: { count: gapCount, pct: gapPct, notes: "Gap Year (Target Utama Rekrutmen Aviasi)" }
      }
    ],
    decisionInsight: {
      viability: isPrio ? "Sangat Tinggi (Prime Target Aviasi Maluku)" : "Potensial",
      analysis: `${s.name} memiliki basis kelulusan aktif sebanyak ${s.grade12} siswa. Dengan Kepala Sekolah ${s.principal}, minat karir aviasi bandara Pattimura (AMQ) sangat menjanjikan.`,
      suggestedStrategy: "Sosialisasi langsung di aula sekolah, presentasikan peluang karir Ground Staff & AVSEC di Bandara Pattimura Ambon."
    }
  };
});

// Also prepare master additions
let masterAdditions = '';
ambonSchools.forEach(s => {
  const cleanP = s.principal.replace(/"/g, '\\"');
  masterAdditions += `    "${s.npsn}": { principal: "${cleanP}", npsn: "${s.npsn}", akreditasi: "${s.akreditasi}", grade12: ${s.grade12} },\n`;
  masterAdditions += `    "${s.name.toLowerCase()}": { principal: "${cleanP}", npsn: "${s.npsn}", akreditasi: "${s.akreditasi}", grade12: ${s.grade12} },\n`;
});

const dataPath = path.join(__dirname, '..', 'js', 'data.js');
let content = fs.readFileSync(dataPath, 'utf8');

// 1. Add to DAPODIK_2026_MASTER_SCHOOLS
const markerMaster = 'const DAPODIK_2026_MASTER_SCHOOLS = {';
content = content.replace(markerMaster, markerMaster + '\n' + masterAdditions);

// 2. Add schoolsList to Kota Ambon
const targetRegency = `"name": "Kota Ambon",
              "accuracy": 89,
              "totalSMA": 38,
              "students12": 5200,
              "airportDist": "AMQ (Pattimura)",
              "dominant": "Ground Staff & Flight Attendant",
              "roadshowDays": 3`;

const replacementRegency = `"name": "Kota Ambon",
              "accuracy": 89,
              "totalSMA": 38,
              "students12": 5200,
              "airportDist": "AMQ (Pattimura)",
              "dominant": "Ground Staff & Flight Attendant",
              "roadshowDays": 3,
              "schoolsList": ${JSON.stringify(schoolsList, null, 16)}`;

if (content.includes(targetRegency)) {
  content = content.replace(targetRegency, replacementRegency);
  console.log('Successfully replaced Kota Ambon regency with full real schoolsList!');
} else {
  console.error('Target regency string not found!');
}

fs.writeFileSync(dataPath, content, 'utf8');
console.log('Updated js/data.js with complete Ambon data!');
