/* =========================================================
   Données réelles : photos d'Abidjan (Wikimedia Commons, licences libres)
   et catalogue officiel des marques distribuées par SOCIDA.
   ========================================================= */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const remap = (v, a, b) => clamp((v - a) / (b - a));
const smooth = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const IS_MOBILE = matchMedia('(max-width: 820px)').matches || matchMedia('(pointer: coarse)').matches;

/* Adresse directe des photos Wikimedia. L'ancienne adresse (Special:FilePath) est limitée
   par Wikimedia (erreur 429) et laissait les fonds noirs : elle ne sert plus que de secours. */
const WM_DIR = {
  'Le Plateau depuis le Pont ADO – Abidjan.jpg': 'c/c8',
  'Boulevard Jean-Baptiste Mockey – Gonzagueville Abidjan 1.jpg': '7/79',
  'Abidjan la nuit 6.jpg': 'c/c3',
  'Abidjan depuis le Liva Novotel.jpg': 'c/c9',
  'Abidjan la nuit 5.jpg': '8/80',
};
const ALT = {};
const WM = file => {
  const n = encodeURIComponent(file.replace(/ /g, '_'));
  const at = w => 'https://upload.wikimedia.org/wikipedia/commons/thumb/' + WM_DIR[file] + '/' + n + '/' + w + 'px-' + n;
  const first = at(IS_MOBILE ? 1280 : 1920);
  ALT[first] = [first, at(IS_MOBILE ? 960 : 1280), 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(file) + '?width=1280'];
  return first;
};
/* Charge une photo de fond et réessaie (autre taille, puis secours) si le serveur refuse */
function loadBg(img, src) {
  const list = ALT[src] || [src], wait = [400, 1500, 4000, 8000, 15000, 30000, 60000];
  let n = 0;
  return new Promise(res => {
    img.onload = () => { img.classList.remove('ko'); res(img); };
    img.onerror = () => { if (n >= wait.length) return res(img); const d = wait[n++]; setTimeout(() => { img.src = list[n % list.length]; }, d); };
    img.src = src;
  });
}
const SZ = 'https://www.suzuki-ci.com/uploads/modeles/';
const GL = 'https://geely.ci/wp-content/uploads/';
const RN = 'https://www.renault-ci.com/CountriesData/Cote_dIvoire/images/cars/HELIOS/';

/* Plans du récit : [début apparition, pleinement visible, début disparition, disparu]
   zoom : échelle de départ → d'arrivée ; pan : décalage en % (x0,y0 → x1,y1) */
const SCENES = [
  { src: GL + '2026/01/CITYRAY-Slider.jpg', r: [-1, 0, .07, .11], zoom: [1.02, 1.2], pan: [0, 0, -2, 0], pos: IS_MOBILE ? '73% 50%' : '50% 60%' },
  { src: WM('Le Plateau depuis le Pont ADO – Abidjan.jpg'), r: [.07, .11, .27, .30], zoom: [1.06, 1.32], pan: [0, 0, 0, -3], pos: '50% 55%' },
  { src: WM('Boulevard Jean-Baptiste Mockey – Gonzagueville Abidjan 1.jpg'), r: [.27, .30, .43, .46], zoom: [1.02, 1.7], pan: [0, 0, 0, 2], pos: '55% 50%', rush: true },
  { src: GL + '2026/01/new-coolray-slider-scaled.webp', r: [.43, .46, .565, .585], zoom: [1.18, 1.04], pan: [-3, 0, 2, 0], pos: '60% 50%' },
  { src: WM('Abidjan la nuit 6.jpg'), r: [.565, .585, .64, .66], zoom: [1.1, 1.28], pan: [0, 0, -3, 0], pos: '50% 50%' },
  { src: WM('Abidjan depuis le Liva Novotel.jpg'), r: [.64, .66, .79, .81], zoom: [1.05, 1.3], pan: [0, 0, 3, -2], pos: '50% 50%' },
  { src: RN + '2024/KoleosAuroraph1/HEV/Beautyshots/renault-koleos-au1-ph1-beautyshot-desktop-001_ig_w1500_h903.jpg', r: [.79, .81, 1.02, 1.1], zoom: [1.3, 1.12], pan: [0, 0, 0, 0], pos: '50% 50%', dim: .72 },
];
const OUTRO = WM('Abidjan la nuit 5.jpg');
const LOOP = WM('Le Plateau depuis le Pont ADO – Abidjan.jpg');

