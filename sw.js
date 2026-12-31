/* 100% PHYSICS — يخلّي المنصة تتسطب كتطبيق، وتفتح الدروس والمعامل والقوانين حتى لو النت ضعيف */
var V = 'p100-v7'; // غيّر الرقم ده مع أي تعديل كبير عشان الموبايلات تمسح النسخة القديمة
var SHELL = ['./', 'index.html', 'lesson.html', 'login.html', 'me.html', 'plan.html', 'formulas.html', 'mock.html', 'practice.html', 'mistakes.html', 'top.html', 'live.html', 'app.html',
  'assets/style.css', 'assets/app.js', 'assets/config.js', 'data/lessons.json', 'data/plan.json', 'data/mock.json', 'data/videos.json',
  'logo.png', 'logo-sm.png', 'icons/icon-192.png', 'offline.html'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // Firebase ويوتيوب دايمًا من النت
  var staticFile = /\/(img|sims|icons)\//.test(url.pathname) || /\.(png|jpg|jpeg|webp)$/.test(url.pathname); // الـ CSS من النت الأول عشان التعديلات توصل على طول
  if (staticFile) {
    // الصور والمعامل: من النسخة المحفوظة على طول (أسرع)، وفي نفس الوقت بتتحدث من النت للمرة الجاية
    e.respondWith(caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res.ok) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(req, copy); }); }
        return res;
      });
      if (hit) { e.waitUntil(net.catch(function () {})); return hit; }
      return net;
    }));
    return;
  }
  // الصفحات والبيانات: من النت الأول عشان تبقى محدثة، ولو مفيش نت من النسخة المحفوظة
  e.respondWith(fetch(req).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(req, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(req, { ignoreSearch: req.mode === 'navigate' }).then(function (hit) {
      return hit || (req.mode === 'navigate' ? caches.match('offline.html') : Response.error());
    });
  }));
});

// إشعارات الموبايل: بتيجي من GitHub Actions (.github/push) لما المدرس يبعت إشعار أو يرد على سؤال
self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || '100% PHYSICS', {
    body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', dir: 'rtl', lang: 'ar',
    tag: d.tag || undefined, data: { url: d.url || 'me.html#notif' }
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = new URL(e.notification.data && e.notification.data.url || 'me.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) if (cs[i].url.indexOf(self.registration.scope) === 0 && 'navigate' in cs[i]) return cs[i].navigate(url).then(function (c) { return c && c.focus(); });
    return self.clients.openWindow(url);
  }));
});
