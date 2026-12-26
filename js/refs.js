// =====================================================================
//  Références bibliographiques. Les 28 notices d'articles (auteurs, année, revue,
//  volume, pages, DOI) ont été contrôlées le 26/12/2026 : 25 sur Crossref ;
//  comisarow1974, roepstorff1984 et gabelica2019 sur d'autres catalogues.
//  Manuels : seul hoffmannFr a été contrôlé (éditeur) ; les ISBN des autres sont à vérifier.
// =====================================================================
export const REFS = {
  // ---------------- manuels ----------------
  gross: { type: 'livre', a: 'Gross, J. H.', y: 2017, t: 'Mass Spectrometry: A Textbook', ed: '3ᵉ éd., Springer, Cham', isbn: '978-3-319-54397-0', note: 'Le manuel de référence : toutes les sources, tous les analyseurs, beaucoup de spectres.' },
  hoffmann: { type: 'livre', a: 'de Hoffmann, E. & Stroobant, V.', y: 2007, t: 'Mass Spectrometry: Principles and Applications', ed: '3ᵉ éd., John Wiley & Sons, Chichester', isbn: '978-0-470-03310-4', note: 'Physique des analyseurs et applications, avec exercices.' },
  mclafferty: { type: 'livre', a: 'McLafferty, F. W. & Tureček, F.', y: 1993, t: 'Interpretation of Mass Spectra', ed: '4ᵉ éd., University Science Books, Mill Valley', isbn: '978-0-935702-25-5', note: 'La méthode pour lire un spectre d’ionisation électronique.' },
  hoffmannFr: { type: 'livre', fr: 1, a: 'de Hoffmann, E. & Stroobant, V.', y: 2005, t: 'Spectrométrie de masse : cours et exercices corrigés', ed: '3ᵉ éd., Dunod, Paris (coll. Sciences Sup)', isbn: '978-2-10-049449-1', note: 'Le manuel de référence en français.' },
  // ---------------- articles ----------------
  dempster1918: { type: 'article', a: "Dempster, A. J.", y: 1918, t: "A new method of positive ray analysis", j: "Physical Review", v: "11", p: "316–325", doi: "10.1103/PhysRev.11.316", note: "Premier spectromètre à secteur magnétique de 180°." },
  aston1919: { type: 'article', a: "Aston, F. W.", y: 1919, t: "A positive ray spectrograph", j: "Philosophical Magazine", v: "38", p: "707–714", doi: "10.1080/14786441208636004", note: "Le spectrographe qui a révélé les isotopes de presque tous les éléments." },
  paul1953: { type: 'article', a: "Paul, W. & Steinwedel, H.", y: 1953, t: "Ein neues Massenspektrometer ohne Magnetfeld", j: "Zeitschrift für Naturforschung A", v: "8", p: "448–450", doi: "10.1515/zna-1953-0710", note: "Le filtre quadripolaire." },
  wiley1955: { type: 'article', a: "Wiley, W. C. & McLaren, I. H.", y: 1955, t: "Time-of-flight mass spectrometer with improved resolution", j: "Review of Scientific Instruments", v: "26", p: "1150–1157", doi: "10.1063/1.1715212", note: "Extraction retardée et focalisation en temps." },
  mclafferty1959: { type: 'article', a: "McLafferty, F. W.", y: 1959, t: "Mass spectrometric analysis. Molecular rearrangements", j: "Analytical Chemistry", v: "31", p: "82–87", doi: "10.1021/ac60145a015", note: "Le réarrangement qui porte son nom." },
  munson1966: { type: 'article', a: "Munson, M. S. B. & Field, F. H.", y: 1966, t: "Chemical ionization mass spectrometry. I. General introduction", j: "Journal of the American Chemical Society", v: "88", p: "2621–2630", doi: "10.1021/ja00964a001", note: "L’ionisation chimique." },
  comisarow1974: { type: 'article', a: "Comisarow, M. B. & Marshall, A. G.", y: 1974, t: "Fourier transform ion cyclotron resonance spectroscopy", j: "Chemical Physics Letters", v: "25", p: "282–283", doi: "10.1016/0009-2614(74)89137-2", note: "Le FT-ICR : la transformée de Fourier entre en spectrométrie de masse." },
  yost1978: { type: 'article', a: "Yost, R. A. & Enke, C. G.", y: 1978, t: "Selected ion fragmentation with a tandem quadrupole mass spectrometer", j: "Journal of the American Chemical Society", v: "100", p: "2274–2275", doi: "10.1021/ja00475a072", note: "Le triple quadripôle." },
  roepstorff1984: { type: 'article', a: "Roepstorff, P. & Fohlman, J.", y: 1984, t: "Proposal for a common nomenclature for sequence ions in mass spectra of peptides", j: "Biomedical Mass Spectrometry", v: "11", p: "601", doi: "10.1002/bms.1200111109", note: "L’origine des lettres a, b, c, x, y, z." },
  stafford1984: { type: 'article', a: "Stafford, G. C., Kelley, P. E., Syka, J. E. P., Reynolds, W. E. & Todd, J. F. J.", y: 1984, t: "Recent improvements in and analytical applications of advanced ion trap technology", j: "International Journal of Mass Spectrometry and Ion Processes", v: "60", p: "85–98", doi: "10.1016/0168-1176(84)80077-4", note: "La trappe à ions devient un analyseur, avec balayage par instabilité." },
  karas1988: { type: 'article', a: "Karas, M. & Hillenkamp, F.", y: 1988, t: "Laser desorption ionization of proteins with molecular masses exceeding 10,000 daltons", j: "Analytical Chemistry", v: "60", p: "2299–2301", doi: "10.1021/ac00171a028", note: "Le MALDI." },
  tanaka1988: { type: 'article', a: "Tanaka, K., Waki, H., Ido, Y., Akita, S., Yoshida, Y., Yoshida, T. & Matsuo, T.", y: 1988, t: "Protein and polymer analyses up to m/z 100 000 by laser ionization time-of-flight mass spectrometry", j: "Rapid Communications in Mass Spectrometry", v: "2", p: "151–153", doi: "10.1002/rcm.1290020802", note: "Désorption laser de protéines ; prix Nobel 2002." },
  fenn1989: { type: 'article', a: "Fenn, J. B., Mann, M., Meng, C. K., Wong, S. F. & Whitehouse, C. M.", y: 1989, t: "Electrospray ionization for mass spectrometry of large biomolecules", j: "Science", v: "246", p: "64–71", doi: "10.1126/science.2675315", note: "L’électrospray des protéines ; prix Nobel 2002." },
  mann1989: { type: 'article', a: "Mann, M., Meng, C. K. & Fenn, J. B.", y: 1989, t: "Interpreting mass spectra of multiply charged ions", j: "Analytical Chemistry", v: "61", p: "1702–1708", doi: "10.1021/ac00190a023", note: "La déconvolution des états de charge." },
  kim1994: { type: 'article', a: "Kim, Y.-K. & Rudd, M. E.", y: 1994, t: "Binary-encounter-dipole model for electron-impact ionization", j: "Physical Review A", v: "50", p: "3954–3967", doi: "10.1103/PhysRevA.50.3954", note: "Sections efficaces d’ionisation par impact électronique : les modèles BED et BEB." },
  eng1994: { type: 'article', a: "Eng, J. K., McCormack, A. L. & Yates, J. R.", y: 1994, t: "An approach to correlate tandem mass spectral data of peptides with amino acid sequences in a protein database", j: "Journal of the American Society for Mass Spectrometry", v: "5", p: "976–989", doi: "10.1016/1044-0305(94)80016-2", note: "SEQUEST : la recherche automatique dans une base de séquences." },
  senko1995: { type: 'article', a: "Senko, M. W., Beu, S. C. & McLafferty, F. W.", y: 1995, t: "Determination of monoisotopic masses and ion populations for large biomolecules from resolved isotopic distributions", j: "Journal of the American Society for Mass Spectrometry", v: "6", p: "229–233", doi: "10.1016/1044-0305(95)00017-8", note: "L’averagine." },
  zubarev1998: { type: 'article', a: "Zubarev, R. A., Kelleher, N. L. & McLafferty, F. W.", y: 1998, t: "Electron capture dissociation of multiply charged protein cations. A nonergodic process", j: "Journal of the American Chemical Society", v: "120", p: "3265–3266", doi: "10.1021/ja973478k", note: "L’ECD et les ions c et z." },
  makarov2000: { type: 'article', a: "Makarov, A.", y: 2000, t: "Electrostatic axially harmonic orbital trapping: a high-performance technique of mass analysis", j: "Analytical Chemistry", v: "72", p: "1156–1162", doi: "10.1021/ac991131p", note: "L’orbitrap." },
  steen2004: { type: 'article', a: "Steen, H. & Mann, M.", y: 2004, t: "The ABC’s (and XYZ’s) of peptide sequencing", j: "Nature Reviews Molecular Cell Biology", v: "5", p: "699–711", doi: "10.1038/nrm1468", note: "Une introduction très claire à la lecture des spectres de peptides." },
  syka2004: { type: 'article', a: "Syka, J. E. P., Coon, J. J., Schroeder, M. J., Shabanowitz, J. & Hunt, D. F.", y: 2004, t: "Peptide and protein sequence analysis by electron transfer dissociation mass spectrometry", j: "Proceedings of the National Academy of Sciences", v: "101", p: "9528–9533", doi: "10.1073/pnas.0402700101", note: "L’ETD." },
  elias2007: { type: 'article', a: "Elias, J. E. & Gygi, S. P.", y: 2007, t: "Target-decoy search strategy for increased confidence in large-scale protein identifications by mass spectrometry", j: "Nature Methods", v: "4", p: "207–214", doi: "10.1038/nmeth1019", note: "Les séquences leurres et le FDR." },
  kind2007: { type: 'article', a: "Kind, T. & Fiehn, O.", y: 2007, t: "Seven Golden Rules for heuristic filtering of molecular formulas obtained by accurate mass spectrometry", j: "BMC Bioinformatics", v: "8", p: "105", doi: "10.1186/1471-2105-8-105", note: "Filtrer les formules candidates (accès libre)." },
  kebarle2009: { type: 'article', a: "Kebarle, P. & Verkerk, U. H.", y: 2009, t: "Electrospray: from ions in solution to ions in the gas phase, what we know now", j: "Mass Spectrometry Reviews", v: "28", p: "898–917", doi: "10.1002/mas.20247", note: "Le mécanisme de l’électrospray, en détail." },
  gillet2012: { type: 'article', a: "Gillet, L. C. et coll.", y: 2012, t: "Targeted data extraction of the MS/MS spectra generated by data-independent acquisition", j: "Molecular & Cellular Proteomics", v: "11", p: "O111.016717", doi: "10.1074/mcp.O111.016717", note: "SWATH-MS, la DIA moderne." },
  konermann2013: { type: 'article', a: "Konermann, L., Ahadi, E., Rodriguez, A. D. & Vahidi, S.", y: 2013, t: "Unraveling the mechanism of electrospray ionization", j: "Analytical Chemistry", v: "85", p: "2–9", doi: "10.1021/ac302789c", note: "Les modèles IEM, CRM et CEM comparés." },
  murray2013: { type: 'article', a: "Murray, K. K. et coll.", y: 2013, t: "Definitions of terms relating to mass spectrometry (IUPAC Recommendations 2013)", j: "Pure and Applied Chemistry", v: "85", p: "1515–1609", doi: "10.1351/PAC-REC-06-04-06", note: "Le vocabulaire officiel." },
  gabelica2019: { type: 'article', a: "Gabelica, V. et coll.", y: 2019, t: "Recommendations for reporting ion mobility mass spectrometry measurements", j: "Mass Spectrometry Reviews", v: "38", p: "291–320", doi: "10.1002/mas.21585", note: "Mobilité, CCS et bonnes pratiques." },
};

