// Étapes 6, 7, 9, 10 et 11 : isotopes, morceaux, spectromètre complet, lettres, enquête
import { COUL, M, T, plateau, molecules, groupe, matiere } from './monde.js';
import { MOL, ENQUETE } from './molecules.js';
import { curseur, boutons, choix, note, nb, mot, motLibre, trait, courbe, point, vers } from './outils.js';
import { massif, massifIon, ADDUITS, mono, ecrire, courbeProfil, ME, nominale } from '../moteur/chimie.js';
import { EI, spectreEI } from '../moteur/ei.js';
import { MR, RES, MP } from '../moteur/peptide.js';
import { nf, col } from '../core.js';
import { gradue } from '../spectre.js';

/** spectre en bâtons sur le petit graphique : l = [{ m, i, c, t }] */
function batons(g, w, h, l, { a, b, titre, d = 0 }) {
  const L = 16, B = h - 26, H = 40, X = m => L + (m - a) / (b - a) * (w - 2 * L), Y = i => B - i * (B - H); mot(g, titre, 14, 16, COUL.encre, 'left', 15, 600); trait(g, L, B, w - L, B); mot(g, 'm/z', w - 6, h - 7, COUL.sourd, 'right', 13); gradue(a, b, Math.max(2, Math.min(8, w / 80))).forEach(m => { trait(g, X(m), B, X(m), B + 4); motLibre(g, nb(m, d), X(m), h - 7, COUL.sourd, 'center', 13, 400, [0]); });
  l.forEach(p => { if (p.i > 0) trait(g, X(p.m), B, X(p.m), Y(p.i), p.c || COUL.encre, p.w || 3); }); [...l].sort((p, q) => q.i - p.i).forEach(p => p.t && motLibre(g, p.t, X(p.m), Y(p.i) - 6, p.c || COUL.encre, 'center', 14, 600, [0, -16])); return { X, Y, B };
}

