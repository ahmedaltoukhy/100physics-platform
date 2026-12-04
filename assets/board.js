/* السبورة — 100% PHYSICS · الأستاذ أحمد الطوخي
   سبورة شرح للفصل والتسجيل: قلم، أستيكة، أشكال، متجهات بمركباتها، محاور، رموز دوائر، رسومات جاهزة، نص عربي ومعادلات.
   كل حاجة بتتحفظ على الجهاز (IndexedDB)، ومفيش أي خدمة مدفوعة. */
(() => {
'use strict';
const W = 1600, H = 900;
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const uid = () => Math.random().toString(36).slice(2, 10);
const r1 = v => Math.round(v * 10) / 10;

/* ---------- identity colors (same as the notes / style.css) ---------- */
const COLORS = {
  ink:    ['#0F1E46', '#F4F7FB', 'أسود'],
  navy:   ['#1E3A8A', '#8FB0FF', 'كحلي'],
  teal:   ['#0D9488', '#2DD4BF', 'تيل'],
  orange: ['#D97706', '#F5A524', 'برتقالي'],
  red:    ['#C0392B', '#FF7B6B', 'أحمر'],
  purple: ['#7C3AED', '#B79BFF', 'بنفسجي']
};
const BG = {
  plain: { fill: '#FFFFFF' }, grid: { fill: '#FFFFFF' }, lines: { fill: '#FFFFFF' }, dots: { fill: '#FFFFFF' },
  board: { fill: '#0F1E46', dark: true }, boardgrid: { fill: '#0F1E46', dark: true }
};
const col = (c, dark) => COLORS[c] ? COLORS[c][dark ? 1 : 0] : c;
const SIZES = { pen: [2.5, 5, 9], hl: [16, 28, 44], eraser: [12, 26, 54] };

/* ---------- icons ---------- */
const IC = {
  select: '<path d="M6 3l12 9-5.5 1.2L9.8 19z"/>',
  pen: '<path d="M4 20l4.2-1 11-11a2.1 2.1 0 0 0-3-3l-11 11z"/><path d="M14.5 6.5l3 3"/>',
  hl: '<path d="M9 15l-3 5h6l1.5-2.5"/><path d="M9 15l7.5-10.5 4 3L13.5 18z"/>',
  eraser: '<path d="M4 15.5l9.5-9.5 6.5 6.5-7.5 7.5H8z"/><path d="M9 20h11M8.5 11l6.5 6.5"/>',
  laser: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  shapes: '<rect x="3" y="3" width="9" height="9" rx="1"/><circle cx="16.5" cy="16.5" r="4.5"/>',
  vec: '<path d="M4 20L18 6M18 6h-6M18 6v6"/><path d="M4 20h14M18 20V6" stroke-dasharray="2 3"/>',
  axes: '<path d="M5 3v16h16M3 6l2-3 2 3M18 17l3 2-3 2"/><path d="M7 16c4-1 6-8 12-10"/>',
  stamp: '<path d="M2 12h4l2-4 3 8 3-8 3 8 2-4h3"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 16l5-5 4 4 3-3 6 6"/><circle cx="15.5" cy="8.5" r="1.3"/>',
  undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
  redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 0 0 0 10h3"/>',
  chevR: '<path d="M9 5l7 7-7 7"/>', chevL: '<path d="M15 5l-7 7 7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  exitfull: '<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v6h-6"/>',
  flip: '<path d="M12 3v18" stroke-dasharray="2 2"/><path d="M9 7L3 17h6zM15 7l6 10h-6z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  front: '<rect x="8" y="8" width="12" height="12" rx="1" fill="currentColor" fill-opacity=".25"/><path d="M4 16V4h12"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  clear: '<path d="M4 7h16M6 7l1 13h10l1-13M9 7V4h6v3"/><path d="M10 12l4 4M14 12l-4 4"/>',
  sLine: '<path d="M5 19L19 5"/>', sArrow: '<path d="M5 19L19 5M19 5h-7M19 5v7"/>',
  sDarrow: '<path d="M5 19L19 5M19 5h-6M19 5v6M5 19h6M5 19v-6"/>',
  sRect: '<rect x="4" y="6" width="16" height="12" rx="1"/>', sEllipse: '<ellipse cx="12" cy="12" rx="8" ry="6.5"/>',
  sTri: '<path d="M4 19h16V6z"/>', sArc: '<path d="M4 19h16M4 19L17 7"/><path d="M11 19a7 7 0 0 0-2-4.8"/>',
  pages: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>'
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;
document.querySelectorAll('[data-ic]').forEach(el => el.insertAdjacentHTML('afterbegin', svg(el.dataset.ic)));

/* =====================================================================
   Mini math renderer (LaTeX-like): ^ _ \frac \sqrt \vec \bar \text, Greek, symbols
   ===================================================================== */
const MF = '"Amiri","Times New Roman",serif';
const GREEK = { alpha: 'α', beta: 'β', gamma: 'γ', Gamma: 'Γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', Theta: 'Θ', kappa: 'κ', lambda: 'λ', Lambda: 'Λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', Pi: 'Π', rho: 'ρ', sigma: 'σ', Sigma: 'Σ', tau: 'τ', phi: 'φ', varphi: 'φ', Phi: 'Φ', chi: 'χ', psi: 'ψ', Psi: 'Ψ', omega: 'ω', Omega: 'Ω' };
const SYM = { times: '×', cdot: '·', pm: '±', mp: '∓', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', leftrightarrow: '↔', approx: '≈', propto: '∝', neq: '≠', ne: '≠', leq: '≤', le: '≤', geq: '≥', ge: '≥', infty: '∞', degree: '°', circ: '°', sum: 'Σ', int: '∫', partial: '∂', hbar: 'ħ', div: '÷', equiv: '≡', perp: '⊥', parallel: '∥', angle: '∠', therefore: '∴', because: '∵', uparrow: '↑', downarrow: '↓', odot: '⊙', otimes: '⊗', ell: 'ℓ', prime: '′' };
const OPS = new Set(['+', '−', '=', '×', '·', '±', '∓', '→', '←', '⇒', '↔', '≈', '∝', '≠', '≤', '≥', '÷', '≡', '<', '>', '∴']);
const FUNCS = new Set(['sin', 'cos', 'tan', 'cot', 'sec', 'csc', 'log', 'ln', 'exp', 'max', 'min']);
const mcache = new Map();
const mctx = document.createElement('canvas').getContext('2d');
const mfont = (sz, it, b) => `${it ? 'italic ' : ''}${b ? '700 ' : ''}${sz}px ${MF}`;

function mparse(s) {
  let i = 0, depth = 0;
  const isAr = c => /[؀-ۿ]/.test(c);
  function txt(ch) {
    if (ch === '(' || ch === '[') depth++;
    if ((ch === ')' || ch === ']') && depth > 0) depth--;
    if (ch === '-') ch = '−';
    if (ch === '*') ch = '×';
    if (OPS.has(ch)) return { k: 't', s: ch, op: true };
    const it = /[a-zA-Z]/.test(ch) && depth === 0;
    return { k: 't', s: ch, it, ar: isAr(ch) };
  }
  function arg() { while (s[i] === ' ') i++; if (s[i] === '{') { i++; return group(); } return atom(); }
  function rawArg() { while (s[i] === ' ') i++; if (s[i] !== '{') return ''; i++; let t = '', d = 1; while (i < s.length) { const c = s[i++]; if (c === '{') d++; if (c === '}' && --d === 0) break; t += c; } return t; }
  function atom() {
    const ch = s[i];
    if (ch === undefined) return { k: 't', s: '' };
    if (ch === '{') { i++; return group(); }
    if (ch === '\\') {
      i++; let name = '';
      while (i < s.length && /[a-zA-Z]/.test(s[i])) name += s[i++];
      if (!name && i < s.length) name = s[i++];
      else if (s[i] === ' ' && /[a-zA-Z]$/.test(name) && !FUNCS.has(name)) i++;
      if (name === 'frac' || name === 'dfrac' || name === 'tfrac') { const n = arg(), d = arg(); return { k: 'frac', n, d }; }
      if (name === 'sqrt') return { k: 'sqrt', b: arg() };
      if (name === 'vec' || name === 'overrightarrow') return { k: 'vec', b: arg() };
      if (name === 'bar' || name === 'overline') return { k: 'bar', b: arg() };
      if (name === 'hat') return { k: 'hat', b: arg() };
      if (name === 'text' || name === 'mathrm' || name === 'rm' || name === 'mbox') { const t = rawArg(); return { k: 't', s: t, ar: /[؀-ۿ]/.test(t) }; }
      if (name === 'mathbf' || name === 'boldsymbol') { const b = arg(); return { k: 'bold', b }; }
      if (GREEK[name]) return { k: 't', s: GREEK[name] };
      if (SYM[name]) { const v = SYM[name]; return { k: 't', s: v, op: OPS.has(v) }; }
      if (FUNCS.has(name)) return { k: 't', s: name, fn: true };
      if (name === ' ' || name === ',' || name === ';' || name === 'quad') return { k: 't', s: ' ' };
      if (name === '{' || name === '}' || name === '%' || name === '$' || name === '\\') return { k: 't', s: name };
      return { k: 't', s: name };
    }
    i++;
    if (ch === ' ') return { k: 'sp' };
    return txt(ch);
  }
  function group() {
    const items = [];
    while (i < s.length) {
      const ch = s[i];
      if (ch === '}') { i++; break; }
      if (ch === '^' || ch === '_') {
        i++; const a = arg();
        let last = items[items.length - 1];
        if (!last || last.k === 'sp') { last = { k: 't', s: '' }; items.push(last); }
        if (last.k !== 'ss') { last = { k: 'ss', b: last }; items[items.length - 1] = last; }
        if (ch === '^') last.sup = a; else last.sub = a;
        continue;
      }
      items.push(atom());
    }
    // merge runs of plain text (keeps Arabic shaping and numbers together)
    const out = [];
    const isOp = n => n && n.k === 't' && n.op;
    items.forEach((n, j) => { if (n.k === 'sp' && (isOp(items[j - 1]) || isOp(items[j + 1]) || (items[j - 1] && items[j - 1].k === 'sp'))) n.drop = true; });
    for (const n of items) {
      if (n.drop) continue;
      const p = out[out.length - 1];
      if (p && n.k === 't' && p.k === 't' && !n.op && !p.op && !n.fn && !p.fn && !!n.it === !!p.it && (n.ar || /[0-9.,]/.test(n.s)) && (p.ar || /[0-9.,]/.test(p.s)) && (!!n.ar === !!p.ar)) { p.s += n.s; continue; }
      if (p && n.k === 'sp' && p.k === 't' && p.ar && !p.op) { p.s += ' '; continue; }
      out.push(n);
    }
    return { k: 'g', items: out };
  }
  return group();
}

function mlay(n, sz) {
  switch (n.k) {
    case 'g': {
      let w = 0, a = sz * 0.72, d = sz * 0.24;
      for (const c of n.items) { const b = mlay(c, sz); w += b.w; a = Math.max(a, b.a); d = Math.max(d, b.d); }
      return (n.box = { w, a, d });
    }
    case 'sp': return (n.box = { w: sz * 0.28, a: 0, d: 0 });
    case 't': {
      mctx.font = mfont(sz, n.it, n.b); let w = mctx.measureText(n.s).width;
      const pad = n.op ? sz * 0.24 : n.fn ? sz * 0.08 : n.it ? sz * 0.03 : 0;
      return (n.box = { w: w + pad * 2, a: sz * (n.ar ? 0.9 : 0.72), d: sz * (n.ar ? 0.45 : 0.24), pad });
    }
    case 'bold': { setBold(n.b); const b = mlay(n.b, sz); return (n.box = { ...b }); }
    case 'ss': {
      const b = mlay(n.b, sz), s2 = sz * 0.68;
      let w = b.w, a = b.a, d = b.d, ew = 0;
      const up = Math.max(sz * 0.38, b.a - s2 * 0.35), dn = n.sup ? sz * 0.3 : sz * 0.2;
      if (n.sup) { const u = mlay(n.sup, s2); ew = Math.max(ew, u.w); a = Math.max(a, up + u.a); n.up = up; }
      if (n.sub) { const l = mlay(n.sub, s2); ew = Math.max(ew, l.w); d = Math.max(d, dn + l.d); n.dn = dn; }
      return (n.box = { w: w + ew + sz * 0.05, a, d });
    }
    case 'frac': {
      const s2 = sz * 0.86, nb = mlay(n.n, s2), db = mlay(n.d, s2), ax = sz * 0.3, g = sz * 0.14;
      const w = Math.max(nb.w, db.w) + sz * 0.3;
      return (n.box = { w: w + sz * 0.1, a: ax + g + nb.d + nb.a, d: g + db.a + db.d - ax, ax, g, fw: w });
    }
    case 'sqrt': {
      const b = mlay(n.b, sz), g = sz * 0.12, rw = sz * 0.55;
      return (n.box = { w: b.w + rw + sz * 0.12, a: b.a + g + sz * 0.06, d: b.d + sz * 0.04, rw, g });
    }
    case 'vec': case 'bar': case 'hat': {
      const b = mlay(n.b, sz);
      return (n.box = { w: b.w, a: b.a + sz * (n.k === 'vec' ? 0.3 : 0.2), d: b.d });
    }
  }
  return (n.box = { w: 0, a: 0, d: 0 });
}
function setBold(n) { if (n.k === 't') n.b = true; (n.items || []).forEach(setBold); ['b', 'n', 'd', 'sup', 'sub'].forEach(k => n[k] && typeof n[k] === 'object' && setBold(n[k])); }

function mdraw(ctx, n, x, y, sz) {
  const b = n.box;
  switch (n.k) {
    case 'g': { let cx = x; for (const c of n.items) { mdraw(ctx, c, cx, y, sz); cx += c.box.w; } break; }
    case 't': ctx.font = mfont(sz, n.it, n.b); ctx.textAlign = 'left'; ctx.fillText(n.s, x + b.pad, y); break;
    case 'bold': mdraw(ctx, n.b, x, y, sz); break;
    case 'ss': {
      mdraw(ctx, n.b, x, y, sz); const s2 = sz * 0.68, bx = x + n.b.box.w + sz * 0.03;
      if (n.sup) mdraw(ctx, n.sup, bx, y - n.up, s2);
      if (n.sub) mdraw(ctx, n.sub, bx, y + n.dn, s2);
      break;
    }
    case 'frac': {
      const s2 = sz * 0.86, ly = y - b.ax, cx = x + sz * 0.05;
      ctx.fillRect(cx, ly - sz * 0.03, b.fw, Math.max(1.2, sz * 0.055));
      mdraw(ctx, n.n, cx + (b.fw - n.n.box.w) / 2, ly - b.g - n.n.box.d, s2);
      mdraw(ctx, n.d, cx + (b.fw - n.d.box.w) / 2, ly + b.g + n.d.box.a, s2);
      break;
    }
    case 'sqrt': {
      const top = y - b.a + sz * 0.04, lw = Math.max(1.2, sz * 0.05);
      ctx.save(); ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.beginPath();
      ctx.moveTo(x + sz * 0.04, y - sz * 0.25); ctx.lineTo(x + b.rw * 0.35, y - sz * 0.34); ctx.lineTo(x + b.rw * 0.6, y + b.d - sz * 0.02);
      ctx.lineTo(x + b.rw, top); ctx.lineTo(x + b.w, top); ctx.stroke(); ctx.restore();
      mdraw(ctx, n.b, x + b.rw + sz * 0.06, y, sz);
      break;
    }
    case 'vec': case 'bar': case 'hat': {
      mdraw(ctx, n.b, x, y, sz);
      const bw = n.b.box.w, ty = y - n.b.box.a - sz * 0.1, lw = Math.max(1.2, sz * 0.05);
      ctx.save(); ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
      if (n.k === 'hat') { ctx.moveTo(x + bw * 0.25, ty + sz * 0.05); ctx.lineTo(x + bw / 2, ty - sz * 0.08); ctx.lineTo(x + bw * 0.75, ty + sz * 0.05); }
      else {
        const x1 = x + Math.min(sz * 0.08, bw * 0.15), x2 = x + bw + (n.k === 'vec' ? sz * 0.04 : 0);
        ctx.moveTo(x1, ty); ctx.lineTo(x2, ty);
        if (n.k === 'vec') { const h = sz * 0.13; ctx.moveTo(x2 - h, ty - h * 0.7); ctx.lineTo(x2, ty); ctx.lineTo(x2 - h, ty + h * 0.7); }
      }
      ctx.stroke(); ctx.restore();
      break;
    }
  }
}
function mathTree(s) { let t = mcache.get(s); if (!t) { t = mparse(s); if (mcache.size > 400) mcache.clear(); mcache.set(s, t); } return t; }
function mathBox(s, sz) { return mlay(mathTree(s), sz); }
/* draw math with align l|r|c ; y = baseline */
function drawMath(ctx, s, x, y, sz, color, align = 'l') {
  const t = mathTree(s), b = mlay(t, sz);
  const x0 = align === 'r' ? x - b.w : align === 'c' ? x - b.w / 2 : x;
  ctx.save(); ctx.fillStyle = ctx.strokeStyle = color; ctx.direction = 'ltr'; ctx.textBaseline = 'alphabetic';
  mdraw(ctx, t, x0, y, sz); ctx.restore();
  return b;
}
/* label centered on a point (vertically centered too) */
function mathLabel(ctx, s, x, y, sz, color) { const b = mathBox(s, sz); drawMath(ctx, s, x, y + (b.a - b.d) / 2, sz, color, 'c'); }

/* ---------- text objects: Arabic RTL with inline $math$, or pure math ---------- */
function textLayout(o) {
  const sz = o.size, lines = [];
  let W0 = 0, Hs = 0;
  for (const raw of String(o.s).split('\n')) {
    const segs = [];
    if (o.m) segs.push({ m: true, s: raw });
    else raw.split('$').forEach((p, i) => { if (p) segs.push({ m: i % 2 === 1, s: p }); });
    let w = 0, a = sz * 0.95, d = sz * 0.45;
    for (const g of segs) {
      if (g.m) { const b = mathBox(g.s, sz); g.w = b.w; a = Math.max(a, b.a); d = Math.max(d, b.d); }
      else { mctx.font = `${sz}px "Amiri",serif`; mctx.direction = 'rtl'; g.w = mctx.measureText(g.s).width; }
      w += g.w;
    }
    const lh = Math.max(sz * 1.55, a + d + sz * 0.25);
    lines.push({ segs, w, a, lh, top: Hs });
    W0 = Math.max(W0, w); Hs += lh;
  }
  return { lines, w: W0, h: Hs };
}
function drawText(ctx, o, dark) {
  const L = textLayout(o), c = col(o.c, dark), sz = o.size;
  ctx.save(); ctx.fillStyle = c; ctx.strokeStyle = c; ctx.textBaseline = 'alphabetic';
  for (const ln of L.lines) {
    const base = o.y + ln.top + (ln.lh - (ln.a + 0)) / 2 + ln.a * 0.82;
    if (o.m) { let x = o.x; for (const g of ln.segs) { drawMath(ctx, g.s, x, base, sz, c, 'l'); x += g.w; } }
    else {
      let x = o.x; // right edge
      for (const g of ln.segs) {
        if (g.m) drawMath(ctx, g.s, x, base, sz, c, 'r');
        else { ctx.font = `${sz}px "Amiri",serif`; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.fillText(g.s, x, base); }
        x -= g.w;
      }
    }
  }
  ctx.restore();
  return L;
}

/* =====================================================================
   Stamps (circuit symbols + physics diagrams), drawn in their own box
   ===================================================================== */
function hatch(ctx, x1, x2, y, dir, step = 14, len = 12) {
  ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y);
  for (let x = x1 + 4; x < x2; x += step) { ctx.moveTo(x, y); ctx.lineTo(x - len * 0.7, y + dir * len); }
  ctx.stroke();
}
function zig(ctx, x1, x2, y, amp, n) {
  const st = (x2 - x1) / (n * 2); ctx.lineTo(x1, y);
  for (let i = 0; i < n * 2; i++) ctx.lineTo(x1 + st * (i + 0.5), y + (i % 2 ? amp : -amp));
  ctx.lineTo(x2, y);
}
function circ(ctx, x, y, r, fill) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); fill ? ctx.fill() : ctx.stroke(); }
function letterCircle(ctx, w, h, L) {
  const r = Math.min(h * 0.42, w * 0.3), cx = w / 2, cy = h / 2;
  ctx.beginPath(); ctx.moveTo(0, cy); ctx.lineTo(cx - r, cy); ctx.moveTo(cx + r, cy); ctx.lineTo(w, cy); ctx.stroke();
  circ(ctx, cx, cy, r); mathLabel(ctx, L, cx, cy, r * 1.15, ctx.strokeStyle);
}
function arrowHead(ctx, x1, y1, x2, y2, s) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - s * Math.cos(a - 0.42), y2 - s * Math.sin(a - 0.42));
  ctx.lineTo(x2 - s * Math.cos(a + 0.42), y2 - s * Math.sin(a + 0.42)); ctx.closePath(); ctx.fill();
}
function arrowLine(ctx, x1, y1, x2, y2, lw) {
  const s = Math.max(10, lw * 3.6), a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - s * 0.7 * Math.cos(a), y2 - s * 0.7 * Math.sin(a)); ctx.stroke();
  arrowHead(ctx, x1, y1, x2, y2, s);
}

