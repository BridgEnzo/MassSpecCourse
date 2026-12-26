import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, plot } from '../core.js';
import { spectre } from '../spectre.js';
import { EL, massif } from '../moteur/chimie.js';

// Chapitre 2 : le massif isotopique, d'une pièce de monnaie à la courbe en cloche.
const s = { e: 'Cl', n: 2 };
const MAXN = { Cl: 12, Br: 10, C: 250, S: 40, Si: 20, Sn: 3 };
let R, sn;
const bin = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
function draw() {
  const c = C(), e = EL[s.e], l = massif({ [s.e]: s.n }), mx = Math.max(...l.map(x => x[1])), A = l.map(([m, p]) => ({ A: Math.round(m), m, p })), a0 = A[0].A, dern = A.filter(x => x.p > mx * 0.004).at(-1).A, prem = A.find(x => x.p > mx * 0.004).A;
  const large = dern - prem > 40;
  spectre($('#is_m', R), A.map(x => ({ m: x.A, i: x.p / mx, l: x.p / mx > 0.012 ? nt(x.p * 100, x.p > 0.1 ? 1 : 2) + ' %' : '', c: x.A === a0 ? c.m : c.cy, ct: c.ink })), { a: prem - (large ? 3 : 1.5), b: Math.max(dern + 1.5, prem + 5), titre: `massif de ${s.e}${s.n > 1 ? String(s.n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]) : ''} : probabilité de chaque masse`, xl: 'masse (u)' });
  // probabilité de M, M+1 (ou M+2)… en fonction du nombre d'atomes
  const pas = s.e === 'C' || s.e === 'S' ? 1 : e.iso[1][0] - e.iso[0][0], N = MAXN[s.e], K = [c.m, c.a, c.y, c.b1], S = [0, 1, 2, 3].map(() => []);
  for (let n = 1; n <= N; n += Math.max(1, Math.round(N / 60))) { const q = massif({ [s.e]: n }), b = Math.round(q[0][0]); S.forEach((p, k) => p.push([n, (q.find(x => Math.round(x[0]) === e.iso[0][0] * n + k * pas) || [0, 0])[1]])); void b; }
  plot($('#is_c', R), S.map((pts, k) => ({ pts, color: K[k], w: 2.2 })), { xmin: 1, xmax: N, ymin: 0, ymax: 1, marks: [{ x: s.n }], dots: S.map((p, k) => ({ x: s.n, y: (l.find(x => Math.round(x[0]) === e.iso[0][0] * s.n + k * pas) || [0, 0])[1], color: K[k] })), xlabel: `nombre de ${s.e} →`, ticks: [0, 0.25, 0.5, 0.75, 1].map(f => { const v = Math.round(1 + f * (N - 1)); return [v, String(v)]; }), title: `part de M (violet), M+${pas}, M+${2 * pas}, M+${3 * pas}` });
  const p = e.iso[1][2], M0 = (l.find(x => Math.round(x[0]) === e.iso[0][0] * s.n) || [0, 0])[1];
  tex($('#is_l', R), e.iso.length === 2
    ? String.raw`P(k)=\binom{${s.n}}{k}\,${nf(p, p < 0.1 ? 4 : 3)}^{\,k}\;${nf(1 - p, p < 0.1 ? 4 : 3)}^{\,${s.n}-k}\qquad ${col(H.m, `P(0)=${nf(M0 * 100, M0 > 0.01 ? 1 : 3)}\\,\\%`)}\qquad P(1)=${nf(bin(s.n, 1) * p * (1 - p) ** (s.n - 1) * 100, 1)}\,\%`
    : String.raw`\text{${e.iso.length} isotopes : convolution répétée ${s.n} fois}\qquad ${col(H.m, `P(M)=${nf(M0 * 100, 1)}\\,\\%`)}`);
}
export default {
  id: 'isotopes', nav: 'Massif isotopique',
  html: `<div class="viz"><canvas id="is_m" style="height:200px" aria-label="Massif isotopique : probabilité de chaque masse"></canvas><canvas id="is_c" style="height:140px" aria-label="Probabilités de M, M+1, M+2, M+3 selon le nombre d'atomes"></canvas><div class="live" id="is_l"></div>
  <div class="ctrl">${SL('is_n', 'nombre d’atomes', 1, 12)}${SEG('is_e', 'élément', Object.keys(MAXN).map(k => [k, `${k} · ${EL[k].n}`]))}</div></div>
<div class="txt"><h2>Le massif isotopique : la molécule signe son nom</h2>
<p>Une molécule ne donne pas un pic mais un <b>massif</b> : un pic par combinaison d'isotopes. Chaque atome tire son isotope au sort, indépendamment des autres. Le massif est donc un pur calcul de probabilités, que l'on peut faire avant même d'allumer l'appareil.</p>
<h3>1. Deux isotopes : la loi binomiale</h3>
<p>Pour n atomes d'un élément à deux isotopes, dont le plus lourd a une abondance p :</p>
<div class="eq" data-tex="P(k)=\\binom nk\\,p^k\\,(1-p)^{n-k},\\qquad k=0,1,\\dots,n"></div>
<p>Le chlore (³⁵Cl 75,8 %, ³⁷Cl 24,2 %) donne environ <b>3 : 1</b> pour un atome, <b>9 : 6 : 1</b> pour deux. Le brome (⁷⁹Br 50,7 %, ⁸¹Br 49,3 %) donne <b>1 : 1</b>, puis <b>1 : 2 : 1</b>, exactement comme les multiplets de la RMN, et pour la même raison : le triangle de Pascal.</p>
<table class="t"><tr><th>élément</th><th>pic</th><th>intensité pour 1 atome</th><th>ce qu'on en tire</th></tr>
<tr><td>C</td><td>M+1</td><td>1,08 % de M</td><td>nombre de C ≈ (M+1)/M ÷ 1,1 %</td></tr>
<tr><td>N</td><td>M+1</td><td>0,37 %</td><td>petite correction</td></tr>
<tr><td>O</td><td>M+2</td><td>0,21 %</td><td>difficile à voir</td></tr>
<tr><td>S</td><td>M+2</td><td>4,5 %</td><td>présence de soufre</td></tr>
<tr><td>Si</td><td>M+1, M+2</td><td>5,1 % et 3,4 %</td><td>silicones, dérivés silylés</td></tr>
<tr><td>Cl</td><td>M+2</td><td>32 %</td><td>nombre de chlores</td></tr>
<tr><td>Br</td><td>M+2</td><td>97 %</td><td>nombre de bromes</td></tr></table>
<h3>2. Plusieurs éléments : la convolution</h3>
<p>Les tirages étant indépendants, le massif d'une molécule est le <b>produit de convolution</b> des massifs de ses éléments :</p>
<div class="eq" data-tex="P_{AB}(m)=\\sum_{m'}P_A(m')\\,P_B(m-m')"></div>
<p>En pratique : on recopie le massif de A autour de chaque pic de B, avec la bonne hauteur, et on additionne. Le programme procède ainsi, en doublant : le massif de C₂₅₀ s'obtient en huit étapes au lieu de 250.</p>
<h3>3. Quand la molécule grandit</h3>
<p>Choisis le carbone et augmente n. Pour une petite molécule, <b class="mm">M</b> domine. Vers 90 carbones, M+1 le dépasse. Au-delà, le massif s'arrondit en cloche, et le pic monoisotopique finit par <b>disparaître dans le bruit</b> : pour une protéine de 20 kDa, il ne représente que quelques cent-millièmes du massif.</p>
<div class="eq" data-tex="\\text{largeur du massif}\\ \\sigma\\approx\\sqrt{n\\,p\\,(1-p)}\\ \\mathrm u\\qquad\\text{croît comme }\\sqrt M"></div>
<p>Pour une protéine, on ne connaît pas la formule d'avance. On utilise un acide aminé moyen, l'<b>averagine</b> (C₄,₉₄H₇,₇₆N₁,₃₆O₁,₄₈S₀,₀₄, 111,1 u), pour prévoir la forme du massif et en déduire où se trouve le pic monoisotopique invisible.</p>
<h3>4. M+1 n'est pas exactement à +1</h3>
<p>¹³C − ¹²C = 1,00335 u ; ¹⁵N − ¹⁴N = 0,99703 u ; ³⁴S − ³²S = 1,99580 u. À très haute résolution, chaque pic du massif se divise donc en une <b>structure fine</b> : on y sépare ³⁴S de deux ¹³C (écart 0,011 u), ce qui compte les soufres directement. L'atelier du chapitre {{ch:formule}} permet de la voir.</p>
<div class="try"><b>Essaie :</b> retrouve le 9 : 6 : 1 de deux chlores, puis cherche combien de bromes donnent 1 : 3 : 3 : 1. Avec l'étain, dix isotopes : un composé organostannique se reconnaît au premier coup d'œil.</div>
<div class="try"><b>Question :</b> un spectre montre M à 100 % et M+1 à 11 %. Combien de carbones ? Environ 10. À condition que M+1 ne contienne pas de [M+H]⁺ : en ionisation électronique, une pression trop forte dans la source fausse ce comptage.</div></div>`,
  init(root) { R = root; sn = slider(R, 'is_n', s, 'n', v => nt(v, 0), draw); seg(R, 'is_e', s, 'e', () => { $('#is_n', R).max = MAXN[s.e]; sn.set(s.e === 'C' ? 60 : s.e === 'S' ? 6 : Math.min(2, MAXN[s.e])); draw(); }); }, draw,
};
