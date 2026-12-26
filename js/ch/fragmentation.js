import { $, C, H, SL, SEG, seg, nt, col, tex, slider, setup, etiq, titre, text, dash, lecture } from '../core.js';
import { spectre } from '../spectre.js';
import { EI, spectreEI } from '../moteur/ei.js';
import { nominale } from '../moteur/chimie.js';
// Chapitre 17 : mécanismes de fragmentation des ions M⁺• (ionisation électronique).
// n : atomes [texte, x, y, morceau 0/1] ; l : liaisons [i, j, ordre, rompue ?, formée ?] ; ion : morceau chargé
const S3 = 0.866;
const MEC = {
  alpha: { nom: 'clivage α : cétone', m: 'butanone', ion: 'C2H3O', n: [['H₃C', 0, 0.5, 0], ['C', 1, 0, 0], ['O', 1, -1, 0], ['CH₂', 2, 0.5, 1], ['CH₃', 3, 0, 1]], l: [[0, 1, 1], [1, 2, 2], [1, 3, 1, 1], [3, 4, 1]], neutre: '•C₂H₅ (29)', qi: 2, eq: 'C_4H_8O^{+\\bullet}\\ (72)\\to CH_3{-}C{\\equiv}O^+\\ (43)+{}^\\bullet C_2H_5' },
  alcool: { nom: 'clivage α : alcool', m: 'ethanol', ion: 'CH3O', n: [['H₃C', 0, 0.4, 1], ['CH₂', 1.2, 0, 0], ['OH', 2.4, 0.4, 0]], l: [[0, 1, 1, 1], [1, 2, 1, 0, 1]], neutre: '•CH₃ (15)', qi: 2, eq: 'C_2H_6O^{+\\bullet}\\ (46)\\to CH_2{=}OH^+\\ (31)+{}^\\bullet CH_3' },
  mcl: { nom: 'McLafferty', m: 'hexan2one', ion: 'C3H6O', n: [['C', 0, 0.5, 0], ['O', 0, -0.5, 0], ['H', S3, -1, 0], ['CH', 2 * S3, -0.5, 1], ['CH₂', 2 * S3, 0.5, 1], ['CH₂', S3, 1, 0], ['H₃C', -S3, 1, 0], ['CH₃', 3 * S3, -1, 1]], l: [[0, 1, 2], [2, 3, 1, 1], [1, 2, 1, 0, 2], [3, 4, 1, 0, 1], [4, 5, 1, 1], [5, 0, 1, 0, 1], [0, 6, 1], [3, 7, 1]], neutre: 'propène C₃H₆ (42)', qi: 1, eq: 'C_6H_{12}O^{+\\bullet}\\ (100)\\to C_3H_6O^{+\\bullet}\\ (58)+C_3H_6' },
  benz: { nom: 'clivage benzylique', m: 'toluene', ion: 'C7H7', n: [['', 0, -1, 0], ['', S3, -0.5, 0], ['', S3, 0.5, 0], ['', 0, 1, 0], ['', -S3, 0.5, 0], ['', -S3, -0.5, 0], ['CH₂', 2 * S3, -1, 0], ['H', 3 * S3 + 0.1, -0.6, 1]], l: [[0, 1, 2], [1, 2, 1], [2, 3, 2], [3, 4, 1], [4, 5, 2], [5, 0, 1], [1, 6, 1], [6, 7, 1, 1]], neutre: 'H• (1)', qi: 6, eq: 'C_7H_8^{+\\bullet}\\ (92)\\to C_7H_7^+\\ (91)+H^\\bullet' },
  ind: { nom: 'clivage inductif', m: 'bromoethane', ion: 'C2H5', n: [['H₃C', 0, 0.4, 0], ['CH₂', 1.2, 0, 0], ['Br', 2.4, 0.4, 1]], l: [[0, 1, 1], [1, 2, 1, 1]], neutre: 'Br• (79 ou 81)', qi: 1, eq: 'C_2H_5Br^{+\\bullet}\\ (108,110)\\to C_2H_5^+\\ (29)+Br^\\bullet' },
  rda: { nom: 'rétro-Diels-Alder', m: 'cyclohexene', ion: 'C4H6', n: [['CH', -S3, -0.5, 0], ['CH', -S3, 0.5, 0], ['CH₂', 0, 1, 0], ['CH₂', S3, 0.5, 1], ['CH₂', S3, -0.5, 1], ['CH₂', 0, -1, 0]], l: [[0, 1, 2, 0, -1], [1, 2, 1, 0, 1], [2, 3, 1, 1], [3, 4, 1, 0, 1], [4, 5, 1, 1], [5, 0, 1, 0, 1]], neutre: 'éthylène C₂H₄ (28)', qi: 0, eq: 'C_6H_{10}^{+\\bullet}\\ (82)\\to C_4H_6^{+\\bullet}\\ (54)+C_2H_4' },
};
const s = { k: 'alpha', u: 0, play: false };
let R, su, but;
function draw() {
  const c = C(), M = MEC[s.k], fini = s.u > 0.6, sep = Math.max(0, (s.u - 0.5) / 0.5);
  { const [g, w, h] = setup($('#fr_m', R)); titre(g, fini ? 'deux morceaux : seul celui qui porte la charge est vu' : 'ion moléculaire M⁺•', 8, 16, w - 16, c.ink);
    const xs = M.n.map(a => a[1]), ys = M.n.map(a => a[2]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), ec = 0.9, e = Math.min((w - 90) / (x1 - x0 + ec + 0.4), (h - 82) / Math.max(1, y1 - y0 + 0.2), 88), ox = w / 2 - (x0 + x1) / 2 * e, oy = (h + 12) / 2 - (y0 + y1) / 2 * e;
    const g0 = M.n.filter(a => !a[3]), g1 = M.n.filter(a => a[3]), cx = G => G.reduce((a, b) => a + b[1], 0) / G.length, dir = Math.sign(cx(g1) - cx(g0)) || 1; const P = M.n.map((a, i) => { let X = a[1], Y = a[2]; if (s.k === 'mcl' && i === 2) { const t = Math.min(1, s.u / 0.5); X = S3 * (1 - 0.62 * t) + 0.08 * (1 - t) * 3; Y = -1 + 0.02 * t; } X += (a[3] ? 1 : -1) * dir * sep * ec / 2; return [ox + X * e, oy + Y * e]; });
    M.l.forEach(([i, j, o, br, f]) => { const a = P[i], b = P[j], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, ra = M.n[i][0] ? 15 : 0, rb = M.n[j][0] ? 15 : 0; if (d < ra + rb + 2) return; const A = [a[0] + ux * ra, a[1] + uy * ra], B = [b[0] - ux * rb, b[1] - uy * rb]; if (br) { if (s.u < 0.5) dash(g, ...A, ...B, c.b1, 3); return; } if (f === 2 && s.u < 0.5) { dash(g, ...A, ...B, c.mut, 1.6); return; } const n = fini ? o + (f === 1 ? 1 : f === -1 ? -1 : 0) : o; g.strokeStyle = c.ink; g.lineWidth = 2.4; g.lineCap = 'round'; for (let k = 0; k < Math.max(1, n); k++) { const q = (k - (n - 1) / 2) * 6; g.beginPath(); g.moveTo(A[0] - uy * q, A[1] + ux * q); g.lineTo(B[0] - uy * q, B[1] + ux * q); g.stroke(); } });
    M.n.forEach((a, i) => { if (a[0]) text(g, a[0], P[i][0], P[i][1] + 5, a[3] && fini ? c.mut : /O|Br/.test(a[0]) ? c.x : c.ink, '600 16px system-ui', 'center'); });
    const q = P[M.qi], par = nominale(M.ion) % 2 === nominale(EI[M.m].formule) % 2; etiq(g, fini ? (par ? '+•' : '+') : '+•', q[0] + 18, q[1] - 13, c.m, '700 17px system-ui', 'center', [[0, 0], [-36, 0], [0, -14]]);
    if (fini) { const mil = (k) => { const L = P.filter((_, i) => M.n[i][3] === k); return L.reduce((a, b) => a + b[0], 0) / L.length; }; etiq(g, `m/z ${nominale(M.ion)}`, mil(0), h - 8, c.m, '600 15px system-ui'); etiq(g, M.neutre, mil(1), h - 8, c.mut, '600 13px system-ui', 'center', [[0, 0], [30 * dir, 0], [0, -18], [50 * dir, -18]]); } }
  const l = spectreEI(M.m), mi = nominale(M.ion), mm = nominale(EI[M.m].formule);
  spectre($('#fr_s', R), l.map(p => ({ m: p.m, i: p.i, l: p.i > 0.09 && !p.iso || p.m === mi ? String(p.m) : '', c: p.m === mi ? c.m : c.cy, ct: p.m === mi ? c.m : c.ink, w: p.m === mi ? 4 : undefined, pr: p.m === mi ? 2 : p.i })), { a: 10, b: mm + 12, titre: `${EI[M.m].nom} (M = ${mm}), 70 eV` });
  tex($('#fr_l', R), String.raw`${M.eq.replace(/\((\d+)\)\+/, (_, a) => `(${col(H.m, a)})+`)}`); void nt;
}
export default {
  id: 'fragmentation', nav: 'Règles de fragmentation (EI)',
  html: `<div class="viz"><canvas id="fr_m" style="height:210px" aria-label="Mécanisme : la molécule, la liaison qui casse et les deux morceaux"></canvas><canvas id="fr_s" style="height:170px" aria-label="Spectre d'ionisation électronique, fragment étudié en violet"></canvas><div class="live" id="fr_l"></div>
  <div class="ctrl">${SEG('fr_k', 'mécanisme', Object.entries(MEC).map(([k, v]) => [k, v.nom]))}${SL('fr_u', 'avancement', 0, 1, 0.01)}<div class="btns"><button class="pri" id="fr_an"></button></div></div></div>
<div class="txt"><h2>Où casse une molécule ? Pas au hasard</h2>
<p>Un spectre EI ressemble à une empreinte digitale. Mais on peut faire mieux que comparer : le <b>lire</b>. Quelques mécanismes expliquent l'essentiel des grands pics. Le fil conducteur est toujours le même : l'ion se casse là où il forme les morceaux les <b>plus stables</b>.</p>
<h3>1. Deux espèces d'ions, une règle</h3>
<ul><li>M⁺• a un nombre <b>impair</b> d'électrons : c'est un radical-cation.</li><li>Il peut perdre un radical (→ cation à électrons appariés) ou une molécule neutre (→ nouveau radical-cation).</li><li>Un cation à électrons appariés perd presque toujours une <b>molécule neutre</b>, rarement un radical.</li></ul>
<h3>2. La règle de l'azote</h3>
<p>Une molécule qui contient 0, 2, 4… azotes a une masse nominale <b>paire</b> ; avec 1, 3, 5… azotes, elle est <b>impaire</b>. L'azote est le seul élément courant à avoir une masse paire et une valence impaire. Corollaire pour les molécules sans azote : un fragment de masse <b>impaire</b> vient d'une rupture simple, un fragment de masse <b>paire</b> d'un réarrangement. Repère les pairs : ils sont rares et bavards.</p>
<h3>3. Le clivage α</h3>
<p>L'électron arraché vient de préférence d'un doublet libre : O, N, S. L'électron célibataire restant cherche un partenaire et le prend dans la liaison <b>voisine</b>. On obtient un ion très stabilisé, acylium ou oxonium :</p>
<div class="eq" data-tex="R{-}\\overset{+\\bullet}{\\underset{\\ }{CO}}{-}R'\\to R{-}C{\\equiv}O^++{}^\\bullet R'"></div>
<p>Quand il y a le choix, c'est le <b>plus gros</b> radical qui part (règle de Stevenson-Audier). D'où 43 plus grand que 57 pour la butanone. Signatures : m/z 31 pour un alcool primaire, 30 pour une amine primaire (CH₂=NH₂⁺), 43 pour une méthylcétone.</p>
<h3>4. Le clivage inductif</h3>
<p>Avec un halogène, la charge attire à elle le doublet de la liaison : l'halogène part en radical et laisse un carbocation. La liaison C–Br cède facilement, C–Cl et surtout C–F moins.</p>
<h3>5. Le réarrangement de McLafferty</h3>
<p>Une cétone, un aldéhyde ou un ester qui possède un <b>H sur le carbone γ</b> peut former un cycle à six : l'hydrogène passe sur l'oxygène, la liaison α–β se rompt, un alcène s'en va. Le fragment a une masse <b>paire</b> : 58 pour une méthylcétone, 44 pour un aldéhyde, 74 pour un ester méthylique, 60 pour un acide.</p>
<h3>6. Le cycle benzylique et le rétro-Diels-Alder</h3>
<p>Un alkylbenzène donne presque toujours <b>m/z 91</b>, l'ion benzyle, qui s'élargit en ion <b>tropylium</b> à sept carbones, aromatique ; puis 65 en perdant C₂H₂. Un cyclohexène se défait, lui, en un diène et un alcène.</p>
<h3>7. Pertes et fragments à connaître</h3>
<table class="t"><tr><th>perte</th><th>neutre</th><th>indice de</th></tr><tr><td>15</td><td>•CH₃</td><td>méthyle ramifié</td></tr><tr><td>17, 18</td><td>•OH, H₂O</td><td>acide, alcool</td></tr><tr><td>28</td><td>CO, C₂H₄</td><td>phénol, quinone ; McLafferty</td></tr><tr><td>29</td><td>•CHO, •C₂H₅</td><td>aldéhyde, éthyle</td></tr><tr><td>31</td><td>•OCH₃</td><td>ester méthylique</td></tr><tr><td>35, 36</td><td>•Cl, HCl</td><td>chlore</td></tr><tr><td>43</td><td>•C₃H₇, CH₃CO•</td><td>propyle, acétyle</td></tr><tr><td>45</td><td>•OC₂H₅, •COOH</td><td>ester éthylique, acide</td></tr></table>
<h3>8. Une méthode en cinq questions</h3>
<ol><li>Où est M ? Les pertes sont-elles logiques (jamais 4 à 14) ?</li><li>Sa parité : combien d'azotes ?</li><li>M+1, M+2 : combien de carbones, y a-t-il Cl, Br, S ?</li><li>Quelles pertes depuis M ? Quels pics de masse paire ?</li><li>Le pic de base correspond-il à un clivage α de la structure proposée ?</li></ol>
<div class="try"><b>Essaie :</b> sur la hexan-2-one, trouve les deux grands pics : 43 (clivage α) et 58 (McLafferty). La butanone ne donne pas 58 : sa chaîne est trop courte, il n'y a pas de carbone γ.</div></div>`,
  init(root) { R = root; su = slider(R, 'fr_u', s, 'u', v => nt(v * 100, 0) + ' %', () => { but.stop(); draw(); }); seg(R, 'fr_k', s, 'k', () => { but.stop(); su.set(0); draw(); }); but = lecture(R, 'fr_an', s, 'Casser', () => { if (s.u >= 1) su.set(0); }); }, draw,
  tick(dt) { if (!s.play) return; su.set(Math.min(1, s.u + dt / 3.6)); if (s.u >= 1) but.stop(); draw(); },
};