const STAMPS = {
  /* ---- circuits (leads left/right) ---- */
  resistor: { cat: 'circuit', name: 'مقاومة', sz: [170, 50], d(c, w, h) { c.beginPath(); c.moveTo(0, h / 2); zig(c, w * 0.25, w * 0.75, h / 2, h * 0.36, 4); c.lineTo(w, h / 2); c.stroke(); } },
  resbox: { cat: 'circuit', name: 'مقاومة (مستطيل)', sz: [170, 50], d(c, w, h) { c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w * 0.25, h / 2); c.moveTo(w * 0.75, h / 2); c.lineTo(w, h / 2); c.rect(w * 0.25, h * 0.2, w * 0.5, h * 0.6); c.stroke(); } },
  rheostat: { cat: 'circuit', name: 'ريوستات', sz: [170, 80], d(c, w, h) { c.beginPath(); c.moveTo(0, h / 2); zig(c, w * 0.25, w * 0.75, h / 2, h * 0.22, 4); c.lineTo(w, h / 2); c.stroke(); arrowLine(c, w * 0.3, h * 0.92, w * 0.72, h * 0.06, c.lineWidth); } },
  cell: { cat: 'circuit', name: 'عمود كهربي', sz: [110, 80], d(c, w, h) { const a = w * 0.44, b = w * 0.56; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(a, h / 2); c.moveTo(b, h / 2); c.lineTo(w, h / 2); c.moveTo(a, h * 0.08); c.lineTo(a, h * 0.92); c.stroke(); c.save(); c.lineWidth *= 2.4; c.beginPath(); c.moveTo(b, h * 0.3); c.lineTo(b, h * 0.7); c.stroke(); c.restore(); mathLabel(c, '+', a - h * 0.18, h * 0.16, h * 0.26, c.strokeStyle); } },
  battery: { cat: 'circuit', name: 'بطارية', sz: [150, 80], d(c, w, h) { const xs = [0.36, 0.44, 0.56, 0.64].map(f => f * w); c.beginPath(); c.moveTo(0, h / 2); c.lineTo(xs[0], h / 2); c.moveTo(xs[3], h / 2); c.lineTo(w, h / 2); c.moveTo(xs[1], h / 2); c.lineTo(xs[2], h / 2); c.moveTo(xs[0], h * 0.08); c.lineTo(xs[0], h * 0.92); c.moveTo(xs[2], h * 0.08); c.lineTo(xs[2], h * 0.92); c.stroke(); c.save(); c.lineWidth *= 2.4; c.beginPath(); c.moveTo(xs[1], h * 0.3); c.lineTo(xs[1], h * 0.7); c.moveTo(xs[3], h * 0.3); c.lineTo(xs[3], h * 0.7); c.stroke(); c.restore(); } },
  bulb: { cat: 'circuit', name: 'مصباح', sz: [120, 80], d(c, w, h) { const r = h * 0.38, cx = w / 2, cy = h / 2; c.beginPath(); c.moveTo(0, cy); c.lineTo(cx - r, cy); c.moveTo(cx + r, cy); c.lineTo(w, cy); c.stroke(); circ(c, cx, cy, r); const k = r * 0.707; c.beginPath(); c.moveTo(cx - k, cy - k); c.lineTo(cx + k, cy + k); c.moveTo(cx + k, cy - k); c.lineTo(cx - k, cy + k); c.stroke(); } },
  swOpen: { cat: 'circuit', name: 'مفتاح مفتوح', sz: [150, 60], d(c, w, h) { const y = h * 0.75; c.beginPath(); c.moveTo(0, y); c.lineTo(w * 0.3, y); c.moveTo(w * 0.7, y); c.lineTo(w, y); c.moveTo(w * 0.3, y); c.lineTo(w * 0.66, h * 0.12); c.stroke(); circ(c, w * 0.3, y, 4, 1); circ(c, w * 0.7, y, 4, 1); } },
  swClosed: { cat: 'circuit', name: 'مفتاح مقفول', sz: [150, 60], d(c, w, h) { const y = h * 0.75; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); circ(c, w * 0.3, y, 4, 1); circ(c, w * 0.7, y, 4, 1); } },
  ammeter: { cat: 'circuit', name: 'أميتر', sz: [130, 80], d(c, w, h) { letterCircle(c, w, h, '\\text{A}'); } },
  voltmeter: { cat: 'circuit', name: 'فولتميتر', sz: [130, 80], d(c, w, h) { letterCircle(c, w, h, '\\text{V}'); } },
  galvano: { cat: 'circuit', name: 'جلفانومتر', sz: [130, 80], d(c, w, h) { letterCircle(c, w, h, '\\text{G}'); } },
  ohmmeter: { cat: 'circuit', name: 'أوميتر', sz: [130, 80], d(c, w, h) { letterCircle(c, w, h, 'Ω'); } },
  capacitor: { cat: 'circuit', name: 'مكثف', sz: [110, 80], d(c, w, h) { const a = w * 0.44, b = w * 0.56; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(a, h / 2); c.moveTo(b, h / 2); c.lineTo(w, h / 2); c.stroke(); c.save(); c.lineWidth *= 1.8; c.beginPath(); c.moveTo(a, h * 0.1); c.lineTo(a, h * 0.9); c.moveTo(b, h * 0.1); c.lineTo(b, h * 0.9); c.stroke(); c.restore(); } },
  inductor: { cat: 'circuit', name: 'ملف (محاثة)', sz: [170, 50], d(c, w, h) { const n = 4, x1 = w * 0.2, x2 = w * 0.8, st = (x2 - x1) / n, y = h * 0.7; c.beginPath(); c.moveTo(0, y); c.lineTo(x1, y); for (let i = 0; i < n; i++) c.arc(x1 + st * (i + 0.5), y, st / 2, Math.PI, 0); c.lineTo(w, y); c.stroke(); } },
  acsource: { cat: 'circuit', name: 'مصدر متردد', sz: [120, 80], d(c, w, h) { const r = h * 0.38, cx = w / 2, cy = h / 2; c.beginPath(); c.moveTo(0, cy); c.lineTo(cx - r, cy); c.moveTo(cx + r, cy); c.lineTo(w, cy); c.stroke(); circ(c, cx, cy, r); c.beginPath(); for (let i = 0; i <= 24; i++) { const t = i / 24, x = cx - r * 0.6 + t * r * 1.2, y = cy - Math.sin(t * Math.PI * 2) * r * 0.3; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } },
  diode: { cat: 'circuit', name: 'دايود', sz: [130, 60], d(c, w, h) { const a = w * 0.38, b = w * 0.62; c.beginPath(); c.moveTo(0, h / 2); c.lineTo(a, h / 2); c.moveTo(b, h / 2); c.lineTo(w, h / 2); c.moveTo(b, h * 0.12); c.lineTo(b, h * 0.88); c.stroke(); c.beginPath(); c.moveTo(a, h * 0.12); c.lineTo(b, h / 2); c.lineTo(a, h * 0.88); c.closePath(); c.stroke(); } },
  junction: { cat: 'circuit', name: 'نقطة توصيل', sz: [24, 24], d(c, w, h) { circ(c, w / 2, h / 2, Math.min(w, h) * 0.32, 1); } },
  earth: { cat: 'circuit', name: 'أرضي', sz: [70, 70], d(c, w, h) { c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h * 0.45); [[0.1, 0.45], [0.25, 0.65], [0.38, 0.85]].forEach(([m, y]) => { c.moveTo(w * m, h * y); c.lineTo(w * (1 - m), h * y); }); c.stroke(); } },

  /* ---- mechanics & waves ---- */
  block: { cat: 'mech', name: 'جسم (كتلة)', sz: [130, 90], d(c, w, h) { c.strokeRect(0, 0, w, h); mathLabel(c, 'm', w / 2, h / 2, Math.min(h * 0.45, w * 0.4), c.strokeStyle); } },
  incline: { cat: 'mech', name: 'مستوى مائل', sz: [320, 190], d(c, w, h) { c.beginPath(); c.moveTo(0, h); c.lineTo(w, h); c.lineTo(w, 0); c.closePath(); c.stroke(); const ang = Math.atan2(h, w), r = Math.min(w, h) * 0.32; c.beginPath(); c.arc(0, h, r, -ang, 0); c.stroke(); mathLabel(c, 'θ', r * 1.25 * Math.cos(ang / 2), h - r * 1.25 * Math.sin(ang / 2), h * 0.14, c.strokeStyle); const s = h * 0.13; c.beginPath(); c.moveTo(w - s, h); c.lineTo(w - s, h - s); c.lineTo(w, h - s); c.stroke(); c.save(); c.translate(w * 0.55, h - w * 0.55 * Math.tan(ang)); c.rotate(-ang); const bw = Math.min(w, h) * 0.42, bh = bw * 0.62; c.strokeRect(-bw / 2, -bh, bw, bh); c.restore(); } },
  pulley: { cat: 'mech', name: 'بكرة', sz: [150, 170], d(c, w, h) { hatch(c, w * 0.2, w * 0.8, 6, -1, 12, 8); const r = Math.min(w * 0.3, h * 0.24), cx = w / 2, cy = h * 0.42; c.beginPath(); c.moveTo(cx, 6); c.lineTo(cx, cy); c.stroke(); circ(c, cx, cy, r); circ(c, cx, cy, 4, 1); c.beginPath(); c.moveTo(cx - r, cy); c.lineTo(cx - r, h * 0.82); c.moveTo(cx + r, cy); c.lineTo(cx + r, h * 0.9); c.stroke(); c.strokeRect(cx - r - 14, h * 0.82, 28, h * 0.17); } },
  spring: { cat: 'mech', name: 'زنبرك', sz: [230, 60], d(c, w, h) { c.save(); c.translate(0, 0); c.beginPath(); c.moveTo(6, 0); c.lineTo(6, h); c.stroke(); for (let y = 6; y < h; y += 12) { c.beginPath(); c.moveTo(6, y); c.lineTo(-4, y + 8); c.stroke(); } c.restore(); c.beginPath(); c.moveTo(6, h / 2); zig(c, w * 0.12, w * 0.88, h / 2, h * 0.32, 7); c.lineTo(w, h / 2); c.stroke(); } },
  pendulum: { cat: 'mech', name: 'بندول', sz: [170, 230], d(c, w, h) { hatch(c, w * 0.15, w * 0.85, 6, -1, 12, 8); const px = w / 2, L = h * 0.78, a = 0.42, bx = px + L * Math.sin(a), by = 6 + L * Math.cos(a); c.save(); c.setLineDash([6, 6]); c.beginPath(); c.moveTo(px, 6); c.lineTo(px, 6 + L); c.stroke(); c.restore(); c.beginPath(); c.moveTo(px, 6); c.lineTo(bx, by); c.stroke(); circ(c, bx, by, h * 0.07, 1); c.beginPath(); c.arc(px, 6, L * 0.3, Math.PI / 2 - a, Math.PI / 2); c.stroke(); mathLabel(c, 'θ', px + L * 0.38 * Math.sin(a / 2), 6 + L * 0.38 * Math.cos(a / 2), h * 0.09, c.strokeStyle); } },
  cart: { cat: 'mech', name: 'عربة', sz: [180, 100], d(c, w, h) { c.strokeRect(0, 0, w, h * 0.68); const r = h * 0.16; circ(c, w * 0.22, h - r - 1, r); circ(c, w * 0.78, h - r - 1, r); } },
  ground: { cat: 'mech', name: 'أرض / سطح', sz: [260, 30], d(c, w, h) { hatch(c, 0, w, 4, 1, 16, h - 6); } },
  ceiling: { cat: 'mech', name: 'سقف / تعليق', sz: [260, 30], d(c, w, h) { hatch(c, 0, w, h - 4, -1, 16, h - 6); } },
  wave: { cat: 'mech', name: 'موجة', sz: [320, 110], d(c, w, h) { c.save(); c.setLineDash([5, 6]); c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); c.restore(); c.beginPath(); for (let i = 0; i <= 120; i++) { const t = i / 120, y = h / 2 - Math.sin(t * Math.PI * 4) * h * 0.42; i ? c.lineTo(t * w, y) : c.moveTo(0, y); } c.stroke(); } },
  lensConvex: { cat: 'mech', name: 'عدسة محدبة', sz: [60, 230], d(c, w, h) { c.beginPath(); c.moveTo(w / 2, 0); c.quadraticCurveTo(w * 1.05, h / 2, w / 2, h); c.quadraticCurveTo(-w * 0.05, h / 2, w / 2, 0); c.stroke(); } },
  lensConcave: { cat: 'mech', name: 'عدسة مقعرة', sz: [60, 230], d(c, w, h) { c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.quadraticCurveTo(w * 0.45, h / 2, w, h); c.lineTo(0, h); c.quadraticCurveTo(w * 0.55, h / 2, 0, 0); c.stroke(); } },
  mirror: { cat: 'mech', name: 'مرآة مستوية', sz: [40, 230], d(c, w, h) { c.save(); c.lineWidth *= 1.6; c.beginPath(); c.moveTo(w * 0.35, 0); c.lineTo(w * 0.35, h); c.stroke(); c.restore(); c.beginPath(); for (let y = 6; y < h; y += 14) { c.moveTo(w * 0.35, y); c.lineTo(w * 0.9, y + 10); } c.stroke(); } },
  piston: { cat: 'mech', name: 'غاز في أسطوانة', sz: [170, 220], d(c, w, h) { c.beginPath(); c.moveTo(0, 0); c.lineTo(0, h); c.lineTo(w, h); c.lineTo(w, 0); c.stroke(); const py = h * 0.38; c.save(); c.fillStyle = c.strokeStyle; c.globalAlpha = 0.25; c.fillRect(3, py, w - 6, h * 0.08); c.restore(); c.strokeRect(3, py, w - 6, h * 0.08); c.beginPath(); c.moveTo(w / 2, py); c.lineTo(w / 2, 0); c.stroke(); const seed = [[.2, .6], [.5, .7], [.75, .58], [.32, .85], [.66, .88], [.85, .78], [.15, .95], [.45, .55]]; seed.forEach(([x, y]) => circ(c, w * x, h * y * 0.95 + h * 0.02, 4, 1)); } },

  /* ---- electricity, magnetism, modern ---- */
  chargeP: { cat: 'field', name: 'شحنة موجبة', sz: [64, 64], d(c, w, h) { const r = Math.min(w, h) * 0.46; circ(c, w / 2, h / 2, r); c.beginPath(); c.moveTo(w / 2 - r * 0.5, h / 2); c.lineTo(w / 2 + r * 0.5, h / 2); c.moveTo(w / 2, h / 2 - r * 0.5); c.lineTo(w / 2, h / 2 + r * 0.5); c.stroke(); } },
  chargeN: { cat: 'field', name: 'شحنة سالبة', sz: [64, 64], d(c, w, h) { const r = Math.min(w, h) * 0.46; circ(c, w / 2, h / 2, r); c.beginPath(); c.moveTo(w / 2 - r * 0.5, h / 2); c.lineTo(w / 2 + r * 0.5, h / 2); c.stroke(); } },
  plates: { cat: 'field', name: 'لوحين متوازيين', sz: [220, 170], d(c, w, h) { c.save(); c.lineWidth *= 1.8; c.beginPath(); c.moveTo(0, 0); c.lineTo(w, 0); c.moveTo(0, h); c.lineTo(w, h); c.stroke(); c.restore(); const n = 5; for (let i = 0; i < n; i++) { const x = w * (i + 0.5) / n; arrowLine(c, x, 10, x, h - 10, c.lineWidth); const fz = Math.max(14, h * 0.13); mathLabel(c, '+', x, -fz * 0.75, fz, c.strokeStyle); mathLabel(c, '−', x, h + fz * 0.75, fz, c.strokeStyle); } } },
  magnet: { cat: 'field', name: 'مغناطيس', sz: [220, 64], d(c, w, h, o) { c.save(); c.fillStyle = '#C0392B'; c.fillRect(0, 0, w / 2, h); c.fillStyle = '#1E3A8A'; c.fillRect(w / 2, 0, w / 2, h); c.restore(); c.strokeRect(0, 0, w, h); mathLabel(c, '\\text{N}', w / 4, h / 2, h * 0.5, '#FFFFFF'); mathLabel(c, '\\text{S}', w * 0.75, h / 2, h * 0.5, '#FFFFFF'); } },
  bIn: { cat: 'field', name: 'مجال داخل للورقة', sz: [200, 200], d(c, w, h) { const n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = w * (i + 0.5) / n, y = h * (j + 0.5) / n, s = Math.min(w, h) * 0.06; c.beginPath(); c.moveTo(x - s, y - s); c.lineTo(x + s, y + s); c.moveTo(x + s, y - s); c.lineTo(x - s, y + s); c.stroke(); } } },
  bOut: { cat: 'field', name: 'مجال خارج من الورقة', sz: [200, 200], d(c, w, h) { const n = 4; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = w * (i + 0.5) / n, y = h * (j + 0.5) / n, s = Math.min(w, h) * 0.06; circ(c, x, y, s); circ(c, x, y, s * 0.3, 1); } } },
  solenoid: { cat: 'field', name: 'ملف لولبي', sz: [260, 110], d(c, w, h) { const n = 7, x1 = w * 0.14, x2 = w * 0.86, st = (x2 - x1) / n, ry = h * 0.38; c.beginPath(); c.moveTo(0, h / 2 + ry); c.lineTo(x1, h / 2 + ry); c.stroke(); for (let i = 0; i < n; i++) { c.beginPath(); c.ellipse(x1 + st * (i + 0.5), h / 2, st * 0.62, ry, 0, 0, Math.PI * 2); c.stroke(); } c.beginPath(); c.moveTo(x2, h / 2 - ry); c.lineTo(w, h / 2 - ry); c.stroke(); } },
  coilLoop: { cat: 'field', name: 'ملف دائري', sz: [170, 170], d(c, w, h) { const r = Math.min(w, h) * 0.38; circ(c, w / 2, h / 2, r); c.beginPath(); c.moveTo(w / 2 - 8, h / 2 + r); c.lineTo(w / 2 - 8, h); c.moveTo(w / 2 + 8, h / 2 + r); c.lineTo(w / 2 + 8, h); c.stroke(); } },
  photon: { cat: 'field', name: 'فوتون', sz: [200, 60], d(c, w, h) { c.beginPath(); const e = w * 0.82; for (let i = 0; i <= 80; i++) { const t = i / 80, y = h / 2 - Math.sin(t * Math.PI * 8) * h * 0.3; i ? c.lineTo(t * e, y) : c.moveTo(0, y); } c.stroke(); arrowLine(c, e, h / 2, w, h / 2, c.lineWidth); } },
  levels: { cat: 'field', name: 'مستويات الطاقة', sz: [220, 230], d(c, w, h) { const ys = [0.95, 0.58, 0.36, 0.22, 0.13, 0.06]; ys.forEach((f, i) => { c.beginPath(); c.moveTo(w * 0.05, h * f); c.lineTo(w * 0.72, h * f); c.stroke(); if (i < 4) mathLabel(c, 'n=' + (i + 1), w * 0.86, h * f, 20, c.strokeStyle); }); mathLabel(c, '\\text{n}=\\infty', w * 0.86, h * 0.02 + 4, 18, c.strokeStyle); } },
  atom: { cat: 'field', name: 'ذرة', sz: [180, 180], d(c, w, h) { const cx = w / 2, cy = h / 2; [0.18, 0.32, 0.46].forEach(f => circ(c, cx, cy, Math.min(w, h) * f)); circ(c, cx, cy, Math.min(w, h) * 0.06, 1); circ(c, cx + Math.min(w, h) * 0.32, cy, 5, 1); circ(c, cx - Math.min(w, h) * 0.33, cy - Math.min(w, h) * 0.33, 5, 1); } },
  metal: { cat: 'field', name: 'سطح معدن', sz: [240, 60], d(c, w, h) { c.save(); c.fillStyle = c.strokeStyle; c.globalAlpha = 0.18; c.fillRect(0, h * 0.4, w, h * 0.6); c.restore(); c.strokeRect(0, h * 0.4, w, h * 0.6); circ(c, w * 0.6, h * 0.18, 6, 1); mathLabel(c, 'e^-', w * 0.68, h * 0.1, 18, c.strokeStyle); } }
};