const CREDITS = [
  ['Le Plateau depuis le Pont ADO', 'Edison McCullen', 'CC BY 4.0'],
  ['Abidjan la nuit 5, 6', 'Hermannkass', 'CC BY-SA 4.0'],
  ['Boulevard Jean-Baptiste Mockey', 'Edison McCullen', 'CC BY 4.0'],
  ['Abidjan depuis le Liva Novotel', 'Edison McCullen', 'CC BY 4.0'],
];

/* Catalogue : modèles réellement proposés sur les sites officiels SOCIDA
   (suzuki-ci.com, geely.ci, renault-ci.com). Photos officielles des marques. */
const MODELS = [
  { brand: 'Suzuki', name: 'Jimny', sub: '5 portes', cat: 'SUV tout-terrain familial', tag: "Prêt à conquérir la nature. L'âme baroudeuse du Jimny, avec plus d'espace.",
    img: SZ + 'bandeau-jimny5-65e47e62297ba914407618.jpg', pos: '50% 60%', url: 'https://www.suzuki-ci.com/modeles/suzuki-jimny-5-portes-cote-divoire-suv-tout-terrain-familial-socida/17' },
  { brand: 'Suzuki', name: 'Across', sub: 'SUV hybride', cat: 'SUV hybride premium', tag: 'Le grand SUV hybride de Suzuki, conçu avec Toyota, pour rouler loin et sereinement.',
    img: SZ + 'ar-vk-maruri-across-international-kv10-running-shot-v5-copy-699c5d1d8548d471773498.jpg', pos: '60% 55%', url: 'https://www.suzuki-ci.com/modeles/suzuki-across-suv-hybride-premium-en-cote-divoire/21' },
  { brand: 'Suzuki', name: 'Swift', sub: 'Citadine', cat: 'Citadine iconique', tag: 'Agile, sobre, pleine de caractère : la citadine faite pour Abidjan.',
    img: SZ + 'plan-de-travail-1-699d7d6fc940e111326034.jpg', pos: '65% 55%', url: 'https://www.suzuki-ci.com/modeles/suzuki-swift-cote-divoire-citadine-iconique-socida/5' },
  { brand: 'Suzuki', name: 'Grand Vitara', sub: 'SUV', cat: 'SUV familial', tag: 'Marquez votre passage : un SUV familial confortable et polyvalent.',
    img: SZ + 'bandeau1-657df679e899f730361214.jpg', pos: '60% 55%', url: 'https://www.suzuki-ci.com/modeles/suzuki-grand-vitara-cote-divoire-suv-familial-socida/14' },
  { brand: 'Suzuki', name: 'Dzire', sub: 'Berline', cat: 'Berline compacte', tag: 'La berline compacte pratique et économique, pour la ville comme pour la route.',
    img: SZ + 'plan-de-travail-1-copie-3-699d879a805b4398047920.jpg', pos: '60% 55%', url: 'https://www.suzuki-ci.com/modeles/suzuki-dzire-cote-divoire-berline-compacte-socida/10' },
  { brand: 'Suzuki', name: 'Ertiga', sub: '7 places', cat: 'Monospace 7 places', tag: 'Vos journées avec style : sept places pour toute la famille.',
    img: SZ + 'bandeau1-657df0b89ed02907880719.jpg', pos: '55% 55%', url: 'https://www.suzuki-ci.com/modeles/suzuki-ertiga-cote-divoire-monospace-7-places-socida/13' },
  { brand: 'Geely', name: 'Monjaro', sub: 'SUV premium', cat: 'SUV premium', tag: 'Le grand SUV premium de Geely : silence, espace et technologie.',
    img: GL + '2026/01/Monjaro-Slider.jpg', pos: '60% 50%', url: 'https://geely.ci/vehicule/new-monjaro/' },
  { brand: 'Geely', name: 'EX5', sub: '100 % électrique', cat: 'SUV électrique', tag: 'La gamme Geely électrique arrive à Abidjan.',
    img: GL + '2026/02/geely-ex5-scaled.webp', pos: '60% 50%', url: 'https://geely.ci/vehicule/ex5/' },
  { brand: 'Geely', name: 'Coolray', sub: 'SUV compact', cat: 'SUV compact', tag: 'Le SUV compact au style affirmé, taillé pour la ville.',
    img: GL + '2026/01/new-coolray-slider-scaled.webp', pos: '60% 50%', url: 'https://geely.ci/vehicule/new-coolray/' },
  { brand: 'Geely', name: 'Starray', sub: 'SUV', cat: 'SUV', tag: 'Un SUV moderne, généreux et connecté.',
    img: GL + '2026/01/Starray-Slider.jpg', pos: '60% 50%', url: 'https://geely.ci/vehicule/starray/' },
  { brand: 'Geely', name: 'Okavango', sub: '7 places', cat: 'SUV 7 places', tag: "L'espace d'un 7 places, l'allure d'un SUV.",
    img: GL + '2026/01/new-okavango-thumb.webp', pos: '55% 50%', url: 'https://geely.ci/vehicule/new-okavango/' },
  { brand: 'Geely', name: 'Riddara', sub: 'Pick-up', cat: 'Pick-up', tag: 'Le pick-up nouvelle génération de la galaxie Geely.',
    img: GL + '2026/02/rd6-slider-scaled.webp', pos: '55% 50%', url: 'https://geely.ci/vehicule/riddara/' },
  { brand: 'Isuzu', name: 'D-Max', sub: 'Pick-up', cat: 'Pick-up', tag: 'Le pick-up de travail et de piste, taillé pour les routes d\'Afrique.',
    img: 'https://i.imgur.com/ekSmYpR.jpg', pos: '55% 60%', url: 'https://isuzu-cotedivoire.com/isuzu-d-max/' },
  { brand: 'Isuzu', name: 'mu-X', sub: '7 places', cat: 'SUV 7 places', tag: 'Un grand SUV sept places sur une base robuste.',
    img: 'https://i.imgur.com/qPlK3nQ.jpg', pos: '55% 60%', url: 'https://isuzu-cotedivoire.com/isuzu-mu-x/' },
  { brand: 'Renault', name: 'Duster', sub: 'SUV', cat: 'SUV', tag: "Le SUV robuste qui ne craint ni les pistes de l'intérieur ni la ville.",
    img: RN + '2024/DusterP1311ph1/Beautyshots/renault-duster-p1311-ph1-beautyshot-desktop-001_ig_w1500_h903.jpg', pos: '55% 50%', url: 'https://www.renault-ci.com/cars/duster-p1311-ph1-en/overview.html' },
  { brand: 'Renault', name: 'Kardian', sub: 'SUV compact', cat: 'SUV compact', tag: 'Le nouveau SUV compact de Renault, moderne et bien équipé.',
    img: RN + '2023/HJFph1/KardianSomaca/Beautyshots/renault-kardian-hjf-ph1-somaca-beautyshot-desktop-001_ig_w1500_h903.jpg', pos: '55% 50%', url: 'https://www.renault-ci.com/cars/hjf-ph1-somaca/overview.html' },
  { brand: 'Renault', name: 'Boreal', sub: 'SUV', cat: 'SUV familial', tag: "Le SUV familial de Renault, pensé pour les grands trajets.",
    img: RN + '2025/Boreal/beautyshots/renault-boreal-overview-beautyshot-desktop_ig_w1500_h903.jpg', pos: '55% 50%', url: 'https://www.renault-ci.com/cars/boreal/overview.html' },
  { brand: 'Renault', name: 'Grand Koleos', sub: 'SUV premium', cat: 'SUV premium', tag: 'Voyez grand avec le nouveau Grand Koleos.',
    img: RN + '2024/KoleosAuroraph1/HEV/Beautyshots/renault-koleos-au1-ph1-beautyshot-desktop-001_ig_w1500_h903.jpg', pos: '55% 50%', url: 'https://www.renault-ci.com/cars/new-koleos-en/overview.html' },
];

