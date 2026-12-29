// Service worker: o app abre sem internet.
// A página busca a versão nova na rede e usa a cópia salva quando está offline.
const CACHE = 'financas-v13';
const SHARE = 'financas-share'; // arquivos recebidos pelo botão Compartilhar, até o app abrir
const CORE = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== SHARE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);

  // Arquivo compartilhado com o app (Android): guarda no aparelho e abre a tela de lançamentos
  if (req.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/compartilhar')) {
    e.respondWith((async () => {
      try {
        const files = (await req.formData()).getAll('arquivos').filter(f => f && f.size);
        await caches.delete(SHARE);
        const c = await caches.open(SHARE);
        for (let i = 0; i < files.length; i++) {
          await c.put('./recebido-' + i, new Response(files[i], { headers: {
            'Content-Type': files[i].type || 'application/octet-stream',
            'x-name': encodeURIComponent(files[i].name || 'arquivo') } }));
        }
      } catch (err) { /* o app avisa que nada chegou */ }
      return Response.redirect('./?compartilhado=1#lancamentos', 303);
    })());
    return;
  }
  if (req.method !== 'GET') return;

  // Página: rede primeiro, cópia salva se estiver offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(res => {
      if (res.ok && /\/(index\.html)?$/.test(url.pathname)) { // só a página do app, não a de privacidade
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy));
      }
      return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }

  // Fontes e arquivos do app: cópia salva primeiro, atualizada em segundo plano
  const font = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (font || url.origin === location.origin) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => {
        if (res.ok || res.type === 'opaque') c.put(req, res.clone());
        return res;
      }).catch(() => hit);
      return hit || net;
    })));
  }
});
