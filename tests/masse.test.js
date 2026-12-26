// Tests des moteurs de calcul : `npm test` (Node ≥ 18, aucune dépendance).
// Valeurs de référence calculées avec molmass et pyteomics, ou tirées des formules des manuels.
import assert from 'node:assert/strict';
import * as K from '../js/moteur/chimie.js';
import * as P from '../js/moteur/peptide.js';
import * as I from '../js/moteur/ions.js';
import { MOLS, MH, ion, cid, spectreCID } from '../js/moteur/msms.js';
import { ajuste, erreur } from '../js/moteur/calib.js';
import { simule, purete, total } from '../js/moteur/methode.js';
import { EI, spectreEI, spectreEnergie } from '../js/moteur/ei.js';
let n = 0; const test = (nom, f) => { f(); n++; console.log('✓', nom); };
const pres = (a, b, t, m = '') => assert.ok(Math.abs(a - b) < t, `${m} : ${a} ≠ ${b}`), rel = (a, b, t, m) => pres(a / b, 1, t, m);

test('formules : lecture, écriture de Hill, erreurs', () => {
  assert.deepEqual(K.lire('Ca(OH)2'), { Ca: 1, O: 2, H: 2 }); assert.equal(K.ecrire('O2N4H10C8'), 'C₈H₁₀N₄O₂'); assert.equal(K.lire('C8H10)'), null); assert.equal(K.lire('Xx2'), null); assert.equal(K.lire(''), null);
});
const REF = [['C8H10N4O2', 194.0803756, 194.1906], ['C6H12O6', 180.0633881, 180.1561], ['CH2Cl2', 83.95335, 84.9326], ['C254H377N65O75S6', 5729.6009, 5733.51]];
test('masses monoisotopique et moyenne (référence : molmass)', () => {
  for (const [f, m, a] of REF) { pres(K.mono(f), m, 2e-4 + m * 2e-8, f + ' mono'); rel(K.moyenne(f), a, 2e-5, f + ' moyenne'); }
});
test('caféine protonée : m/z 195,0877 ; insaturations', () => { pres(K.mz('C8H10N4O2'), 195.08765, 2e-4); assert.equal(K.insaturation('C8H10N4O2'), 6); assert.equal(K.insaturation('C6H6'), 4); });
test('massifs : CH₂Cl₂ 9:6:1, Br 1:1, somme des probabilités', () => {
  const c = K.massifIon('CH2Cl2', K.ADDUITS['M+•']); pres(c[2][1], 0.6399, 0.01, 'M+2'); pres(c.find(x => Math.round(x[0]) === 88)[1], 0.1024, 0.005, 'M+4');
  const b = K.massifIon('C2H5Br', K.ADDUITS['M+•']); pres(b.find(x => Math.round(x[0]) === 110)[1], 0.973, 0.01, 'M+2 Br');
  rel(K.massif('C254H377N65O75S6').reduce((a, x) => a + x[1], 0), 1, 1e-4, 'somme');
  const i = K.massif('C254H377N65O75S6'), moy = i.reduce((a, x) => a + x[0] * x[1], 0) / i.reduce((a, x) => a + x[1], 0); pres(moy, K.moyenne('C254H377N65O75S6'), 0.02, 'masse moyenne du massif');
});
test('structure fine : ³⁴S et ¹³C₂ séparés à haute résolution', () => { const f = K.massif('C10H12S', { tol: 0.0002 }), m2 = f.filter(x => Math.round(x[0] - K.mono('C10H12S')) === 2 && x[1] > 1e-3); assert.ok(m2.length >= 2); pres(m2[1][0] - m2[0][0], 2 * K.DN - 1.9957958, 5e-4); });
test('[2M+H]+ et charges multiples', () => { pres(K.massifIon('C8H10N4O2', K.ADDUITS['[2M+H]+'])[0][0], 389.1680, 1e-3); pres(K.mz('C8H10N4O2', K.ADDUITS['[2M+H]+']), 389.1680, 1e-3); pres(K.masseDe(K.mzProtons(16951.5, 15), 15), 16951.5, 1e-9); });
test('recherche : la caféine est retrouvée à 5 ppm', () => { const r = K.chercher(194.0804, 5); assert.ok(r.some(x => K.ecrire(x.f, 1) === 'C8H10N4O2')); r.forEach(x => assert.ok(Math.abs(x.e) <= 5 && x.m > 0)); });
test('averagine : masse respectée', () => { for (const M of [1000, 5000, 17000]) rel(K.mono(K.averagine(M)), M, 1.2e-3); });
test('énergie de liaison : ⁵⁶Fe 8,79 et ¹²C 7,68 MeV par nucléon', () => { pres(K.liaison('Fe', 56).En, 8.79, 0.01); pres(K.liaison('C', 12).En, 7.68, 0.01); });