/* Mise en place des calques photo */
const stage = document.getElementById('stage');
const sceneEls = SCENES.map(s => {
  const d = document.createElement('div');
  d.className = 'scene' + (s.rush ? ' rush' : '');
  d.innerHTML = `<img alt="" decoding="async" referrerpolicy="no-referrer" style="object-position:${s.pos}">`;
  stage.appendChild(d);
  s.el = d; s.img = d.firstChild;
  return d;
});
const outroEl = document.createElement('div');
outroEl.className = 'scene outro';
outroEl.innerHTML = `<img alt="" decoding="async" referrerpolicy="no-referrer">`;
stage.appendChild(outroEl);
const showBg = [0, 1].map(() => { const d = document.createElement('div'); d.className = 'scene show'; d.innerHTML = '<img alt="" decoding="async" referrerpolicy="no-referrer">'; stage.appendChild(d); return d; });

function preload(src) {
  return new Promise(res => { const i = new Image(); i.referrerPolicy = 'no-referrer'; i.onload = i.onerror = () => res(i); i.src = src; });
}

/* Showroom : fondu entre deux calques */
const W3 = {
  sel: 0, front: 0,
  setModel(i) {
    this.sel = i;
    const m = MODELS[i];
    const next = showBg[1 - this.front], cur = showBg[this.front];
    const img = next.firstChild;
    img.style.objectPosition = m.pos;
    const go = () => { next.classList.add('on'); cur.classList.remove('on'); this.front = 1 - this.front; };
    if (img.src === m.img && img.complete) go();
    else { img.onload = go; img.onerror = go; img.src = m.img; }
  },
};

