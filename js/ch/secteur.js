import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, etiq, titre, boule, trace, rgba, lecture, DEG } from '../core.js';
import { spectre } from '../spectre.js';
import { rayon, mzSecteur } from '../moteur/ions.js';
// Chapitre 10 : secteur magnétique.
const s = { B: 0.4, V: 4, mz: 0, play: false, ec: 'cl', vu: [] };
const ECH = { cl: { n: 'CH₂Cl₂', p: [[49, 1], [51, 0.33], [84, 0.62], [86, 0.4], [88, 0.065]] }, xe: { n: 'xénon', p: [[128, 0.07], [129, 0.98], [130, 0.15], [131, 0.79], [132, 1], [134, 0.39], [136, 0.33]] }, no: { n: 'air', p: [[14, 0.09], [16, 0.08], [28, 1], [29, 0.008], [32, 0.27], [40, 0.012]] } };
const R0 = 0.2; let R, sB, but; // rayon imposé par la fente : 20 cm
const E = () => ECH[s.ec].p, larg = 1 / 300;
const courant = x => E().reduce((a, [m, i]) => a + i * Math.exp(-(((x - m) / (m * larg)) ** 2) * 2.77), 0);
const bornes = () => [Math.sqrt(Math.min(...E().map(p => p[0])) * 0.88), Math.sqrt(Math.max(...E().map(p => p[0])) * 1.07)].map(q => q * rayon(1, s.V * 1e3, 1) / R0);
function draw() {
  const c = C(), x = mzSecteur(R0, s.V * 1e3, s.B);
  { const [g, w, h] = setup($('#se_a', R)); titre(g, `aimant à ${nt(s.B, 3)} T, fente à r = 20 cm`, 8, 16, w - 16, c.ink); const ech = Math.min((h - 34) / 2.13, w * 0.3), ox = w * 0.4, oy = h - 14, P = (r, th) => [ox + (r) * ech * Math.sin(th), oy - r * ech * Math.cos(th)]; // centre du virage nominal en (ox, oy), rayon ech·1,5
    const k = 1.55, r1 = k * 0.62, r2 = k * 1.36; g.fillStyle = rgba(c.z, 0.16); g.strokeStyle = rgba(c.z, 0.8); g.lineWidth = 1.5; g.beginPath(); g.arc(ox, oy, r2 * ech, -90 * DEG, -30 * DEG); g.arc(ox, oy, r1 * ech, -30 * DEG, -90 * DEG, true); g.closePath(); g.fill(); g.stroke(); etiq(g, 'B ⊙', ...P(r1 + 0.12, 26 * DEG), c.z, '600 14px system-ui');
    const y0 = oy - k * ech; E().forEach(([m, i]) => { const rr = rayon(m, s.V * 1e3, s.B) / R0 * k; const pts = [[6, y0], [ox, y0]]; let X = ox, Y = y0, a = 0, n = 0; const ds = 0.02; while (n++ < 260) { const dx = X - ox, dy = oy - Y, ra = Math.hypot(dx, dy) / ech, an = Math.atan2(dx, dy); const dedans = ra < r2 && ra > r1 && an < 60 * DEG && an >= 0; if (dedans) a += ds / rr; else if (n > 20 && n > 200) break; X += Math.cos(a) * ds * ech; Y += Math.sin(a) * ds * ech; pts.push([X, Y]); if (X > w - 8 || Y > h - 4) break; } const on = Math.abs(m / x - 1) < 0.012; trace(g, pts, on ? c.m : c.cy, on ? 2.6 : 1.2, null, on ? 1 : 0.35 + 0.3 * i); });
    const f = P(k, 60 * DEG), d = [Math.cos(60 * DEG), Math.sin(60 * DEG)], q = [f[0] + d[0] * ech * 0.35, f[1] + d[1] * ech * 0.35]; for (const u of [-1, 1]) { g.strokeStyle = c.b1; g.lineWidth = 4; g.beginPath(); g.moveTo(q[0] - d[1] * 5 * u, q[1] + d[0] * 5 * u); g.lineTo(q[0] - d[1] * 26 * u, q[1] + d[0] * 26 * u); g.stroke(); } etiq(g, 'fente', q[0] + 20, q[1] - 24, c.b1, '600 13px system-ui', 'left'); boule(g, 8, y0, 5, c.m); etiq(g, 'source', 6, y0 - 12, c.mut, '12px system-ui', 'left'); }
  const [b0, b1] = bornes(), m0 = mzSecteur(R0, s.V * 1e3, b0), m1 = mzSecteur(R0, s.V * 1e3, b1), n = 700, full = Array.from({ length: n + 1 }, (_, k) => { const m = m0 + (m1 - m0) * k / n; return [m, courant(m)]; }), v = s.vu;
  spectre($('#se_s', R), E().map(([m, i]) => ({ m, i, l: v[0] != null && m <= v[1] * 1.004 && m >= v[0] * 0.996 ? String(m) : '', ct: c.ink })), { a: m0, b: m1, sansBatons: true, courbe: v[0] != null && v[1] > v[0] ? full.filter(p => p[0] >= v[0] && p[0] <= v[1]) : [[m0, 0], [m0, 0]], cc: c.m, marques: [{ x, c: c.b1 }], titre: `${ECH[s.ec].n} : courant derrière la fente`, ymax: 1.15 });
  tex($('#se_l', R), String.raw`\frac mz=\frac{e\,B^2r^2}{2\,V}=\frac{e\times(${nf(s.B, 3)})^2\times(0{,}2)^2}{2\times ${nf(s.V * 1000, 0)}}=${col(H.m, nf(x, 1))}`);
}
function vu() { const x = mzSecteur(R0, s.V * 1e3, s.B); s.vu = s.vu[0] == null ? [x, x] : [Math.min(s.vu[0], x), Math.max(s.vu[1], x)]; }
const raz = () => { s.vu = []; const [a, b] = bornes(), e = $('#se_B', R); e.min = a.toFixed(4); e.max = b.toFixed(4); sB.set(a + (b - a) * 0.4); vu(); draw(); };
export default {
  id: 'secteur', nav: 'Secteur magnétique',
  html: `<div class="viz"><canvas id="se_a" style="height:230px" aria-label="Trajectoires des ions dans un secteur magnétique"></canvas><canvas id="se_s" style="height:140px" aria-label="Spectre enregistré pendant le balayage du champ"></canvas><div class="live" id="se_l"></div>
  <div class="ctrl">${SL('se_B', 'champ B', 0.1, 1.5, 0.0005)}${SL('se_V', 'tension V', 1, 10, 0.5)}${SEG('se_e', 'échantillon', Object.entries(ECH).map(([k, v]) => [k, v.n]))}<div class="btns"><button class="pri" id="se_an"></button></div></div></div>
<div class="txt"><h2>Le secteur magnétique : trier dans un virage</h2>
<p>C'est l'analyseur des pionniers : Thomson découvre les isotopes du néon en 1912 en déviant des ions, Aston et Dempster en font un instrument de mesure. Il règne encore là où l'on compare des isotopes au cent-millième : géochimie, datation, nucléaire.</p>
<h3>1. Le virage</h3>
<p>Une charge en mouvement dans un champ magnétique subit la force de Lorentz, toujours perpendiculaire à sa vitesse. Elle ne change pas de vitesse, elle <b>tourne</b> :</p>
<div class="eq" data-tex="z\\,e\\,v\\,B=\\frac{m\\,v^2}{r}\\quad\\Rightarrow\\quad r=\\frac{m\\,v}{z\\,e\\,B}"></div>
<p>À vitesse égale, plus l'ion est lourd, plus le virage est large. Le secteur trie donc selon la <b>quantité de mouvement</b> mv. Comme les ions sortent de la source avec la même énergie zeV, on élimine v :</p>
<div class="eq" data-tex="\\frac{m}{z}=\\frac{e\\,B^2\\,r^2}{2\\,V}"></div>
<h3>2. Balayer ou photographier</h3>
<ul><li><b>Spectromètre à balayage</b> : une fente fixe impose r. On fait varier <span class="z">B</span>, et chaque m/z passe à son tour devant le détecteur, comme ici.</li>
<li><b>Multicollecteur</b> : B est fixe et l'on place un détecteur par isotope. Toutes les masses sont mesurées <b>en même temps</b> : les fluctuations de la source s'annulent dans les rapports. C'est l'outil des mesures isotopiques de précision.</li></ul>
<h3>3. La double focalisation</h3>
<p>Le secteur suppose une énergie identique pour tous. En réalité, elle varie de quelques eV, et la résolution plafonne vers 5 000. On ajoute donc un <b>secteur électrostatique</b>, deux plaques courbes, qui trie selon l'énergie :</p>
<div class="eq" data-tex="r_e=\\frac{2V}{E}\\qquad\\text{(indépendant de }m\\text{ et de }z)"></div>
<p>Bien combinés (géométries de Mattauch-Herzog, de Nier-Johnson), les deux secteurs compensent la dispersion d'énergie : on atteint R = 100 000 et une masse exacte. Pendant quarante ans, ce fut <b>la</b> haute résolution.</p>
<h3>4. Pourquoi on en voit moins</h3>
<p>Un électroaimant est lourd, cher et lent : son champ ne change pas instantanément. Il faut aussi accélérer les ions à plusieurs kilovolts, ce qui s'accorde mal avec une source à pression atmosphérique. Quadripôles, temps de vol et orbitraps l'ont remplacé en chimie courante.</p>
<div class="try"><b>Essaie :</b> balaie le champ sur CH₂Cl₂. Deux massifs apparaissent : 84, 86, 88 (deux chlores, 9 : 6 : 1) et 49, 51 (un chlore, 3 : 1). La molécule a donc perdu un chlore. Puis double la tension : il faut √2 fois plus de champ pour la même masse.</div>
<div class="try"><b>Lien avec la RMN :</b> dans un champ uniforme assez grand, le virage devient un cercle complet, parcouru à une fréquence qui ne dépend pas de la vitesse. C'est le principe du FT-ICR, au chapitre {{ch:orbitrap}}.</div></div>`,
  init(root) { R = root; sB = slider(R, 'se_B', s, 'B', v => nt(v, 3) + ' T', () => { but.stop(); vu(); draw(); }); slider(R, 'se_V', s, 'V', v => nt(v, 1) + ' kV', () => { but.stop(); raz(); }); seg(R, 'se_e', s, 'ec', () => { but.stop(); raz(); }); but = lecture(R, 'se_an', s, 'Balayer B', () => { if (s.vu[1] == null || s.B >= bornes()[1] * 0.995 || s.vu[0] > mzSecteur(R0, s.V * 1e3, bornes()[0]) * 1.01) { s.vu = []; sB.set(bornes()[0]); vu(); } }); const [a, b] = bornes(); $('#se_B', R).min = a; $('#se_B', R).max = b; sB.set(a + (b - a) * 0.4); vu(); }, draw,
  tick(dt) { if (!s.play) return; const [a, b] = bornes(); sB.set(Math.min(b, s.B + (b - a) * dt / 7)); vu(); if (s.B >= b - 1e-9) but.stop(); draw(); },
};