// références par chapitre
export const BY_CHAPTER = {
  'd-balance': ['aston1919', 'gross'], 'd-ioniser': ['gross', 'hoffmannFr'], 'd-course': ['wiley1955', 'gross'], 'd-virage': ['dempster1918', 'aston1919'], 'd-spray': ['fenn1989', 'kebarle2009'], 'd-isotopes': ['aston1919', 'gross'],
  'd-casser': ['mclafferty', 'gross'], 'd-spectrometre': ['gross', 'hoffmannFr'], 'd-filtre': ['paul1953', 'gross'], 'd-lettres': ['steen2004', 'roepstorff1984'], 'd-enquete': ['mclafferty', 'hoffmannFr'], 'a-machine': ['gross', 'makarov2000', 'yost1978'], 'a-calib': ['gross', 'wiley1955'],
  masse: ['aston1919', 'murray2013', 'gross'], isotopes: ['senko1995', 'gross', 'hoffmannFr'], charge: ['mann1989', 'fenn1989', 'gross'], resolution: ['kind2007', 'murray2013', 'gross'], vide: ['gross', 'hoffmann'],
  ei: ['kim1994', 'munson1966', 'mclafferty', 'gross'], esi: ['fenn1989', 'kebarle2009', 'konermann2013', 'gross'], maldi: ['karas1988', 'tanaka1988', 'gross'],
  tof: ['wiley1955', 'gross', 'hoffmann'], secteur: ['dempster1918', 'aston1919', 'gross'], quadripole: ['paul1953', 'gross', 'hoffmann'], trappe: ['stafford1984', 'paul1953', 'gross'], orbitrap: ['makarov2000', 'comisarow1974', 'gross'], mobilite: ['gabelica2019', 'gross'], detecteur: ['gross', 'hoffmann'],
  msms: ['yost1978', 'syka2004', 'gross'], fragmentation: ['mclafferty', 'mclafferty1959', 'hoffmannFr'], peptides: ['roepstorff1984', 'steen2004', 'zubarev1998', 'syka2004'], lcms: ['gross', 'hoffmannFr'], proteomique: ['eng1994', 'elias2007', 'gillet2012', 'steen2004'], methode: ['yost1978', 'gross'], formule: ['kind2007', 'senko1995'],
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export function cite(key, withNote = false) {
  const r = REFS[key]; if (!r) return '';
  let h = `<span class="ra">${esc(r.a)}</span> (${r.y}). `;
  if (r.type === 'livre') h += `<i>${esc(r.t)}</i>. ${esc(r.ed)}.${r.isbn ? ` ISBN ${r.isbn}.` : ''}`;
  else if (r.type === 'web') h += `${esc(r.t)}.`;
  else h += `${esc(r.t)}. <i>${esc(r.j)}</i>, ${r.v}, ${r.p}.`;
  const links = [];
  if (r.doi) links.push(`<a href="https://doi.org/${r.doi}" target="_blank" rel="noopener">doi:${r.doi}</a>`);
  if (r.url) links.push(`<a href="${r.url}" target="_blank" rel="noopener">${esc(r.urlLabel || 'lien')}</a>`);
  if (links.length) h += ' ' + links.join(' · ');
  if (withNote && r.note) h += `<br><span class="rn">${esc(r.note)}</span>`;
  return h;
}
const TAG = { livre: 'manuel', web: 'en ligne', article: 'article' };
export function chapterRefs(id) {
  const keys = BY_CHAPTER[id]; if (!keys) return '';
  return `<section class="refs" aria-label="Références"><h3>Références</h3><ol>${keys.map(k => `<li><span class="rt rt-${REFS[k].type}">${TAG[REFS[k].type]}</span> ${cite(k, true)}</li>`).join('')}</ol><p class="note"><a href="#biblio">Bibliographie complète →</a></p></section>`;
}
