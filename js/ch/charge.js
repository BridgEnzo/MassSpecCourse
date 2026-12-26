import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, text, etiq, titre, boule, dash } from '../core.js';
import { spectre } from '../spectre.js';
import { massif, averagine, MP, DN, mono } from '../moteur/chimie.js';

// Chapitre 3 : m/z, états de charge, déconvolution.
const PROT = { ubi: ['ubiquitine', 8564.8, 10], myo: ['myoglobine', 16951.5, 16], anh: ['anhydrase carbonique', 29024, 27], pep: ['peptide', 1758.93, 2] };
const s = { p: 'myo', h: 12, vue: 'env' };
let R, sh;
const pr = () => PROT[s.p];
/** enveloppe de charges : [{z, x, i}] */
function env() { const [, M, z0] = pr(), l = Math.max(0.7, z0 * 0.17), o = []; for (let z = Math.max(1, Math.round(z0 - 2.4 * l)); z <= z0 + 2.4 * l; z++) o.push({ z, x: M / z + MP, i: Math.exp(-((z - z0) ** 2) / (2 * l * l)) }); return o; }
/** hypothèse : le pic le plus intense porte h charges ; on en déduit les autres */
function essai() { const e = env(), k = e.reduce((a, p, i) => p.i > e[a].i ? i : a, 0); return e.map((p, i) => ({ ...p, zh: s.h + (i - k), M: (s.h + (i - k)) * (p.x - MP) })).filter(p => p.zh > 0 && p.i > 0.05); }
function draw() {
  const c = C(), e = env(), [nom, M, z0] = pr(), t = essai(), bon = s.h === z0;
  if (s.vue === 'env') { const a = Math.min(...e.map(p => p.x)), b = Math.max(...e.map(p => p.x)), d = Math.max(30, (b - a) * 0.08); spectre($('#ch_s', R), e.map(p => { const q = t.find(u => u.z === p.z); return { m: p.x, i: p.i, l: q ? `${q.zh}+` : '', c: c.m, ct: bon ? c.y : c.b1 }; }), { a: a - d, b: b + d, titre: `${nom} : un pic par état de charge` }); }
  else { // zoom isotopique sur le pic le plus intense
    const p = e.reduce((x, y) => y.i > x.i ? y : x), f = averagine(M), q = massif(f), mx = Math.max(...q.map(x => x[1])), dec = M - q.reduce((u, x) => u + x[0] * x[1], 0) / q.reduce((u, x) => u + x[1], 0), l = q.filter(x => x[1] > mx * 0.01).map(x => ({ m: (x[0] + dec) / p.z + MP, i: x[1] / mx, c: c.m })), a = l[0].m, b = l.at(-1).m, m = (b - a) * 0.12 + 0.02;
    spectre($('#ch_s', R), l, { a: a - m, b: b + m, titre: `zoom isotopique : écart ${nt(DN / p.z, 4)}, donc z = ${p.z}` });
  }
  { // masses déduites de chaque pic sous l'hypothèse
    const [g, w, h] = setup($('#ch_m', R)), ms = t.map(p => p.M), lo = Math.min(...ms, M * 0.9), hi = Math.max(...ms, M * 1.1), T = 34, B = h - 24, Y = m => B - (m - lo) / (hi - lo) * (B - T), X = i => 60 + (i + 0.5) / t.length * (w - 74), moy = ms.reduce((a, b) => a + b, 0) / ms.length, et = Math.sqrt(ms.reduce((a, b) => a + (b - moy) ** 2, 0) / ms.length);
    titre(g, 'masse déduite de chaque pic : z × (m/z − 1,0073)', 8, 16, w - 16, c.ink); dash(g, 56, Y(moy), w - 12, Y(moy), bon ? c.y : c.mut, 1.4); etiq(g, nt(moy / 1000, 2), 52, Y(moy) + 4, bon ? c.y : c.mut, '600 12px system-ui', 'right'); etiq(g, 'kDa', 8, h - 6, c.mut, '11px system-ui', 'left');
    t.forEach((p, i) => { boule(g, X(i), Y(p.M), 5, bon ? c.y : c.b1); etiq(g, `${p.zh}+`, X(i), h - 6, c.mut, '12px system-ui'); });
    text(g, bon ? 'toutes les masses sont égales : z est juste' : `dispersion : ± ${nt(et, 0)} Da`, w - 10, T - 2, bon ? c.y : c.b1, '600 13px system-ui', 'right');
  }
  const k = e.reduce((a, p, i) => p.i > e[a].i ? i : a, 0), p1 = e[k], p2 = e[Math.max(0, k - 1)];
  tex($('#ch_l', R), p2 === p1 ? String.raw`M=z\,(m/z-m_p)=${s.h}\times(${nf(p1.x, 2)}-1{,}007)=${col(H.m, nf(s.h * (p1.x - MP), 1))}` : String.raw`z_1=\frac{x_2-m_p}{x_2-x_1}=\frac{${nf(p2.x - MP, 2)}}{${nf(p2.x, 2)}-${nf(p1.x, 2)}}=${col(H.o, nf((p2.x - MP) / (p2.x - p1.x), 2))}\qquad M=${col(H.m, nf(s.h * (p1.x - MP), 0) + '\\ \\text{Da}')}`);
}
export default {
  id: 'charge', nav: 'm/z et états de charge',
  html: `<div class="viz"><canvas id="ch_s" style="height:190px" aria-label="Spectre : enveloppe des états de charge, ou zoom isotopique"></canvas><canvas id="ch_m" style="height:150px" aria-label="Masse déduite de chaque pic selon l'hypothèse de charge"></canvas><div class="live" id="ch_l"></div>
  <div class="ctrl">${SL('ch_h', 'charge supposée du pic le plus haut', 1, 34)}${SEG('ch_p', 'molécule', Object.entries(PROT).map(([k, v]) => [k, v[0]]))}${SEG('ch_v', 'vue', [['env', 'enveloppe de charges'], ['iso', 'zoom isotopique']])}</div></div>
<div class="txt"><h2>m/z : l'appareil ne mesure pas la masse</h2>
<p>Champs électriques et magnétiques agissent sur la <b>charge</b> d'un ion ; son inertie dépend de sa <b>masse</b>. Son mouvement ne dépend donc que du rapport des deux. L'axe d'un spectre de masse est <b>m/z</b> : m en unités de masse atomique, z en nombre de charges élémentaires. Un ion de 1000 u portant deux charges sort à m/z 500.</p>
<h3>1. Quelle charge ? Les adduits</h3>
<p>L'ion observé est rarement la molécule seule. Selon la source et le solvant :</p>
<table class="t"><tr><th>ion</th><th>m/z</th><th>origine</th></tr>
<tr><td>M⁺•</td><td>M − 0,00055</td><td>électron arraché (ionisation électronique)</td></tr>
<tr><td>[M+H]⁺</td><td>M + 1,00728</td><td>proton gagné (électrospray, MALDI, APCI)</td></tr>
<tr><td>[M+NH₄]⁺</td><td>M + 18,0338</td><td>tampon à l'ammonium</td></tr>
<tr><td>[M+Na]⁺, [M+K]⁺</td><td>M + 22,9892 ; + 38,9632</td><td>sels, verrerie</td></tr>
<tr><td>[M−H]⁻</td><td>M − 1,00728</td><td>proton perdu (mode négatif)</td></tr>
<tr><td>[M+nH]ⁿ⁺</td><td>(M + n × 1,00728)/n</td><td>électrospray de peptides et protéines</td></tr></table>
<p>Un écart de <b>21,982</b> entre deux pics trahit le couple H⁺/Na⁺ : c'est la façon la plus sûre de trouver M quand on n'est pas certain de l'ion.</p>
<h3>2. L'enveloppe d'une protéine</h3>
<p>En électrospray, une protéine capte beaucoup de protons, mais pas toujours le même nombre. On obtient une série de pics, chacun à</p>
<div class="eq" data-tex="x_z=\\frac{M+z\\,m_p}{z}=\\frac Mz+m_p"></div>
<p>C'est une chance : une protéine de 30 kDa apparaît vers m/z 1000, dans la gamme d'un analyseur ordinaire. En plus, chaque pic donne une mesure <b>indépendante</b> de M, et leur moyenne est très précise.</p>
<h3>3. La déconvolution</h3>
<p>Deux pics voisins portent z et z − 1 charges. Deux équations, deux inconnues :</p>
<div class="eq" data-tex="z_1=\\frac{x_2-m_p}{x_2-x_1},\\qquad M=z_1\\,(x_1-m_p)\\qquad(x_1<x_2)"></div>
<p>Le dessin du bas montre l'idée autrement. On suppose une charge pour le pic le plus haut ; les autres s'en déduisent. Si l'hypothèse est fausse, chaque pic donne une masse différente. Si elle est juste, <span class="y">toutes les masses coïncident</span>. Les logiciels de déconvolution font ce test pour toutes les masses possibles.</p>
<h3>4. La méthode des isotopes</h3>
<p>Quand la résolution suffit, un seul massif donne la charge. Deux isotopes voisins diffèrent de 1,00335 u, donc de <b>1,00335/z</b> sur l'axe m/z : 0,50 pour 2+, 0,33 pour 3+, 0,10 pour 10+. Passe en « zoom isotopique » pour voir le peigne se resserrer.</p>
<div class="eq" data-tex="z=\\frac{1{,}00335}{\\Delta(m/z)}\\qquad\\text{résolution nécessaire : }R\\gtrsim\\frac{m/z}{1/z}=M"></div>
<div class="try"><b>Essaie :</b> avec la myoglobine, fais varier la charge supposée jusqu'à aligner les points. Vérifie : la formule des deux pics donne la même réponse. Avec 15 ou 17, l'erreur sur M dépasse 1000 Da : impossible de s'y tromper.</div>
<div class="try"><b>À retenir :</b> les pics d'une protéine se resserrent vers les petits m/z. Un peigne qui se resserre vers la gauche, c'est une enveloppe de charges ; un peigne à pas constant de 44,026, c'est un polymère (ici le PEG, contaminant très courant).</div></div>`,
  init(root) { R = root; sh = slider(R, 'ch_h', s, 'h', v => v + '+', draw); seg(R, 'ch_p', s, 'p', () => { sh.set(Math.max(1, pr()[2] - 3)); draw(); }); seg(R, 'ch_v', s, 'vue', draw); void mono; }, draw,
};
