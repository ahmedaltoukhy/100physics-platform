// بيستنى الحصة المباشرة المحجوزة لحد ما المدرس يبدأها.
// بيخرج بـ 0 لو الحصة بدأت (وبعدها send.mjs يبعت الإشعار)، وبـ 1 لو مفيش حصة قريبة
const API_KEY = 'AIzaSyDABrMyzVjSDVdbaxuZ8JbvPfTHgx9oBHQ';
const PROJECT = 'physics-81d1e';
const FS = process.env.FS_BASE || 'https://firestore.googleapis.com/v1'; // FS_BASE / AUTH_BASE للتجربة على المحاكي بس
const AUTH = process.env.AUTH_BASE || 'https://identitytoolkit.googleapis.com/v1';
const POLL = +process.env.POLL_MS || 20000;
const BEFORE = 100 * 60e3, LATE = 45 * 60e3; // يبدأ يستنى قبلها بـ 100 دقيقة، ويبطّل لو اتأخرت 45 دقيقة

let token = '', tokenAt = 0;
async function auth() {
  if (Date.now() - tokenAt < 45 * 60e3) return token; // الدخول بيخلص بعد ساعة
  const r = await fetch(`${AUTH}/accounts:signInWithPassword?key=${API_KEY}`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: process.env.BOT_EMAIL, password: process.env.BOT_PASSWORD, returnSecureToken: true })
  });
  if (!r.ok) throw new Error('login ' + r.status);
  token = (await r.json()).idToken; tokenAt = Date.now();
  return token;
}
async function current() {
  const r = await fetch(`${FS}/projects/${PROJECT}/databases/(default)/documents/live/current`, { headers: { authorization: `Bearer ${await auth()}` } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error('live ' + r.status);
  const f = (await r.json()).fields || {};
  return { status: f.status?.stringValue, startsAt: Date.parse(f.startsAt?.timestampValue) };
}
let errors = 0;
for (;;) {
  try {
    const x = await current(); errors = 0;
    if (x?.status === 'live') { console.log('live started'); process.exit(0); }
    const left = x?.status === 'scheduled' ? x.startsAt - Date.now() : NaN;
    if (!(left < BEFORE && left > -LATE)) { console.log('no live class soon'); process.exit(1); }
    console.log('waiting, minutes left:', Math.round(left / 60e3));
  } catch (e) {
    console.log(e.message);
    if (++errors >= 5) process.exit(1);
  }
  await new Promise((r) => setTimeout(r, POLL));
}
