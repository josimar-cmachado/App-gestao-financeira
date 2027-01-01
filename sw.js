// Service worker: o app abre sem internet.
// A página busca a versão nova na rede e usa a cópia salva quando está offline.
const CACHE = 'financas-v43';
const SHARE = 'financas-share'; // arquivos e textos recebidos pelo botão Compartilhar, até o app abrir
const AVISOS = 'financas-avisos'; // o que vence nos próximos dias, gravado pelo app
const CORE = ['./', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/maskable-512.png',
  './icons/apple-touch-icon.png', './icons/favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== SHARE && k !== AVISOS).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);

  // Arquivo ou texto compartilhado com o app (Android): guarda no aparelho e abre a tela de lançamentos
  if (req.method === 'POST' && url.origin === location.origin && url.pathname.endsWith('/compartilhar')) {
    e.respondWith((async () => {
      try {
        const form = await req.formData();
        const files = form.getAll('arquivos').filter(f => f && f.size);
        const text = ['titulo', 'texto', 'link'].map(k => form.get(k)).filter(v => typeof v === 'string' && v.trim()).join('\n');
        await caches.delete(SHARE);
        const c = await caches.open(SHARE);
        for (let i = 0; i < files.length; i++) {
          await c.put('./recebido-' + i, new Response(files[i], { headers: {
            'Content-Type': files[i].type || 'application/octet-stream',
            'x-name': encodeURIComponent(files[i].name || 'arquivo') } }));
        }
        if (!files.length && text) await c.put('./texto', new Response(text.slice(0, 200000)));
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

/* ---------- lembretes de vencimento ----------
   O Android chama de tempos em tempos (periodicsync), mesmo com o app fechado. */
const dias = (a, b) => Math.round((Date.parse(a + 'T12:00Z') - Date.parse(b + 'T12:00Z')) / 864e5);

function avisosDe(ag, env, hoje) {
  const out = [];
  for (const x of ag.L) {
    const n = dias(x.date, hoje);
    const fase = n === 0 ? 'dia' : n > 0 && n <= (x.vm ? Math.max(7, ag.days) : ag.days) ? 'antes' : n < 0 && n >= -7 && !x.fat ? 'atraso' : '';
    // manutenção por km: a data estimada muda, a chave não
    const k = x.id + '|' + (x.k || x.date) + '|' + fase;
    if (!fase || env[k]) continue;
    const q = n === 0 ? 'vence hoje' : n === 1 ? 'vence amanhã' : n > 1 ? 'vence em ' + n + ' dias' : 'está atrasada';
    const v = x.v ? ' · ' + x.v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) : '';
    out.push({ k, t: x.t || x.d + ' ' + (x.vm && n < 0 ? 'está atrasado' : q), v, vm: x.vm });
  }
  return out;
}

async function avisar() {
  if (!(await caches.has(AVISOS)) || Notification.permission !== 'granted') return;
  const c = await caches.open(AVISOS);
  const ler = async (u, d) => { const r = await c.match(u); return r ? r.json() : d; };
  const ag = await ler('./agenda.json', null);
  if (!ag) return;
  const env = await ler('./enviados.json', {});
  const now = new Date(), p = n => String(n).padStart(2, '0');
  const hoje = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate());
  const A = avisosDe(ag, env, hoje);
  if (!A.length) return;
  const noite = now.getHours() < 8 || now.getHours() >= 22;
  await self.registration.showNotification(A.length === 1 ? A[0].t : A.length + (A.some(a => a.vm) ? ' lembretes' : ' contas para pagar'), {
    body: A.length === 1 ? (A[0].v ? A[0].v.slice(3) + '. ' : '') + (A[0].vm ? 'Toque para ver o veículo.' : 'Toque para ver as contas do mês.') : A.map(a => a.t + a.v).join('\n'),
    icon: 'icons/icon-192.png', lang: 'pt-BR', tag: 'contas-' + hoje,
    renotify: !noite, silent: noite, // de madrugada o aviso chega sem som
    data: { url: A.every(a => a.vm) ? './#veiculos' : './#fixas' }
  });
  for (const a of A) env[a.k] = hoje;
  for (const k in env) if (dias(hoje, env[k]) > 60) delete env[k];
  // o app pode ter desligado os avisos enquanto isso
  if (await caches.has(AVISOS)) await c.put('./enviados.json', new Response(JSON.stringify(env)));
}

self.addEventListener('periodicsync', e => { if (e.tag === 'avisos') e.waitUntil(avisar()); });

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data || {}).url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async L => {
    const w = L.find(x => x.url.startsWith(self.registration.scope));
    if (w) { try { await w.focus(); return await w.navigate(url); } catch (err) { /* abre outra janela */ } }
    return self.clients.openWindow(url);
  }));
});
