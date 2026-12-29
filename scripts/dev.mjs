// Local preview, drafts included. Rebuilds each time a page is loaded, so just refresh the browser.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { build, esc, out } from './build.mjs';

const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp',
  '.avif': 'image/avif', '.pdf': 'application/pdf', '.mp4': 'video/mp4',
};
const port = Number(process.env.PORT) || 4000;

http.createServer((req, res) => {
  const send = (status, type, body) => {
    res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
    res.end(body);
  };
  try {
    const url = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    if (!path.extname(url)) {
      build({ drafts: true });
      if (!url.endsWith('/')) {
        res.writeHead(302, { Location: `${encodeURI(url)}/` });
        return res.end();
      }
    }
    const file = path.join(out, url.endsWith('/') ? `${url}index.html` : url);
    if (!file.startsWith(out + path.sep) || !fs.existsSync(file)) {
      return send(404, types['.html'], fs.readFileSync(path.join(out, '404.html')));
    }
    send(200, types[path.extname(file).toLowerCase()] || 'application/octet-stream', fs.readFileSync(file));
  } catch (error) {
    console.error(error.message);
    send(500, types['.html'], `<h1>Build failed</h1><p>${esc(error.message)}</p>`);
  }
}).listen(port, '127.0.0.1', () => {
  build({ drafts: true });
  console.log(`Preview: http://localhost:${port}  (Ctrl+C to stop)`);
});