/* =====================================================================
   Document, pages, history
   ===================================================================== */
const newPage = (bg = 'grid') => ({ id: uid(), bg, title: '', objs: [] });
let doc = null;
const hist = new Map();   // page id -> {u:[], r:[]}
const H_ = () => { const k = page().id; if (!hist.has(k)) hist.set(k, { u: [], r: [] }); return hist.get(k); };
const page = () => doc.pages[doc.cur];
const cloneObj = o => { const c = { ...o }; if (o.pts) c.pts = o.pts.map(p => p.slice()); return c; };
const snap = () => page().objs.map(cloneObj);
function pushHist(s = snap()) { const h = H_(); h.u.push(s); if (h.u.length > 120) h.u.shift(); h.r = []; updUndo(); }
function undo() { const h = H_(); if (!h.u.length) return; h.r.push(snap()); page().objs = h.u.pop(); sel = null; changed(); }
function redo() { const h = H_(); if (!h.r.length) return; h.u.push(snap()); page().objs = h.r.pop(); sel = null; changed(); }
function updUndo() { const h = H_(); $('uUndo').disabled = !h.u.length; $('uRedo').disabled = !h.r.length; }

/* ---------- state ---------- */
let tool = 'pen', color = 'ink', sizeIx = 1, shapeKind = 'arrow', stampKind = 'resistor', stampCat = 'circuit';
let sel = null, act = null, penSeen = false, hover = null;
const laser = [];
let scale = 1, dpr = 1;
const cBase = $('cBase'), cLive = $('cLive'), bx = cBase.getContext('2d'), lx = cLive.getContext('2d');
const imgCache = new Map();
const logo = new Image(); logo.src = 'logo-sm.png'; logo.onload = () => redraw();

