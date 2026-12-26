// Étapes 1 à 5 et 8 : pousser, charger, faire courir, dévier, filtrer, disperser
import { T, COUL, M, plateau, groupe, matiere, ligne, fleche, molecules } from './monde.js';
import { curseur, boutons, choix, note, nb, mot, motLibre, trait, courbe, point, vers } from './outils.js';
import { MOL } from './molecules.js';
import { sectionEI, poisson, mathieu, stable, trajet, APEX } from '../moteur/ions.js';
import { nf, col } from '../core.js';
const TAU = 2 * Math.PI;
const bille = (c, r, o) => new T.Mesh(new T.SphereGeometry(r, 28, 20), matiere(c, o));
const boite = (w, h, d, c, o) => new T.Mesh(new T.BoxGeometry(w, h, d), matiere(c, o));
const METAL = { metalness: 0.95, roughness: 0.32 }, VERRE = { transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: T.DoubleSide };
const pos = (o, x, y, z) => { o.position.set(x, y, z); return o; };

// ------------------------------------------------------------------ 1
const MYS = [3, 5, 9], ecart = m => 4.4 / m;
const A = { m: 6, k: 0, t: 1, tm: 1, essais: [], trouve: [], pt: [], ptm: [] };
export const balance = {
  id: 'balance', nom: 'Peser sans balance', gl: 0.68, titre: 'Peser en poussant',
  texte: `<p>Comment peser une molécule ? Elle est un milliard de milliards de fois trop légère pour une balance. Mais il y a une autre façon de connaître une masse : <b>pousser</b> l’objet, et regarder comment il bouge.</p>
  <p>Ici, chaque boule est lancée à la même vitesse à travers le même vent de côté. Une boule légère est emportée ; une boule lourde file presque droit. La boule <b class="cu">cuivre</b> a une masse inconnue. Trouve la masse de la <b class="mm">boule violette</b> qui atterrit au même endroit : c’est la même.</p>`,
  mission: 'Trouve la masse des trois boules mystère, l’une après l’autre.',
  eq: `<div class="eq" data-tex="a=\\frac Fm\\qquad\\Rightarrow\\qquad\\text{écart}=\\tfrac12\\,a\\,t^2\\propto\\frac1m"></div><p>C’est la loi de Newton : à force égale, l’accélération est inversement proportionnelle à la masse. Un spectromètre de masse ne fait rien d’autre. Mais il pousse avec des champs électriques et magnétiques, et ceux-ci n’agissent que sur une <b>charge</b>. Première étape : charger la molécule.</p>`,
  lien: ['masse', 'Masse, isotopes, défaut de masse'],
  vif: () => `\\text{écart}\\propto\\frac{F}{m}\\qquad m=${nf(A.m, 1)}\\;\\Rightarrow\\;${col('km', nf(ecart(A.m), 2) + '\\ \\text{m}')}`,
  monte(ok) {
    A.ok = ok; groupe('vent', g => {
      g.add(pos(boite(6.4, 0.08, 4.2, '#26426f', { roughness: 0.8 }), 0, -0.32, 0.6)); const tube = new T.Mesh(new T.CylinderGeometry(0.34, 0.34, 0.9, 32, 1, true), matiere('#c9d2d0', { ...METAL, side: T.DoubleSide })); tube.rotation.z = Math.PI / 2; g.add(pos(tube, -3.1, 0, -0.9));
      for (let k = 0; k < 5; k++) { const a = fleche(COUL.ciel, 0.03); a.vers([0, 0, 1], 0.55); g.add(pos(a, -2 + k * 1.05, 0.05, -1.7)); } g.add(pos(boite(0.1, 0.6, 4.2, '#c9d2d0', METAL), 3.1, 0, 0.6)); for (let k = 0; k <= 8; k++) g.add(pos(boite(0.14, 0.02, 0.03, COUL.encre), 3.04, 0.31, -0.9 + k * 0.4));
      A.b = bille(COUL.mag, 1); A.c = bille(COUL.cuivre, 1); A.l = ligne(COUL.mag, 200); A.lm = ligne(COUL.cuivre, 200); g.add(A.b, A.c, A.l, A.lm);
    });
    plateau(['vent'], { az: 0.35, el: 0.85, l: 6.8, h: 4.6, y: -0.2 });
    curseur({ id: 'mbille', nom: 'Masse de ta boule', min: 2, max: 12, pas: 0.5, val: A.m, fmt: v => nb(v) + ' kg', on: v => { A.m = v; } });
    boutons([{ nom: 'Lancer ma boule', fort: 1, on: () => { A.t = 0; A.pt = []; } }, { nom: 'Revoir la boule mystère', on: () => { A.tm = 0; A.ptm = []; } }]); A.n = note(''); this.dit(); A.tm = 0; A.ptm = []; A.t = 1; A.pt = [];
  },
  dit() { A.n.innerHTML = A.trouve.length >= 3 ? 'Les trois masses : <b>3, 5 et 9 kg</b>.' : `Boule mystère n° ${A.k + 1}. ${A.trouve.length ? `Déjà trouvées : ${A.trouve.join(', ')} kg.` : 'Regarde où elle touche le mur.'}`; },
  image(dt) {
    const p = (t, m) => [-2.9 + 5.9 * t, 0, -0.9 + ecart(m) * t * t]; if (A.tm < 1) { A.tm = Math.min(1, A.tm + dt / 1.5); A.ptm.push(p(A.tm, MYS[A.k])); }
    if (A.t < 1) { A.t = Math.min(1, A.t + dt / 1.5); A.pt.push(p(A.t, A.m)); if (A.t >= 1) { A.essais.push([A.m, A.k]); if (Math.abs(A.m - MYS[A.k]) < 0.01 && A.trouve.length < 3) { A.trouve.push(MYS[A.k]); if (A.trouve.length === 3) A.ok('Trois masses mesurées sans aucune balance. C’est exactement le principe de l’appareil.'); else { A.k++; A.tm = 0; A.ptm = []; A.pt = []; A.essais = []; } this.dit(); } } }
    if (M.ok && A.b) { const r = m => 0.13 + 0.022 * m; A.b.scale.setScalar(r(A.m)); A.b.position.set(...p(A.t < 1 ? A.t : A.pt.length ? 1 : 0, A.m)); A.c.scale.setScalar(0.24); A.c.position.set(...p(A.tm, MYS[A.k])); A.l.pose(A.pt); A.lm.pose(A.ptm); }
  },
  plan(g, w, h) {
    const L = 20, y = h * 0.56, X = e => L + e / 2.3 * (w - 2 * L); mot(g, 'Le mur, vu de face', 14, 16, COUL.encre, 'left', 15, 600); trait(g, L, y, w - L, y); for (let k = 0; k <= 4; k++) { trait(g, X(k * 0.5), y, X(k * 0.5), y + 6); mot(g, nb(k * 0.5) + ' m', X(k * 0.5), y + 22, COUL.sourd, 'center', 13); }
    if (A.tm >= 1) { const x = X(ecart(MYS[A.k])); trait(g, x, y - h * 0.26, x, y, COUL.cuivre, 2.5); motLibre(g, 'mystère', x, y - h * 0.26 - 6, COUL.cuivre); } A.essais.filter(e => e[1] === A.k).forEach(([m], i, l) => { const x = X(ecart(m)); point(g, x, y, COUL.mag, i === l.length - 1 ? 7 : 4); motLibre(g, nb(m) + ' kg', x, y - 13, COUL.mag, 'center', 13, 600, [0, 48, -16]); });
  },
};