// ------------------------------------------------------------------ 6
const ISO = { ch3cl: ['CH₃Cl', 'CH3Cl', 'Cl', 1, [35, 37], 0.7576], ch2cl2: ['CH₂Cl₂', 'CH2Cl2', 'Cl', 2, [35, 37], 0.7576], chcl3: ['CHCl₃', 'CHCl3', 'Cl', 3, [35, 37], 0.7576], ch2br2: ['CH₂Br₂', 'CH2Br2', 'Br', 2, [79, 81], 0.5069] };
const S = { k: 'ch3cl', n: [], tot: 0, der: [], auto: 0, r: 0 };
export const isotopes = {
  id: 'isotopes', nom: 'Les petits voisins', gl: 0, titre: 'Pourquoi un pic n’est jamais seul',
  texte: `<p>Dans une piscine de chlore, trois atomes sur quatre pèsent <b>35</b>, le quatrième pèse <b>37</b>. Chimiquement, ils sont jumeaux. Sur une balance à molécules, non.</p>
  <p>Chaque molécule pioche ses chlores au hasard. Pèse-les une par une : au début, les barres sautent dans tous les sens. Après quelques centaines, un <b>motif</b> apparaît, toujours le même. Il dit combien de chlores contient la molécule, sans aucun calcul.</p>`,
  mission: 'Pèse 400 molécules de CH₂Cl₂, et retrouve le motif 9 : 6 : 1.',
  eq: `<div class="eq" data-tex="\\Big(\\tfrac34\\,{}^{35}\\mathrm{Cl}+\\tfrac14\\,{}^{37}\\mathrm{Cl}\\Big)^2=\\tfrac{9}{16}+\\tfrac{6}{16}+\\tfrac1{16}"></div><p>Le même motif, 1 : 1 ou 1 : 2 : 1, trahit le brome, moitié 79, moitié 81. Le carbone fait pareil plus discrètement : un atome sur cent pèse 13 au lieu de 12.</p>`,
  lien: ['isotopes', 'Massif isotopique'],
  vif: () => { const I = ISO[S.k], m = S.n.length ? S.n.map(v => nf(v / Math.max(1, S.tot) * 100, 0)).join(':') : '-'; return `${S.tot}\\ \\text{molécules pesées}\\qquad${col('km', m)}\\ \\%`.replace('undefined', I[0]); },
  monte(ok) { plateau([], {}); S.ok = ok; choix('Molécule', Object.entries(ISO).map(([k, v]) => [k, v[0]]), S.k, k => { S.k = k; this.zero(); }); S.b = boutons([{ nom: 'Peser une molécule', on: () => this.pese(1) }, { nom: 'Peser sans arrêt', fort: 1, on: () => { S.auto = S.auto ? 0 : 1; S.b[1].textContent = S.auto ? 'Arrêter' : 'Peser sans arrêt'; } }, { nom: 'Recommencer', on: () => this.zero() }]); this.zero(); },
  quitte() { S.auto = 0; },
  zero() { S.n = new Array(ISO[S.k][3] + 1).fill(0); S.tot = 0; S.der = []; },
  pese(n) { const I = ISO[S.k]; for (let k = 0; k < n; k++) { S.der = Array.from({ length: I[3] }, () => Math.random() < I[5] ? 0 : 1); S.n[S.der.reduce((a, b) => a + b, 0)]++; S.tot++; } if (S.k === 'ch2cl2' && S.tot >= 400) S.ok('Neuf, six, un : la signature de deux chlores. Un chimiste la reconnaît d’un coup d’œil.'); },
  image(dt) { if (!S.auto) return; S.r += dt * Math.min(220, 6 + S.tot * 0.6); const n = Math.floor(S.r); S.r -= n; if (n) this.pese(n); if (S.tot > 20000) { S.auto = 0; S.b[1].textContent = 'Peser sans arrêt'; } },
  plan(g, w, h) {
    const I = ISO[S.k], m0 = nominale(I[1]), p = massif(I[1]).reduce((o, [m, q]) => { const k = Math.round((m - m0) / 2); if (Math.abs(m - m0 - 2 * k) < 0.3 && k <= I[3]) o[k] += q; return o; }, new Array(I[3] + 1).fill(0)), s = p.reduce((a, b) => a + b, 0), haut = 96, b = h - 34, e = Math.min(110, (w - 60) / (I[3] + 1)), x0 = w / 2 - e * I[3] / 2;
    mot(g, `Dernière molécule pesée : ${I[0]}`, 14, 18, COUL.encre, 'left', 15, 600); (S.der.length ? S.der : new Array(I[3]).fill(null)).forEach((v, k) => { const x = w / 2 + (k - (I[3] - 1) / 2) * 62, y = 56, c = v == null ? '#4a5f80' : v ? COUL.cuivre : COUL.mousse; point(g, x, y, c, 22); mot(g, v == null ? '?' : I[4][v], x, y + 6, '#14233c', 'center', 17, 700); });
    const mx = Math.max(...S.n, 1) / Math.max(1, S.tot), sc = Math.max(mx, Math.max(...p) / s); trait(g, 20, b, w - 20, b); p.forEach((q, k) => { const x = x0 + k * e, y = b - q / s / sc * (b - haut - 24); trait(g, x - 26, y, x + 26, y, COUL.corail, 2, [5, 4]); const v = S.n[k] / Math.max(1, S.tot), yv = b - v / sc * (b - haut - 24); if (v > 0) { g.fillStyle = COUL.mag; g.beginPath(); g.roundRect(x - 18, yv, 36, b - yv, 4); g.fill(); } mot(g, m0 + 2 * k, x, h - 14, COUL.encre, 'center', 15, 600); if (S.n[k]) motLibre(g, S.n[k], x, Math.min(y, yv) - 8, COUL.encre, 'center', 14, 600, [0, -14]); }); motLibre(g, 'pointillés : le calcul', w - 14, haut + 4, COUL.corail, 'right', 13, 400, [0, 16]);
  },
};

