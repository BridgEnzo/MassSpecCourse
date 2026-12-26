import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, etiq, titre, boule, trace, rgba, lecture } from '../core.js';
import { spectre } from '../spectre.js';
import { tof, tofReflectron, champReflectron, vitesseIon } from '../moteur/ions.js';
// Chapitre 9 : temps de vol, linéaire et réflectron.
const s = { V: 20, L: 1, de: 1, mode: 'lin', t: 0, play: false };
const MZ = [500, 1000, 2000], PROF = 0.35;
let R, st, but;
const ref = () => s.mode === 'ref';
/** accord du miroir : champ qui annule l'effet du premier ordre (L = distance totale libre) */
const temps = (m, e = 0) => ref() ? tofReflectron(m, s.V * 1e3, 2 * s.L, s.L * PROF * 2, champReflectron(s.V * 1e3, 2 * s.L) * s.L * PROF * 2, e) : tof(m, s.V * 1e3 * (1 + e), s.L);
const Tm = () => temps(MZ[2]) * 1.12;
const ECH = [-1, -0.5, 0, 0.5, 1];
/** position (0 à 1 + pénétration) d'un ion à l'instant t */
function pos(m, e, t) { const V = s.V * 1e3 * (1 + e), v = vitesseIon(m, 1, V), L = s.L; if (!ref()) return Math.min(1, v * t / L); const a = champReflectron(s.V * 1e3, 2 * L) * 1.602176634e-19 / (m * 1.66053907e-27), t1 = L / v, t2 = 2 * v / a; if (t < t1) return v * t / L; if (t < t1 + t2) { const u = t - t1; return 1 + (v * u - a * u * u / 2) / L; } return Math.max(0, 1 - v * (t - t1 - t2) / L); }
function draw() {
  const c = C(), K = [c.a, c.y, c.b1], t = s.t * Tm(), de = s.de / 100;
  { const [g, w, h] = setup($('#tf_t', R)), a = 30, fin = ref() ? w - 26 : w - 34, X = p => a + p * (ref() ? (fin - a) / 1.62 : fin - a), T = 32, B = h - 20; titre(g, ref() ? 'temps de vol à réflectron' : 'temps de vol linéaire', 8, 16, w - 16, c.ink); g.fillStyle = 'rgba(178,200,225,.06)'; g.strokeStyle = 'rgba(178,200,225,.45)'; g.lineWidth = 1.6; g.beginPath(); g.roundRect(a - 14, T, fin - a + 22, B - T, 8); g.fill(); g.stroke();
    g.fillStyle = rgba(c.b1, 0.7); g.fillRect(a - 8, T + 6, 3, B - T - 12); g.fillRect(a, T + 6, 3, B - T - 12); etiq(g, `+${nt(s.V, 0)} kV`, a - 14, B + 14, c.b1, '600 12px system-ui', 'left');
    if (ref()) for (let k = 0; k <= 8; k++) { g.fillStyle = rgba(c.b1, 0.25 + k * 0.07); g.fillRect(X(1 + k * 0.075), T + 4, 2.5, B - T - 8); }
    const yd = ref() ? T + 10 : T + 4; g.fillStyle = c.m; g.fillRect(ref() ? a + 8 : fin, yd, 5, ref() ? (B - T) * 0.3 : B - T - 8); etiq(g, 'détecteur', ref() ? a + 18 : fin + 6, ref() ? T + 20 : B + 14, c.m, '600 12px system-ui', ref() ? 'left' : 'right'); if (ref()) etiq(g, 'miroir électrostatique', fin, B + 14, c.b1, '600 12px system-ui', 'right');
    MZ.forEach((m, i) => ECH.forEach((e, k) => { const p = pos(m, e * de, t), Tt = temps(m, e * de), y0 = T + (B - T) * (0.68 + (i - 1) * 0.13), y1 = T + (B - T) * 0.24, f = Math.min(1, t / Tt), y = ref() ? y0 + (y1 - y0) * f : T + (B - T) * (0.5 + (i - 1) * 0.24); boule(g, X(p), y + (k - 2) * 1.6, 4.5, K[i], f >= 1 ? 0.35 : 1); })); }
  const T = Tm(), l = []; MZ.forEach((m, i) => { for (let k = 0; k <= 40; k++) { const u = -3 + k * 0.15, x = temps(m, u * de / 2.35); if (x <= t) l.push([x * 1e6, Math.exp(-u * u / 2), i]); } });
  // signal du détecteur : histogramme lissé (réponse de 1 ns)
  const F = new Float64Array(1600), mxT = T * 1e6; l.forEach(([x, p]) => { const q = x / mxT * 1600, sg = Math.max(1.1, 0.001 / mxT * 1600); for (let j = Math.max(0, Math.floor(q - 5)); j < Math.min(1600, q + 6); j++) F[j] += p * Math.exp(-((j - q) ** 2) / (2 * sg * sg)); }); const mx = Math.max(...F, 1e-9);
  const S = spectre($('#tf_s', R), MZ.map((m, i) => ({ m: temps(m) * 1e6, i: 0.82, l: temps(m) <= t ? `m/z ${m}` : '', ct: K[i] })), { a: 0, b: mxT, xl: 'µs', courbe: Array.from(F, (v, k) => [k / 1600 * mxT, v / mx * 0.8]), cc: c.m, titre: 'courant du détecteur', sansBatons: true }); void S; void trace;
  const dt = Math.abs(temps(1000, de / 2) - temps(1000, -de / 2)) + 1e-9, Rr = temps(1000) / (2 * dt);
  tex($('#tf_l', R), String.raw`t=${ref() ? 'L_{\\mathrm{eff}}' : 'L'}\sqrt{\frac{m}{2zeV}}:\quad t_{1000}=${col(H.y, nf(temps(1000) * 1e6, 2) + '\\ \\mu\\mathrm s')}\qquad R=\frac{t}{2\,\Delta t}\approx${col(H.m, nf(Rr, 0))}`);
}
export default {
  id: 'tof', nav: 'Temps de vol (TOF)',
  html: `<div class="viz"><canvas id="tf_t" style="height:190px" aria-label="Tube de vol : trois masses font la course"></canvas><canvas id="tf_s" style="height:160px" aria-label="Signal du détecteur en fonction du temps"></canvas><div class="live" id="tf_l"></div>
  <div class="ctrl">${SL('tf_x', 'instant', 0, 1, 0.002)}${SL('tf_V', 'tension V', 2, 30)}${SL('tf_L', 'longueur L', 0.5, 3, 0.1)}${SL('tf_d', 'dispersion d’énergie', 0, 5, 0.1)}${SEG('tf_m', 'montage', [['lin', 'linéaire'], ['ref', 'réflectron']])}<div class="btns"><button class="pri" id="tf_an"></button></div></div></div>
<div class="txt"><h2>Le temps de vol : une course à énergie égale</h2>
<p>Donne à tous les ions la même énergie, laisse-les filer dans un tube vide, chronomètre l'arrivée. Les légers gagnent. C'est l'analyseur le plus simple à comprendre, et aujourd'hui l'un des plus rapides : un spectre complet en 100 microsecondes.</p>
<h3>1. L'équation</h3>
<p>Toute l'énergie électrique devient énergie cinétique, donc la vitesse dépend de m/z :</p>
<div class="eq" data-tex="z\\,e\\,V=\\tfrac12\\,m\\,v^2\\quad\\Rightarrow\\quad t=\\frac Lv=L\\sqrt{\\frac{m}{2\\,z\\,e\\,V}}"></div>
<p>Le temps varie comme <b>√(m/z)</b> : quatre fois plus lourd, deux fois plus lent. En pratique, on ne mesure ni L ni V au millionième. On étalonne :</p>
<div class="eq" data-tex="t=a+b\\,\\sqrt{m/z}"></div>
<p>avec deux masses connues ou plus (atelier {{ch:a-calib}}). Il n'y a <b>aucune limite supérieure de masse</b> : il suffit d'attendre.</p>
<h3>2. Pourquoi les pics s'élargissent</h3>
<p>En dérivant, on trouve le pouvoir de résolution :</p>
<div class="eq" data-tex="\\frac{m}{\\Delta m}=\\frac{t}{2\\,\\Delta t}"></div>
<p>Tout ce qui étale les arrivées le dégrade : des ions partis à des instants différents, d'endroits différents, ou avec des énergies différentes. Une dispersion d'énergie de 1 % suffit pour tomber à R = 100 dans un tube linéaire. Allonger le tube augmente t, mais aussi Δt : rien n'est gagné.</p>
<h3>3. Le réflectron : le virage qui remet à l'heure</h3>
<p>Mamyrin (1973) place au bout du tube un <b>miroir électrostatique</b>. Les ions y pénètrent, ralentissent et repartent. À même m/z, le plus énergique va plus vite, mais il s'enfonce <b>plus loin</b> et y perd du temps. Pour un miroir à un étage :</p>
<div class="eq" data-tex="t=\\underbrace{\\frac{L}{v}}_{\\text{diminue avec }v}+\\underbrace{\\frac{2mv}{zeE}}_{\\text{augmente avec }v}\\qquad\\Rightarrow\\qquad L=4\\,x"></div>
<p>Quand la longueur libre L vaut quatre fois la pénétration x, les deux effets s'annulent au premier ordre. Avec deux étages, on annule aussi le second ordre.</p>
<h3>4. Deux autres astuces</h3>
<ul><li><b>Extraction retardée</b> (MALDI) : on attend quelques centaines de nanosecondes avant d'appliquer la tension. Les ions partis vite sont alors plus avancés, reçoivent un peu moins d'énergie, et sont rattrapés au niveau du détecteur.</li>
<li><b>Accélération orthogonale</b> : avec une source continue (ESI), on pousse de côté des tranches du faisceau. La vitesse initiale dans la direction du vol est presque nulle. C'est le montage des Q-TOF.</li></ul>
<div class="try"><b>Essaie :</b> en linéaire, monte la dispersion à 3 % et regarde les pics s'étaler. Passe au réflectron sans rien changer : ils se resserrent. Regarde le miroir : les ions rapides tournent plus loin.</div>
<div class="try"><b>Calcul :</b> à 20 kV et 1 m, m/z 1000 arrive en 16 µs. Pour séparer 1000 et 1001, il faut distinguer 8 ns. D'où des détecteurs et numériseurs à la nanoseconde.</div></div>`,
  init(root) {
    R = root; const f = () => { if (!s.play) s.t = 1; st.set(s.t); draw(); }; st = slider(R, 'tf_x', s, 't', v => nt(v * Tm() * 1e6, 1) + ' µs', () => { but.stop(); draw(); }); slider(R, 'tf_V', s, 'V', v => nt(v, 0) + ' kV', f); slider(R, 'tf_L', s, 'L', v => nt(v, 1) + ' m', f); slider(R, 'tf_d', s, 'de', v => nt(v, 1) + ' %', f); seg(R, 'tf_m', s, 'mode', f);
    but = lecture(R, 'tf_an', s, 'Donner le départ', () => { if (s.t >= 1) s.t = 0; }); s.t = 1; st.set(1);
  }, draw,
  tick(dt) { if (!s.play) return; st.set(Math.min(1, s.t + dt / 5)); if (s.t >= 1) but.stop(); draw(); },
};
