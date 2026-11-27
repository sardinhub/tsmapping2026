const https = require('https');
https.get('https://tsmapping2026.vercel.app/js/data.js?v=20261028_dapodik_v16', res => {
  let d = '';
  res.on('data', c => d += c);
  res.on('end', () => {
    console.log('Live Parepare 19:', d.includes('"name": "Kota Parepare"') && d.includes('"totalSMA": 19'));
    console.log('Live Ambon 65:', d.includes('"name": "Kota Ambon"') && d.includes('"totalSMA": 65'));
    console.log('Live Mataram 48:', d.includes('"name": "Kota Mataram"') && d.includes('"totalSMA": 48'));
    console.log('Live Makassar 217:', d.includes('"name": "Kota Makassar"') && d.includes('"totalSMA": 217'));
    console.log('Live Denpasar 79:', d.includes('"name": "Kota Denpasar"') && d.includes('"totalSMA": 79'));
    console.log('Live Surabaya 232:', d.includes('"name": "Kota Surabaya"') && d.includes('"totalSMA": 232'));
  });
});