// ------------------------------------------------------------------ 7
const COUPES = [{ n: 'CH₃ | CO–C₂H₅', A: [0, 5, 6, 7], p: [[57, 'C₂H₅–CO⁺'], [15, 'CH₃⁺']] }, { n: 'CH₃–CO | C₂H₅', A: [0, 1, 2, 5, 6, 7], p: [[43, 'CH₃–CO⁺'], [29, 'C₂H₅⁺']] }, { n: 'CO–CH₂ | CH₃', A: [0, 1, 2, 3, 5, 6, 7, 8, 9], p: [[57, 'CH₃–CO–CH₂⁺'], [15, 'CH₃⁺']] }];
const K = { c: 1, t: 0, on: 0, vus: new Set(), g: [] };
export const casser = {
  id: 'casser', nom: 'Les morceaux', gl: 0.6, titre: 'Casser la molécule pour la comprendre',
  texte: `<p>Trouve un vase cassé : à ses morceaux, tu devines sa forme. Les chimistes font la même chose. Un choc un peu fort, et l’ion se rompt. Chaque morceau chargé donne un pic, à sa propre masse.</p>
  <p>Mais une molécule ne casse pas n’importe où. Ici, dans la butanone, la liaison <b>juste à côté du C=O</b> (l’oxygène, en rouge) cède bien plus facilement : le morceau formé est particulièrement stable. C’est lui, le grand pic.</p>`,
  mission: 'Trouve la coupure qui donne le plus grand pic, puis explique 57 et 29.',
  eq: `<div class="eq" data-tex="C_4H_8O^{+\\bullet}\\ (72)\\;\\to\\;CH_3CO^+\\ (43)+{}^\\bullet C_2H_5\\ (29)"></div><p>La masse se conserve : 43 + 29 = 72. Un seul des deux morceaux garde la charge, et lui seul est vu. L’autre s’en va, invisible. Parfois c’est l’inverse, et l’on voit les deux.</p>`,
  lien: ['fragmentation', 'Règles de fragmentation'],
  vif: () => { const [a, b] = COUPES[K.c].p; return `72=${col('km', a[0])}+${col('kb', b[0])}`; },
  monte(ok) { K.ok = ok; plateau(['mol'], { az: 0.2, el: 0.35, l: 7.2, h: 4.2, libre: true }); choix('Liaison à couper', COUPES.map((c, i) => [i, c.n]), K.c, i => { K.c = i; this.pose(); }); boutons([{ nom: 'Couper ici', fort: 1, on: () => { K.on = 1; K.t = 0; } }, { nom: 'Recoller', on: () => { K.on = 0; K.t = 0; } }]); K.n = note(''); this.pose(); },
  pose() { const A = new Set(COUPES[K.c].A); K.on = 0; K.t = 0; K.g = molecules([{ mol: MOL.butanone, garde: i => A.has(i) }, { mol: MOL.butanone, garde: i => !A.has(i) }]); const c = M.ok ? cx => { let s = 0, n = 0; MOL.butanone.at.forEach((a, i) => { if (A.has(i) === cx) { s += a[1]; n++; } }); return s / n; } : () => 0; K.d = Math.sign(c(false) - c(true)) || 1; K.n.innerHTML = 'La molécule entière pèse <b>72</b>.'; },
  image(dt) { if (K.on && K.t < 1) { K.t = Math.min(1, K.t + dt / 1.2); if (K.t >= 1) { K.vus.add(K.c); const p = COUPES[K.c].p, L = spectreEI('butanone'), I = m => Math.round((L.find(x => x.m === m)?.i || 0) * 100); K.n.innerHTML = K.c === 2 ? `Possible sur le papier, mais rare : cette liaison est loin du C=O. Le pic 57 vient surtout de l’autre bout.` : `Morceaux : <b>${p[0][1]} = ${p[0][0]}</b> (${I(p[0][0])} % du plus grand pic) et <b>${p[1][1]} = ${p[1][0]}</b> (${I(p[1][0])} %).`; if (K.vus.has(0) && K.vus.has(1)) K.ok('43 et 29 d’un côté, 57 et 15 de l’autre : les deux liaisons voisines du C=O expliquent presque tout le spectre.'); } } const e = K.t * K.t * (3 - 2 * K.t) * 1.1; if (K.g.length) { K.g[0].position.x = -K.d * e; K.g[1].position.x = K.d * e; } },
  sig: () => K.c + '/' + K.vus.size + K.on + (K.t >= 1),
  plan(g, w, h) { const v = new Set([72, 73]); K.vus.forEach(c => COUPES[c].p.forEach(p => v.add(p[0]))); batons(g, w, h, spectreEI('butanone').map(p => ({ m: p.m, i: p.i, c: p.m >= 72 ? COUL.mag : v.has(p.m) ? COUL.corail : '#5d779f', t: v.has(p.m) && p.m !== 73 ? String(p.m) : p.i > 0.07 && !p.iso ? '?' : '' })), { a: 10, b: 80, titre: 'Spectre de la butanone' }); },
};

