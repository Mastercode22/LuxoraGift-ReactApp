const http = require('http');

http.get('http://localhost/luxoraGift/assets/index-L_GoZ-wJ.js', (res) => {
  console.log('JS STATUS:', res.statusCode);
  console.log('JS CONTENT-TYPE:', res.headers['content-type']);
  let data = '';
  res.on('data', chunk => data += chunk.length);
  res.on('end', () => {
    console.log('JS TOTAL SIZE BYTES:', data);
  });
}).on('error', (err) => {
  console.error('JS HTTP Error:', err.message);
});
