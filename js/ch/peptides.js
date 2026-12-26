import { $, C, H, SL, SEG, seg, nf, nt, col, tex, slider, setup, etiq, titre, text, rgba, coalesce } from '../core.js';
import { spectre } from '../spectre.js';
import { RES, MR, propre, masse, fragments, spectreMSMS, MP } from '../moteur/peptide.js';
// Chapitre 18 : fragmentation des peptides, lecture de séquence.
const s = { seq: 'VLSPADK', i: 3, et: 'cid', z: 1, mod: 0 }, PHOS = 79.96633, EX = ['VLSPADK', 'SAMPLER', 'YGGFLK', 'LVNELTEFAK', 'GAILQWK'];
let R, si;
const pos = () => s.mod ? [...s.seq].findIndex(a => 'STY'.includes(a)) : -1, mod = () => pos() >= 0 ? { [pos()]: PHOS } : {};
const TY = () => s.et === 'cid' ? ['b', 'y'] : ['c', 'z'];
const IND = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
function draw() {
  const c = C(), S = s.seq, n = S.length, F = fragments(S, TY(), 1, mod()), M = masse(S) + (pos() >= 0 ? PHOS : 0), [tn, tc] = TY(), fN = F.find(f => f.t === tn && f.i === s.i), fC = F.find(f => f.t === tc && f.i === s.i);
  { const [g, w, h] = setup($('#pe_e', R)), d = Math.min(58, (w - 40) / n), x0 = w / 2 - d * (n - 1) / 2, y = h * 0.52, r = Math.min(19, d * 0.42); titre(g, 'touche une liaison pour la couper', 8, 16, w - 16, c.ink);
    for (let k = 1; k < n; k++) { const x = x0 + (k - 0.5) * d, on = k === s.i; g.strokeStyle = on ? c.b1 : 'rgba(178,200,225,.4)'; g.lineWidth = on ? 3 : 1.4; g.setLineDash(on ? [] : [3, 4]); g.beginPath(); g.moveTo(x, y - h * 0.2); g.lineTo(x, y + h * 0.2); g.stroke(); g.setLineDash([]); if (on) { g.beginPath(); g.moveTo(x, y - h * 0.2); g.lineTo(x - 12, y - h * 0.2); g.moveTo(x, y + h * 0.2); g.lineTo(x + 12, y + h * 0.2); g.stroke(); } }
    [...S].forEach((a, k) => { const x = x0 + k * d, q = k < s.i ? c.a : c.b; g.fillStyle = rgba(q, 0.24); g.strokeStyle = q; g.lineWidth = 1.8; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); text(g, a, x, y + 6, c.ink, '700 17px system-ui', 'center'); if (k === pos()) etiq(g, 'P', x + r, y - r + 2, c.b1, '700 15px system-ui'); });
    etiq(g, fN ? `${tn}${IND(s.i)} = ${nt(fN.m, 3)}` : `${tn}${IND(s.i)} : absent devant P`, 10, y - h * 0.2 - 10, c.a, '600 14px system-ui', 'left', [[0, 0], [0, 8]]); etiq(g, fC ? `${tc}${IND(n - s.i)} = ${nt(fC.m, 3)}` : `${tc}${IND(n - s.i)} : absent`, w - 10, y + h * 0.2 + 20, c.b, '600 14px system-ui', 'right'); $('#pe_e', R)._z = { x0, d, n }; }
  const L = spectreMSMS(S, { zmax: s.z, etd: s.et !== 'cid', mod: mod() }), mx = Math.max(...L.map(f => f.I)), b = Math.max(...L.map(f => f.m), (M + MP)) + 40;
  spectre($('#pe_s', R), L.map(f => { const on = f.i === s.i; return { m: f.m, i: f.I / mx, l: `${f.t}${IND(f.n)}${f.z > 1 ? '²⁺' : ''}`, c: 'bc'.includes(f.t) ? c.a : c.b, w: on ? 4 : 2, a: on ? 1 : 0.6, pr: on ? 3 : f.I }; }), { a: 60, b, titre: `MS/MS de ${S} : bleu, côté N ; rouge, côté C` });
  const prev = F.find(f => f.t === tn && f.i === s.i - 1), a = S[s.i - 1];
  tex($('#pe_l', R), s.et === 'cid' ? String.raw`${col(H.a, `b_{${s.i}}`)}+${col(H.b, `y_{${n - s.i}}`)}=M+2m_p=${nf(M + 2 * MP, 3)}\qquad ${prev ? String.raw`b_{${s.i}}-b_{${s.i - 1}}=${nf(fN.m - prev.m, 3)}` : String.raw`b_1-m_p=${nf(fN.m - MP, 3)}`}=${col(H.o, '\\text{' + RES[a][0] + (pos() === s.i - 1 ? ' + P' : '') + '}')}` : String.raw`c_{i}=b_{i}+17{,}027\qquad z^\bullet_{j}=y_{j}-16{,}019\qquad M+2m_p=${nf(M + 2 * MP, 3)}`);
  $('#pe_i', R).innerHTML = `<b>${S}</b> : masse ${nt(M, 4)} ; [M+H]⁺ ${nt(M + MP, 4)} ; [M+2H]²⁺ ${nt(M / 2 + MP, 4)}.`;
}
export default {
  id: 'peptides', nav: 'Peptides : ions b et y',
  html: `<div class="viz"><canvas id="pe_e" style="height:150px" aria-label="Séquence du peptide et liaison coupée"></canvas><canvas id="pe_s" style="height:200px" aria-label="Spectre de fragmentation du peptide"></canvas><div class="live" id="pe_l"></div>
  <div class="ctrl">${SL('pe_i0', 'liaison coupée', 1, 6)}<div class="champ"><label for="pe_q">séquence</label><input id="pe_q" type="text" maxlength="16" autocomplete="off" autocapitalize="characters" spellcheck="false"></div><div class="btns" id="pe_x">${EX.map(e => `<button type="button" data-s="${e}">${e}</button>`).join('')}</div>${SEG('pe_t', 'fragmentation', [['cid', 'CID : b et y'], ['etd', 'ETD : c et z']])}${SEG('pe_z', 'charge des fragments', [[1, '1+'], [2, '1+ et 2+']])}<div class="btns"><button type="button" id="pe_p" aria-pressed="false">phosphoryler S, T ou Y</button></div></div></div>
<div class="txt"><h2>Lire une protéine lettre par lettre</h2>
<p>Un peptide est une chaîne d'acides aminés. Sous collision douce, il casse presque uniquement aux <b>liaisons peptidiques</b>, une seule fois par molécule, mais pas toujours au même endroit. On obtient donc un jeu de morceaux de longueurs croissantes : l'écart entre deux morceaux successifs est la masse d'<b>un acide aminé</b>.</p>
<p class="res" id="pe_i"></p>
<h3>1. Les ions b et y</h3>
<p>La coupure de la liaison CO–NH donne deux morceaux. Celui qui garde le proton est vu :</p>
<ul><li>série <span style="color:var(--ca);font-weight:600">b</span> : il contient le début (extrémité N) ;</li><li>série <span style="color:var(--cb);font-weight:600">y</span> : il contient la fin (extrémité C).</li></ul>
<div class="eq" data-tex="b_i=\\sum_{k=1}^{i}m_k+m_p,\\qquad y_j=\\sum_{k=n-j+1}^{n}m_k+m_{H_2O}+m_p,\\qquad b_i+y_{n-i}=M+2m_p"></div>
<p>La dernière relation est précieuse : deux pics dont la somme vaut M + 2,015 sont <b>complémentaires</b>, donc l'un est un b et l'autre un y.</p>
<h3>2. Pourquoi là ? Le proton mobile</h3>
<p>Le proton est d'abord sur le site le plus basique : l'extrémité N, une lysine, une arginine. Chauffé par les collisions, il devient <b>mobile</b> et se promène sur la chaîne. Quand il atteint l'azote d'une liaison peptidique, il l'affaiblit ; l'oxygène du résidu voisin attaque, un petit cycle (oxazolone) se forme, et la chaîne cède.</p>
<ul><li>coupure renforcée <b>avant une proline</b>, dont l'azote est plus basique ;</li><li>coupure renforcée <b>après un aspartate</b> quand une arginine retient le proton ;</li><li>b₁ presque jamais visible : le cycle ne peut pas se former.</li></ul>
<h3>3. Les masses des résidus</h3>
<table class="t"><tr><th>résidu</th><th>masse</th><th>résidu</th><th>masse</th></tr>${(() => { const k = Object.keys(MR), h = k.length / 2; return Array.from({ length: h }, (_, i) => `<tr>${[k[i], k[i + h]].map(a => `<td><b>${a}</b> ${RES[a][0]}</td><td>${nt(MR[a], 4)}</td>`).join('')}</tr>`).join(''); })()}</table>
<p>Deux pièges : <b>I et L</b> ont exactement la même masse ; <b>K et Q</b> ne diffèrent que de 0,036 u. Attention aussi aux paires : G + G = N, G + A = Q.</p>
<h3>4. Les séries c et z : l'électron</h3>
<p>Transférer un électron à un peptide multichargé (ETD, ECD) coupe une autre liaison, N–C<sub>α</sub>, si vite que la chaîne latérale n'a pas le temps de réagir. On obtient des ions <b>c</b> et <b>z•</b>, et surtout on <b>garde les modifications fragiles</b>. Seule exception : jamais devant une proline, dont le cycle retient les deux morceaux.</p>
<h3>5. Localiser une modification</h3>
<p>Une phosphorylation ajoute <b>79,966</b> u. Tous les fragments qui contiennent le site sont décalés, les autres non. Le premier fragment décalé de la série désigne le résidu modifié. En CID, le phosphate part souvent avant la chaîne (perte de 98, H₃PO₄) : c'est là que l'ETD est utile.</p>
<table class="t"><tr><th>modification</th><th>Δm</th></tr><tr><td>oxydation (M)</td><td>+15,995</td></tr><tr><td>carbamidométhylation (C)</td><td>+57,021</td></tr><tr><td>acétylation (K, extrémité N)</td><td>+42,011</td></tr><tr><td>triméthylation (K)</td><td>+42,047</td></tr><tr><td>phosphorylation (S, T, Y)</td><td>+79,966</td></tr><tr><td>ubiquitine après trypsine (K)</td><td>+114,043</td></tr></table>
<div class="try"><b>Essaie :</b> parcours les liaisons avec le curseur et lis, sous le dessin, l'acide aminé ajouté à chaque pas. Puis phosphoryle VLSPADK : à partir de b₃, tous les b se décalent de 80 ; quels y bougent ?</div>
<p class="note">Masses exactes. Intensités schématiques : y plus grands que b, renfort devant P, fragments du milieu favorisés.</p></div>`,
  init(root) {
    R = root; const q = $('#pe_q', R), maj = v => { const S = propre(v).slice(0, 16); q.classList.toggle('bad', S.length < 3); if (S.length < 3) return; s.seq = S; $('#pe_i0', R).max = S.length - 1; si.set(Math.min(s.i, S.length - 1)); draw(); };
    si = slider(R, 'pe_i0', s, 'i', v => `${v} | ${s.seq.length - v}`, coalesce(draw)); q.value = s.seq; q.addEventListener('input', () => maj(q.value)); $('#pe_x', R).addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { q.value = b.dataset.s; maj(q.value); } }); seg(R, 'pe_t', s, 'et', draw); seg(R, 'pe_z', s, 'z', draw); $('#pe_p', R).onclick = e => { s.mod = s.mod ? 0 : 1; e.target.classList.toggle('sel', !!s.mod); e.target.setAttribute('aria-pressed', !!s.mod); draw(); };
    const cv = $('#pe_e', R); cv.style.cursor = 'pointer'; cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(), z = cv._z; si.set(Math.max(1, Math.min(z.n - 1, Math.round((e.clientX - r.left - z.x0) / z.d + 0.5)))); draw(); });
  }, draw,
};
