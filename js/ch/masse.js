import { $, C, H, SL, SEG, seg, nf, nt, col, tex, setup, text, etiq, titre, boule, barre, dash, rgba } from '../core.js';
import { EL, lire, mono, moyenne, nominale, texF, ecrire, liaison, insaturation } from '../moteur/chimie.js';

// Chapitre 1 : unité de masse, isotopes, défaut de masse ; masses nominale, monoisotopique et moyenne.
const ISOS = [['H', 1], ['C', 12], ['C', 13], ['N', 14], ['O', 16], ['F', 19], ['P', 31], ['S', 32], ['Cl', 35], ['Fe', 56], ['Br', 79], ['I', 127]];
const EX = [['C8H10N4O2', 'caféine'], ['C6H12O6', 'glucose'], ['CHCl3', 'chloroforme'], ['C45H73N5O10S3', 'petit peptide'], ['C257H383N65O77S6', 'insuline']];
const s = { iso: 'C12', f: 'C8H10N4O2', ok: true };
const SUP = n => String(n).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
let R;
const cur = () => { const m = /([A-Z][a-z]?)(\d+)/.exec(s.iso); return [m[1], +m[2]]; };

function draw() {
  const c = C(), [e0, A0] = cur();
  { // défaut de masse de chaque isotope
    const [g, w, h] = setup($('#ma_d', R)), L = 44, B = h - 24, T = 30, X = A => L + Math.sqrt(A / 210) * (w - L - 14), Y = d => T + (15 - d) / 115 * (B - T);
    titre(g, 'défaut de masse : masse exacte − nombre de masse (mu)', 8, 16, w - 16, c.ink);
    for (const v of [0, -25, -50, -75, -100]) { g.strokeStyle = v ? 'rgba(178,200,225,.15)' : 'rgba(178,200,225,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, Y(v)); g.lineTo(w - 12, Y(v)); g.stroke(); etiq(g, String(v).replace('-', '−'), L - 6, Y(v) + 4, c.mut, '11px system-ui', 'right'); }
    for (const A of [1, 12, 50, 100, 200]) etiq(g, A, X(A), h - 6, c.mut, '11px system-ui'); etiq(g, 'A', w - 8, h - 6, c.mut, '11px system-ui', 'right');
    const [, x0] = [0, EL[e0].iso.find(i => i[0] === A0)]; let sel;
    for (const k in EL) for (const [A, m, ab] of EL[k].iso) { const p = [X(A), Y((m - A) * 1000)]; if (k === e0 && A === A0) { sel = p; continue; } boule(g, p[0], p[1], 2 + 3 * Math.sqrt(ab), k === e0 ? c.b1 : c.cy, 0.75); }
    dash(g, sel[0], sel[1], sel[0], Y(0), c.m, 1.4); boule(g, sel[0], sel[1], 7, c.m); etiq(g, `${SUP(A0)}${e0}  ${nt((x0[1] - A0) * 1000, 1)}`, sel[0], sel[1] - 13, c.m, '600 14px system-ui', 'center', [[0, 0], [44, 8], [0, 32], [-48, 8]]);
    for (const [k, A] of [['H', 1], ['N', 14], ['O', 16], ['S', 32], ['Fe', 56], ['Br', 79], ['I', 127], ['Pb', 208]]) { const i = EL[k].iso.find(z => z[0] === A); etiq(g, SUP(A) + k, X(A), Y((i[1] - A) * 1000) + 20, c.mut, '12px system-ui', 'center', [[0, 0], [18, -14], [0, -30]]); }
  }
  { // les trois masses d'une molécule, sur un même axe
    const [g, w, h] = setup($('#ma_m', R)), f = lire(s.f), N = nominale(f), Mo = mono(f), Me = moyenne(f), a = Math.min(N, Mo, Me), b = Math.max(N, Mo, Me), e = Math.max(b - a, 0.05), X = m => w * 0.17 + (m - a) / e * w * 0.66, y = h * 0.58;
    titre(g, `trois masses pour ${ecrire(f)}`, 8, 16, w - 16, c.ink); g.strokeStyle = 'rgba(178,200,225,.6)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke();
    [[N, 'nominale', c.cy, nt(N, 0), -1], [Mo, 'monoisotopique', c.m, nt(Mo, 4), 1], [Me, 'moyenne', c.b1, nt(Me, 3), -1]].forEach(([m, n, k, v, d]) => { const l = Math.min(h * 0.17, 26), x = X(m); barre(g, x, y, y - d * l * 0.7, 5, k); boule(g, x, y - d * l * 0.7, 5, k); const y1 = y - d * l * 0.7 + (d > 0 ? -22 : 17); etiq(g, n, x, y1, k, '600 13px system-ui', 'center', [[0, 0], [0, d > 0 ? -30 : 28]]); etiq(g, v, x, y1 + 15, k, '600 13px system-ui', 'center', [[0, 0], [0, d > 0 ? -30 : 28]]); });
  }
  const l = liaison(e0, A0), i = EL[e0].iso.find(x => x[0] === A0), f = lire(s.f), n = Object.keys(f);
  tex($('#ma_l', R), String.raw`\begin{gathered}m(${texF(f)})=${n.slice(0, 4).map(k => `${f[k] > 1 ? f[k] + '\\times' : ''}${nf(EL[k].iso.reduce((a, b) => b[2] > a[2] ? b : a)[1], 4)}`).join('+')}${n.length > 4 ? '+\\dots' : ''}\\=${col(H.m, nf(mono(f), 4) + '\\ \\mathrm{u}')}\end{gathered}`.replace('\\\\=', '\\\\ ='));
  tex($('#ma_e', R), String.raw`\Delta m=Z\,m_{^1\mathrm H}+N\,m_n-m(^{${A0}}\mathrm{${e0}})=${nf(l.dm, 5)}\ \mathrm u\;\Rightarrow\;E=\Delta m\,c^2=${nf(l.E, 1)}\ \mathrm{MeV}\;(${nf(l.En, 2)}\text{ par nucléon})`);
  $('#ma_i', R).innerHTML = `<b>${SUP(A0)}${e0}</b>, ${EL[e0].n} : masse ${nt(i[1], 5)} u, abondance ${nt(i[2] * 100, i[2] < 0.01 ? 3 : 2)} %. <b>${ecrire(f)}</b> : ${insaturation(f) % 1 ? 'nombre impair de valences (radical ou ion)' : `${nt(insaturation(f), 0)} insaturation(s)`}.`;
}

export default {
  id: 'masse', nav: 'Masse, isotopes, défaut de masse',
  html: `<div class="viz">
  <canvas id="ma_d" style="height:200px" aria-label="Défaut de masse des isotopes en fonction du nombre de masse"></canvas><canvas id="ma_m" style="height:130px" aria-label="Masses nominale, monoisotopique et moyenne de la molécule choisie"></canvas>
  <div class="live" id="ma_l"></div>
  <div class="ctrl">${SEG('ma_q', 'isotope', ISOS.map(([e, a]) => [e + a, SUP(a) + e]))}
  <div class="champ"><label for="ma_f">formule brute</label><input id="ma_f" type="text" autocomplete="off" spellcheck="false"></div>
  <div class="btns" id="ma_x">${EX.map(([f, n]) => `<button type="button" data-f="${f}">${n}</button>`).join('')}</div></div></div>
<div class="txt"><h2>Peser un atome : pourquoi les masses ne sont pas entières</h2>
<p>La spectrométrie de masse pèse des molécules une par une. Avant d'entrer dans l'appareil, il faut savoir ce qu'on pèse, et avec quelle unité. Un gramme n'aide pas : une molécule de caféine pèse 3,2 × 10⁻²² g.</p>
<h3>1. L'unité de masse atomique</h3>
<p>Par définition, un atome de <b>¹²C</b> neutre, au repos et dans son état fondamental pèse exactement 12 unités :</p>
<div class="eq" data-tex="1\\ \\mathrm u=1\\ \\mathrm{Da}=\\tfrac1{12}\\,m(^{12}\\mathrm C)=1{,}66054\\times10^{-27}\\ \\mathrm{kg}"></div>
<p>L'unité s'écrit <b>u</b> ou <b>Da</b> (dalton) ; c'est la même chose. On parle de kDa pour les protéines. Une mole de particules de 1 u pèse, à très peu près, 1 g.</p>
<h3>2. Isotopes et nombre de masse</h3>
<p>Un noyau contient Z protons et N neutrons ; le <b>nombre de masse</b> A = Z + N est un entier. Deux atomes de même Z et de N différents sont des <b>isotopes</b>. En RMN, seuls certains isotopes répondent. En masse, <b>tous apparaissent</b>, chacun à sa place : un spectre de masse est d'abord un comptage d'isotopes.</p>
<p class="res" id="ma_i"></p>
<h3>3. Le défaut de masse : E = mc² sur la balance</h3>
<p>La masse exacte d'un atome n'est pas un entier. Un noyau pèse un peu <b>moins</b> que ses protons et neutrons séparés : la différence est partie en énergie quand ils se sont liés.</p>
<div class="eq" id="ma_e"></div>
<p>Comme le ¹²C sert de zéro, chaque isotope a sa signature, en millièmes d'unité (mu) sur le dessin du haut :</p>
<table class="t"><tr><th>élément</th><th>masse exacte</th><th>effet dans une molécule</th></tr>
<tr><td>¹H</td><td>1,00783</td><td>excès : +7,8 mu par H, d'où les lipides à m/z « ,5 » ou « ,6 »</td></tr>
<tr><td>¹⁴N</td><td>14,00307</td><td>léger excès : +3,1 mu</td></tr>
<tr><td>¹⁶O</td><td>15,99491</td><td>déficit : −5,1 mu, les sucres restent près de l'entier</td></tr>
<tr><td>³²S, ³⁵Cl, ⁷⁹Br, ¹²⁷I</td><td>31,972 ; 34,969 ; 78,918 ; 126,904</td><td>fort déficit : l'iode se repère à l'œil</td></tr></table>
<p>C'est ce qui rend la <b>masse exacte</b> si informative : CO, N₂ et C₂H₄ pèsent tous « 28 », mais 27,9949, 28,0061 et 28,0313 u. Un appareil assez précis lit donc la <b>formule</b> et pas seulement la masse (chapitre {{ch:resolution}}).</p>
<h3>4. Trois masses, trois usages</h3>
<table class="t"><tr><th>masse</th><th>calcul</th><th>quand l'utiliser</th></tr>
<tr><td><b>nominale</b></td><td>isotope le plus abondant, masses entières</td><td>basse résolution, spectres d'ionisation électronique</td></tr>
<tr><td><b>monoisotopique</b></td><td>isotope le plus abondant, masses exactes</td><td>haute résolution : c'est le premier pic du massif</td></tr>
<tr><td><b>moyenne</b></td><td>masses atomiques du tableau périodique, pondérées par l'abondance</td><td>grosses molécules dont les isotopes ne sont pas séparés ; pesées de chimiste</td></tr></table>
<div class="try"><b>Attention :</b> la masse molaire du flacon (194,19 g/mol pour la caféine) est la masse <b>moyenne</b>. Sur un spectre, le pic est à la masse <b>monoisotopique</b> (194,0804, plus la charge). Confondre les deux est l'erreur classique du débutant.</div>
<h3>5. Peser un ion, pas une molécule</h3>
<p>Un spectromètre ne voit que des <b>ions</b>. Il faut donc ajouter ou retirer ce qui porte la charge. Perdre un électron enlève 0,00055 u ; gagner un proton ajoute 1,00728 u, soit la masse de H <b>moins</b> celle de l'électron. À 5 ppm près sur m/z 100, oublier l'électron suffit à se tromper.</p>
<div class="eq" data-tex="m([M+H]^+)=M+m_{\\mathrm H}-m_e=M+1{,}00728\\ \\mathrm u"></div>
<div class="try"><b>Essaie :</b> choisis ¹²C, puis ⁵⁶Fe : l'énergie de liaison par nucléon passe par son maximum près du fer. Puis compare le chloroforme et l'insuline : pour l'un, l'écart entre masses monoisotopique et moyenne vient du chlore ; pour l'autre, des centaines de carbones.</div></div>`,
  init(root) {
    R = root; seg(R, 'ma_q', s, 'iso', draw); const i = $('#ma_f', R); i.value = s.f;
    i.addEventListener('input', () => { const f = lire(i.value); i.classList.toggle('bad', !f); i.setAttribute('aria-invalid', !f); if (f) { s.f = i.value; draw(); } });
    $('#ma_x', R).addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (b) { i.value = s.f = b.dataset.f; i.classList.remove('bad'); draw(); } }); void SL; void text; void rgba;
  }, draw,
};