function getImg(src) {
  let im = imgCache.get(src);
  if (!im) { im = new Image(); im.onload = () => redraw(); im.src = src; imgCache.set(src, im); }
  return im;
}

/* =====================================================================
   Rendering
   ===================================================================== */
function drawBg(ctx, bg) {
  const B = BG[bg] || BG.plain, dark = !!B.dark;
  ctx.fillStyle = B.fill; ctx.fillRect(0, 0, W, H);
  ctx.lineWidth = 1;
  if (bg === 'grid' || bg === 'boardgrid') {
    const mi = dark ? 'rgba(143,176,255,.10)' : '#E3ECF7', ma = dark ? 'rgba(143,176,255,.22)' : '#C9D8EC';
    for (let x = 0; x <= W; x += 25) { ctx.strokeStyle = x % 100 ? mi : ma; ctx.beginPath(); ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 25) { ctx.strokeStyle = y % 100 ? mi : ma; ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
  } else if (bg === 'lines') {
    ctx.strokeStyle = '#CFDDF0';
    for (let y = 120; y < H; y += 56) { ctx.beginPath(); ctx.moveTo(0, y + .5); ctx.lineTo(W, y + .5); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(192,57,43,.35)'; ctx.beginPath(); ctx.moveTo(W - 90.5, 0); ctx.lineTo(W - 90.5, H); ctx.stroke();
  } else if (bg === 'dots') {
    ctx.fillStyle = '#B9C9DF';
    for (let x = 40; x < W; x += 40) for (let y = 40; y < H; y += 40) { ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 6.3); ctx.fill(); }
  }
}
function drawTitle(ctx, t) {
  ctx.save();
  const x = 40, y = 22, w = W - 80, h = 66;
  ctx.fillStyle = '#1E3A8A'; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.fillStyle = '#C9A14A'; ctx.fillRect(x + 22, y + h - 6, w - 44, 2);
  ctx.fillStyle = '#FFFFFF'; ctx.font = '700 36px "Reem Kufi","IBM Plex Sans Arabic",sans-serif'; ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillText(t, x + w - 28, y + h / 2 - 2, w - 80);
  ctx.restore();
}
function drawBrand(ctx, dark, n) {
  ctx.save();
  const s = 46, x = 22, y = H - s - 14;
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = '#0F1E46'; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2, 0, 7); ctx.fill();
  if (logo.complete && logo.naturalWidth) ctx.drawImage(logo, x + 2, y + 2, s - 4, s - 4);
  ctx.fillStyle = dark ? '#C9D8EC' : '#55657E'; ctx.textBaseline = 'middle';
  ctx.font = '600 17px "IBM Plex Mono",monospace'; ctx.direction = 'ltr'; ctx.textAlign = 'left';
  ctx.fillStyle = dark ? '#8FB0FF' : '#1E3A8A'; ctx.fillText('100% PHYSICS', x + s + 10, y + s / 2 - 10);
  ctx.font = '500 15px "IBM Plex Sans Arabic",sans-serif'; ctx.fillStyle = dark ? '#C9D8EC' : '#55657E'; ctx.direction = 'rtl'; ctx.textAlign = 'right';
  const t = 'أ/ أحمد الطوخي';
  ctx.fillText(t, x + s + 10 + ctx.measureText(t).width, y + s / 2 + 12);
  if (n) { ctx.font = '600 16px "IBM Plex Mono",monospace'; ctx.direction = 'ltr'; ctx.textAlign = 'right'; ctx.fillText(String(n), W - 24, H - 26); }
  ctx.restore();
}
function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

function drawStroke(ctx, o, dark) {
  const p = o.pts, c = col(o.c, dark);
  ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.hl) { ctx.globalAlpha = dark ? 0.4 : 0.32; ctx.globalCompositeOperation = dark ? 'screen' : 'multiply'; }
  if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], o.lw * (o.pr ? 0.35 + p[0][2] * 1.3 : 1) / 2, 0, 7); ctx.fill(); ctx.restore(); return; }
  if (!o.pr) {
    ctx.lineWidth = o.lw; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    const L = p[p.length - 1]; ctx.lineTo(L[0], L[1]); ctx.stroke();
  } else {
    let mx = p[0][0], my = p[0][1];
    for (let i = 1; i < p.length; i++) {
      const a = p[i], b = p[i + 1];
      const nx = b ? (a[0] + b[0]) / 2 : a[0], ny = b ? (a[1] + b[1]) / 2 : a[1];
      ctx.lineWidth = o.lw * (0.35 + ((p[i - 1][2] + a[2]) / 2) * 1.3);
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.quadraticCurveTo(a[0], a[1], nx, ny); ctx.stroke();
      mx = nx; my = ny;
    }
  }
  ctx.restore();
}
function drawShape(ctx, o, dark) {
  const c = col(o.c, dark);
  ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = o.lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.dash) ctx.setLineDash([o.lw * 3.2, o.lw * 2.6]);
  const { x1, y1, x2, y2 } = o, x = Math.min(x1, x2), y = Math.min(y1, y2), w = Math.abs(x2 - x1), h = Math.abs(y2 - y1);
  const fillIt = () => { if (o.fill) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fill(); ctx.restore(); } ctx.stroke(); };
  switch (o.k) {
    case 'line': ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); break;
    case 'arrow': ctx.setLineDash(o.dash ? [o.lw * 3.2, o.lw * 2.6] : []); arrowLine(ctx, x1, y1, x2, y2, o.lw); break;
    case 'darrow': { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; arrowLine(ctx, mx, my, x2, y2, o.lw); arrowLine(ctx, mx, my, x1, y1, o.lw); break; }
    case 'rect': ctx.beginPath(); ctx.rect(x, y, w, h); fillIt(); break;
    case 'ellipse': ctx.beginPath(); ctx.ellipse(x + w / 2, y + h / 2, Math.max(1, w / 2), Math.max(1, h / 2), 0, 0, 7); fillIt(); break;
    case 'tri': ctx.beginPath(); ctx.moveTo(x1, y2); ctx.lineTo(x2, y2); ctx.lineTo(x2, y1); ctx.closePath(); fillIt(); break;
    case 'arc': { // angle mark between horizontal and the drawn line, at its start
      const a = Math.atan2(-(y2 - y1), x2 - x1), r = Math.max(30, Math.hypot(x2 - x1, y2 - y1) * 0.25);
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.moveTo(x1, y1); ctx.lineTo(x1 + (x2 >= x1 ? 1 : -1) * Math.max(r * 2.4, Math.abs(x2 - x1)), y1); ctx.stroke();
      ctx.setLineDash([]); ctx.beginPath();
      const base = x2 >= x1 ? 0 : Math.PI, end = -a;
      ctx.arc(x1, y1, r, base, end, (x2 >= x1) ? a > 0 : a < Math.PI && a > 0 ? false : true); ctx.stroke();
      const mid = (base + end) / 2; mathLabel(ctx, o.label || 'θ', x1 + Math.cos(mid) * (r + 22), y1 + Math.sin(mid) * (r + 22), 30, c);
      break;
    }
  }
  ctx.restore();
}
function vecGeom(o) {
  const dx = o.x2 - o.x1, dy = o.y2 - o.y1, a = Math.atan2(-dy, dx);
  return { dx, dy, a, deg: Math.round(((a * 180 / Math.PI) + 360) % 360) };
}
function drawVec(ctx, o, dark) {
  const c = col(o.c, dark), lw = o.lw, { dx, dy, a, deg } = vecGeom(o), L = o.label || '';
  const fs = 30 + lw * 1.5;
  ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineCap = 'round'; ctx.lineWidth = lw;
  const len = Math.hypot(dx, dy);
  if (o.comp && len > 20) {
    ctx.save(); ctx.globalAlpha = 0.85; ctx.lineWidth = Math.max(1.5, lw * 0.7);
    ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(o.x2, o.y2); ctx.lineTo(o.x2, o.y1); ctx.moveTo(o.x2, o.y2); ctx.lineTo(o.x1, o.y2); ctx.stroke();
    ctx.setLineDash([]);
    if (Math.abs(dx) > 14) arrowLine(ctx, o.x1, o.y1, o.x2, o.y1, ctx.lineWidth);
    if (Math.abs(dy) > 14) arrowLine(ctx, o.x1, o.y1, o.x1, o.y2, ctx.lineWidth);
    ctx.restore();
    if (L) {
      const s2 = fs * 0.82;
      if (Math.abs(dx) > 14) mathLabel(ctx, `${L}_x`, o.x1 + dx / 2, o.y1 + (dy < 0 ? 1 : -1) * s2 * 0.85, s2, c);
      if (Math.abs(dy) > 14) { const b = mathBox(`${L}_y`, s2); mathLabel(ctx, `${L}_y`, o.x1 + (dx > 0 ? -1 : 1) * (b.w / 2 + 12), o.y1 + dy / 2, s2, c); }
    }
  }
  arrowLine(ctx, o.x1, o.y1, o.x2, o.y2, lw);
  if (o.ang && len > 30) {
    const r = Math.min(56, len * 0.35);
    ctx.save(); ctx.lineWidth = Math.max(1.5, lw * 0.6);
    const ref = dx >= 0 ? 0 : Math.PI; // angle with x-axis on the vector's side
    const va = Math.atan2(dy, dx);
    ctx.beginPath(); ctx.arc(o.x1, o.y1, r, Math.min(ref === 0 ? 0 : va, ref === 0 ? va : Math.PI), Math.max(ref === 0 ? 0 : va, ref === 0 ? va : Math.PI)); ctx.stroke();
    if (!o.comp) { ctx.setLineDash([5, 6]); ctx.beginPath(); ctx.moveTo(o.x1, o.y1); ctx.lineTo(o.x1 + (dx >= 0 ? 1 : -1) * (r + 40), o.y1); ctx.stroke(); }
    ctx.restore();
    const mid = (va + ref) / 2 + (ref === Math.PI && va < 0 ? Math.PI : 0);
    const shown = dx >= 0 ? Math.abs(deg > 180 ? 360 - deg : deg) : Math.abs(180 - deg);
    const lab = o.deg ? `θ=${Math.round(shown)}°` : 'θ';
    const lb = mathBox(lab, fs * 0.72);
    mathLabel(ctx, lab, o.x1 + Math.cos(mid) * (r + 10 + lb.w / 2), o.y1 + Math.sin(mid) * (r + 14), fs * 0.72, c);
  }
  if (L && len > 4) { const ux = dx / len, uy = dy / len, b = mathBox(`\\vec{${L}}`, fs); const off = Math.abs(ux) * (b.w / 2 + 10) + Math.abs(uy) * ((b.a + b.d) / 2 + 8) + 4; mathLabel(ctx, `\\vec{${L}}`, o.x2 + ux * off, o.y2 + uy * off, fs, c); }
  ctx.restore();
}
function axesBox(o) { return { x: Math.min(o.x1, o.x2), y: Math.min(o.y1, o.y2), w: Math.abs(o.x2 - o.x1), h: Math.abs(o.y2 - o.y1) }; }
function drawAxes(ctx, o, dark) {
  const c = col(o.c, dark), { x, y, w, h } = axesBox(o), lw = o.lw;
  ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round';
  const ox = o.quad ? x + w / 2 : x, oy = o.quad ? y + h / 2 : y + h;
  if (o.grid) {
    ctx.save(); ctx.globalAlpha = 0.22; ctx.lineWidth = 1;
    const st = 50;
    for (let gx = ox; gx <= x + w - 20; gx += st) { ctx.beginPath(); ctx.moveTo(gx, y + 20); ctx.lineTo(gx, y + h); ctx.stroke(); }
    for (let gx = ox; gx >= x; gx -= st) { ctx.beginPath(); ctx.moveTo(gx, y + 20); ctx.lineTo(gx, y + h); ctx.stroke(); }
    for (let gy = oy; gy >= y + 20; gy -= st) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w - 20, gy); ctx.stroke(); }
    for (let gy = oy; gy <= y + h; gy += st) { ctx.beginPath(); ctx.moveTo(x, gy); ctx.lineTo(x + w - 20, gy); ctx.stroke(); }
    ctx.restore();
  }
  arrowLine(ctx, o.quad ? x : ox, oy, x + w, oy, lw);
  arrowLine(ctx, ox, o.quad ? y + h : oy, ox, y, lw);
  // ticks
  ctx.save(); ctx.lineWidth = Math.max(1.2, lw * 0.6);
  for (let gx = ox + 50; gx <= x + w - 30; gx += 50) { ctx.beginPath(); ctx.moveTo(gx, oy - 5); ctx.lineTo(gx, oy + 5); ctx.stroke(); }
  for (let gy = oy - 50; gy >= y + 30; gy -= 50) { ctx.beginPath(); ctx.moveTo(ox - 5, gy); ctx.lineTo(ox + 5, gy); ctx.stroke(); }
  if (o.quad) {
    for (let gx = ox - 50; gx >= x + 10; gx -= 50) { ctx.beginPath(); ctx.moveTo(gx, oy - 5); ctx.lineTo(gx, oy + 5); ctx.stroke(); }
    for (let gy = oy + 50; gy <= y + h - 10; gy += 50) { ctx.beginPath(); ctx.moveTo(ox - 5, gy); ctx.lineTo(ox + 5, gy); ctx.stroke(); }
  }
  ctx.restore();
  const fs = 30;
  if (o.xl) { const b = mathBox(o.xl, fs); mathLabel(ctx, o.xl, x + w - b.w / 2, oy + fs * 1.05, fs, c); }
  if (o.yl) { const b = mathBox(o.yl, fs); mathLabel(ctx, o.yl, ox + 14 + b.w / 2, y + fs * 0.2, fs, c); }
  mathLabel(ctx, '0', ox - 16, oy + 18, 24, c);
  ctx.restore();
}
function drawStamp(ctx, o, dark) {
  const S = STAMPS[o.k]; if (!S) return;
  const c = col(o.c, dark), odd = o.rot % 2 === 1, dw = odd ? o.h : o.w, dh = odd ? o.w : o.h;
  ctx.save(); ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = o.lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.translate(o.x + o.w / 2, o.y + o.h / 2); ctx.rotate((o.rot || 0) * Math.PI / 2); if (o.flip) ctx.scale(-1, 1);
  ctx.translate(-dw / 2, -dh / 2);
  S.d(ctx, dw, dh, o);
  ctx.restore();
}
function drawImg(ctx, o) {
  const im = getImg(o.src);
  if (im.complete && im.naturalWidth) ctx.drawImage(im, o.x, o.y, o.w, o.h);
  else { ctx.save(); ctx.strokeStyle = '#D5DEEA'; ctx.strokeRect(o.x, o.y, o.w, o.h); ctx.restore(); }
}
function drawObj(ctx, o, dark) {
  switch (o.t) {
    case 'stroke': return drawStroke(ctx, o, dark);
    case 'shape': return drawShape(ctx, o, dark);
    case 'vec': return drawVec(ctx, o, dark);
    case 'axes': return drawAxes(ctx, o, dark);
    case 'stamp': return drawStamp(ctx, o, dark);
    case 'text': return drawText(ctx, o, dark);
    case 'img': return drawImg(ctx, o);
  }
}
function renderPage(ctx, pg, k, n, brand) {
  ctx.save(); ctx.setTransform(k, 0, 0, k, 0, 0);
  drawBg(ctx, pg.bg);
  const dark = !!(BG[pg.bg] || {}).dark;
  for (const o of pg.objs) drawObj(ctx, o, dark);
  if (pg.title) drawTitle(ctx, pg.title);
  if (brand) drawBrand(ctx, dark, n);
  ctx.restore();
}
function redraw() {
  if (!doc) return;
  bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, cBase.width, cBase.height);
  renderPage(bx, page(), scale, doc.pages.length > 1 ? doc.cur + 1 : 0, doc.brand !== false);
  drawLive();
}

