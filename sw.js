// Généré par tools/precache.mjs : ne pas modifier à la main.
const VERSION = '5998bdc7d7ee';
const PRECACHE = [
  "./",
  "./css/aimant.css",
  "./css/app.css",
  "./icons/apple-touch-icon.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/icon-maskable.svg",
  "./icons/icon.svg",
  "./index.html",
  "./js/app.js",
  "./js/appareil/pieces.js",
  "./js/ch/biblio.js",
  "./js/ch/calib.js",
  "./js/ch/charge.js",
  "./js/ch/decouvrir.js",
  "./js/ch/detecteur.js",
  "./js/ch/ei.js",
  "./js/ch/esi.js",
  "./js/ch/formule.js",
  "./js/ch/fragmentation.js",
  "./js/ch/isotopes.js",
  "./js/ch/lcms.js",
  "./js/ch/machine.js",
  "./js/ch/maldi.js",
  "./js/ch/masse.js",
  "./js/ch/methode.js",
  "./js/ch/mobilite.js",
  "./js/ch/msms.js",
  "./js/ch/orbitrap.js",
  "./js/ch/peptides.js",
  "./js/ch/proteomique.js",
  "./js/ch/quadripole.js",
  "./js/ch/resolution.js",
  "./js/ch/secteur.js",
  "./js/ch/tof.js",
  "./js/ch/trappe.js",
  "./js/ch/vide.js",
  "./js/core.js",
  "./js/decouvrir/geometrie.js",
  "./js/decouvrir/molecules.js",
  "./js/decouvrir/monde.js",
  "./js/decouvrir/outils.js",
  "./js/decouvrir/scenes-chimie.js",
  "./js/decouvrir/scenes-ions.js",
  "./js/mep.js",
  "./js/moteur/calib.js",
  "./js/moteur/chimie.js",
  "./js/moteur/ei.js",
  "./js/moteur/elements.js",
  "./js/moteur/ions.js",
  "./js/moteur/methode.js",
  "./js/moteur/msms.js",
  "./js/moteur/peptide.js",
  "./js/options.js",
  "./js/pwa.js",
  "./js/refs.js",
  "./js/seqedit.js",
  "./js/spectre.js",
  "./manifest.webmanifest",
  "./vendor/barlow/barlow-latin-400-normal.woff2",
  "./vendor/barlow/barlow-latin-600-normal.woff2",
  "./vendor/barlow/barlow-semi-condensed-latin-600-normal.woff2",
  "./vendor/katex/contrib/auto-render.min.js",
  "./vendor/katex/fonts/KaTeX_AMS-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_Main-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2",
  "./vendor/katex/fonts/KaTeX_Math-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2",
  "./vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Script-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size1-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size2-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size3-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Size4-Regular.woff2",
  "./vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2",
  "./vendor/katex/katex.min.css",
  "./vendor/katex/katex.min.js",
  "./vendor/three/three.module.min.js"
];
// ---- fin de la partie générée ----
// Service worker : l'application fonctionne hors connexion après la première visite.
// Stratégie : tout est mis en cache à l'installation (cache versionné par empreinte du contenu) ;
// les requêtes sont servies depuis le cache, sinon par le réseau.
const CACHE = 'msv-' + VERSION;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE)));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('msv-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// la page demande l'activation quand l'utilisateur accepte la mise à jour
self.addEventListener('message', e => { if (e.data === 'activer') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => hit || fetch(req).then(res => {
      if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match('./')))
  );
});
