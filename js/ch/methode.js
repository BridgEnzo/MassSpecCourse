import { hashParts, writeHash, queryString, shareURL, store, stored, parseQuery, num, undoStack, chipControls, blockOpsHTML, wireBlockOps, undoKeys, copyLink } from '../seqedit.js';
import { $, C, H, SL, nf, nt, col, tex, setup, etiq, titre, boule, rgba, coalesce } from '../core.js';
import { spectre } from '../spectre.js';
import { ECH, DET, simule, pics, purete, total } from '../moteur/methode.js';
import { MOLS, MH, ion } from '../moteur/msms.js';
import { ecom } from '../moteur/ions.js';
import { reussir, missionReussie } from './decouvrir.js';
// Chapitre 21 : concevoir une méthode, étage par étage.
const B = { lc: (x = 4.2, w = 0.3) => ({ t: 'lc', x, w }), q: (x = 195.1, w = 1) => ({ t: 'q', x, w }), c: (E = 22) => ({ t: 'c', E }), d: d => ({ t: 'd', d }) };
const PRE = {
  'Balayage simple': [B.d('u')], 'MS/MS de la caféine': [B.q(195.1), B.c(22), B.d('u')], 'SRM caféine 195 → 138': [B.lc(4.2), B.q(195.1), B.c(20), B.q(138.1), B.d('u')],
  'MS³ : 195 → 138 → 110': [B.q(195.1), B.c(20), B.q(138.1), B.c(28), B.d('u')], 'Tout fragmenter (DIA), orbitrap': [B.c(25), B.d('orb')],
};
const s = { e: 'melange', b: PRE['MS/MS de la caféine'].map(x => ({ ...x })), sel: -1, et: 99, play: false, t: 0 };
let R, sim, defi = 0;
const nom = b => b.t === 'lc' ? `colonne ${nt(b.x, 1)} min` : b.t === 'q' ? `filtre ${nt(b.x, 1)} ± ${nt(b.w / 2, 1)}` : b.t === 'c' ? `cellule ${b.E} eV` : { u: 'quadripôle', tof: 'TOF', orb: 'orbitrap' }[b.d];
const a = m => ion(MOLS[m].frag[0][0]);
// défis : vérifiés sur le résultat de la simulation, pas sur la recette
const DEFIS = [
  ['Obtiens la caféine seule à la sortie : plus de 95 % des ions détectés doivent en venir.', () => { const T = total(sim.fin), k = sim.fin.filter(x => x.k === 'cafeine').reduce((q, x) => q + x.i, 0); return k / T > 0.95 && k > 0.15; }, 'Deux filtres valent mieux qu’un : c’est le principe du SRM.'],
  ['Trouve la trace de cocaïne : rends son signal dominant (plus de 80 %).', () => { const T = total(sim.fin), k = sim.fin.filter(x => x.k === 'cocaine').reduce((q, x) => q + x.i, 0); return s.e === 'melange' && k / T > 0.8 && k > 0.008; }, 'La transition 304 → 182 est celle des laboratoires de toxicologie.'],
  ['Théophylline ou théobromine ? Fais apparaître m/z 124,05 (théophylline seule) avec une pureté d’au moins 90 %.', () => { const p = purete(sim.fin, sim.R, a('theophylline'), 'theophylline'); return p.pur > 0.9 && p.i > 0.02; }, 'Même masse, fragments différents : seul le MS/MS les distingue.'],
  ['MS³ : fabrique m/z 110,07 à partir de l’ion 138 isolé de la caféine ou de la théobromine.', () => { const q = s.b.findIndex((b, i) => b.t === 'q' && Math.abs(b.x - 138.07) < b.w / 2 && b.w <= 3 && s.b.slice(0, i).some(x => x.t === 'c') && s.b.slice(i).some(x => x.t === 'c')); return q >= 0 && sim.fin.some(x => x.k && Math.abs(x.m - 110.0713) < 0.01 && x.i > 0.03); }, 'Chaque étage prouve une filiation de plus.'],
  ['Sépare deux fragments de m/z 110 : 110,060 (paracétamol) et 110,071 (caféine), dans le même spectre.', () => { const p = purete(sim.fin, sim.R, 110.06, 'paracetamol'), q = purete(sim.fin, sim.R, 110.0713, 'cafeine'); return p.pur > 0.8 && p.i > 0.02 && q.i > 0.02 && sim.R > 1e4; }, 'Écart de 0,0113 : il faut R > 10 000, et ne rien filtrer avant la cellule.'],
];
const vue = () => Math.min(s.et, s.b.length);
function draw() {
  const c = C(), v = vue(), I = sim.etats[v], fin = sim.det >= 0 && v === sim.det + 1, n = s.b.length + 1;
  { const [g, w, h] = setup($('#me_d', R)), y = h * 0.52, bw = (w - 16) / n, bh = Math.min(38, h * 0.34), K = { lc: c.y, q: c.b1, c: c.x, d: c.m }; titre(g, `échantillon : ${ECH[s.e].n}`, 8, 16, w - 16, c.ink);
    const T0 = total(sim.etats[0]); for (let k = 0; k < 34; k++) { const u = (k / 34 + s.t * 0.09) % 1, e = Math.min(n - 1, Math.floor(u * n)), L = sim.etats[Math.min(e, sim.etats.length - 1)]; if (!L || sim.det >= 0 && e > sim.det + 1) continue; const T = total(L); if ((k * 0.618) % 1 > Math.max(0.12, Math.sqrt(T / T0))) continue; let z = ((k * 0.377 + 0.13) % 1) * T, q = L[0]; for (const x of L) { z -= x.i; if (z <= 0) { q = x; break; } } if (q) boule(g, 8 + u * (w - 16), y + Math.sin(u * 40 + k * 2) * bh * 0.22, 2 + q.m / 75, q.k ? (q.k === 'cafeine' ? c.m : q.k === 'cocaine' ? c.b : c.cy) : c.mut); }
    for (let k = 0; k < n; k++) { const x = 8 + k * bw + 3, on = k === v, b = s.b[k - 1], q = b ? K[b.t] : c.cy; g.fillStyle = rgba(q, on ? 0.32 : 0.1); g.strokeStyle = rgba(q, on ? 1 : 0.6); g.lineWidth = on ? 2.6 : 1.4; g.beginPath(); g.roundRect(x, y - bh / 2, bw - 6, bh, 7); g.fill(); g.stroke(); const t = b ? { lc: 'colonne', q: 'filtre', c: 'cellule', d: 'détecteur' }[b.t] : 'source'; etiq(g, t, x + bw / 2 - 3, y - bh / 2 - 7, on ? c.ink : c.mut, '600 13px system-ui'); etiq(g, b ? (b.t === 'lc' ? nt(b.x, 1) + ' min' : b.t === 'q' ? nt(b.x, 1) : b.t === 'c' ? b.E + ' eV' : { u: 'unité', tof: 'TOF', orb: 'orbitrap' }[b.d]) : 'ESI', x + bw / 2 - 3, y + bh / 2 + 17, q, '600 13px system-ui'); } }
  if (!I) return;
  const Rv = fin ? sim.R : 0, P = pics(I, Rv), mx = Math.max(...P.map(p => p.i), 1e-9), t = v === 0 ? 'ions produits par la source' : fin ? `spectre détecté (${DET[s.b[sim.det].d].n})` : `après l'étage ${v} : ${nom(s.b[v - 1])}`;
  spectre($('#me_s', R), P.map(p => { const k = Object.entries(p.qui).sort((x, y) => y[1] - x[1])[0]; return { m: p.m, i: p.i / mx, l: p.i / mx > 0.07 && k ? nt(p.m, Rv ? 3 : 1) : '', c: k && k[1] > p.bruit ? (k[0] === 'cafeine' ? c.m : k[0] === 'cocaine' ? c.b : c.cy) : c.mut, ct: c.ink }; }), { a: 40, b: 330, titre: t });
  eq(v, I, fin); R.querySelectorAll('#me_tl .blk').forEach(e => { const i = +e.dataset.i; e.classList.toggle('cur', i === v - 1); e.classList.toggle('sel', i === s.sel); }); R.querySelectorAll('#me_log li').forEach(e => e.classList.toggle('cur', +e.dataset.i === v - 1));
}
function eq(v, I, fin) {
  const b = s.b[v - 1], T = total(I), T0 = total(sim.etats[0]), pc = col(H.m, nf(T / T0 * 100, T / T0 < 0.1 ? 1 : 0) + '\\,\\%'); let e;
  if (!b) e = String.raw`M+H^+\to[M+H]^+\qquad\text{plus un bruit chimique à toutes les masses}`;
  else if (b.t === 'q') e = String.raw`${nf(b.x - b.w / 2, 1)}<\tfrac mz<${nf(b.x + b.w / 2, 1)}\qquad\text{il reste }${pc}\text{ des ions}`;
  else if (b.t === 'c') { const q = [...I].sort((x, y) => y.i - x.i)[0]; e = String.raw`E_{com}=${b.E}\times\frac{28}{28+m}\approx${nf(ecom(b.E, sim.etats[v - 1].length ? [...sim.etats[v - 1]].sort((x, y) => y.i - x.i)[0].m : 200, 28), 1)}\ \mathrm{eV}\qquad\text{pic principal : }${col(H.m, q ? nf(q.m, 2) : '-')}`; }
  else if (b.t === 'lc') e = String.raw`t_R=${nf(b.x, 1)}\ \mathrm{min}\qquad\text{il reste }${pc}\text{ des ions}`;
  else { const br = I.filter(x => !x.k).reduce((q, x) => q + x.i, 0); e = String.raw`\frac{\text{signal}}{\text{bruit chimique}}=${col(H.o, nf((T - br) / Math.max(br, 1e-6), (T - br) / Math.max(br, 1e-6) > 100 ? 0 : 1))}\qquad\text{ions détectés : }${pc}`; } void fin;
  tex($('#me_l', R), e);
}
const decrit = (b, i) => { const I = sim.etats[i + 1], A = sim.etats[i]; if (!I || !A) return '<span class="note">ignoré : après le détecteur</span>'; const T = total(I) / Math.max(total(A), 1e-9), q = [...I].filter(x => x.k).sort((x, y) => y.i - x.i)[0]; return `<b>${nom(b)}</b> : ${b.t === 'd' ? DET[b.d].n : `${nt(T * 100, 0)} % des ions passent`}${q ? ` ; principal : m/z ${nt(q.m, 2)} (${MOLS[q.k].nom})` : ' ; plus aucun ion connu'}`; };
function verdict() {
  if (sim.det < 0) return 'Ajoute un <b>détecteur</b> à la fin pour obtenir un spectre.'; const T = total(sim.fin); if (T < 1e-3) return 'Presque aucun ion n’arrive. Un filtre est-il réglé sur une masse absente à cet endroit ? Avant la cellule, on vise le précurseur ; après, le fragment.';
  const br = sim.fin.filter(x => !x.k).reduce((q, x) => q + x.i, 0) / T, M = {}; sim.fin.forEach(x => { if (x.k) M[x.k] = (M[x.k] || 0) + x.i / T; }); const l = Object.entries(M).filter(x => x[1] > 0.03).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${MOLS[k].nom} ${nt(v * 100, 0)} %`);
  return `Le détecteur reçoit : <b>${l.join(', ') || 'aucune molécule connue'}</b>, bruit chimique ${nt(br * 100, 0)} %.${br > 0.4 ? ' Un filtre de plus, avant ou après la cellule, l’éliminerait.' : ''}`;
}
// --- lien partageable : #methode?ech=melange&m=lc4.2w0.3,q195.1w1,c22,q138.1w1,u ---
const ID = 'methode', KEY = 'msv.methode', enc = b => b.t === 'lc' ? `lc${b.x}w${b.w}` : b.t === 'q' ? `q${b.x}w${b.w}` : b.t === 'c' ? `c${b.E}` : b.d;
function dec(t) { let m; if (DET[t]) return B.d(t); if ((m = /^(lc|q)([\d.]+)(?:w([\d.]+))?$/.exec(t))) { const lc = m[1] === 'lc', x = num(m[2], lc ? 0 : 40, lc ? 8 : 400), w = m[3] ? num(m[3], 0.1, lc ? 4 : 400) : lc ? 0.3 : 1; return isNaN(x) || isNaN(w) ? null : B[m[1]](x, w); } if ((m = /^c([\d.]+)$/.exec(t))) { const E = num(m[1], 0, 80); return isNaN(E) ? null : B.c(E); } return null; }
const query = () => ({ ech: s.e, m: s.b.map(enc).join(',') });
function load(q) { let bad = 0; if (q.ech != null) ECH[q.ech] ? s.e = q.ech : bad++; if (q.m != null) { s.b = []; q.m.split(',').filter(Boolean).slice(0, 10).forEach(t => { const b = dec(t.trim()); b ? s.b.push(b) : bad++; }); s.sel = -1; } $('#me_ech', R).value = s.e; return bad; }
let lastQ = ''; const persist = () => { if (!R.classList.contains('on')) return; const q = query(); lastQ = queryString(q); writeHash(ID, q); store(KEY, lastQ); }, msg = h => { $('#me_msg', R).innerHTML = h; };
const hist = undoStack(() => JSON.stringify([s.e, s.b]), v => { [s.e, s.b] = JSON.parse(v); s.sel = -1; $('#me_ech', R).value = s.e; frise(); maj(); }, () => { $('#me_un', R).disabled = !hist.canUndo; $('#me_re', R).disabled = !hist.canRedo; });
const mute = f => { hist.push(); f(); frise(); maj(); };
const ops = { pick(i) { s.sel = i; s.et = i + 1; s.play = false; btn(); editeur(); draw(); }, del: i => mute(() => { s.b.splice(i, 1); s.sel = -1; }), move: (i, j) => { if (j < 0 || j >= s.b.length || i === j) return; mute(() => { const [b] = s.b.splice(i, 1); s.b.splice(j, 0, b); s.sel = j; }); }, dup: i => mute(() => { if (s.b.length < 10) s.b.splice(i + 1, 0, { ...s.b[i] }); }) };
function frise() { $('#me_tl', R).innerHTML = s.b.map((b, i) => `<span class="blk" data-i="${i}" role="button" tabindex="0" aria-label="étage ${i + 1} : ${nom(b)} (Entrée : régler, Maj+flèches : déplacer, Suppr : supprimer)">${nom(b)}<span class="x" data-del="${i}" aria-hidden="true">✕</span></span>`).join('') || '<span class="empty">Ajoute des étages avec les boutons ci-dessus.</span>'; editeur(); }
function editeur() {
  const b = s.b[s.sel], e = $('#me_ed', R); let pris = false; if (!b) { e.innerHTML = '<p class="note">Touche un étage pour le régler, ou fais-le glisser pour le déplacer.</p>'; return; }
  const CH = { lc: [['x', 'temps', 0, 8, 0.1, v => nt(v, 1) + ' min'], ['w', 'durée recueillie', 0.1, 4, 0.1, v => nt(v, 1) + ' min']], q: [['x', 'm/z gardé', 40, 330, 0.1, v => nt(v, 1)], ['w', 'largeur', 0.4, 20, 0.2, v => nt(v, 1)]], c: [['E', 'énergie', 0, 80, 1, v => v + ' eV']], d: [] }[b.t];
  e.innerHTML = CH.map(([k, n, a0, z, p]) => SL('me_e' + k, n, a0, z, p)).join('') + (b.t === 'd' ? `<div class="seg" id="me_ed2" role="group" aria-label="détecteur">${Object.entries(DET).map(([k, v]) => `<button type="button" data-d="${k}" aria-pressed="${k === b.d}"${k === b.d ? ' class="sel"' : ''}>${v.n}</button>`).join('')}</div>` : '');
  const u = coalesce(() => { maj(false); }); CH.forEach(([k, , , , , f]) => { const i = $('#me_e' + k, e), o = $('#me_e' + k + 'o', e); i.value = b[k]; o.textContent = f(b[k]); i.addEventListener('change', () => { pris = false; }); i.addEventListener('input', () => { if (!pris) { hist.push(); pris = true; } b[k] = +i.value; o.textContent = f(b[k]); u(); }); });
  const d = $('#me_ed2', e); if (d) d.onclick = x => { const q = x.target.closest('[data-d]'); if (q) mute(() => { b.d = q.dataset.d; }); }; e.insertAdjacentHTML('beforeend', blockOpsHTML(s.sel, s.b.length, true)); wireBlockOps(e, s.sel, ops);
}
function defis() { $('#me_q', R).innerHTML = DEFIS.map(([t, , r], i) => { const f = missionReussie('m-' + i); return `<li>${f ? `<b class="y">Réussi.</b> ${t} <span class="note">${r}</span>` : t}</li>`; }).join(''); }
function maj(fin = true) { sim = simule(s.e, s.b); if (fin) s.et = 99; R.querySelectorAll('#me_tl .blk').forEach((e, i) => { e.firstChild.textContent = nom(s.b[i]); }); $('#me_log', R).innerHTML = s.b.map((b, i) => `<li data-i="${i}">${decrit(b, i)}</li>`).join(''); $('#me_v', R).innerHTML = verdict(); if (sim.fin) DEFIS.forEach(([, f], i) => { if (!missionReussie('m-' + i) && f()) { reussir('m-' + i); defi = 1; } }); if (defi) { defi = 0; defis(); msg('<b>Défi réussi.</b> Voir la liste sous la figure.'); } draw(); persist(); }
const btn = () => { $('#me_an', R).textContent = s.play ? '❚❚ Pause' : '▶ Suivre les ions'; };
export default {
  id: 'methode', nav: 'Concevoir : une méthode',
  html: `<div class="viz"><canvas id="me_d" style="height:130px" aria-label="Schéma de la méthode : source, étages, détecteur, et ions en route"></canvas><canvas id="me_s" style="height:200px" aria-label="Spectre après l'étage affiché"></canvas><div class="live" id="me_l"></div>
  <div class="ctrl"><div class="pal" id="me_pal"><button type="button" class="pa" data-add="lc">colonne</button><button type="button" class="p90" data-add="q">filtre m/z</button><button type="button" class="p180" data-add="c">cellule</button><button type="button" class="pd" data-add="d">détecteur</button></div><div class="tl" id="me_tl" data-princ></div><div id="me_ed"></div>
  <div class="btns"><button class="pri" id="me_an">▶ Suivre les ions</button><select id="me_pre" aria-label="méthodes types"><option value="">Méthodes types…</option></select><select id="me_ech" aria-label="échantillon">${Object.entries(ECH).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('')}</select></div>
  <div class="btns"><button type="button" id="me_un" disabled title="Ctrl+Z">↶ Annuler</button><button type="button" id="me_re" disabled title="Ctrl+Maj+Z">↷ Rétablir</button><button type="button" id="me_sh">Partager le lien</button></div><p class="note" id="me_msg" aria-live="polite"></p></div></div>
<div class="txt"><h2>Monter sa propre expérience</h2>
<p>Un spectromètre moderne est un jeu de construction : une colonne, des filtres, des cellules, un détecteur. Assemble-les dans l'ordre que tu veux. Le programme fait passer l'échantillon par chaque étage et montre ce qui en sort. L'équation sous la figure est celle de l'étage affiché.</p>
<p id="me_v" class="try"></p>
<h3>Ce que fait ta méthode, étage par étage</h3><ol class="log" id="me_log"></ol>
<h3>Cinq défis</h3><ol id="me_q"></ol>
<h3>Aide-mémoire des cinq molécules</h3>
<table class="t"><tr><th>molécule</th><th>temps</th><th>[M+H]⁺</th><th>fragments</th></tr>${Object.values(MOLS).map((m, i) => `<tr><td>${m.nom}</td><td>${nt(m.tr, 1)} min</td><td>${nt(MH(Object.keys(MOLS)[i]), 4)}</td><td>${m.frag.map(f => nt(ion(f[0]), 4)).join(' ; ')}</td></tr>`).join('')}</table>
<h3>Quelques architectures réelles</h3>
<table class="t"><tr><th>appareil</th><th>enchaînement</th><th>point fort</th></tr><tr><td>triple quadripôle</td><td>filtre, cellule, filtre</td><td>dosage (SRM)</td></tr><tr><td>Q-TOF</td><td>filtre, cellule, temps de vol</td><td>vitesse et masse exacte</td></tr><tr><td>quadripôle-orbitrap</td><td>filtre, cellule, orbitrap</td><td>résolution</td></tr><tr><td>trappe à ions</td><td>les mêmes étages, dans le temps</td><td>MSⁿ</td></tr></table>
<h3>Le lien partageable</h3><p>L'adresse contient toute la méthode, dans un format lisible que tu peux écrire à la main, par exemple pour préparer un TD :</p>
<div class="code">#methode?ech=melange&amp;m=lc4.2w0.3,q195.1w1,c22,q138.1w1,u</div>
<p class="note">Modèle : transmission de 80 % par filtre, collisions sur l'azote (seuils schématiques du chapitre {{ch:msms}}), 260 ions de bruit chimique. Pas de charge d'espace, de saturation ni d'effet de matrice.</p></div>`,
  init(root) {
    R = root; const pre = $('#me_pre', R); pre.innerHTML += Object.keys(PRE).map(k => `<option>${k}</option>`).join(''); pre.onchange = () => { if (!pre.value) return; hist.push(); s.b = PRE[pre.value].map(b => ({ ...b })); s.sel = -1; pre.value = ''; frise(); maj(); s.et = 0; s.t0 = 0; s.play = true; btn(); draw(); }; $('#me_ech', R).onchange = e => mute(() => { s.e = e.target.value; });
    $('#me_pal', R).onclick = e => { const t = e.target.closest('[data-add]')?.dataset.add; if (!t || s.b.length >= 10) return; const d = s.b.findIndex(b => b.t === 'd'); if (t === 'd' && d >= 0) { ops.pick(d); return; } mute(() => { const b = t === 'd' ? B.d('u') : B[t](), i = t === 'd' || d < 0 ? s.b.length : t === 'lc' ? 0 : d; s.b.splice(i, 0, b); s.sel = i; }); };
    chipControls($('#me_tl', R), ops); $('#me_un', R).onclick = () => hist.undo(); $('#me_re', R).onclick = () => hist.redo(); undoKeys(R, hist); $('#me_sh', R).onclick = () => { persist(); copyLink(shareURL(ID, query()), $('#me_msg', R)); };
    $('#me_an', R).onclick = () => { s.play = !s.play; if (s.play && vue() >= s.b.length) { s.et = 0; s.t0 = 0; } btn(); draw(); }; $('#me_ech', R).value = s.e;
    const ign = n => n ? ` ${n} élément${n > 1 ? 's' : ''} non reconnu${n > 1 ? 's' : ''}, ignoré${n > 1 ? 's' : ''}.` : '', hp = hashParts(); if (hp.id === ID && hp.q.m != null) msg('Méthode chargée depuis le lien.' + ign(load(hp.q))); else { const st = stored(KEY); if (st) msg('Ta dernière méthode a été restaurée.' + ign(load(parseQuery(st)))); }
    addEventListener('hashchange', () => { const h = hashParts(); if (h.id !== ID || h.q.m == null || queryString(h.q) === lastQ) return; hist.push(); const n = load(h.q); frise(); maj(); msg('Méthode chargée depuis le lien.' + ign(n)); }); frise(); defis(); sim = simule(s.e, s.b); $('#me_log', R).innerHTML = s.b.map((b, i) => `<li data-i="${i}">${decrit(b, i)}</li>`).join(''); $('#me_v', R).innerHTML = verdict();
  },
  draw() { draw(); persist(); },
  tick(dt) { s.t += dt; if (s.play) { s.t0 = (s.t0 || 0) + dt; if (s.t0 > 1.3) { s.t0 = 0; s.et = vue() + 1; if (s.et >= s.b.length) { s.play = false; btn(); } } } draw(); },
};
