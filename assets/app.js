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

  function header() {
    var box = document.getElementById('userbox');
    if (!box) return;
    onUser(function (user, p) {
      if (!user) {
        box.innerHTML = '<a class="btn btn-main" href="login.html">دخول الطالب</a>';
        return;
      }
      var name = p && p.name ? p.name.split(' ')[0] : 'حسابي';
      box.innerHTML = '<span class="user-chip">' +
        (p && p.teacher ? '<a class="btn btn-line" href="teacher.html">لوحة المدرس</a>' : '<b>' + esc(name) + '</b>') +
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
  function setOf(src) {
    for (var i = 0; i < SETS.length; i++) if (String(src || '').indexOf(SETS[i].src) === 0) return SETS[i].k;
    return 'K';
  }

  window.P100 = {
    ready: ready, auth: auth, db: db, config: C,
    sha256: sha256, digits: digits, phoneEmail: phoneEmail, esc: esc, isTeacher: isTeacher,
    getJSON: getJSON, onUser: onUser, header: header, SETS: SETS, setOf: setOf,
    qs: function (k) { return new URLSearchParams(location.search).get(k); }
  };
})();
