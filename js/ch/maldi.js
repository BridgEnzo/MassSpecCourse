import { $, C, H, SEG, seg, nf, nt, col, tex, setup, etiq, titre, boule, rgba, TAU } from '../core.js';
import { spectre } from '../spectre.js';
import { EI, spectreEI } from '../moteur/ei.js';
import { MP, mono, nominale } from '../moteur/chimie.js';
// Chapitre 8 : MALDI, APCI, APPI, et comment choisir sa source.
// domaine de chaque source : log10(masse) et polarité (0 à 10), en ellipse
const SRC = { EI: { n: 'EI', x: 2.15, y: 2.2, a: 0.75, b: 2.4, c: 'cy' }, APPI: { n: 'APPI', x: 2.6, y: 1.9, a: 0.62, b: 1.7, c: 'y' }, APCI: { n: 'APCI', x: 2.6, y: 4.6, a: 0.62, b: 2.2, c: 'x' }, ESI: { n: 'ESI', x: 3.6, y: 7.2, a: 1.8, b: 2.7, c: 'm' }, MALDI: { n: 'MALDI', x: 4.05, y: 6.2, a: 1.35, b: 3.2, c: 'b1' } };
const AN = { cafeine: ['caféine', 194.0804, 5.6], butanone: ['butanone', 72.0575, 3], toluene: ['toluène', 92.0626, 0.7], chol: ['cholestérol', 386.3549, 1.6], pep: ['peptide (1,8 kDa)', 1758.93, 8], myo: ['myoglobine', 16951.5, 8.2] };
const s = { src: 'MALDI', a: 'pep' };
let R;
const dans = (S, A) => ((Math.log10(A[1]) - S.x) / S.a) ** 2 + ((A[2] - S.y) / S.b) ** 2 <= 1.02;
function pics(c) {
  const A = AN[s.a], M = A[1], P = (m, i, l) => ({ m, i, l, c: c.m }); if (!dans(SRC[s.src], A)) return null;
  if (s.src === 'EI' && s.a === 'chol') return [[386, 1, 1], [368, 0.35, 1], [353, 0.25], [301, 0.28], [275, 0.45, 1], [255, 0.25], [213, 0.28], [145, 0.38, 1], [107, 0.45], [81, 0.48], [55, 0.55, 1], [43, 0.85, 1]].map(([m, i, l]) => ({ m, i, l: l ? String(m) : '', c: m === 386 ? c.m : c.cy, ct: c.ink }));
  if (s.src === 'EI') return spectreEI(s.a).map(p => ({ m: p.m, i: p.i, l: p.i > 0.09 && !p.iso ? String(p.m) : '', c: p.m >= Math.round(M) ? c.m : c.cy, ct: c.ink }));
  if (s.a === 'chol') return [P(369.352, 1, '[M+H−H₂O]⁺'), P(370.355, 0.3, ''), P(386.354, s.src === 'APPI' ? 0.45 : 0.06, s.src === 'APPI' ? 'M⁺•' : '')];
  if (s.a === 'toluene') return [P(M, 1, 'M⁺•'), P(M + 1.003, 0.077, '')];
  if (s.a === 'myo') { if (s.src === 'MALDI') return [P(M + MP, 1, '[M+H]⁺'), P(M / 2 + MP, 0.35, '[M+2H]²⁺'), P(2 * M + MP, 0.12, '[2M+H]⁺')]; return Array.from({ length: 13 }, (_, k) => k + 10).map(z => P(M / z + MP, Math.exp(-((z - 16) ** 2) / 15), z % 2 ? '' : z + '+')); }
  if (s.a === 'pep') return s.src === 'MALDI' ? [P(M + MP, 1, '[M+H]⁺'), P(M + 22.9892, 0.22, '[M+Na]⁺'), P(379.09, 0.5, 'matrice'), P(190.05, 0.7, 'matrice')] : [P(M / 2 + MP, 1, '2+'), P(M / 3 + MP, 0.45, '3+'), P(M + MP, 0.1, '1+')];
  return [P(M + MP, 1, '[M+H]⁺'), P(M + MP + 1.003, 0.1, ''), ...(s.src === 'ESI' ? [P(M + 22.9892, 0.25, '[M+Na]⁺')] : [])];
}
function draw() {
  const c = C(); { const [g, w, h] = setup($('#ml_c', R)), L = 26, B = h - 24, T = 26, X = l => L + (l - 1.4) / 4.2 * (w - L - 12), Y = p => B - p / 10 * (B - T); titre(g, 'quelle source pour quelle molécule ?', 8, 16, w - 16, c.ink);
    g.strokeStyle = 'rgba(178,200,225,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, T); g.lineTo(L, B); g.lineTo(w - 10, B); g.stroke(); for (const [l, t] of [[2, '100'], [3, '1 000'], [4, '10⁴'], [5, '10⁵']]) etiq(g, t, X(l), h - 6, c.mut, '11px system-ui'); etiq(g, 'masse (Da)', w - 4, h - 6, c.mut, '11px system-ui', 'right');
    g.save(); g.translate(14, (T + B) / 2); g.rotate(-Math.PI / 2); g.fillStyle = c.mut; g.font = '13px Barlow, system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('polarité', 0, 0); g.restore();
    g.save(); g.beginPath(); g.rect(L, T, w - L - 6, B - T); g.clip(); for (const k in SRC) { const S = SRC[k], on = k === s.src, q = c[S.c]; g.fillStyle = rgba(q, on ? 0.34 : 0.1); g.strokeStyle = rgba(q, on ? 1 : 0.5); g.lineWidth = on ? 2.4 : 1.2; g.beginPath(); g.ellipse(X(S.x), Y(S.y), X(S.x + S.a) - X(S.x), Y(0) - Y(S.b), 0, 0, TAU); g.fill(); g.stroke(); } g.restore();
    const A = AN[s.a]; for (const k in AN) if (k !== s.a) boule(g, X(Math.log10(AN[k][1])), Y(AN[k][2]), 3.5, c.mut); boule(g, X(Math.log10(A[1])), Y(A[2]), 7, c.ink); etiq(g, A[0], X(Math.log10(A[1])), Y(A[2]) - 12, c.ink, '600 13px system-ui', 'center', [[0, 0], [0, 30]]);
    const P = { EI: [1.75, 1.2], APPI: [3, 0.8], APCI: [2.75, 5.6], ESI: [2.6, 8.4], MALDI: [4.9, 5] }; for (const k in SRC) etiq(g, k, X(P[k][0]), Y(P[k][1]), c[SRC[k].c], '600 14px system-ui', 'center', [[0, 0], [0, 16], [0, -16]]); }
  const p = pics(c), A = AN[s.a]; if (p) { const a = Math.min(...p.map(x => x.m)), b = Math.max(...p.map(x => x.m)), d = Math.max(12, (b - a) * 0.09); spectre($('#ml_s', R), p, { a: Math.max(0, a - d), b: b + d, titre: `${A[0]} en ${s.src}` }); }
  else { const [g, w, h] = setup($('#ml_s', R)); titre(g, `${A[0]} en ${s.src} : pas de signal exploitable`, 8, 16, w - 16, c.b); const pq = s.src === 'EI' ? (A[1] > 800 ? 'ne passe pas en phase gazeuse' : 'domaine non adapté') : s.src === 'MALDI' ? (A[1] < 600 ? 'cachée par les pics de la matrice' : 'peu ionisable') : A[2] < 4 ? 'trop peu polaire pour se charger' : A[1] > 1500 ? 'trop grosse pour être vaporisée' : 'domaine non adapté'; etiq(g, pq, w / 2, h / 2 + 10, c.ink, '600 15px system-ui'); }
  tex($('#ml_l', R), { EI: 'M+e^-\\to M^{+\\bullet}+2e^-', APCI: 'H_3O^+(H_2O)_n+M\\to[M+H]^++(n+1)\\,H_2O', APPI: 'M+h\\nu\\,(10\\ \\mathrm{eV})\\to M^{+\\bullet}+e^-', ESI: '[M+nH]^{n+}\\ \\text{déjà présent dans la goutte}', MALDI: '\\text{matrice}+h\\nu\\to\\text{panache}\\;;\\quad mH^++M\\to m+[M+H]^+' }[s.src]);
  void nf; void nt; void col; void H; void EI; void mono; void nominale;
}
export default {
  id: 'maldi', nav: 'MALDI, APCI : choisir sa source',
  html: `<div class="viz"><canvas id="ml_c" style="height:220px" aria-label="Domaines d'emploi des sources selon la masse et la polarité"></canvas><canvas id="ml_s" style="height:160px" aria-label="Spectre de la molécule choisie avec la source choisie"></canvas><div class="live" id="ml_l"></div>
  <div class="ctrl">${SEG('ml_q', 'source', Object.keys(SRC).map(k => [k, k]))}${SEG('ml_a', 'molécule', Object.entries(AN).map(([k, v]) => [k, v[0]]))}</div></div>
<div class="txt"><h2>MALDI, APCI, APPI : à chaque molécule sa source</h2>
<p>Aucune source ne convient à tout. L'ionisation électronique demande une molécule volatile ; l'électrospray, une molécule qui se charge en solution. Les autres comblent les vides de cette carte.</p>
<h3>1. MALDI : un laser et une matrice</h3>
<p><i>Matrix-Assisted Laser Desorption/Ionization.</i> On mélange l'échantillon à un grand excès (1 000 à 10 000 fois) d'une petite molécule aromatique et acide, la <b>matrice</b>, puis on laisse cristalliser sur une plaque métallique. Un éclair de laser UV de quelques nanosecondes frappe les cristaux :</p>
<ol><li>la matrice absorbe toute l'énergie, l'échantillon presque rien ;</li><li>la couche superficielle s'envole d'un bloc, en un panache dense ;</li><li>dans le panache, la matrice donne un proton à la molécule.</li></ol>
<table class="t"><tr><th>matrice</th><th>usage</th></tr><tr><td>CHCA (acide α-cyano-4-hydroxycinnamique)</td><td>peptides</td></tr><tr><td>acide sinapinique</td><td>protéines</td></tr><tr><td>DHB (acide 2,5-dihydroxybenzoïque)</td><td>sucres, polymères, lipides</td></tr></table>
<p>Les ions sont surtout <b>monochargés</b> : un pic par molécule, facile à lire dans un mélange. En revanche m/z peut dépasser 100 000. Comme les ions partent par bouffées, l'analyseur naturel est le <b>temps de vol</b> (chapitre {{ch:tof}}). En dessous de m/z 500, les pics de la matrice gênent.</p>
<p>En déplaçant le laser pas à pas sur une coupe de tissu, on obtient une <b>image</b> : un spectre par pixel, donc une carte pour chaque molécule, sans marquage.</p>
<h3>2. APCI : une étincelle dans la vapeur</h3>
<p><i>Atmospheric Pressure Chemical Ionization.</i> La solution est vaporisée à 400 °C ; une aiguille à quelques kilovolts crée une <b>décharge couronne</b>. L'azote ionisé donne sa charge à l'eau, qui donne enfin un proton à l'échantillon. C'est une ionisation chimique à pression atmosphérique : robuste, tolérante aux sels, faite pour des molécules moyennement polaires de moins de 1500 Da (stéroïdes, lipides, médicaments).</p>
<h3>3. APPI : des photons</h3>
<p>Une lampe au krypton émet à 10,0 et 10,6 eV : assez pour ioniser un cycle aromatique, trop peu pour l'eau, l'azote ou le méthanol. Le bruit de fond est faible. C'est la source des hydrocarbures aromatiques et des molécules que l'ESI ignore.</p>
<h3>4. Dure ou douce ?</h3>
<table class="t"><tr><th>source</th><th>ion principal</th><th>fragments</th><th>couplage</th></tr>
<tr><td>EI</td><td>M⁺•</td><td>nombreux</td><td>chromatographie gazeuse</td></tr><tr><td>CI</td><td>[M+H]⁺</td><td>peu</td><td>chromatographie gazeuse</td></tr><tr><td>ESI</td><td>[M+nH]ⁿ⁺</td><td>presque aucun</td><td>chromatographie liquide</td></tr><tr><td>APCI, APPI</td><td>[M+H]⁺, M⁺•</td><td>peu</td><td>chromatographie liquide</td></tr><tr><td>MALDI</td><td>[M+H]⁺</td><td>peu</td><td>plaque, tissu</td></tr><tr><td>ICP</td><td>atomes M⁺</td><td>la molécule est détruite</td><td>analyse d'éléments</td></tr></table>
<p>À part : le <b>plasma à couplage inductif</b> (ICP), une flamme d'argon à 7000 K, réduit tout en atomes. On y perd la molécule mais on dose un métal au milliardième.</p>
<div class="try"><b>Essaie :</b> la myoglobine en MALDI puis en ESI : un pic à m/z 16 952 contre une série vers m/z 1000. Même protéine, même information, mais pas les mêmes besoins pour l'analyseur. Puis cherche une source pour le toluène.</div>
<p class="note">Les frontières des domaines sont indicatives. Spectres schématiques, m/z calculés. Le cholestérol perd facilement une molécule d'eau : on l'observe surtout à m/z 369,35.</p></div>`,
  init(root) { R = root; seg(R, 'ml_q', s, 'src', draw); seg(R, 'ml_a', s, 'a', draw); }, draw,
};
