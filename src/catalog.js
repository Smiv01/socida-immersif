/* =========================================================
   Catalogue par catégorie + visionneuse 360°
   ========================================================= */
const catEl = $('#catalog'), vwEl = $('#viewer');
let catKey = null, catBrand = 'Toutes', vwList = [], vwIdx = 0, catFrom = null;

function lockPage(on) { document.body.classList.toggle('modal-open', on); }

/* ---------- Grille du catalogue ---------- */
function openCatalog(key, from) {
  const C = CATALOG[key]; if (!C) return;
  catKey = key; catBrand = 'Toutes'; catFrom = from || null;
  const brands = ['Toutes', ...new Set(C.items.map(i => i.brand))];
  $('#catTitle').textContent = C.title;
  $('#catLead').textContent = C.lead;
  $('#catCount').textContent = C.items.length + ' modèles';
  $('#catBrands').innerHTML = brands.map(b => `<button class="chipbtn${b === catBrand ? ' on' : ''}" data-b="${b}">${b}</button>`).join('');
  renderCatalog();
  catEl.scrollTop = 0;
  catEl.classList.add('on');
  lockPage(true);
  setTimeout(() => $('#catClose').focus({ preventScroll: true }), 60);
}
function renderCatalog() {
  const C = CATALOG[catKey];
  const list = C.items.filter(i => catBrand === 'Toutes' || i.brand === catBrand);
  $('#catGrid').innerHTML = list.map((m, k) => `
    <button class="vc" data-n="${C.items.indexOf(m)}" style="--k:${k}">
      <span class="vc-img"><img src="${m.img}" alt="${m.brand} ${m.name}" loading="lazy" decoding="async" referrerpolicy="no-referrer"></span>
      ${m.spin ? '<span class="vc-360">360°</span>' : ''}
      <span class="vc-txt"><small>${m.brand}</small><b>${m.name}</b><em>${m.cat}</em></span>
      <span class="vc-go"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M8 7h9v9"/></svg></span>
    </button>`).join('');
}
function closeCatalog() {
  catEl.classList.remove('on');
  if (!vwEl.classList.contains('on')) lockPage(false);
  if (catFrom) catFrom.focus({ preventScroll: true });
}
$('#catBrands').addEventListener('click', e => {
  const b = e.target.closest('.chipbtn'); if (!b) return;
  catBrand = b.dataset.b;
  $$('.chipbtn', $('#catBrands')).forEach(x => x.classList.toggle('on', x === b));
  renderCatalog();
});
$('#catGrid').addEventListener('click', e => {
  const c = e.target.closest('.vc'); if (!c) return;
  const C = CATALOG[catKey];
  const list = C.items.filter(i => catBrand === 'Toutes' || i.brand === catBrand);
  openViewer(list, list.indexOf(C.items[+c.dataset.n]));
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
  vwEl.classList.remove('on');
  spin.token++;
  if (!catEl.classList.contains('on')) lockPage(false);
}
function showViewer() {
  const m = vwList[vwIdx];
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
$('#vwQuote').onclick = () => { closeViewer(); closeCatalog(); jump('rdv'); };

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

/* ---------- Agences : localisation réelle du siège (Zone 4) ---------- */
const HQ_Q = 'SOCIDA, Avenue Amadou Thiam, Zone 4, Marcory, Abidjan';
$('#hqBtn').onclick = e => {
  const mapBox = $('.map'), live = $('#liveMap'), b = e.currentTarget;
  if (mapBox.classList.contains('live')) { mapBox.classList.remove('live'); $('.lbl', b).textContent = 'Voir le siège sur la carte'; return; }
  if (!live.firstChild) live.innerHTML = '<iframe title="Siège SOCIDA, Zone 4, Abidjan" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=' + encodeURIComponent(HQ_Q) + '&z=16&output=embed"></iframe>';
  mapBox.classList.add('live');
  $('.lbl', b).textContent = 'Revenir à la carte stylisée';
};

boot();
