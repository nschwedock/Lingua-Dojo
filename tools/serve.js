#!/usr/bin/env node
/* Lingua Dojo — tiny local web server with no dependencies.
   `npm start` runs this and opens the app in your browser.
   Usage: node tools/serve.js [--port 4173] [--no-open] */
'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const ROOT = path.join(__dirname, '..');
const args = process.argv.slice(2);
const portArg = args.indexOf('--port');
let port = portArg !== -1 ? Number(args[portArg + 1]) : Number(process.env.PORT) || 4173;
const shouldOpen = !args.includes('--no-open');

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

const server = http.createServer((req, res) => {
  let rel;
  try { rel = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); } catch (e) { rel = '/'; }
  if (rel.endsWith('/')) rel += 'index.html';
  const file = path.normalize(path.join(ROOT, rel));
  /* never serve anything outside the project folder */
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403).end('Forbidden'); return; }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain' }).end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  });
});

function openBrowser(url) {
  const cmd = process.platform === 'darwin' ? ['open', [url]]
    : process.platform === 'win32' ? ['cmd', ['/c', 'start', '', url]]
      : ['xdg-open', [url]];
  try { spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); } catch (e) { /* the URL is printed below */ }
}

let attempts = 0;
server.on('error', (err) => {
  if (err.code === 'EADDRINUSE' && attempts++ < 20) { port += 1; server.listen(port, '127.0.0.1'); return; }
  console.error(err.message);
  process.exit(1);
});
server.on('listening', () => {
  const url = `http://localhost:${port}/`;
  console.log(`\n  Lingua Dojo is running at ${url}\n  Press Ctrl+C to stop.\n`);
  if (shouldOpen) openBrowser(url);
});
/* listen on this computer only */
server.listen(port, '127.0.0.1');
