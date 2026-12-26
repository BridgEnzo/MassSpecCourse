// =====================================================================
//  Physique des ions : vide, temps de vol, secteur, quadripôle, trappe,
//  orbitrap, FT-ICR, mobilité, collisions, électrospray, détection.
//  Unités SI à l'intérieur ; m en u, tensions en V, z en nombre de charges.
// =====================================================================
export const E0 = 1.602176634e-19, U0 = 1.66053907e-27, KB = 1.380649e-23, EPS0 = 8.8541878128e-12, NAV = 6.02214076e23;
const TAU = 2 * Math.PI;

/** vitesse (m/s) après une accélération par V volts */
export const vitesseIon = (m, z, V) => Math.sqrt(2 * z * E0 * V / (m * U0));
/** libre parcours moyen (m) : pression en mbar, section en Å², température en K */
export const libreParcours = (p, s = 40, T = 298) => KB * T / (Math.SQRT2 * p * 100 * s * 1e-20);
/** fraction d'ions qui parcourt L (m) sans collision */
export const survie = (L, l) => Math.exp(-L / l);

// --- temps de vol ---
export const tof = (mz, V, L) => L / vitesseIon(mz, 1, V);
/** temps total (s) dans un TOF à réflectron simple : L libre (m), miroir de profondeur d (m) et tension Vr. dE : écart relatif d'énergie */
export function tofReflectron(mz, V, L, d, Vr, dE = 0) { const U = V * (1 + dE), v = vitesseIon(mz, 1, U), a = E0 * Vr / d / (mz * U0); return L / v + 2 * v / a; }
/** profondeur de miroir (en V/m) qui annule la dispersion au premier ordre : L = 4·x, x = pénétration */
export const champReflectron = (V, L) => 4 * V / L;

// --- secteur magnétique ---
export const rayon = (mz, V, B) => Math.sqrt(2 * V * mz * U0 / E0) / B;
export const mzSecteur = (r, V, B) => B * B * r * r * E0 / (2 * V * U0);

// --- quadripôle : a = 8eU/(m r₀² Ω²), q = 4eV/(m r₀² Ω²) (U continu, V amplitude RF, pôle-masse) ---
export const mathieu = (mz, U, V, r0, f) => { const k = E0 / (mz * U0 * r0 * r0 * (TAU * f) ** 2); return { a: 8 * U * k, q: 4 * V * k }; };
/** trace de la matrice de transfert sur une période (ξ : 0 → π) : stable si |trace| < 2 */
export function traceMathieu(a, q, N = 120) {
  const h = Math.PI / N; let A = [1, 0], B = [0, 1]; const f = (x, y) => -(a - 2 * q * Math.cos(2 * x)) * y;
  const pas = (Y, x) => { const [y, v] = Y, k1 = v, l1 = f(x, y), k2 = v + h / 2 * l1, l2 = f(x + h / 2, y + h / 2 * k1), k3 = v + h / 2 * l2, l3 = f(x + h / 2, y + h / 2 * k2), k4 = v + h * l3, l4 = f(x + h, y + h * k3); return [y + h / 6 * (k1 + 2 * k2 + 2 * k3 + k4), v + h / 6 * (l1 + 2 * l2 + 2 * l3 + l4)]; };
  for (let k = 0; k < N; k++) { A = pas(A, k * h); B = pas(B, k * h); } return A[0] + B[1];
}
/** stable en x (a, q) et en y (−a, −q) */
export const stable = (a, q) => Math.abs(traceMathieu(a, q)) < 2 && Math.abs(traceMathieu(-a, q)) < 2;
export const stableX = (a, q) => Math.abs(traceMathieu(a, q)) < 2;
export const QMAX = 0.908046, APEX = { a: 0.236994, q: 0.705996 };
/** frontière du premier domaine : a en fonction de q (deux branches) */
const A0 = q => q * q / 2 - 7 * q ** 4 / 128 + 29 * q ** 6 / 2304 - 68687 * q ** 8 / 18874368, B1 = q => 1 - q - q * q / 8 + q ** 3 / 64 - q ** 4 / 1536 - 11 * q ** 5 / 36864;
export const frontiere = q => Math.max(0, Math.min(A0(q), B1(q)));
/** trajectoire dans un quadripôle : ξ = Ωt/2 ; renvoie [[ξ, x, y]…], s'arrête si |x| ou |y| > 1 (choc sur une barre) */
export function trajet(a, q, { x = 0.12, y = 0.12, vx = 0, vy = 0, tours = 40, ph = 0, pas = 24 } = {}) {
  const h = Math.PI / pas, out = [[0, x, y]]; let xi = ph, ok = true; const N = tours * pas;
  for (let k = 0; k < N; k++) { // Verlet à vitesse, assez fin (24 pas par période RF)
    const c = a - 2 * q * Math.cos(2 * xi), ax = -c * x, ay = c * y; x += vx * h + ax * h * h / 2; y += vy * h + ay * h * h / 2; xi += h;
    const c2 = a - 2 * q * Math.cos(2 * xi); vx += (ax - c2 * x) * h / 2; vy += (ay + c2 * y) * h / 2; out.push([xi - ph, x, y]); if (Math.abs(x) > 1 || Math.abs(y) > 1) { ok = false; break; }
  }
  out.ok = ok; return out;
}
/** β d'après la trace (fréquence séculaire = βΩ/2) */
export const beta = (a, q) => { const t = traceMathieu(a, q, 200); return Math.abs(t) < 2 ? Math.acos(t / 2) / Math.PI : NaN; };

