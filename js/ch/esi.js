import { $, C, H, SL, SEG, seg, nf, nt, sci, col, tex, slider, setup, etiq, titre, text, boule, plot, lecture, TAU } from '../core.js';
import { rayleigh, amorcage, alea } from '../moteur/ions.js';
// Chapitre 7 : électrospray.
const s = { V: 3, r: 1, M: 17, play: true, t: 0 };
let R, but, G = [], rnd = alea(5), em = 0;
const DM = 0.02, DQ = 0.15; // une fission emporte ≈ 2 % de la masse et 15 % de la charge
/** histoire d'une goutte : évaporation à charge constante jusqu'à la limite, puis fission */
function histoire() { let r = s.r * 1e-6, q = 0.7 * rayleigh(r); const o = [[r, q]]; for (let k = 0; k < 60 && r > 2e-9; k++) { const rl = Math.cbrt((q / rayleigh(1)) ** 2); o.push([rl, q]); r = rl * Math.cbrt(1 - DM); q *= 1 - DQ; o.push([r, q]); } return o; }
const Von = () => amorcage(5e-5, 0.01) / 1000;
function draw() {
  const c = C(), v0 = Von(), jet = s.V >= v0;
  { const [g, w, h] = setup($('#es_a', R)), y = h * 0.54, x0 = w * 0.2, rc = Math.max(7, h * 0.07); titre(g, jet ? 'cône de Taylor : brouillard de gouttes chargées' : `sous ${nt(v0, 1)} kV : de grosses gouttes tombent`, 8, 16, w - 16, c.ink);
    g.fillStyle = 'rgba(200,214,235,.55)'; g.fillRect(0, y - rc - 4, x0, 4); g.fillRect(0, y + rc, x0, 4); g.fillStyle = 'rgba(142,214,234,.35)'; g.fillRect(0, y - rc, x0, 2 * rc);
    g.fillStyle = 'rgba(142,214,234,.65)'; g.beginPath(); if (jet) { g.moveTo(x0, y - rc); g.quadraticCurveTo(x0 + rc * 0.9, y - rc * 0.5, x0 + rc * 1.7, y); g.quadraticCurveTo(x0 + rc * 0.9, y + rc * 0.5, x0, y + rc); } else g.ellipse(x0, y, rc * (0.6 + 0.6 * ((s.t * 0.7) % 1)), rc, 0, 0, TAU); g.fill();
    g.fillStyle = 'rgba(200,214,235,.55)'; const xe = w - 26; g.fillRect(xe, 26, 8, y - 32); g.fillRect(xe, y + 6, 8, h - y - 14); etiq(g, `+${nt(s.V, 1)} kV`, 8, y - rc - 12, c.b1, '600 13px system-ui', 'left'); etiq(g, 'vers le vide', w - 4, h - 6, c.mut, '12px system-ui', 'right');
    G.forEach(p => { const r = p.r * Math.max(5, h * 0.05); if (p.i) boule(g, p.x * w, y + p.y * h, 3, c.m); else { boule(g, p.x * w, y + p.y * h, Math.max(1.6, r), c.cy, 0.85); if (r > 6 && jet) for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + p.a; g.fillStyle = c.x; g.beginPath(); g.arc(p.x * w + r * 0.8 * Math.cos(a), y + p.y * h + r * 0.8 * Math.sin(a), 1.7, 0, TAU); g.fill(); } } }); }
  const hist = histoire(), lx = ([r, q]) => [Math.log10(r * 1e9), Math.log10(Math.max(q, 0.5))], lim = [[2e-9], [1e-5]].map(([r]) => lx([r, rayleigh(r)]));
  plot($('#es_r', R), [{ pts: lim, color: c.b1, dash: true, w: 1.6 }, { pts: hist.map(lx), color: c.m, w: 2 }], { xmin: 0.3, xmax: 4, ymin: 0, ymax: 6.8, rev: true, zero: false, left: 42, yticks: [[0, '1'], [2, '100'], [4, '10⁴'], [6, '10⁶']], ticks: [[4, '10 µm'], [3, '1 µm'], [2, '100 nm'], [1, '10 nm']], xlabel: 'rayon →', title: 'charges d’une goutte (orange : limite de Rayleigh)', dots: [{ x: lx(hist[0])[0], y: lx(hist[0])[1], color: c.m }] });
  const Rp = 0.066 * Math.cbrt(s.M * 1000) * 1e-9, zr = rayleigh(Rp, 0.072);
  tex($('#es_l', R), String.raw`z_R=\frac{8\pi}{e}\sqrt{\varepsilon_0\gamma R^3}\quad\Rightarrow\quad R=${nf(s.r, 1)}\ \mu\mathrm m:\ ${sci(rayleigh(s.r * 1e-6), 1)}\qquad ${nf(s.M, 0)}\ \mathrm{kDa}:\ z_{\max}\approx${col(H.m, nf(zr, 0))}`);
}
export default {
  id: 'esi', nav: 'Électrospray (ESI)',
  html: `<div class="viz"><canvas id="es_a" style="height:190px" aria-label="Capillaire d'électrospray, cône de Taylor et gouttes qui rétrécissent"></canvas><canvas id="es_r" style="height:180px" aria-label="Charge d'une goutte en fonction de son rayon, comparée à la limite de Rayleigh"></canvas><div class="live" id="es_l"></div>
  <div class="ctrl">${SL('es_V', 'tension du capillaire', 0, 5, 0.1)}${SL('es_r0', 'rayon initial', 0.1, 5, 0.1)}${SL('es_M', 'masse de la protéine', 5, 150)}<div class="btns"><button class="pri" id="es_an"></button></div></div></div>
<div class="txt"><h2>L'électrospray : faire voler des éléphants</h2>
<p>Une protéine ne se vaporise pas : elle brûle avant. L'électrospray la fait passer de l'eau au vide <b>sans la chauffer brutalement ni la casser</b>. John Fenn a partagé pour cela le prix Nobel de chimie 2002 ; il parlait de « faire voler des éléphants moléculaires ».</p>
<h3>1. Le cône de Taylor</h3>
<p>La solution sort d'un fin capillaire porté à quelques kilovolts. Les ions de même signe que le capillaire s'accumulent à la surface du liquide, que le champ tire vers la contre-électrode. La tension superficielle résiste. Quand le champ l'emporte, la surface se déforme en <b>cône</b>, et un jet fin se rompt en gouttes chargées. La tension d'amorçage :</p>
<div class="eq" data-tex="V_{on}\\approx\\sqrt{\\frac{r_c\\,\\gamma\\cos\\theta_0}{2\\varepsilon_0}}\\;\\ln\\frac{4d}{r_c},\\qquad\\theta_0=49{,}3^\\circ"></div>
<p>r<sub>c</sub> est le rayon du capillaire, d sa distance à la contre-électrode. L'eau pure (γ = 0,072 N/m) demande presque deux fois plus de tension que le méthanol (0,022) : c'est une raison d'ajouter un solvant organique.</p>
<h3>2. La limite de Rayleigh</h3>
<p>Le solvant s'évapore, aidé par un gaz chaud ; la charge, elle, reste. Les charges se rapprochent et se repoussent de plus en plus. Quand leur répulsion égale la tension superficielle, la goutte devient instable :</p>
<div class="eq" data-tex="z_R\\,e=8\\pi\\sqrt{\\varepsilon_0\\,\\gamma\\,R^3}"></div>
<p>Elle émet alors un jet de gouttelettes filles qui emportent environ 2 % de sa masse mais 15 % de sa charge. Puis tout recommence. C'est l'<b>escalier</b> du dessin : évaporation (vers la droite, à charge constante), fission (une marche vers le bas).</p>
<h3>3. Comment naît l'ion ? Trois modèles</h3>
<table class="t"><tr><th>modèle</th><th>pour qui</th><th>idée</th></tr>
<tr><td><b>évaporation d'ion</b> (IEM)</td><td>petites molécules</td><td>sous 10 nm, le champ à la surface éjecte directement l'ion solvaté</td></tr>
<tr><td><b>charge résiduelle</b> (CRM)</td><td>protéines repliées</td><td>la goutte sèche entièrement ; ses dernières charges restent sur la protéine</td></tr>
<tr><td><b>éjection de chaîne</b> (CEM)</td><td>protéines dépliées</td><td>la chaîne, hydrophobe, sort de la goutte peu à peu en se chargeant</td></tr></table>
<p>Le modèle de la charge résiduelle fait une prédiction simple. La dernière goutte a la taille de la protéine ; elle porte donc au plus la charge de Rayleigh de cette taille :</p>
<div class="eq" data-tex="z_{\\max}\\approx0{,}078\\,\\sqrt{M}\\qquad(M\\text{ en Da})"></div>
<p>Pour la myoglobine (17 kDa) repliée : 10 charges, et l'expérience donne 8 ou 9. Dépliée à l'acide, elle en porte 15 à 25 (chapitre {{ch:charge}}). La charge renseigne donc sur la <b>forme</b> : c'est la base de la spectrométrie de masse « native ».</p>
<h3>4. En pratique</h3>
<ul><li><b>Mode positif</b> : 0,1 % d'acide formique, pour fournir des protons. <b>Mode négatif</b> : milieu neutre ou basique.</li>
<li><b>Sels et tampons</b> non volatils (phosphate, NaCl, Tris) étouffent le signal et bouchent la source : on les remplace par de l'acétate d'ammonium.</li>
<li><b>Nanospray</b> : un capillaire de quelques micromètres, 100 à 500 nL/min, des gouttes initiales bien plus petites et un rendement bien meilleur.</li>
<li><b>Suppression ionique</b> : les molécules se disputent la surface des gouttes. Un composé abondant peut effacer les autres, d'où l'étalon interne (chapitre {{ch:lcms}}).</li></ul>
<div class="try"><b>Essaie :</b> baisse la tension sous le seuil : le cône disparaît. Puis pars d'une goutte de 0,2 µm au lieu de 2 µm, et compte les marches en moins avant 10 nm : c'est tout l'intérêt du nanospray.</div>
<p class="note">Escalier calculé avec γ = 0,059 N/m (mélange eau-méthanol). Seuil : capillaire de 50 µm de rayon à 1 cm, méthanol. Le dessin des gouttes est schématique.</p></div>`,
  init(root) { R = root; slider(R, 'es_V', s, 'V', v => nt(v, 1) + ' kV', () => { G = []; draw(); }); slider(R, 'es_r0', s, 'r', v => nt(v, 1) + ' µm', draw); slider(R, 'es_M', s, 'M', v => nt(v, 0) + ' kDa', draw); but = lecture(R, 'es_an', s, 'Lancer'); void SEG; void seg; void text; void but; }, draw,
  tick(dt) {
    if (!s.play) return; s.t += dt; em += dt; const jet = s.V >= Von();
    if (em > (jet ? 0.14 : 1.43)) { em = 0; G.push({ x: jet ? 0.27 : 0.21, y: jet ? 0 : 0.03, r: jet ? 1 : 1.5, vx: jet ? 0.3 : 0.02, vy: jet ? (rnd() - 0.5) * 0.22 : 0.05, a: rnd() * 6, q: jet }); }
    const N = []; for (const p of G) { p.x += p.vx * dt; p.y += p.vy * dt; if (!p.q) p.vy += dt * 0.6; else if (!p.i) { p.r -= dt * 0.55; if (p.r < 0.5 && !p.f) { p.f = 1; for (const k of [-1, 1]) N.push({ ...p, r: 0.28, vy: p.vy * 0.4 + k * 0.09 + (rnd() - 0.5) * 0.05, f: 1, a: rnd() * 6 }); } if (p.r < 0.12) p.i = 1; } else p.vy -= p.y * dt * 3; } G.push(...N);
    G = G.filter(p => p.x < 0.93 && Math.abs(p.y) < 0.5).slice(-90); draw();
  },
};
