import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, etiq, titre, text, boule, plot, rgba, lecture, coalesce } from '../core.js';
import { spectre } from '../spectre.js';
import { MOLS, MH, ion, cid, spectreCID, GAZ } from '../moteur/msms.js';
import { ecom } from '../moteur/ions.js';
// Chapitre 16 : MS/MS, énergie de collision, modes de balayage du triple quadripôle.
const s = { m: 'cafeine', E: 22, g: 'N2', mode: 'prod', play: true, t: 0 }, K = Object.keys(MOLS);
const MODES = { prod: 'ions produits', prec: 'ions précurseurs', perte: 'perte neutre', srm: 'SRM' };
let R, courbes = null, cle = '';
const P = 57.0215; // perte de CH₃NCO
function draw() {
  const c = C(), M = MH(s.m), CO = [c.m, c.a, c.y, c.b1], fr = MOLS[s.m].frag, f1 = ion(fr[0][0]);
  const TXT = { prod: [`fixe : ${nt(M, 1)}`, 'balaie'], prec: ['balaie', `fixe : ${nt(f1, 1)}`], perte: ['balaie', `Q1 − ${nt(P, 1)}`], srm: [`fixe : ${nt(M, 1)}`, `fixe : ${nt(f1, 1)}`] }[s.mode];
  { const [g, w, h] = setup($('#ms_t', R)), y = h * 0.5, bh = Math.min(h * 0.42, 44), B = [[0.12, 0.34, 'Q1', TXT[0], c.b1], [0.4, 0.62, 'cellule', `${s.E} eV, ${s.g.replace('2', '₂')}`, c.x], [0.68, 0.9, 'Q3', TXT[1], c.b1]];
    for (let k = 0; k < 26; k++) { const u = ((k / 26 + s.t * 0.12) % 1), typ = K[k % K.length], x = u * w, i1 = u > 0.34, i2 = u > 0.51, i3 = u > 0.9, sel = s.mode === 'prod' || s.mode === 'srm' ? typ === s.m : s.mode === 'prec' ? MOLS[typ].frag.some(f => Math.abs(ion(f[0]) - f1) < 0.01) : Math.abs(MH(typ) - ion(MOLS[typ].frag[0][0]) - P) < 0.01; if (i1 && !sel) continue; const q = cid(typ, s.E, s.g), br = i2 && (k * 0.377 % 1) > q[0]; if (i3 && !br) continue; const yy = y + Math.sin(u * 30 + k) * bh * 0.2; boule(g, x, yy, br ? 3.4 : 5, br ? c.a : typ === s.m ? c.m : c.mut); }
    B.forEach(([a, b, n, t, q]) => { g.fillStyle = rgba(q, 0.16); g.strokeStyle = rgba(q, 0.85); g.lineWidth = 1.8; g.beginPath(); g.roundRect(a * w, y - bh / 2, (b - a) * w, bh, 7); g.fill(); g.stroke(); etiq(g, n, (a + b) / 2 * w, y - bh / 2 - 7, c.ink, '600 14px system-ui'); etiq(g, t, (a + b) / 2 * w, y + bh / 2 + 17, q, '600 13px system-ui'); }); }
  let l, ti, a = 40, b = M + 20;
  if (s.mode === 'prod') { l = spectreCID(s.m, s.E, s.g).map(p => ({ m: p.m, i: p.i, l: p.i > 0.02 ? nt(p.m, 1) : '', c: CO[p.k] })); ti = `ions produits de ${nt(M, 1)} (${MOLS[s.m].nom})`; }
  else { const s2 = k => cid(k, s.E, s.g); a = 140; b = 320; if (s.mode === 'prec') { l = K.map(k => { const j = MOLS[k].frag.findIndex(f => Math.abs(ion(f[0]) - f1) < 0.01); return { k, i: j < 0 ? 0 : s2(k)[j + 1] }; }); ti = `quels ions donnent ${nt(f1, 1)} ?`; } else if (s.mode === 'perte') { l = K.map(k => ({ k, i: Math.abs(MH(k) - ion(MOLS[k].frag[0][0]) - P) < 0.01 ? s2(k)[1] : 0 })); ti = `quels ions perdent ${nt(P, 2)} (CH₃NCO) ?`; } else { l = [{ k: s.m, i: s2(s.m)[1] }]; ti = `SRM ${nt(M, 1)} → ${nt(f1, 1)} : un seul nombre`; } l = l.filter(p => p.i > 0.004).map(p => ({ m: MH(p.k), i: p.i, l: MOLS[p.k].nom, c: p.k === s.m ? c.m : c.cy })); }
  spectre($('#ms_s', R), l, { a, b, titre: ti, ymax: 1.15 });
  const ck = s.m + s.g; if (cle !== ck) { cle = ck; courbes = [0, 1, 2, 3].map(() => []); for (let e = 0; e <= 80; e += 1.5) cid(s.m, e, s.g).forEach((v, k) => courbes[k].push([e, v])); }
  plot($('#ms_c', R), courbes.filter(x => x.length).map((pts, k) => ({ pts, color: CO[k], w: 2 })), { xmin: 0, xmax: 80, ymin: 0, ymax: 1.08, marks: [{ x: s.E }], dots: cid(s.m, s.E, s.g).map((v, k) => ({ x: s.E, y: v, color: CO[k] })), ticks: [0, 20, 40, 60].map(x => [x, x]), xlabel: 'eV', title: 'courbes de fragmentation' });
  tex($('#ms_l', R), String.raw`E_{com}=E_{lab}\,\frac{m_g}{m_g+m_p}=${s.E}\times\frac{${nf(GAZ[s.g], 1)}}{${nf(GAZ[s.g], 1)}+${nf(M, 1)}}=${col(H.o, nf(ecom(s.E, M, GAZ[s.g]), 2) + '\\ \\mathrm{eV}')}`);
}
export default {
  id: 'msms', nav: 'MS/MS et collisions',
  html: `<div class="viz"><canvas id="ms_t" style="height:110px" aria-label="Triple quadripôle : Q1, cellule de collision, Q3, et le trajet des ions"></canvas><canvas id="ms_s" style="height:160px" aria-label="Spectre obtenu avec le mode de balayage choisi"></canvas><canvas id="ms_c" style="height:140px" aria-label="Part de chaque ion selon l'énergie de collision"></canvas><div class="live" id="ms_l"></div>
  <div class="ctrl">${SL('ms_E', 'énergie de collision', 0, 80)}${SEG('ms_o', 'mode de balayage', Object.entries(MODES))}${SEG('ms_m', 'précurseur', K.map(k => [k, MOLS[k].nom]))}${SEG('ms_g', 'gaz de collision', Object.keys(GAZ).map(k => [k, k.replace('2', '₂')]))}</div></div>
<div class="txt"><h2>MS/MS : choisir un ion, le casser, peser les morceaux</h2>
<p>Une masse exacte donne une formule, pas une structure. Pour aller plus loin, on enchaîne deux mesures : un premier analyseur <b>isole</b> un ion, un gaz le <b>casse</b>, un second analyseur <b>pèse</b> les morceaux. On note cette opération MS/MS ou MS².</p>
<h3>1. La dissociation par collision (CID)</h3>
<p>L'ion accéléré entre dans une cellule remplie d'un gaz inerte. À chaque choc, une partie de son énergie de mouvement devient de la vibration. Au plus, il peut convertir l'énergie disponible dans le <b>centre de masse</b> :</p>
<div class="eq" data-tex="E_{com}=E_{lab}\\,\\frac{m_{gaz}}{m_{gaz}+m_{ion}}"></div>
<p>Deux conséquences. Un gaz lourd (argon, xénon) est plus efficace que l'hélium. Un ion lourd est plus difficile à casser : c'est pourquoi l'énergie de collision se règle en proportion de m/z.</p>
<h3>2. L'énergie se répartit, puis une liaison cède</h3>
<p>L'énergie se partage entre toutes les vibrations en une picoseconde. L'ion se casse quand elle se concentre, par hasard, sur la bonne liaison. La théorie RRK donne la vitesse :</p>
<div class="eq" data-tex="k(E)=\\nu\\left(1-\\frac{E_0}{E}\\right)^{s-1}"></div>
<p>E₀ est le seuil de la réaction, s le nombre d'oscillateurs qui se partagent l'énergie. Plus la molécule est grosse, plus il faut dépasser le seuil pour qu'elle casse à temps : c'est le <b>décalage cinétique</b>. Les courbes du bas suivent cette loi : le précurseur disparaît, le premier fragment monte, puis se casse à son tour.</p>
<h3>3. Quatre façons d'utiliser deux filtres</h3>
<table class="t"><tr><th>mode</th><th>Q1</th><th>Q3</th><th>question posée</th></tr>
<tr><td><b>ions produits</b></td><td>fixe</td><td>balaie</td><td>de quoi cet ion est-il fait ?</td></tr>
<tr><td><b>ions précurseurs</b></td><td>balaie</td><td>fixe</td><td>quels ions contiennent ce morceau ?</td></tr>
<tr><td><b>perte neutre</b></td><td>balaie</td><td>balaie, décalé de Δ</td><td>quels ions perdent ce groupe ?</td></tr>
<tr><td><b>SRM</b> (ou MRM)</td><td>fixe</td><td>fixe</td><td>combien y en a-t-il ?</td></tr></table>
<p>Le SRM ne balaie rien : il regarde un seul couple précurseur → fragment, appelé <b>transition</b>, tout le temps. Il est donc 100 à 1000 fois plus sensible. Deux filtres successifs éliminent presque tout le bruit. C'est la référence du dosage : antidopage, pesticides, dépistage néonatal.</p>
<h3>4. D'autres façons de casser</h3>
<table class="t"><tr><th>technique</th><th>principe</th><th>intérêt</th></tr>
<tr><td>HCD</td><td>collisions plus énergiques, lecture à l'orbitrap</td><td>pas de coupure basse masse</td></tr>
<tr><td>ETD, ECD</td><td>transfert ou capture d'un électron</td><td>garde les modifications fragiles (phosphate, sucres)</td></tr>
<tr><td>UVPD, IRMPD</td><td>photons UV ou infrarouges</td><td>fragments variés ; ne dépend pas de la masse</td></tr></table>
<div class="try"><b>Essaie :</b> théophylline et théobromine ont la même formule, C₇H₈N₄O₂, et le même m/z 181,07. Compare leurs ions produits : la première perd CH₃NCO (57), la seconde HNCO (43). La place d'un méthyle se lit dans le spectre.</div>
<div class="try"><b>Puis :</b> choisis la caféine et le mode « ions précurseurs ». Deux molécules répondent : la caféine et la théobromine, qui donnent toutes deux m/z 138. En « perte neutre », ce sont la caféine et la théophylline.</div>
<p class="note">Masses exactes ; seuils et nombre d'oscillateurs choisis pour donner des énergies de collision réalistes. Un vrai spectre contient d'autres fragments mineurs.</p></div>`,
  init(root) { R = root; const u = coalesce(draw); slider(R, 'ms_E', s, 'E', v => v + ' eV', u); seg(R, 'ms_o', s, 'mode', draw); seg(R, 'ms_m', s, 'm', draw); seg(R, 'ms_g', s, 'g', draw); void lecture; void text; void titre; }, draw,
  tick(dt) { s.t += dt; draw(); },
};