// --- trappe à ions 3D (Paul) : q_z = 8eV / (m (r₀² + 2z₀²) Ω²) ---
export const qz = (mz, V, r0, z0, f) => 8 * E0 * V / (mz * U0 * (r0 * r0 + 2 * z0 * z0) * (TAU * f) ** 2);
/** plus petit m/z gardé : celui dont q_z = 0,908 */
export const coupure = (V, r0, z0, f) => 8 * E0 * V / (QMAX * U0 * (r0 * r0 + 2 * z0 * z0) * (TAU * f) ** 2);

// --- transformée de Fourier : orbitrap et FT-ICR ---
/** fréquence axiale (Hz) ; k : courbure du champ (V/m²) */
export const fOrbitrap = (mz, k) => Math.sqrt(E0 * k / (mz * U0)) / TAU;
export const fICR = (mz, B) => E0 * B / (mz * U0) / TAU;
/** pouvoir de résolution (largeur à mi-hauteur, module) d'un signal de durée T non amorti */
export const resFT = (f, T, ordre) => f * T / 1.207 / ordre; // ordre 2 : orbitrap (m ∝ 1/f²) ; 1 : FT-ICR

// --- mobilité ionique ---
/** K (m²/V/s) par l'équation de Mason et Schamp ; ccs en Å², gaz en u, p en mbar */
export const mobilite = (m, z, ccs, { gaz = 28.0134, T = 298, p = 4 } = {}) => { const mu = m * gaz / (m + gaz) * U0, N = p * 100 / (KB * T); return 3 * z * E0 / (16 * N) * Math.sqrt(TAU / (mu * KB * T)) / (ccs * 1e-20); };
export const resIMS = (z, V, T = 298) => Math.sqrt(z * E0 * V / (16 * KB * T * Math.LN2)); // limite de diffusion

// --- collisions (CID) ---
/** énergie disponible dans le centre de masse */
export const ecom = (Elab, m, g) => Elab * g / (m + g);
/** constante de vitesse RRK (s⁻¹) : E énergie interne, E0 seuil (eV), s oscillateurs effectifs */
export const rrk = (E, Es, s, nu = 1e13) => E > Es ? nu * (1 - Es / E) ** (s - 1) : 0;
/** fraction de précurseurs fragmentés en un temps t (s) pour une énergie interne moyenne E, étalée (gaussienne) */
export function fragmente(E, Es, s, t = 1e-4, larg = 0.12) { let a = 0, b = 0; for (let k = -12; k <= 12; k++) { const u = k / 4, w = Math.exp(-u * u / 2), e = E * (1 + larg * u); a += w * (1 - Math.exp(-rrk(e, Es, s) * t)); b += w; } return a / b; }

// --- électrospray ---
/** charge maximale d'une goutte (nombre de charges élémentaires) : limite de Rayleigh ; r en m, gamma en N/m */
export const rayleigh = (r, g = 0.059) => 8 * Math.PI * Math.sqrt(EPS0 * g * r ** 3) / E0;
/** tension d'amorçage (V) d'un capillaire de rayon rc (m) à la distance d (m) */
export const amorcage = (rc, d, g = 0.0226) => Math.sqrt(rc * g * Math.cos(49.3 * Math.PI / 180) / (2 * EPS0)) * Math.log(4 * d / rc);

// --- impact électronique : forme du modèle BEB (Kim et Rudd, 1994), une seule orbitale, maximum ramené à 1 ---
const beb = (E, I, u = 3.5) => { const t = E / I; return t <= 1 ? 0 : (Math.log(t) / 2 * (1 - 1 / t ** 2) + 1 - 1 / t - Math.log(t) / (t + 1)) / (t + u + 1); };
let mxBEB = 0; for (let t = 1; t < 30; t += 0.05) mxBEB = Math.max(mxBEB, beb(t, 1));
export const sectionEI = (E, I) => beb(E, I) / mxBEB;

// --- détection ---
export const gain = (d, n) => d ** n;
/** tirage de Poisson */
export function poisson(l, rnd = Math.random) { if (l > 60) { const g = Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd()); return Math.max(0, Math.round(l + Math.sqrt(l) * g)); } let k = 0, p = Math.exp(-l), s = p; const u = rnd(); while (u > s && k < 400) { k++; p *= l / k; s += p; } return k; }
/** générateur pseudo-aléatoire reproductible */
export function alea(g = 1) { return () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
