import { REFS, BY_CHAPTER, cite } from '../refs.js';
// page « Bibliographie » : manuels commentés, ressources gratuites, articles fondateurs (chronologiques)
let R;
export default {
  id: 'biblio', nav: 'Bibliographie', full: true,
  html: String.raw`<div class="txt"><h2>Bibliographie</h2>
<p>Les ouvrages et articles sur lesquels s'appuie ce cours. Chaque chapitre se termine par ses propres références ; cette page les rassemble, avec un mot sur l'usage de chacune. Les liens DOI mènent à la version de l'éditeur (souvent accessible via une bibliothèque universitaire).</p>
<div id="bib-body"></div></div>`,
  init(root) {
    R = root; const noms = window.__MSV_CHAPTERS || {}, ou = k => Object.entries(BY_CHAPTER).filter(([, q]) => q.includes(k)).map(([id]) => id), item = k => { const u = ou(k); return `<li>${cite(k, true)}<br>${u.length ? `<span class="ru">chapitres : ${u.map(id => `<a href="#${id}">${noms[id] || id}</a>`).join(', ')}</span>` : ''}</li>`; };
    const livres = Object.keys(REFS).filter(k => REFS[k].type === 'livre' && !REFS[k].fr), art = Object.keys(REFS).filter(k => REFS[k].type === 'article').sort((a, b) => REFS[a].y - REFS[b].y);
    R.querySelector('#bib-body').innerHTML = `
<h3>Par où commencer ?</h3>
<table class="t"><tr><th>si tu veux…</th><th>lis</th></tr>
<tr><td>un manuel complet et récent</td><td>Gross, <i>Mass Spectrometry: A Textbook</i></td></tr>
<tr><td>un manuel en français, avec exercices</td><td>de Hoffmann &amp; Stroobant, <i>Spectrométrie de masse</i></td></tr>
<tr><td>lire les spectres d'ionisation électronique</td><td>McLafferty &amp; Tureček, <i>Interpretation of Mass Spectra</i></td></tr>
<tr><td>séquencer un peptide à la main</td><td>Steen &amp; Mann (2004)</td></tr>
<tr><td>le bon mot pour chaque chose</td><td>Murray et coll., recommandations IUPAC (2013)</td></tr></table>
<h3>Manuels</h3><ol class="bib">${livres.map(item).join('')}</ol>
<h3>En français</h3><ol class="bib">${item('hoffmannFr')}</ol>
<h3>Articles (ordre chronologique)</h3><ol class="bib">${art.map(item).join('')}</ol>
<h3>Citer cette application</h3>
<p class="note">Masse Visuelle — cours interactif de spectrométrie de masse (logiciel libre, licence GNU AGPL v3 ; <a href="https://github.com/BridgEnzo/MassSpecCourse" target="_blank" rel="noopener">code source</a>), ${new Date().getFullYear()}. Masses isotopiques : évaluations NIST et IUPAC. Les simulations reposent sur les modèles décrits dans les références ci-dessus.</p>`;
  },
  draw() {},
};