/* ---------- geometry ---------- */
function bbox(o) {
  switch (o.t) {
    case 'stroke': { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of o.pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } const m = o.lw / 2; return { x: a - m, y: b - m, w: c - a + 2 * m, h: d - b + 2 * m }; }
    case 'shape': case 'vec': case 'axes': { const m = o.t === 'axes' ? 0 : o.lw + 6; return { x: Math.min(o.x1, o.x2) - m, y: Math.min(o.y1, o.y2) - m, w: Math.abs(o.x2 - o.x1) + 2 * m, h: Math.abs(o.y2 - o.y1) + 2 * m }; }
    case 'stamp': case 'img': return { x: o.x, y: o.y, w: o.w, h: o.h };
    case 'text': { const L = textLayout(o); return { x: o.m ? o.x : o.x - L.w, y: o.y, w: L.w, h: L.h }; }
  }
  return { x: 0, y: 0, w: 0, h: 0 };
}
function segDist(px, py, ax, ay, bx_, by) {
  const dx = bx_ - ax, dy = by - ay, l = dx * dx + dy * dy;
  let t = l ? ((px - ax) * dx + (py - ay) * dy) / l : 0; t = clamp(t, 0, 1);
  return Math.hypot(px - ax - t * dx, py - ay - t * dy);
}
function hit(o, x, y, r = 8) {
  if (o.t === 'stroke') {
    const p = o.pts, rr = r + o.lw / 2;
    if (p.length === 1) return Math.hypot(x - p[0][0], y - p[0][1]) < rr;
    for (let i = 1; i < p.length; i++) if (segDist(x, y, p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]) < rr) return true;
    return false;
  }
  if (o.t === 'shape' && (o.k === 'line' || o.k === 'arrow' || o.k === 'darrow')) return segDist(x, y, o.x1, o.y1, o.x2, o.y2) < r + o.lw;
  if (o.t === 'vec') return segDist(x, y, o.x1, o.y1, o.x2, o.y2) < r + o.lw + 6;
  const b = bbox(o);
  return x > b.x - r && x < b.x + b.w + r && y > b.y - r && y < b.y + b.h + r;
}
function pick(x, y) { const ob = page().objs; for (let i = ob.length - 1; i >= 0; i--) if (hit(ob[i], x, y, 10)) return ob[i]; return null; }
function mapObj(o, f, k) {
  if (o.pts) o.pts.forEach(p => { const q = f(p[0], p[1]); p[0] = r1(q[0]); p[1] = r1(q[1]); });
  if ('x1' in o) { const a = f(o.x1, o.y1), b = f(o.x2, o.y2); o.x1 = a[0]; o.y1 = a[1]; o.x2 = b[0]; o.y2 = b[1]; }
  if (o.t === 'stamp' || o.t === 'img') { const a = f(o.x, o.y), b = f(o.x + o.w, o.y + o.h); o.x = a[0]; o.y = a[1]; o.w = b[0] - a[0]; o.h = b[1] - a[1]; }
  if (o.t === 'text') { const a = f(o.x, o.y); o.x = a[0]; o.y = a[1]; if (k) o.size = clamp(o.size * k, 10, 300); }
}
const moveObj = (o, dx, dy) => mapObj(o, (x, y) => [x + dx, y + dy]);

/* =====================================================================
   Canvas sizing
   ===================================================================== */
function fit() {
  const st = $('stage'), cs = getComputedStyle(st);
  const aw = st.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const ah = st.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  let w = Math.min(aw, ah * W / H), h = w * H / W;
  w = Math.floor(w); h = Math.floor(h);
  const sh = $('sheet'); sh.style.width = w + 'px'; sh.style.height = h + 'px';
  dpr = Math.min(window.devicePixelRatio || 1, 2.5);
  for (const c of [cBase, cLive]) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
  scale = (w * dpr) / W;
  redraw();
}
new ResizeObserver(fit).observe($('stage'));

/* =====================================================================
   Live layer: preview, selection, laser, eraser cursor
   ===================================================================== */
let rafOn = false;
function drawLive() {
  lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, cLive.width, cLive.height);
  lx.setTransform(scale, 0, 0, scale, 0, 0);
  const dark = !!(BG[page().bg] || {}).dark;
  if (act && act.o && act.type !== 'move' && act.type !== 'resize') drawObj(lx, act.o, dark);
  if (act && act.type === 'stampdrag' && act.o) drawObj(lx, act.o, dark);
  if (act && (act.type === 'vec' || (act.type === 'shape' && /line|arrow|arc/.test(act.o.k)))) {
    const g = vecGeom(act.o), len = Math.hypot(g.dx, g.dy);
    if (len > 10) {
      const sh = g.dx >= 0 ? Math.abs(g.deg > 180 ? 360 - g.deg : g.deg) : Math.abs(180 - g.deg);
      const t = `${Math.round(sh)}°`;
      lx.save(); lx.font = '600 20px "IBM Plex Mono",monospace'; const tw = lx.measureText(t).width + 16;
      lx.fillStyle = 'rgba(15,30,70,.85)'; roundRect(lx, act.o.x2 + 14, act.o.y2 + 14, tw, 32, 8); lx.fill();
      lx.fillStyle = '#fff'; lx.textBaseline = 'middle'; lx.fillText(t, act.o.x2 + 22, act.o.y2 + 31); lx.restore();
    }
  }
  if (sel && page().objs.includes(sel)) {
    const b = bbox(sel);
    lx.save(); lx.strokeStyle = '#0D9488'; lx.lineWidth = 2 / (scale / dpr) * 0.9; lx.setLineDash([8, 6]);
    lx.strokeRect(b.x - 8, b.y - 8, b.w + 16, b.h + 16); lx.setLineDash([]);
    lx.fillStyle = '#fff'; lx.lineWidth = 3; lx.beginPath(); lx.arc(b.x + b.w + 8, b.y + b.h + 8, 13, 0, 7); lx.fill(); lx.stroke();
    lx.restore();
  }
  if (tool === 'eraser' && hover) {
    lx.save(); lx.strokeStyle = dark ? '#fff' : '#55657E'; lx.lineWidth = 1.5; lx.setLineDash([4, 4]);
    lx.beginPath(); lx.arc(hover.x, hover.y, SIZES.eraser[sizeIx], 0, 7); lx.stroke(); lx.restore();
  }
  if (laser.length) {
    const now = performance.now();
    while (laser.length && now - laser[0].t > 650) laser.shift();
    lx.save(); lx.lineCap = 'round'; lx.lineJoin = 'round';
    for (let i = 1; i < laser.length; i++) {
      const a = laser[i - 1], b = laser[i], f = 1 - (now - b.t) / 650;
      lx.strokeStyle = `rgba(192,57,43,${0.25 * f})`; lx.lineWidth = 22 * f + 4; lx.beginPath(); lx.moveTo(a.x, a.y); lx.lineTo(b.x, b.y); lx.stroke();
      lx.strokeStyle = `rgba(255,90,70,${f})`; lx.lineWidth = 6 * f + 2; lx.beginPath(); lx.moveTo(a.x, a.y); lx.lineTo(b.x, b.y); lx.stroke();
    }
    const L = laser[laser.length - 1];
    if (L) { lx.fillStyle = '#FF5A46'; lx.shadowColor = '#FF5A46'; lx.shadowBlur = 18; lx.beginPath(); lx.arc(L.x, L.y, 8, 0, 7); lx.fill(); }
    lx.restore();
    if (!rafOn) { rafOn = true; requestAnimationFrame(() => { rafOn = false; drawLive(); }); }
  }
}

/* =====================================================================
   Pointer input (mouse, touch, stylus) with palm rejection
   ===================================================================== */
