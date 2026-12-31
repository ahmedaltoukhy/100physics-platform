/* 100% PHYSICS — مشترك بين كل الصفحات: Firebase، الحساب، الهيدر */
(function () {
  var C = window.P100_CONFIG || {};
  var ready = !!(C.firebase && window.firebase);
  var auth = null, db = null;
  if (ready) {
    firebase.initializeApp(C.firebase);
    auth = firebase.auth();
    db = firebase.firestore();
  }

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function digits(s) {
    return String(s || '').replace(/[٠-٩]/g, function (d) { return AR.indexOf(d); }).replace(/\D/g, '');
  }
  function phoneEmail(phone) { return digits(phone) + '@students.100physics.app'; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function sha256(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  // Promise<boolean>
  function isTeacher(user) {
    if (!user || !user.email || !user.emailVerified || !C.teacherEmailHash) return Promise.resolve(false);
    return sha256(user.email.trim().toLowerCase()).then(function (h) { return h === C.teacherEmailHash; });
  }
  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('تعذر تحميل ' + url);
      return r.json();
    });
  }

  // آخر ظهور للطالب (للوحة المتابعة): مرة كل 6 ساعات بالكتير عشان مانستهلكش الحد المجاني
  function seen(user) {
    try {
      var k = 'p100-seen-' + user.uid, last = +localStorage.getItem(k) || 0;
      if (Date.now() - last < 6 * 3600e3) return;
      localStorage.setItem(k, Date.now());
    } catch (e) { return; }
    db.collection('users').doc(user.uid).update({ lastSeen: firebase.firestore.FieldValue.serverTimestamp() }).catch(function () {});
  }

  // cb(user, profile) — profile = مستند الطالب في users، أو null
  var ME = null;
  function onUser(cb) {
    if (!ready) { cb(null, null); return; }
    auth.onAuthStateChanged(function (user) {
      if (!user) return cb(null, null);
      isTeacher(user).then(function (t) {
        if (t) { ME = { name: 'الأستاذ أحمد الطوخي', teacher: true }; }
        if (t) return cb(user, { name: 'الأستاذ أحمد الطوخي', teacher: true, active: true });
        db.collection('users').doc(user.uid).get().then(function (d) {
          ME = d.exists ? d.data() : null;
          if (ME && ME.active) seen(user);
          cb(user, d.exists ? d.data() : null);
        }).catch(function () { cb(user, null); });
      });
    });
  }

  var NAV = [['index.html#chapters', 'الفصول'], ['plan.html', 'خطة المذاكرة'], ['formulas.html', 'القوانين'], ['practice.html', 'تدريب حر'], ['mistakes.html', 'أخطائي'], ['mock.html', 'امتحانات تجريبية'], ['top.html', 'الأوائل'], ['live.html', 'لايف'], ['board.html', 'السبورة']];
  function nav() {
    var ul = document.getElementById('navlinks');
    if (!ul) return;
    var here = location.pathname.split('/').pop() || 'index.html';
    // روابط خاصة بالصفحة (زي الدرس السابق/التالي) بتفضل موجودة
    var keep = [].map.call(ul.querySelectorAll('li'), function (li) { return li.querySelector('[id]') ? li : null; }).filter(Boolean);
    ul.innerHTML = NAV.map(function (n) {
      return '<li' + (n[0] === 'board.html' ? ' data-board hidden' : '') + '><a href="' + n[0] + '"' + (n[0] === here ? ' aria-current="page" style="color:var(--navy)"' : '') + '>' + n[1] + '</a></li>';
    }).join('');
    keep.forEach(function (li) { ul.appendChild(li); });
    // السبورة بتتبني في مكان تاني؛ الرابط يظهر أول ما الصفحة تبقى موجودة
    fetch('board.html', { method: 'HEAD' }).then(function (r) { if (r.ok) [].forEach.call(document.querySelectorAll('[data-board]'), function (e) { e.hidden = false; }); }).catch(function () {});
  }
  // تطبيق الموبايل (PWA)
  var deferredInstall = null;
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); deferredInstall = e;
    [].forEach.call(document.querySelectorAll('[data-install]'), function (b) { b.hidden = false; });
  });
  function install() {
    if (deferredInstall) { deferredInstall.prompt(); deferredInstall = null; return Promise.resolve('prompted'); }
    return Promise.resolve('manual');
  }

  // ===== الحصة المباشرة: شريط فوق كل الصفحات لما تكون شغالة أو قرّبت =====
  function liveTime(ts) {
    if (!ts || !ts.seconds) return '';
    return new Date(ts.seconds * 1000).toLocaleString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
  }
  function liveBar(p) {
    var here = location.pathname.split('/').pop(), top = document.querySelector('header.top');
    if (!top || !p || !p.active || here === 'live.html' || here === 'mock.html') return; // مايشتتش الطالب في الامتحان
    db.collection('live').doc('current').get().then(function (d) {
      var x = d.exists ? d.data() : null, now = Date.now() / 1000;
      var on = x && x.status === 'live', soon = x && x.status === 'scheduled' && x.startsAt && x.startsAt.seconds - now < 86400 && x.startsAt.seconds - now > -3600;
      if (!on && !soon) return;
      var old = document.querySelector('.livebar'); if (old) old.remove();
      var a = document.createElement('a');
      a.className = 'livebar'; a.href = 'live.html';
      a.innerHTML = (on ? '<span class="livedot">مباشر</span> ' : '') + '<b>' + esc(x.title) + '</b> ' + (on ? 'ادخل الحصة' : esc(liveTime(x.startsAt)));
      top.insertAdjacentElement('afterend', a);
    }).catch(function () {});
  }

  function header() {
    nav();
    var box = document.getElementById('userbox');
    if (!box) return;
    onUser(function (user, p) {
      if (!user) {
        box.innerHTML = '<a class="btn btn-main" href="login.html">دخول الطالب</a>';
        return;
      }
      liveBar(p);
      var name = p && p.name ? p.name.split(' ')[0] : 'حسابي';
      box.innerHTML = '<span class="user-chip">' +
        (p && p.teacher ? '<a class="btn btn-line" href="teacher.html">لوحة المدرس</a>' : '<a class="btn btn-line" href="me.html">' + esc(name) + ' · درجاتي</a>') +
        '<button class="btn btn-line" type="button" id="logout">خروج</button></span>';
      document.getElementById('logout').onclick = function () {
        auth.signOut().then(function () { location.href = 'index.html'; });
      };
    });
  }

  // مصادر الأسئلة في البنك ← مجموعات الامتحان
  var SETS = [
    { k: 'A', name: 'كويز ربع ساعة (أ)', src: 'كويز (أ)' },
    { k: 'B', name: 'كويز ربع ساعة (ب)', src: 'كويز (ب)' },
    { k: 'E', name: 'امتحان الدرس', src: 'امتحان الدرس' },
    { k: 'K', name: 'بنك الأسئلة', src: 'بنك الأسئلة', practice: true }, // تدريب حر مش بدرجة (practice.html)
    { k: 'C', name: 'من امتحان الفصل', src: 'امتحان الفصل' }
  ];
  var MOCKSET = { k: 'M', name: 'امتحان تجريبي (اختيار من متعدد)', src: '__mock__' };
  function setOf(src) {
    for (var i = 0; i < SETS.length; i++) if (String(src || '').indexOf(SETS[i].src) === 0) return SETS[i].k;
    return 'K';
  }

  function ytId(u) {
    u = String(u || '').trim();
    var m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/|studio\.youtube\.com\/video\/)([\w-]{11})/);
    if (m) return m[1];
    return /^[\w-]{11}$/.test(u) ? u : null;
  }
  // فيديوهات الدرس: من لوحة المدرس (Firestore) لو موجودة، وإلا من data/videos.json
  function videos(lid) {
    var seed = getJSON('data/videos.json').then(function (d) { return d[lid] || []; }).catch(function () { return []; });
    if (!ready) return seed;
    return db.collection('videos').doc(lid).get().then(function (d) {
      return d.exists ? (d.data().items || []) : seed;
    }).catch(function () { return seed; });
  }
  // نسخة من الدرجة في تقرير ولي الأمر (لو الطالب عامل رابط)
  function syncReport(user, prof, sub) {
    if (!ready || !user || !prof || !prof.ptoken || sub.score == null) return Promise.resolve();
    return db.collection('reports').doc(prof.ptoken).collection('items').doc(sub.key).set({
      lesson: sub.lesson, set: sub.set, title: sub.lessonTitle || '', score: sub.score, total: sub.total,
      at: sub.at || firebase.firestore.FieldValue.serverTimestamp()
    }).catch(function () {});
  }
  function token(n) {
    var A = 'abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789', b = new Uint8Array(n || 20), s = '';
    crypto.getRandomValues(b);
    for (var i = 0; i < b.length; i++) s += A[b[i] % A.length];
    return s;
  }

  // مذكرات PDF محمية: محفوظة في قاعدة البيانات، والتحميل للطلاب المتفعّلين بس
  function pdfGet(id) {
    var ref = db.collection('files').doc(id);
    return ref.get().then(function (d) {
      if (!d.exists) throw { code: 'not-found' };
      var meta = d.data(), n = meta.parts || 1, jobs = [];
      for (var i = 0; i < n; i++) jobs.push(ref.collection('parts').doc(String(i)).get());
      return Promise.all(jobs).then(function (ps) {
        var chunks = ps.map(function (p) { return p.data().d.toUint8Array(); });
        return new Blob(chunks, { type: 'application/pdf' });
      });
    });
  }
  function needLogin() {
    if (ready && auth.currentUser) return false;
    location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search);
    return true;
  }
  // رسالة الرفض بتقول السبب الحقيقي: حساب موقوف، ولا مالوش ملف طالب، ولا قاعدة البيانات هي اللي رفضت
  function errText(e) {
    if (e && e.code === 'not-found') return 'لسه مارفعتش';
    if (!e || e.code !== 'permission-denied') return 'جرّب تاني';
    if (!ME) return 'حسابك ناقصه بيانات. دوس "خروج" وادخل تاني برقمك، وهيطلب منك اسمك وكود المجموعة (كود 1)';
    if (!ME.teacher && ME.active !== true) return 'حسابك موقوف. كلّم الأستاذ (كود 2)';
    return 'الملف مقفول من قاعدة البيانات. كلّم الأستاذ (كود 3)';
  }
  // عارض للقراءة بس: الصفحات بتترسم صور جوه المنصة، من غير زرار تحميل أو طباعة
  var pdfjsP = null;
  function pdfjs() {
    if (!pdfjsP) pdfjsP = new Promise(function (ok, no) {
      var sc = document.createElement('script');
      sc.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      sc.onload = function () { window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'; ok(window.pdfjsLib); };
      sc.onerror = function () { pdfjsP = null; no(new Error('net')); };
      document.head.appendChild(sc);
    });
    return pdfjsP;
  }
  function pdfView(x) {
    var ov = document.createElement('div');
    ov.className = 'pdfview'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', x.t);
    var mark = ME && !ME.teacher ? esc((ME.name || '') + ' · ' + (ME.phone || '')) : '';
    ov.innerHTML = '<div class="pv-bar"><b>' + esc(x.t) + '</b><span class="pv-st">جاري الفتح...</span>' +
      (ME && ME.teacher ? '<button type="button" class="btn btn-line pv-fs">ملء الشاشة</button>' : '') +
      '<button type="button" class="btn btn-main pv-x">قفل</button></div><div class="pv-pages"></div>';
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    var pages = ov.querySelector('.pv-pages'), st = ov.querySelector('.pv-st'), dead = false;
    function close() { dead = true; ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', key); if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); }
    function key(e) { if (e.key === 'Escape') close(); if ((e.ctrlKey || e.metaKey) && /^[ps]$/i.test(e.key)) e.preventDefault(); }
    document.addEventListener('keydown', key);
    ov.querySelector('.pv-x').onclick = close;
    var fs = ov.querySelector('.pv-fs'); if (fs) fs.onclick = function () { (ov.requestFullscreen ? ov.requestFullscreen() : Promise.reject()).catch(function () {}); };
    ov.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    ov.addEventListener('dragstart', function (e) { e.preventDefault(); });
    Promise.all([pdfjs(), pdfGet(x.id).then(function (b) { return b.arrayBuffer(); })]).then(function (r) {
      // الخطوط بترسمها pdf.js بنفسها (disableFontFace) عشان العربي مايتقطّعش على موبايلات أندرويد
      var CDN = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
      return r[0].getDocument({ data: new Uint8Array(r[1]), disableFontFace: true, useSystemFonts: false, cMapUrl: CDN + 'cmaps/', cMapPacked: true, standardFontDataUrl: CDN + 'standard_fonts/' }).promise;
    }).then(function (doc) {
      st.textContent = doc.numPages + ' صفحة';
      var chain = Promise.resolve();
      for (var i = 1; i <= doc.numPages; i++) (function (n) {
        chain = chain.then(function () {
          if (dead) return;
          return doc.getPage(n).then(function (pg) {
            var w = Math.min(pages.clientWidth - 16, 1100), v1 = pg.getViewport({ scale: 1 }), sc = w / v1.width, dpr = Math.min(window.devicePixelRatio || 1, 2);
            var vp = pg.getViewport({ scale: sc * dpr }), wrap = document.createElement('div'), c = document.createElement('canvas');
            wrap.className = 'pv-page'; wrap.style.flex = 'none'; c.width = vp.width; c.height = vp.height; c.style.width = (vp.width / dpr) + 'px';
            wrap.appendChild(c);
            if (mark) { var m = document.createElement('div'); m.className = 'pv-mark'; m.textContent = mark + ' · ' + mark; wrap.appendChild(m); }
            pages.appendChild(wrap);
            return pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise;
          });
        });
      })(i);
      return chain;
    }).catch(function (e) { st.textContent = e && e.message === 'net' ? 'العارض ماتحمّلش، جرّب تاني' : errText(e); });
  }
  function pdfList(box, items) {
    items = items.filter(function (x) { return x.m !== 'teacher'; }); // الشرائح للمدرس بس، ومكانها لوحة المدرس
    box.innerHTML = items.map(function (x, i) {
      var dl = x.m === 'dl';
      return '<div class="file"><span><b>' + esc(x.t) + '</b><br><small>' + (dl ? 'PDF للتحميل · ' : (x.m === 'teacher' ? 'للعرض في الفصل · ' : 'للقراءة على المنصة · ')) + '<span class="num">' + x.kb + ' KB</span></small></span>' +
        '<button type="button" class="btn ' + (dl ? 'btn-teal' : 'btn-line') + '" data-pdf="' + i + '">' + (dl ? 'تحميل' : (x.m === 'teacher' ? 'اعرض' : 'اقرأ')) + '</button></div>';
    }).join('');
    [].forEach.call(box.querySelectorAll('[data-pdf]'), function (b) {
      b.onclick = function () {
        var x = items[+b.getAttribute('data-pdf')], old = b.textContent;
        if (needLogin()) return;
        if (x.m !== 'dl') return pdfView(x);
        b.disabled = true; b.textContent = 'جاري التحميل...';
        pdfGet(x.id).then(function (blob) {
          var url = URL.createObjectURL(blob), a = document.createElement('a');
          a.href = url; a.download = x.f; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
          b.textContent = 'اتحمّلت ✓';
        }).catch(function (e) { b.textContent = errText(e); })
          .then(function () { b.disabled = false; setTimeout(function () { b.textContent = old; }, 4000); });
      };
    });
    return items.length;
  }
  // ===== النقاط والأوائل =====
  // الأسبوع بيبدأ السبت (بتوقيت جرينتش). كل إجابة صح في كويز أو امتحان = 10 نقط
  var PTS = 10;
  function weekId(d) {
    d = d || new Date();
    var t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()), back = (new Date(t).getUTCDay() + 1) % 7;
    return new Date(t - back * 864e5).toISOString().slice(0, 10);
  }
  function prevWeek(w) { return weekId(new Date(Date.parse(w + 'T00:00:00Z') - 864e5)); }
  // بيضيف درجات الأسبوع ده (اللي لسه ماتحسبتش) لجدول الأوائل. subs = تسليمات الطالب نفسه
  function syncPoints(user, prof, subs) {
    if (!ready || !user || !prof || prof.teacher || !prof.active) return Promise.resolve(null);
    var w = weekId(), ws = Date.parse(w + 'T00:00:00Z') / 1000, ref = db.collection('lb').doc(w + '_' + user.uid);
    return ref.get().then(function (d) {
      var e = d.exists ? d.data() : null;
      var todo = subs.filter(function (s) {
        return s.score != null && s.at && s.at.seconds >= ws && s.key && !(e && e.done.indexOf(s.key) > -1);
      });
      return todo.reduce(function (p, s) {
        return p.then(function () {
          var w2;
          if (!e) {
            w2 = { uid: user.uid, week: w, name: prof.name || '', group: prof.group || '', pts: s.score * PTS, done: [s.key], last: s.key };
            return ref.set(w2).then(function () { e = w2; });
          }
          w2 = { pts: e.pts + s.score * PTS, done: e.done.concat([s.key]), last: s.key, name: prof.name || '', group: prof.group || '' };
          return ref.update(w2).then(function () { e = Object.assign({}, e, w2); });
        }).catch(function () {});
      }, Promise.resolve()).then(function () { return e; });
    }).catch(function () { return null; });
  }
  // بعد تصحيح امتحان: بيجيب تسليمات الطالب ويحدّث نقطه
  function scored(user, prof) {
    if (!ready || !user || !prof || prof.teacher) return Promise.resolve(null);
    return db.collection('submissions').where('uid', '==', user.uid).get().then(function (s) {
      var a = []; s.forEach(function (d) { a.push(d.data()); });
      return syncPoints(user, prof, a);
    }).catch(function () { return null; });
  }

  // ===== أخطائي: أسئلة غلط فيها الطالب في التدريب الحر =====
  function mistake(user, qid, lid, ok) {
    if (!ready || !user) return;
    var m = {}, f = {};
    if (ok) { f[qid] = Date.now(); m = { fixed: f }; }
    else { m.prac = {}; m.prac[qid] = lid; f[qid] = firebase.firestore.FieldValue.delete(); m.fixed = f; }
    m.at = firebase.firestore.FieldValue.serverTimestamp();
    db.collection('mistakes').doc(user.uid).set(m, { merge: true }).catch(function () {});
  }

  // ===== الإشعارات =====
  function b64u(s) {
    var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function pushState() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      var ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = window.navigator.standalone || matchMedia('(display-mode: standalone)').matches;
      return Promise.resolve(ios && !standalone ? 'ios-install' : 'unsupported');
    }
    if (!C.vapidPublicKey) return Promise.resolve('unsupported');
    if (Notification.permission === 'denied') return Promise.resolve('denied');
    return navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); })
      .then(function (s) { return s && Notification.permission === 'granted' ? 'on' : 'off'; });
  }
  function pushOn(user, prof) {
    return Notification.requestPermission().then(function (p) {
      if (p !== 'granted') throw new Error('denied');
      return navigator.serviceWorker.ready;
    }).then(function (r) {
      return r.pushManager.getSubscription().then(function (s) {
        return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(C.vapidPublicKey) });
      });
    }).then(function (s) {
      var j = s.toJSON();
      return sha256(j.endpoint).then(function (h) {
        return db.collection('push').doc(h.slice(0, 40)).set({
          uid: user.uid, group: (prof && prof.group) || '', teacher: !!(prof && prof.teacher),
          endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth,
          at: firebase.firestore.FieldValue.serverTimestamp()
        });
      });
    });
  }
  function pushOff() {
    return navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
      if (!s) return;
      return sha256(s.endpoint).then(function (h) {
        return db.collection('push').doc(h.slice(0, 40)).delete().catch(function () {});
      }).then(function () { return s.unsubscribe(); });
    });
  }
  // إشعار جديد: aud = 'all' أو 'g:كود المجموعة' أو 'u:رقم الطالب' أو 'teacher'
  function notify(aud, title, body, url) {
    return db.collection('notices').add({
      aud: aud, title: String(title).slice(0, 80), body: String(body || '').slice(0, 300), url: url || '',
      sent: false, at: firebase.firestore.FieldValue.serverTimestamp()
    });
  }
  // إشعارات الطالب جوه المنصة (حتى لو الموبايل مش مفعّل عليه الإشعارات)
  function notices(user, prof) {
    var auds = ['all', 'u:' + user.uid];
    if (prof && prof.group) auds.push('g:' + prof.group);
    return Promise.all(auds.map(function (a) {
      return db.collection('notices').where('aud', '==', a).get().catch(function () { return null; });
    })).then(function (rs) {
      var out = [];
      rs.forEach(function (s) { if (s) s.forEach(function (d) { out.push(Object.assign({ id: d.id }, d.data())); }); });
      out.sort(function (a, b) { return (b.at && b.at.seconds || 0) - (a.at && a.at.seconds || 0); });
      return out;
    });
  }
  function when(ts) {
    if (!ts || !ts.seconds) return '';
    return new Date(ts.seconds * 1000).toLocaleDateString('ar-EG', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  window.P100 = {
    weekId: weekId, prevWeek: prevWeek, syncPoints: syncPoints, scored: scored, PTS: PTS, mistake: mistake,
    pushState: pushState, pushOn: pushOn, pushOff: pushOff, notify: notify, notices: notices, when: when,
    liveTime: liveTime, install: install, nav: nav, pdfGet: pdfGet, pdfList: pdfList, pdfView: pdfView, ytId: ytId, videos: videos, syncReport: syncReport, token: token,
    ready: ready, auth: auth, db: db, config: C,
    sha256: sha256, digits: digits, phoneEmail: phoneEmail, esc: esc, isTeacher: isTeacher,
    getJSON: getJSON, onUser: onUser, header: header, SETS: SETS, MOCKSET: MOCKSET, setOf: setOf,
    qs: function (k) { return new URLSearchParams(location.search).get(k); }
  };
  nav();
})();