/* =========================================================
   Catalogue complet par catégorie (photos officielles)
   + rendus 360° officiels Suzuki (36 angles, calques superposés)
   ========================================================= */
const SPIN_BASE = 'https://www.suzuki-ci.com/uploads/360/';
const SPIN = {
  alto: ['EXT-GRD_GLX-BG_A-BC_WAJ.jpg', 'EXT-WH_001-BG_A', 'EXT-None_001', 'EXT-Bumper_002-BC_WAJ'],
  's-presso': ['EXT-GRD_GL-BG_A-BC_ZZT.jpg', 'EXT-WH_002-BG_A'],
  celerio: ['EXT-GRD_GLX-BG_A-BC_ZYH.jpg', 'EXT-WH_004-BG_A', 'EXT-A_001', 'EXT-B_001'],
  baleno: ['EXT-GRD_GLX-BG_A-BC_ZZH.jpg', 'EXT-WH_002-BG_A'],
  swift: ['EXT-GRD_GLX-BG_A-BC_ZWP.jpg', 'EXT-WH_003-BG_A', 'EXT-A_001', 'EXT-E_001', 'EXT-H_001', 'EXT-J_003'],
  dzire: ['EXT-GRD_GLX-BG_A-BC_ZYA.jpg', 'EXT-WH_003-BG_A', 'EXT-B_001', 'EXT-D_001'],
  ertiga: ['EXT-GRD_GLX-BG_A-BC_ZYZ.jpg', 'EXT-WH_003-BG_A', 'EXT-Mud-Guard_001'],
  'grand-vitara': ['EXT-GRD_GL-BG_A-BC_WBE.jpg', 'EXT-WH_001-BG_A'],
  jimny: ['EXT-GRD_GLX-BG_A-BC_DG52_R.jpg', 'EXT-WH_001-BG_A'],
};
const SPIN_N = 36;
// URL d'un calque pour un angle donné (1 à 36)
function spinUrl(key, layer, f) {
  const jpg = layer.endsWith('.jpg'), name = jpg ? layer.slice(0, -4) : layer;
  return `${SPIN_BASE}${key}/large/materials/${name}/${name}_${String(f).padStart(2, '0')}.${jpg ? 'jpg' : 'png'}`;
}