// ------------------------------------------------------------------ 9
const LB = { m: 'gaz', r: 2.7 }, LAB = { gaz: ['Trois gaz « 28 »', ['co', 'n2', 'c2h4']], cafeine: ['Caféine', ['cafeine']], dichloro: ['CH₂Cl₂', ['dichloro']], bromoethane: ['Bromoéthane', ['bromoethane']], toluene: ['Toluène', ['toluene']] };
const DITL = { gaz: 'Monoxyde de carbone, azote, éthylène : trois gaz, et tous pèsent « 28 ».', cafeine: 'Un grand pic, puis un petit à +1 : il vient des huit carbones, dont un sur cent pèse 13.', dichloro: 'Trois pics, 9 : 6 : 1. La signature de deux chlores.', bromoethane: 'Deux pics jumeaux, à deux unités d’écart : il y a un brome.', toluene: 'M à 92, et un petit voisin à 93 : 7 carbones, donc environ 7,6 %.' };
export const labo = {
  id: 'spectrometre', nom: 'Le spectromètre', gl: 0.42, titre: 'Ton spectromètre',
  texte: `<p>Tu as maintenant toutes les pièces : on charge, on trie, on compte. Reste une question : avec quelle <b>finesse</b> ? Un appareil simple dit « 28 ». Un bon appareil dit « 28,0061 ».</p>
  <p>Or aucun atome ne pèse un nombre tout rond, sauf le carbone 12. L’hydrogène pèse 1,0078, l’oxygène 15,9949. Trois gaz qui pèsent tous « 28 » ont donc, en réalité, trois masses différentes. Augmente la finesse, et regarde le pic s’ouvrir.</p>`,
  mission: 'Sépare les trois gaz de masse 28 en augmentant la résolution.',
  eq: `<div class="eq" data-tex="R=\\frac{m}{\\Delta m}"></div><p>R compare la masse à la largeur du pic. Pour séparer N₂ (28,0061) de CO (27,9949), il faut distinguer 0,0112 : donc R ≈ 28/0,0112 = 2500. Les meilleurs appareils dépassent un million. À ce niveau, la masse seule donne la formule de la molécule.</p>`,
  lien: ['resolution', 'Résolution et masse exacte'],
  vif: () => `R=${nf(10 ** LB.r, 0)}\\qquad\\Delta m=\\frac mR=${col('ko', nf((LB.m === 'gaz' ? 28 : nominale(MOL[LAB[LB.m][1][0]].brute)) / 10 ** LB.r, 4))}`,
  monte(ok) { LB.ok = ok; choix('Échantillon', Object.entries(LAB).map(([k, v]) => [k, v[0]]), LB.m, k => { LB.m = k; this.pose(); }); curseur({ id: 'rlab', nom: 'Finesse (résolution)', min: 2, max: 5.5, pas: 0.01, val: LB.r, fmt: v => Math.round(10 ** v).toLocaleString('fr-FR'), on: v => { LB.r = v; if (LB.m === 'gaz' && v > 3.55) LB.ok('Trois pics pour une même masse « 28 ». C’est ainsi qu’on lit une formule chimique sur une balance.'); } }); LB.n = note(''); this.pose(); },
  pose() { const l = LAB[LB.m][1], n = l.length; plateau(['mol'], { az: 0.25, el: 0.3, l: n > 1 ? 10 : LB.m === 'cafeine' ? 9 : 6.4, h: n > 1 ? 3.6 : LB.m === 'cafeine' ? 6.4 : 4.4, libre: true }); molecules(l.map((k, i) => ({ mol: MOL[k], x: (i - (n - 1) / 2) * 3.6 }))); LB.n.textContent = DITL[LB.m]; },
  sig: () => LB.m + LB.r,
  plan(g, w, h) {
    const l = LAB[LB.m][1], gaz = LB.m === 'gaz', P = gaz ? l.map((k, i) => [mono(MOL[k].brute) - ME, [0.8, 1, 0.65][i]]) : massifIon(MOL[l[0]].brute, ADDUITS['M+•']).filter(p => p[1] > 1e-3), a = gaz ? 27.9 : Math.min(...P.map(p => p[0])) - 1, b = gaz ? 28.1 : Math.max(...P.map(p => p[0])) + 1.2, dm = P[0][0] / 10 ** LB.r, L = 16, B = h - 26, H = 42, X = m => L + (m - a) / (b - a) * (w - 2 * L), c = courbeProfil(P, a, b, dm, 900), mx = Math.max(...c.map(p => p[1]));
    mot(g, gaz ? 'Loupe sur la masse 28' : `Spectre : ${MOL[l[0]].nom}`, 14, 16, COUL.encre, 'left', 15, 600); trait(g, L, B, w - L, B); mot(g, 'm/z', w - 6, h - 7, COUL.sourd, 'right', 13); gradue(a, b, Math.max(2, Math.min(7, w / 90))).forEach(m => motLibre(g, nb(m, gaz ? 2 : 0), X(m), h - 7, COUL.sourd, 'center', 13, 400, [0])); courbe(g, c.length - 1, k => [X(c[k][0]), B - c[k][1] / mx * (B - H)], COUL.mag, 2.2, B);
    if (LB.r > 3.45 || !gaz) P.forEach(([m, i], k) => { if (i > 0.02) motLibre(g, gaz ? `${ecrire(MOL[l[k]].brute)} ${nb(m, 4)}` : nb(m, LB.r > 3.5 ? 3 : 0), X(m), B - i / Math.max(1, mx) * (B - H) - 7, COUL.encre, 'center', 14, 600, [0, -16, 16]); }); else motLibre(g, 'un seul pic : 28', X(28), H - 6, COUL.encre);
  },
};

