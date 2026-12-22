/* =========================================================
   Catalogue par catégorie + visionneuse 360°
   ========================================================= */
const catEl = $('#catalog'), vwEl = $('#viewer');
let catKey = null, catBrand = 'Toutes', catType = 'Tous', vwList = [], vwIdx = 0, catFrom = null;

function lockPage(on) { document.body.classList.toggle('modal-open', on); }

/* ---------- Grille du catalogue ---------- */
const chip = (v, on, txt = v) => `<button class="chipbtn${on ? ' on' : ''}" aria-pressed="${on}" data-v="${v}">${txt}</button>`;
const catList = () => CATALOG[catKey].items.filter(i => (catBrand === 'Toutes' || i.brand === catBrand) && (catType === 'Tous' || typesOf(i).includes(catType)));
function openCatalog(key, from, brand) {
  const C = CATALOG[key]; if (!C) return;
  catKey = key; catType = 'Tous'; catFrom = from || catFrom;
  catBrand = brand && C.items.some(i => i.brand === brand) ? brand : 'Toutes';
  $('#catTitle').textContent = C.title;
  $('#catLead').textContent = C.lead;
  renderCatalog();
  catEl.scrollTop = 0;
  catEl.classList.add('on');
  lockPage(true);
  setTimeout(() => $('#catClose').focus({ preventScroll: true }), 60);
}
function renderCatalog() {
  const C = CATALOG[catKey], list = catList();
  const pool = C.items.filter(i => catBrand === 'Toutes' || i.brand === catBrand);
  const types = TYPES.map(t => t[0]).filter(t => pool.some(i => typesOf(i).includes(t)));
  $('#catCount').textContent = list.length + (list.length > 1 ? ' modèles' : ' modèle');
  $('#catKind').innerHTML = Object.keys(CATALOG).map(k => chip(k, k === catKey, CATALOG[k].title)).join('');
  $('#catBrands').innerHTML = ['Toutes', ...new Set(C.items.map(i => i.brand))].map(b => chip(b, b === catBrand)).join('');
  $('#catTypes').innerHTML = ['Tous', ...types].map(t => chip(t, t === catType)).join('');
  $('#catGrid').innerHTML = list.map((m, k) => `
    <article class="vc" data-n="${C.items.indexOf(m)}" style="--k:${k}">
      <button class="vc-img" data-open aria-label="Découvrir ${m.brand} ${m.name}"><img src="${m.img}" alt="${m.brand} ${m.name}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></button>
      ${m.spin ? '<span class="vc-360">360°</span>' : ''}
      <div class="vc-txt"><small>${m.brand}</small><h3>${m.name}</h3><em>${m.cat}</em>
        <dl>${specsOf(m).slice(0, 3).map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>').join('')}</dl></div>
      <div class="vc-act"><button data-open>Découvrir</button><button class="q" data-quote>Demander un devis</button></div>
    </article>`).join('');
}
function closeCatalog() {
  if (!catEl.classList.contains('on')) return;
  catEl.classList.remove('on');
  if (!vwEl.classList.contains('on')) lockPage(false);
  if (catFrom) catFrom.focus({ preventScroll: true });
}
const refocus = (box, v) => { const b = $$('.chipbtn', $(box)).find(x => x.dataset.v === v); if (b) b.focus({ preventScroll: true }); };
$('#catKind').addEventListener('click', e => { const b = e.target.closest('.chipbtn'); if (b) { openCatalog(b.dataset.v); } });
$('#catBrands').addEventListener('click', e => { const b = e.target.closest('.chipbtn'); if (!b) return; catBrand = b.dataset.v; catType = 'Tous'; renderCatalog(); refocus('#catBrands', catBrand); });
$('#catTypes').addEventListener('click', e => { const b = e.target.closest('.chipbtn'); if (!b) return; catType = b.dataset.v; renderCatalog(); refocus('#catTypes', catType); });
$('#catGrid').addEventListener('click', e => {
  const c = e.target.closest('.vc'); if (!c) return;
  const m = CATALOG[catKey].items[+c.dataset.n];
  if (e.target.closest('[data-quote]')) return openForm({ besoin: 'Devis', marque: m.brand, modele: m.name });
  if (e.target.closest('[data-open]')) { const list = catList(); openViewer(list, list.indexOf(m)); }
});
$('#catClose').onclick = closeCatalog;