test('PEPTIDEK : masse, ions b, y et c (référence : pyteomics)', () => {
  pres(P.masse('PEPTIDEK'), 927.454896, 1e-3); const f = P.fragments('PEPTIDEK', ['b', 'y', 'c', 'z']), m = (t, k) => f.find(x => x.t === t && x.n === k).m;
  pres(m('b', 2), 227.10263, 1e-3, 'b2'); pres(m('y', 1), 147.11280, 1e-3, 'y1'); pres(m('b', 7) + m('y', 1), P.masse('PEPTIDEK') + 2 * K.MP, 1e-9, 'b7 + y1'); pres(m('c', 3), m('b', 3) + 17.02655, 1e-3, 'c3'); pres(m('y', 4) - m('z', 4), 16.0187, 1e-3, 'z•');
  assert.ok(!f.some(x => x.t === 'c' && x.n === 2), 'pas de coupure N–Cα avant une proline');
});
test('trypsine : coupe après K et R, sauf avant P', () => { assert.deepEqual(P.trypsine('MAKRPGKLR').map(x => x.s), ['MAK', 'RPGK', 'LR']); assert.equal(P.trypsine('AKAKA', 1).length, 5); });

test('temps de vol : m/z 1000, 20 kV, 1 m → 16,1 µs ; réflectron corrigé au premier ordre', () => {
  pres(I.tof(1000, 2e4, 1) * 1e6, 16.09, 0.03); const L = 2, d = 0.6, Vr = I.champReflectron(2e4, L) * d, t = e => I.tofReflectron(1000, 2e4, L, d, Vr, e); assert.ok(Math.abs(t(0.01) / t(0) - 1) < 2e-5); assert.ok(Math.abs(I.tof(1000, 2.02e4, 2) / I.tof(1000, 2e4, 2) - 1) > 4e-3);
});
test('secteur : rayon et m/z réciproques', () => pres(I.mzSecteur(I.rayon(500, 5000, 1), 5000, 1), 500, 1e-6));
test('Mathieu : q max 0,908, sommet (0,706 ; 0,237), frontière analytique = calcul exact', () => {
  assert.ok(I.stable(0, 0.907) && !I.stable(0, 0.910)); assert.ok(I.stable(0.2365, 0.706) && !I.stable(0.2375, 0.706));
  for (const q of [0.1, 0.3, 0.5, 0.65, 0.75, 0.85]) { const a = I.frontiere(q); assert.ok(I.stable(a - 0.002, q), 'dedans ' + q); assert.ok(!I.stable(a + 0.002, q), 'dehors ' + q); }
});
test('Mathieu : la trajectoire suit le diagramme de stabilité', () => { assert.ok(I.trajet(0, 0.5).ok && I.trajet(0.22, 0.70, { tours: 60 }).ok); assert.ok(!I.trajet(0, 0.95, { tours: 80 }).ok && !I.trajet(0.3, 0.7, { tours: 80 }).ok); pres(I.beta(0, 0.2), 0.2 / Math.SQRT2, 0.002, 'β ≈ q/√2'); });
test('orbitrap et ICR : lois en 1/√(m/z) et 1/(m/z) ; 7 T, m/z 400 → 268,7 kHz', () => { rel(I.fOrbitrap(100, 1e7), 2 * I.fOrbitrap(400, 1e7), 1e-9); pres(I.fICR(400, 7) / 1e3, 268.7, 0.3); });
test('libre parcours moyen : 40 Å², 10⁻⁵ mbar → environ 7 m', () => pres(I.libreParcours(1e-5), 7.27, 0.1));
test('mobilité : ordre de grandeur (m/z 622, 203 Å² dans N₂) K₀ ≈ 1,0 cm²/V/s', () => pres(I.mobilite(622, 1, 202.96, { T: 273.15, p: 1013.25 }) * 1e4, 1.06, 0.06));
test('énergie de collision : 50 eV, m/z 500, argon → 3,7 eV', () => pres(I.ecom(50, 500, 39.95), 3.70, 0.01));
test('fragmentation : croît avec l\'énergie, de 0 à 1', () => { let p = -1; for (let e = 1; e < 14; e++) { const f = I.fragmente(e, 1.5, 15); assert.ok(f >= p - 1e-12); p = f; } assert.ok(I.fragmente(1, 1.5, 15) < 0.01 && p > 0.95); });
test('impact électronique : nul sous le seuil, maximum entre 50 et 100 eV pour E_i = 10 eV', () => { assert.equal(I.sectionEI(9, 10), 0); let m = 0, e = 0; for (let E = 10; E < 300; E++) { const v = I.sectionEI(E, 10); if (v > m) { m = v; e = E; } } assert.ok(e >= 50 && e <= 100, 'maximum à ' + e); pres(m, 1, 0.01); });
test('Rayleigh : goutte d\'eau de 1 µm de rayon ≈ 1,2·10⁵ charges à 0,072 N/m', () => rel(I.rayleigh(1e-6, 0.072), 1.25e5, 0.02));
test('Poisson : moyenne et variance', () => { const r = I.alea(4), N = 20000; for (const l of [3, 200]) { let s = 0, s2 = 0; for (let k = 0; k < N; k++) { const x = I.poisson(l, r); s += x; s2 += x * x; } const m = s / N; rel(m, l, 0.03); rel(s2 / N - m * m, l, 0.06); } });
test('MS/MS : m/z connus (195 → 138 → 110 ; 152 → 110 ; 304 → 182 → 82), bilan de matière', () => {
  pres(MH('cafeine'), 195.0877, 3e-4); pres(ion('C6H8N3O'), 138.0662, 3e-4); pres(ion('C5H8N3'), 110.0713, 3e-4); pres(ion('C6H8NO'), 110.0600, 3e-4); pres(MH('cocaine'), 304.1543, 3e-4); pres(ion('C10H16NO2'), 182.1176, 3e-4); pres(ion('C5H8N'), 82.0651, 3e-4);
  for (const k in MOLS) { for (const E of [0, 15, 30, 60]) pres(cid(k, E).reduce((a, b) => a + b, 0), 1, 1e-9, k); assert.ok(cid(k, 1)[0] > 0.95 && cid(k, 60)[0] < 0.05, k); let av = K.plus(MOLS[k].f, 'H'); MOLS[k].frag.forEach(([f]) => { const d = K.plus(av, f, -1); assert.ok(Object.values(d).every(v => v > 0), 'fragment inclus dans ' + k); av = K.lire(f); }); }
  assert.equal(MH('theophylline'), MH('theobromine')); assert.notEqual(spectreCID('theophylline', 25)[1].m, spectreCID('theobromine', 25)[1].m);
});
test('spectres EI : chaque fragment est contenu dans la molécule ; M/M+2 du bromoéthane ; seuil respecté', () => {
  for (const k in EI) for (const [f] of EI[k].l) assert.ok(Object.values(K.plus(EI[k].formule, f, -1)).every(v => v > 0), `${k} : ${f}`);
  const b = spectreEI('bromoethane'); pres(b.find(x => x.m === 110).i / b.find(x => x.m === 108).i, 0.973, 0.01); assert.equal(Math.max(...spectreEnergie('butanone', 9).map(x => x.i)), 0);
});
test('calibration : les moindres carrés retrouvent les trois défauts', () => { const k = [21, -13, 6], M = [118, 322, 622, 922, 1222, 1522, 2122], x = ajuste(M.map(m => [m, erreur(m, k)]), 3); k.forEach((v, i) => pres(x[i], v, 1e-6)); });
test('méthode : SRM pur, filtre mal réglé vide, 110,060 et 110,071 séparés à l\'orbitrap seulement', () => {
  const q = x => ({ t: 'q', x, w: 1 }), c = E => ({ t: 'c', E }), d = d => ({ t: 'd', d }), part = (r, k) => r.fin.filter(x => x.k === k).reduce((a, x) => a + x.i, 0) / total(r.fin);
  assert.ok(part(simule('melange', [{ t: 'lc', x: 4.2, w: 0.3 }, q(195.1), c(20), q(138.1), d('u')]), 'cafeine') > 0.95); assert.ok(part(simule('melange', [{ t: 'lc', x: 6, w: 0.3 }, q(304.2), c(25), q(182.1), d('u')]), 'cocaine') > 0.8);
  assert.ok(total(simule('melange', [q(138.1), q(195.1), d('u')]).fin) < 1e-3); const o = simule('melange', [c(25), d('orb')]), u = simule('melange', [c(25), d('u')]); assert.ok(purete(o.fin, o.R, 110.06, 'paracetamol').pur > 0.8 && purete(u.fin, u.R, 110.06, 'paracetamol').pur < 0.8);
});
console.log(`\n${n} tests réussis`);
