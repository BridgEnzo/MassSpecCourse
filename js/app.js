// Masse Visuelle — Copyright (C) 2026 BridgEnzo — SPDX-License-Identifier: AGPL-3.0-only
// Navigation entre chapitres, boucle d'animation
import { $, $$, renderStatic, fitAllMath } from './core.js';
import { initPWA, openInstallHelp } from './pwa.js';
import { initOptions } from './options.js';
import masse from './ch/masse.js';
import isotopes from './ch/isotopes.js';
import charge from './ch/charge.js';
import resolution from './ch/resolution.js';
import vide from './ch/vide.js';
import ei from './ch/ei.js';
import esi from './ch/esi.js';
import maldi from './ch/maldi.js';
import tof from './ch/tof.js';
import secteur from './ch/secteur.js';
import quadripole from './ch/quadripole.js';
import trappe from './ch/trappe.js';
import orbitrap from './ch/orbitrap.js';
import mobilite from './ch/mobilite.js';
import detecteur from './ch/detecteur.js';
import msms from './ch/msms.js';
import fragmentation from './ch/fragmentation.js';
import peptides from './ch/peptides.js';
import lcms from './ch/lcms.js';
import proteomique from './ch/proteomique.js';
import methode from './ch/methode.js';
import formule from './ch/formule.js';
import biblio from './ch/biblio.js';
import { chapterRefs } from './refs.js';
import { ranger, ajuster, arriver, suivreLecture, typo, vitesse, jouer, agrandir, estGrand } from './mep.js';
import { etapes, DESC_D } from './ch/decouvrir.js';
import machine, { decorAccueil } from './ch/machine.js';
import calib from './ch/calib.js';

// parties ajoutées avant le cours : elles ont leur propre code (D1…, A1…), le cours est numéroté à partir de 1
const COURS = [masse, isotopes, charge, resolution, vide, ei, esi, maldi, tof, secteur, quadripole, trappe, orbitrap, mobilite, detecteur, msms, fragmentation, peptides, lcms, proteomique, methode, formule, biblio];
COURS.forEach((c, i) => { c.code = String(i + 1); });
const CH = [...etapes, machine, calib, ...COURS];
let cur = null;
const GROUPS = [
  ['Découvrir', etapes.map(e => e.id), 'Aucun prérequis. Onze expériences, une mission par étape.'],
  ['L\'appareil', ['a-machine', 'a-calib'], 'Niveau licence. Ce qu\'il y a vraiment dans la machine, et comment on la règle.'],
  ['Les bases', ['masse', 'isotopes', 'charge', 'resolution', 'vide'], 'Le cours complet commence ici : chaque équation reliée à son dessin.'],
  ['Fabriquer des ions', ['ei', 'esi', 'maldi']],
  ['Trier les ions', ['tof', 'secteur', 'quadripole', 'trappe', 'orbitrap', 'mobilite']],
  ['Compter les ions', ['detecteur']],
  ['Casser pour comprendre', ['msms', 'fragmentation', 'peptides']],
  ['Mélanges et protéomes', ['lcms', 'proteomique']],
  ['Concevoir', ['methode', 'formule']],
  ['Ressources', ['biblio']],
];
// une phrase par chapitre pour la page d'accueil
const DESC = {
  ...DESC_D,
  'a-machine': 'Source, quadripôle, cellule, orbitrap, pompes : chaque pièce en 3D, avec son rôle.',
  'a-calib': 'Recaler l\'échelle des masses au millionième, comme au laboratoire.',
  masse: 'Unité, isotopes, défaut de masse : ce que l\'on pèse vraiment.',
  isotopes: 'M, M+1, M+2 : compter les carbones, reconnaître Cl et Br.',
  charge: 'Adduits, enveloppes de charges et déconvolution.',
  resolution: 'R, ppm, et combien de formules restent possibles.',
  vide: 'Libre parcours moyen et cascade de pompes.',
  ei: '70 eV, ion moléculaire et section efficace.',
  esi: 'Cône de Taylor, limite de Rayleigh, protéines volantes.',
  maldi: 'Laser et matrice, APCI, APPI : choisir sa source.',
  tof: 'La course des ions, et le miroir qui corrige les départs.',
  secteur: 'Dévier dans un champ magnétique, l\'analyseur historique.',
  quadripole: 'Diagramme de Mathieu : garder une seule masse en vol.',
  trappe: 'Piéger, éjecter, isoler : la boîte à ions.',
  orbitrap: 'Écouter les ions, puis Fourier : la résolution vient du temps.',
  mobilite: 'Trier selon la forme, avant de peser.',
  detecteur: 'D\'un ion à un million d\'électrons ; statistique de comptage.',
  msms: 'Choisir, casser, peser les morceaux : énergie et modes de balayage.',
  fragmentation: 'Clivage alpha, McLafferty, règles de parité et de l\'azote.',
  peptides: 'Ions b et y : lire une séquence dans un spectre.',
  lcms: 'Chromatogramme, courbe d\'étalonnage, étalon interne.',
  proteomique: 'Trypsine, DDA, DIA et taux de fausses découvertes.',
  methode: 'Monter sa propre expérience, étage par étage.',
  formule: 'Du nom de la molécule au spectre, et retour.',
  biblio: 'Manuels, recommandations et articles fondateurs.',
};

