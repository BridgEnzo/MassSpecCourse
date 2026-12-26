import { $, C, H, SL, SEG, seg, nf, nt, sci, col, tex, slider, setup, etiq, titre, boule, rgba, lecture, TAU } from '../core.js';
import { spectre } from '../spectre.js';
import { alea, poisson, gain } from '../moteur/ions.js';
// Chapitre 15 : multiplicateur d'électrons, statistique de comptage, centroïde.
const s = { d: 3, n: 2, b: 1, play: true, t: 0, vue: 'prof' }, ND = 12, X0 = 500.25, LG = 0.05;
let R, but, g0 = 1, ev = [], nz = null;
const N = () => Math.round(10 ** s.n);
/** histogramme d'ions tirés au sort dans un pic gaussien, plus un fond uniforme */
function tirage() { const r = alea(g0), nb = 120, a = X0 - 0.15, w = 0.3 / nb, y = []; for (let k = 0; k < nb; k++) { const x = a + (k + 0.5) * w, l = N() * w / (LG / 2.3548 * Math.sqrt(TAU)) * Math.exp(-(((x - X0) * 2.3548 / LG) ** 2) / 2) + s.b; y.push([x, poisson(l, r)]); } nz = y; }
/** somme sur la largeur du pic, fond retiré, et barycentre */
function centre() { const l = nz.filter(p => Math.abs(p[0] - X0) < LG * 1.2), t = l.reduce((a, p) => a + Math.max(0, p[1] - s.b), 0); return { m: t ? l.reduce((a, p) => a + p[0] * Math.max(0, p[1] - s.b), 0) / t : NaN, t: l.reduce((a, p) => a + p[1] - s.b, 0) }; }
function draw() {
  const c = C(); if (!nz) tirage();
  { const [g, w, h] = setup($('#de_m', R)), T = 34, B = h - 18, n = ND, X = k => 40 + k / n * (w - 74), Y = k => k % 2 ? T + 6 : B - 6; titre(g, `multiplicateur : ${n} étages, ${nt(s.d, 1)} électrons par choc`, 8, 16, w - 16, c.ink); for (let k = 0; k < n; k++) { g.strokeStyle = 'rgba(242,193,78,.85)'; g.lineWidth = 5; g.beginPath(); g.moveTo(X(k) - 9, Y(k) + (k % 2 ? 3 : -3)); g.lineTo(X(k) + 9, Y(k) + (k % 2 ? -3 : 3)); g.stroke(); } g.fillStyle = c.m; g.fillRect(w - 24, T, 6, B - T); etiq(g, 'anode', w - 4, h - 4, c.m, '600 12px system-ui', 'right');
    const u = (s.t * 4) % (n + 4), k = Math.floor(u), f = u - k; if (k === 0) boule(g, 12 + f * 28, T + (B - 6 - T) * f, 6, c.x); if (k >= 1 && k <= n) { const nb = Math.min(60, Math.max(1, Math.round(gain(s.d, k) / (gain(s.d, k) > 60 ? 1 : 1)))), x0 = X(k - 1), y0 = Y(k - 1), x1 = k === n ? w - 22 : X(k), y1 = k === n ? (T + B) / 2 : Y(k); for (let j = 0; j < nb; j++) { const dd = ((j * 0.618) % 1 - 0.5) * 18, e = Math.max(0, Math.min(1, f + ((j * 0.377) % 1 - 0.5) * 0.18)); g.fillStyle = c.cy; g.beginPath(); g.arc(x0 + (x1 - x0) * e + dd * 0.5, y0 + (y1 - y0) * e + dd * 0.35, 2.1, 0, TAU); g.fill(); } etiq(g, `× ${gain(s.d, k) < 1e4 ? nt(gain(s.d, k), 0) : '10' + String(Math.round(Math.log10(gain(s.d, k)))).replace(/\d/g, q => '⁰¹²³⁴⁵⁶⁷⁸⁹'[q])}`, w / 2, (T + B) / 2 + 5, c.cy, '600 16px system-ui'); } }
  const q = centre(), mx = Math.max(...nz.map(p => p[1]), 1), a = X0 - 0.15, b = X0 + 0.15, prof = s.vue === 'prof', ok = !isNaN(q.m);
  spectre($('#de_s', R), prof ? nz.map(([m, i]) => ({ m, i: i / mx, c: c.m, w: 2 })) : ok ? [{ m: q.m, i: 0.9, c: c.y, l: nt(q.m, 4), w: 3 }] : [], { a, b, titre: prof ? `profil : ${nt(N(), 0)} ions, maximum ${mx} par canal` : 'centroïde : un seul nombre par pic', marques: ok ? [{ x: q.m, c: c.y }, { x: X0, c: c.b1 }] : [], ymax: 1.2 });
  const e = ok ? (q.m - X0) / X0 * 1e6 : NaN; tex($('#de_l', R), String.raw`G=\delta^{${ND}}=${sci(gain(s.d, ND), 1)}\qquad\frac SB=\frac{N}{\sqrt{N+B}}=${col(H.o, nf(N() / Math.sqrt(N() + s.b * 48), 1))}\qquad\varepsilon=${col(H.y, ok ? nf(e, 1) + '\\ \\text{ppm}' : '?')}`); void rgba;
}
export default {
  id: 'detecteur', nav: 'Détecteur et statistique',
  html: `<div class="viz"><canvas id="de_m" style="height:170px" aria-label="Avalanche d'électrons dans un multiplicateur"></canvas><canvas id="de_s" style="height:190px" aria-label="Ions comptés dans chaque canal du pic"></canvas><div class="live" id="de_l"></div>
  <div class="ctrl">${SL('de_n', 'ions détectés', 0.5, 5, 0.05)}${SL('de_b', 'bruit de fond', 0, 20, 0.5)}${SL('de_d', 'électrons par choc δ', 1.5, 4, 0.1)}${SEG('de_v', 'affichage', [['prof', 'profil'], ['cen', 'centroïde']])}<div class="btns"><button class="pri" id="de_an"></button><button type="button" id="de_r">Refaire la mesure</button></div></div></div>
<div class="txt"><h2>Détecter : compter les ions un par un</h2>
<p>Un ion porte une charge de 1,6 × 10⁻¹⁹ coulomb. Aucun ampèremètre ne la voit. Pourtant, un spectromètre de masse détecte des ions <b>isolés</b>. Le secret : une avalanche.</p>
<h3>1. Le multiplicateur d'électrons</h3>
<p>L'ion heurte une surface sous haute tension et en arrache quelques électrons. Accélérés vers la surface suivante, ils en arrachent chacun d'autres, et ainsi de suite :</p>
<div class="eq" data-tex="G=\\delta^{\\,n}\\qquad(\\delta\\approx2\\text{ à }4\\text{ électrons par choc, }n\\text{ étages})"></div>
<p>Avec δ = 3 et 12 étages, un ion devient 500 000 électrons en quelques nanosecondes : une impulsion facile à compter. Le <b>channeltron</b> remplace les étages par un tube conique continu. La <b>galette de microcanaux</b> (MCP) en aligne des millions, larges de 5 à 10 µm : sa surface plane et sa rapidité en font le détecteur des temps de vol.</p>
<h3>2. Ses limites</h3>
<ul><li><b>Saturation</b> : après une impulsion, le canal a besoin de se recharger. Deux ions trop proches n'en font qu'un (temps mort).</li><li><b>Discrimination de masse</b> : un ion lourd, donc lent, arrache moins d'électrons. On ajoute une <b>dynode de conversion</b> à ± 10 kV pour le réaccélérer.</li><li><b>Usure</b> : la surface se dégrade ; on augmente la tension d'année en année, puis on change le détecteur.</li></ul>
<p>L'orbitrap et le FT-ICR n'ont pas de multiplicateur : ils mesurent le courant image, sans détruire les ions, mais il leur en faut une dizaine au moins pour les voir.</p>
<h3>3. La statistique de comptage</h3>
<p>Les ions arrivent au hasard. Si l'on en attend N, on en compte N ± √N : c'est la <b>loi de Poisson</b>, une limite qu'aucun détecteur ne franchit.</p>
<div class="eq" data-tex="\\frac{\\sigma_N}{N}=\\frac1{\\sqrt N}:\\qquad100\\text{ ions}\\to10\\,\\%,\\qquad10\\,000\\text{ ions}\\to1\\,\\%"></div>
<p>Pour gagner un facteur 10 en précision, il faut <b>100 fois plus d'ions</b>. C'est la raison d'être de tous les perfectionnements de sources et d'optiques : ne pas perdre d'ions. Le même √N que les scans accumulés en RMN.</p>
<h3>4. Profil ou centroïde</h3>
<p>Le <b>profil</b> garde la forme du pic. Le <b>centroïde</b> le résume par sa position et son aire :</p>
<div class="eq" data-tex="\\bar m=\\frac{\\sum_k m_k\\,I_k}{\\sum_k I_k},\\qquad\\sigma_{\\bar m}\\approx\\frac{\\Delta m_{1/2}}{2{,}35\\,\\sqrt N}"></div>
<p>Les fichiers en centroïdes sont dix fois plus petits, et suffisent presque toujours. Mais l'opération est irréversible : deux pics mal séparés sont fondus en un seul, à une masse fausse.</p>
<div class="try"><b>Essaie :</b> avec 100 ions, refais la mesure dix fois et regarde l'erreur en ppm danser. Avec 10 000 ions, elle ne bouge presque plus. Le pic a pourtant la même largeur : la précision vient du nombre, pas seulement de la finesse.</div>
<p class="note">Pic simulé à m/z 500,25, large de 0,05 (R = 10 000), chaque canal tiré selon une loi de Poisson. Trait orange : vraie position ; trait vert : position mesurée.</p></div>`,
  init(root) { R = root; const f = () => { nz = null; draw(); }; slider(R, 'de_n', s, 'n', () => nt(N(), 0), f); slider(R, 'de_b', s, 'b', v => nt(v, 1), f); slider(R, 'de_d', s, 'd', v => nt(v, 1), draw); seg(R, 'de_v', s, 'vue', draw); but = lecture(R, 'de_an', s, 'Animer'); void but; $('#de_r', R).onclick = () => { g0++; f(); }; void ev; }, draw,
  tick(dt) { if (!s.play) return; s.t += dt * 0.6; draw(); },
};
