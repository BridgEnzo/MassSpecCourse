// =====================================================================
//  Simulateur de méthode : l'échantillon traverse les étages l'un après l'autre.
//  Ion : { k molécule (null = bruit chimique), r rang dans la chaîne de fragmentation, m, i }.
// =====================================================================
import { MOLS, MH, ion, GAZ } from './msms.js';
import { ecom, fragmente, alea } from './ions.js';
import { DN } from './chimie.js';
export const ECH = {
  melange: { n: 'mélange de 5 molécules', c: { paracetamol: 0.8, theobromine: 0.5, theophylline: 0.4, cafeine: 1, cocaine: 0.06 } },
  cafe: { n: 'extrait de café et de cacao', c: { theobromine: 0.7, theophylline: 0.03, cafeine: 1 } },
};
export const DET = { u: { n: 'quadripôle (résolution unité)', R: 0 }, tof: { n: 'temps de vol, R = 30 000', R: 3e4 }, orb: { n: 'orbitrap, R = 120 000', R: 1.2e5 } };
const SIGT = 0.11;
/** bruit chimique : 260 ions quelconques, présents à tout instant */
const FOND = (() => { const r = alea(77); return Array.from({ length: 260 }, () => ({ k: null, r: 0, m: 60 + 340 * r() ** 0.8, i: 0.004 + 0.022 * r() ** 2 })); })();
export const depart = e => [...Object.entries(ECH[e].c).flatMap(([k, c]) => [{ k, r: 0, m: MH(k), i: c }, { k, r: 0, m: MH(k) + DN, i: c * 0.09, iso: 1 }]), ...FOND.map(x => ({ ...x }))];
const casse = (x, E) => { // chaîne P → A → B à partir du rang actuel
  if (x.k == null) { const f = fragmente(0.6 + ecom(E, x.m, GAZ.N2), 1.8, 20); return [{ ...x, i: x.i * (1 - f) }, { ...x, m: x.m * (0.3 + ((x.m * 7.13) % 1) * 0.55), i: x.i * f * 0.6 }]; }
  const fr = MOLS[x.k].frag, Ei = 0.6 + ecom(E, x.m, GAZ.N2), o = []; let reste = x.i; for (let r = x.r; r <= fr.length; r++) { const p = r < fr.length ? fragmente(Ei, fr[r][1], 20) : 0; o.push({ k: x.k, r, m: r === x.r ? x.m : ion(fr[r - 1][0]) + (x.iso ? DN : 0), i: reste * (1 - p), iso: x.iso }); reste *= p; } return o;
};
/** étages : { t: 'lc', x min, w } · { t: 'q', x m/z, w } · { t: 'c', E eV } · { t: 'd', d: 'u' | 'tof' | 'orb' } */
export function simule(ech, B) {
  let I = depart(ech); const etats = [I]; let det = -1;
  for (let j = 0; j < B.length; j++) { const b = B[j]; if (det >= 0) { etats.push(null); continue; }
    if (b.t === 'lc') { const g = x => Math.exp(-(((x - b.x) / Math.hypot(SIGT, b.w / 2.355)) ** 2) / 2); I = I.map(x => ({ ...x, i: x.k ? x.i * g(MOLS[x.k].tr) : x.i * 0.35 })); }
    else if (b.t === 'q') I = I.filter(x => Math.abs(x.m - b.x) <= b.w / 2).map(x => ({ ...x, i: x.i * 0.8 }));
    else if (b.t === 'c') I = I.flatMap(x => casse(x, b.E)); else det = j;
    I = I.filter(x => x.i > 1e-5); etats.push(I); }
  return { etats, det, fin: det >= 0 ? etats[det + 1] : null, R: det >= 0 ? DET[B[det].d].R : null };
}
const larg = (m, R) => R ? m / R * 1.5 : 0.7;
/** pics regroupés selon la résolution : { m, i, qui: Map molécule → part, bruit } */
export function pics(I, R) { const o = []; [...I].sort((a, b) => a.m - b.m).forEach(x => { const d = o.at(-1); if (d && x.m - d.m < larg(x.m, R)) { d.m = (d.m * d.i + x.m * x.i) / (d.i + x.i); d.i += x.i; } else o.push({ m: x.m, i: x.i, qui: {}, bruit: 0 }); const p = o.at(-1); if (x.k) p.qui[x.k] = (p.qui[x.k] || 0) + x.i; else p.bruit += x.i; }); return o; }
/** pic le plus proche de m et sa pureté pour la molécule k */
export function purete(I, R, m, k) { const p = pics(I, R).find(q => Math.abs(q.m - m) < Math.max(0.004, larg(m, R))); return p ? { i: p.qui[k] || 0, pur: (p.qui[k] || 0) / p.i } : { i: 0, pur: 0 }; }
export const total = I => I.reduce((a, x) => a + x.i, 0);