/* ---------- Visionneuse : 360° ou photo ---------- */
const spin = { key: null, frame: 1, f: 1, v: 0, drag: false, lx: 0, ready: false, auto: 0, layers: [], token: 0 };
const stageV = $('#vwStage'), spinEl = $('#vwSpin'), photoEl = $('#vwPhoto');

function openViewer(list, i) {
  vwList = list; vwIdx = i;
  vwEl.classList.add('on');
  lockPage(true);
  showViewer();
  setTimeout(() => $('#vwClose').focus({ preventScroll: true }), 60);
}
function closeViewer() {
  if (!vwEl.classList.contains('on')) return;
  vwEl.classList.remove('on');
  spin.token++;
  if (!catEl.classList.contains('on')) lockPage(false);
}
function showViewer() {
  const m = vwList[vwIdx];
  setZoom(1);
  $('#vwSpec').textContent = specsOf(m).map(([a, b]) => a + ' : ' + b).join('  ·  ');
  $('#vwBrand').textContent = m.brand;
  $('#vwName').textContent = m.name;
  $('#vwCat').textContent = m.cat;
  $('#vwLink').href = m.url;
  $('#vwNote').textContent = m.spin ? 'Vue 360° officielle Suzuki Côte d\'Ivoire' + (m.spinNote ? ' · ' + m.spinNote : '') : 'Photo officielle ' + m.brand;
  $('#vwPos').textContent = String(vwIdx + 1).padStart(2, '0') + ' / ' + String(vwList.length).padStart(2, '0');
  const multi = vwList.length > 1;
  $('#vwPrev').hidden = $('#vwNext').hidden = !multi;
  if (m.spin && SPIN[m.spin]) loadSpin(m.spin);
  else showPhoto(m);
}
function showPhoto(m) {
  spin.key = null; spin.token++;
  vwEl.classList.remove('is-spin');
  vwEl.classList.add('is-photo');
  const img = $('img', photoEl);
  img.classList.remove('in');
  img.onload = () => img.classList.add('in');
  img.src = m.img; img.alt = m.brand + ' ' + m.name;
  if (img.complete && img.naturalWidth) img.classList.add('in');
}
/* Charge les 36 angles : chaque angle = un empilement de calques officiels */
function loadSpin(key) {
  const tok = ++spin.token;
  spin.key = key; spin.ready = false; spin.f = spin.frame = 1; spin.v = 0;
  vwEl.classList.remove('is-photo');
  vwEl.classList.add('is-spin', 'loading');
  const layers = SPIN[key];
  spinEl.innerHTML = '';
  spin.layers = layers.map(() => { const im = new Image(); im.alt = ''; im.decoding = 'async'; im.referrerPolicy = 'no-referrer'; spinEl.appendChild(im); return im; });
  const bar = $('#vwBar');
  bar.style.transform = 'scaleX(0)';
  // ordre de chargement : quelques angles répartis d'abord, pour tourner vite
  const order = [];
  for (let s = 0; s < 4; s++) for (let f = 1 + s * 9; f <= SPIN_N; f += 1) if (!order.includes(f)) order.push(f);
  const first = [1, 10, 19, 28];
  const seq = [...first, ...order.filter(f => !first.includes(f))];
  let done = 0; const total = SPIN_N * layers.length;
  const cache = spin.cache = {};
  const tick = () => { done++; bar.style.transform = `scaleX(${(done / total).toFixed(3)})`; if (done >= total && tok === spin.token) { vwEl.classList.remove('loading'); spin.ready = true; } };
  // premier angle affiché tout de suite
  setFrame(1);
  let p = 0; const conc = 8;
  const next = () => {
    if (tok !== spin.token || p >= seq.length) return;
    const f = seq[p++];
    let left = layers.length;
    cache[f] = layers.map(l => { const im = new Image(); im.referrerPolicy = 'no-referrer'; im.onload = im.onerror = () => { tick(); if (--left === 0) next(); }; im.src = spinUrl(key, l, f); return im; });
  };
  for (let c = 0; c < conc; c++) next();
  // petit tour de présentation une fois les angles chargés
  spin.auto = 0;
  const intro = setInterval(() => {
    if (tok !== spin.token) return clearInterval(intro);
    if (spin.ready) { clearInterval(intro); if (!spin.drag && !REDUCED) spin.v = 26; }
  }, 120);
}
function setFrame(f) {
  f = ((Math.round(f) - 1) % SPIN_N + SPIN_N) % SPIN_N + 1;
  if (f === spin.frame && spin.layers[0].src) return;
  const c = spin.cache && spin.cache[f];
  if (!c && spin.layers[0].src) return; // angle pas encore chargé : on garde l'actuel
  spin.frame = f;
  spin.layers.forEach((im, i) => { im.src = c ? c[i].src : spinUrl(spin.key, SPIN[spin.key][i], f); });
  $('#vwDeg').textContent = Math.round((f - 1) * 10) + '°';
  $('#vwDial').style.transform = `rotate(${(f - 1) * 10}deg)`;
}
// Zoom ×1, ×1,5, ×2
let zoom = 1;
function setZoom(z) { zoom = z; stageV.style.setProperty('--z', z); $('#vwZoom b').textContent = '×' + String(z).replace('.', ','); }
$('#vwZoom').onclick = () => setZoom(zoom === 1 ? 1.5 : zoom === 1.5 ? 2 : 1);

