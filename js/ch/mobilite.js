import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, etiq, titre, boule, plot, lecture, TAU } from '../core.js';
import { mobilite, resIMS } from '../moteur/ions.js';
// Chapitre 14 : mobilité ionique, tube de dérive.
const s = { c1: 200, c2: 230, V: 1500, gaz: 28, t: 1, play: false };
const L = 0.5, P = 4, M = 622; let R, st, but;
const GAZ = { 4: ['hélium', 4.0026], 28: ['azote', 28.0134] };
const K = c => mobilite(M, 1, c, { gaz: GAZ[s.gaz][1], p: P }), td = c => L * L / (K(c) * s.V);
const Tm = () => Math.max(td(s.c1), td(s.c2)) * 1.35, RP = () => resIMS(1, s.V);
function forme(g, x, y, c, ccs, a) { const r = Math.sqrt(ccs) * 0.62, n = 7, al = Math.max(0, (ccs - 180) / 160); for (let k = 0; k < n; k++) { const u = (k - 3) * (3.6 + al * 6), v = Math.sin(k * 1.9) * r * 0.42 * (1 - al * 0.5); boule(g, x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a), 4.2, c); } }
function draw() {
  const c = C(), t = s.t * Tm();
  { const [g, w, h] = setup($('#mo_t', R)), T = 32, B = h - 18, a = 24, b = w - 24; titre(g, `tube de 50 cm, ${GAZ[s.gaz][0]} à 4 mbar`, 8, 16, w - 16, c.ink); g.fillStyle = 'rgba(178,200,225,.06)'; g.fillRect(a, T, b - a, B - T); for (let k = 0; k <= 16; k++) { g.fillStyle = 'rgba(242,193,78,.45)'; const x = a + (b - a) * k / 16; g.fillRect(x - 2, T, 4, 7); g.fillRect(x - 2, B - 7, 4, 7); }
    for (let k = 0; k < 90; k++) { const x = a + ((k * 0.618 + 0.013 * Math.sin(s.t * 40 + k)) % 1) * (b - a), y = T + 12 + ((k * 0.377 + 0.02 * Math.cos(s.t * 33 + k * 2)) % 1) * (B - T - 24); g.fillStyle = s.gaz === 4 ? 'rgba(142,214,234,.45)' : 'rgba(178,200,225,.5)'; g.beginPath(); g.arc(x, y, s.gaz === 4 ? 1.4 : 2.2, 0, TAU); g.fill(); }
    [[s.c1, c.m, 0.34], [s.c2, c.y, 0.7]].forEach(([k, q2, yy]) => { const x = Math.min(1, t / td(k)); forme(g, a + 12 + x * (b - a - 24), T + (B - T) * yy, q2, k, s.t * 30 * (k / 200)); }); etiq(g, '+', a - 12, (T + B) / 2, c.b1, '700 18px system-ui'); etiq(g, '−', b + 12, (T + B) / 2, c.b1, '700 18px system-ui'); }
  const r = RP(), f = (x, k) => Math.exp(-(((x - td(k)) / (td(k) / r)) ** 2) * 2.77), pts = k => { const o = []; for (let i = 0; i <= 500; i++) { const x = i / 500 * Tm(); if (x <= t) o.push([x * 1000, f(x, k)]); } return o; };
  plot($('#mo_s', R), [{ pts: pts(s.c1), color: c.m, w: 2.2 }, { pts: pts(s.c2), color: c.y, w: 2.2 }], { xmin: 0, xmax: Tm() * 1000, ymin: 0, ymax: 1.12, xlabel: 'ms', ticks: [0, 0.25, 0.5, 0.75].map(q => [q * Tm() * 1000, nt(q * Tm() * 1000, 1)]), title: 'temps d’arrivée : même masse, formes différentes' });
  const sep = Math.abs(td(s.c1) - td(s.c2)) / ((td(s.c1) + td(s.c2)) / 2) * r;
  tex($('#mo_l', R), String.raw`t_d=\frac{L^2}{K\,V}\;:\ ${col(H.m, nf(td(s.c1) * 1000, 2) + '\\ \\mathrm{ms}')},\ ${col(H.y, nf(td(s.c2) * 1000, 2) + '\\ \\mathrm{ms}')}\qquad R_{\max}=${nf(r, 0)}\qquad\frac{\Delta t}{\text{largeur}}=${col(H.o, nf(sep, 1))}`);
}
export default {
  id: 'mobilite', nav: 'Mobilité ionique',
  html: `<div class="viz"><canvas id="mo_t" style="height:180px" aria-label="Deux ions de même masse et de formes différentes dérivent dans un gaz"></canvas><canvas id="mo_s" style="height:170px" aria-label="Distribution des temps d'arrivée"></canvas><div class="live" id="mo_l"></div>
  <div class="ctrl">${SL('mo_x', 'instant', 0, 1, 0.002)}${SL('mo_1', 'section ion 1', 150, 350)}${SL('mo_2', 'section ion 2', 150, 350)}${SL('mo_V', 'tension', 300, 4000, 50)}${SEG('mo_g', 'gaz', [[28, 'azote'], [4, 'hélium']])}<div class="btns"><button class="pri" id="mo_an"></button></div></div></div>
<div class="txt"><h2>La mobilité ionique : trier selon la forme</h2>
<p>Deux isomères ont exactement la même masse. Aucun analyseur, même parfait, ne les sépare. Mais une feuille de papier ouverte tombe moins vite qu'une feuille froissée : dans un gaz, la <b>forme</b> compte. La mobilité ionique ajoute cette dimension, en quelques millisecondes, juste avant la mesure de masse.</p>
<h3>1. Une dérive freinée</h3>
<p>Un champ électrique faible tire l'ion à travers un gaz. Les chocs le freinent : il atteint une vitesse constante, proportionnelle au champ :</p>
<div class="eq" data-tex="v_d=K\\,E,\\qquad t_d=\\frac{L}{K\\,E}=\\frac{L^2}{K\\,V}"></div>
<p>K est la <b>mobilité</b>. On la ramène à 0 °C et 1013 mbar pour comparer : c'est K₀, en cm²·V⁻¹·s⁻¹.</p>
<h3>2. La section efficace de collision</h3>
<p>La théorie cinétique des gaz relie K à la surface moyenne Ω que l'ion présente au gaz (<b>CCS</b>, en Å²) :</p>
<div class="eq" data-tex="K=\\frac{3}{16}\\,\\frac{z\\,e}{N}\\sqrt{\\frac{2\\pi}{\\mu\\,k_BT}}\\;\\frac1\\Omega\\qquad\\text{(Mason et Schamp)}"></div>
<p>N est la densité du gaz et μ la masse réduite de la paire ion-gaz. Un ion compact a un petit Ω : il arrive <b>le premier</b>. Un ion deux fois plus chargé est tiré deux fois plus fort. La CCS est une propriété de l'ion et du gaz : on la compare à des bases de données, ou à la valeur calculée à partir d'une structure.</p>
<h3>3. La résolution</h3>
<p>Le paquet d'ions s'étale par diffusion pendant la dérive. À la limite :</p>
<div class="eq" data-tex="R_{\\max}=\\frac{t_d}{\\Delta t}=\\sqrt{\\frac{z\\,e\\,V}{16\\,k_BT\\ln2}}"></div>
<p>Seule la <b>tension</b> compte (et la température) : doubler V multiplie R par 1,4. En pratique, R va de 40 à 80 pour un tube simple, et dépasse 200 dans les montages cycliques ou à piégeage.</p>
<h3>4. Les variantes</h3>
<table class="t"><tr><th>technique</th><th>principe</th></tr>
<tr><td>DTIMS, tube de dérive</td><td>champ uniforme ; donne Ω directement, comme ici</td></tr><tr><td>TWIMS, onde progressive</td><td>une vague de tension pousse les ions ; Ω après étalonnage</td></tr><tr><td>TIMS, piégeage</td><td>le gaz pousse, le champ retient ; on relâche les ions peu à peu</td></tr><tr><td>FAIMS, champ alterné</td><td>filtre selon la variation de K avec le champ ; élimine le bruit</td></tr></table>
<h3>5. À quoi ça sert</h3>
<ul><li>séparer des isomères : lipides, sucres, médicaments ;</li><li>nettoyer un spectre : les ions 1+, 2+ et 3+ se rangent sur des lignes distinctes ;</li><li>suivre une protéine qui se déplie, compter ses sous-unités ;</li><li>détecter explosifs et drogues dans les aéroports, à pression atmosphérique.</li></ul>
<div class="try"><b>Essaie :</b> avec 200 et 210 Å², cherche la tension qui sépare les deux pics d'une largeur entière. Remplace ensuite l'azote par l'hélium : plus léger, il freine moins, et tout va plus vite.</div>
<p class="note">Ion de masse 622, une charge, 298 K. Le modèle garde Ω constant en changeant de gaz ; en réalité, elle est plus petite dans l'hélium que dans l'azote. Limite de diffusion seule : pas d'effet de l'injection.</p></div>`,
  init(root) { R = root; const f = () => { if (!s.play) st.set(1); draw(); }; st = slider(R, 'mo_x', s, 't', v => nt(v * Tm() * 1000, 1) + ' ms', () => { but.stop(); draw(); }); slider(R, 'mo_1', s, 'c1', v => v + ' Å²', f); slider(R, 'mo_2', s, 'c2', v => v + ' Å²', f); slider(R, 'mo_V', s, 'V', v => nt(v, 0) + ' V', f); seg(R, 'mo_g', s, 'gaz', f); but = lecture(R, 'mo_an', s, 'Lâcher les ions', () => { if (s.t >= 1) s.t = 0; }); }, draw,
  tick(dt) { if (!s.play) return; st.set(Math.min(1, s.t + dt / 6)); if (s.t >= 1) but.stop(); draw(); },
};
