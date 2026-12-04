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

  // cb(user, profile) — profile = مستند الطالب في users، أو null
  function onUser(cb) {
    if (!ready) { cb(null, null); return; }
    auth.onAuthStateChanged(function (user) {
      if (!user) return cb(null, null);
      isTeacher(user).then(function (t) {
        if (t) return cb(user, { name: 'الأستاذ أحمد الطوخي', teacher: true, active: true });
        db.collection('users').doc(user.uid).get().then(function (d) {
          cb(user, d.exists ? d.data() : null);
        }).catch(function () { cb(user, null); });
      });
    });
  }

  var NAV = [['index.html#chapters', 'الفصول'], ['plan.html', 'خطة المذاكرة'], ['formulas.html', 'القوانين'], ['mock.html', 'امتحانات تجريبية'], ['board.html', 'السبورة']];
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

  function header() {
    nav();
    var box = document.getElementById('userbox');
    if (!box) return;
    onUser(function (user, p) {
      if (!user) {
        box.innerHTML = '<a class="btn btn-main" href="login.html">دخول الطالب</a>';
        return;
      }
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
    { k: 'K', name: 'بنك الأسئلة', src: 'بنك الأسئلة' },
    { k: 'C', name: 'من امتحان الفصل', src: 'امتحان الفصل' }
  ];
  var MOCKSET = { k: 'M', name: 'امتحان تجريبي (اختيار من متعدد)', src: '__mock__' };
  function setOf(src) {
    for (var i = 0; i < SETS.length; i++) if (String(src || '').indexOf(SETS[i].src) === 0) return SETS[i].k;
    return 'K';
  }

  function ytId(u) {
    u = String(u || '').trim();
    var m = u.match(/(?:youtu\.be\/|v=|embed\/|shorts\/|live\/)([\w-]{11})/);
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
  function pdfList(box, items) {
    box.innerHTML = items.map(function (x, i) {
      return '<div class="file"><span><b>' + esc(x.t) + '</b><br><small>PDF · نسخة الطالب · <span class="num">' + x.kb + ' KB</span></small></span>' +
        '<button type="button" class="btn btn-line" data-pdf="' + i + '">تحميل</button></div>';
    }).join('');
    [].forEach.call(box.querySelectorAll('[data-pdf]'), function (b) {
      b.onclick = function () {
        var x = items[+b.getAttribute('data-pdf')], old = b.textContent;
        if (!ready || !auth.currentUser) { location.href = 'login.html?next=' + encodeURIComponent(location.pathname.split('/').pop() + location.search); return; }
        b.disabled = true; b.textContent = 'جاري التحميل...';
        pdfGet(x.id).then(function (blob) {
          var url = URL.createObjectURL(blob), a = document.createElement('a');
          a.href = url; a.download = x.f; document.body.appendChild(a); a.click(); a.remove();
          setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
          b.textContent = 'اتحمّلت ✓';
        }).catch(function (e) {
          b.textContent = e && e.code === 'permission-denied' ? 'حسابك مش متفعّل' : (e && e.code === 'not-found' ? 'لسه مارفعتش' : 'جرّب تاني');
        }).then(function () { b.disabled = false; setTimeout(function () { b.textContent = old; }, 4000); });
      };
    });
  }

  window.P100 = {
    install: install, nav: nav, pdfGet: pdfGet, pdfList: pdfList, ytId: ytId, videos: videos, syncReport: syncReport, token: token,
    ready: ready, auth: auth, db: db, config: C,
    sha256: sha256, digits: digits, phoneEmail: phoneEmail, esc: esc, isTeacher: isTeacher,
    getJSON: getJSON, onUser: onUser, header: header, SETS: SETS, MOCKSET: MOCKSET, setOf: setOf,
    qs: function (k) { return new URLSearchParams(location.search).get(k); }
  };
  nav();
})();
