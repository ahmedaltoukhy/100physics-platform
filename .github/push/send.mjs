// بيقرا الإشعارات اللي لسه ماتبعتتش من Firestore، ويبعتها Web Push لكل جهاز مشترك
// بيدخل بحساب البوت (BOT_EMAIL) اللي قواعد الحماية بتسمحله يقرا الاشتراكات ويعلّم الإشعار إنه اتبعت
import webpush from 'web-push';

const API_KEY = 'AIzaSyDABrMyzVjSDVdbaxuZ8JbvPfTHgx9oBHQ';
const PROJECT = 'physics-81d1e';
const VAPID_PUBLIC = 'BHu3r5sRJXNmVA1Zu2wdGorByNGVitO5_XHIBOhgLn1ASpkR91FOruu_H1Dvq2oMkF9MHPrTY1HfPRXEAdeTtjo';
const SITE = 'https://ahmedaltoukhy.github.io/100physics-platform/';
const FS = process.env.FS_BASE || 'https://firestore.googleapis.com/v1'; // FS_BASE / AUTH_BASE للتجربة على المحاكي بس
const AUTH = process.env.AUTH_BASE || 'https://identitytoolkit.googleapis.com/v1';
const DOCS = `${FS}/projects/${PROJECT}/databases/(default)/documents`;
const MAX_AGE_H = 48; // إشعار أقدم من كده مابيتبعتش (لو الـ Action كان واقف)

webpush.setVapidDetails('https://ahmedaltoukhy.github.io/100physics-platform/', VAPID_PUBLIC, process.env.VAPID_PRIVATE);

async function j(url, opt = {}) {
  const r = await fetch(url, opt);
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${url.split('?')[0]}: ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : {};
}
const login = await j(`${AUTH}/accounts:signInWithPassword?key=${API_KEY}`, {
  method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ email: process.env.BOT_EMAIL, password: process.env.BOT_PASSWORD, returnSecureToken: true })
});
const H = { authorization: `Bearer ${login.idToken}`, 'content-type': 'application/json' };

const val = (v) => v == null ? null : v.stringValue ?? v.booleanValue ?? (v.integerValue != null ? +v.integerValue : null) ?? v.timestampValue ?? null;
const plain = (doc) => Object.fromEntries(Object.entries(doc.fields || {}).map(([k, v]) => [k, val(v)]));

// 1) الإشعارات اللي لسه ماتبعتتش
const rows = await j(`${DOCS}:runQuery`, {
  method: 'POST', headers: H,
  body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'notices' }], where: { fieldFilter: { field: { fieldPath: 'sent' }, op: 'EQUAL', value: { booleanValue: false } } }, limit: 50 } })
});
const notices = rows.filter((r) => r.document).map((r) => ({ name: r.document.name, ...plain(r.document) }));
console.log('pending notices:', notices.length);
if (!notices.length) process.exit(0);

// 2) كل الأجهزة المشتركة
const subs = [];
let page = '';
do {
  const r = await j(`${DOCS}/push?pageSize=300${page ? `&pageToken=${page}` : ''}`, { headers: H });
  for (const d of r.documents || []) subs.push({ name: d.name, ...plain(d) });
  page = r.nextPageToken || '';
} while (page);
console.log('subscriptions:', subs.length);

const dead = new Set();
for (const n of notices) {
  const age = (Date.now() - Date.parse(n.at || 0)) / 36e5;
  let targets = [];
  if (!n.at || age > MAX_AGE_H) targets = null;
  else if (n.aud === 'all') targets = subs.filter((s) => !s.teacher);
  else if (n.aud === 'teacher') targets = subs.filter((s) => s.teacher);
  else if (n.aud?.startsWith('g:')) targets = subs.filter((s) => !s.teacher && s.group === n.aud.slice(2));
  else if (n.aud?.startsWith('u:')) targets = subs.filter((s) => s.uid === n.aud.slice(2));
  let ok = 0;
  if (targets) {
    const payload = JSON.stringify({ title: n.title, body: n.body || '', url: n.url ? new URL(n.url, SITE).href : SITE + 'me.html#notif', tag: n.name.split('/').pop() });
    await Promise.all(targets.filter((s) => !dead.has(s.name)).map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, n.url === 'live.html' ? { TTL: 3600, urgency: 'high' } : { TTL: 86400, urgency: 'normal' });
        ok++;
      } catch (e) {
        if (e.statusCode === 404 || e.statusCode === 410) dead.add(s.name);
        else console.log('push failed', e.statusCode || '', String(e.body || e.message).slice(0, 120));
      }
    }));
  }
  console.log(`notice ${n.name.split('/').pop()} aud=${n.aud} -> ${targets ? ok + '/' + targets.length : 'too old'}`);
  await j(`${FS}/${n.name}?updateMask.fieldPaths=sent&updateMask.fieldPaths=n&updateMask.fieldPaths=sentAt`, {
    method: 'PATCH', headers: H,
    body: JSON.stringify({ fields: { sent: { booleanValue: true }, n: { integerValue: String(targets ? ok : -1) }, sentAt: { timestampValue: new Date().toISOString() } } })
  });
}
// 3) الأجهزة اللي لغت الاشتراك تتشال
for (const name of dead) await j(`${FS}/${name}`, { method: 'DELETE', headers: H }).catch((e) => console.log(e.message));
console.log('removed dead subscriptions:', dead.size);