// Glisser pour tourner (souris et doigt), avec élan
stageV.addEventListener('pointerdown', e => {
  if (!spin.key) return;
  spin.drag = true; spin.lx = e.clientX; spin.v = 0;
  stageV.setPointerCapture(e.pointerId);
  vwEl.classList.add('dragging', 'touched');
});
stageV.addEventListener('pointermove', e => {
  if (!spin.drag) return;
  const dx = e.clientX - spin.lx; spin.lx = e.clientX;
  const step = stageV.clientWidth / 54; // ~2/3 de la largeur = un tour
  spin.f -= dx / step;
  spin.v = -dx / step * 60;
  setFrame(spin.f);
});
const endDrag = () => { if (!spin.drag) return; spin.drag = false; vwEl.classList.remove('dragging'); };
stageV.addEventListener('pointerup', endDrag);
stageV.addEventListener('pointercancel', endDrag);
let vwLast = performance.now();
(function spinLoop(now) {
  const dt = Math.min((now - vwLast) / 1000, .05); vwLast = now;
  if (spin.key && !spin.drag && Math.abs(spin.v) > .3) {
    spin.f += spin.v * dt;
    // l'élan ralentit doucement ; la présentation s'arrête après un tour
    spin.v *= Math.pow(vwEl.classList.contains('touched') ? .08 : .55, dt);
    setFrame(spin.f);
  }
  requestAnimationFrame(spinLoop);
})(vwLast);
$('#vwRotL').onclick = () => { if (spin.key) { spin.v = 0; spin.f -= 3; setFrame(spin.f); vwEl.classList.add('touched'); } };
$('#vwRotR').onclick = () => { if (spin.key) { spin.v = 0; spin.f += 3; setFrame(spin.f); vwEl.classList.add('touched'); } };
$('#vwPrev').onclick = () => { vwIdx = (vwIdx - 1 + vwList.length) % vwList.length; vwEl.classList.remove('touched'); showViewer(); };
$('#vwNext').onclick = () => { vwIdx = (vwIdx + 1) % vwList.length; vwEl.classList.remove('touched'); showViewer(); };
$('#vwClose').onclick = closeViewer;
$('#vwQuote').onclick = () => { const m = vwList[vwIdx]; openForm({ besoin: 'Devis', marque: m.brand, modele: m.name }); };

