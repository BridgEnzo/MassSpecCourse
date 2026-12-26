import { $, C, H, SL, SEG, nf, nt, col, tex, slider, setup, etiq, titre, boule, trace, rgba, plot, lecture, TAU } from '../core.js';
import { spectre } from '../spectre.js';
import { qz, coupure, beta, trajet, QMAX } from '../moteur/ions.js';
// Chapitre 12 : trappe à ions 3D (r₀ = 1 cm, z₀ = 0,707 cm, 1,03 MHz).
const R0 = 0.01, Z0 = 0.00707, F = 1.03e6;
const IONS = [[195, 0.55], [310, 1], [524, 0.8], [742, 0.45], [922, 0.6]];
const s = { V: 900, i: 1, play: false, pris: IONS.map(() => 1), out: [], t: 0 };
let R, sV, but;
const q = m => qz(m, s.V, R0, Z0, F), VMAX = 9400;
function maj() { IONS.forEach(([m, i], k) => { if (s.pris[k] && q(m) > QMAX) { s.pris[k] = 0; s.out.push([m, i]); } }); }
function draw() {
  const c = C(), K = [c.a, c.y, c.m, c.b1, c.x], m = IONS[s.i][0], qi = q(m), pris = s.pris[s.i];
  { const [g, w, h] = setup($('#tr_c', R)), cx = w / 2, cy = h / 2 + 8, e = Math.min(w / 3.4, (h - 24) / 2.5); titre(g, 'coupe de la trappe', 6, 16, w - 12, c.ink); g.strokeStyle = 'rgba(200,214,235,.8)'; g.fillStyle = 'rgba(200,214,235,.22)'; g.lineWidth = 2.4;
    for (const u of [-1, 1]) { g.beginPath(); for (let k = -12; k <= 12; k++) { const y = k / 12 * 0.95, x = Math.sqrt(1 + 2 * y * y); g[k === -12 ? 'moveTo' : 'lineTo'](cx + u * x * e, cy + y * e); } g.lineTo(cx + u * 1.72 * e, cy + 0.95 * e); g.lineTo(cx + u * 1.72 * e, cy - 0.95 * e); g.closePath(); g.fill(); g.stroke(); g.beginPath(); for (let k = -12; k <= 12; k++) { const x = k / 12 * 0.95, z = Math.sqrt(0.5 + x * x / 2); g[k === -12 ? 'moveTo' : 'lineTo'](cx + x * e, cy + u * z * e); } g.lineTo(cx + 0.95 * e, cy + u * 1.16 * e); g.lineTo(cx - 0.95 * e, cy + u * 1.16 * e); g.closePath(); g.fill(); g.stroke(); }
    IONS.forEach(([mm], k) => { if (!s.pris[k]) return; const qq = q(mm), b = Math.min(1, beta(0, qq) || 1), a = 0.12 + 0.1 * k + (qq > 0.8 ? (qq - 0.8) * 2.5 : 0), p = []; for (let j = 0; j < 70; j++) { const t = s.t * 2.2 + j * 0.05, y = a * Math.cos(b * 9 * t + k) * (1 + qq / 2 * Math.cos(18 * t)), x = a * 1.2 * Math.cos(b * 4.5 * t + 1.3 * k) * (1 + qq / 4 * Math.cos(18 * t)); p.push([cx + x * e, cy - Math.max(-0.68, Math.min(0.68, y)) * e]); } trace(g, p, K[k], k === s.i ? 1.8 : 0.9, null, k === s.i ? 0.9 : 0.4); boule(g, p.at(-1)[0], p.at(-1)[1], 4.5, K[k]); }); }
  { const [g, w, h] = setup($('#tr_q', R)), L = 14, X = v => L + v / 1 * (w - 2 * L), y = h * 0.6; titre(g, `axe q : l'ion sort à 0,908`, 6, 16, w - 12, c.ink); g.lineWidth = 8; g.lineCap = 'butt'; g.strokeStyle = rgba(c.y, 0.35); g.beginPath(); g.moveTo(X(0), y); g.lineTo(X(QMAX), y); g.stroke(); g.strokeStyle = rgba(c.b, 0.5); g.beginPath(); g.moveTo(X(QMAX), y); g.lineTo(X(1), y); g.stroke(); for (const v of [0, 0.2, 0.4, 0.6]) etiq(g, nt(v, v ? 1 : 0), X(v), y + 24, c.mut, '11px system-ui'); etiq(g, '0,908', X(QMAX), y + 24, c.b, '600 12px system-ui');
    IONS.forEach(([mm], k) => { if (!s.pris[k]) return; boule(g, X(q(mm)), y, k === s.i ? 9 : 6, K[k]); etiq(g, mm, X(q(mm)), y - 14, K[k], '600 13px system-ui', 'center', [[0, 0], [0, -16], [0, -32]]); }); }
  spectre($('#tr_s', R), s.out.map(([mm, i]) => ({ m: mm, i, l: String(mm), c: K[IONS.findIndex(x => x[0] === mm)], ct: c.ink })), { a: 0, b: 1050, titre: `ions éjectés vers le détecteur : ${s.out.length} sur ${IONS.length}`, marques: [{ x: coupure(s.V, R0, Z0, F), c: c.b1 }], ymax: 1.2 });
  const b = beta(0, qi); tex($('#tr_l', R), pris ? String.raw`q_z=\frac{8eV}{m(r_0^2+2z_0^2)\Omega^2}=${col(H.m, nf(qi, 3))}\qquad \beta=${isNaN(b) ? '1' : nf(b, 3)}\qquad f_{\text{séc}}=\frac{\beta\,\Omega}{4\pi}=${nf((isNaN(b) ? 1 : b) * F / 2000, 0)}\ \mathrm{kHz}` : String.raw`m/z\ ${m}\ \text{a quitté la trappe : }q_z>0{,}908`);
}
const remplir = () => { but.stop(); s.pris = IONS.map(() => 1); s.out = []; sV.set(900); draw(); };
const isoler = () => { but.stop(); s.pris = IONS.map((x, k) => k === s.i ? 1 : 0); s.out = []; sV.set(Math.min(900, s.V)); draw(); };
export default {
  id: 'trappe', nav: 'Trappe à ions',
  html: `<div class="viz"><div class="row2"><div><canvas id="tr_c" style="height:190px" aria-label="Coupe de la trappe : électrode annulaire, deux électrodes chapeaux, ions piégés"></canvas></div><div><canvas id="tr_q" style="height:190px" aria-label="Position de chaque ion sur l'axe q"></canvas></div></div><canvas id="tr_s" style="height:140px" aria-label="Spectre des ions éjectés"></canvas><div class="live" id="tr_l"></div>
  <div class="ctrl">${SL('tr_V', 'tension RF V', 100, VMAX, 10)}${SEG('tr_i', 'ion suivi', IONS.map((x, i) => [i, x[0]]))}<div class="btns"><button class="pri" id="tr_an"></button><button type="button" id="tr_r">Remplir</button><button type="button" id="tr_is">Isoler l’ion suivi</button></div></div></div>
<div class="txt"><h2>La trappe à ions : une boîte sans parois</h2>
<p>Referme le quadripôle sur lui-même : une électrode en anneau et deux « chapeaux ». Le même champ alternatif garde maintenant les ions <b>enfermés</b> pendant des millisecondes ou des secondes. On peut donc agir sur eux l'un après l'autre, au même endroit : c'est de la spectrométrie de masse <b>dans le temps</b>, et non dans l'espace.</p>
<h3>1. Rester dedans</h3>
<p>Sans tension continue, un seul nombre compte :</p>
<div class="eq" data-tex="q_z=\\frac{8\\,z\\,e\\,V}{m\\,(r_0^2+2z_0^2)\\,\\Omega^2}\\;<\\;0{,}908"></div>
<p>Les ions <b>lourds</b> ont un petit q, les légers un grand. Pour chaque tension V, il existe donc une masse minimale en dessous de laquelle rien ne reste : c'est la <b>coupure basse masse</b> (en orange sur le spectre).</p>
<h3>2. Une danse à deux rythmes</h3>
<p>Un ion piégé ne reste pas immobile : il oscille lentement dans une cuvette effective, à sa <b>fréquence séculaire</b>, avec un petit frémissement au rythme de la RF par-dessus :</p>
<div class="eq" data-tex="f_{\\text{séc}}=\\frac{\\beta_z\\,\\Omega}{4\\pi},\\qquad\\beta_z\\approx\\frac{q_z}{\\sqrt2}\\ \\ (q_z<0{,}4)"></div>
<p>Chaque m/z a donc <b>sa</b> fréquence. C'est la poignée qui permet de saisir un ion et pas ses voisins, exactement comme une fréquence radio en RMN.</p>
<h3>3. Une expérience, étape par étape</h3>
<ol><li><b>Remplir</b> : on ouvre la grille quelques millisecondes. Trop d'ions se repoussent et faussent les masses (<b>charge d'espace</b>) ; l'appareil règle donc la durée automatiquement (AGC).</li>
<li><b>Refroidir</b> : 10⁻³ mbar d'hélium amortit les mouvements et rassemble les ions au centre.</li>
<li><b>Isoler</b> : une onde contenant toutes les fréquences séculaires sauf une éjecte tous les autres.</li>
<li><b>Exciter</b> : une faible onde à la fréquence de l'ion choisi l'agite ; il heurte l'hélium, chauffe et se casse.</li>
<li><b>Éjecter</b> : on augmente V. Les masses sortent l'une après l'autre, des légères aux lourdes, vers le détecteur.</li></ol>
<p>Rien n'empêche de recommencer 3 et 4 sur un fragment : c'est la <b>MSⁿ</b>, spécialité des trappes. On suit ainsi un arbre de fragmentation, utile pour les sucres et les produits naturels.</p>
<h3>4. La règle du tiers</h3>
<p>Pour bien fragmenter, on place l'ion précurseur vers q = 0,25 à 0,30. La coupure basse masse vaut alors 0,25/0,908 ≈ <b>28 %</b> de sa masse. Les fragments plus légers que ce tiers sont perdus :</p>
<div class="eq" data-tex="m_{\\min}=\\frac{q_{\\text{exc}}}{0{,}908}\\,m_{\\text{précurseur}}\\approx\\tfrac13\\,m_{\\text{précurseur}}"></div>
<p>C'est l'inconvénient bien connu des trappes : elles ne voient pas les petits fragments, comme les ions immoniums des peptides ou les étiquettes de quantification.</p>
<h3>5. De la bille à la ligne</h3>
<p>La <b>trappe linéaire</b> est un quadripôle fermé aux deux bouts par des tensions continues. Les ions s'étalent sur l'axe au lieu de se serrer en un point : on en stocke dix fois plus ou davantage avant la charge d'espace. Elle a presque partout remplacé la trappe 3D.</p>
<div class="try"><b>Essaie :</b> « Balayer V » : regarde chaque ion glisser vers 0,908, puis sortir. Ensuite « Remplir », choisis 524, « Isoler » : tu viens de faire la première moitié d'un MS².</div>
<p class="note">Trappe idéale : r₀ = 1 cm, 1,03 MHz. Les vrais appareils éjectent par résonance, à q un peu plus petit, ce qui double ou triple la gamme de masse et affine les pics. Trajets schématiques.</p></div>`,
  init(root) { R = root; sV = slider(R, 'tr_V', s, 'V', v => nt(v, 0) + ' V', () => { but.stop(); maj(); draw(); }); const e = $('#tr_i', R); const mk = () => [...e.children].forEach(b => { const o = +b.dataset.v === s.i; b.classList.toggle('sel', o); b.setAttribute('aria-pressed', o); }); e.addEventListener('click', x => { const b = x.target.closest('[data-v]'); if (b) { s.i = +b.dataset.v; mk(); draw(); } }); mk(); but = lecture(R, 'tr_an', s, 'Balayer V', () => { if (!s.pris.some(x => x)) { s.pris = IONS.map(() => 1); s.out = []; sV.set(900); } }); $('#tr_r', R).onclick = remplir; $('#tr_is', R).onclick = isoler; void trajet; void plot; void TAU; }, draw,
  tick(dt) { s.t += dt; if (s.play) { sV.set(Math.min(VMAX, s.V + dt * 1100)); maj(); if (!s.pris.some(x => x) || s.V >= VMAX) but.stop(); } draw(); },
};