// --- dessins : description lue par les lecteurs d'écran ---
// Chaque chapitre donne son aria-label ; à défaut, la légende (.cap) sert de description.
function labelCanvases(root) {
  root.querySelectorAll('canvas').forEach((cv, k) => {
    cv.setAttribute('role', 'img');
    if (cv.hasAttribute('aria-label') || cv.hasAttribute('aria-labelledby')) return;
    const cap = cv.nextElementSibling;
    if (cap && cap.classList.contains('cap')) { if (!cap.id) cap.id = `${root.id}-cap${k}`; cv.setAttribute('aria-labelledby', cap.id); }
  });
}

// --- progression, gardée dans le navigateur ---
const KEY = 'msv.progress';
function prog() { try { return JSON.parse(localStorage.getItem(KEY)) || { last: null, pos: {} }; } catch (e) { return { last: null, pos: {} }; } }
function saveProg(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) { /* navigation privée */ } }
/** part lue d'un chapitre : la position la plus basse atteinte, de 0 à 1 */
function readFrac() { const m = document.documentElement.scrollHeight - innerHeight; return m > 40 ? Math.min(1, scrollY / m) : 1; }
let resumeNext = false;

const HOME = { id: 'accueil', nav: 'Accueil', draw: renderHome, enter() { decorAccueil.enter($('.hero3d', HOME.root)); }, leave: decorAccueil.leave, tick: decorAccueil.tick };
// une mission réussie vaut une étape lue
addEventListener('msv:lu', e => { const p = prog(); p.pos[e.detail] = 1; saveProg(p); });
function renderHome() {
  const p = prog(), root = HOME.root, n = CH.length;
  const st = id => { const f = p.pos[id]; return f == null || f < 0.05 ? '' : f >= 0.85 ? 'lu' : 'commencé'; }; // simple passage : non compté
  const read = CH.filter(c => st(c.id) === 'lu').length, started = CH.filter(c => st(c.id)).length;
  const last = CH.find(c => c.id === p.last), li = CH.indexOf(last);
  const resume = last
    ? `<a class="resume" href="#${last.id}" data-resume><span class="rk">Reprendre là où tu t'es arrêté</span><span class="rt2"><b>${last.code}</b> ${last.nav}</span><span class="rbar"><i style="width:${Math.round((p.pos[last.id] || 0) * 100)}%"></i></span><span class="note">${Math.round((p.pos[last.id] || 0) * 100)} % du chapitre lu</span></a>`
    : `<a class="resume" href="#${CH[0].id}"><span class="rk">Je débute</span><span class="rt2"><b>D1</b> ${CH[0].nav}</span><span class="note">${DESC[CH[0].id]}</span></a>`;
  root.innerHTML = `<div class="home">
    <div class="hero"><div class="herot"><h1 id="h-accueil">Masse Visuelle</h1>
      <p>Comprendre la spectrométrie de masse par l'image, du premier ion jusqu'à la conception de tes propres expériences.</p>
      <p class="hnav"><a href="#a-machine" class="hb">Démonter l'appareil</a><a href="#masse" class="hb">Aller au cours complet</a></p></div><div class="hero3d"></div></div>
    <div class="hgrid">
      ${resume}
      <div class="hstat"><span class="big">${read}<small> / ${n}</small></span><span>chapitres lus</span>
        <span class="rbar"><i style="width:${read / n * 100}%"></i></span>
        <span class="note">${started ? `${started} commencé${started > 1 ? 's' : ''} · ` : ''}progression gardée sur cet appareil</span></div>
    </div>
    <h2 class="plan">Choisir un chapitre</h2>
    ${GROUPS.map(([g, ids, t]) => `<section class="hgroup"><h3>${g}</h3>${t ? `<p class="note">${t}</p>` : ''}<div class="cards">${ids.map(id => {
      const i = CH.findIndex(c => c.id === id); if (i < 0) return ''; const s0 = st(id);
      return `<a class="card ${s0 === 'lu' ? 'done' : s0 ? 'started' : ''}${id === p.last ? ' last' : ''}" href="#${id}"><span class="cn">${CH[i].code}</span><span class="ct">${CH[i].nav}</span><span class="cd">${DESC[id] || ''}</span>${s0 ? `<span class="cs">${s0 === 'lu' ? '✓ lu' : `● ${Math.round(p.pos[id] * 100)} %`}</span>` : ''}</a>`;
    }).join('')}</div></section>`).join('')}
    <div class="hfoot"><button id="h_inst">Installer l'application</button>${started ? '<button id="h_reset">Effacer ma progression</button>' : ''}</div>
    <p class="note mentions">Masse Visuelle © 2026 BridgEnzo. Logiciel libre sous licence <a href="https://www.gnu.org/licenses/agpl-3.0.html" target="_blank" rel="noopener">GNU AGPL v3</a>, sans aucune garantie. <a href="https://github.com/BridgEnzo/MassSpecCourse" target="_blank" rel="noopener">Code source</a></p>
  </div>`;
  root.querySelector('[data-resume]')?.addEventListener('click', () => { resumeNext = true; });
  $('#h_inst', root).onclick = () => openInstallHelp();
  const r = $('#h_reset', root);
  if (r) r.onclick = () => { if (r.dataset.ok) { saveProg({ last: null, pos: {} }); renderHome(); HOME.enter(); } else { r.dataset.ok = 1; r.textContent = 'Confirmer : tout effacer ?'; } };
}

