// Petits outils : réglages du panneau, dessin 2D, son
import { COUL } from './monde.js';
const TAU = 2 * Math.PI;
export const $ = (s, r = document) => r.querySelector(s);
export const nb = (x, d = 1) => x.toFixed(d).replace('.', ',').replace('-', '−');
let zone; export const vers = z => { zone = z; z.textContent = ''; };
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
export function curseur({ id: id0, nom, min, max, pas = 0.01, val, fmt, on }) {
  const id = 'dv_' + id0;
  const r = el('div', 'sl', `<label for="${id}">${nom}</label><input id="${id}" type="range" min="${min}" max="${max}" step="${pas}"><output for="${id}"></output>`), i = $('input', r), o = $('output', r);
  const maj = () => { o.textContent = fmt(+i.value); i.setAttribute('aria-valuetext', o.textContent); };
  i.value = val; maj(); i.addEventListener('input', () => { maj(); on(+i.value); }); zone.append(r);
  return { met(v) { i.value = v; maj(); }, el: r, i };
}
export function boutons(liste, cls = '') { const r = el('div', 'btns ' + cls); const b = liste.map(({ nom, on, fort }) => { const x = el('button', fort ? 'pri' : '', nom); x.type = 'button'; if (on) x.addEventListener('click', on); r.append(x); return x; }); zone.append(r); return b; }
export function choix(nom, opts, val, on) { // opts : [[valeur, texte]…]
  const r = el('div', 'seg choix'); r.setAttribute('role', 'group'); r.setAttribute('aria-label', nom);
  const b = opts.map(([v, t]) => { const x = el('button', '', t); x.type = 'button'; x.addEventListener('click', () => { met(v); on(v); }); r.append(x); return [v, x]; });
  const met = v => b.forEach(([w, x]) => { x.setAttribute('aria-pressed', w === v); x.classList.toggle('sel', w === v); }); met(val); zone.append(r); return { met };
}
export function note(h) { const p = el('p', 'note', h); p.setAttribute('aria-live', 'polite'); zone.append(p); return p; }

// --- dessin ---
export function toile(cv) {
  const r = Math.min(2, devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return null;
  if (cv.width !== Math.round(w * r) || cv.height !== Math.round(h * r)) { cv.width = Math.round(w * r); cv.height = Math.round(h * r); }
  const g = cv.getContext('2d'); g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.lineJoin = g.lineCap = 'round'; g._w = w; g._h = h; g._pris = []; return [g, w, h];
}
const boite = (g, s, x, y, a, t) => { const w = g.measureText(s).width, x0 = a === 'center' ? x - w / 2 : a === 'right' ? x - w : x; return [x0 - 2, y - t, x0 + w + 2, y + t * 0.3]; };
/** texte, ramené dans le cadre */
export const mot = (g, s, x, y, c = COUL.sourd, a = 'left', t = 14, gr = 400) => { s = String(s); g.fillStyle = c; g.textAlign = a; g.font = `${gr} ${t}px Barlow, system-ui, sans-serif`; const w = g.measureText(s).width, e = a === 'center' ? w / 2 : a === 'right' ? w : 0; x = Math.max(e + 3, Math.min(g._w - (w - e) - 3, x)); y = Math.max(t, Math.min(g._h - 4, y)); g._pris.push(boite(g, s, x, y, a, t)); g.fillText(s, x, y); };
/** texte facultatif : écrit seulement s'il ne touche aucun autre ; dy : décalages à essayer */
export const motLibre = (g, s, x, y, c, a = 'center', t = 14, gr = 600, dy = [0, -16, 16]) => { s = String(s); g.font = `${gr} ${t}px Barlow, system-ui, sans-serif`; const w = g.measureText(s).width, e = a === 'center' ? w / 2 : a === 'right' ? w : 0, X = Math.max(e + 3, Math.min(g._w - (w - e) - 3, x)); for (const d of dy) { const Y = Math.max(t, Math.min(g._h - 4, y + d)), b = boite(g, s, X, Y, a, t); if (!g._pris.some(p => p[0] < b[2] && p[2] > b[0] && p[1] < b[3] && p[3] > b[1])) { mot(g, s, X, Y, c, a, t, gr); return true; } } return false; };
export const trait = (g, x0, y0, x1, y1, c = 'rgba(179,195,218,.35)', l = 1, d = []) => { g.setLineDash(d); g.strokeStyle = c; g.lineWidth = l; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.setLineDash([]); };
export function courbe(g, n, f, c, l = 2, plein) { // f(k) → [x, y] ; plein = y de base
  g.beginPath(); let a, b; for (let k = 0; k <= n; k++) { const p = f(k); if (!k) a = p; b = p; k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
  g.strokeStyle = c; g.lineWidth = l; g.stroke();
  if (plein != null) { g.lineTo(b[0], plein); g.lineTo(a[0], plein); g.closePath(); g.globalAlpha = 0.18; g.fillStyle = c; g.fill(); g.globalAlpha = 1; }
}
export const point = (g, x, y, c, r = 5) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };

// --- son : on joue vraiment le signal calculé ---
let ctx, src;
export function joue(notes, T2, duree = 2.4) { // notes : [[Hz, amplitude]…]
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); ctx.resume(); tais();
    const n = Math.round(ctx.sampleRate * duree), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), A = notes.reduce((a, x) => a + x[1], 0) || 1;
    for (let k = 0; k < n; k++) { const t = k / ctx.sampleRate; let s = 0; for (const [f, a] of notes) s += a * Math.cos(TAU * f * t); d[k] = 0.35 * s / A * Math.exp(-t / T2) * Math.min(1, t * 200) * Math.min(1, (duree - t) * 30); }
    src = ctx.createBufferSource(); src.buffer = b; src.connect(ctx.destination); src.start();
  } catch (e) { /* pas de son sur cet appareil */ }
}
export function tais() { try { src && src.stop(); } catch (e) { /* déjà fini */ } src = null; }
