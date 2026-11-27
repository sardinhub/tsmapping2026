const https = require('https');

const token = '6d04941d7990b3b5270fe4a2d48dbe2a2eea962ebc7dce8d5b18d9a5017fec43d1c1be738f7479a6e14f8a64d81751fe906c95c416565db6747715be9aaf218846357cc5524d9bfae710652f165b248cc968a62f49d6ac738bf7ea3ac3c74cc9e4dfa7d14bc9bdea26b5f217971af447b4c1346a5611bce1a06a76a099e59b3f';

function fetchPath(p) {
  return new Promise((resolve) => {
    https.get({
      hostname: 'dapo.kemendikdasmen.go.id',
      path: p,
      headers: {
        'Authorization': 'Bearer ' + token,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
      }
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, text: data.slice(0, 200) });
        }
      });
    }).on('error', (err) => resolve({ error: err.message }));
  });
}

async function testEndpoints() {
  console.log('Testing search API...');
  const s1 = await fetchPath('/api/detail-sekolah/search?q=SMAN%201%20Bandung');
  console.log('Search SMAN 1 Bandung:', s1.status, Array.isArray(s1.data) ? s1.data.length : typeof s1.data);
  if (s1.data && s1.data[0]) console.log('Sample item:', s1.data[0]);

  console.log('Testing detail API...');
  const d1 = await fetchPath('/api/detail-sekolah?npsn=20219728'); // SMAN 1 Bandung
  console.log('Detail SMAN 1 Bandung:', d1.status, d1.data ? d1.data[0]?.nama_kepsek : null);
}

testEndpoints();
