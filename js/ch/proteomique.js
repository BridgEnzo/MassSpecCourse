import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, etiq, titre, text, rgba, plot, lecture, coalesce, recadrer } from '../core.js';
import { spectre, gradue } from '../spectre.js';
import { trypsine, masse, hydro, MP } from '../moteur/peptide.js';
import { alea } from '../moteur/ions.js';
// Chapitre 20 : protéomique ascendante.
export const PROT = {
  ubi: ['ubiquitine', 'MQIFVKTLTGKTITLEVEPSDTIENVKAKIQDKEGIPPDQQRLIFAGKQLEDGRTLSDYNIQKESTLHLVLRLRGG'],
  myo: ['myoglobine de cheval', 'GLSDGEWQQVLNVWGKVEADIAGHGQEVLIRLFTGHPETLEKFDKFKHLKTEAEMKASEDLKKHGTVVLTALGGILKKKGHHEAELKPLAQSHATKHKIPIKYLEFISDAIIHVLHSKHPGDFGADAQGAMTKALELFRNDIAAKYKELGFQG'],
  lys: ['lysozyme de poule', 'KVFGRCELAAAMKRHGLDNYRGYSLGNWVCAAKFESNFNTQATNRNTDGSTDYGILQINSRWWCNDGRTPGSRNLCNIPCSALLSSDITASVNCAKKIVSDGNGMNAWVAWRNRCKGTDVQAWIRGCRL'],
};
const s = { vue: 'emp', p: 'myo', ppm: 20, seuil: 2.2, acq: 'dda', t: 0, play: false, top: 3 };
let R, but, vus = new Set(), MS2 = [];
const pep = k => trypsine(PROT[k][1], 0).map(x => ({ ...x, m: masse(x.s) + MP })).filter(x => x.m > 500 && x.m < 3200);
// carte LC-MS : peptides des trois protéines
const CARTE = (() => { const r = alea(21); return Object.keys(PROT).flatMap(k => trypsine(PROT[k][1], 0).filter(x => x.s.length > 4 && x.s.length < 27).map(x => ({ s: x.s, x: masse(x.s) / 2 + MP, i: Math.min(1, 0.05 + 0.95 * r() ** 2.2), t: Math.max(2, Math.min(38, 14 + hydro(x.s) * 0.55 + r() * 3)) }))).filter(p => p.x > 300 && p.x < 1300); })();
const TT = 40, CYC = 1.2, W2 = 0.7; // minutes ; largeur du pic (écart-type, exagéré)
const SC = (() => { const r = alea(8), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.2832 * r()), v = [], f = [], d = []; for (let k = 0; k < 900; k++) v.push(3.6 + 0.9 * g()); for (let k = 0; k < 700; k++) { f.push(1 + 0.62 * g()); d.push(1 + 0.62 * g()); } return { v, f, d }; })();
function draw() { for (const [id, v] of [['pr_e', 'emp'], ['pr_c', 'cyc'], ['pr_f', 'fdr']]) $('#' + id, R).hidden = s.vue !== v; ({ emp: empreinte, cyc: cycle, fdr })[s.vue](); }
function empreinte() {
  const c = C(), P = pep(s.p), r = alea(4), mes = P.map((x, k) => ({ ...x, mm: x.m * (1 + (r() - 0.5) * 8e-6), i: 0.25 + 0.75 * ((k * 0.618 + 0.2) % 1) * Math.exp(-(((x.m - 1500) / 1300) ** 2)) })), mx = Math.max(...mes.map(x => x.i));
  spectre($('#pr_a', R), mes.map(x => ({ m: x.mm, i: x.i / mx, l: nt(x.mm, 1), c: c.m, ct: c.ink })), { a: 500, b: 3200, titre: `empreinte massique après trypsine : ${PROT[s.p][0]}` });
  const SCO = Object.keys(PROT).map(k => { const T = trypsine(PROT[k][1], 1).map(x => masse(x.s) + MP); return [PROT[k][0], mes.filter(x => T.some(t => Math.abs(t - x.mm) / t * 1e6 < s.ppm)).length]; }), [g, w, h] = setup($('#pr_b', R)); titre(g, `masses retrouvées à ± ${s.ppm} ppm dans chaque protéine`, 8, 16, w - 16, c.ink);
  SCO.forEach(([n, v], k) => { const y = 34 + (h - 46) * (k + 0.5) / 3, L = Math.min(170, w * 0.42), l = w - L - 60, bon = n === PROT[s.p][0]; text(g, n, L - 8, y + 5, c.ink, '600 13px system-ui', 'right'); g.fillStyle = 'rgba(178,200,225,.14)'; g.fillRect(L, y - 8, l, 16); g.fillStyle = bon ? c.y : c.b1; g.fillRect(L, y - 8, l * v / mes.length, 16); text(g, `${v}/${mes.length}`, L + l + 6, y + 5, bon ? c.y : c.b1, '600 13px system-ui'); });
  const cov = P.reduce((a, x) => a + x.s.length, 0) / PROT[s.p][1].length; tex($('#pr_l', R), String.raw`\text{couverture}=\frac{\text{résidus vus}}{\text{total}}=${col(H.m, nf(cov * 100, 0) + '\\,\\%')}\qquad\text{coupe après K ou R, sauf avant P}`);
}
function cycle() {
  const c = C(), t = s.t * TT; { const [g, w, h] = setup($('#pr_a', R)), L = 46, T = 28, B = h - 22, X = q => L + q / TT * (w - L - 12), Y = m => B - (m - 300) / 1000 * (B - T); titre(g, s.acq === 'dda' ? `DDA : les ${s.top} plus intenses à chaque cycle` : 'DIA : toutes les fenêtres, à tour de rôle', 8, 16, w - 16, c.ink); gradue(300, 1300, 4).forEach(m => etiq(g, m, L - 6, Y(m) + 4, c.mut, '11px system-ui', 'right')); [0, 10, 20, 30].forEach(q => etiq(g, q, X(q), h - 5, c.mut, '11px system-ui')); etiq(g, 'min', w - 5, h - 5, c.mut, '11px system-ui', 'right');
    g.strokeStyle = 'rgba(178,200,225,.4)'; g.strokeRect(L, T, w - L - 12, B - T); if (s.acq === 'dia') MS2.forEach(([q, a, b]) => { g.fillStyle = rgba(c.b1, 0.13); g.fillRect(X(q), Y(b), Math.max(2, X(CYC / 8) - X(0)), Y(a) - Y(b)); }); CARTE.forEach(p => { if (p.t - 1.2 > t) return; const v = vus.has(p.s); g.fillStyle = v ? c.y : c.m; g.globalAlpha = 0.35 + 0.65 * p.i; g.beginPath(); g.ellipse(X(p.t), Y(p.x), 3 + 7 * p.i, 2 + 2 * p.i, 0, 0, 7); g.fill(); g.globalAlpha = 1; }); if (s.acq === 'dda') MS2.forEach(([q, m]) => { g.strokeStyle = c.b1; g.lineWidth = 1.6; g.beginPath(); g.arc(X(q), Y(m), 5, 0, 7); g.stroke(); }); g.fillStyle = c.b1; g.fillRect(X(t), T, 1.6, B - T); }
  const n = CARTE.filter(p => p.t < t).length, pts = [[0, 0]], V = []; void V; for (const [q, v] of hist) pts.push([q, v]); plot($('#pr_b', R), [{ pts, color: c.y, w: 2.2 }, { pts: Array.from({ length: 41 }, (_, k) => [k, CARTE.filter(p => p.t < k && k <= t + 1).length]).filter(p => p[0] <= t), color: c.m, dash: true }], { xmin: 0, xmax: TT, ymin: 0, ymax: CARTE.length * 1.08, ticks: [0, 10, 20, 30].map(q => [q, q]), xlabel: 'min', title: 'peptides fragmentés (vert) sur peptides sortis (violet)' });
  tex($('#pr_l', R), s.acq === 'dda' ? String.raw`\text{fragmentés : }${col(H.y, vus.size)}/${n}\qquad\text{fenêtre d'isolement }\approx1{,}4\ \mathrm{m/z},\ \text{exclusion dynamique}` : String.raw`\text{fragmentés : }${col(H.y, vus.size)}/${n}\qquad8\text{ fenêtres de }125\ \mathrm{m/z}\Rightarrow\text{spectres mélangés}`);
}
let hist = [];
function raz() { s.t = 0; vus = new Set(); MS2 = []; hist = []; s.pc = 0; }
function avance(dt) { // un cycle MS1 + MS2 toutes les CYC minutes
  const t0 = s.t * TT; s.t = Math.min(1, s.t + dt / 14); const t = s.t * TT; for (let q = Math.floor(t0 / CYC) + 1; q * CYC <= t; q++) { const x = q * CYC, el = CARTE.filter(p => Math.abs(p.t - x) < W2 * 1.4); if (s.acq === 'dda') el.map(p => [p, p.i * Math.exp(-(((p.t - x) / W2) ** 2) / 2)]).filter(p => !vus.has(p[0].s) && p[1] > 0.015).sort((a, b) => b[1] - a[1]).slice(0, s.top).forEach(([p]) => { vus.add(p.s); MS2.push([x, p.x]); }); else { for (let k = 0; k < 8; k++) MS2.push([x + k * CYC / 8, 300 + k * 125, 425 + k * 125]); el.filter(p => p.i > 0.06).forEach(p => vus.add(p.s)); } hist.push([x, vus.size]); }
}
function fdr() {
  const c = C(), H0 = (l, a = -1, b = 7, n = 48) => { const o = new Array(n).fill(0); l.forEach(x => { const k = Math.floor((x - a) / (b - a) * n); if (k >= 0 && k < n) o[k]++; }); return o; }, cib = H0([...SC.v, ...SC.f]), leu = H0(SC.d), mx = Math.max(...cib, ...leu), [g, w, h] = setup($('#pr_a', R)), L = 14, T = 30, B = h - 22, X = v => L + (v + 1) / 8 * (w - 2 * L); titre(g, 'scores : vraies séquences (violet), leurres (orange)', 8, 16, w - 16, c.ink);
  cib.forEach((v, k) => { const x = L + k / 48 * (w - 2 * L), l = (w - 2 * L) / 48; g.fillStyle = rgba(c.m, 0.75); g.fillRect(x, B - v / mx * (B - T), l - 1.5, v / mx * (B - T)); g.fillStyle = rgba(c.b1, 0.75); g.fillRect(x, B - leu[k] / mx * (B - T), l - 1.5, leu[k] / mx * (B - T)); }); for (const v of [0, 2, 4, 6]) etiq(g, v, X(v), h - 5, c.mut, '11px system-ui'); etiq(g, 'score', w - 5, h - 5, c.mut, '11px system-ui', 'right'); g.fillStyle = c.y; g.fillRect(X(s.seuil), T, 2, B - T); etiq(g, 'accepté →', X(s.seuil) + 6, T + 10, c.y, '600 13px system-ui', 'left', [[0, 0], [0, 16]]);
  const calc = x => { const a = SC.v.filter(v => v > x).length, f = SC.f.filter(v => v > x).length, d = SC.d.filter(v => v > x).length; return { n: a + f, d, vrai: f / Math.max(1, a + f), est: d / Math.max(1, a + f) }; }, q = calc(s.seuil), P = [], V = []; for (let x = -0.5; x <= 4; x += 0.1) { const o = calc(x); P.push([x, o.est * 100]); V.push([x, o.vrai * 100]); }
  plot($('#pr_b', R), [{ pts: P, color: c.b1, w: 2.2 }, { pts: V, color: c.y, w: 1.6, dash: true }, { pts: [[-0.5, 1], [4, 1]], color: c.mut, dash: true, w: 1 }], { xmin: -0.5, xmax: 4, ymin: 0, ymax: 45, marks: [{ x: s.seuil }], ticks: [0, 1, 2, 3].map(x => [x, x]), xlabel: 'seuil', yticks: [[1, '1 %'], [20, '20 %'], [40, '40 %']], left: 46, title: 'FDR estimé par les leurres, et vraie erreur (vert)' });
  tex($('#pr_l', R), String.raw`\text{FDR}\approx\frac{N_{\text{leurres}}}{N_{\text{cibles}}}=\frac{${q.d}}{${q.n}}=${col(q.est <= 0.01 ? H.y : H.o, nf(q.est * 100, 1) + '\\,\\%')}\qquad\text{identifications : }${col(H.m, q.n)}`);
}
export default {
  id: 'proteomique', nav: 'Protéomique',
  html: `<div class="viz"><canvas id="pr_a" style="height:210px" aria-label="Empreinte massique, carte LC-MS ou histogramme des scores selon la vue"></canvas><canvas id="pr_b" style="height:150px" aria-label="Protéines candidates, peptides identifiés ou taux de fausses découvertes selon la vue"></canvas><div class="live" id="pr_l"></div>
  <div class="ctrl">${SEG('pr_v', 'vue', [['emp', 'empreinte'], ['cyc', 'DDA et DIA'], ['fdr', 'fausses découvertes']])}<div id="pr_e" class="ctrl">${SL('pr_t', 'tolérance', 1, 1000)}${SEG('pr_p', 'protéine', Object.entries(PROT).map(([k, v]) => [k, v[0]]))}</div><div id="pr_c" class="ctrl" hidden>${SL('pr_n', 'MS/MS par cycle (DDA)', 1, 10)}${SEG('pr_q', 'acquisition', [['dda', 'DDA'], ['dia', 'DIA']])}<div class="btns"><button class="pri" id="pr_an"></button></div></div><div id="pr_f" class="ctrl" hidden>${SL('pr_s', 'seuil de score', -0.5, 4, 0.05)}</div></div></div>
<div class="txt"><h2>La protéomique : des milliers de protéines en une heure</h2>
<p>Une cellule humaine contient une dizaine de milliers de protéines différentes. Aucune méthode ne les pèse toutes entières. La stratégie dominante, dite <b>ascendante</b> (<i>bottom-up</i>), consiste à les couper en petits morceaux prévisibles, à identifier les morceaux, puis à remonter aux protéines.</p>
<h3>1. La trypsine, des ciseaux bien élevés</h3>
<p>Cette enzyme coupe <b>après chaque lysine (K) et arginine (R)</b>, sauf devant une proline. Les peptides obtenus ont 7 à 25 résidus, se dissolvent bien, et portent une charge à chaque bout : l'extrémité N et le K ou R final. Ils sont faits pour l'électrospray, et donnent de belles séries y.</p>
<h3>2. L'empreinte massique</h3>
<p>Une protéine pure, digérée, donne une liste de masses. Un programme découpe virtuellement toutes les protéines connues et cherche la meilleure correspondance. Avec une tolérance large, le hasard fait coïncider n'importe quoi ; à 20 ppm, une seule protéine explique tout. Pour un mélange, il faut passer au MS/MS.</p>
<h3>3. DDA : choisir les plus intenses</h3>
<p><i>Data-Dependent Acquisition.</i> À chaque cycle : un spectre complet (MS1), puis le MS/MS des N ions les plus intenses, l'un après l'autre. Un ion déjà fragmenté est ignoré pendant quelques dizaines de secondes (<b>exclusion dynamique</b>). Les spectres sont propres, mais les peptides rares passent à la trappe, et pas toujours les mêmes d'une injection à l'autre : c'est le problème des <b>valeurs manquantes</b>.</p>
<h3>4. DIA : tout fragmenter</h3>
<p><i>Data-Independent Acquisition</i> (SWATH). On découpe la gamme de masse en fenêtres, et on fragmente tout ce que contient chaque fenêtre, en boucle. Rien n'est oublié, tout est quantifiable, mais chaque spectre mélange plusieurs peptides. On les démêle par leurs profils d'élution : les fragments d'un même peptide montent et descendent ensemble. Des modèles qui prédisent spectres et temps de rétention ont rendu cette approche dominante.</p>
<h3>5. Identifier : comparer à une base</h3>
<p>Pour chaque spectre, le moteur de recherche prend les peptides de la bonne masse, calcule leurs ions b et y (chapitre {{ch:peptides}}), et donne un <b>score</b> au meilleur. Le problème : il y a <b>toujours</b> un meilleur, même pour un spectre de bruit.</p>
<h3>6. Le taux de fausses découvertes</h3>
<p>L'astuce est élégante. On ajoute à la base autant de séquences <b>leurres</b>, par exemple les vraies lues à l'envers. Une fausse identification tombe une fois sur deux sur un leurre. Compter les leurres acceptés, c'est donc estimer les erreurs parmi les vraies séquences :</p>
<div class="eq" data-tex="\\text{FDR}\\approx\\frac{N_{\\text{leurres}}(\\text{score}>s)}{N_{\\text{cibles}}(\\text{score}>s)}"></div>
<p>On place le seuil pour un FDR de <b>1 %</b>. Sur le dessin du bas, l'estimation (orange) suit de près la vraie erreur (vert), que l'on ne connaît jamais dans la réalité.</p>
<h3>7. Quantifier</h3>
<table class="t"><tr><th>méthode</th><th>principe</th></tr><tr><td>sans marquage</td><td>aire des pics d'une injection à l'autre</td></tr><tr><td>SILAC</td><td>cellules nourries avec K et R lourds ; rapport en MS1</td></tr><tr><td>TMT, iTRAQ</td><td>étiquettes de même masse ; rapport des petits ions rapporteurs en MS2, jusqu'à 18 échantillons ou plus ensemble</td></tr></table>
<div class="try"><b>Essaie :</b> dans « empreinte », passe la tolérance de 20 à 1000 ppm : les autres protéines gagnent des points par hasard. Dans « DDA et DIA », lance avec 1 puis 6 MS/MS par cycle. Dans « fausses découvertes », cherche le seuil pour 1 % et lis ce qu'il coûte.</div>
<p class="note">Séquences réelles et masses exactes. Temps d'élution d'après une échelle d'hydrophobie simplifiée ; pics élargis et cycles ralentis pour rester visibles ; scores tirés au sort.</p></div>`,
  init(root) { R = root; const u = coalesce(draw); slider(R, 'pr_t', s, 'ppm', v => v + ' ppm', u); seg(R, 'pr_p', s, 'p', draw); slider(R, 'pr_s', s, 'seuil', v => nt(v, 2), u); slider(R, 'pr_n', s, 'top', v => v, () => { but.stop(); raz(); draw(); }); seg(R, 'pr_q', s, 'acq', () => { but.stop(); raz(); draw(); }); seg(R, 'pr_v', s, 'vue', () => { but.stop(); draw(); recadrer(); }); but = lecture(R, 'pr_an', s, 'Lancer l’analyse', () => { if (s.t >= 1) raz(); }); }, draw,
  tick(dt) { if (!s.play || s.vue !== 'cyc') return; avance(dt); if (s.t >= 1) but.stop(); draw(); },
};
