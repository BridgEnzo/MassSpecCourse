// Partie « L'appareil » : atelier de calibration. t = a + b√(m/z) + c·(m/z) : trois erreurs, trois formes.
import { $, C, H, nf, nt, col, tex, setup, etiq, titre, boule, dash, trace, SL, SEG, seg, slider, rgba, recadrer } from '../core.js';
import { spectre } from '../spectre.js';
import { alea } from '../moteur/ions.js';
import { ajuste, FORMES, erreur } from '../moteur/calib.js';
import { blocMission, marqueMission } from './decouvrir.js';
const CAL = [118.0863, 322.0481, 622.0290, 922.0098, 1221.9906, 1521.9715, 2121.9332]; // mélange d'étalonnage usuel (bétaïne et phosphazènes)
const s = { b: 0, a: 0, c: 0, i: 2, dur: false, drift: false, t: 0, lock: false };
let R, sl = {}, err = [34, -18, 0], g0 = 1, bruit = [], deriv = 0, vu = '';
const res = m => erreur(m, [err[0] + s.b + (s.lock ? 0 : deriv), err[1] + s.a, err[2] + s.c]) + bruit[CAL.indexOf(m)];
const rms = () => Math.sqrt(CAL.reduce((q, m) => q + res(m) ** 2, 0) / CAL.length);
function derange() { const r = alea(++g0 * 13 + 5), v = k => Math.round((r() < 0.5 ? -1 : 1) * (10 + r() * 28) * k); err = [v(1), v(0.8), s.dur ? v(0.5) : 0]; bruit = CAL.map(() => (r() - 0.5) * 0.9); ['b', 'a', 'c'].forEach(k => sl[k] && sl[k].set(0)); deriv = 0; }
function auto() { const x = ajuste(CAL.map(m => [m, erreur(m, [err[0] + (s.lock ? 0 : deriv), err[1], err[2]]) + bruit[CAL.indexOf(m)]]), s.dur ? 3 : 2); s.but = [-x[0], -x[1], s.dur ? -x[2] : 0]; }
function draw() {
  const c = C(), E = CAL.map(res), e = rms(), mx = Math.max(3, ...E.map(Math.abs)) * 1.15, [g, w, h] = setup($('#ca_r', R)), L = 44, T = 30, B = h - 24, X = m => L + m / 2250 * (w - L - 12), Y = v => (T + B) / 2 - v / mx * (B - T) / 2; titre(g, `erreur de chaque étalon : ± ${nt(e, 1)} ppm en moyenne quadratique`, 8, 16, w - 16, c.ink);
  g.fillStyle = rgba(c.y, 0.16); g.fillRect(L, Y(Math.min(mx, 2)), w - L - 12, Y(-Math.min(mx, 2)) - Y(Math.min(mx, 2))); g.strokeStyle = 'rgba(178,200,225,.6)'; g.lineWidth = 1; g.beginPath(); g.moveTo(L, Y(0)); g.lineTo(w - 12, Y(0)); g.stroke(); for (const v of [-0.75, 0, 0.75]) etiq(g, nt(v * mx, mx < 10 ? 1 : 0), L - 6, Y(v * mx) + 4, c.mut, '11px system-ui', 'right'); for (const m of [500, 1000, 1500, 2000]) etiq(g, m, X(m), h - 6, c.mut, '11px system-ui'); etiq(g, 'm/z', w - 5, h - 6, c.mut, '11px system-ui', 'right'); etiq(g, 'ppm', L - 6, T, c.mut, '11px system-ui', 'right');
  const P = []; for (let m = 90; m <= 2200; m += 20) P.push([X(m), Y(Math.max(-mx, Math.min(mx, erreur(m, [err[0] + s.b + (s.lock ? 0 : deriv), err[1] + s.a, err[2] + s.c]))))]); trace(g, P, c.b1, 1.8, null, 0.8); CAL.forEach((m, i) => { const v = E[i], ok = Math.abs(v) < 2; dash(g, X(m), Y(0), X(m), Y(v), ok ? c.y : c.b, 1.4); boule(g, X(m), Y(v), i === s.i ? 7 : 5, ok ? c.y : c.b); });
  const m = CAL[s.i], d = m * E[s.i] * 1e-6, l = Math.max(Math.abs(d) * 1.7, m * 12e-6), W = m / 40000, pts = []; for (let k = 0; k <= 300; k++) { const x = m - l + 2 * l * k / 300; pts.push([x, Math.exp(-(((x - m - d) / W) ** 2) * 2.77)]); }
  spectre($('#ca_z', R), [], { a: m - l, b: m + l, courbe: pts, cc: c.m, marques: [{ x: m, c: c.y, l: 'vraie masse' }], titre: `loupe sur l’étalon ${nt(m, 4)} : lu ${nt(m + d, 4)}`, ymax: 1.25 });
  tex($('.live', R), String.raw`t=${col(H.o, 'a')}+${col(H.m, 'b')}\sqrt{m/z}${s.dur ? `+${col(H.x, 'c')}\\,(m/z)` : ''}\qquad\varepsilon_{${Math.round(m)}}=\frac{m_{lue}-m}{m}=${col(Math.abs(E[s.i]) < 2 ? H.y : H.b, nf(E[s.i], 1) + '\\ \\text{ppm}')}`);
  if (Math.max(...E.map(Math.abs)) < 2) marqueMission(R, 'a-calib', 'Tous les étalons à moins de 2 ppm : l’appareil est prêt à mesurer des masses exactes.'); vu = '';
}
export default {
  id: 'a-calib', nav: 'Calibrer les masses', code: 'A2',
  html: `<div class="viz"><canvas id="ca_r" style="height:220px" aria-label="Erreur en ppm de chaque étalon selon sa masse"></canvas><canvas id="ca_z" style="height:160px" aria-label="Loupe sur un étalon : position lue et vraie position"></canvas><div class="live"></div>
<div class="ctrl">${SL('ca_b', 'pente b', -60, 60, 0.2)}${SL('ca_a', 'origine a', -60, 60, 0.2)}<div id="ca_cz" hidden>${SL('ca_c', 'courbure c', -40, 40, 0.2)}</div>${SEG('ca_i', 'étalon sous la loupe', CAL.map((m, i) => [i, Math.round(m)]))}<div class="btns bascule"><button type="button" class="pri" id="ca_au">Calibration automatique</button><button type="button" id="ca_de">Dérégler</button><button type="button" id="ca_du" aria-pressed="false">Trois défauts</button><button type="button" id="ca_dr" aria-pressed="false">Le tube chauffe</button><button type="button" id="ca_lo" aria-pressed="false">Masse de verrouillage</button></div></div></div>
<div class="txt"><h2>Calibrer : accorder la balance au millionième</h2>
<p>Un temps de vol ne mesure pas une masse mais un <b>temps</b> ; un orbitrap, une <b>fréquence</b>. Il faut une règle de conversion, et cette règle bouge : un tube qui se dilate, une tension qui dérive, et toutes les masses se décalent. On la refait donc régulièrement, avec un mélange de masses parfaitement connues.</p>
<p>Chaque point du dessin est un étalon. S'il est à zéro, sa masse est juste. La bande <span class="y">verte</span> marque ± 2 ppm, l'objectif d'un bon laboratoire.</p>
${blocMission('a-calib', 'Ramène tous les étalons dans la bande verte, à moins de 2 ppm.')}
<h3>Chaque défaut a sa forme</h3>
<table class="t"><tr><th>réglage</th><th>origine physique</th><th>forme de l'erreur</th></tr>
<tr><td><b>pente b</b></td><td>longueur du tube, tension</td><td>la même en ppm pour toutes les masses</td></tr>
<tr><td><b>origine a</b></td><td>retard de l'électronique</td><td>forte pour les petites masses, en 1/√m</td></tr>
<tr><td><b>courbure c</b></td><td>vitesse de départ des ions, forme du champ</td><td>forte pour les grandes masses, en √m</td></tr></table>
<p>La méthode est toujours la même : corriger d'abord ce qui est commun, puis ce qui penche, puis ce qui se courbe. Et revenir au premier : les réglages ne sont pas tout à fait indépendants.</p>
<h3>En équation</h3>
<div class="eq" data-tex="t=a+b\\sqrt{\\tfrac mz}+c\\,\\tfrac mz\\qquad\\Rightarrow\\qquad\\frac{\\delta m}{m}=2\\,\\frac{\\delta b}{b}+\\frac{2\\,\\delta a}{b\\sqrt{m/z}}+\\frac{2\\,\\delta c}{b}\\sqrt{\\tfrac mz}"></div>
<p>La calibration automatique cherche les trois nombres qui rendent la somme des carrés des erreurs minimale : ce sont les <b>moindres carrés</b>. Il faut au moins autant d'étalons que de réglages, et ils doivent <b>encadrer</b> les masses que l'on veut mesurer : hors de la zone étalonnée, l'erreur s'emballe.</p>
<h3>Interne ou externe ?</h3>
<ul><li><b>Calibration externe</b> : on injecte les étalons avant ou après l'échantillon. Simple, mais l'appareil a pu dériver entre-temps : 3 à 5 ppm.</li>
<li><b>Calibration interne</b> : les étalons sont dans le même spectre. Mieux que 1 ppm.</li>
<li><b>Masse de verrouillage</b> (<i>lock mass</i>) : un seul ion connu, toujours présent, par exemple un siloxane de l'air du laboratoire à m/z 445,1200. L'appareil corrige la pente à chaque spectre.</li></ul>
<div class="try"><b>Essaie :</b> calibre, puis appuie sur « Le tube chauffe » : tous les points montent ensemble, car le tube s'allonge. Active la masse de verrouillage : la dérive disparaît. Elle a exactement le même rôle que le lock au deutérium en RMN.</div>
<p class="note">Étalons : bétaïne et phosphazènes fluorés, mélange courant en électrospray positif. Bruit de mesure de ± 0,45 ppm ; pics dessinés avec R = 40 000.</p></div>`,
  init(root) {
    R = root; const f = () => { s.but = null; draw(); }, fm = v => (v > 0 ? '+' : '') + nt(v, 1); derange(); for (const k of ['b', 'a', 'c']) sl[k] = slider(R, 'ca_' + k, s, k, fm, f); seg(R, 'ca_i', s, 'i', draw); $('#ca_au', R).onclick = auto; $('#ca_de', R).onclick = () => { s.but = null; derange(); draw(); };
    const bas = (id, k, q) => { $(id, R).onclick = e => { s[k] = !s[k]; e.target.setAttribute('aria-pressed', s[k]); q && q(); draw(); }; }; bas('#ca_du', 'dur', () => { $('#ca_cz', R).hidden = !s.dur; s.but = null; derange(); requestAnimationFrame(recadrer); }); bas('#ca_dr', 'drift', () => { if (!s.drift) deriv = 0; s.t = 0; }); bas('#ca_lo', 'lock'); void FORMES; void vu;
  }, draw,
  tick(dt) { let q = 0; if (s.drift && s.t < 12) { s.t += dt; deriv = 22 * (1 - Math.exp(-s.t / 4)); q = 1; } if (s.but) { let r = 0; ['b', 'a', 'c'].forEach((k, i) => { const e = s.but[i] - s[k]; r = Math.max(r, Math.abs(e)); sl[k].set(Math.abs(e) < 0.03 ? s.but[i] : s[k] + e * (1 - Math.exp(-dt * 3))); }); if (r < 0.03) s.but = null; q = 1; } if (q) draw(); },
  _t: { rms: () => rms(), max: () => Math.max(...CAL.map(m => Math.abs(res(m)))) },
};