// ------------------------------------------------------------------ 2
const IE = 10.5, I = { E: 5, pts: [], t: 9, n: 0, ion: 0 };
export const ioniser = {
  id: 'ioniser', nom: 'Donner une charge', gl: 0.66, titre: 'Transformer une molécule en ion',
  texte: `<p>Voici une molécule d’éthanol, dans le vide, entre deux plaques électriques. Rien ne la pousse : elle est <b>neutre</b>. Il faut lui donner une charge.</p>
  <p>La méthode la plus ancienne : la bombarder d’<b class="ci">électrons</b>. Si l’un d’eux passe assez vite et assez près, il en arrache un autre à la molécule. Il lui manque alors une charge négative : elle devient positive. C’est un <b class="mm">ion</b>, et les plaques l’emportent aussitôt.</p>`,
  mission: 'Trouve l’énergie minimale : obtiens un ion avec 12 eV ou moins.',
  eq: `<div class="eq" data-tex="M+e^-\\to M^{+\\bullet}+2\\,e^-"></div><p>Un <b>électronvolt</b> (eV) est l’énergie d’un électron accéléré par 1 volt. Il faut 10,5 eV pour ioniser l’éthanol. En pratique, on règle toujours l’appareil sur 70 eV : beaucoup plus d’ions, mais aussi beaucoup de molécules cassées.</p>`,
  lien: ['ei', 'Ionisation électronique'],
  vif: () => `E=${nf(I.E, 1)}\\ \\text{eV}\\qquad E_i=${I.vu ? '10{,}5\\ \\text{eV}' : '\\text{?}'}\\qquad${col('km', I.n + '\\text{ ions sur 100 tirs}')}`,
  monte(ok) {
    I.ok = ok; groupe('plaques', g => { for (const [x, c] of [[-2.6, COUL.corail], [2.6, COUL.ciel]]) { const r = new T.Mesh(new T.RingGeometry(0.7, 1.6, 48), matiere(c, { ...METAL, side: T.DoubleSide })); r.rotation.y = Math.PI / 2; g.add(pos(r, x, 0, 0)); } I.el = Array.from({ length: 14 }, () => { const b = bille(COUL.ciel, 0.07, { emissive: '#2a90b0' }); g.add(b); return b; }); I.arr = bille(COUL.ciel, 0.1, { emissive: '#2a90b0' }); g.add(I.arr); I.halo = new T.Mesh(new T.SphereGeometry(1, 32, 24), matiere(COUL.mag, { transparent: true, opacity: 0.22, depthWrite: false, emissive: '#6a45e8' })); g.add(I.halo); });
    plateau(['plaques', 'mol'], { az: 0.5, el: 0.25, l: 6.2, h: 4.4 }); I.g = molecules([{ mol: MOL.ethanol, e: 0.55 }])[0];
    curseur({ id: 'eev', nom: 'Énergie des électrons', min: 2, max: 100, pas: 0.5, val: I.E, fmt: v => nb(v) + ' eV', on: v => { I.E = v; } });
    boutons([{ nom: 'Tirer 100 électrons', fort: 1, on: () => this.tire() }, { nom: 'Effacer les essais', on: () => { I.pts = []; } }]); I.nt = note('Commence doucement, puis augmente.'); I.t = 9; I.ion = 0; I.n = 0;
  },
  tire() { const e = sectionEI(I.E, IE); I.n = e > 0 ? Math.max(1, Math.min(100, poisson(e * 60))) : 0; I.ion = I.n > 0; I.t = 0; I.pts.push([I.E, I.n]); I.nt.innerHTML = I.n ? `<b>${I.n} ion${I.n > 1 ? 's' : ''}</b> à ${nb(I.E)} eV.` : `Aucun ion à ${nb(I.E)} eV : l’électron rebondit sans rien arracher.`; if (I.n && I.E <= 12) { I.vu = 1; I.ok('En dessous de 10,5 eV, rien, même avec un milliard d’électrons. C’est l’énergie d’ionisation de l’éthanol.'); } },
  image(dt) {
    I.t += dt; if (!M.ok || !I.el) return; const u = I.t / 0.9; I.el.forEach((b, k) => { const v = u * 1.3 - k * 0.05; b.visible = v > 0 && v < 1.4; b.position.set(((k * 0.618) % 1 - 0.5) * 1.6, -2.4 + v * 4.6, ((k * 0.377) % 1 - 0.5) * 1.2); });
    const p = Math.max(0, I.t - 0.7), on = I.ion && p > 0; I.g.position.x = on ? Math.min(9, 0.9 * p * p) : 0; I.g.rotation.y += dt * 0.5; I.arr.visible = on && p < 1.6; I.arr.position.set(-p * 1.2, p * 1.9, 0.3); I.halo.visible = on; I.halo.position.set(I.g.position.x, 0, 0); I.halo.scale.setScalar(1.35); if (I.t > 3.8) { I.g.position.x = 0; I.halo.visible = I.arr.visible = false; I.ion = 0; }
  },
  plan(g, w, h) {
    const L = 40, b = h - 26, t = 26, X = e => L + e / 100 * (w - L - 16), Y = n => b - n / 80 * (b - t); mot(g, 'Ions obtenus pour 100 électrons', 14, 16, COUL.encre, 'left', 15, 600); trait(g, L, b, w - 16, b); trait(g, L, t, L, b); for (const e of [0, 25, 50, 75]) mot(g, e, X(e), h - 7, COUL.sourd, 'center', 13); mot(g, 'eV', w - 14, h - 7, COUL.sourd, 'right', 13); mot(g, '60', L - 6, Y(60) + 5, COUL.sourd, 'right', 13);
    if (I.vu) courbe(g, 200, k => { const e = 2 + k * 0.49; return [X(e), Y(60 * sectionEI(e, IE))]; }, COUL.sourd, 1.5); trait(g, X(I.E), t, X(I.E), b, COUL.ciel, 1.6, [4, 4]); I.pts.forEach(([e, n]) => point(g, X(e), Y(n), n ? COUL.mag : COUL.corail));
  },
};

