import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, etiq, titre, boule } from '../core.js';
import { spectre } from '../spectre.js';
import { mono, chercher, ecrire, courbeProfil, profil, ME, MP, massif, lire } from '../moteur/chimie.js';

// Chapitre 4 : pouvoir de résolution, exactitude, formules candidates.
const PAIRES = {
  n28: { n: 'm/z 28 : CO, N₂, C₂H₄', l: [['CO', 1], ['N2', 0.9], ['C2H4', 0.8]] },
  ch4o: { n: 'm/z 250 : CH₄ contre O', l: [['C16H26O2', 1], ['C15H22O3', 0.8]] },
  fin: { n: 'M+2 : ³⁴S contre ¹³C₂', iso: 'C30H40S2' },
  sh4: { n: 'm/z 610 : C₃ contre SH₄', l: [['C34H42O10', 1], ['C31H46O10S', 0.75]] },
};
const s = { p: 'n28', r: 3, tol: 1, m: 0 };
const CIB = [['C8H10N4O2', 'caféine'], ['C17H21NO4', 'cocaïne'], ['C16H19N3O5S', 'amoxicilline'], ['C27H46O', 'cholestérol']];
let R;
const pics = () => { const P = PAIRES[s.p]; if (P.iso) { const f = massif(P.iso, { tol: 0.0004 }), m0 = mono(P.iso), l = f.filter(x => Math.round(x[0] - m0) === 2 && x[1] > 0.004), mx = Math.max(...l.map(x => x[1])); return l.map(x => [x[0] - ME, x[1] / mx, x[0] - m0 < 2 ? '³⁴S' : '¹³C₂']); } return P.l.map(([f, i]) => [mono(f) - ME, i, ecrire(f)]).sort((a, b) => a[0] - b[0]); };
function draw() {
  const c = C(), p = pics(), m = p[0][0], RP = 10 ** s.r, dm = m / RP, ec = Math.min(...p.slice(1).map((x, i) => x[0] - p[i][0])), nec = m / ec, et = p.at(-1)[0] - p[0][0], a = p[0][0] - Math.max(et * 0.8, 0.012), b = p.at(-1)[0] + Math.max(et * 0.8, 0.012), cou = courbeProfil(p, a, b, dm), mx = Math.max(...cou.map(x => x[1])), K = [c.a, c.y, c.b1, c.x];
  const sep = p.slice(1).every((x, i) => profil(p, (x[0] + p[i][0]) / 2, dm) < 0.9 * Math.min(profil(p, x[0], dm), profil(p, p[i][0], dm)));
  spectre($('#re_s', R), p.map((x, i) => ({ m: x[0], i: sep ? x[1] / mx * 1 : 0.55, l: x[2], c: K[i], w: 1.4, a: 0.8 })), { a, b, courbe: cou.map(x => [x[0], x[1] / mx]), cc: c.m, titre: `R = ${nt(RP, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} : largeur ${nt(dm, dm < 0.01 ? 5 : 4)} — ${sep ? 'séparés' : 'confondus'}`, ymax: 1.3 });
  // formules candidates
  const [f, nom] = CIB[s.m], M = mono(f), tol = 10 ** s.tol, L = chercher(M, tol), [g, w, h] = setup($('#re_f', R)), y = h - 26, X = e => w / 2 + e / tol * (w / 2 - 24);
  titre(g, `${nom}, ${nt(M, 4)} : ${L.length} formule${L.length > 1 ? 's' : ''} possible${L.length > 1 ? 's' : ''} à ± ${nt(tol, tol < 10 ? 1 : 0)} ppm`, 8, 16, w - 16, c.ink);
  g.strokeStyle = 'rgba(178,200,225,.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(14, y); g.lineTo(w - 14, y); g.stroke();
  for (const e of [-1, -0.5, 0, 0.5, 1]) etiq(g, nt(e * tol, tol < 3 ? 1 : 0), X(e * tol), h - 6, c.mut, '11px system-ui'); etiq(g, 'ppm', w - 6, h - 22, c.mut, '11px system-ui', 'right');
  L.slice(0, 400).forEach((x, i) => { const bon = ecrire(x.f, 1) === ecrire(f, 1), hh = bon ? 0 : ((i * 7919) % 97) / 97; boule(g, X(x.e), bon ? 40 : 52 + hh * (y - 66), bon ? 6 : 3.4, bon ? c.y : c.cy, bon ? 1 : 0.75); });
  const v = L.findIndex(x => ecrire(x.f, 1) === ecrire(f, 1)); if (v >= 0) etiq(g, ecrire(f), X(L[v].e) + 12, 44, c.y, '600 13px system-ui', 'left');
  if (L.length < 9) L.forEach(x => { if (ecrire(x.f, 1) !== ecrire(f, 1)) etiq(g, ecrire(x.f), X(x.e), y - 12, c.mut, '12px system-ui', 'center', [[0, 0], [0, -17], [0, -34], [0, -51]]); });
  tex($('#re_l', R), String.raw`R=\frac{m}{\Delta m}:\quad \text{il faut }\frac{${nf(m, 3)}}{${nf(ec, 4)}}\approx ${col(H.o, nf(nec, 0))}\qquad\text{on a }${col(sep ? H.y : H.b, nf(RP, 0))}`);
}
export default {
  id: 'resolution', nav: 'Résolution et masse exacte',
  html: `<div class="viz"><canvas id="re_s" style="height:190px" aria-label="Pics voisins au pouvoir de résolution choisi"></canvas><canvas id="re_f" style="height:150px" aria-label="Formules brutes compatibles avec la masse mesurée, selon l'erreur en ppm"></canvas><div class="live" id="re_l"></div>
  <div class="ctrl">${SL('re_r', 'pouvoir de résolution R', 2, 6, 0.01)}${SL('re_t', 'exactitude', -0.7, 2, 0.01)}${SEG('re_p', 'pics à séparer', Object.entries(PAIRES).map(([k, v]) => [k, v.n]))}${SEG('re_m', 'molécule cherchée', CIB.map((x, i) => [i, x[1]]))}</div></div>
<div class="txt"><h2>Séparer et mesurer : deux qualités différentes</h2>
<p>Une balance peut avoir une aiguille très fine et être mal réglée. En spectrométrie de masse, on distingue de même la <b>résolution</b> (la finesse des pics) et l'<b>exactitude</b> (leur position). La première dit si l'on voit deux pics ou un seul ; la seconde donne la formule.</p>
<h3>1. Le pouvoir de résolution</h3>
<div class="eq" data-tex="R=\\frac{m}{\\Delta m_{1/2}}"></div>
<p>Δm<sub>1/2</sub> est la largeur du pic à mi-hauteur (FWHM). Pour séparer deux ions de masses m et m + δ, il faut environ R > m/δ. L'ancienne définition, dite « à 10 % de vallée », est environ deux fois plus sévère : vérifie toujours laquelle est citée.</p>
<table class="t"><tr><th>analyseur</th><th>R typique (FWHM)</th><th>exactitude</th></tr>
<tr><td>quadripôle, trappe à ions</td><td>pic large de 0,5 à 0,7 u, soit R ≈ 1000 à 4000</td><td>0,1 u (≈ 100 ppm)</td></tr>
<tr><td>temps de vol à réflectron</td><td>10 000 à 80 000</td><td>1 à 5 ppm</td></tr>
<tr><td>orbitrap</td><td>15 000 à 1 000 000, selon la durée</td><td>1 à 3 ppm</td></tr>
<tr><td>FT-ICR</td><td>100 000 à plus de 10 000 000</td><td>&lt; 1 ppm</td></tr></table>
<h3>2. L'exactitude, en ppm</h3>
<div class="eq" data-tex="\\varepsilon=\\frac{m_{\\text{mesurée}}-m_{\\text{théorique}}}{m_{\\text{théorique}}}\\times10^6\\ \\text{ppm}"></div>
<p>À m/z 500, 1 ppm vaut 0,0005 u : c'est la masse d'un électron. L'exactitude dépend de la calibration (l'appareil est recalé sur des masses connues, étape {{ch:a-calib}}) et du nombre d'ions : la position du sommet d'un pic est connue à environ Δm/(2,35·√N) près.</p>
<div class="eq" data-tex="\\sigma_m\\approx\\frac{\\Delta m_{1/2}}{2{,}35\\,\\sqrt N}\\qquad(N\\text{ ions détectés})"></div>
<h3>3. De la masse à la formule</h3>
<p>Chaque point du dessin du bas est une formule en C, H, N, O, S, P, Cl qui respecte les valences et tombe dans la fenêtre d'erreur. À 100 ppm, elles sont des dizaines ou des centaines. À 1 ppm, il en reste quelques-unes. Leur nombre grandit très vite avec la masse : au-delà de 500 u, même 1 ppm ne suffit plus. Il faut alors d'autres indices :</p>
<ul><li>le <b>massif isotopique</b> : l'intensité de M+1 donne le nombre de carbones à quelques unités près ;</li>
<li>la <b>règle de l'azote</b> : masse nominale M impaire → nombre impair d'azotes ;</li>
<li>le <b>nombre d'insaturations</b>, entier et positif pour une molécule neutre :</li></ul>
<div class="eq" data-tex="\\text{DBE}=C-\\frac{H+X}{2}+\\frac{N+P}{2}+1"></div>
<ul><li>des rapports H/C et hétéroatomes/C réalistes (les « sept règles d'or » de Kind et Fiehn) ;</li><li>les fragments, qui doivent être des sous-formules de l'ensemble.</li></ul>
<div class="try"><b>Essaie :</b> à quelle résolution N₂ et CO se séparent-ils ? Compare avec la valeur calculée. Puis passe à C₃ contre SH₄ (3,4 mu d'écart) : il faut plus de 170 000, le domaine de l'orbitrap et du FT-ICR.</div>
<div class="try"><b>Piège :</b> deux pics confondus donnent un seul pic, situé <b>entre</b> les deux masses vraies. Un défaut de résolution devient alors une erreur d'exactitude, sans aucun avertissement.</div></div>`,
  init(root) { R = root; slider(R, 're_r', s, 'r', v => nt(10 ** v, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), draw); slider(R, 're_t', s, 'tol', v => nt(10 ** v, v < 1 ? 1 : 0) + ' ppm', draw); seg(R, 're_p', s, 'p', draw); seg(R, 're_m', s, 'm', draw); void MP; void lire; }, draw,
};
