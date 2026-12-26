// =====================================================================
//  Spectres de masse : bâtons ou profil, axe m/z, étiquettes sans collision.
// =====================================================================
import { C, setup, text, etiq, titre, trace, nt, rgba, police } from './core.js';

/** graduations « rondes » entre a et b */
export function gradue(a, b, n = 6) { const br = (b - a) / n, p = 10 ** Math.floor(Math.log10(br)), k = br / p, pas = (k < 1.5 ? 1 : k < 3.5 ? 2 : k < 7.5 ? 5 : 10) * p, o = []; for (let i = Math.ceil(a / pas - 1e-9); i * pas <= b + pas * 1e-9; i++) o.push(i * pas); o.d = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9)); return o; }
/**
 * pics   : [{ m, i (0…1), c couleur, l étiquette, w épaisseur, a opacité }]
 * opt    : { a, b (bornes m/z), titre, courbe: [[x, y]…], cc couleur du profil, xl (nom de l'axe), ymax, marques: [{ x, c, l }], bruit, sombre }
 * renvoie { g, X, Y, w, h }
 */
export function spectre(cv, pics, opt = {}) {
  const [g, w, h] = setup(cv), c = C(), { a, b } = opt, L = 14, R = 14, T = opt.titre ? 40 : 24, B = 24, bas = h - B, X = m => L + (m - a) / (b - a) * (w - L - R), ym = opt.ymax ?? 1.04, Y = v => bas - v / ym * Math.max(8, bas - T);
  if (opt.titre) titre(g, opt.titre, 10, 16, w - 20, c.ink);
  g.strokeStyle = 'rgba(178,200,225,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, bas); g.lineTo(w - R, bas); g.stroke();
  const xl = opt.xl ?? 'm/z', G = gradue(a, b, Math.max(2, Math.min(8, w / 80))); text(g, xl, w - 4, h - 6, c.mut, '11px system-ui', 'right');
  G.forEach(x => { g.beginPath(); g.moveTo(X(x), bas); g.lineTo(X(x), bas + 4); g.stroke(); etiq(g, nt(x, Math.min(5, G.d)), X(x), h - 6, c.mut, '11px system-ui'); });
  (opt.marques || []).forEach(m => { if (m.x < a || m.x > b) return; g.save(); g.setLineDash([4, 4]); g.strokeStyle = m.c || c.b1; g.lineWidth = 1.4; g.beginPath(); g.moveTo(X(m.x), T - 6); g.lineTo(X(m.x), bas); g.stroke(); g.restore(); if (m.l) etiq(g, m.l, X(m.x), T + 4, m.c || c.b1, '600 12px system-ui', 'center', [[0, 0], [30, 0], [-30, 0], [0, 16]]); });
  if (opt.zone) { g.fillStyle = rgba(opt.zone.c || c.b1, 0.16); g.fillRect(X(Math.max(a, opt.zone.a)), T - 6, X(Math.min(b, opt.zone.b)) - X(Math.max(a, opt.zone.a)), bas - T + 6); }
  g.save(); g.beginPath(); g.rect(L - 4, T - 12, w - L - R + 8, bas - T + 14); g.clip();
  if (opt.courbe) trace(g, opt.courbe.map(p => [X(p[0]), Y(p[1])]), opt.cc || c.m, opt.ec || 1.8, opt.plein === false ? null : bas);
  if (!opt.sansBatons) pics.forEach(p => { if (p.m < a || p.m > b || p.i <= 0) return; g.strokeStyle = p.c || c.m; g.globalAlpha = p.a ?? 1; g.lineWidth = p.w || Math.max(1.6, Math.min(3.2, w / 220)); g.lineCap = 'butt'; g.beginPath(); g.moveTo(X(p.m), bas); g.lineTo(X(p.m), Y(p.i)); g.stroke(); g.globalAlpha = 1; });
  g.restore();
  [...pics].filter(p => p.l && p.m >= a && p.m <= b).sort((p, q) => (q.pr || q.i) - (p.pr || p.i)).forEach(p => etiq(g, p.l, X(p.m), Y(Math.min(p.i, ym)) - 6, p.ct || p.c || c.ink, '600 12px system-ui', 'center', [[0, 0], [0, -15], [26, 0], [-26, 0]]));
  void police; return { g, X, Y, w, h, c, bas, haut: T };
}
/** normalise à 1 */
export const norme = l => { const m = Math.max(...l.map(p => p[1]), 1e-12); return l.map(p => [p[0], p[1] / m]); };
/** exposants et indices en Unicode, pour les dessins */
export const EXP = n => String(n).replace(/[0-9+−-]/g, d => ({ '+': '⁺', '-': '⁻', '−': '⁻' })[d] || '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
