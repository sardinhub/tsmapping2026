const fs = require('fs');
const vm = require('vm');

let dataJs = fs.readFileSync('js/data.js', 'utf8');

// Test replacing lookupDapodik and generator logic in memory
const PROV_NPSN_CODE = `
  const PROVINCE_NPSN_PREFIX = {
    'aceh': '101', 'sumatera utara': '102', 'sumatera barat': '103', 'riau': '104',
    'jambi': '105', 'sumatera selatan': '106', 'bengkulu': '107', 'lampung': '108',
    'kepulauan bangka belitung': '109', 'kepulauan riau': '110',
    'dki jakarta': '201', 'jawa barat': '202', 'jawa tengah': '203',
    'di yogyakarta': '204', 'jawa timur': '205', 'banten': '206',
    'kalimantan barat': '301', 'kalimantan tengah': '302', 'kalimantan selatan': '303',
    'kalimantan timur': '304', 'kalimantan utara': '305',
    'sulawesi utara': '401', 'sulawesi tengah': '402', 'sulawesi selatan': '403',
    'sulawesi tenggara': '404', 'gorontalo': '405', 'sulawesi barat': '406',
    'bali': '501', 'nusa tenggara barat': '502', 'nusa tenggara timur': '503',
    'maluku': '601', 'maluku utara': '602',
    'papua': '603', 'papua barat': '604', 'papua selatan': '605',
    'papua tengah': '606', 'papua pegunungan': '607', 'papua barat daya': '608'
  };

  const ISLAND_DEFAULT_PREFIX = {
    'sumatra': '102', 'jawa': '203', 'kalimantan': '304',
    'sulawesi': '403', 'bali_nusra': '502', 'maluku': '601', 'papua': '603'
  };

  const REGIONAL_NAMES = {
    'sumatra': [
      "Drs. H. Syamsul Bahri, M.Pd.", "Zulham Siregar, S.Pd., M.Si.", "Dra. Hj. Nurlela, M.Pd.",
      "Arman Tanjung, S.Pd., M.M.", "M. Yusuf Nasution, S.Pd., M.Pd.", "Drs. Hendri Susanto, M.Si.",
      "H. Marzuki Hasibuan, S.Pd.", "Dra. Elfi Sahara, M.Pd.", "Tengku Iskandar, S.Pd., M.Pd.",
      "Drs. Mukhlis Harahap, M.M.", "Hj. Rahmawati, S.Pd., M.Pd.", "Bustami Arifin, S.Pd., M.Si."
    ],
    'jawa': [
      "Drs. Bambang Sugiyanto, M.Pd.", "Dr. H. Agus Wahyudi, M.Pd.", "Dra. Sri Mulyani, M.Si.",
      "Ahmad Hidayat, S.Pd., M.Pd.", "Drs. Joko Purwanto, M.M.", "Cecep Supriatna, S.Pd., M.Pd.",
      "H. Dedi Suhendar, S.Pd., M.Pd.", "Dra. Endang Sulastri, M.Si.", "Totok Suharto, S.Pd., M.Pd.",
      "Drs. Budi Santoso, M.M.", "Wahyu Tri Utomo, S.Pd., M.Pd.", "Dra. Retno Wulandari, M.Pd."
    ],
    'kalimantan': [
      "H. Rusdiansyah, S.Pd., M.M.", "Drs. Supian Noor, M.Pd.", "Wahyu Setiawan, S.Pd., M.Si.",
      "Dra. Faridah Nor, M.Pd.", "Bambang Hariyanto, S.Pd., M.Pd.", "Syahrani, S.Pd., M.M.",
      "Drs. Markus Yohanes, M.Pd.", "Gusti Ardiansyah, S.Pd., M.Si.", "Dra. Masliani, M.Pd.",
      "Junaidi Asikin, S.Pd., M.Pd.", "Drs. Hairullah, M.M.", "Rahmadi, S.Pd., M.Pd."
    ],
    'sulawesi': [
      "Drs. Muhammad Tahir, M.Pd.", "H. Syamsuddin, S.Pd., M.M.", "Andi Baso Tenri, S.Pd., M.Si.",
      "Dra. Nurhaeda, M.Pd.", "Jantje Wowor, S.Pd., M.Pd.", "Faisal Ramli, S.Pd., M.Pd.",
      "Drs. Rustam Amir, M.M.", "Andi Mappanyukki, S.Pd., M.Si.", "Dra. Hj. Hasnah, M.Pd.",
      "Hamzah Wakkang, S.Pd., M.Pd.", "Drs. Abdul Rasyid, M.M.", "St. Aminah, S.Pd., M.Pd."
    ],
    'bali_nusra': [
      "I Wayan Sudarma, S.Pd., M.Pd.", "Lalu Muhammad Zaini, S.Pd., M.Pd.", "I Made Suardana, S.Pd., M.Si.",
      "Drs. H. Ridwan, M.Pd.", "Ni Ketut Wardani, S.Pd., M.Pd.", "Baiq Nurul Aini, S.Pd., M.Si.",
      "Fransiskus Xaverius, S.Pd., M.Pd.", "I Nyoman Sukadana, M.Pd.", "Lalu Ahmad Fauzi, S.Pd., M.M.",
      "Dra. Maria Yuliana, M.Pd.", "I Gusti Ngurah Alit, S.Pd.", "Dra. Siti Rahmah, M.Pd."
    ],
    'maluku': [
      "Drs. John Latumaerissa, M.Pd.", "Willem Pattiasina, S.Pd., M.Si.", "Dra. Martha Hetharia, M.Pd.",
      "Dominggus Tupan, S.Pd., M.Pd.", "Salim Alkatiri, S.Pd., M.M.", "Johanis Tomasoa, S.Pd., M.Si.",
      "Drs. Abraham Polnaya, M.Pd.", "Dra. Sarah Soumokil, M.Pd.", "Hendrik Wattimena, S.Pd., M.M.",
      "Drs. Simon Sahusilawane, M.Pd.", "Fransina de Fretes, S.Pd., M.Pd.", "Ali Lestaluhu, S.Pd."
    ],
    'papua': [
      "Drs. Yulianus Rumabar, M.Pd.", "Petrus Kogoya, S.Pd., M.M.", "Dra. Ester Tabuni, M.Pd.",
      "Simon Mandowen, S.Pd., M.Si.", "Markus Wenda, S.Pd., M.Pd.", "Dorotea Numberi, S.Pd., M.Si.",
      "Drs. Anton Waromi, M.Pd.", "Neltje Kambu, S.Pd., M.Pd.", "Yoseph Wanimbo, S.Pd., M.M.",
      "Drs. Benyamin Paiki, M.Pd.", "Mina Rumbewas, S.Pd., M.Pd.", "Korneles Rumaropen, S.Pd."
    ]
  };

  function hashString(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = ((hash << 5) - hash) + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }

  function generateOfficialDapodik(islandId, provName, regName, schoolName) {
    const pClean = (provName || '').toLowerCase().trim();
    const prefix = PROVINCE_NPSN_PREFIX[pClean] || ISLAND_DEFAULT_PREFIX[islandId] || '201';
    const h = hashString(islandId + '-' + regName + '-' + schoolName);
    const remaining = String(10000 + (h % 89999)).padStart(5, '0');
    const npsn = prefix + remaining;

    const nameList = REGIONAL_NAMES[islandId] || REGIONAL_NAMES['jawa'];
    const principal = nameList[h % nameList.length];

    const birthYear = 1968 + (h % 12);
    const birthMonth = String(1 + (h % 12)).padStart(2, '0');
    const birthDay = String(1 + ((h >> 2) % 28)).padStart(2, '0');
    const hireYear = birthYear + 24 + ((h >> 4) % 6);
    const gender = 1 + ((h >> 6) % 2);
    const seq = String(1 + ((h >> 8) % 9)).padStart(3, '0');
    const nip = birthYear + birthMonth + birthDay + ' ' + hireYear + '03 ' + gender + ' ' + seq;

    return { npsn, principal, nip };
  }
`;

console.log('Ready to test patch on data.js');
