// =====================================================================
//  Molécules protonées et leur fragmentation par collision (CID).
//  Formules et masses exactes ; seuils et cinétique schématiques :
//  chaîne de réactions P → A → B, constantes RRK (moteur/ions.js).
// =====================================================================
import { mono, ME, massifIon, ADDUITS } from './chimie.js';
import { ecom, fragmente } from './ions.js';
// frag : [formule de l'ion fragment, seuil (eV), perte]
const m = (nom, f, frag, tr) => ({ nom, f, frag, tr });
export const MOLS = {
  cafeine: m('caféine', 'C8H10N4O2', [['C6H8N3O', 1.6, 'CH₃NCO'], ['C5H8N3', 2.7, 'CO'], ['C4H7N2', 3.9, 'HCN']], 4.2),
  theophylline: m('théophylline', 'C7H8N4O2', [['C5H6N3O', 1.6, 'CH₃NCO'], ['C4H6N3', 2.9, 'CO']], 3.3),
  theobromine: m('théobromine', 'C7H8N4O2', [['C6H8N3O', 1.6, 'HNCO'], ['C5H8N3', 2.7, 'CO']], 2.7),
  paracetamol: m('paracétamol', 'C8H9NO2', [['C6H8NO', 1.4, 'cétène C₂H₂O'], ['C6H5O', 3.0, 'NH₃'], ['C5H5', 3.8, 'CO']], 2.1),
  cocaine: m('cocaïne', 'C17H21NO4', [['C10H16NO2', 1.4, 'acide benzoïque'], ['C5H8N', 3.0, 'C₅H₈O₂']], 6.0),
};
export const ion = f => mono(f) - ME;
export const MH = k => massifIon(MOLS[k].f, ADDUITS['[M+H]+'])[0][0];
export const GAZ = { He: 4.0026, N2: 28.0134, Ar: 39.948, Xe: 131.293 };
/** intensités [précurseur, fragment 1, fragment 2…] à l'énergie E (eV, laboratoire) dans un gaz donné */
export function cid(k, E, gaz = 'N2') {
  const M = MH(k), Ei = 0.6 + ecom(E, M, GAZ[gaz]), fr = MOLS[k].frag, out = []; let reste = 1;
  for (let i = 0; i <= fr.length; i++) { const p = i < fr.length ? fragmente(Ei, fr[i][1], 20) : 0; out.push(reste * (1 - p)); reste *= p; } return out;
}
/** pics du spectre MS/MS : [{ m, i, l perte, k rang }] */
export const spectreCID = (k, E, gaz) => { const I = cid(k, E, gaz); return [{ m: MH(k), i: I[0], l: '[M+H]⁺', k: 0 }, ...MOLS[k].frag.map((f, j) => ({ m: ion(f[0]), i: I[j + 1], l: '−' + f[2], k: j + 1 }))]; };
