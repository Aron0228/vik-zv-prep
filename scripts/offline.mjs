import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'

const files = (await readdir('dist', { recursive: true, withFileTypes: true }))
  .filter(entry => entry.isFile() && entry.name !== 'sw.js')
  .map(entry => path.relative('dist', path.join(entry.parentPath, entry.name)))
  .sort()
const hash = createHash('sha256')
for (const file of files) {
  hash.update(file)
  hash.update(await readFile(path.join('dist', file)))
}
const cacheName = `vik-zv-prep-${hash.digest('hex').slice(0, 12)}`
const script = `
const cacheName = ${JSON.stringify(cacheName)};
const files = ${JSON.stringify(['./', ...files.map(file => './' + file)])};
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('vik-zv-prep-') && key !== cacheName)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.open(cacheName).then(async cache => {
    if (request.mode === 'navigate') {
      try { return await fetch(request); }
      catch { return (await cache.match('./index.html')) || Response.error(); }
    }
    return (await cache.match(request.url, { ignoreVary: true })) || fetch(request);
  }));
});`
await writeFile('dist/sw.js', script)