// ------------------------------------------------------------------ 3
const RC = { V: 10, t: 9, play: 0, rep: null, sig: [] }, IO = [[100, COUL.ciel, 'm/z 100'], [225, COUL.mousse, 'm/z 225'], [400, COUL.cuivre, 'inconnu']];
const duree = m => 7 * Math.sqrt(m / 400) * Math.sqrt(10 / RC.V);
export const course = {
  id: 'course', nom: 'La course', gl: 0.62, titre: 'Les légers arrivent les premiers',
  texte: `<p>Donne la même énergie à une balle de ping-pong et à une boule de pétanque : la petite part comme une fusée, la grosse roule lentement. Avec des ions, c’est pareil.</p>
  <p>Une grille à haute tension leur donne à tous le même coup de pied. Ensuite, plus rien ne les pousse : ils filent dans un tube vide jusqu’au détecteur. On mesure leur <b>temps de vol</b>. Un ion <b>quatre fois plus lourd</b> met <b>deux fois plus de temps</b>.</p>`,
  mission: 'Lance la course, compare les temps, et trouve la masse de l’ion inconnu.',
  eq: `<div class="eq" data-tex="t=L\\sqrt{\\frac{m}{2\\,z\\,e\\,V}}\\qquad\\Rightarrow\\qquad\\frac{m_2}{m_1}=\\Big(\\frac{t_2}{t_1}\\Big)^2"></div><p>Pas besoin de connaître la tension ni la longueur du tube : il suffit d’une masse connue pour étalonner. En vrai, la course dure quelques dizaines de <b>millionièmes de seconde</b>, et on la recommence 10 000 fois par seconde.</p>`,
  lien: ['tof', 'Temps de vol'],
  vif: () => `t\\propto\\sqrt{m}\\qquad ${RC.sig.length > 2 ? `\\frac{t_?}{t_{100}}=${nf(duree(400) / duree(100), 2)}\\;\\Rightarrow\\;m_?=100\\times${col('ko', '2^2')}` : '\\frac{t_?}{t_{100}}=\\text{?}'}`,
  monte(ok) {
    RC.ok = ok; groupe('course', g => { const v = new T.Mesh(new T.CylinderGeometry(1.05, 1.05, 6.4, 48, 1, true), matiere('#dff0f6', VERRE)); v.rotation.z = Math.PI / 2; g.add(pos(v, 0.3, 0, 0)); for (const x of [-3.15, -2.75]) { const r = new T.Mesh(new T.TorusGeometry(1, 0.05, 12, 48), matiere('#d98a55', METAL)); r.rotation.y = Math.PI / 2; g.add(pos(r, x, 0, 0)); for (let k = -4; k <= 4; k++) g.add(pos(boite(0.015, 2 * Math.sqrt(1 - (k / 4.6) ** 2), 0.015, '#d98a55', METAL), x, 0, k * 0.21)); } const d = new T.Mesh(new T.CylinderGeometry(1, 1, 0.12, 48), matiere('#c9d2d0', METAL)); d.rotation.z = Math.PI / 2; g.add(pos(d, 3.5, 0, 0)); RC.b = IO.map(([m, c], i) => { const b = bille(c, 0.1 + Math.cbrt(m) * 0.021, { emissive: c, emissiveIntensity: 0.25 }); g.add(pos(b, -2.95, 0.5 - i * 0.5, 0)); return b; }); });
    plateau(['course'], { az: 0.4, el: 0.22, l: 7.8, h: 3 }); curseur({ id: 'vtof', nom: 'Tension du départ', min: 2, max: 30, pas: 1, val: RC.V, fmt: v => v + ' kV', on: v => { RC.V = v; RC.t = 9; RC.sig = []; RC.play = 0; } });
    boutons([{ nom: 'Donner le départ', fort: 1, on: () => { RC.t = 0; RC.play = 1; RC.sig = []; } }]); choix('Masse de l’inconnu', [[200, 'm/z 200'], [300, 'm/z 300'], [400, 'm/z 400'], [600, 'm/z 600']], RC.rep, v => { RC.rep = v; RC.n.innerHTML = v === 400 ? '<b>Exact.</b> Deux fois plus de temps, donc 2² = 4 fois plus lourd.' : 'Pas tout à fait. Compare son temps à celui de m/z 100, puis élève au carré.'; if (v === 400) RC.ok('Quatre fois plus lourd que l’ion 100. Tu viens de peser un ion avec un chronomètre.'); }); RC.n = note('Lance la course, puis choisis la masse de l’inconnu.'); RC.t = 9; RC.play = 0;
  },
  image(dt) { if (RC.play) RC.t += dt; IO.forEach(([m], i) => { const u = RC.play || RC.sig.length ? Math.min(1, RC.t / duree(m)) : 0; if (RC.b && M.ok) RC.b[i].position.x = -2.95 + u * 6.35; if (RC.play && u >= 1 && !RC.sig.includes(i)) RC.sig.push(i); }); if (RC.sig.length === 3 && RC.t > duree(400) + 0.6) RC.play = 0; },
  plan(g, w, h) {
    const mx = duree(400) * 1.12, L = 16, b = h - 26, t = 30, X = q => L + q / mx * (w - 2 * L), k = Math.sqrt(400) / duree(400); mot(g, 'Signal du détecteur', 14, 16, COUL.encre, 'left', 15, 600); trait(g, L, b, w - L, b); const us = q => q * 32.2 / 14 * 1; void k; for (let i = 0; i < 5; i++) mot(g, nb(us(mx * i / 5)), X(mx * i / 5), h - 7, COUL.sourd, 'center', 13); mot(g, 'µs', w - 12, h - 7, COUL.sourd, 'right', 13);
    RC.sig.forEach(i => { const x = X(duree(IO[i][0])); courbe(g, 40, j => [x + (j - 20) * 0.5, b - (b - t - 24) * Math.exp(-(((j - 20) / 5) ** 2))], IO[i][1], 2.2, b); motLibre(g, IO[i][2], x, t + 14, IO[i][1], 'center', 14, 600, [0, 17]); motLibre(g, nb(us(duree(IO[i][0])), 1) + ' µs', x + 12, b - 12, COUL.encre, 'left', 13, 400); }); if (RC.play) trait(g, X(Math.min(mx, RC.t)), t, X(Math.min(mx, RC.t)), b, COUL.encre, 1.2, [3, 4]);
  },
};

