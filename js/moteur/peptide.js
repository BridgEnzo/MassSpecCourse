// =====================================================================
//  Peptides : masses des résidus, ions b/y/a/c/z, digestion, spectres MS/MS.
// =====================================================================
import { mono, plus, MP, ME } from './chimie.js';
/** résidus (acide aminé moins H₂O) */
export const RES = {
  G: ['Gly', 'glycine', 'C2H3NO'], A: ['Ala', 'alanine', 'C3H5NO'], S: ['Ser', 'sérine', 'C3H5NO2'], P: ['Pro', 'proline', 'C5H7NO'], V: ['Val', 'valine', 'C5H9NO'], T: ['Thr', 'thréonine', 'C4H7NO2'], C: ['Cys', 'cystéine', 'C3H5NOS'],
  L: ['Leu', 'leucine', 'C6H11NO'], I: ['Ile', 'isoleucine', 'C6H11NO'], N: ['Asn', 'asparagine', 'C4H6N2O2'], D: ['Asp', 'aspartate', 'C4H5NO3'], Q: ['Gln', 'glutamine', 'C5H8N2O2'], K: ['Lys', 'lysine', 'C6H12N2O'], E: ['Glu', 'glutamate', 'C5H7NO3'],
  M: ['Met', 'méthionine', 'C5H9NOS'], H: ['His', 'histidine', 'C6H7N3O'], F: ['Phe', 'phénylalanine', 'C9H9NO'], R: ['Arg', 'arginine', 'C6H12N4O'], Y: ['Tyr', 'tyrosine', 'C9H9NO2'], W: ['Trp', 'tryptophane', 'C11H10N2O'],
};
export const MR = Object.fromEntries(Object.entries(RES).map(([k, v]) => [k, mono(v[2])]));
export const EAU = mono('H2O'), NH3 = mono('NH3'), CO = mono('CO');
export const propre = s => String(s).toUpperCase().replace(/[^GASPVTCLINDQKEMHFRYW]/g, '');
export const masse = s => [...s].reduce((m, a) => m + MR[a], EAU);
export const formule = s => [...s].reduce((f, a) => plus(f, RES[a][2]), { H: 2, O: 1 });
/** ions fragments : { t type, n numéro, z, m m/z, s séquence du fragment } ; mod = { position (0…) : masse ajoutée } */
export function fragments(s, types = ['b', 'y'], zmax = 1, mod = {}) {
  const N = s.length, out = [], r = [...s].map((a, i) => MR[a] + (mod[i] || 0)); let g = 0; const tot = r.reduce((a, b) => a + b, 0);
  for (let i = 1; i < N; i++) {
    g += r[i - 1]; const d = tot - g; // g : côté N-terminal (i résidus) ; d : côté C-terminal
    const M = { b: g, a: g - CO, c: g + NH3, y: d + EAU, z: d + EAU - NH3 + mono('H') }; // masses neutres équivalentes : m/z = (M + z·m_p)/z ; z = z•
    for (const t of types) for (let z = 1; z <= zmax; z++) { const cn = 'abc'.includes(t); if (t === 'c' && s[i] === 'P' || t === 'z' && s[i] === 'P') continue; out.push({ t, n: cn ? i : N - i, z, m: (M[t] + z * MP) / z, s: cn ? s.slice(0, i) : s.slice(i), i }); }
  }
  return out;
}
/** spectre MS/MS vraisemblable : intensités schématiques (coupure favorisée avant P, y plus intenses, b₁ absent) */
export function spectreMSMS(s, { zmax = 1, etd = false, mod } = {}) {
  const N = s.length; return fragments(s, etd ? ['c', 'z'] : ['b', 'y'], zmax, mod).filter(f => !(f.t === 'b' && f.n === 1)).map(f => {
    const c = Math.sin(Math.PI * f.i / N), h = ((f.i * 37 + f.t.charCodeAt(0) * 13) % 17) / 17; let I = (0.35 + 0.45 * c + 0.25 * h) * (f.t === 'b' ? 0.55 : 1) * (f.z > 1 ? 0.35 : 1);
    if (!etd && s[f.i] === 'P') I *= 1.7; if (!etd && s[f.i - 1] === 'P') I *= 0.35; if (!etd && s[f.i - 1] === 'D') I *= 1.25; return { ...f, I: Math.min(1, I) };
  });
}
/** digestion par la trypsine : coupe après K ou R, sauf avant P ; ratés = sites manqués permis */
export function trypsine(p, rates = 0) {
  const c = [0]; for (let i = 0; i < p.length - 1; i++) if ('KR'.includes(p[i]) && p[i + 1] !== 'P') c.push(i + 1); c.push(p.length); const o = [];
  for (let k = 0; k < c.length - 1; k++) for (let r = 0; r <= rates && k + r + 1 < c.length; r++) o.push({ d: c[k], f: c[k + r + 1], s: p.slice(c[k], c[k + r + 1]), r }); return o;
}
/** hydrophobie très simplifiée (échelle de Kyte et Doolittle) → rang d'élution */
const KD = { A: 1.8, R: -4.5, N: -3.5, D: -3.5, C: 2.5, Q: -3.5, E: -3.5, G: -0.4, H: -3.2, I: 4.5, L: 3.8, K: -3.9, M: 1.9, F: 2.8, P: -1.6, S: -0.8, T: -0.7, W: -0.9, Y: -1.3, V: 4.2 };
export const hydro = s => [...s].reduce((a, x) => a + KD[x] + 1.2, 0);
export { MP, ME };
