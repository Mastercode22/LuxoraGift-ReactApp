const http = require('http');

http.get('http://localhost/luxoraGift/index.html', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    console.log('HTTP STATUS:', res.statusCode);
    console.log('HTML HEAD SNIPPET:');
    console.log(data.substring(0, 1000));
  });
}).on('error', (err) => {
  console.error('HTTP Error:', err.message);
});