// ------------------------------------------------------------------ 10
const MOTS = ['MASSE', 'GRAND'], W = { k: 0, i: 0, faux: null };
const echelle = m => { let s = MP; return [s, ...[...m].map(a => s += MR[a])]; };
export const lettres = {
  id: 'lettres', nom: 'Lire des lettres', gl: 0, titre: 'Une protéine est un mot',
  texte: `<p>Une protéine est une longue chaîne de vingt sortes de perles, les <b>acides aminés</b>. Chacune a une lettre, et chacune a sa masse. L’ordre des perles fait la protéine, comme l’ordre des lettres fait le mot.</p>
  <p>Pour lire ce mot, on casse la chaîne : une molécule après la première perle, une autre après la deuxième, une autre après la troisième. On pèse tous les morceaux. L’<b>écart</b> entre deux pics voisins est la masse d’<b class="cu">une perle</b> : il suffit de chercher laquelle.</p>`,
  mission: 'Lis les deux mots cachés, lettre par lettre.',
  eq: `<div class="eq" data-tex="m_{i}-m_{i-1}=\\text{masse de la perle n° }i"></div><p>C’est exactement ainsi que l’on séquence les protéines. Les vrais spectres sont plus touffus : ils contiennent les morceaux du début <b>et</b> ceux de la fin, quelques-uns manquent, et deux perles, I et L, ont la même masse.</p>`,
  lien: ['peptides', 'Peptides : ions b et y'],
  vif: () => { const w = MOTS[Math.min(W.k, 1)], e = echelle(w), i = Math.min(W.i, w.length - 1); return `${nf(e[i + 1], 2)}-${nf(e[i], 2)}=${col('ko', nf(e[i + 1] - e[i], 2))}`; },
  monte(ok, z) { plateau([], {}); W.ok = ok; W.z = z; if (W.k > 1) { W.k = 0; W.i = 0; } this.pose(); },
  pose() {
    vers(W.z); const mt = MOTS[W.k]; if (W.i >= mt.length) { note(`Le mot est <b>${mt}</b>.`); if (W.k < 1) boutons([{ nom: 'Mot suivant', fort: 1, on: () => { W.k++; W.i = 0; this.pose(); } }]); else { W.ok('Deux mots lus. Une machine fait la même chose 40 fois par seconde.'); boutons([{ nom: 'Rejouer', on: () => { W.k = W.i = 0; this.pose(); } }]); } return; }
    const juste = mt[W.i], tous = Object.keys(MR).filter(a => a !== 'I' && a !== juste).sort((a, b) => Math.abs(MR[a] - MR[juste]) - Math.abs(MR[b] - MR[juste])), l = [juste, tous[1], tous[4], tous[8]].sort((a, b) => MR[a] - MR[b]); choix('Quelle lettre ?', l.map(a => [a, `${a} · ${nb(MR[a], 2)}`]), W.faux, a => { if (a === juste) { W.i++; W.faux = null; this.pose(); } else { W.n.innerHTML = `${RES[a][1]} pèse ${nb(MR[a], 2)} : ce n’est pas l’écart mesuré.`; } }); W.n = note(`Lettre ${W.i + 1} sur ${mt.length} : quelle perle a cette masse ?`);
  },
  sig: () => W.k + '/' + W.i,
  plan(g, w, h) {
    const mt = MOTS[Math.min(W.k, 1)], e = echelle(mt), l = e.map((m, i) => ({ m, i: i ? 0.45 + 0.4 * ((i * 0.618) % 1) : 0.3, c: i <= W.i ? COUL.mag : '#7f97bd', w: 4 })), { X, B } = batons(g, w, h, l, { a: 0, b: e.at(-1) + 40, titre: 'Masse des morceaux' }); const y = 44 + (B - 44) * 0.02; for (let i = 0; i < mt.length; i++) { const a = X(e[i]), b = X(e[i + 1]), on = i === W.i; if (i > W.i) break; trait(g, a + 3, y, b - 3, y, on ? COUL.cuivre : COUL.mousse, 2); trait(g, a, y - 4, a, y + 6, COUL.sourd); trait(g, b, y - 4, b, y + 6, COUL.sourd); mot(g, on ? '?' : mt[i], (a + b) / 2, y - 7 < 34 ? y + 20 : y - 7, on ? COUL.cuivre : COUL.mousse, 'center', 18, 700); if (on) motLibre(g, nb(e[i + 1] - e[i], 2), (a + b) / 2, y + 40, COUL.cuivre, 'center', 14, 600, [0, 16]); }
  },
};

