// =====================================================================
//  Le monde en 3D (three.js) : lumière, caméra, flèches, molécules.
//  Chaque scène ajoute ses propres groupes avec groupe(nom, fabrique).
// =====================================================================
import * as T from '../../vendor/three/three.module.min.js';
export { T };
export const COUL = { mag: '#c4b1ff', fond: '#122441', encre: '#f3efe4', sourd: '#b3c3da', corail: '#ff7f5e', cuivre: '#e6a673', ciel: '#8ed6ea', mousse: '#b9d98c' };
const V = p => new T.Vector3(...p);
const HAUT = new T.Vector3(0, 1, 0), v3 = new T.Vector3();
export const M = { ec: 0, ok: false, groupes: {} };
let rendu, scene, cam, hote;
export const cible = { az: 0.5, el: 0.25, d: 7, x: 0, y: 0, l: 3, h: 3 }, vue = { ...cible };

export function fleche(coul, r, tete = 2.6) { // flèche orientable, longueur variable
  const g = new T.Group(), mat = new T.MeshStandardMaterial({ color: coul, roughness: 0.35, metalness: 0.1 });
  const c = new T.Mesh(new T.CylinderGeometry(r, r, 1, 20), mat), p = new T.Mesh(new T.ConeGeometry(r * tete, r * tete * 2.4, 24), mat);
  g.add(c, p); g.mat = mat;
  g.vers = (vec, L = 1) => {
    const w = V(vec), n = w.length() * L; g.visible = n > 0.03; if (!g.visible) return;
    const h = Math.min(r * tete * 2.4, n * 0.6); c.scale.set(1, n - h * 0.9, 1); c.position.y = (n - h * 0.9) / 2;
    p.position.y = n - h / 2; p.scale.setScalar(h / (r * tete * 2.4)); g.quaternion.setFromUnitVectors(HAUT, w.normalize());
  };
  return g;
}
/** crée le rendu une seule fois ; le même canvas passe d'une page à l'autre */
export function creer() {
  if (M.vu) return M.ok; M.vu = true;
  const canvas = M.canvas = document.createElement('canvas'); canvas.className = 'gl'; canvas.setAttribute('role', 'img');
  try { rendu = new T.WebGLRenderer({ canvas, antialias: true, alpha: true }); } catch (e) { return false; }
  rendu.setPixelRatio(Math.min(2, devicePixelRatio || 1)); rendu.toneMapping = T.ACESFilmicToneMapping; rendu.toneMappingExposure = 1.15;
  scene = new T.Scene(); cam = new T.PerspectiveCamera(32, 1, 0.1, 60);
  // petit studio lumineux, pour les reflets du métal et du verre
  const st = new T.Scene(), pan = (x, y, z, sx, sy, i, c = '#fff') => { const p = new T.Mesh(new T.PlaneGeometry(sx, sy), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); p.position.set(x, y, z); p.lookAt(0, 0, 0); st.add(p); };
  st.add(new T.Mesh(new T.BoxGeometry(20, 20, 20), new T.MeshBasicMaterial({ color: '#24406a', side: T.BackSide })));
  pan(-6, 5, 5, 5, 6, 9); pan(7, 2, 3, 2, 8, 5, '#ffe2c4'); pan(0, 9, 0, 9, 4, 5); pan(3, -3, 8, 6, 1.5, 2, '#9fe0e8');
  const pm = new T.PMREMGenerator(rendu); scene.environment = M.env = pm.fromScene(st, 0.03).texture; M.scn = scene;
  const l = new T.DirectionalLight('#fff4e4', 2.2); l.position.set(-4, 6, 6); scene.add(l);
  M.groupes.mol = new T.Group(); scene.add(M.groupes.mol); const G = M.groupes;
  // orientation au doigt ; un appui bref = choisir un atome
  let d = null;
  canvas.addEventListener('pointerdown', e => { d = [e.clientX, e.clientY, cible.az, cible.el, 0]; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => { if (!d) return; const x = e.clientX - d[0], y = e.clientY - d[1]; d[4] = Math.max(d[4], Math.hypot(x, y)); const L = cible.libre ? 99 : 0.95; cible.az = Math.max(-L, Math.min(L, d[2] - x * 0.008)); cible.el = Math.max(-0.5, Math.min(1.35, d[3] + y * 0.008)); });
  canvas.addEventListener('pointerup', e => { if (d && d[4] < 6 && (M.clic || M.surAtome)) { const r = canvas.getBoundingClientRect(), rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam); if (M.clic) { M.clic(rc); d = null; return; } const h = rc.intersectObjects(G.mol.children, true).find(o => o.object.userData.h != null); if (h) M.surAtome(h.object.userData.h); } d = null; });
  canvas.addEventListener('pointercancel', () => { d = null; });
  return M.ok = true;
}
/** montre seulement les groupes nommés et place la caméra. l, h : largeur et hauteur à cadrer */
export function plateau(noms, c) {
  if (!M.ok) return;
  for (const n in M.groupes) M.groupes[n].visible = noms.includes(n);
  M.scn = scene; M.ec = 0; M.clic = null; M.surAtome = null; Object.assign(cible, { libre: false, x: 0, y: 0, l: 3, h: 3 }, c);
  if (Math.abs(vue.az - cible.az) > 6) vue.az = cible.az;
}
/** groupe de la scène, fabriqué à la première demande */
export function groupe(nom, f) { if (!M.ok) return null; if (!M.groupes[nom]) { const g = M.groupes[nom] = new T.Group(); scene.add(g); f(g); } return M.groupes[nom]; }
export const matiere = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: 0.35, ...o });
/** ligne lumineuse de longueur variable : .pose([[x, y, z]…]) */
export function ligne(coul, n = 600, op = 0.85) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 3), 3)); const l = new T.Line(g, new T.LineBasicMaterial({ color: coul, transparent: true, opacity: op })); l.frustumCulled = false; l.pose = p => { const a = g.attributes.position, k = Math.min(n, p.length); for (let i = 0; i < k; i++) a.setXYZ(i, ...p[p.length - k + i]); a.needsUpdate = true; g.setDrawRange(0, k); }; l.pose([]); return l; }
const EL = { H: ['#f6f3ea', 0.27], C: ['#3b4547', 0.4], O: ['#e8553d', 0.38], N: ['#4f86d9', 0.38], Cl: ['#6fcf6a', 0.46], Br: ['#b5583a', 0.5], S: ['#e8c74a', 0.46] };
/** liste : [{ mol, x, sel, nuage }] ; sel(i) dit si l'hydrogène i est choisi */
export function molecules(liste) {
  if (!M.ok) return []; const G = M.groupes.mol; G.clear(); M.H = [];
  return liste.map(({ mol, x = 0, e = 1, garde = () => true }) => { // garde(i) : ne dessiner qu'une partie des atomes
    const g = new T.Group(); g.position.x = x; g.scale.setScalar(e); G.add(g);
    const P = mol.at.map(a => new T.Vector3(a[1], a[2], a[3]));
    mol.at.forEach(([s], i) => { if (!garde(i)) return;
      const [c, r] = EL[s], o = new T.Mesh(new T.SphereGeometry(r, 28, 20), new T.MeshStandardMaterial({ color: c, roughness: 0.35 })); o.position.copy(P[i]); g.add(o);
      if (s === 'H') { o.userData.h = i; const n = new T.Mesh(new T.SphereGeometry(1, 28, 20), new T.MeshStandardMaterial({ color: COUL.ciel, transparent: true, opacity: 0.2, depthWrite: false, roughness: 0.6 })); n.position.copy(P[i]); n.visible = false; g.add(n); M.H.push({ i, o, n, mol }); }
    });
    for (const [a, b, k] of mol.li) if (garde(a) && garde(b)) for (let j = 0; j < k; j++) {
      const d = P[b].clone().sub(P[a]), L = d.length(), o = new T.Mesh(new T.CylinderGeometry(k > 1 ? 0.065 : 0.095, k > 1 ? 0.065 : 0.095, L, 14), new T.MeshStandardMaterial({ color: '#c5cfca', roughness: 0.4 }));
      o.position.copy(P[a]).addScaledVector(d, 0.5); if (k > 1) o.position.y += (j - 0.5) * 0.24; o.quaternion.setFromUnitVectors(HAUT, d.clone().normalize()); g.add(o);
    }
    return g;
  });
}
export function eclaire(sel, nuage) { // sel(i) → vrai si choisi ; nuage(i) → rayon ou 0
  (M.H || []).forEach(({ i, o, n }) => { const s = sel && sel(i); o.material.color.set(s ? COUL.corail : EL.H[0]); o.material.emissive.set(s ? '#7a2412' : '#000'); const r = nuage ? nuage(i) : 0; n.visible = r > 0; if (r) n.scale.setScalar(r); });
}
export function dessine(dt) {
  if (!M.ok || !hote.clientWidth || !hote.clientHeight) return;
  const w = hote.clientWidth, h = hote.clientHeight, k = 1 - Math.exp(-dt * 6);
  if (M.w !== w || M.h !== h) { rendu.setSize(w, h, false); M.w = w; M.h = h; cam.aspect = w / h; cam.updateProjectionMatrix(); }
  const t = Math.tan(cam.fov * Math.PI / 360), d = Math.max(cible.h / 2 / t, cible.l / 2 / t / cam.aspect) + 1; cible.d = d;
  for (const n of ['az', 'el', 'd', 'x', 'y']) vue[n] += (cible[n] - vue[n]) * k;
  const az = vue.az * (1 - M.ec), el = vue.el * (1 - M.ec); // en vue éclatée la caméra est de face, et ce sont les pièces qui tournent
  cam.position.set(vue.x + vue.d * Math.sin(az) * Math.cos(el), vue.y + vue.d * Math.sin(el), vue.d * Math.cos(az) * Math.cos(el)); cam.lookAt(vue.x, vue.y, 0);
  rendu.render(M.scn, cam);
}
export const coupeVue = () => Object.assign(vue, { az: cible.az, el: cible.el, y: cible.y, x: cible.x });
/** branche la vue 3D dans la page affichée */
export function accroche(h, legende) { if (!creer()) { h.classList.add('sans3d'); return false; } hote = h; M.w = 0; h.prepend(M.canvas); M.canvas.setAttribute('aria-label', legende); return true; }
/** position à l'écran (pixels) d'un point three */
export function ecran(p) { v3.copy(p).project(cam); return [(v3.x + 1) / 2 * hote.clientWidth, (1 - v3.y) / 2 * hote.clientHeight]; }
/** lumière commune aux autres scènes */
export function nouvelleScene() { const s = new T.Scene(); s.environment = M.env; const l = new T.DirectionalLight('#fff4e4', 2.2); l.position.set(-4, 6, 6); s.add(l); return s; }