// ------------------------------------------------------------------ 4
const NE = [[20, 0.905, COUL.mag], [21, 0.003, COUL.sourd], [22, 0.092, COUL.corail]], Q = { B: 0.8, vu: new Uint8Array(301), auto: 0 };
const mzB = B => 20 * B * B, resp = B => NE.reduce((a, [m, i]) => a + i * Math.exp(-(((mzB(B) - m) / 0.28) ** 2) * 2.77), 0);
function arc(m, B) { const r = 2 * Math.sqrt(m / 20) / B, p = []; let x = -3, z = -1, a = 0; for (let k = 0; k < 260; k++) { p.push([x, 0, z]); const d = Math.hypot(x + 0.6, z - 1), dedans = x > -0.6 && z < 1 && d < 2.75 && d > 1.2; if (dedans) a += 0.03 / r; x += Math.cos(a) * 0.03; z += Math.sin(a) * 0.03; if (z > 2.05 || x > 3) break; } return p; }
export const virage = {
  id: 'virage', nom: 'Le virage', gl: 0.66, titre: 'Un aimant qui trie les atomes',
  texte: `<p>En 1912, J. J. Thomson fait passer des ions de néon près d’un aimant. Il attend une seule tache sur sa plaque photo ; il en voit <b>deux</b>. Il vient de découvrir que des atomes d’un même élément peuvent avoir des masses différentes : les <b>isotopes</b>.</p>
  <p>Un aimant fait tourner les charges en mouvement. Le <b class="mm">léger</b> prend un virage serré, le <b class="co">lourd</b> un virage large. En réglant la force de l’aimant, on amène l’un ou l’autre juste devant la fente du détecteur.</p>`,
  mission: 'Balaie l’aimant et retrouve les deux néons de Thomson.',
  eq: `<div class="eq" data-tex="r=\\frac{m\\,v}{z\\,e\\,B}\\qquad\\Rightarrow\\qquad\\frac mz=\\frac{e\\,B^2r^2}{2V}"></div><p>Le néon naturel contient 90,5 % de ²⁰Ne, 9,3 % de ²²Ne et une trace de ²¹Ne, invisible ici. La masse 20,18 des tableaux est leur moyenne : aucun atome de néon ne pèse 20,18.</p>`,
  lien: ['secteur', 'Secteur magnétique'],
  vif: () => `\\frac mz\\propto B^2\\qquad B=${nf(Q.B, 3)}\\;\\Rightarrow\\;\\frac mz=${col('ko', nf(mzB(Q.B), 1))}`,
  monte(ok) {
    Q.ok = ok; groupe('virage', g => { const sh = new T.Shape(); sh.absarc(0, 0, 2.75, 0, Math.PI / 2, false); sh.absarc(0, 0, 1.2, Math.PI / 2, 0, true); const geo = new T.ExtrudeGeometry(sh, { depth: 0.32, bevelEnabled: false, curveSegments: 40 }); for (const [y, c] of [[-0.75, '#5a86c4'], [0.43, '#c9d2d0']]) { const m = new T.Mesh(geo, matiere(c, { metalness: 0.5, roughness: 0.4, transparent: y > 0, opacity: y > 0 ? 0.22 : 1, depthWrite: y < 0 })); m.rotation.x = -Math.PI / 2; g.add(pos(m, -0.6, y, 1)); } Q.l = NE.map(([, , c]) => { const l = ligne(c, 300); g.add(l); return l; }); Q.b = NE.map(([, , c], i) => { const b = bille(c, i === 1 ? 0.05 : 0.1, { emissive: c, emissiveIntensity: 0.4 }); g.add(b); return b; }); for (const x of [0.92, 1.88]) g.add(pos(boite(0.72, 0.5, 0.1, '#d98a55', METAL), x, 0, 2.05)); Q.d = boite(0.6, 0.5, 0.25, '#b9d98c', { emissive: '#7fb050', emissiveIntensity: 0.2 }); g.add(pos(Q.d, 1.4, 0, 2.4)); const s = new T.Mesh(new T.CylinderGeometry(0.28, 0.28, 0.5, 32), matiere('#c9d2d0', METAL)); s.rotation.z = Math.PI / 2; g.add(pos(s, -3.2, 0, -1)); });
    plateau(['virage'], { az: 0.25, el: 1.0, l: 6.6, h: 4.8, y: -0.2 }); Q.c = curseur({ id: 'bvir', nom: 'Force de l’aimant', min: 0.8, max: 1.1, pas: 0.001, val: Q.B, fmt: v => nb(v, 3) + ' T', on: v => { Q.auto = 0; this.va(v); } }); boutons([{ nom: 'Balayer tout seul', fort: 1, on: () => { this.va(0.8); Q.auto = 1; } }, { nom: 'Recommencer', on: () => { Q.vu.fill(0); Q.auto = 0; this.va(0.8); } }]); this.va(Q.B);
  },
  va(v) { const a = Math.round((Q.B - 0.8) * 1000), b = Math.round((v - 0.8) * 1000); if (Math.abs(a - b) < 40) for (let k = Math.min(a, b); k <= Math.max(a, b); k++) Q.vu[k] = 1; Q.vu[b] = 1; Q.B = v; Q.c.met(v); if (Q.vu[200] && Q.vu[Math.round((Math.sqrt(1.1) - 0.8) * 1000)]) Q.ok('Deux pics, à 20 et 22, dans le rapport 10 pour 1 environ : les deux isotopes principaux du néon.'); },
  image(dt) { if (Q.auto) { const v = Math.min(1.1, Q.B + dt * 0.045); this.va(v); if (v >= 1.1) Q.auto = 0; } Q.t = (Q.t || 0) + dt; if (!M.ok || !Q.l) return; NE.forEach(([m], i) => { const p = arc(m, Q.B), n = p.length; Q.l[i].pose(p); Q.b[i].position.set(...p[Math.floor(((Q.t * 0.45 + i * 0.3) % 1) * (n - 1))]); }); Q.d.material.emissiveIntensity = 0.1 + resp(Q.B) * 1.6; },
  plan(g, w, h) {
    const L = 16, b = h - 26, t = 28, X = B => L + (B - 0.8) / 0.3 * (w - 2 * L), Y = v => b - v / 1 * (b - t); mot(g, 'Courant du détecteur', 14, 16, COUL.encre, 'left', 15, 600); trait(g, L, b, w - L, b); for (const m of [14, 16, 18, 20, 22]) mot(g, m, X(Math.sqrt(m / 20)), h - 7, COUL.sourd, 'center', 13); motLibre(g, 'm/z', w - 6, h - 7, COUL.sourd, 'right', 13, 400, [0]);
    let d = -1; for (let k = 0; k <= 301; k++) { if (k < 301 && Q.vu[k]) { if (d < 0) d = k; } else if (d >= 0) { const o = d, n = k - 1 - d; if (n > 0) courbe(g, n, j => [X(0.8 + (o + j) / 1000), Y(resp(0.8 + (o + j) / 1000))], COUL.mag, 2.4, b); d = -1; } } point(g, X(Q.B), Y(resp(Q.B)), COUL.encre, 6); if (Q.vu[200]) motLibre(g, '²⁰Ne', X(1) - 24, t + 14, COUL.mag); if (Q.vu[249]) motLibre(g, '²²Ne', X(1.0488), Y(0.09) - 12, COUL.corail);
  },
};

