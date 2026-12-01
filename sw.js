// Tempo Exato — service worker: mostra o aviso do turno mesmo com o celular bloqueado
// ou o navegador fechado (Web Push enviado pelo programa do computador).
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Sempre busca a versão mais nova na internet (o cronômetro precisa estar ao vivo).
self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  e.respondWith(fetch(e.request).catch(() => new Response(
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#050a16;color:#eaf1ff;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center;padding:20px"><div><h2>Tempo Exato</h2><p>Sem internet. Conecte o celular à internet e abra de novo.</p></div>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
});

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const titulo = d.title || 'Tempo Exato';
  e.waitUntil(self.registration.showNotification(titulo, {
    body: d.body || 'Está chegando a sua vez.',
    icon: '/icone.png',
    badge: '/icone.png',
    tag: d.tag || 'tempo-exato',
    renotify: true,
    requireInteraction: true,
    silent: false,
    vibrate: [800, 300, 800, 300, 800, 300, 800],
    data: { url: d.url || '/tela.html' },
    actions: [{ action: 'ok', title: 'OK, estou indo' }]
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'ok') return;
  const url = (e.notification.data && e.notification.data.url) || '/tela.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) { if (c.url.includes('/tela.html') && 'focus' in c) return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
