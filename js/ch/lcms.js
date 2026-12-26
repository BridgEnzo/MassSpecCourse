import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, plot, coalesce, recadrer } from '../core.js';
import { spectre } from '../spectre.js';
import { MOLS, MH, spectreCID, ion } from '../moteur/msms.js';
import { alea } from '../moteur/ions.js';
// Chapitre 19 : chromatographie liquide couplée ; chromatogrammes extraits ; dosage par étalon interne.
const K = ['paracetamol', 'theobromine', 'theophylline', 'cafeine', 'cocaine'], A = [0.8, 0.5, 0.35, 1, 0.12], W = 0.11; // tr (min) dans MOLS
const s = { t: 4.2, vue: 'chr', mode: 'tic', k: 'cafeine', c: 5, sup: 40, ei: 1, g: 1 };
let R;
const pic = (t, i) => A[i] * Math.exp(-(((t - MOLS[K[i]].tr) / W) ** 2) / 2);
const r0 = alea(2), FOND = Array.from({ length: 401 }, () => 0.5 + r0() * 0.12), PIED = Array.from({ length: 401 }, () => r0());
/** droite des moindres carrés */
export function droite(P) { const n = P.length, mx = P.reduce((a, p) => a + p[0], 0) / n, my = P.reduce((a, p) => a + p[1], 0) / n, b = P.reduce((a, p) => a + (p[0] - mx) * (p[1] - my), 0) / P.reduce((a, p) => a + (p[0] - mx) ** 2, 0), a = my - b * mx, s2 = P.reduce((q, p) => q + (p[1] - a - b * p[0]) ** 2, 0), st = P.reduce((q, p) => q + (p[1] - my) ** 2, 0); return { a, b, r2: 1 - s2 / st, sy: Math.sqrt(s2 / (n - 2)) }; }
function draw() { s.vue === 'chr' ? chromato() : dosage(); $('#lc_a', R).hidden = s.vue !== 'chr'; $('#lc_b', R).hidden = s.vue === 'chr'; }
function chromato() {
  const c = C(), i = K.indexOf(s.k), pts = [], M = MH(s.k);
  for (let j = 0; j <= 400; j++) { const t = j / 50; let y; if (s.mode === 'tic') y = FOND[j] + K.reduce((a, _, q) => a + pic(t, q), 0); else if (s.mode === 'xic') y = 0.012 * PIED[j] + K.reduce((a, k, q) => a + (Math.abs(MH(k) - M) < 0.005 ? pic(t, q) : 0), 0); else y = 0.001 * PIED[j] + pic(t, i) * 0.6; pts.push([t, y]); }
  const mx = Math.max(...pts.map(p => p[1])), nom = { tic: 'courant ionique total (TIC)', xic: `chromatogramme extrait : m/z ${nt(M, 4)} ± 5 mu`, srm: `SRM : ${nt(M, 1)} → ${nt(ion(MOLS[s.k].frag[0][0]), 1)}` }[s.mode];
  plot($('#lc_c', R), [{ pts, color: s.mode === 'tic' ? c.cy : c.m, w: 1.8 }], { xmin: 0, xmax: 8, ymin: 0, ymax: mx * 1.12, marks: [{ x: s.t }], ticks: [0, 2, 4, 6].map(x => [x, x]), xlabel: 'min', title: nom });
  const L = [], q = alea(11); for (let j = 0; j < 40; j++) L.push({ m: 80 + q() * 260, i: 0.03 + 0.09 * q() ** 3, c: c.mut, a: 0.7 }); K.forEach((k, j) => { const y = pic(s.t, j); if (y > 0.004) { L.push({ m: MH(k), i: y, l: `${nt(MH(k), 3)} ${MOLS[k].nom}`, c: k === s.k ? c.m : c.cy, ct: c.ink }); L.push({ m: MH(k) + 1.003, i: y * 0.09, c: c.cy }); } });
  const mm = Math.max(...L.map(p => p.i), 0.15); spectre($('#lc_s', R), L.map(p => ({ ...p, i: p.i / mm })), { a: 80, b: 340, titre: `spectre à ${nt(s.t, 2)} min` });
  const sb = s.mode === 'tic' ? A[i] / 0.12 : s.mode === 'xic' ? A[i] / 0.012 : A[i] * 0.6 / 0.001; tex($('#lc_l', R), String.raw`t_R=${nf(MOLS[s.k].tr, 1)}\ \mathrm{min}\qquad N=5{,}54\Big(\frac{t_R}{w_{1/2}}\Big)^2=${nf(5.54 * (MOLS[s.k].tr / (2.355 * W)) ** 2, 0)}\qquad\frac SB\approx${col(H.m, nf(sb, 0))}`);
}
function dosage() {
  const c = C(), q = alea(s.g * 17 + 3), eff = 1 - s.sup / 100, C0 = [0.5, 1, 2, 5, 10], bruit = () => (q() + q() + q() - 1.5) * 0.045, f = () => 1 + (q() - 0.5) * 0.3; // f : dérive de la source, propre à chaque injection
  const mes = (x, e) => { const d = f(), a = x * 1000 * e * d * (1 + bruit()), b = 5 * 1000 * e * d * (1 + bruit()); return s.ei ? a / b : a / 1000; };
  const P = C0.map(x => [x, mes(x, 1)]), D = droite(P), y = mes(s.c, eff), x = (y - D.a) / D.b, ym = Math.max(D.a + D.b * 11, y) * 1.1;
  plot($('#lc_c', R), [{ pts: [[0, D.a], [11, D.a + 11 * D.b]], color: c.cy, w: 1.8 }, { pts: [[0, y], [x, y], [x, 0]], color: c.b1, w: 1.6, dash: true }], { xmin: 0, xmax: 11, ymin: Math.min(0, D.a), ymax: ym, dots: [...P.map(p => ({ x: p[0], y: p[1], color: c.cy })), { x, y, color: c.b1, r: 6 }], ticks: [0, 2, 4, 6, 8].map(v => [v, v]), xlabel: 'µg/mL', yticks: [[ym * 0.45, nt(ym * 0.45, 1)], [ym * 0.9, nt(ym * 0.9, 1)]], left: 42, title: s.ei ? 'rapport caféine / caféine-¹³C₃' : 'aire du pic de caféine (×1000)' });
  const e = (x - s.c) / s.c * 100, S = spectreCID('cafeine', 22); void S; spectre($('#lc_s', R), [{ m: MH('cafeine'), i: Math.min(1, s.c / 10) * eff + 0.02, l: 'caféine', c: c.m, w: 4 }, ...(s.ei ? [{ m: MH('cafeine') + 3.01006, i: 0.5 * eff, l: '¹³C₃-caféine', c: c.y, w: 4 }] : [])], { a: 190, b: 203, titre: `échantillon : signal réduit de ${s.sup} % par la matrice` });
  tex($('#lc_l', R), String.raw`x=\frac{y-a}{b}=\frac{${nf(y, 2)}-${nf(D.a, 2)}}{${nf(D.b, 3)}}=${col(H.o, nf(x, 2) + '\\ \\mu\\mathrm{g/mL}')}\qquad\text{erreur }${col(Math.abs(e) < 15 ? H.y : H.b, nf(e, 0) + '\\,\\%')}\qquad r^2=${nf(D.r2, 3)}`);
}
export default {
  id: 'lcms', nav: 'LC-MS et quantification',
  html: `<div class="viz"><canvas id="lc_c" style="height:190px" aria-label="Chromatogramme ou droite d'étalonnage"></canvas><canvas id="lc_s" style="height:170px" aria-label="Spectre à l'instant choisi, ou pics de l'analyte et de l'étalon"></canvas><div class="live" id="lc_l"></div>
  <div class="ctrl"><div id="lc_a" class="ctrl">${SL('lc_t', 'temps', 0, 8, 0.02)}${SEG('lc_m', 'signal affiché', [['tic', 'TIC'], ['xic', 'masse extraite (XIC)'], ['srm', 'SRM']])}${SEG('lc_k', 'composé', K.map(k => [k, MOLS[k].nom]))}</div><div id="lc_b" class="ctrl" hidden>${SL('lc_x', 'vraie concentration', 0.5, 10, 0.1)}${SL('lc_z', 'effet de matrice', 0, 90)}${SEG('lc_e', 'étalon interne', [[1, 'avec étalon interne'], [0, 'sans']])}<div class="btns"><button type="button" id="lc_r">Refaire les injections</button></div></div>${SEG('lc_v', 'vue', [['chr', 'chromatogramme'], ['dos', 'dosage']])}</div></div>
<div class="txt"><h2>LC-MS : séparer d'abord, peser ensuite</h2>
<p>Un extrait de plante, une goutte de sang, une eau de rivière contiennent des milliers de molécules. Les injecter toutes ensemble dans la source donne un spectre illisible, et elles se gênent pour s'ioniser. On les fait donc arriver <b>l'une après l'autre</b>, à la sortie d'une colonne de chromatographie.</p>
<h3>1. Des données à trois dimensions</h3>
<p>L'appareil enregistre un spectre complet plusieurs fois par seconde. Le fichier est un relief : temps, m/z, intensité. On en regarde des coupes :</p>
<ul><li><b>TIC</b> : la somme de tous les ions à chaque instant. Le fond du solvant y noie les petits pics.</li>
<li><b>XIC</b> : une seule masse, à quelques millièmes près. Le fond disparaît.</li>
<li><b>SRM</b> : une transition précurseur → fragment (chapitre {{ch:msms}}). Le fond est presque nul.</li></ul>
<p>Avec le TIC, la cocaïne est presque invisible ; avec le SRM, elle est seule. L'échantillon n'a pas changé : seule la <b>sélectivité</b> a augmenté.</p>
<h3>2. La masse ne suffit pas, le temps non plus</h3>
<p>Théobromine et théophylline ont la même masse exacte : leur XIC montre deux pics. Le <b>temps de rétention</b> les distingue. Pour identifier un composé sans doute raisonnable, on demande donc le temps de rétention, deux transitions SRM, et le bon rapport entre les deux.</p>
<h3>3. Assez de points par pic</h3>
<p>Un pic chromatographique dure 5 à 20 secondes. Pour mesurer son aire, il faut au moins une dizaine de points. Le <b>temps de cycle</b> limite donc ce que l'on peut faire pendant ce temps :</p>
<div class="eq" data-tex="\\text{points par pic}=\\frac{\\text{largeur du pic}}{\\text{temps de cycle}}\\gtrsim10"></div>
<h3>4. Doser : la droite d'étalonnage</h3>
<p>L'aire du pic est proportionnelle à la quantité, mais le facteur dépend de la molécule, de la source, du jour. On injecte donc des concentrations connues, on ajuste une droite, et on lit l'inconnue. Les limites usuelles :</p>
<div class="eq" data-tex="\\text{LOD}=\\frac{3{,}3\\,\\sigma}{b},\\qquad\\text{LOQ}=\\frac{10\\,\\sigma}{b}"></div>
<p>σ est l'écart-type du blanc ou de l'ordonnée à l'origine, b la pente.</p>
<h3>5. L'effet de matrice et l'étalon interne</h3>
<p>Dans le plasma, sels et phospholipides sortent en même temps que l'analyte et lui volent sa charge : le signal chute, parfois de 90 %. L'étalon préparé dans l'eau, lui, n'est pas touché : la mesure est <b>fausse</b>, sans que rien ne l'indique.</p>
<p>La parade : ajouter à tous les échantillons une quantité connue de la même molécule marquée au ¹³C ou au ²H. Elle sort au même instant, subit exactement les mêmes pertes, mais pèse quelques unités de plus. On mesure le <b>rapport</b> des deux signaux, et tout ce qui est commun se simplifie :</p>
<div class="eq" data-tex="\\frac{A}{A_{EI}}=\\frac{k\\,\\varepsilon\\,C}{k\\,\\varepsilon\\,C_{EI}}=\\frac{C}{C_{EI}}"></div>
<div class="try"><b>Essaie :</b> dans la vue « dosage », règle l'effet de matrice à 60 % et retire l'étalon interne : l'erreur explose. Remets-le : elle retombe à quelques pour cent, alors que le signal est toujours aussi faible.</div>
<p class="note">Temps de rétention indicatifs (colonne C18). Bruit et dérive de source tirés au sort. Le ²H décale légèrement le temps de rétention, pas le ¹³C.</p></div>`,
  init(root) { R = root; const u = coalesce(draw); slider(R, 'lc_t', s, 't', v => nt(v, 2) + ' min', u); seg(R, 'lc_m', s, 'mode', draw); seg(R, 'lc_k', s, 'k', () => { s.t = MOLS[s.k].tr; $('#lc_t', R).value = s.t; $('#lc_to', R).textContent = nt(s.t, 2) + ' min'; draw(); }); slider(R, 'lc_x', s, 'c', v => nt(v, 1) + ' µg/mL', u); slider(R, 'lc_z', s, 'sup', v => '−' + v + ' %', u); seg(R, 'lc_e', s, 'ei', draw); seg(R, 'lc_v', s, 'vue', () => { draw(); recadrer(); }); $('#lc_r', R).onclick = () => { s.g++; draw(); }; }, draw,
};
