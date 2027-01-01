import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve('dist');
const contentTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml', '.woff2': 'font/woff2' };
export function createPreviewServer() {
  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const pathname = decodeURIComponent(url.pathname);
      let file = resolve(root, '.' + pathname);
      if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
      let status = 200;
      const deploymentOnly = file.slice(root.length).split(sep).some(segment => {
        const name = segment.toLowerCase();
        return name === '_headers' || name === '_redirects' || (name.startsWith('.') && name !== '.well-known');
      });
      try { if (deploymentOnly) throw new Error('Not a public asset'); if ((await stat(file)).isDirectory()) file = resolve(file, 'index.html'); await stat(file); }
      catch { file = resolve(root, '404.html'); status = 404; }
      const headers = await readFile(resolve(root, '_headers'), 'utf8');
      const common = headers.split('\n/assets/*')[0];
      for (const line of common.split('\n').filter(l => /^\s+[^:]+:/.test(l))) { const i = line.indexOf(':'); res.setHeader(line.slice(0, i).trim(), line.slice(i + 1).trim()); }
      if (status === 200 && (url.pathname.startsWith('/assets/') || url.pathname.startsWith('/fonts/files/'))) res.setHeader('Cache-Control','public, max-age=31536000, immutable');
      if (status === 200 && (pathname === '/stars.json' || pathname === '/contributions.json')) res.setHeader('Cache-Control','public, max-age=300');
      res.writeHead(status, { 'Content-Type': contentTypes[extname(file)] || 'application/octet-stream' });
      res.end(req.method === 'HEAD' ? undefined : await readFile(file));
    } catch { if (!res.headersSent) res.writeHead(500); res.end(); }
  });
}
if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) {
  const port = Number(process.env.PORT || 4173);
  createPreviewServer().listen(port, '127.0.0.1', () => console.log(`Production preview: http://127.0.0.1:${port}`));
}
