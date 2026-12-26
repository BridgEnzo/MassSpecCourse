import { $, C, H, SL, SEG, seg, nf, nt, sci, col, tex, slider, setup, text, etiq, titre, boule, trace, plot, lecture, TAU } from '../core.js';
import { libreParcours, survie, alea, KB } from '../moteur/ions.js';

// Chapitre 5 : pourquoi le vide ; libre parcours moyen.
const s = { p: -4, L: 1, sig: 1.6, play: false, t: 0 };
let R, ions = [], rnd = alea(3), arr = 0, tot = 0, but;
const NOMS = [[3, 'air ambiant'], [0, 'pompe primaire'], [-3, 'cellule de collision'], [-5, 'quadripôle'], [-7, 'temps de vol'], [-10, 'orbitrap, FT-ICR']];
const lam = () => libreParcours(10 ** s.p, 10 ** s.sig);
function lance() { ions.push({ x: 0, y: 0.5 + (rnd() - 0.5) * 0.12, a: 0, d: -Math.log(1 - rnd()) * lam() / s.L, pts: [], v: 1, ch: 0 }); if (ions.length > 26) ions.shift(); }
function dist(l) { return l < 1e-6 ? nt(l * 1e9, 0) + ' nm' : l < 1e-3 ? nt(l * 1e6, 1) + ' µm' : l < 1 ? nt(l * 1e3, 1) + ' mm' : l < 1000 ? nt(l, 1) + ' m' : nt(l / 1000, 1) + ' km'; }
function draw() {
  const c = C(), l = lam();
  { const [g, w, h] = setup($('#vi_t', R)), a = 34, b = w - 40, T = 34, B = h - 16; titre(g, `tube de ${nt(s.L, 1)} m : ${tot ? Math.round(arr / tot * 100) : '–'} % des ions arrivent tout droit`, 8, 16, w - 16, c.ink);
    g.fillStyle = 'rgba(178,200,225,.07)'; g.strokeStyle = 'rgba(178,200,225,.55)'; g.lineWidth = 2; g.beginPath(); g.roundRect(a, T, b - a, B - T, 8); g.fill(); g.stroke();
    const n = Math.round(Math.max(0, Math.min(260, 40 * (s.p + 7)))), q = alea(9); for (let k = 0; k < n; k++) { const x = a + 6 + ((q() + 0.02 * Math.sin(s.t * 2 + k)) % 1) * (b - a - 12), y = T + 6 + q() * (B - T - 12); g.fillStyle = 'rgba(178,200,225,.4)'; g.beginPath(); g.arc(x, y, 1.8, 0, TAU); g.fill(); }
    ions.forEach(i => { if (i.pts.length > 1) trace(g, i.pts.map(p => [a + p[0] * (b - a), T + p[1] * (B - T)]), i.ch ? c.b : c.m, 1.6, null, i.fin ? 0.35 : 0.9); if (!i.fin) boule(g, a + i.x * (b - a), T + i.y * (B - T), 5, i.ch ? c.b : c.m); });
    g.fillStyle = c.b1; g.fillRect(b + 6, T + (B - T) * 0.32, 6, (B - T) * 0.36); etiq(g, 'détecteur', b + 6, B + 2, c.b1, '600 12px system-ui', 'right'); }
  const pts = []; for (let p = -10; p <= 3; p += 0.25) pts.push([p, Math.log10(libreParcours(10 ** p, 10 ** s.sig))]);
  plot($('#vi_c', R), [{ pts, color: c.m, w: 2.2 }, { pts: [[-10, Math.log10(s.L)], [3, Math.log10(s.L)]], color: c.b1, dash: true, w: 1.3 }], { xmin: -10, xmax: 3, ymin: -8, ymax: 6, zero: false, marks: [{ x: s.p, color: c.mut }], dots: [{ x: s.p, y: Math.log10(l), color: c.m }], ticks: [[-9, '10⁻⁹'], [-6, '10⁻⁶'], [-3, '10⁻³'], [0, '1'], [3, '10³']], xlabel: 'mbar', yticks: [[-6, 'µm'], [-3, 'mm'], [0, 'm'], [3, 'km']], left: 38, title: 'libre parcours moyen (orange : longueur du tube)' });
  tex($('#vi_l', R), String.raw`\lambda=\frac{k_BT}{\sqrt2\,\sigma\,p}=${l > 1e-3 && l < 1e4 ? nf(l, l < 0.1 ? 4 : 2) : sci(l)}\ \mathrm m\qquad e^{-L/\lambda}=${col(H.m, nf(survie(s.L, l) * 100, 1) + '\\,\\%')}\text{ sans collision}`);
  const n = NOMS.reduce((a, b) => Math.abs(b[0] - s.p) < Math.abs(a[0] - s.p) ? b : a); $('#vi_n', R).innerHTML = `À ${dist(l)} entre deux chocs : c'est l'ordre de grandeur d'${/^[aeiouo]/.test(n[1]) && n[1] !== 'orbitrap, FT-ICR' ? 'un ' : n[1].startsWith('orb') ? 'un ' : n[1].startsWith('pompe') || n[1].startsWith('cellule') ? 'une ' : 'un '}<b>${n[1]}</b>.`;
}
const raz = () => { ions = []; arr = tot = 0; };
export default {
  id: 'vide', nav: 'Le vide et les collisions',
  html: `<div class="viz"><canvas id="vi_t" style="height:180px" aria-label="Trajets d'ions dans un tube, déviés par les chocs avec le gaz"></canvas><canvas id="vi_c" style="height:160px" aria-label="Libre parcours moyen en fonction de la pression, échelles logarithmiques"></canvas><div class="live" id="vi_l"></div>
  <div class="ctrl">${SL('vi_p', 'pression', -10, 3, 0.1)}${SL('vi_L', 'longueur du tube', 0.1, 5, 0.1)}${SL('vi_s', 'taille de l’ion σ', 1.3, 3.7, 0.05)}<div class="btns"><button class="pri" id="vi_an"></button></div></div></div>
<div class="txt"><h2>Faire le vide pour laisser passer les ions</h2>
<p>Dans l'air, une molécule en heurte une autre tous les 70 nanomètres environ. Un ion qu'on y lance n'atteindrait jamais un détecteur placé à un mètre. Un spectromètre de masse est donc d'abord une <b>machine à faire le vide</b> : les pompes ne s'arrêtent jamais.</p>
<h3>1. Le libre parcours moyen</h3>
<p>C'est la distance moyenne entre deux chocs. Un ion balaie un cylindre de section σ ; il rencontre en moyenne une molécule quand ce cylindre en contient une :</p>
<div class="eq" data-tex="\\lambda=\\frac{1}{\\sqrt2\\,n\\,\\sigma}=\\frac{k_BT}{\\sqrt2\\,\\sigma\\,p}"></div>
<p>n = p/(k<sub>B</sub>T) est le nombre de molécules de gaz par m³. Le facteur √2 vaut pour des partenaires de même vitesse ; pour un ion rapide dans un gaz lent, il disparaît, sans changer l'ordre de grandeur. La probabilité de parcourir L sans aucun choc est <span class="im" data-tex="e^{-L/\\lambda}"></span>.</p>
<p id="vi_n"></p>
<h3>2. Une cascade de pressions</h3>
<p>Une source électrospray travaille à la pression atmosphérique, un orbitrap treize ordres de grandeur plus bas. On ne passe pas de l'un à l'autre par un simple trou : on enchaîne des étages, séparés par de très petits orifices et pompés chacun de leur côté. C'est le <b>pompage différentiel</b>.</p>
<table class="t"><tr><th>zone</th><th>pression (mbar)</th><th>λ (petit ion)</th><th>pompe</th></tr>
<tr><td>source ESI, APCI</td><td>10³</td><td>70 nm</td><td>aucune</td></tr>
<tr><td>premier étage</td><td>1 à 3</td><td>≈ 50 µm</td><td>primaire (à palettes, sèche)</td></tr>
<tr><td>guides d'ions</td><td>10⁻² à 10⁻³</td><td>quelques cm</td><td>turbomoléculaire</td></tr>
<tr><td>cellule de collision</td><td>10⁻³ à 10⁻²</td><td>quelques cm : c'est voulu</td><td>gaz ajouté exprès</td></tr>
<tr><td>quadripôle</td><td>10⁻⁵</td><td>≈ 7 m</td><td>turbomoléculaire</td></tr>
<tr><td>temps de vol</td><td>10⁻⁷</td><td>≈ 700 m</td><td>turbomoléculaire</td></tr>
<tr><td>orbitrap, FT-ICR</td><td>10⁻¹⁰</td><td>≈ 700 km</td><td>turbo en série, parfois cryogénie</td></tr></table>
<h3>3. Pourquoi des vides si différents ?</h3>
<p>Il faut que λ soit grand devant le <b>chemin total</b> de l'ion. Dans un quadripôle de 20 cm, 10⁻⁵ mbar suffit largement. Dans un orbitrap, un ion fait des dizaines de milliers d'allers-retours, soit plusieurs kilomètres en une seconde : un seul choc suffit à l'éjecter ou à le déphaser, et le signal s'éteint.</p>
<h3>4. Les collisions utiles</h3>
<p>Le gaz n'est pas toujours un ennemi. Quelques millibars d'azote <b>refroidissent</b> les ions et les regroupent sur l'axe des guides ; dans la cellule de collision, il les <b>casse</b> (chapitre {{ch:msms}}) ; en mobilité ionique, il les <b>trie</b> selon leur forme (chapitre {{ch:mobilite}}).</p>
<div class="try"><b>Essaie :</b> pour un tube de 1 m, trouve la pression à partir de laquelle 99 % des ions arrivent. Puis augmente σ jusqu'à celle d'une protéine (3000 Å²) : il faut un vide 75 fois meilleur. Voilà pourquoi les grosses protéines passent mal dans un orbitrap.</div>
<p class="note">Le dessin ralentit énormément les ions et montre peu de molécules de gaz. Les chocs, eux, sont tirés au sort avec le vrai λ.</p></div>`,
  init(root) {
    R = root; const f = () => { raz(); draw(); }; slider(R, 'vi_p', s, 'p', v => `10${String(nt(v, 1)).replace(/,0$/, '').replace(/[\d−,]/g, d => ({ '−': '⁻', ',': '·' })[d] || '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])} mbar`, f); slider(R, 'vi_L', s, 'L', v => nt(v, 1) + ' m', f); slider(R, 'vi_s', s, 'sig', v => nt(10 ** v, 0) + ' Å²', f);
    but = lecture(R, 'vi_an', s, 'Envoyer des ions'); s.play = true; but.maj(); void SEG; void seg; void KB; void text;
  }, draw,
  tick(dt) {
    if (!s.play) return; s.t += dt; s.pr = (s.pr || 0) + dt; if (s.pr > 0.22) { s.pr = 0; lance(); }
    for (const i of ions) if (!i.fin) { let r = dt * 0.75; let garde = 0; while (r > 0 && !i.fin && garde++ < 60) { const pas = Math.min(r, i.d); i.x += Math.cos(i.a) * pas; i.y += Math.sin(i.a) * pas * 2; i.d -= pas; r -= pas; if (i.d <= 1e-9) { i.ch++; i.a = rnd() * TAU; i.d = Math.max(0.002, -Math.log(1 - rnd()) * lam() / s.L); i.pts.push([i.x, i.y]); } if (i.x > 1 || i.x < 0 || i.y < 0 || i.y > 1) { i.fin = 1; tot++; if (!i.ch && i.x > 1) arr++; i.x = Math.max(0, Math.min(1, i.x)); i.y = Math.max(0, Math.min(1, i.y)); } } if (garde > 59) { i.vieux = (i.vieux || 0) + dt; if (i.vieux > 1.5) { i.fin = 1; tot++; } } i.pts.push([i.x, i.y]); if (i.pts.length > 120) i.pts.shift(); }
    draw();
  },
};
