const fs = require('fs');
const vm = require('vm');

let dataJs = fs.readFileSync('js/data.js', 'utf8');

// 1. In data.js, find lookupDapodik and update it
const targetOldLookup = `  // Helper pencarian cerdas master Dapodikdasmen 2026
  function lookupDapodik(name, npsn) {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        if (npsn) {
          const cachedByNpsn = window.localStorage.getItem('dapodik_sync_' + npsn);
          if (cachedByNpsn) return JSON.parse(cachedByNpsn);
        }
        if (name) {
          const cachedByName = window.localStorage.getItem('dapodik_sync_' + name.toLowerCase().trim());
          if (cachedByName) return JSON.parse(cachedByName);
        }
      } catch (e) {}
    }

    if (npsn && (DAPODIK_2026_MASTER_SCHOOLS[String(npsn)] || featuredMap[String(npsn)])) {
      return DAPODIK_2026_MASTER_SCHOOLS[String(npsn)] || featuredMap[String(npsn)];
    }
    if (!name) return null;
    const clean = name.toLowerCase().trim();
    const toSman = clean
      .replace(/^sma\\s*negeri\\s*/, 'sman ')
      .replace(/^smk\\s*negeri\\s*/, 'smkn ')
      .replace(/^sma\\s*n\\s*/, 'sman ')
      .replace(/^smk\\s*n\\s*/, 'smkn ')
      .replace(/\\bkota\\s+/g, '')
      .replace(/\\bkab\\.\\s+/g, '')
      .replace(/\\bkabupaten\\s+/g, '')
      .trim();
    const toFull = clean
      .replace(/^sman\\s*/, 'sma negeri ')
      .replace(/^smkn\\s*/, 'smk negeri ')
      .replace(/\\bkota\\s+/g, '')
      .replace(/\\bkab\\.\\s+/g, '')
      .replace(/\\bkabupaten\\s+/g, '')
      .trim();

    return DAPODIK_2026_MASTER_SCHOOLS[clean] ||
           DAPODIK_2026_MASTER_SCHOOLS[toSman] ||
           DAPODIK_2026_MASTER_SCHOOLS[toFull] ||
           featuredMap[clean] ||
           featuredMap[toSman] ||
           featuredMap[toFull] ||
           null;
  }`;

console.log('Includes targetOldLookup?:', dataJs.includes(targetOldLookup));
