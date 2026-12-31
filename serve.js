const http = require('http');
const fs = require('fs');
const path = require('path');

const subDir = process.argv[2] ? path.resolve(__dirname, process.argv[2]) : __dirname;
const START_PORT = Number(process.env.PORT) || 8080;
const MAX_PORT_ATTEMPTS = 20;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function createServer() {
  return http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    let relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    let filePath = path.resolve(subDir, relPath);

    if (!filePath.startsWith(subDir)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
      filePath = path.join(filePath, 'index.html');
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      res.end(data);
    });
  });
}

function listenWithFallback(port, attemptsLeft) {
  const server = createServer();

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && attemptsLeft > 0) {
      const nextPort = port + 1;
      console.log(`Port ${port} is already in use, switching to ${nextPort}...`);
      listenWithFallback(nextPort, attemptsLeft - 1);
      return;
    }
    console.error(`Failed to start server on port ${port}:`, err.message);
    process.exit(1);
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`Serving ${subDir}`);
    console.log(`Local URL: http://127.0.0.1:${port}/index.html`);
  });
}

listenWithFallback(START_PORT, MAX_PORT_ATTEMPTS);