// La touche Tab reste dans la fenêtre ouverte
addEventListener('keydown', e => {
  if (e.key !== 'Tab') return;
  const box = vwEl.classList.contains('on') ? vwEl : catEl.classList.contains('on') ? catEl : growEl;
  if (!box) return;
  const f = $$('button,a[href],input', box).filter(x => x.offsetParent && !x.disabled);
  if (!f.length) return;
  const a = f[0], z = f[f.length - 1], cur = document.activeElement;
  if (!box.contains(cur)) { e.preventDefault(); a.focus(); }
  else if (e.shiftKey && cur === a) { e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && cur === z) { e.preventDefault(); a.focus(); }
}, true);
addEventListener('keydown', e => {
  if (vwEl.classList.contains('on')) {
    if (e.key === 'Escape') closeViewer();
    if (e.key === 'ArrowLeft') { if (spin.key) { spin.f -= 1; setFrame(spin.f); } else $('#vwPrev').click(); }
    if (e.key === 'ArrowRight') { if (spin.key) { spin.f += 1; setFrame(spin.f); } else $('#vwNext').click(); }
    e.stopImmediatePropagation();
    return;
  }
  if (catEl.classList.contains('on')) { if (e.key === 'Escape') closeCatalog(); e.stopImmediatePropagation(); }
}, true);

/* ---------- Showroom : bouton 360° ---------- */
const btn360 = $('#sr360');
function sync360() { const m = MODELS[W3.sel]; btn360.hidden = !m.spin; }
btn360.onclick = () => {
  const m = MODELS[W3.sel];
  if (m.spin) openViewer([{ brand: m.brand, name: m.name, cat: m.cat, url: m.url, img: m.img, spin: m.spin, spinNote: m.spinNote }], 0);
};

/* ---------- Agences : vraie carte interactive (Leaflet + OpenStreetMap) ----------
   Chargée seulement quand la section approche. Si elle ne charge pas, le plan dessiné reste affiché. */
const LF = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet';
let mapP = null, map = null; const pins = [];
function loadMap() {
  return mapP || (mapP = new Promise((ok, ko) => {
    const css = document.createElement('link'); css.rel = 'stylesheet'; css.href = LF + '.css'; css.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY='; css.crossOrigin = ''; document.head.append(css);
    const js = document.createElement('script'); js.src = LF + '.js'; js.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo='; js.crossOrigin = ''; js.onload = ok; js.onerror = ko; document.head.append(js);
  }).then(() => {
    map = L.map('liveMap', { scrollWheelZoom: false, zoomControl: true }).setView([5.2958, -3.984], 14);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'strict-origin-when-cross-origin', attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    map.attributionControl.setPrefix('Leaflet');
    AGENCES.forEach((g, i) => {
      const icon = L.divIcon({ className: 'pin', html: '<i>' + (i + 1) + '</i>', iconSize: [34, 34], iconAnchor: [17, 17] });
      pins[i] = L.marker(g.p, { icon, title: 'SOCIDA ' + g.t, alt: 'SOCIDA ' + g.t }).addTo(map)
        .bindPopup('<b>SOCIDA ' + g.t + '</b><br>' + g.a + '<br>' + g.d + '<br>Lun – Ven 07h45 – 17h15, sam. 09h00 – 13h00<br><a href="' + telUrl(g.tel) + '">' + g.tel + '</a> · <a target="_blank" rel="noopener" href="' + routeUrl(g.p) + '">Itinéraire</a>')
        .on('click', () => markAg(i));
    });
    $('.map').classList.add('live');
  }));
}
function markAg(i) { $$('.ag-item').forEach((x, k) => x.classList.toggle('on', k === i)); $('#hqRoute').href = routeUrl(AGENCES[i].p); }
function showAg(i) {
  markAg(i);
  loadMap().then(() => { map.invalidateSize(); map.setView(AGENCES[i].p, 16, { animate: !REDUCED }); pins[i].openPopup(); }).catch(() => open(routeUrl(AGENCES[i].p), '_blank', 'noopener'));
  if (innerWidth <= 980) $('.map').scrollIntoView({ behavior: REDUCED ? 'auto' : 'smooth', block: 'center' });
}
$('#agList').addEventListener('click', e => { if (e.target.closest('.ag-main')) showAg(+e.target.closest('.ag-item').dataset.ag); });
$('#hqBtn').onclick = () => showAg(0);
new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); loadMap().catch(() => {}); } }, { rootMargin: '600px' }).observe($('.map'));

boot();
