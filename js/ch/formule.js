import { hashParts, writeHash, queryString, shareURL, num, copyLink } from '../seqedit.js';
import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, coalesce } from '../core.js';
import { spectre } from '../spectre.js';
import { lire, ecrire, texF, mono, moyenne, insaturation, massif, massifIon, ADDUITS, mz, courbeProfil, chercher, ME, plus } from '../moteur/chimie.js';
// Chapitre 22 : atelier des formules, dans les deux sens.
const s = { f: 'C10H12ClNO2S', a: '[M+H]+', r: 4.3, pic: 2, m: '195.0877', tol: 5 };
const EX = [['C8H10N4O2', 'caféine'], ['C10H12ClNO2S', 'Cl + S'], ['C16H19N3O5S', 'amoxicilline'], ['C6H4Br2', 'dibromobenzène'], ['C63H98N18O13S', 'substance P'], ['C254H377N65O75S6', 'insuline bovine']];
const ID = 'formule'; let R, sr, lastQ = '';
const A = () => ADDUITS[s.a], RP = () => 10 ** s.r, sep = x => nt(x, 0).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
/** l'adduit est possible (assez de H à retirer) */
const ok = f => Object.values(plus(f, A().f)).every(v => v >= 0);
function draw() {
  const c = C(), f = lire(s.f); if (!f || !ok(f)) return; const z = Math.abs(A().z), L = massifIon(f, A()), x0 = mz(f, A()), v = L.filter(p => p[1] > 0.004), a = v[0][0], b = v.at(-1)[0], d = 0.7 / z, dm = x0 / RP();
  const F = massifIon(f, A(), { tol: 0.0003, min: 1e-6 }), n = Math.max(1, A().n || 1); void n;
  const cou = courbeProfil(F, a - d, b + d, dm, 900), mx = Math.max(...cou.map(p => p[1]));
  spectre($('#fo_m', R), v.map((p, k) => ({ m: p[0], i: Math.min(1, p[1]), l: k < 7 || p[1] > 0.5 ? nt(p[0], x0 > 1500 ? 2 : 4) : '', ct: c.ink })), { a: a - d, b: b + d, sansBatons: true, courbe: cou.map(p => [p[0], p[1] / mx]), cc: c.m, titre: `${ecrire(f)}, ${s.a} : R = ${sep(RP())}`, ymax: 1.18 });
  const k = Math.min(s.pic, v.length - 1), xk = v[k][0], fl = 0.022 / z + 1.4 * dm, Fk = F.filter(p => Math.abs(p[0] - xk) < 0.4 / z && p[1] > 1e-4), ck = courbeProfil(Fk, xk - fl, xk + fl, dm, 700), mk = Math.max(...ck.map(p => p[1]), 1e-12), mf = Math.max(...Fk.map(p => p[1]));
  spectre($('#fo_z', R), Fk.map(p => ({ m: p[0], i: p[1] / mf * 0.82, c: c.b1, a: 0.75, w: 1.6, l: p[1] / mf > 0.03 && Fk.length > 1 ? nt(p[0], 4) : '', ct: c.b1 })), { a: xk - fl, b: xk + fl, courbe: ck.map(p => [p[0], p[1] / mk]), cc: c.y, titre: `zoom sur M${k ? '+' + k : ''} : structure fine (orange), pic mesuré (vert)`, ymax: 1.18, plein: false });
  tex($('#fo_l', R), String.raw`${A().t}\ \text{de }${texF(f)}:\quad\frac mz=\frac{${nf(x0 * z + A().z * ME, 4)}${A().z > 0 ? '-' : '+'}${z > 1 ? z + '\\,' : ''}m_e}{${z}}=${col(H.m, nf(x0, 4))}`);
  $('#fo_t', R).innerHTML = `<table class="t"><tr><th>ion</th><th>m/z monoisotopique</th></tr>${Object.entries(ADDUITS).filter(([, q]) => Object.values(plus(f, q.f)).every(x => x >= 0)).map(([n0, q]) => `<tr><td>${n0 === s.a ? `<b>${n0}</b>` : n0}</td><td>${nt(mz(f, q), 4)}</td></tr>`).join('')}</table>`;
  $('#fo_i', R).innerHTML = `<b>${ecrire(f)}</b> : masse monoisotopique ${nt(mono(f), 4)}, masse moyenne ${nt(moyenne(f), 3)}, ${insaturation(f) % 1 ? 'valences impaires : ce n’est pas une molécule neutre stable' : `${nt(insaturation(f), 0)} insaturation(s)`}. Règle de l’azote : ${(f.N || 0) % 2 ? 'nombre impair de N, masse nominale impaire' : 'nombre pair de N, masse nominale paire'}.`;
  persist();
}
function inverse() {
  const x = num(s.m.replace(',', '.'), 20, 900), e = $('#fo_r', R); $('#fo_x', R).classList.toggle('bad', isNaN(x)); if (isNaN(x)) { e.innerHTML = '<p class="note">Entre un m/z entre 20 et 900.</p>'; return; }
  const M = x - (mz('CH4', ADDUITS['[M+H]+']) - mono('CH4')), L = chercher(M, s.tol, { C: 60, H: 120, N: 8, O: 15, S: 2, P: 1, Cl: 2 });
  e.innerHTML = `<p>Pour [M+H]⁺ = ${nt(x, 4)}, donc M = ${nt(M, 4)}, à ± ${nt(s.tol, 1)} ppm : <b>${L.length} formule${L.length > 1 ? 's' : ''}</b>.</p>${L.length ? `<table class="t"><tr><th>formule</th><th>écart</th><th>insat.</th><th>M+1</th><th>M+2</th></tr>${L.slice(0, 12).map(q => { const m = massif(q.f), t = m[0][1]; return `<tr><td><button type="button" data-g="${ecrire(q.f, 1)}">${ecrire(q.f)}</button></td><td>${nt(q.e, 1)} ppm</td><td>${nt(insaturation(q.f), 0)}</td><td>${nt((m[1]?.[1] || 0) / t * 100, 1)} %</td><td>${nt((m[2]?.[1] || 0) / t * 100, 1)} %</td></tr>`; }).join('')}</table>${L.length > 12 ? `<p class="note">Les 12 plus proches sur ${L.length}. Resserre la tolérance, ou compare M+1 et M+2 à ton spectre.</p>` : ''}` : ''}`;
}
const query = () => ({ f: ecrire(s.f, 1), a: s.a, R: Math.round(RP()) }); function persist() { if (!R.classList.contains('on')) return; const q = query(); lastQ = queryString(q); writeHash(ID, q); }
function load(q) { if (q.f && lire(q.f)) { s.f = q.f; $('#fo_f', R).value = q.f; } if (q.a && ADDUITS[q.a]) { s.a = q.a; $('#fo_a', R).value = q.a; } const r = q.R ? num(q.R, 100, 1e6) : NaN; if (!isNaN(r)) sr.set(Math.log10(r)); }
export default {
  id: 'formule', nav: 'Concevoir : l’atelier des formules',
  html: `<div class="viz"><canvas id="fo_m" style="height:200px" aria-label="Massif isotopique de l'ion au pouvoir de résolution choisi"></canvas><canvas id="fo_z" style="height:170px" aria-label="Structure fine du pic isotopique choisi"></canvas><div class="live" id="fo_l"></div>
  <div class="ctrl"><div class="champ" data-princ><label for="fo_f">formule brute</label><input id="fo_f" type="text" autocomplete="off" spellcheck="false"></div><div class="champ"><label for="fo_a">ion</label><select id="fo_a">${Object.keys(ADDUITS).map(k => `<option>${k}</option>`).join('')}</select></div>${SL('fo_R', 'résolution R', 2.5, 6, 0.01)}${SEG('fo_p', 'pic à agrandir', [[0, 'M'], [1, 'M+1'], [2, 'M+2'], [3, 'M+3']])}<div class="btns" id="fo_e">${EX.map(([f, n]) => `<button type="button" data-f="${f}">${n}</button>`).join('')}</div><div class="btns"><button type="button" id="fo_sh">Partager le lien</button></div><p class="note" id="fo_msg" aria-live="polite"></p></div></div>
<div class="txt"><h2>L'atelier des formules, dans les deux sens</h2>
<p>Écris une formule : l'atelier calcule son ion, son massif isotopique et l'allure exacte du spectre pour l'appareil que tu imagines. Ou fais l'inverse : entre une masse mesurée, et regarde quelles formules lui conviennent.</p>
<p class="res" id="fo_i"></p>
<h3>Le même composé, ion par ion</h3><div id="fo_t"></div>
<h3>De la masse à la formule</h3>
<div class="champ"><label for="fo_x">[M+H]⁺ mesuré</label><input id="fo_x" type="text" inputmode="decimal" autocomplete="off"></div>
${SL('fo_y', 'tolérance (ppm)', 0.5, 50, 0.5)}
<div id="fo_r" aria-live="polite"></div>
<p>Touche une formule pour voir son massif. Compare ensuite M+1 et M+2 avec ton spectre : l'intensité de M+1 élimine les formules dont le nombre de carbones est mauvais ; M+2 révèle soufre et chlore.</p>
<h3>La structure fine</h3>
<p>Sous un même pic « M+2 » se cachent plusieurs combinaisons : ³⁷Cl, ³⁴S, ¹⁸O, deux ¹³C. Leurs masses diffèrent de quelques millièmes. À basse résolution, elles se fondent en un pic, dont le sommet est une moyenne. Augmente R : elles se séparent, et l'on <b>compte</b> directement les soufres et les chlores.</p>
<table class="t"><tr><th>substitution</th><th>Δm (u)</th></tr><tr><td>³²S → ³⁴S</td><td>1,99580</td></tr><tr><td>³⁵Cl → ³⁷Cl</td><td>1,99705</td></tr><tr><td>⁷⁹Br → ⁸¹Br</td><td>1,99795</td></tr><tr><td>¹⁶O → ¹⁸O</td><td>2,00425</td></tr><tr><td>2 × (¹²C → ¹³C)</td><td>2,00671</td></tr></table>
<div class="try"><b>Essaie :</b> avec « Cl + S », agrandis M+2 et monte R jusqu'à 500 000 : ³⁴S et ³⁷Cl, séparés de 1,3 mu, se dédoublent. Puis passe à l'insuline en [M+3H]³⁺ : où est le pic monoisotopique ?</div>
<div class="code">#formule?f=C8H10N4O2&amp;a=[M%2BH]%2B&amp;R=60000</div>
<p class="note">Calcul par convolution exacte ; les combinaisons à moins de 0,3 mu l'une de l'autre sont regroupées. La recherche couvre C, H, N ≤ 8, O ≤ 15, S ≤ 2, P ≤ 1, Cl ≤ 2.</p></div>`,
  init(root) {
    R = root; const i = $('#fo_f', R), u = coalesce(draw); i.value = s.f; const met = v => { const f = lire(v), bon = !!f && ok(f) && mono(f) < 20000; i.classList.toggle('bad', !bon); i.setAttribute('aria-invalid', !bon); if (bon) { s.f = v; u(); } }; i.addEventListener('input', () => met(i.value)); $('#fo_a', R).value = s.a; $('#fo_a', R).onchange = e => { s.a = e.target.value; met(i.value); }; sr = slider(R, 'fo_R', s, 'r', () => sep(RP()), u); seg(R, 'fo_p', s, 'pic', draw); $('#fo_e', R).onclick = e => { const b = e.target.closest('[data-f]'); if (b) { i.value = b.dataset.f; met(i.value); } };
    $('#fo_x', R).value = s.m; $('#fo_x', R).addEventListener('input', e => { s.m = e.target.value; inverse(); }); slider(R, 'fo_y', s, 'tol', v => nt(v, 1), coalesce(inverse)); $('#fo_r', R).onclick = e => { const b = e.target.closest('[data-g]'); if (b) { i.value = b.dataset.g; met(i.value); } }; inverse(); $('#fo_sh', R).onclick = () => copyLink(shareURL(ID, query()), $('#fo_msg', R));
    const h = hashParts(); if (h.id === ID) load(h.q); addEventListener('hashchange', () => { const q = hashParts(); if (q.id === ID && q.q.f && queryString(q.q) !== lastQ) { load(q.q); draw(); } });
  }, draw,
};