function pos(e) { const r = cLive.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
const pressure = e => e.pointerType === 'pen' ? (e.pressure > 0 ? e.pressure : 0.5) : 0.5;
function snapEnd(x1, y1, x2, y2, shift) {
  const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy); if (len < 4) return [x2, y2];
  let a = Math.atan2(dy, dx), deg = a * 180 / Math.PI;
  const stepDeg = shift ? 15 : 0;
  if (stepDeg) deg = Math.round(deg / stepDeg) * stepDeg;
  else { const n = Math.round(deg / 45) * 45; if (Math.abs(deg - n) < 3 && n % 90 === 0) deg = n; else deg = Math.round(deg); }
  a = deg * Math.PI / 180; return [x1 + len * Math.cos(a), y1 + len * Math.sin(a)];
}
let activePointer = null;
cLive.addEventListener('contextmenu', e => e.preventDefault());
cLive.addEventListener('pointerdown', e => {
  if (e.pointerType === 'pen' && !penSeen) { penSeen = true; $('penOnlyWrap').hidden = false; $('penOnly').checked = true; }
  if (e.pointerType === 'touch' && penSeen && $('penOnly').checked) return;
  if (activePointer !== null) return;
  if (e.button > 0 && e.pointerType === 'mouse') return;
  e.preventDefault();
  activePointer = e.pointerId; try { cLive.setPointerCapture(e.pointerId); } catch (_) {}
  const p = pos(e);
  start(p, e);
  drawLive();
});
cLive.addEventListener('pointermove', e => {
  if (activePointer === null) {
    if (e.pointerType !== 'touch') { hover = pos(e); if (tool === 'eraser') drawLive(); if (tool === 'laser') { laser.push({ ...hover, t: performance.now() }); drawLive(); } if (tool === 'select') setCursor(); }
    return;
  }
  if (e.pointerId !== activePointer) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
  for (const ev of (evs.length ? evs : [e])) move(pos(ev), ev);
  hover = pos(e);
  drawLive();
});
const endPtr = e => { if (e.pointerId !== activePointer) return; activePointer = null; end(pos(e), e); drawLive(); };
cLive.addEventListener('pointerup', endPtr);
cLive.addEventListener('pointercancel', endPtr);
cLive.addEventListener('pointerleave', () => { if (activePointer === null) { hover = null; drawLive(); } });
cLive.addEventListener('dblclick', e => { const o = pick(pos(e).x, pos(e).y); if (o && o.t === 'text') openText(o); });

function setCursor() {
  let c = 'c-select';
  if (tool === 'select' && hover) {
    if (sel && onHandle(hover)) c = 'c-resize'; else if (pick(hover.x, hover.y)) c = 'c-move';
  } else if (tool === 'text') c = 'c-text'; else if (tool === 'laser' || tool === 'eraser') c = 'c-none'; else c = '';
  cLive.className = c;
}
function onHandle(p) { if (!sel) return false; const b = bbox(sel); return Math.hypot(p.x - (b.x + b.w + 8), p.y - (b.y + b.h + 8)) < 24; }

function start(p, e) {
  const lw = SIZES.pen[sizeIx];
  switch (tool) {
    case 'pen': case 'hl': {
      const hl = tool === 'hl';
      act = { type: 'stroke', o: { t: 'stroke', c: color, lw: hl ? SIZES.hl[sizeIx] : lw, pts: [[r1(p.x), r1(p.y), pressure(e)]] } };
      if (hl) act.o.hl = true; else if (e.pointerType === 'pen') act.o.pr = true;
      break;
    }
    case 'eraser': act = { type: 'erase', before: snap(), changed: false, last: p }; eraseAt(p); break;
    case 'laser': act = { type: 'laser' }; laser.push({ ...p, t: performance.now() }); break;
    case 'shape': act = { type: 'shape', o: { t: 'shape', k: shapeKind, x1: p.x, y1: p.y, x2: p.x, y2: p.y, c: color, lw, dash: $('oDash').checked, fill: $('oFill').checked } }; break;
    case 'vec': act = { type: 'vec', o: { t: 'vec', x1: p.x, y1: p.y, x2: p.x, y2: p.y, c: color, lw: Math.max(3, lw), label: $('vLabel').value.trim(), comp: $('vComp').checked, ang: $('vAng').checked, deg: $('vDeg').checked } }; break;
    case 'axes': act = { type: 'axes', o: { t: 'axes', x1: p.x, y1: p.y, x2: p.x, y2: p.y, c: color, lw: Math.max(2.5, lw * 0.8), xl: $('aX').value, yl: $('aY').value, grid: $('aGrid').checked, quad: $('aQuad').checked } }; break;
    case 'stamp': act = { type: 'stampdrag', p0: p, o: null }; break;
    case 'text': { const o = pick(p.x, p.y); if (o && o.t === 'text') openText(o); else openText(null, p); act = null; break; }
    case 'select': {
      if (sel && onHandle(p)) { act = { type: 'resize', before: snap(), b0: bbox(sel), o0: cloneObj(sel) }; break; }
      const o = pick(p.x, p.y);
      sel = o; showOpts();
      if (o) act = { type: 'move', before: snap(), last: p, moved: false };
      break;
    }
  }
}
function move(p, e) {
  if (!act) return;
  switch (act.type) {
    case 'stroke': {
      const pts = act.o.pts, L = pts[pts.length - 1];
      if (Math.hypot(p.x - L[0], p.y - L[1]) < 1.2) return;
      pts.push([r1(p.x), r1(p.y), Math.round(pressure(e) * 100) / 100]); break;
    }
    case 'erase': {
      const d = Math.hypot(p.x - act.last.x, p.y - act.last.y), r = SIZES.eraser[sizeIx], n = Math.ceil(d / (r * 0.5));
      for (let i = 1; i <= n; i++) eraseAt({ x: act.last.x + (p.x - act.last.x) * i / n, y: act.last.y + (p.y - act.last.y) * i / n });
      act.last = p; break;
    }
    case 'laser': laser.push({ ...p, t: performance.now() }); break;
    case 'shape': case 'vec': {
      let [x2, y2] = [p.x, p.y];
      if (act.type === 'vec' || /line|arrow|arc/.test(act.o.k)) [x2, y2] = snapEnd(act.o.x1, act.o.y1, p.x, p.y, e.shiftKey);
      else if (e.shiftKey) { const s = Math.max(Math.abs(p.x - act.o.x1), Math.abs(p.y - act.o.y1)); x2 = act.o.x1 + Math.sign(p.x - act.o.x1) * s; y2 = act.o.y1 + Math.sign(p.y - act.o.y1) * s; }
      act.o.x2 = x2; act.o.y2 = y2; break;
    }
    case 'axes': act.o.x2 = p.x; act.o.y2 = p.y; break;
    case 'stampdrag': {
      const S = STAMPS[stampKind], { x, y } = act.p0;
      if (Math.hypot(p.x - x, p.y - y) < 12) { act.o = null; break; }
      const k = Math.max(Math.abs(p.x - x) / S.sz[0], Math.abs(p.y - y) / S.sz[1], 0.2);
      act.o = { t: 'stamp', k: stampKind, x: Math.min(x, x + Math.sign(p.x - x) * S.sz[0] * k), y: Math.min(y, y + Math.sign(p.y - y) * S.sz[1] * k), w: S.sz[0] * k, h: S.sz[1] * k, rot: 0, c: color, lw: SIZES.pen[sizeIx] * 0.8 + 1.2 };
      break;
    }
    case 'move': { moveObj(sel, p.x - act.last.x, p.y - act.last.y); act.last = p; act.moved = true; redrawBaseOnly(); break; }
    case 'resize': {
      const b = act.b0, o0 = act.o0;
      let sx = Math.max(0.05, (p.x - 8 - b.x) / (b.w || 1)), sy = Math.max(0.05, (p.y - 8 - b.y) / (b.h || 1));
      const uniform = o0.t === 'text' || o0.t === 'img' || o0.t === 'stamp' || o0.t === 'vec';
      if (uniform) sx = sy = Math.max(sx, sy);
      const o = cloneObj(o0);
      mapObj(o, (x, y) => [b.x + (x - b.x) * sx, b.y + (y - b.y) * sy], sx);
      if (o.t === 'text' && !o.m) { // RTL anchor is right edge
        o.x = b.x + b.w * sx;
      }
      const i = page().objs.indexOf(sel); page().objs[i] = o; sel = o; act.changed = true;
      redrawBaseOnly(); break;
    }
  }
}
function end(p) {
  if (!act) return;
  const a = act; act = null;
  switch (a.type) {
    case 'stroke': commit(a.o); break;
    case 'erase': if (a.changed) { pushHist(a.before); changed(); } break;
    case 'shape': case 'vec': if (Math.hypot(a.o.x2 - a.o.x1, a.o.y2 - a.o.y1) > 6) commit(a.o); break;
    case 'axes': {
      const o = a.o;
      if (Math.abs(o.x2 - o.x1) < 40 || Math.abs(o.y2 - o.y1) < 40) { o.x2 = o.x1 + 600; o.y2 = o.y1 + 400; }
      const b = axesBox(o); o.x1 = b.x; o.y1 = b.y; o.x2 = b.x + b.w; o.y2 = b.y + b.h;
      commit(o); break;
    }
    case 'stampdrag': {
      let o = a.o;
      if (!o) { const S = STAMPS[stampKind]; o = { t: 'stamp', k: stampKind, x: a.p0.x - S.sz[0] / 2, y: a.p0.y - S.sz[1] / 2, w: S.sz[0], h: S.sz[1], rot: 0, c: color, lw: SIZES.pen[sizeIx] * 0.8 + 1.2 }; }
      commit(o); break;
    }
    case 'move': if (a.moved) { pushHist(a.before); changed(); } break;
    case 'resize': if (a.changed) { pushHist(a.before); changed(); } break;
  }
}
function commit(o) { pushHist(); page().objs.push(o); changed(); }
function redrawBaseOnly() { bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, cBase.width, cBase.height); renderPage(bx, page(), scale, doc.pages.length > 1 ? doc.cur + 1 : 0, doc.brand !== false); }

function eraseAt(p) {
  const r = SIZES.eraser[sizeIx], ob = page().objs, out = [];
  let ch = false;
  for (const o of ob) {
    if (o.t === 'stroke') {
      const rr = r + o.lw / 2;
      const b = bbox(o); if (p.x < b.x - r || p.x > b.x + b.w + r || p.y < b.y - r || p.y > b.y + b.h + r) { out.push(o); continue; }
      const runs = []; let cur = [], prev = null, cut = false;
      for (const q of o.pts) {
        const gone = Math.hypot(q[0] - p.x, q[1] - p.y) < rr;
        if (gone) { cut = true; if (cur.length) runs.push(cur); cur = []; prev = null; continue; }
        if (prev && segDist(p.x, p.y, prev[0], prev[1], q[0], q[1]) < rr) { cut = true; runs.push(cur); cur = []; }
        cur.push(q); prev = q;
      }
      if (cur.length) runs.push(cur);
      if (!cut) { out.push(o); continue; }
      ch = true;
      for (const run of runs) if (run.length > 1 || (o.pts.length === 1)) out.push({ ...o, pts: run });
    } else if (o.t !== 'img' && hit(o, p.x, p.y, r * 0.6)) { ch = true; }
    else out.push(o);
  }
  if (ch) { page().objs = out; act.changed = true; if (sel && !out.includes(sel)) sel = null; redrawBaseOnly(); }
}

/* =====================================================================
   UI: tools, colors, sizes, options
   ===================================================================== */
