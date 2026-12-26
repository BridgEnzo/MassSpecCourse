// =====================================================================
//  Chimie : formules, masses exactes, massifs isotopiques, adduits,
//  recherche de formules. Aucune dépendance : testé sous Node.
// =====================================================================
import { EL } from './elements.js';
export { EL };
export const ME = 0.000548579909; // masse de l'électron (u)
export const MP = 1.007276467;    // masse du proton (u)
export const DN = 1.003354835;    // écart ¹³C − ¹²C (u)

/** « C8H10N4O2 », « Ca(OH)2 » → { C: 8, … } ; null si la formule est illisible */
export function lire(f) {
  const t = String(f).replace(/\s/g, '').replace(/[₀-₉]/g, c => '₀₁₂₃₄₅₆₇₈₉'.indexOf(c)); let i = 0;
  const groupe = prof => {
    const o = {};
    while (i < t.length) {
      if (t[i] === '(') { i++; const g = groupe(prof + 1); if (!g || t[i] !== ')') return null; i++; const n = nombre(); for (const k in g) o[k] = (o[k] || 0) + g[k] * n; continue; }
      if (t[i] === ')') return prof ? o : null;
      const m = /^[A-Z][a-z]?/.exec(t.slice(i)); if (!m) return null;
      const s = EL[m[0]] ? m[0] : EL[m[0][0]] ? m[0][0] : null; if (!s) return null;
      i += s.length; o[s] = (o[s] || 0) + nombre();
    }
    return prof ? null : o;
  };
  const nombre = () => { const m = /^\d+/.exec(t.slice(i)); if (!m) return 1; i += m[0].length; return +m[0]; };
  const r = groupe(0); if (!r || !Object.keys(r).length) return null;
  const n = Object.values(r).reduce((a, b) => a + b, 0); return n > 0 && n < 1e5 ? r : null;
}
const f0 = f => typeof f === 'string' ? lire(f) : f;
/** ordre de Hill : C, H, puis alphabétique */
const hill = f => Object.keys(f).filter(k => f[k]).sort((a, b) => { const r = k => f.C ? (k === 'C' ? 0 : k === 'H' ? 1 : 2) : 2; return r(a) - r(b) || (a < b ? -1 : 1); });
const IND = n => String(n).replace(/\d/g, d => '₀₁₂₃₄₅₆₇₈₉'[d]);
export const ecrire = (f, brut) => hill(f0(f)).map(k => k + (f0(f)[k] === 1 ? '' : brut ? f0(f)[k] : IND(f0(f)[k]))).join('');
export const texF = f => `\\mathrm{${hill(f0(f)).map(k => k + (f0(f)[k] === 1 ? '' : `_{${f0(f)[k]}}`)).join('')}}`;
export function plus(a, b, s = 1) { const o = { ...f0(a) }, q = f0(b); for (const k in q) { o[k] = (o[k] || 0) + s * q[k]; if (!o[k]) delete o[k]; } return o; }

const leger = s => EL[s].iso.reduce((a, b) => b[2] > a[2] ? b : a); // isotope le plus abondant
export const mono = f => { f = f0(f); let m = 0; for (const k in f) m += f[k] * leger(k)[1]; return m; };
export const nominale = f => { f = f0(f); let m = 0; for (const k in f) m += f[k] * leger(k)[0]; return m; };
export const moyA = s => { const t = EL[s].iso.reduce((a, i) => a + i[2], 0); return EL[s].iso.reduce((a, i) => a + i[1] * i[2], 0) / t; };
export const moyenne = f => { f = f0(f); let m = 0; for (const k in f) m += f[k] * moyA(k); return m; };
/** degré d'insaturation (cycles + liaisons multiples) */
const VAL = { H: 1, Li: 1, F: 1, Na: 1, Cl: 1, K: 1, Br: 1, I: 1, Ag: 1, O: 2, S: 2, Se: 2, Mg: 2, Ca: 2, Zn: 2, N: 3, P: 3, B: 3, C: 4, Si: 4, Sn: 4 };
export const insaturation = f => { f = f0(f); let d = 2; for (const k in f) d += f[k] * ((VAL[k] ?? 2) - 2); return d / 2; };

