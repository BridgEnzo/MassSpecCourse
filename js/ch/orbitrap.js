import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, etiq, titre, boule, trace, plot, lecture, coalesce, TAU } from '../core.js';
import { spectre } from '../spectre.js';
import { fOrbitrap, fICR } from '../moteur/ions.js';
// Chapitre 13 : analyseurs à transformée de Fourier.

const s = { T: 6, mode: 'orb', d: 1, tau: 2.3, play: false, t: 0 };
let R, sT, but, sp = null;
const M1 = 524.265, IONS = () => [[M1, 1], [M1 + 10 ** s.d, 0.7]];
const K0 = (() => { const m = 400, f = 382e3; return (f * TAU) ** 2 * m * 1.66053907e-27 / 1.602176634e-19; })(); // 382 kHz à m/z 400
const fr = m => s.mode === 'orb' ? fOrbitrap(m, K0) : fICR(m, 7);
const inv = f => s.mode === 'orb' ? K0 * 1.602176634e-19 / (1.66053907e-27 * (TAU * f) ** 2) : fr(1) / f;
const duree = () => 10 ** (s.T / 2) / 1000; // 1 ms à ~3 s
/** spectre analytique (module) d'une somme de sinusoïdes amorties, tronquées à T, fenêtre de Hann approchée par la TF exacte */
function calc() {
  const T = duree(), I = IONS(), f = I.map(x => fr(x[0])), tau = s.tau, lar = Math.max(3 / T, 6 * Math.abs(f[1] - f[0]), 0.4), fm = (f[0] + f[1]) / 2, n = 900, pts = [];
  const tf = (d, w) => { const a = 1 / tau, re = a, im = TAU * (d + w), e = Math.exp(-a * T), c = Math.cos(im * T), si = Math.sin(im * T), D = re * re + im * im; return [((1 - e * c) * re + e * si * im) / D, (e * si * re - (1 - e * c) * im) / D]; };
  let mx = 0; for (let k = 0; k <= n; k++) { const x = fm - lar + 2 * lar * k / n; let a = 0, b = 0; I.forEach(([, A], i) => { const d = x - f[i], p0 = tf(d, 0), p1 = tf(d, 1 / T), p2 = tf(d, -1 / T); a += A * (0.5 * p0[0] - 0.25 * (p1[0] + p2[0])); b += A * (0.5 * p0[1] - 0.25 * (p1[1] + p2[1])); }); const v = Math.hypot(a, b); mx = Math.max(mx, v); pts.push([inv(x), v]); }
  pts.reverse(); const y = pts.map(p => [p[0], p[1] / mx]); let min = 1; const a = y.findIndex(p => p[0] >= I[0][0]), b = y.findIndex(p => p[0] >= I[1][0]); if (a >= 0 && b > a) for (let k = a; k <= b; k++) min = Math.min(min, y[k][1]); else min = 1; const dfw = 2 / T * Math.sqrt(1 + (T / (TAU * tau) * 1.1) ** 2);
  sp = { y, sep: b > a && min < 0.8 * Math.min(y[a][1], y[b][1]), a: y[0][0], b: y.at(-1)[0], RR: f[0] / dfw / (s.mode === 'orb' ? 2 : 1), f };
}
function draw() {
  const c = C(); if (!sp) calc(); const T = duree();
  { const [g, w, h] = setup($('#ob_e', R)), cx = w / 2, cy = h / 2 + 8; titre(g, s.mode === 'orb' ? 'orbitrap : tourner et osciller' : 'cellule FT-ICR à 7 T', 6, 16, w - 12, c.ink);
    if (s.mode === 'orb') { const L = w * 0.42, r = Math.min(h * 0.4, w * 0.3); g.fillStyle = 'rgba(200,214,235,.2)'; g.strokeStyle = 'rgba(200,214,235,.8)'; g.lineWidth = 2; for (const u of [-1, 1]) { g.beginPath(); for (let k = -16; k <= 16; k++) { const x = k / 16, y = 1 - 0.45 * x * x; g[k === -16 ? 'moveTo' : 'lineTo'](cx + x * L, cy + u * y * r); } g.stroke(); } g.fillStyle = 'rgba(242,193,78,.55)'; g.beginPath(); g.ellipse(cx, cy, L, r * 0.24, 0, 0, TAU); g.fill();
      [[c.m, 1, 0], [c.y, 0.86, 1.4]].forEach(([k, w0, p]) => { const P = []; for (let j = 0; j < 130; j++) { const t = s.t * 1.3 + j * 0.018, z = 0.62 * Math.cos(w0 * 2.6 * t), a = w0 * 7 * t + p; P.push([cx + z * L, cy + 0.56 * r * Math.sin(a) * (1 - 0.25 * z * z), Math.cos(a)]); } for (let j = 1; j < P.length; j++) { g.globalAlpha = (P[j][2] > 0 ? 0.95 : 0.3) * j / P.length; g.strokeStyle = k; g.lineWidth = 1.8; g.beginPath(); g.moveTo(P[j - 1][0], P[j - 1][1]); g.lineTo(P[j][0], P[j][1]); g.stroke(); } g.globalAlpha = 1; boule(g, P.at(-1)[0], P.at(-1)[1], 5, k); }); etiq(g, 'z →', w - 8, cy + 5, c.mut, '600 13px system-ui', 'right'); }
    else { const r = Math.min(w, h - 30) * 0.4; g.strokeStyle = 'rgba(200,214,235,.8)'; g.lineWidth = 5; for (const a of [0, 1, 2, 3]) { g.strokeStyle = a % 2 ? c.b1 : 'rgba(200,214,235,.8)'; g.beginPath(); g.arc(cx, cy, r, a * Math.PI / 2 + 0.12, (a + 1) * Math.PI / 2 - 0.12); g.stroke(); } [[c.m, 1], [c.y, 0.8]].forEach(([k, w0]) => { const a = -s.t * 3.2 * w0, P = []; for (let j = 0; j < 40; j++) P.push([cx + 0.72 * r * Math.cos(a + (39 - j) * 0.05), cy + 0.72 * r * Math.sin(a + (39 - j) * 0.05)]); trace(g, P, k, 2); boule(g, P.at(-1)[0], P.at(-1)[1], 6, k); }); etiq(g, 'B ⊙', cx, cy + 5, c.z, '600 15px system-ui'); } }
  { const I = IONS(), f = sp.f, d = Math.abs(f[0] - f[1]), n = 500, p = [], TT = T; for (let k = 0; k <= n; k++) { const t = k / n * TT, e = Math.exp(-t / s.tau), en = Math.sqrt(I[0][1] ** 2 + I[1][1] ** 2 + 2 * I[0][1] * I[1][1] * Math.cos(TAU * d * t)) / 1.7; p.push([t * 1000, e * en * Math.cos(k * 1.13)]); } plot($('#ob_t', R), [{ pts: p, color: c.cy, w: 1 }], { xmin: 0, xmax: TT * 1000, ymin: -1.1, ymax: 1.1, xlabel: 'ms', ticks: [0, 0.35, 0.7].map(q => [q * TT * 1000, nt(q * TT * 1000, TT < 0.01 ? 1 : 0)]), title: 'courant image' }); }
  spectre($('#ob_s', R), IONS().map(([m, i], k) => ({ m, i: sp.sep ? i : 0.02, l: sp.sep ? nt(m, s.d < 0 ? 3 : 1) : '', ct: k ? c.y : c.m })), { a: sp.a, b: sp.b, sansBatons: true, courbe: sp.y, cc: c.m, titre: `après Fourier : ${sp.sep ? 'deux pics' : 'un seul pic, mesure trop courte'}`, ymax: 1.2 });
  tex($('#ob_l', R), s.mode === 'orb' ? String.raw`\omega_z=\sqrt{k\,\frac{ze}{m}}\;:\ f_{524}=${nf(sp.f[0] / 1000, 1)}\ \mathrm{kHz}\qquad R\approx\frac{f\,T}{4}\Rightarrow ${col(H.m, nf(sp.RR, 0))}` : String.raw`\omega_c=\frac{zeB}{m}\;:\ f_{524}=${nf(sp.f[0] / 1000, 1)}\ \mathrm{kHz}\qquad R\approx\frac{f\,T}{2}\Rightarrow ${col(H.m, nf(sp.RR, 0))}`);
}
export default {
  id: 'orbitrap', nav: 'Orbitrap et FT-ICR',
  html: `<div class="viz"><div class="row2"><div><canvas id="ob_e" style="height:180px" aria-label="Mouvement des ions dans l'analyseur"></canvas></div><div><canvas id="ob_t" style="height:180px" aria-label="Courant image mesuré au cours du temps"></canvas></div></div><canvas id="ob_s" style="height:160px" aria-label="Spectre obtenu par transformée de Fourier"></canvas><div class="live" id="ob_l"></div>
  <div class="ctrl">${SL('ob_T', 'durée de mesure', 1, 6.9, 0.05)}${SL('ob_d', 'écart des deux masses', -2.5, 0, 0.05)}${SL('ob_a', 'survie des ions τ', 0.05, 3, 0.05)}${SEG('ob_m', 'analyseur', [['orb', 'orbitrap'], ['icr', 'FT-ICR 7 T']])}<div class="btns"><button class="pri" id="ob_an"></button></div></div></div>
<div class="txt"><h2>Orbitrap et FT-ICR : écouter les ions tourner</h2>
<p>Jusqu'ici, un ion touchait le détecteur et disparaissait. Ici, on le garde en mouvement et on <b>écoute</b> sa fréquence, comme on écoute une FID en RMN. Le détecteur, ce sont les électrodes elles-mêmes : chaque passage d'un paquet d'ions y déplace quelques électrons. C'est le <b>courant image</b>.</p>
<h3>1. L'orbitrap</h3>
<p>Alexander Makarov le présente en 2000. Une électrode en fuseau, portée à quelques kilovolts, est placée dans une électrode creuse en tonneau. Les ions tournent autour du fuseau, comme des satellites, et oscillent en même temps le long de l'axe. Le potentiel est dessiné pour que ce second mouvement soit parfaitement harmonique :</p>
<div class="eq" data-tex="U(r,z)=\\frac k2\\Big(z^2-\\frac{r^2}{2}\\Big)+\\frac k2R_m^2\\ln\\frac{r}{R_m}+C\\quad\\Rightarrow\\quad\\omega_z=\\sqrt{k\\,\\frac{z\\,e}{m}}"></div>
<p>La fréquence axiale ne dépend <b>ni de l'énergie, ni de la position</b> de l'ion : seulement de m/z. C'est ce qui donne à l'orbitrap sa résolution, sans aimant.</p>
<h3>2. Le FT-ICR</h3>
<p>Dans un champ magnétique uniforme, le virage du chapitre {{ch:secteur}} devient un cercle fermé, à la <b>fréquence cyclotron</b> :</p>
<div class="eq" data-tex="\\omega_c=\\frac{z\\,e\\,B}{m}"></div>
<p>Ici encore, la vitesse a disparu. L'aimant est un supraconducteur de RMN, de 7 à 21 T, et une impulsion radio met les ions en phase avant la mesure : la parenté avec la RMN impulsionnelle est complète.</p>
<h3>3. La résolution s'achète avec du temps</h3>
<p>Une fréquence mesurée pendant T est connue à environ 1/T près. Donc :</p>
<div class="eq" data-tex="R=\\frac{m}{\\Delta m}=\\frac{f}{2\\,\\Delta f}\\ \\text{(orbitrap)},\\qquad R=\\frac{f}{\\Delta f}\\ \\text{(FT-ICR)},\\qquad\\Delta f\\propto\\frac1T"></div>
<p>Le facteur 2 vient de la racine carrée : f varie comme 1/√(m/z) dans l'orbitrap. Conséquence : quand m/z augmente, R baisse en <b>1/√(m/z)</b> pour l'orbitrap et en <b>1/(m/z)</b> pour le FT-ICR. Voilà pourquoi une résolution d'orbitrap est toujours donnée « à m/z 200 ».</p>
<h3>4. Le prix du temps</h3>
<ul><li>Les collisions déphasent les paquets d'ions : il faut un vide de 10⁻¹⁰ mbar. Le signal s'éteint avec un temps τ, exactement comme T₂ en RMN. Mesurer au-delà de τ n'apporte que du bruit.</li>
<li>Une mesure longue ralentit tout. Face à un chromatogramme rapide, on choisit donc R = 15 000 ou 30 000, et on garde 120 000 et plus pour le balayage principal.</li>
<li>Trop d'ions se repoussent et décalent les fréquences : on en compte environ un million par mesure, pas plus.</li></ul>
<div class="try"><b>Essaie :</b> avec un écart de 0,1, allonge la mesure jusqu'à séparer les deux pics. Divise l'écart par 10 : il faut dix fois plus de temps. Puis réduis la survie des ions à 0,05 s : attendre ne sert plus à rien.</div>
<p class="note">Orbitrap réglé sur 382 kHz à m/z 400 ; fenêtre de Hann, spectre en module. Le signal montré garde la vraie enveloppe (battements et amortissement), mais l'oscillation rapide, invisible à cette échelle, est ralentie.</p></div>`,
  init(root) { R = root; const u = coalesce(() => { calc(); draw(); }); s.T = 4; s.d = -1; sT = slider(R, 'ob_T', s, 'T', () => { const t = duree() * 1000; return t < 10 ? nt(t, 1) + ' ms' : t < 1000 ? nt(t, 0) + ' ms' : nt(t / 1000, 2) + ' s'; }, () => { but.stop(); u(); }); slider(R, 'ob_d', s, 'd', v => nt(10 ** v, 3), u); slider(R, 'ob_a', s, 'tau', v => nt(v, 2) + ' s', u); seg(R, 'ob_m', s, 'mode', u); but = lecture(R, 'ob_an', s, 'Allonger la mesure', () => { sT.set(1); }); }, draw,
  tick(dt) { s.t += dt; if (s.play) { sT.set(Math.min(6.9, s.T + dt * 0.75)); calc(); if (s.T >= 6.9) but.stop(); } draw(); },
};