function setTool(t) {
  if (t === 'stamp' && tool === 'stamp') { toggleDrawer(); return; }
  tool = t;
  document.querySelectorAll('#rail [data-tool]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === t)));
  if (t !== 'select') sel = null;
  if (t === 'stamp') { buildStampGrid(); $('stampDrawer').hidden = false; } else $('stampDrawer').hidden = true;
  showOpts(); setCursor(); drawLive();
  try { localStorage.setItem('phyb-tool', t); } catch (_) {}
}
document.querySelectorAll('#rail [data-tool]').forEach(b => b.addEventListener('click', () => setTool(b.dataset.tool)));

function showOpts() {
  const t = tool, s = sel;
  const showColors = !['laser', 'eraser'].includes(t) && !(t === 'select' && (!s || s.t === 'img'));
  $('oColors').hidden = !showColors;
  $('oSizes').hidden = ['select', 'laser', 'text', 'stamp'].includes(t) && !(t === 'stamp');
  $('oShape').hidden = t !== 'shape';
  $('oVec').hidden = !(t === 'vec' || (t === 'select' && s && s.t === 'vec'));
  $('oAxes').hidden = !(t === 'axes' || (t === 'select' && s && s.t === 'axes'));
  $('oStamp').hidden = t !== 'stamp';
  $('oText').hidden = t !== 'text';
  $('oSel').hidden = !(t === 'select' && s);
  if (t === 'select' && s) {
    $('sRot').hidden = $('sFlip').hidden = s.t !== 'stamp';
    $('sEdit').hidden = s.t !== 'text';
    if (s.t === 'vec') { $('vLabel').value = s.label || ''; $('vComp').checked = !!s.comp; $('vAng').checked = !!s.ang; $('vDeg').checked = !!s.deg; }
    if (s.t === 'axes') { $('aX').value = s.xl || ''; $('aY').value = s.yl || ''; $('aGrid').checked = !!s.grid; $('aQuad').checked = !!s.quad; }
    if (s.c) markColor(s.c);
  } else markColor(color);
  if (t === 'stamp') $('stampName').textContent = STAMPS[stampKind].name;
  renderSizes();
}
function markColor(c) { document.querySelectorAll('#oColors .sw').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.c === c))); }
Object.keys(COLORS).forEach(k => {
  const b = document.createElement('button'); b.className = 'sw'; b.dataset.c = k; b.title = COLORS[k][2]; b.style.background = COLORS[k][0];
  b.addEventListener('click', () => {
    if (tool === 'select' && sel && sel.c) { pushHist(); sel.c = k; changed(); markColor(k); return; }
    color = k; markColor(k); try { localStorage.setItem('phyb-color', k); } catch (_) {}
  });
  $('oColors').appendChild(b);
});
function renderSizes() {
  const box = $('oSizes'); box.innerHTML = '';
  const arr = tool === 'hl' ? [8, 13, 18] : tool === 'eraser' ? [8, 14, 22] : [5, 9, 14];
  arr.forEach((d, i) => {
    const b = document.createElement('button'); b.className = 'sz'; b.title = ['رفيع', 'متوسط', 'تقيل'][i];
    b.innerHTML = `<i style="width:${d}px;height:${d}px"></i>`; b.setAttribute('aria-pressed', String(i === sizeIx));
    b.addEventListener('click', () => { sizeIx = i; renderSizes(); drawLive(); });
    box.appendChild(b);
  });
}
document.querySelectorAll('#oShape [data-shape]').forEach(b => b.addEventListener('click', () => { shapeKind = b.dataset.shape; markShape(); }));
function markShape() { document.querySelectorAll('#oShape [data-shape]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shape === shapeKind))); }
markShape();

// vector & axes options also edit the selected object
function bindOpt(ids, type, apply) {
  ids.forEach(id => $(id).addEventListener(id === 'vLabel' || id === 'aX' || id === 'aY' ? 'change' : 'input', () => {
    if (tool === 'select' && sel && sel.t === type) { pushHist(); apply(sel); changed(); }
  }));
}
bindOpt(['vLabel', 'vComp', 'vAng', 'vDeg'], 'vec', o => { o.label = $('vLabel').value.trim(); o.comp = $('vComp').checked; o.ang = $('vAng').checked; o.deg = $('vDeg').checked; });
bindOpt(['aX', 'aY', 'aGrid', 'aQuad'], 'axes', o => { o.xl = $('aX').value; o.yl = $('aY').value; o.grid = $('aGrid').checked; o.quad = $('aQuad').checked; });

/* selection actions */
$('sDel').addEventListener('click', delSel);
function delSel() { if (!sel) return; pushHist(); page().objs = page().objs.filter(o => o !== sel); sel = null; changed(); }
$('sDup').addEventListener('click', dupSel);
function dupSel() { if (!sel) return; pushHist(); const o = cloneObj(sel); moveObj(o, 30, 30); page().objs.push(o); sel = o; changed(); }
$('sFront').addEventListener('click', () => { if (!sel) return; pushHist(); page().objs = page().objs.filter(o => o !== sel).concat([sel]); changed(); });
$('sRot').addEventListener('click', () => { if (!sel || sel.t !== 'stamp') return; pushHist(); const cx = sel.x + sel.w / 2, cy = sel.y + sel.h / 2; [sel.w, sel.h] = [sel.h, sel.w]; sel.x = cx - sel.w / 2; sel.y = cy - sel.h / 2; sel.rot = ((sel.rot || 0) + 1) % 4; changed(); });
$('sFlip').addEventListener('click', () => { if (!sel || sel.t !== 'stamp') return; pushHist(); sel.flip = !sel.flip; changed(); });
$('sEdit').addEventListener('click', () => { if (sel && sel.t === 'text') openText(sel); });

/* =====================================================================
   Stamps drawer
   ===================================================================== */
function stampThumb(k) {
  const S = STAMPS[k], c = document.createElement('canvas'), cw = 184, ch = 112; c.width = cw; c.height = ch;
  const x = c.getContext('2d'), sc = Math.min((cw - 24) / S.sz[0], (ch - 30) / S.sz[1], 1.3);
  const w = S.sz[0] * sc, h = S.sz[1] * sc;
  x.translate((cw - w) / 2, (ch - h) / 2); x.strokeStyle = x.fillStyle = '#0F1E46'; x.lineWidth = 3; x.lineCap = 'round'; x.lineJoin = 'round';
  S.d(x, w, h, {}); return c;
}
function buildStampGrid() {
  const g = $('stampGrid'); g.innerHTML = '';
  document.querySelectorAll('#stampDrawer [data-cat]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.cat === stampCat)));
  for (const k in STAMPS) {
    if (STAMPS[k].cat !== stampCat) continue;
    const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-pressed', String(k === stampKind));
    b.appendChild(stampThumb(k)); b.insertAdjacentHTML('beforeend', `<span>${STAMPS[k].name}</span>`);
    b.addEventListener('click', () => { stampKind = k; $('stampDrawer').hidden = true; showOpts(); toast('دوس على السبورة عشان تحط: ' + STAMPS[k].name); });
    g.appendChild(b);
  }
}
document.querySelectorAll('#stampDrawer [data-cat]').forEach(b => b.addEventListener('click', () => { stampCat = b.dataset.cat; buildStampGrid(); }));
function toggleDrawer() { const d = $('stampDrawer'); if (d.hidden) buildStampGrid(); d.hidden = !d.hidden; }
$('stampOpen').addEventListener('click', toggleDrawer);
document.querySelectorAll('[data-close]').forEach(b => b.addEventListener('click', () => { $(b.dataset.close).hidden = true; }));
document.querySelectorAll('.bd-modal').forEach(m => m.addEventListener('pointerdown', e => { if (e.target === m && m.id !== 'textDlg') m.hidden = true; }));

/* =====================================================================
   Text & equations editor
   ===================================================================== */
let tEdit = null, tMath = false;
const SYMS = [
  ['x²', '^{2}'], ['xₙ', '_{}'], ['a/b', '\\frac{}{}'], ['√', '\\sqrt{}'], ['→F', '\\vec{}'],
  ['θ', '\\theta '], ['λ', '\\lambda '], ['Δ', '\\Delta '], ['Ω', '\\Omega '], ['μ', '\\mu '], ['π', '\\pi '], ['α', '\\alpha '], ['ω', '\\omega '], ['ρ', '\\rho '], ['ε', '\\varepsilon '], ['Φ', '\\Phi '], ['φ', '\\phi '], ['ν', '\\nu '],
  ['×', '\\times '], ['·', '\\cdot '], ['±', '\\pm '], ['→', '\\to '], ['≈', '\\approx '], ['∝', '\\propto '], ['°', '^{\\circ}'], ['≠', '\\neq '], ['≤', '\\leq '], ['≥', '\\geq '], ['∞', '\\infty '], ['sin', '\\sin '], ['cos', '\\cos '], ['tan', '\\tan '], ['10ⁿ', '\\times 10^{}'], ['$…$', '$$']
];
SYMS.forEach(([l, ins]) => {
  const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.title = ins.trim();
  b.addEventListener('click', () => {
    const ta = $('tInput'), s = ta.selectionStart, e = ta.selectionEnd, v = ta.value;
    let add = ins;
    if (!tMath && ins !== '$$' && !inDollar(v, s)) add = '$' + ins + '$';
    ta.value = v.slice(0, s) + add + v.slice(e);
    const br = add.indexOf('{}') >= 0 ? add.indexOf('{}') + 1 : add === '$$' ? 1 : add.length;
    ta.focus(); ta.selectionStart = ta.selectionEnd = s + br; tPreview();
  });
  $('tSyms').appendChild(b);
});
function inDollar(v, pos) { return ((v.slice(0, pos).match(/\$/g) || []).length % 2) === 1; }
function setMathMode(m) { tMath = m; $('tModeText').setAttribute('aria-pressed', String(!m)); $('tModeMath').setAttribute('aria-pressed', String(m)); $('tInput').classList.toggle('math', m); $('tInput').dir = m ? 'ltr' : 'auto'; tPreview(); }
$('tModeText').addEventListener('click', () => setMathMode(false));
$('tModeMath').addEventListener('click', () => setMathMode(true));
function openText(o, p) {
  tEdit = o ? { o } : { p };
  $('tInput').value = o ? o.s : '';
  $('tSize').value = String(o ? closestSize(o.size) : 38);
  setMathMode(o ? !!o.m : false);
  $('textDlg').hidden = false; setTimeout(() => $('tInput').focus(), 30);
}
function closestSize(s) { return [28, 38, 52, 72].reduce((a, b) => Math.abs(b - s) < Math.abs(a - s) ? b : a); }
function tPreview() {
  const s = $('tInput').value, cv = $('tPrev');
  const o = { t: 'text', s: s || ' ', size: +$('tSize').value, c: (tEdit && tEdit.o && tEdit.o.c) || color, m: tMath, x: 0, y: 0 };
  const L = textLayout(o), k = Math.min(1, 640 / Math.max(L.w, 1));
  const r = window.devicePixelRatio || 1;
  cv.width = Math.max(10, (L.w * k + 20) * r); cv.height = Math.max(10, (L.h * k + 12) * r);
  cv.style.width = (cv.width / r) + 'px'; cv.style.height = (cv.height / r) + 'px';
  const x = cv.getContext('2d'); x.setTransform(r * k, 0, 0, r * k, 0, 0);
  o.x = o.m ? 10 / k : L.w + 10 / k; o.y = 6 / k; drawText(x, o, false);
}
$('tInput').addEventListener('input', tPreview);
$('tSize').addEventListener('change', tPreview);
$('tInput').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); textOk(); } if (e.key === 'Escape') $('textDlg').hidden = true; });
$('tOk').addEventListener('click', textOk);
$('tCancel').addEventListener('click', () => { $('textDlg').hidden = true; });
function textOk() {
  const s = $('tInput').value.replace(/\s+$/, ''), size = +$('tSize').value;
  $('textDlg').hidden = true;
  if (!tEdit) return;
  if (tEdit.o) {
    pushHist();
    if (!s) { page().objs = page().objs.filter(x => x !== tEdit.o); sel = null; }
    else {
      const o = tEdit.o, b = bbox(o);
      const wasRtl = !o.m; o.s = s; o.size = size; o.m = tMath;
      if (wasRtl && o.m) o.x = b.x; if (!wasRtl && !o.m) o.x = b.x + textLayout(o).w;
    }
    changed();
  } else if (s) {
    const p = tEdit.p, o = { t: 'text', s, size, c: color, m: tMath, x: p.x, y: p.y - size * 0.8 };
    commit(o);
  }
  tEdit = null;
}

/* =====================================================================
   Images (from file, paste, drag & drop)
   ===================================================================== */
$('imgBtn').addEventListener('click', () => $('imgFile').click());
$('imgFile').addEventListener('change', e => { const f = e.target.files[0]; if (f) addImage(f); e.target.value = ''; });
window.addEventListener('paste', e => {
  if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
  for (const it of e.clipboardData.items) if (it.type.startsWith('image/')) { addImage(it.getAsFile()); e.preventDefault(); return; }
});
$('stage').addEventListener('dragover', e => e.preventDefault());
$('stage').addEventListener('drop', e => { e.preventDefault(); const f = [...e.dataTransfer.files].find(f => f.type.startsWith('image/')); if (f) addImage(f); });
function addImage(file) {
  const url = URL.createObjectURL(file), im = new Image();
  im.onload = () => {
    const mx = 1600, k = Math.min(1, mx / Math.max(im.width, im.height));
    const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; if (file.type !== 'image/png') x.fillRect(0, 0, c.width, c.height);
    x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
    const src = file.type === 'image/png' && file.size < 700000 ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', 0.88);
    const f = Math.min(1, 1000 / c.width, 620 / c.height), w = c.width * f, h = c.height * f;
    const o = { t: 'img', src, x: (W - w) / 2, y: (H - h) / 2, w, h };
    commit(o); setTool('select'); sel = o; showOpts(); drawLive();
  };
  im.onerror = () => toast('الصورة دي مش راضية تفتح');
  im.src = url;
}

/* =====================================================================
   Pages
   ===================================================================== */
function gotoPage(i) { doc.cur = clamp(i, 0, doc.pages.length - 1); sel = null; act = null; changed(true); }
$('pPrev').addEventListener('click', () => gotoPage(doc.cur - 1));
$('pNext').addEventListener('click', () => gotoPage(doc.cur + 1));
$('fPrev').addEventListener('click', () => gotoPage(doc.cur - 1));
$('fNext').addEventListener('click', () => gotoPage(doc.cur + 1));
$('pAdd').addEventListener('click', addPage);
function addPage() { doc.pages.splice(doc.cur + 1, 0, newPage(page().bg)); gotoPage(doc.cur + 1); toast('صفحة جديدة'); }
$('pBg').addEventListener('change', () => { page().bg = $('pBg').value; changed(); });
$('pTitle').addEventListener('input', () => { page().title = $('pTitle').value; changed(); });
$('pClear').addEventListener('click', () => { if (!page().objs.length) return; ask('تمسح كل اللي على الصفحة دي؟ (تقدر ترجعه بزرار التراجع)', () => { pushHist(); page().objs = []; sel = null; changed(); }); });
$('pNum').addEventListener('click', openPages);
function openPages() {
  const g = $('pGrid'); g.innerHTML = '';
  doc.pages.forEach((pg, i) => {
    const d = document.createElement('div'); d.className = 'pg' + (i === doc.cur ? ' on' : '');
    const c = document.createElement('canvas'); c.width = 480; c.height = 270; renderPage(c.getContext('2d'), pg, 480 / W, 0, false);
    c.addEventListener('click', () => { $('pagesDlg').hidden = true; gotoPage(i); });
    d.appendChild(c);
    const bar = document.createElement('div');
    bar.innerHTML = `<span class="num">${i + 1}</span>`;
    const mk = (ic, t, fn, dis) => { const b = document.createElement('button'); b.className = 'ib' + (ic === 'trash' ? ' danger' : ''); b.title = t; b.innerHTML = svg(ic); b.disabled = !!dis; b.addEventListener('click', fn); bar.appendChild(b); };
    mk('chevR', 'قدّمها', () => { [doc.pages[i - 1], doc.pages[i]] = [doc.pages[i], doc.pages[i - 1]]; if (doc.cur === i) doc.cur--; else if (doc.cur === i - 1) doc.cur++; changed(true); openPages(); }, i === 0);
    mk('chevL', 'أخّرها', () => { [doc.pages[i + 1], doc.pages[i]] = [doc.pages[i], doc.pages[i + 1]]; if (doc.cur === i) doc.cur++; else if (doc.cur === i + 1) doc.cur--; changed(true); openPages(); }, i === doc.pages.length - 1);
    mk('copy', 'نسخة من الصفحة', () => { const np = JSON.parse(JSON.stringify(pg)); np.id = uid(); doc.pages.splice(i + 1, 0, np); changed(true); openPages(); });
    mk('trash', 'امسح الصفحة', () => ask(`تمسح الصفحة ${i + 1}؟`, () => { if (doc.pages.length === 1) { doc.pages[0] = newPage(pg.bg); } else doc.pages.splice(i, 1); doc.cur = clamp(doc.cur >= i && doc.cur > 0 ? doc.cur - (doc.cur > i || doc.cur === doc.pages.length ? 1 : 0) : doc.cur, 0, doc.pages.length - 1); changed(true); openPages(); }));
    d.appendChild(bar); g.appendChild(d);
  });
  $('pagesDlg').hidden = false;
}