// --- massif isotopique : convolution, puis regroupement des masses voisines ---
/** fusionne les pics plus proches que tol et oublie ceux sous min */
function regroupe(l, tol, min) {
  l.sort((a, b) => a[0] - b[0]); const o = [];
  for (const [m, p] of l) { const d = o[o.length - 1]; if (d && m - d[0] < tol) { const s = d[1] + p; d[0] = (d[0] * d[1] + m * p) / s; d[1] = s; } else o.push([m, p]); }
  let t = 0; for (const x of o) t = Math.max(t, x[1]); return o.filter(x => x[1] > min * t);
}
const conv = (a, b, tol, min) => { const l = []; for (const x of a) for (const y of b) l.push([x[0] + y[0], x[1] * y[1]]); return regroupe(l, tol, min); };
const cache = new Map();
/**
 * massif d'une formule neutre : [[masse, probabilité]…].
 * tol = 0,3 : un pic par nombre de masse ; tol petit (0,0002) : structure fine.
 */
export function massif(f, { tol = 0.3, min = 1e-7 } = {}) {
  f = f0(f); const cle = ecrire(f, 1) + tol + '/' + min; if (cache.has(cle)) return cache.get(cle);
  let r = [[0, 1]];
  for (const k in f) { // puissance par carrés successifs
    let n = f[k], b = EL[k].iso.map(i => [i[1], i[2]]), t = b.reduce((a, i) => a + i[1], 0); b = b.map(i => [i[0], i[1] / t]);
    let p = null; while (n > 0) { if (n & 1) p = p ? conv(p, b, tol, min) : b; n >>= 1; if (n) b = conv(b, b, tol, min); }
    r = conv(r, p, tol, min);
  }
  if (cache.size > 200) cache.clear(); cache.set(cle, r); return r;
}
/** massif d'un ion : adduit { f: atomes ajoutés (ou retirés), z } → [[m/z, intensité relative (max = 1)]…] */
export function massifIon(f, a = ADDUITS['[M+H]+'], opt) {
  const g = plus(f, a.f || {}), z = Math.abs(a.z), l = massif(a.n ? plus(f0(f), mult(f, a.n - 1)) && plus(mult(f, a.n), a.f || {}) : g, opt), mx = Math.max(...l.map(x => x[1]));
  return l.map(([m, p]) => [(m - a.z * ME) / z, p / mx]);
}
const mult = (f, n) => Object.fromEntries(Object.entries(f0(f)).map(([k, v]) => [k, v * n]));
export const ADDUITS = {
  'M+•': { f: {}, z: 1, t: 'M^{+\\bullet}' }, '[M+H]+': { f: { H: 1 }, z: 1, t: '[M+H]^+' }, '[M+Na]+': { f: { Na: 1 }, z: 1, t: '[M+Na]^+' }, '[M+K]+': { f: { K: 1 }, z: 1, t: '[M+K]^+' },
  '[M+NH4]+': { f: { N: 1, H: 4 }, z: 1, t: '[M+NH_4]^+' }, '[M+2H]2+': { f: { H: 2 }, z: 2, t: '[M+2H]^{2+}' }, '[M+3H]3+': { f: { H: 3 }, z: 3, t: '[M+3H]^{3+}' }, '[2M+H]+': { f: { H: 1 }, z: 1, n: 2, t: '[2M+H]^+' },
  '[M−H]−': { f: { H: -1 }, z: -1, t: '[M-H]^-' }, '[M+Cl]−': { f: { Cl: 1 }, z: -1, t: '[M+Cl]^-' },
};
/** m/z monoisotopique d'un ion */
export const mz = (f, a = ADDUITS['[M+H]+']) => (mono(f) * (a.n || 1) + Object.entries(a.f).reduce((s, [k, n]) => s + n * leger(k)[1], 0) - a.z * ME) / Math.abs(a.z);
/** m/z d'une masse M portant z protons, et l'inverse */
export const mzProtons = (M, z) => M / z + MP;
export const masseDe = (x, z) => z * (x - MP);