// ------------------------------------------------------------------ 11
const Q = { k: 0, pts: 0, rep: null };
const POURQUOI = [
  'Le grand pic 31 est CH₂=OH⁺ : l’éthanol a perdu un CH₃. Le méthoxyméthane, lui, donne surtout 45 : il perd un seul hydrogène.',
  'Le pic 29 est CHO⁺, la signature d’un aldéhyde. L’acétone aurait donné un énorme pic à 43, CH₃–CO⁺.',
  'Le pic 57 est C₂H₅–CO⁺ : le côté CO porte deux carbones. L’acétate d’éthyle aurait donné 43, CH₃–CO⁺.',
  'Le pic 45 est CH₃–CH=OH⁺ : la fonction OH est au milieu, et la molécule a perdu un CH₃. Le propan-1-ol aurait donné 31, CH₂=OH⁺.',
  'Le même duel, à l’envers : 43 domine, donc CH₃–CO⁺. Et 61 est de l’acide acétique avec un proton de plus : c’est un acétate.'];
export const enquete = {
  id: 'enquete', nom: 'L’enquête', gl: 0.36, titre: 'À toi d’identifier la molécule',
  texte: `<p>Laboratoires antidopage, police scientifique, contrôle des aliments : des milliers de personnes font ce travail chaque jour. Les deux molécules ci-dessus ont <b>exactement la même masse</b>. Peser ne suffit donc pas. Mais elles ne se cassent pas aux mêmes endroits.</p>`,
  mission: 'Trouve la bonne molécule cinq fois sur cinq.',
  eq: `<p>Pose toujours les mêmes questions, dans cet ordre :</p><ol><li>Quel est le pic le plus à droite ? C’est la molécule entière.</li><li>Quel est le plus grand pic ? C’est le morceau le plus solide.</li><li>Quelle masse manque entre les deux ? 15, c’est CH₃ ; 29, C₂H₅ ; 31, OCH₃ ; 45, OC₂H₅.</li><li>Quelle liaison faut-il couper pour cela, dans chaque candidate ?</li></ol><p>Repères : 31 = CH₂OH, 43 = CH₃CO, 29 = CHO ou C₂H₅, 57 = C₂H₅CO.</p>`,
  lien: ['fragmentation', 'Règles de fragmentation'],
  monte(ok, z) { Q.ok = ok; Q.z = z; if (Q.k >= ENQUETE.length) Q.k = Q.pts = 0; this.pose(); },
  pose() {
    vers(Q.z); const e = ENQUETE[Q.k], paire = [MOL[e.juste], MOL[e.autre]]; if ((Q.k * 7 + 3) % 3) paire.reverse(); Q.rep = null; plateau(['mol'], { az: 0, el: 0.3, l: 12.5, h: 4.6 }); molecules([{ mol: paire[0], x: -3.2 }, { mol: paire[1], x: 3.2 }]);
    note(`Énigme ${Q.k + 1} sur ${ENQUETE.length}. Formule brute : <b>${ecrire(paire[0].brute)}</b>, masse ${nominale(paire[0].brute)}. Quelle molécule a donné ce spectre ?`);
    const b = boutons(paire.map((m, i) => ({ nom: `<b>${m.nom}</b><span>${i ? 'à droite' : 'à gauche'} · ${m.formule}</span>`, on: () => rep(m, i) })), 'cartes');
    const rep = (m, i) => { if (Q.rep) return; Q.rep = m; const j = m.id === e.juste; if (j) Q.pts++; b.forEach((x, n) => { x.disabled = true; x.classList.add(paire[n].id === e.juste ? 'bon' : n === i ? 'faux' : 'non'); }); note(`<b>${j ? 'Exact.' : 'Pas cette fois.'}</b> ${POURQUOI[Q.k]}`); Q.k++; if (Q.k < ENQUETE.length) boutons([{ nom: 'Énigme suivante', fort: 1, on: () => this.pose() }])[0].focus(); else { if (Q.pts === ENQUETE.length) Q.ok('Cinq sur cinq. Tu sais lire un spectre de masse.'); note(`Score : <b>${Q.pts} sur ${ENQUETE.length}</b>.`); boutons([{ nom: 'Rejouer', on: () => { Q.k = Q.pts = 0; this.pose(); } }]); } };
  },
  sig: () => Q.k + !!Q.rep,
  plan(g, w, h) { const id = ENQUETE[Math.min(ENQUETE.length - 1, Q.rep ? Q.k - 1 : Q.k)].juste, M0 = nominale(EI[id].formule); batons(g, w, h, spectreEI(id).map(p => ({ m: p.m, i: p.i, c: p.m >= M0 ? COUL.mag : COUL.ciel, t: p.i > 0.08 && !p.iso || p.m === M0 ? String(p.m) : '' })), { a: 10, b: M0 + 12, titre: 'Spectre du suspect' }); },
};
void T; void groupe; void matiere;