/* =====================================================================
   Save (IndexedDB), files, export
   ===================================================================== */
const DB = {
  db: null,
  open() { return new Promise((res, rej) => { const r = indexedDB.open('phy100-board', 1); r.onupgradeneeded = () => r.result.createObjectStore('boards', { keyPath: 'id' }); r.onsuccess = () => { this.db = r.result; res(); }; r.onerror = () => rej(r.error); }); },
  req(mode, fn) { return new Promise((res, rej) => { const q = fn(this.db.transaction('boards', mode).objectStore('boards')); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); },
  put(v) { return this.req('readwrite', s => s.put(v)); },
  get(id) { return this.req('readonly', s => s.get(id)); },
  all() { return this.req('readonly', s => s.getAll()); },
  del(id) { return this.req('readwrite', s => s.delete(id)); }
};
let saveT = 0, memOnly = false;
function serial() { return { id: doc.id, name: doc.name, updated: Date.now(), brand: doc.brand, cur: doc.cur, pages: doc.pages.map(p => ({ id: p.id, bg: p.bg, title: p.title, objs: p.objs })) }; }
function scheduleSave() {
  clearTimeout(saveT);
  saveT = setTimeout(async () => {
    if (memOnly) return;
    try { await DB.put(serial()); localStorage.setItem('phyb-last', doc.id); }
    catch (e) { toast('مش قادر أحفظ على الجهاز. نزّل السبورة كملف من «سبوراتي».'); }
  }, 600);
}
function changed(pageSwitch) {
  if (pageSwitch) { $('pBg').value = page().bg; $('pTitle').value = page().title || ''; }
  $('pCur').textContent = doc.cur + 1; $('pTot').textContent = doc.pages.length;
  $('fNum').textContent = `${doc.cur + 1}/${doc.pages.length}`;
  $('pPrev').disabled = $('fPrev').disabled = doc.cur === 0;
  $('pNext').disabled = $('fNext').disabled = doc.cur === doc.pages.length - 1;
  if (sel && !page().objs.includes(sel)) sel = null;
  updUndo(); showOpts(); redraw(); scheduleSave();
}
function freshDoc(name) { return { id: uid(), name: name || 'سبورة ' + new Date().toLocaleDateString('ar-EG', { day: 'numeric', month: 'long' }), brand: true, cur: 0, pages: [newPage('grid')] }; }
function loadDoc(d) {
  doc = { id: d.id || uid(), name: d.name || 'سبورة', brand: d.brand !== false, cur: clamp(d.cur || 0, 0, Math.max(0, (d.pages || []).length - 1)), pages: (d.pages && d.pages.length ? d.pages : [newPage()]).map(p => ({ id: p.id || uid(), bg: p.bg || 'grid', title: p.title || '', objs: Array.isArray(p.objs) ? p.objs : [] })) };
  hist.clear(); sel = null; $('bName').value = doc.name; $('eBrand').checked = doc.brand; changed(true);
}
$('bName').addEventListener('input', () => { doc.name = $('bName').value.trim() || 'سبورة'; scheduleSave(); });

$('mFiles').addEventListener('click', openFiles);
async function openFiles() {
  const ul = $('fList'); ul.innerHTML = '';
  let all = []; try { all = memOnly ? [] : await DB.all(); } catch (_) {}
  if (!all.find(b => b.id === doc.id)) all.push(serial());
  all.sort((a, b) => (b.updated || 0) - (a.updated || 0));
  for (const b of all) {
    const li = document.createElement('li'); if (b.id === doc.id) li.className = 'on';
    const dt = b.updated ? new Date(b.updated).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' }) : '';
    li.innerHTML = `<div class="fn"><b></b><small>${b.pages.length} صفحة · ${dt}</small></div>`;
    li.querySelector('b').textContent = b.name;
    li.querySelector('.fn').addEventListener('click', async () => { await flush(); loadDoc(b); $('filesDlg').hidden = true; });
    const del = document.createElement('button'); del.className = 'ib danger'; del.title = 'امسح السبورة'; del.innerHTML = svg('trash');
    del.addEventListener('click', () => ask(`تمسح «${b.name}» نهائي؟`, async () => { try { await DB.del(b.id); } catch (_) {} if (b.id === doc.id) loadDoc(freshDoc()); openFiles(); }));
    li.appendChild(del); ul.appendChild(li);
  }
  $('filesDlg').hidden = false;
}
async function flush() { clearTimeout(saveT); if (!memOnly) try { await DB.put(serial()); } catch (_) {} }
$('fNew').addEventListener('click', async () => { await flush(); loadDoc(freshDoc()); $('filesDlg').hidden = true; toast('سبورة جديدة'); });
$('fSave').addEventListener('click', () => { download(new Blob([JSON.stringify(serial())], { type: 'application/json' }), safeName(doc.name) + '.board.json'); });
$('fOpen').addEventListener('click', () => $('boardFile').click());
$('boardFile').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try { const d = JSON.parse(await f.text()); if (!d.pages) throw 0; await flush(); d.id = uid(); loadDoc(d); $('filesDlg').hidden = true; toast('اتفتحت: ' + doc.name); }
  catch (_) { toast('الملف ده مش ملف سبورة'); }
});
const safeName = s => (s || 'سبورة').replace(/[\\/:*?"<>|]+/g, '-').slice(0, 60);
function download(blob, name) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }

$('mExport').addEventListener('click', () => { $('expDlg').hidden = false; });
$('eBrand').addEventListener('change', () => { doc.brand = $('eBrand').checked; changed(); });
function renderToCanvas(pg, n, k) { const c = document.createElement('canvas'); c.width = Math.round(W * k); c.height = Math.round(H * k); renderPage(c.getContext('2d'), pg, k, n, doc.brand !== false); return c; }
$('ePng').addEventListener('click', () => {
  const c = renderToCanvas(page(), doc.pages.length > 1 ? doc.cur + 1 : 0, 1.5);
  c.toBlob(b => download(b, `${safeName(doc.name)}-${doc.cur + 1}.png`), 'image/png');
  $('expDlg').hidden = true;
});
$('ePdf').addEventListener('click', async () => {
  toast('بجهّز الـ PDF…');
  await new Promise(r => setTimeout(r, 30));
  const imgs = doc.pages.map((pg, i) => {
    const c = renderToCanvas(pg, doc.pages.length > 1 ? i + 1 : 0, 1.25);
    const b64 = c.toDataURL('image/jpeg', 0.9).split(',')[1], bin = atob(b64), u = new Uint8Array(bin.length);
    for (let j = 0; j < bin.length; j++) u[j] = bin.charCodeAt(j);
    return { u, w: c.width, h: c.height };
  });
  download(makePdf(imgs), safeName(doc.name) + '.pdf');
  $('expDlg').hidden = true; toast('الـ PDF نزل');
});
/* minimal PDF writer: one JPEG per landscape page, no libraries */
function makePdf(imgs) {
  const enc = new TextEncoder(), chunks = [], offs = [];
  let len = 0;
  const put = x => { const b = typeof x === 'string' ? enc.encode(x) : x; chunks.push(b); len += b.length; };
  const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put('\nendobj\n'); };
  put('%PDF-1.4\n'); put(new Uint8Array([37, 226, 227, 207, 211, 10]));
  const PW = 842, PH = +(842 * H / W).toFixed(2), n = imgs.length;
  const kids = imgs.map((_, i) => `${3 + i * 3} 0 R`).join(' ');
  obj(1, () => put('<< /Type /Catalog /Pages 2 0 R >>'));
  obj(2, () => put(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
  imgs.forEach((im, i) => {
    const p = 3 + i * 3, c = p + 1, x = p + 2, cs = `q ${PW} 0 0 ${PH} 0 0 cm /Im0 Do Q`;
    obj(p, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW} ${PH}] /Resources << /XObject << /Im0 ${x} 0 R >> >> /Contents ${c} 0 R >>`));
    obj(c, () => { put(`<< /Length ${cs.length} >>\nstream\n`); put(cs); put('\nendstream'); });
    obj(x, () => { put(`<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.u.length} >>\nstream\n`); put(im.u); put('\nendstream'); });
  });
  const total = 3 + n * 3, xref = len;
  let t = `xref\n0 ${total}\n0000000000 65535 f \n`;
  for (let i = 1; i < total; i++) t += String(offs[i]).padStart(10, '0') + ' 00000 n \n';
  put(t); put(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(chunks, { type: 'application/pdf' });
}

/* =====================================================================
   Fullscreen, keyboard, small helpers
   ===================================================================== */
function toggleFull() {
  const app = document.documentElement;
  if (document.fullscreenElement || document.webkitFullscreenElement) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
  const rq = app.requestFullscreen || app.webkitRequestFullscreen;
  if (rq) rq.call(app).catch(() => document.body.classList.toggle('full'));
  else document.body.classList.toggle('full');
}
const onFs = () => { document.body.classList.toggle('full', !!(document.fullscreenElement || document.webkitFullscreenElement)); };
document.addEventListener('fullscreenchange', onFs); document.addEventListener('webkitfullscreenchange', onFs);
$('mFull').addEventListener('click', toggleFull);
$('fExit').addEventListener('click', () => { if (document.fullscreenElement || document.webkitFullscreenElement) toggleFull(); else document.body.classList.remove('full'); });
$('fUndo').addEventListener('click', undo);
$('uUndo').addEventListener('click', undo);
$('uRedo').addEventListener('click', redo);

const KEYS = { v: 'select', p: 'pen', h: 'hl', e: 'eraser', l: 'laser', t: 'text', s: 'shape', a: 'vec', g: 'axes', r: 'stamp' };
window.addEventListener('keydown', e => {
  const tag = document.activeElement && document.activeElement.tagName;
  if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
  if (!$('textDlg').hidden) return;
  const k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
  if (mod && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if (mod && k === 'y') { e.preventDefault(); redo(); return; }
  if (mod && k === 'd') { e.preventDefault(); dupSel(); return; }
  if (mod) return;
  if (e.key === 'Delete' || e.key === 'Backspace') { if (sel) { e.preventDefault(); delSel(); } return; }
  if (e.key === 'Escape') { document.querySelectorAll('.bd-modal,.bd-drawer').forEach(m => m.hidden = true); sel = null; showOpts(); drawLive(); return; }
  if (e.key === 'PageDown' || e.key === 'ArrowDown' || (e.key === ' ' && document.body.classList.contains('full'))) { e.preventDefault(); if (doc.cur === doc.pages.length - 1 && e.key !== 'ArrowDown') return; gotoPage(doc.cur + 1); return; }
  if (e.key === 'PageUp' || e.key === 'ArrowUp') { e.preventDefault(); gotoPage(doc.cur - 1); return; }
  if (k === 'f') { toggleFull(); return; }
  if (k === 'n') { addPage(); return; }
  if (KEYS[k]) setTool(KEYS[k]);
  if (/^[1-6]$/.test(e.key)) { const c = Object.keys(COLORS)[+e.key - 1]; color = c; markColor(c); }
});
let toastT = 0;
function toast(m) { const t = $('toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2200); }
let askFn = null;
function ask(m, fn) { $('askText').textContent = m; askFn = fn; $('askDlg').hidden = false; }
$('askYes').addEventListener('click', () => { $('askDlg').hidden = true; const f = askFn; askFn = null; f && f(); });
$('askNo').addEventListener('click', () => { $('askDlg').hidden = true; askFn = null; });
window.addEventListener('beforeunload', () => { if (!memOnly) try { DB.put(serial()); } catch (_) {} });
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

if ('serviceWorker' in navigator && location.protocol === 'https:') window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

/* expose for testing */
window.phyBoard = { get doc() { return doc; }, get sel() { return sel; }, pick: (x, y) => pick(x, y), STAMPS, setTool, gotoPage, makePdf, serial, mparse };

/* =====================================================================
   Boot
   ===================================================================== */
(async function boot() {
  try { const c = localStorage.getItem('phyb-color'); if (c && COLORS[c]) color = c; } catch (_) {}
  try { await DB.open(); } catch (_) { memOnly = true; }
  let d = null;
  if (!memOnly) { try { const id = localStorage.getItem('phyb-last'); if (id) d = await DB.get(id); } catch (_) {} }
  loadDoc(d || freshDoc());
  setTool('pen');
  fit();
  try { await Promise.all(['36px "Amiri"', 'italic 36px "Amiri"', '700 36px "Reem Kufi"', '500 16px "IBM Plex Sans Arabic"', '600 16px "IBM Plex Mono"'].map(f => document.fonts.load(f, 'أحمد الطوخي abc θ 123'))); } catch (_) {}
  mcache.clear(); redraw();
  if (!(d && d.pages)) toast('أهلاً يا أستاذ أحمد. اختار أداة من الجنب وابدأ الشرح.');
})();
})();