// --- forme des pics ---
export const SIG = 2.354820045;
/** profil : somme de gaussiennes de largeur à mi-hauteur dm(m) */
export function profil(pics, x, dm) { let s = 0; for (const [m, i] of pics) { const u = (x - m) * SIG / dm; if (u < 6 && u > -6) s += i * Math.exp(-u * u / 2); } return s; }
/** courbe échantillonnée : [[x, y]…] sur [a, b], avec des points ajoutés au sommet des pics */
export function courbeProfil(pics, a, b, dm, n = 700) {
  const X = Array.from({ length: n + 1 }, (_, k) => a + (b - a) * k / n); if (dm < (b - a) / n * 4) for (const [m] of pics) if (m > a && m < b) for (const u of [-1.6, -1, -0.6, -0.3, 0, 0.3, 0.6, 1, 1.6]) X.push(m + u * dm);
  return X.sort((p, q) => p - q).map(x => [x, profil(pics, x, dm)]);
}
export const ppm = (mes, th) => (mes - th) / th * 1e6;

// --- averagine : composition moyenne d'un résidu de protéine (Senko et al., 1995) ---
export function averagine(M) { const n = M / 111.1254, f = { C: Math.round(4.9384 * n), N: Math.round(1.3577 * n), O: Math.round(1.4773 * n), S: Math.round(0.0417 * n), H: 0 }; for (const k in f) if (!f[k] && k !== 'H') delete f[k]; f.H = Math.max(1, Math.round((M - mono({ ...f, H: 0 })) / EL.H.iso[0][1])); return f; }

/**
 * Formules neutres compatibles avec une masse M à ± tol ppm.
 * Filtres : insaturation entière et positive, rapport H/C, et maxima par élément.
 */
export function chercher(M, tol, maxi = { C: 60, H: 120, N: 10, O: 20, S: 2, P: 1, Cl: 2 }) {
  const d = M * tol * 1e-6, m = Object.fromEntries(Object.keys(maxi).map(k => [k, leger(k)[1]])), out = [], L = ['Cl', 'S', 'P', 'O', 'N'].filter(k => maxi[k]);
  const suite = (i, reste, f) => {
    if (reste < -d) return;
    if (i < L.length) { const k = L[i]; for (let n = 0; n <= maxi[k] && n * m[k] <= reste + d; n++) suite(i + 1, reste - n * m[k], n ? { ...f, [k]: n } : f); return; }
    for (let c = Math.min(maxi.C, Math.floor((reste + d) / m.C)); c >= 1; c--) {
      const r = reste - c * m.C, h = Math.round(r / m.H); if (h > 2 * c + 4 + (f.N || 0) + (f.P || 0)) break; if (h < 0 || Math.abs(r - h * m.H) > d) continue;
      const g = { C: c, ...(h ? { H: h } : {}), ...f }, u = insaturation(g); if (u < 0 || u % 1 || h > maxi.H) continue; out.push({ f: g, m: mono(g), e: ppm(M, mono(g)) });
    }
  };
  suite(0, M, {}); return out.sort((a, b) => Math.abs(a.e) - Math.abs(b.e));
}
/** défaut de masse et énergie de liaison d'un noyau : { dm (u), E (MeV), En (MeV par nucléon) } */
export function liaison(s, A) { const e = EL[s], i = e.iso.find(x => x[0] === A), dm = e.Z * 1.00782503 + (A - e.Z) * 1.00866492 - i[1], E = dm * 931.494; return { dm, E, En: E / A }; }