const openMenu = (o) => { $('#panel').hidden = !o; $('#menu').setAttribute('aria-expanded', o); };

function build() {
  const idx = id => CH.findIndex(c => c.id === id);
  $('#panel').innerHTML = `<div class="phome"><a href="#accueil" data-c="accueil">⌂ Accueil : reprendre ou choisir un chapitre</a></div>` + GROUPS.map(([g, ids]) => `<div><h4>${g}</h4>${ids.filter(id => idx(id) >= 0).map(id => `<a href="#${id}" data-c="${id}"><b>${CH[idx(id)].code}</b>${CH[idx(id)].nav}</a>`).join('')}</div>`).join('');
  $('#grand').onclick = () => agrandir(cur.root, !estGrand(cur.root));
  $('#menu').addEventListener('click', e => { e.stopPropagation(); openMenu($('#panel').hidden); });
  $('#panel').addEventListener('click', e => { if (e.target.closest('a')) openMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('#panel')) openMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { openMenu(false); if (cur && cur.root) agrandir(cur.root, false); }
    if (e.target.matches('input,select,textarea')) return;
    const i = CH.indexOf(cur); // −1 sur l'accueil
    if (e.key === 'ArrowRight' && e.altKey && i < CH.length - 1) location.hash = CH[i + 1].id;
    if (e.key === 'ArrowLeft' && e.altKey && i >= 0) location.hash = i ? CH[i - 1].id : 'accueil';
  });
  $('#prev').addEventListener('click', () => { const i = CH.indexOf(cur); if (i > 0) location.hash = CH[i - 1].id; else if (i === 0) location.hash = 'accueil'; });
  $('#next').addEventListener('click', () => { const i = CH.indexOf(cur); if (i < CH.length - 1) location.hash = CH[i + 1].id; });
  const num = html => html.replace(/\{\{ch:([\w-]+)\}\}/g, (_, id) => CH.find(x => x.id === id)?.code ?? '?');
  window.__MSV_CHAPTERS = Object.fromEntries(CH.map((c, i) => [c.id, `${c.code} · ${c.nav}`]));
  $('main').innerHTML = `<section class="chap homeview" id="accueil" aria-labelledby="h-accueil"></section>` + CH.map((c, i) => `<section class="chap${c.full ? ' full' : ''}" id="${c.id}" aria-labelledby="h-${c.id}">${num(c.html)}
    <div class="next txt-next">${i ? `<a href="#${CH[i - 1].id}">← ${CH[i - 1].code} · ${CH[i - 1].nav}</a>` : '<span></span>'}${i < CH.length - 1 ? `<a href="#${CH[i + 1].id}">${CH[i + 1].code} · ${CH[i + 1].nav} →</a>` : '<span></span>'}</div></section>`).join('');
  HOME.root = document.getElementById('accueil');
  CH.forEach(c => {
    const root = document.getElementById(c.id);
    const h = root.querySelector('.txt h2'); if (h) h.id = 'h-' + c.id;
    // déplace la navigation bas de page dans la colonne de texte
    const nx = root.querySelector('.txt-next'), tx = root.querySelector('.txt');
    if (tx) tx.insertAdjacentHTML('beforeend', chapterRefs(c.id));
    if (nx && tx) tx.appendChild(nx);
    c.root = root;
    ranger(root); typo(root);
    c.init(root);
    labelCanvases(root);
    c.ready = false;
  });
}