const SC = 'https://www.socida-ci.com/storage/public/gamme_images/';
const RT = 'https://www.renault-trucks.fr/sites/default/files/';
const SZM = 'https://www.suzuki-ci.com/modeles/';
const CATALOG = {
  vl: {
    title: 'Véhicules légers', lead: 'Citadines, berlines, SUV, pick-ups et utilitaires légers des marques Suzuki, Geely, Renault et Isuzu, vendus et entretenus par SOCIDA.',
    cover: SZ + 'bandeau-jimny5-65e47e62297ba914407618.jpg',
    items: [
      { brand: 'Suzuki', name: 'Alto', cat: 'Citadine économique', img: SZ + 'cover-minuature-66297632654de550333334.jpg', spin: 'alto', url: SZM + 'suzuki-alto-cote-divoire-citadine-economique-socida/20' },
      { brand: 'Suzuki', name: 'S-Presso', cat: 'Mini-crossover urbain', img: SZ + '5ebd3869e7d02-656e0992af48f469797308.jpg', spin: 's-presso', url: SZM + 'suzuki-s-presso-cote-divoire-mini-crossover-urbain-socida/8' },
      { brand: 'Suzuki', name: 'Celerio', cat: 'Citadine spacieuse', img: SZ + '626c12d2d908e-656e095a75716226480502.jpg', spin: 'celerio', url: SZM + 'suzuki-celerio-cote-divoire-citadine-spacieuse-socida/9' },
      { brand: 'Suzuki', name: 'Baleno', cat: 'Citadine premium', img: SZ + '62f62adaa95ad-656e0a0fbf8db483937569.jpg', spin: 'baleno', url: SZM + 'suzuki-baleno-cote-divoire-citadine-premium-socida/7' },
      { brand: 'Suzuki', name: 'Swift', cat: 'Citadine iconique', img: SZ + 'miniature-affichage-modeles-699d7eaa9fdda273179926.jpg', spin: 'swift', spinNote: 'génération précédente', url: SZM + 'suzuki-swift-cote-divoire-citadine-iconique-socida/5' },
      { brand: 'Suzuki', name: 'Dzire', cat: 'Berline compacte', img: SZ + 'miniature-apercu-modeles-dzire-699d879a7fb78250982122.jpg', spin: 'dzire', url: SZM + 'suzuki-dzire-cote-divoire-berline-compacte-socida/10' },
      { brand: 'Suzuki', name: 'Ertiga', cat: 'Monospace 7 places', img: SZ + '5ebd5bb21eaf9-656e0a64702fe787409625.jpg', spin: 'ertiga', url: SZM + 'suzuki-ertiga-cote-divoire-monospace-7-places-socida/13' },
      { brand: 'Suzuki', name: 'Fronx', cat: 'SUV coupé urbain', img: SZ + '64f117d6f3dc8-656e0a99e4540306284286.jpg', url: SZM + 'suzuki-fronx-cote-divoire-suv-coupe-urbain-socida/16' },
      { brand: 'Suzuki', name: 'Grand Vitara', cat: 'SUV familial', img: SZ + '642af8cb8fdbb-656e0abcdefdb805053396.jpg', spin: 'grand-vitara', url: SZM + 'suzuki-grand-vitara-cote-divoire-suv-familial-socida/14' },
      { brand: 'Suzuki', name: 'Across', cat: 'SUV hybride premium', img: SZ + 'suzuki-across-6a916828805b8864506823.jpg', url: SZM + 'suzuki-across-suv-hybride-premium-en-cote-divoire/21' },
      { brand: 'Suzuki', name: 'Jimny 3 portes', cat: 'Tout-terrain', img: SZ + '5ebd6124a6966-656e0a7f0342b073232939-65e5a9de7cfbc816286923.jpg', spin: 'jimny', url: SZM + 'suzuki-jimny-3-portes-cote-divoire-tout-terrain-socida/6' },
      { brand: 'Suzuki', name: 'Jimny 5 portes', cat: 'SUV tout-terrain familial', img: SZ + 'modele-jimny-5-65f121a1d1cc8330700229.png', url: SZM + 'suzuki-jimny-5-portes-cote-divoire-suv-tout-terrain-familial-socida/17' },
      { brand: 'Suzuki', name: 'Eeco', cat: 'Van utilitaire 7 places', img: SZ + '645cc470ce829-656e0b23258de142523308.jpg', url: SZM + 'suzuki-eeco-cote-divoire-van-utilitaire-7-places-socida/15' },
      { brand: 'Suzuki', name: 'Super Carry', cat: 'Pick-up utilitaire', img: SZ + '5f29288450101-656e0b0043120990586614.jpg', url: SZM + 'suzuki-super-carry-cote-divoire-pick-up-utilitaire-socida/11' },
      { brand: 'Geely', name: 'GX3 Pro', cat: 'SUV urbain', img: GL + '2026/01/GX3-PRO-Slider.jpg', url: 'https://geely.ci/vehicule/gx3-pro/' },
      { brand: 'Geely', name: 'Coolray', cat: 'SUV compact', img: GL + '2026/01/new-coolray-slider-scaled.webp', url: 'https://geely.ci/vehicule/new-coolray/' },
      { brand: 'Geely', name: 'Cityray', cat: 'SUV compact', img: GL + '2026/01/CITYRAY-Slider.jpg', url: 'https://geely.ci/vehicule/cityray/' },
      { brand: 'Geely', name: 'Emgrand', cat: 'Berline', img: GL + '2026/02/new-emgrand-slider-scaled.webp', url: 'https://geely.ci/vehicule/new-emgrand/' },
      { brand: 'Geely', name: 'Starray', cat: 'SUV', img: GL + '2026/01/Starray-Slider.jpg', url: 'https://geely.ci/vehicule/starray/' },
      { brand: 'Geely', name: 'Azkarra', cat: 'SUV', img: GL + '2026/01/azkarra-slider-2-scaled.webp', url: 'https://geely.ci/vehicule/azkarra/' },
      { brand: 'Geely', name: 'Monjaro', cat: 'SUV premium', img: GL + '2026/01/Monjaro-Slider.jpg', url: 'https://geely.ci/vehicule/new-monjaro/' },
      { brand: 'Geely', name: 'Okavango', cat: 'SUV 7 places', img: GL + '2026/01/new-okavango-thumb.webp', url: 'https://geely.ci/vehicule/new-okavango/' },
      { brand: 'Geely', name: 'EX5', cat: 'SUV 100 % électrique', img: GL + '2026/02/geely-ex5-scaled.webp', url: 'https://geely.ci/vehicule/ex5/' },
      { brand: 'Geely', name: 'EX5 EM-i', cat: 'SUV hybride rechargeable', img: GL + '2026/02/ex5-em-i-slider-scaled.webp', url: 'https://geely.ci/vehicule/ex5-em-i/' },
      { brand: 'Geely', name: 'Riddara RD6', cat: 'Pick-up', img: GL + '2026/02/rd6-slider-scaled.webp', url: 'https://geely.ci/vehicule/riddara/' },
      { brand: 'Isuzu', name: 'D-Max', cat: 'Pick-up', img: 'https://i.imgur.com/ekSmYpR.jpg', url: 'https://isuzu-cotedivoire.com/isuzu-d-max/' },
      { brand: 'Isuzu', name: 'mu-X', cat: 'SUV 7 places', img: 'https://i.imgur.com/qPlK3nQ.jpg', url: 'https://isuzu-cotedivoire.com/isuzu-mu-x/' },
      { brand: 'Renault', name: 'Kardian', cat: 'SUV compact', img: RN + '2023/HJFph1/KardianSomaca/Beautyshots/renault-kardian-hjf-ph1-somaca-beautyshot-desktop-001_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/hjf-ph1-somaca/overview.html' },
      { brand: 'Renault', name: 'Duster', cat: 'SUV', img: RN + '2024/DusterP1311ph1/Beautyshots/renault-duster-p1311-ph1-beautyshot-desktop-001_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/duster-p1311-ph1-en/overview.html' },
      { brand: 'Renault', name: 'Duster Oroch', cat: 'Pick-up', img: RN + 'DusterOROCH/Beautyshots/renault-duster-oroch-beautyshot-desktop_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/DusterOROCH/Overview.html' },
      { brand: 'Renault', name: 'Boreal', cat: 'SUV familial', img: RN + '2025/Boreal/beautyshots/renault-boreal-overview-beautyshot-desktop_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/boreal/overview.html' },
      { brand: 'Renault', name: 'Austral', cat: 'SUV hybride', img: RN + 'AustralEtechHybrideHHNph1/ProductPlan/beautyshot/renault-austral-hhn-ph1-beatyshot-desktop_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/austral-hhn-ph1/overview.html' },
      { brand: 'Renault', name: 'Grand Koleos', cat: 'SUV premium', img: RN + '2024/KoleosAuroraph1/HEV/Beautyshots/renault-koleos-au1-ph1-beautyshot-desktop-001_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/new-koleos-en/overview.html' },
      { brand: 'Renault', name: 'Express', cat: 'Ludospace', img: RN + 'EXPRESSKJKph12020/ProductPlan2021/Beautyshots/renault-express-kjk-ph1-beautyshot-desktop_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/express-kjk-ph1/overview.html' },
      { brand: 'Renault', name: 'Express Van', cat: 'Utilitaire léger', img: RN + 'EXPRESSVanFJKph12021/Beautyshot/ExpressVan_FJK_PP_RSI_Desktop_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/express-van-fjk-ph1/overview.html' },
      { brand: 'Renault', name: 'Master', cat: 'Fourgon utilitaire', img: RN + '2023/MasterXDDph1/Beautyshots/renaul-master-xdd-ph1-beautyshot-desktop_ig_w1500_h903.jpg', url: 'https://www.renault-ci.com/cars/master-xdd-ph1/overview.html' },
    ],
  },
  vi: {
    title: 'Véhicules industriels', lead: 'Camions, tracteurs et porteurs Renault Trucks, Chenglong, Isuzu et Forland pour le transport, le BTP et la logistique.',
    cover: RT + '2026-06/p46437.jpg',
    items: [
      { brand: 'Renault Trucks', name: 'T', cat: 'Tracteur longue distance', img: RT + '2026-06/p46437.jpg', url: 'https://www.renault-trucks.fr/product/renault-trucks-t' },
      { brand: 'Renault Trucks', name: 'C', cat: 'Chantier et construction', img: RT + '2026-06/p46432.jpg', url: 'https://www.renault-trucks.fr/product/renault-trucks-c' },
      { brand: 'Renault Trucks', name: 'K', cat: 'Tout-terrain extrême', img: RT + '2026-06/p46240.jpg', url: 'https://www.renault-trucks.fr/product/renault-trucks-k' },
      { brand: 'Renault Trucks', name: 'D', cat: 'Distribution', img: RT + '2023-10/p24-25_2023_03_RT_D_01_COLO_0.jpeg', url: 'https://www.renault-trucks.fr/product/renault-trucks-d' },
      { brand: 'Chenglong', name: 'Benne 6x4', cat: 'Benne', img: SC + 'C7Aw5qISxhcHajhCzzeg89q3VIwkbnoWCIF5S3bS.jpg', url: 'https://www.socida-ci.com/marques/vehicule-industriels/chenglong' },
      { brand: 'Chenglong', name: 'Benne 8x4', cat: 'Benne', img: SC + 'H7efNcZZbot9nnnBDEgW8x9sWP0oUB19DPBpKheI.jpg', url: 'https://www.socida-ci.com/marques/vehicule-industriels/chenglong' },
      { brand: 'Chenglong', name: 'Tracteur 6x4', cat: 'Tracteur routier', img: SC + 'VpY0wiZCuCAJwtZpNiVyUfdOasBr2chBYD1T747W.jpg', url: 'https://www.socida-ci.com/marques/vehicule-industriels/chenglong' },
      { brand: 'Chenglong', name: 'Tracteur 4x2', cat: 'Tracteur routier', img: SC + 'R1AwvnqWqq6TEBE9K4iiSdRJOSLgub4Lv4REKP05.jpg', url: 'https://www.socida-ci.com/marques/vehicule-industriels/chenglong' },
      { brand: 'Chenglong', name: 'Porteur grue 4x2', cat: 'Porteur', img: SC + 'L7XF9H0Wsy9MFTtPKDGWB1rB2MTeSHUdT1iViZ78.jpg', url: 'https://www.socida-ci.com/marques/vehicule-industriels/chenglong' },
      { brand: 'Isuzu Trucks', name: 'Série N', cat: 'Camion poids léger', img: 'https://i.imgur.com/qrP1yh7.jpg', url: 'https://isuzu-cotedivoire.com/serie-n/' },
      { brand: 'Isuzu Trucks', name: 'Série Q', cat: 'Camion poids léger', img: 'https://i.imgur.com/xc8fyUj.jpg', url: 'https://isuzu-cotedivoire.com/serie-q/' },
      { brand: 'Isuzu Trucks', name: 'Série F', cat: 'Camion poids moyen', img: 'https://i.imgur.com/1mpHJZC.jpg', url: 'https://isuzu-cotedivoire.com/serie-f/' },
      { brand: 'Isuzu Trucks', name: 'Série C&E', cat: 'Camion poids lourd', img: 'https://i.imgur.com/WZYuTTy.jpg', url: 'https://isuzu-cotedivoire.com/serie-ce/' },
      { brand: 'Isuzu Trucks', name: 'Série Bus', cat: 'Bus', img: 'https://i.imgur.com/bTfbQtr.jpg', url: 'https://isuzu-cotedivoire.com/serie-bus/' },
      // Photos du site officiel Forland Malaisie. Gamme ivoirienne à confirmer par SOCIDA, donc pas de chiffres.
      { brand: 'Forland', name: 'T5', cat: 'Mini-camion plateau', img: 'https://forland.com.my/wp-content/uploads/2026/03/DSC02046-2-1536x1024.jpg', url: 'https://forland.com.my/t5/' },
      { brand: 'Forland', name: 'L7', cat: 'Camion léger', img: 'https://forland.com.my/wp-content/uploads/2026/05/Untitled-design-63-1-600x600.png', url: 'https://forland.com.my/l7/' },
    ],
  },
};
/* Caractéristiques publiées sur suzuki-ci.com et isuzu-cotedivoire.com (relevées en décembre 2026).
   Rien n'est inventé : un modèle absent de cette liste n'affiche simplement pas de chiffres. */