// ------------------------------------------------------------------ 5
const F = { V: 300, r: 0.6, ph: 0, tr: [], t: 0 }, MF = [[200, COUL.ciel, 'léger'], [300, COUL.mag, 'moyen'], [450, COUL.cuivre, 'lourd']], RF = [0.004, 1.1e6];
const pf = m => mathieu(m, F.V * F.r * APEX.a / APEX.q / 2, F.V, ...RF), passe = m => { const p = pf(m); return stable(p.a, p.q); };
export const filtre = {
  id: 'filtre', nom: 'Le filtre', gl: 0.7, titre: 'Quatre barres pour un seul gagnant',
  texte: `<p>Voici le tri le plus utilisé au monde. Quatre barres de métal, dont la tension s’inverse un million de fois par seconde. Un ion qui passe au milieu est tiré à gauche, à droite, en haut, en bas, sans arrêt.</p>
  <p>S’il est trop <b class="ci">léger</b>, il est secoué trop fort et s’écrase sur une barre. S’il est trop <b class="cu">lourd</b>, il répond mal aux secousses et dérive vers une autre barre. Entre les deux, un seul danse juste en rythme et ressort de l’autre côté.</p>`,
  mission: 'Règle les tensions pour que seul l’ion moyen, le violet, traverse.',
  eq: `<div class="eq" data-tex="\\text{l'ion passe si }\\;q=\\frac{4\\,z\\,e\\,V}{m\\,r_0^2\\,\\Omega^2}\\text{ et }a=\\frac{8\\,z\\,e\\,U}{m\\,r_0^2\\,\\Omega^2}\\text{ sont dans un petit triangle}"></div><p>La tension alternative V choisit <b>quelle</b> masse passe, le rapport U/V choisit avec quelle <b>finesse</b>. En faisant monter les deux ensemble, on fait défiler toutes les masses. Ce filtre a valu à Wolfgang Paul le prix Nobel de physique 1989.</p>`,
  lien: ['quadripole', 'Quadripôle'],
  vif: () => MF.map(([m, , n]) => `${n === 'léger' ? '\\text{léger}' : `\\text{${n}}`}:\\ ${passe(m) ? col('ky', '\\text{passe}') : col('kb', '\\text{perdu}')}`).join('\\qquad '),
  monte(ok) {
    F.ok = ok; groupe('filtre', g => { F.b = []; for (const [y, z, s] of [[1, 0, 0], [-1, 0, 0], [0, 1, 1], [0, -1, 1]]) { const m = matiere('#c9d2d0', { ...METAL, metalness: 0.7, emissive: '#000' }), c = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 5.4, 48), m); c.rotation.z = Math.PI / 2; g.add(pos(c, 0, y * 1.18, z * 1.18)); if (z > 0) { m.transparent = true; m.opacity = 0.3; m.depthWrite = false; } F.b.push([m, s]); } F.l = MF.map(([, c]) => { const l = ligne(c, 900, 0.95); g.add(l); return l; }); F.i = MF.map(([, c]) => { const b = bille(c, 0.1, { emissive: c, emissiveIntensity: 0.5 }); g.add(b); return b; }); });
    plateau(['filtre'], { az: 0.55, el: 0.35, l: 6.4, h: 3.9 }); curseur({ id: 'vq', nom: 'Tension alternative V', min: 200, max: 800, pas: 5, val: Math.min(800, F.V), fmt: v => v + ' V', on: v => { F.V = v; this.calc(); } }); curseur({ id: 'uq', nom: 'Finesse du tri', min: 0, max: 1, pas: 0.01, val: F.r, fmt: v => Math.round(v * 100) + ' %', on: v => { F.r = v; this.calc(); } }); F.n = note(''); F.V = Math.min(800, F.V); this.calc(1);
  },
  calc(muet) { F.tr = MF.map(([m]) => { const p = pf(m); return trajet(p.a, p.q, { x: 0.03, y: 0.03, tours: 45, pas: 18 }); }); const l = MF.filter(([m]) => passe(m)).map(x => x[2]); F.n.innerHTML = l.length === 3 ? 'Tout passe : ce n’est plus un filtre, mais un simple tuyau à ions.' : l.length ? `Passe${l.length > 1 ? 'nt' : ''} : <b>${l.join(' et ')}</b>.` : 'Rien ne passe.'; if (!muet && l.length === 1 && l[0] === 'moyen') F.ok('Seul l’ion choisi traverse. Un vrai quadripôle fait défiler ainsi des milliers de masses par seconde.'); },
  image(dt) { F.t += dt * 0.22; const N = 45 * 18; if (!M.ok || !F.l) return; const s = Math.sin(F.t * 40); F.b.forEach(([m, k]) => { const v = (k ? 1 : -1) * s; m.emissive.set(v > 0 ? '#ff7f5e' : '#4a8fe0'); m.emissiveIntensity = Math.abs(v) * 0.35; }); F.tr.forEach((tr, i) => { const u = (F.t + i * 0.12) % 1.25, n = Math.min(tr.length, Math.max(2, Math.floor(u * N))), P = q => [-2.7 + q / N * 5.4, tr[q][2] * 0.56, tr[q][1] * 0.56], pts = []; for (let q = 0; q < n; q++) pts.push(P(q)); F.l[i].pose(pts); F.i[i].position.set(...pts.at(-1)); }); },
  plan(g, w, h) { mot(g, 'Sortie du filtre', 14, 16, COUL.encre, 'left', 15, 600); const b = h - 28; trait(g, 14, b, w - 14, b); MF.forEach(([m, c, n], i) => { const x = w * (0.2 + 0.3 * i), ok = passe(m); if (ok) { g.fillStyle = c; g.beginPath(); g.roundRect(x - 9, 34, 18, b - 34, 4); g.fill(); } else trait(g, x - 9, b - 1, x + 9, b - 1, c, 3); mot(g, `${n} (${m})`, x, h - 9, ok ? COUL.encre : COUL.sourd, 'center', 14, ok ? 600 : 400); }); },
};

