// =====================================================================
//  Spectres d'ionisation électronique (70 eV). Fragments et formules exacts ;
//  intensités arrondies, proches des spectres de bibliothèque (elles varient
//  d'un appareil à l'autre). Les massifs isotopiques sont calculés.
// =====================================================================
import { massifIon, ADDUITS, nominale } from './chimie.js';
// [formule du fragment, intensité (%), origine]
const F = (nom, formule, ie, l) => ({ nom, formule, ie, l });
export const EI = {
  ethanol: F('éthanol', 'C2H6O', 10.5, [['C2H6O', 22, 'M⁺•'], ['C2H5O', 52, 'M − H•'], ['C2H3O', 11, 'M − H• − H₂'], ['CH3O', 100, 'M − CH₃• : CH₂=OH⁺, clivage α'], ['C2H5', 28, 'C₂H₅⁺'], ['C2H3', 22, 'C₂H₃⁺'], ['CH3', 7, 'CH₃⁺']]),
  dme: F('méthoxyméthane', 'C2H6O', 10.0, [['C2H6O', 60, 'M⁺•'], ['C2H5O', 100, 'M − H• : CH₂=O⁺–CH₃'], ['CHO', 78, 'CHO⁺'], ['CH3', 24, 'CH₃⁺']]),
  acetone: F('acétone', 'C3H6O', 9.7, [['C3H6O', 35, 'M⁺•'], ['C2H3O', 100, 'M − CH₃• : CH₃–C≡O⁺, clivage α'], ['C2H2O', 8, 'cétène'], ['C2H3', 7, 'C₂H₃⁺'], ['CH3', 22, 'CH₃⁺']]),
  propanal: F('propanal', 'C3H6O', 9.96, [['C3H6O', 75, 'M⁺•'], ['C3H5O', 24, 'M − H• : C₂H₅–C≡O⁺'], ['CHO', 100, 'CHO⁺ et C₂H₅⁺'], ['C2H4', 68, 'M − H₂CO'], ['C2H3', 48, 'C₂H₃⁺']]),
  acetate: F('acétate d’éthyle', 'C4H8O2', 10.0, [['C4H8O2', 6, 'M⁺•'], ['C3H5O2', 4, 'M − CH₃•'], ['C4H6O', 11, 'M − H₂O'], ['C2H5O2', 15, 'acide acétique protoné'], ['C2H5O', 15, 'C₂H₅O⁺'], ['C2H3O', 100, 'CH₃–C≡O⁺, clivage α'], ['C2H5', 14, 'C₂H₅⁺'], ['C2H3', 7, 'C₂H₃⁺']]),
  mpropanoate: F('propanoate de méthyle', 'C4H8O2', 10.15, [['C4H8O2', 23, 'M⁺•'], ['C2H3O2', 26, 'M − C₂H₅• : O=C=O–CH₃⁺'], ['C3H5O', 100, 'M − CH₃O• : C₂H₅–C≡O⁺, clivage α'], ['C2H5', 72, 'C₂H₅⁺'], ['C2H4', 14, 'C₂H₄⁺•'], ['C2H3', 24, 'C₂H₃⁺']]),
  propan1ol: F('propan-1-ol', 'C3H8O', 10.2, [['C3H8O', 7, 'M⁺•'], ['C3H7O', 11, 'M − H•'], ['C3H6', 13, 'M − H₂O'], ['C3H5', 9, 'C₃H₅⁺'], ['CH3O', 100, 'M − C₂H₅• : CH₂=OH⁺, clivage α'], ['C2H5', 17, 'C₂H₅⁺'], ['C2H3', 18, 'C₂H₃⁺']]),
  propan2ol: F('propan-2-ol', 'C3H8O', 10.2, [['C3H7O', 4, 'M − H•'], ['C2H5O', 100, 'M − CH₃• : CH₃–CH=OH⁺, clivage α'], ['C2H3O', 17, 'C₂H₃O⁺'], ['C3H5', 7, 'C₃H₅⁺'], ['C2H5', 10, 'C₂H₅⁺'], ['C2H3', 16, 'C₂H₃⁺']]),
  butanone: F('butanone', 'C4H8O', 9.5, [['C4H8O', 22, 'M⁺•'], ['C3H5O', 7, 'M − CH₃• : C₂H₅–C≡O⁺, clivage α'], ['C2H3O', 100, 'M − C₂H₅• : CH₃–C≡O⁺, clivage α'], ['C2H5', 20, 'C₂H₅⁺'], ['C2H3', 11, 'C₂H₃⁺'], ['CH3', 5, 'CH₃⁺']]),
  hexan2one: F('hexan-2-one', 'C6H12O', 9.35, [['C6H12O', 12, 'M⁺•'], ['C5H9O', 6, 'M − CH₃• : clivage α'], ['C3H6O', 55, 'M − C₃H₆ : réarrangement de McLafferty'], ['C4H9', 17, 'C₄H₉⁺'], ['C2H3O', 100, 'M − C₄H₉• : CH₃–C≡O⁺, clivage α'], ['C3H5', 14, 'C₃H₅⁺'], ['C2H5', 17, 'C₂H₅⁺']]),
  toluene: F('toluène', 'C7H8', 8.8, [['C7H8', 68, 'M⁺•'], ['C7H7', 100, 'M − H• : ion tropylium'], ['C5H5', 12, '91 − C₂H₂'], ['C5H3', 8, 'C₅H₃⁺'], ['C4H3', 7, 'C₄H₃⁺'], ['C3H3', 12, '65 − C₂H₂']]),
  bromoethane: F('bromoéthane', 'C2H5Br', 10.3, [['C2H5Br', 100, 'M⁺•'], ['CH2Br', 6, 'M − CH₃•'], ['Br', 7, 'Br⁺'], ['C2H5', 90, 'M − Br• : C₂H₅⁺'], ['C2H3', 58, 'C₂H₃⁺']]),
  cyclohexene: F('cyclohexène', 'C6H10', 8.95, [['C6H10', 40, 'M⁺•'], ['C5H7', 100, 'M − CH₃•'], ['C4H6', 78, 'M − C₂H₄ : rétro-Diels-Alder'], ['C3H5', 36, 'C₃H₅⁺'], ['C3H3', 30, 'C₃H₃⁺'], ['C2H3', 16, 'C₂H₃⁺']]),
  cafeine: F('caféine', 'C8H10N4O2', 8.0, [['C8H10N4O2', 100, 'M⁺•'], ['C8H9N4O2', 9, 'M − H•'], ['C7H9N4O', 5, 'M − CHO•'], ['C5H7N3', 55, 'M − CH₃NCO − CO'], ['C4H6N2', 28, '109 − HCN'], ['C3H3N2', 36, 'C₃H₃N₂⁺'], ['C3H5N', 24, 'C₃H₅N⁺•']]),
  paracetamol: F('paracétamol', 'C8H9NO2', 8.0, [['C8H9NO2', 36, 'M⁺•'], ['C6H7NO', 100, 'M − CH₂CO (cétène)'], ['C6H6NO', 14, '109 − H•'], ['C5H7N', 10, '109 − CO'], ['C5H6N', 12, '109 − CHO•'], ['C4H5', 8, 'C₄H₅⁺'], ['C2H3O', 19, 'CH₃–C≡O⁺']]),
};
const cache = new Map();
/** spectre en masses nominales, isotopes compris : [{ m, i (0…1), f indice du fragment, iso }] */
export function spectreEI(id) {
  if (cache.has(id)) return cache.get(id); const T = new Map();
  EI[id].l.forEach(([f, I], k) => massifIon(f, ADDUITS['M+•'], { min: 2e-3 }).forEach(([m, p]) => { const n = Math.round(m), o = T.get(n) || { m: n, i: 0, f: k, pic: 0 }, v = p * I / 100; o.i += v; if (v > o.pic) { o.pic = v; o.f = k; o.iso = n !== nominale(f); } T.set(n, o); }));
  const l = [...T.values()].sort((a, b) => a.m - b.m), mx = Math.max(...l.map(x => x.i)); l.forEach(x => { x.i /= mx; }); cache.set(id, l); return l;
}
/**
 * même spectre pour des électrons de E eV : modèle schématique. Chaque fragment a un seuil d'apparition
 * placé 1 à 6 eV au-dessus de l'énergie d'ionisation, puis tend vers son intensité à 70 eV.
 */
export function spectreEnergie(id, E) {
  const { ie, l } = EI[id], M = nominale(EI[id].formule), g = (e, s) => e <= s ? 0 : 1 - Math.exp(-(e - s) / 9), T = l.map(([f]) => { const n = nominale(f); return n === M ? ie : ie + 0.8 + 6 * (M - n) / M; });
  return spectreEI(id).map(p => ({ ...p, i: p.i * g(E, T[p.f]) / g(70, T[p.f]) }));
}
