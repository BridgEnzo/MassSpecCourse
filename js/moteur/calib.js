// Calibration d'un temps de vol : erreurs en ppm, décomposées sur trois formes (référence m/z 600).
export const FORMES = [() => 1, m => Math.sqrt(600 / m), m => Math.sqrt(m / 600)];
export const erreur = (m, k) => k.reduce((s, a, i) => s + a * FORMES[i](m), 0);
/** moindres carrés : pts = [[m, erreur]…], n formes → coefficients (équations normales, pivot de Gauss) */
export function ajuste(pts, n = 2) {
  const A = Array.from({ length: n }, (_, i) => [...Array.from({ length: n }, (_, j) => pts.reduce((s, [m]) => s + FORMES[i](m) * FORMES[j](m), 0)), pts.reduce((s, [m, e]) => s + FORMES[i](m) * e, 0)]);
  for (let i = 0; i < n; i++) { let p = i; for (let k = i + 1; k < n; k++) if (Math.abs(A[k][i]) > Math.abs(A[p][i])) p = k; [A[i], A[p]] = [A[p], A[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = A[k][i] / A[i][i]; for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j]; } }
  return A.map((r, i) => r[n] / r[i]);
}