const S4 = (places, conso, coffre, sol) => [['Places', places], conso && ['Consommation', conso + ' L/100 km'], coffre && ['Coffre', coffre + ' L'], ['Garde au sol', sol + ' mm']].filter(Boolean);
const SPECS = {
  'Suzuki Alto': S4(5, '5,1', 214, 160), 'Suzuki S-Presso': S4(5, '4,9', 239, 180), 'Suzuki Celerio': S4(5, '4,6', 295, 165),
  'Suzuki Baleno': S4(5, '5,1', 355, 145), 'Suzuki Swift': S4(5, '4,9', 268, 145), 'Suzuki Dzire': S4(5, '4,9', 378, 145),
  'Suzuki Ertiga': S4(7, '6,2', 0, 180), 'Suzuki Fronx': S4(5, '4,8', 304, 170), 'Suzuki Grand Vitara': S4(5, '6,5', 373, 210),
  'Suzuki Across': S4(5, '', 0, 210), 'Suzuki Jimny 3 portes': S4(4, '6,3', 85, 210), 'Suzuki Jimny 5 portes': S4(5, '6,3', 211, 210),
  'Suzuki Jimny': S4(5, '6,3', 211, 210), 'Suzuki Eeco': S4(7, '5,4', 230, 160), 'Suzuki Super Carry': S4(2, '5,3', 0, 160),
  'Isuzu D-Max': [['Places', '2 à 5'], ['Puissance', '136 à 177 ch'], ['Remorquage', '1,6 à 3,5 t'], ['Charge utile', '0,9 à 1,2 t']],
  'Isuzu mu-X': [['Places', 7], ['Puissance', '177 ch'], ['Remorquage', '3 t'], ['Charge utile', '0,6 t']],
  'Isuzu Trucks Série N': [['PTAC', '3,3 à 8 t'], ['Puissance', '78 à 115 ch']],
  'Isuzu Trucks Série Q': [['PTAC', '4,1 à 5,2 t'], ['Puissance', '57 kW']],
  'Isuzu Trucks Série F': [['PTAC', '10,4 à 25 t'], ['Puissance', '190 à 280 ch']],
  'Isuzu Trucks Série C&E': [['PTAC', '33 à 41 t'], ['Puissance', '390 à 460 ch']],
  'Isuzu Trucks Série Bus': [['Places', '26 à 49'], ['Puissance', '115 à 240 ch']],
};
const specsOf = m => SPECS[m.brand + ' ' + m.name] || [];
// Types servant aux filtres, déduits de la catégorie affichée
const TYPES = [['Citadine', /citadine/i], ['Berline', /berline/i], ['SUV', /suv|crossover|tout-terrain$/i], ['7 places', /7 places/i], ['Pick-up', /pick-up/i], ['Utilitaire', /utilitaire|ludospace/i], ['Hybride et électrique', /hybride|électrique/i],
  ['Tracteur', /tracteur/i], ['Benne', /benne/i], ['Bus', /bus$/i], ['Camion', /camion|porteur|chantier|distribution|extrême/i]];
const typesOf = m => TYPES.filter(([, r]) => r.test(m.cat)).map(t => t[0]);
// Lier le showroom aux rendus 360° disponibles
MODELS.forEach(m => { const c = CATALOG.vl.items.find(x => x.brand === m.brand && x.name === m.name); if (c && c.spin) { m.spin = c.spin; m.spinNote = c.spinNote; } });
