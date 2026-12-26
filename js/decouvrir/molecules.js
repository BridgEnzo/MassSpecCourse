// Molécules des étapes « Découvrir » : nom, formule, géométrie 3D.
import { GEO } from './geometrie.js';
const m = (id, nom, formule, brute, g = GEO[id]) => ({ id, nom, formule, brute, ...g });
const deux = (a, b, d, k) => ({ at: [[a, -d / 2, 0, 0], [b, d / 2, 0, 0]], li: [[0, 1, k]] });
export const MOL = Object.fromEntries([
  m('ethanol', 'Éthanol', 'CH₃–CH₂–OH', 'C2H6O'), m('dme', 'Méthoxyméthane', 'CH₃–O–CH₃', 'C2H6O'), m('acetone', 'Acétone', 'CH₃–CO–CH₃', 'C3H6O'), m('propanal', 'Propanal', 'CH₃–CH₂–CHO', 'C3H6O'),
  m('acetate', 'Acétate d’éthyle', 'CH₃–CO–O–CH₂–CH₃', 'C4H8O2'), m('mpropanoate', 'Propanoate de méthyle', 'CH₃–CH₂–CO–O–CH₃', 'C4H8O2'), m('propan1ol', 'Propan-1-ol', 'CH₃–CH₂–CH₂–OH', 'C3H8O'), m('propan2ol', 'Propan-2-ol', 'CH₃–CH(OH)–CH₃', 'C3H8O'),
  m('butanone', 'Butanone', 'CH₃–CO–CH₂–CH₃', 'C4H8O'), m('cafeine', 'Caféine', 'C₈H₁₀N₄O₂', 'C8H10N4O2'), m('paracetamol', 'Paracétamol', 'CH₃–CO–NH–C₆H₄–OH', 'C8H9NO2'), m('dichloro', 'Dichlorométhane', 'CH₂Cl₂', 'CH2Cl2'), m('bromoethane', 'Bromoéthane', 'CH₃–CH₂–Br', 'C2H5Br'), m('toluene', 'Toluène', 'C₆H₅–CH₃', 'C7H8'),
  m('co', 'CO', 'C≡O', 'CO', deux('C', 'O', 1.13, 3)), m('n2', 'N₂', 'N≡N', 'N2', deux('N', 'N', 1.1, 3)), m('c2h4', 'C₂H₄', 'CH₂=CH₂', 'C2H4', { at: [['C', -0.67, 0, 0], ['C', 0.67, 0, 0], ['H', -1.24, 0.92, 0], ['H', -1.24, -0.92, 0], ['H', 1.24, 0.92, 0], ['H', 1.24, -0.92, 0]], li: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] }),
].map(x => [x.id, x]));
export const ENQUETE = [['ethanol', 'dme'], ['propanal', 'acetone'], ['mpropanoate', 'acetate'], ['propan2ol', 'propan1ol'], ['acetate', 'mpropanoate']].map(([juste, autre]) => ({ juste, autre }));