function show() {
  const id = (location.hash || '').slice(1).split('?')[0];
  const c = CH.find(x => x.id === id) || HOME; // adresse vide ou inconnue : page d'accueil
  if (cur === c) return;
  if (cur && cur.root) agrandir(cur.root, false);
  if (cur && cur.leave) cur.leave();
  cur = c;
  $$('.chap').forEach(s => s.classList.toggle('on', s.id === c.id));
  $$('#panel a').forEach(a => a.classList.toggle('on', a.dataset.c === c.id));
  const i = CH.indexOf(c);
  if (c === HOME) {
    $('#grand').hidden = true; $('#curn').textContent = '⌂'; $('#curt').textContent = 'Accueil';
    $('#prev').disabled = true; $('#next').disabled = false;
    $('#progbar').style.width = '0';
    document.title = 'Masse Visuelle — cours interactif';
    openMenu(false); window.scrollTo(0, 0); renderHome(); HOME.enter();
    return;
  }
  $('#grand').hidden = !c.root.querySelector('.viz');
  $('#curn').textContent = c.code; $('#curt').textContent = c.nav;
  $('#prev').disabled = false; $('#next').disabled = i === CH.length - 1;
  $('#progbar').style.width = ((i + 1) / CH.length * 100) + '%';
  document.title = `${c.nav} — Masse Visuelle`;
  openMenu(false);
  if (!c.ready) { renderStatic(c.root); c.ready = true; }
  window.scrollTo(0, 0);
  if (c.enter) c.enter();
  ajuster(c.root); arriver(c.root); ajuster(c.root);
  c.draw();
  requestAnimationFrame(() => { fitAllMath(c.root); redim(); });
  const p = prog(); p.last = c.id; if (p.pos[c.id] == null) p.pos[c.id] = 0; saveProg(p);
  if (resumeNext) { // « Reprendre » : retour à la dernière position de lecture
    resumeNext = false;
    const f = p.pos[c.id] || 0;
    setTimeout(() => window.scrollTo(0, f * (document.documentElement.scrollHeight - innerHeight)), 250);
  }
}
/** remet les dessins à la bonne taille */
function redim() { if (!cur || cur === HOME) return; ajuster(cur.root); cur.draw(); fitAllMath(cur.root); }
/** mémorise la position de lecture (la plus basse atteinte) */
let saveT = null;
function trackScroll() {
  if (!cur || cur === HOME || saveT) return;
  saveT = setTimeout(() => {
    saveT = null; if (!cur || cur === HOME) return;
    const p = prog(); p.last = cur.id; p.pos[cur.id] = Math.max(p.pos[cur.id] || 0, readFrac()); saveProg(p);
  }, 400);
}

function start() {
  build();
  initPWA();
  initOptions($('#panel'), () => { if (cur && cur !== HOME) cur.draw(); });
  $('#panel').insertAdjacentHTML('beforeend', '<div class="instp"><button id="instp">Installer l\'application (icône, hors connexion)</button></div>');
  $('#instp').onclick = e => { e.stopPropagation(); openMenu(false); openInstallHelp(); };
  show();
  window.addEventListener('hashchange', show);
  window.addEventListener('scroll', trackScroll, { passive: true });
  window.addEventListener('scroll', () => cur && cur !== HOME && suivreLecture(cur.root), { passive: true });
  // les polices de KaTeX peuvent arriver après la première mesure des formules : on remesure
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => { if (cur && cur !== HOME) fitAllMath(cur.root); });
  let largeur = 0; new ResizeObserver(() => { const w = $('main').clientWidth; if (w === largeur) return; largeur = w; redim(); }).observe($('main'));
  addEventListener('resize', redim); addEventListener('msv:taille', redim);
  let enAttente = false; addEventListener('msv:live', () => { if (enAttente) return; enAttente = true; requestAnimationFrame(() => { enAttente = false; if (cur && cur !== HOME) { ajuster(cur.root); cur.draw(); } }); });
  // un dessin qui apparaît ou disparaît (spectre INEPT, onglets des cohérences) : on refait la répartition
  const mo = new MutationObserver(() => requestAnimationFrame(redim)); document.querySelectorAll('.fig:not(.plein)').forEach(f => mo.observe(f, { subtree: true, attributes: true, attributeFilter: ['hidden'] }));
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => cur && cur !== HOME && cur.draw());
  let last = performance.now(), tj = 0;
  const loop = now => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (cur && cur.tick) cur.tick(dt * (cur === HOME ? 1 : vitesse()), dt);
    if (cur && cur.root && cur !== HOME && now - tj > 250) { tj = now; jouer(cur.root); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
const wait = (n = 0) => (window.katex || n > 40) ? start() : setTimeout(() => wait(n + 1), 100);
wait();
window.__MSV = { CH, tick: dt => cur && cur.tick && cur.tick(dt) }; // pour les tests
