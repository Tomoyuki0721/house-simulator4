const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
};
const port = Number(process.env.SIMULATOR_PORT || 8080);

const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://127.0.0.1');
  const name = url.pathname === '/' ? 'index.html' : url.pathname.slice(1);
  if (!['index.html', 'styles.css', 'app.js', 'offline-images.js'].includes(name) &&
      !/^assets\/(?:[1-9]-(?:photo\.jpg|mask\.png|texture\.png)|entrance\/[1-3]-[1-5]\.png)$/.test(name)) {
    response.writeHead(404).end('Not found');
    return;
  }
  fs.readFile(path.join(__dirname,name),(error,data) => {
    if (error) {
      response.writeHead(404).end('Not found');
      return;
    }
    response.writeHead(200, {
      'Content-Type': types[path.extname(name)],
      'Cache-Control': 'no-store',
    }).end(data);
  });
});
server.listen(port,'127.0.0.1',() => {
  console.log('http://127.0.0.1:' + server.address().port + '/');
});