// ------------------------------------------------------------------ 8
const E = { V: 1, G: [], ions: 0, em: 0, h: [], t: 0 }, NG = 150;
export const spray = {
  id: 'spray', nom: 'L’électrospray', gl: 0.68, titre: 'Faire voler une protéine',
  texte: `<p>Une protéine est énorme et fragile. Chauffée, elle cuit ; bombardée d’électrons, elle éclate. Longtemps, on a cru impossible de la peser. En 1988, John Fenn trouve une ruse : la laisser dans son eau, et faire disparaître l’eau.</p>
  <p>Le liquide sort d’une aiguille sous <b>haute tension</b> : il se charge et s’étire en brouillard. Chaque <b class="ci">goutte</b> sèche, donc rétrécit, mais garde ses charges. Elles se serrent, se repoussent, et la goutte <b>explose</b> en gouttes plus petites. Encore, et encore. À la fin, il ne reste que la <b class="mm">protéine</b>, nue et chargée.</p>`,
  mission: 'Trouve la bonne tension et fais voler 25 protéines.',
  eq: `<div class="eq" data-tex="q_{\\max}=8\\pi\\sqrt{\\varepsilon_0\\,\\gamma\\,R^3}"></div><p>C’est la limite de Rayleigh : la charge la plus forte qu’une goutte de rayon R peut porter avant d’exploser. La protéine sort avec dix, vingt ou trente charges à la fois. Comme l’appareil mesure m/z, une masse de 17 000 apparaît vers 1000.</p>`,
  lien: ['esi', 'Électrospray'],
  vif: () => `V=${nf(E.V, 1)}\\ \\text{kV}\\qquad${col('km', '\\text{protéines en vol}: ' + E.ions)}`,
  monte(ok) {
    E.ok = ok; groupe('spray', g => { const c = new T.Mesh(new T.CylinderGeometry(0.3, 0.3, 1.7, 32), matiere('#c9d2d0', METAL)); c.rotation.z = Math.PI / 2; g.add(pos(c, -2.9, 0, 0)); E.cone = new T.Mesh(new T.ConeGeometry(0.29, 0.62, 32), matiere(COUL.ciel, { transparent: true, opacity: 0.75, roughness: 0.1 })); E.cone.rotation.z = -Math.PI / 2; g.add(pos(E.cone, -1.75, 0, 0)); E.gou = bille(COUL.ciel, 0.3, { transparent: true, opacity: 0.75, roughness: 0.1 }); g.add(pos(E.gou, -2, 0, 0)); const p = new T.Mesh(new T.RingGeometry(0.16, 1.5, 48), matiere('#d98a55', { ...METAL, side: T.DoubleSide })); p.rotation.y = Math.PI / 2; g.add(pos(p, 3, 0, 0)); const mk = (c, r, o) => { const m = new T.InstancedMesh(new T.SphereGeometry(r, 16, 12), matiere(c, o), NG); m.frustumCulled = false; g.add(m); return m; }; E.mg = mk(COUL.ciel, 1, { transparent: true, opacity: 0.72, roughness: 0.08 }); E.mi = mk(COUL.mag, 1, { emissive: '#6a45e8', emissiveIntensity: 0.6 }); });
    plateau(['spray'], { az: 0.35, el: 0.2, l: 6.9, h: 3.4 }); curseur({ id: 'ves', nom: 'Tension de l’aiguille', min: 0, max: 5, pas: 0.1, val: E.V, fmt: v => nb(v) + ' kV', on: v => { E.V = v; E.G = []; this.dit(); } }); E.n = note(''); E.ions = 0; E.G = []; E.h = []; E.t = 0; this.dit();
  },
  bon: () => E.V >= 2.2 && E.V <= 4.2,
  dit() { E.n.textContent = E.V < 2.2 ? 'Tension trop faible : de grosses gouttes tombent, aucune protéine ne s’envole.' : E.V > 4.2 ? 'Tension trop forte : une étincelle jaillit et le jet se disperse. Baisse un peu.' : 'Un cône s’est formé à la pointe : le brouillard est stable.'; },
  image(dt) {
    const bon = this.bon(), jet = E.V >= 2.2; E.t += dt; E.em += dt; if (E.em > (bon ? 0.16 : jet ? 0.3 : 1.3) && E.G.length < NG - 6) { E.em = 0; E.G.push({ x: -1.4, y: jet ? 0 : -0.35, z: 0, r: jet ? 0.17 : 0.27, v: [jet ? 1.15 : 0.15, jet ? (Math.random() - 0.5) * (bon ? 0.7 : 2.4) : 0, jet ? (Math.random() - 0.5) * (bon ? 0.7 : 2.4) : 0], n: 0, l: !jet }); }
    const N = []; for (const p of E.G) { p.x += p.v[0] * dt; p.y += p.v[1] * dt; p.z += p.v[2] * dt; if (p.l) p.v[1] -= 3 * dt; else if (p.i) { p.v[1] -= p.y * dt * 2.2; p.v[2] -= p.z * dt * 2.2; } else { p.r -= dt * 0.075; const s = [0.115, 0.068, 0.04][p.n]; if (p.r < s && p.n < 3) { p.n++; if (p.n < 3) for (let k = 0; k < 2; k++) N.push({ ...p, r: s * 0.8, v: p.v.map((v, j) => v * (j ? 0.6 : 1) + (Math.random() - 0.5) * 0.9 * (j ? 1 : 0.2)) }); else if (bon || Math.random() < 0.05) p.i = 1; else p.x = 99; } } }
    E.G.push(...N); E.G = E.G.filter(p => { if (p.i && p.x > 2.95) { E.ions++; if (E.ions >= 25) E.ok('Vingt-cinq protéines intactes dans le vide. Cette idée a valu à Fenn le prix Nobel de chimie 2002.'); return false; } return p.x < 3 && p.y > -2.2 && Math.hypot(p.y, p.z) < 2.6; }).slice(-NG);
    const l = E.h.at(-1); if (!l || E.t - l[0] > 0.25) { E.h.push([E.t, E.ions]); if (E.h.length > 400) E.h.shift(); } if (!M.ok || !E.mg) return; E.cone.visible = jet; E.gou.visible = !jet; const m = new T.Matrix4(); let a = 0, b = 0; for (const p of E.G) { if (p.i) { m.makeScale(0.05, 0.05, 0.05).setPosition(p.x, p.y, p.z); E.mi.setMatrixAt(b++, m); } else { m.makeScale(p.r, p.r, p.r).setPosition(p.x, p.y, p.z); E.mg.setMatrixAt(a++, m); } } E.mg.count = a; E.mi.count = b; E.mg.instanceMatrix.needsUpdate = E.mi.instanceMatrix.needsUpdate = true;
  },
  plan(g, w, h) { const L = 40, b = h - 24, t = 28, mx = Math.max(30, E.ions * 1.15), t0 = E.h[0]?.[0] || 0, X = q => L + (q - t0) / Math.max(20, E.t - t0) * (w - L - 16), Y = v => b - v / mx * (b - t); mot(g, 'Protéines arrivées dans le vide', 14, 16, COUL.encre, 'left', 15, 600); trait(g, L, b, w - 16, b); trait(g, L, Y(25), w - 16, Y(25), COUL.cuivre, 1.2, [4, 4]); mot(g, '25', L - 6, Y(25) + 5, COUL.cuivre, 'right', 13); if (E.h.length > 1) courbe(g, E.h.length - 1, k => [X(E.h[k][0]), Y(E.h[k][1])], COUL.mag, 2.4, b); mot(g, 'temps', w - 14, h - 6, COUL.sourd, 'right', 13); },
};
void vers; void TAU;
