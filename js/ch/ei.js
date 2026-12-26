import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, plot, lecture } from '../core.js';
import { spectre } from '../spectre.js';
import { EI, spectreEnergie } from '../moteur/ei.js';
import { sectionEI } from '../moteur/ions.js';
import { nominale } from '../moteur/chimie.js';
// Chapitre 6 : ionisation électronique.
const s = { E: 70, m: 'butanone', play: false };
let R, sE, but;
const L = ['butanone', 'toluene', 'cafeine', 'bromoethane', 'ethanol'];
function draw() {
  const c = C(), d = EI[s.m], pts = []; for (let e = 5; e <= 200; e += 1) pts.push([e, sectionEI(e, d.ie) * 1]);
  plot($('#ei_c', R), [{ pts, color: c.m, w: 2.2 }], { xmin: 5, xmax: 200, ymin: 0, ymax: 1.15, marks: [{ x: d.ie, color: c.mut }, { x: 70, color: c.b1 }], dots: [{ x: s.E, y: sectionEI(s.E, d.ie), color: c.m }], ticks: [[d.ie, `${nt(d.ie, 1)}`], [70, '70 eV'], [100, '100'], [150, '150']], xlabel: 'eV', title: 'rendement d’ionisation (modèle BEB)' });
  const l = spectreEnergie(s.m, s.E), M = nominale(d.formule), k = sectionEI(s.E, d.ie), mx = Math.max(...l.map(x => x.i), 1e-9);
  spectre($('#ei_s', R), l.map(p => ({ m: p.m, i: p.i * k, l: p.i / mx > 0.05 && !p.iso ? String(p.m) : '', c: p.m >= M ? c.m : c.cy, ct: c.ink })), { a: 10, b: M + 12, titre: `${d.nom}, électrons de ${nt(s.E, 0)} eV`, ymax: 1.1 });
  const T = l.reduce((a, x) => a + x.i, 0), pm = l.filter(x => x.m >= M).reduce((a, x) => a + x.i, 0);
  tex($('#ei_l', R), s.E > d.ie ? String.raw`M+e^-_{${nf(s.E, 0)}\,\mathrm{eV}}\to M^{+\bullet}+2e^-\qquad\text{excès }\le ${nf(s.E, 0)}-${nf(d.ie, 1)}=${col(H.o, nf(s.E - d.ie, 1) + '\\ \\mathrm{eV}')}\qquad\frac{M^{+\bullet}}{\text{total}}=${col(H.m, nf(100 * pm / Math.max(T, 1e-9), 0) + '\\,\\%')}` : String.raw`E=${nf(s.E, 0)}\ \mathrm{eV}<E_i=${nf(d.ie, 1)}\ \mathrm{eV}\;:\ \text{aucun ion}`);
}
export default {
  id: 'ei', nav: 'Ionisation électronique (EI)',
  html: `<div class="viz"><canvas id="ei_s" style="height:200px" aria-label="Spectre de masse selon l'énergie des électrons"></canvas><canvas id="ei_c" style="height:140px" aria-label="Rendement d'ionisation en fonction de l'énergie des électrons"></canvas><div class="live" id="ei_l"></div>
  <div class="ctrl">${SL('ei_E', 'énergie des électrons', 6, 200)}${SEG('ei_m', 'molécule', L.map(k => [k, EI[k].nom]))}<div class="btns"><button class="pri" id="ei_an"></button><button type="button" id="ei_70">70 eV</button></div></div></div>
<div class="txt"><h2>Arracher un électron, au risque de tout casser</h2>
<p>C'est la source la plus ancienne et la plus reproductible. Un filament chauffé émet des électrons, qu'une tension accélère à travers la vapeur de l'échantillon. Un électron rapide qui passe tout près d'une molécule peut lui en arracher un :</p>
<div class="eq" data-tex="M+e^-\\;\\longrightarrow\\;M^{+\\bullet}+2\\,e^-"></div>
<p>On obtient un <b class="mm">radical-cation</b>, noté M⁺• : une charge positive et un électron célibataire. C'est l'<b>ion moléculaire</b>. Sa masse est celle de la molécule, à un électron près.</p>
<h3>1. Un seuil, un maximum, une convention</h3>
<p>En dessous de l'<b>énergie d'ionisation</b> E<sub>i</sub>, rien ne se passe : 8 à 11 eV pour la plupart des molécules organiques. Au-dessus, le rendement monte, passe par un large maximum vers 50 à 100 eV, puis redescend : un électron trop rapide passe trop peu de temps près de la molécule. Le modèle BEB de Kim et Rudd, avec t = E/E<sub>i</sub> et u l'énergie cinétique réduite de l'électron lié, le décrit bien :</p>
<div class="eq" data-tex="\\sigma\\propto\\frac{1}{t+u+1}\\left[\\frac{\\ln t}{2}\\Big(1-\\frac1{t^2}\\Big)+1-\\frac1t-\\frac{\\ln t}{t+1}\\right]"></div>
<p>Tout le monde travaille à <b>70 eV</b> : on est sur le plateau, une petite dérive de tension ne change rien, et les spectres sont comparables d'un laboratoire à l'autre. D'où les grandes <b>bibliothèques</b>, avec des centaines de milliers de spectres : pour une molécule volatile, l'identification est souvent automatique.</p>
<h3>2. Une ionisation « dure »</h3>
<p>L'électron ne donne pas toute son énergie, seulement quelques eV en moyenne au-delà de E<sub>i</sub>. C'est pourtant du même ordre qu'une liaison C–C (3,6 eV) dans une molécule neutre, et plus que dans un radical-cation, où les liaisons sont affaiblies. L'ion se fragmente en moins d'une microseconde, dans la source même.</p>
<p>L'événement est vertical : l'électron part en 10⁻¹⁶ s, bien avant que les noyaux ne bougent (principe de Franck et Condon). L'ion naît donc avec une géométrie qui n'est pas la sienne : il vibre, d'où une partie de l'énergie interne.</p>
<h3>3. Lire un spectre EI</h3>
<ul><li>le <b>pic de base</b> est le plus intense ; on lui donne 100 % ;</li><li>l'<b>ion moléculaire</b> est le pic de plus haute masse, isotopes mis à part. Il peut manquer (alcools, alcanes ramifiés) ;</li><li>les <b>différences</b> avec M disent ce qui est parti : 15 (CH₃•), 18 (H₂O), 28 (CO ou C₂H₄), 29 (CHO• ou C₂H₅•), 31 (CH₃O•), 45 (C₂H₅O•).</li></ul>
<p>Les mécanismes de ces ruptures sont au chapitre {{ch:fragmentation}}.</p>
<h3>4. L'ionisation chimique, version douce</h3>
<p>Si M⁺• manque, on remplit la source de méthane ou d'ammoniac (≈ 1 mbar). Les électrons ionisent le gaz, qui forme CH₅⁺ ou NH₄⁺ ; ces acides très forts donnent leur proton à la molécule :</p>
<div class="eq" data-tex="CH_5^++M\\to CH_4+[M+H]^+\\qquad\\text{énergie déposée}\\approx AP(M)-AP(CH_4)"></div>
<p>AP est l'affinité protonique. L'énergie déposée devient réglable par le choix du gaz : l'ammoniac, peu acide, ne protone que les bases et ne casse presque rien.</p>
<div class="try"><b>Essaie :</b> descends l'énergie vers 12 eV. Les fragments s'effacent d'abord, M⁺• reste, mais tout le spectre s'affaiblit : c'est le compromis des spectres « basse énergie ». Compare le toluène, très stable, et l'éthanol.</div>
<p class="note">Intensités à 70 eV arrondies d'après les spectres usuels. Leur évolution avec l'énergie suit un modèle schématique : seuils d'apparition de 1 à 6 eV au-dessus de E<sub>i</sub>, puis saturation.</p></div>`,
  init(root) { R = root; sE = slider(R, 'ei_E', s, 'E', v => nt(v, 0) + ' eV', () => { but.stop(); draw(); }); seg(R, 'ei_m', s, 'm', draw); but = lecture(R, 'ei_an', s, 'Balayer l’énergie', () => { if (s.E >= 199) s.E = 6; if (s.E === 70) sE.set(6); }); $('#ei_70', R).onclick = () => { but.stop(); sE.set(70); draw(); }; }, draw,
  tick(dt) { if (!s.play) return; s.x = Math.min(200, Math.max(s.x && Math.round(s.x) === s.E ? s.x : s.E, 6) + dt * 24); sE.set(Math.round(s.x)); if (s.E >= 200) { but.stop(); } draw(); },
};
