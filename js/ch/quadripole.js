import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, text, etiq, titre, boule, trace, plot, rgba, lecture, TAU, coalesce } from '../core.js';
import { mathieu, frontiere, stable, trajet, QMAX, APEX } from '../moteur/ions.js';
// Chapitre 11 : filtre de masse quadripolaire. r₀ = 4 mm, f = 1,1 MHz.
const RQ = 0.004, F = 1.1e6, MZ = [200, 300, 450];
const s = { V: 1000, r: 0.95, i: 1, play: false, k: 1, t: 0 };
let R, sV, but, tr = null;
const pente = () => 2 * APEX.a / APEX.q * s.r / 2; // a = pente·q ; r = 1 : la droite passe par le sommet
const U = () => s.V * pente() / 2; // a/q = 2U/V
const par = m => mathieu(m, U(), s.V, RQ, F);
const calcule = () => { const p = par(MZ[s.i]); tr = trajet(p.a, p.q, { tours: 70, pas: 20, x: 0.022, y: 0.022 }); };
function draw() {
  const c = C(), K = [c.a, c.y, c.b1]; if (!tr) calcule();
  { const cv = $('#qd_m', R), pts = []; for (let q = 0; q <= QMAX + 0.001; q += 0.01) pts.push([q, frontiere(q)]); const d = pente();
    const P = plot(cv, [{ pts, color: c.m, w: 2 }, { pts: [[0, 0], [0.95, 0.95 * d]], color: c.b1, w: 1.6, dash: true }], { xmin: 0, xmax: 1.12, ymin: 0, ymax: 0.3, ticks: [[0, '0'], [0.4, '0,4'], [0.706, '0,706'], [0.908, '0,908']], yticks: [[0.1, '0,1'], [0.2, '0,2']], left: 34, xlabel: 'q', title: 'stabilité (a, q)' });
    MZ.forEach((m, i) => { const p = par(m), q = Math.min(p.q, 1.1), a = p.q > 1.1 ? 1.1 * d : p.a, ok = stable(p.a, p.q); if (i === s.i) { P.g.strokeStyle = c.ink; P.g.lineWidth = 2; P.g.beginPath(); P.g.arc(P.X(q), P.Y(a), 9, 0, TAU); P.g.stroke(); } boule(P.g, P.X(q), P.Y(a), 5, K[i], ok ? 1 : 0.55); etiq(P.g, m, P.X(q), P.Y(a) - 13, K[i], '600 13px system-ui', 'center', [[0, 0], [0, 28], [24, 8]]); }); }
  const n = Math.max(2, Math.min(tr.length, Math.round(s.k * tr.length))), p = tr[n - 1];
  { const [g, w, h] = setup($('#qd_x', R)), cx = w / 2, cy = h / 2 + 7, r0 = Math.min(w, h - 26) * 0.21, ph = Math.cos(2 * p[0]), f = 1.12; titre(g, 'vue de face', 6, 16, w - 12, c.ink);
    [[1, 0, 1], [-1, 0, 1], [0, 1, -1], [0, -1, -1]].forEach(([x, y, e]) => { const v = e * (pente() / 2 - ph), t = Math.max(-1, Math.min(1, v)), X = cx + x * r0 * (1 + f), Y = cy + y * r0 * (1 + f); g.fillStyle = 'rgba(178,200,225,.28)'; g.beginPath(); g.arc(X, Y, r0 * f, 0, TAU); g.fill(); g.fillStyle = rgba(t > 0 ? c.x : c.z, Math.abs(t) * 0.75); g.beginPath(); g.arc(X, Y, r0 * f, 0, TAU); g.fill(); text(g, t > 0.08 ? '+' : t < -0.08 ? '−' : '0', X - x * r0 * 0.5, Y + y * r0 * 0.5 + 6, c.ink, '700 18px system-ui', 'center'); });
    trace(g, tr.slice(Math.max(0, n - 260), n).map(q => [cx + q[1] * r0, cy - q[2] * r0]), K[s.i], 1.5, null, 0.85); boule(g, cx + p[1] * r0, cy - p[2] * r0, 5, K[s.i]); }
  const N = tr.length, X = tr.slice(0, n);
  plot($('#qd_t', R), [{ pts: X.map(q => [q[0] / Math.PI, q[1]]), color: c.x, w: 1.5 }, { pts: X.map(q => [q[0] / Math.PI, q[2]]), color: c.y, w: 1.5 }], { xmin: 0, xmax: 70, ymin: -1.08, ymax: 1.08, xlabel: 'périodes RF', ticks: [[0, '0'], [20, '20'], [40, '40']], title: `m/z ${MZ[s.i]} : x orange, y vert — ${tr.ok ? 'traverse' : 'heurte une barre'}` }); void N;
  const q = par(MZ[s.i]); tex($('#qd_l', R), String.raw`q=\frac{4eV}{m r_0^2\Omega^2}=${nf(q.q, 3)}\qquad a=\frac{8eU}{m r_0^2\Omega^2}=${nf(q.a, 3)}\qquad\Rightarrow\ ${stable(q.a, q.q) ? col(H.y, '\\text{stable}') : col(H.b, '\\text{instable}')}`);
  $('#qd_v', R).innerHTML = `Avec ces tensions, passent : <b>${MZ.filter(m => { const p = par(m); return stable(p.a, p.q); }).map(m => 'm/z ' + m).join(', ') || 'aucun des trois'}</b>.`;
}
export default {
  id: 'quadripole', nav: 'Quadripôle',
  html: `<div class="viz"><div class="row2"><div><canvas id="qd_m" style="height:200px" aria-label="Diagramme de stabilité de Mathieu et droite de travail"></canvas></div><div><canvas id="qd_x" style="height:200px" aria-label="Quatre barres vues de face et trajectoire de l'ion"></canvas></div></div><canvas id="qd_t" style="height:140px" aria-label="Positions x et y de l'ion au cours du temps"></canvas><div class="live" id="qd_l"></div>
  <div class="ctrl">${SL('qd_V', 'tension RF V', 100, 2600, 5)}${SL('qd_r', 'sélectivité U/V', 0, 1.05, 0.005)}${SEG('qd_i', 'ion suivi', MZ.map((m, i) => [i, 'm/z ' + m]))}<div class="btns"><button class="pri" id="qd_an"></button></div></div></div>
<div class="txt"><h2>Le quadripôle : une selle de cheval qui tourne</h2>
<p>Quatre barres parallèles, reliées deux à deux. On y applique une tension continue U et une tension alternative V à environ un mégahertz. Un ion lancé dans l'axe est bousculé dans tous les sens, et pourtant, pour un m/z bien choisi, il traverse. C'est l'invention de Wolfgang Paul (prix Nobel de physique 1989), et l'analyseur le plus répandu au monde.</p>
<p id="qd_v"></p>
<h3>1. Pourquoi une tension alternative ?</h3>
<p>Le potentiel entre les barres a la forme d'une <b>selle</b> :</p>
<div class="eq" data-tex="\\Phi(x,y,t)=(U-V\\cos\\Omega t)\\,\\frac{x^2-y^2}{r_0^2}"></div>
<p>Une bille posée sur une selle roule d'un côté ou de l'autre : aucun champ électrostatique ne peut piéger une charge dans toutes les directions (théorème d'Earnshaw). Mais si la selle <b>bascule</b> assez vite, la bille est rattrapée avant de tomber.</p>
<h3>2. L'équation de Mathieu</h3>
<p>Newton donne, en posant ξ = Ωt/2 :</p>
<div class="eq" data-tex="\\frac{d^2x}{d\\xi^2}+(a-2q\\cos2\\xi)\\,x=0,\\qquad a=\\frac{8\\,z\\,e\\,U}{m\\,r_0^2\\,\\Omega^2},\\quad q=\\frac{4\\,z\\,e\\,V}{m\\,r_0^2\\,\\Omega^2}"></div>
<p>En y, les signes de a et q s'inversent. Tout tient dans deux nombres, <b>a</b> et <b>q</b>. Selon leur valeur, la trajectoire reste bornée ou explose, quelles que soient les conditions de départ. Le triangle du diagramme est la zone où elle reste bornée <b>dans les deux directions</b>.</p>
<h3>3. La droite de travail</h3>
<p>a et q varient tous deux en 1/m. À U et V donnés, tous les ions sont donc alignés sur une droite passant par l'origine, de pente a/q = 2U/V : les lourds près de zéro, les légers plus loin. Le tri se lit alors d'un coup d'œil :</p>
<ul><li>trop <b>léger</b> : au-delà du bord droit, il heurte une barre en <span class="x">x</span> ;</li><li>trop <b>lourd</b> : au-dessus du bord gauche, il heurte une barre en <span class="y">y</span> ;</li><li>entre les deux : il passe.</li></ul>
<p>Plus la droite frôle le <b>sommet</b> (q = 0,706 ; a = 0,237), plus la fenêtre est étroite : meilleure sélection, mais moins d'ions. En augmentant U et V ensemble, à rapport constant, les masses défilent l'une après l'autre au sommet : c'est le <b>balayage</b>.</p>
<div class="eq" data-tex="\\frac mz=\\frac{4\\,e\\,V}{0{,}706\\;r_0^2\\,\\Omega^2}\\qquad\\text{(masse transmise, proportionnelle à }V)"></div>
<h3>4. Le guide d'ions : U = 0</h3>
<p>Sans tension continue, la droite se couche sur l'axe q : tous les ions dont q &lt; 0,908 passent. Le quadripôle n'est plus un filtre mais un <b>guide</b>. C'est la cellule de collision d'un triple quadripôle, et l'étage de transport de presque tous les appareils.</p>
<h3>5. Ses qualités et ses limites</h3>
<table class="t"><tr><th>pour</th><th>contre</th></tr><tr><td>compact, robuste, peu coûteux</td><td>résolution unité (pics larges de 0,7)</td></tr><tr><td>accepte un vide modeste et des ions lents</td><td>m/z limité à 2000 ou 4000</td></tr><tr><td>quantification excellente si l'on reste sur une masse</td><td>en balayage, il jette plus de 99 % des ions</td></tr></table>
<p>Ce dernier point est décisif : balayer 1000 masses, c'est regarder chacune un millième du temps. Un quadripôle brille quand on lui demande de <b>surveiller</b> quelques masses (SIM, SRM, chapitre {{ch:msms}}).</p>
<div class="try"><b>Essaie :</b> trouve la tension qui ne laisse passer que m/z 300. Descends ensuite la sélectivité vers 0,5 : ses voisins reviennent. Mets-la à 0 : tout ce qui est assez lourd passe.</div>
<p class="note">r₀ = 4 mm, fréquence 1,1 MHz. Départ à 0,03 r₀ de l'axe, sans vitesse transverse. Trajectoires intégrées avec l'équation exacte pendant 70 périodes RF ; un vrai ion en fait une centaine.</p></div>`,
  init(root) { R = root; const u = coalesce(() => { calcule(); if (!s.play) s.k = 1; draw(); }); sV = slider(R, 'qd_V', s, 'V', v => nt(v, 0) + ' V', u); slider(R, 'qd_r', s, 'r', v => nt(v * 100, 1) + ' %', u); seg(R, 'qd_i', s, 'i', () => { calcule(); draw(); }); but = lecture(R, 'qd_an', s, 'Lancer l’ion', () => { if (s.k >= 1) s.k = 0; }); void sV; const f = MZ[1] * 1.66053907e-27 * RQ * RQ * (TAU * F) ** 2 * APEX.q / 4 / 1.602176634e-19; sV.set(Math.round(f / 5) * 5); }, draw,
  tick(dt) { if (!s.play) return; s.k = Math.min(1, s.k + dt / 6); if (s.k >= 1) but.stop(); draw(); },
};
