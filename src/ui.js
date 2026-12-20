/* =========================================================
   INTERFACE + RÉALISATION (caméra pilotée par le défilement)
   Les 10 principes UI/UX appliqués :
   1  Montre que ça a marché ....... boutons à états (essai, RDV)
   2  Fais grandir l'élément ....... cartes services / fiche technique
   3  Icônes avec un flou .......... menu, son, copier le numéro
   4  Rebond en bas de page ........ ressort élastique sur le footer
   5  Fais glisser l'entrée ........ titres révélés ligne par ligne
   6  Une chose à la fois .......... modale qui floute le reste, RDV en étapes
   7  Moins d'animation ............ menu, onglets, changement de modèle instantanés
   8  Gros et proche ............... boutons 56 px, flèches 64 px, CTA mobile au pouce
   9  Moins de choix ............... 4 liens de nav, 2 à 4 options par étape
   10 Réagis en moins d'1 s ........ retour visuel immédiat à chaque pression
   ========================================================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Âge de SOCIDA, recalculé chaque année à partir de sa création */
const AGE = new Date().getFullYear() - 1974;
$$('[data-age]').forEach(e => { e.textContent = AGE; });
$$('[data-agecount]').forEach(e => { e.dataset.count = AGE; });
const SP = "https://www.socida-ci.com/storage/public/";
const SERVICES = [
  { k: 'vl', wide: true, t: 'Véhicules légers', p: 'Berlines, SUV et pick-ups Renault, Suzuki, Isuzu et Geely, neufs, avec garantie constructeur.',
    ico: '<path d="M3 13l2-5a2 2 0 0 1 2-1h10a2 2 0 0 1 2 1l2 5v4h-2M5 17H3v-4h18"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    more: [['Renault', 'Citadines, SUV, utilitaires'], ['Suzuki', 'Jimny, Swift, SUV'], ['Isuzu', 'Pick-up D-Max'], ['Geely', 'SUV thermiques et NEV']] },
  { k: 'vi', wide: true, t: 'Véhicules industriels', p: 'Utilitaires, camions, bus et chariots élévateurs pour faire tourner votre activité.',
    ico: '<path d="M2 16V6h11v10M13 9h4l4 4v3h-8"/><circle cx="6" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    more: [['Renault Trucks', 'Camions et tracteurs'], ['Chenglong', 'Poids lourds'], ['Isuzu Trucks', 'Porteurs légers et moyens'], ['Manutention', 'Chariots élévateurs']] },
  { k: 'jc', img: SP + 'header_images/thKKBzBg5wCPyvzR7bd2dYZhv8ujpFncavNtjOGA.jpg', gal: ['header_images/thKKBzBg5wCPyvzR7bd2dYZhv8ujpFncavNtjOGA.jpg', 'location_gammes/W3mK6s5jx4VsdZVLot5XJEF5MpH59KNfvOwed11M.jpg', 'location_gammes/g4vw0SkVPCFawg4WXTKoWr89jRLcXob2db7sdMqj.jpg', 'location_gammes/IFy4lOF9QdqGprGoceI9rl0s2XYcK2BhGbP4sNtI.jpg'], t: 'Jumbo Car', p: 'Location courte durée, pour un séjour, un événement ou un besoin ponctuel.',
    ico: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/>',
    more: [['Durée', 'Jour, semaine, mois'], ['Pour qui', 'Particuliers et entreprises'], ['Usage', 'Tourisme, mission, événement']] },
  { k: 'sl', img: SP + 'header_images/Qq0IuyVNKWQ8mKrbd2okHdCk3hkoiRs0yetKyuJb.jpg', gal: ['header_images/Qq0IuyVNKWQ8mKrbd2okHdCk3hkoiRs0yetKyuJb.jpg', 'location_gammes/miwOcKgTy289Gajk7fbY3RG7pC5QZzx4OFtsVRYG.jpg', 'location_gammes/m9Zlg6jbFXOBQnsqUGTLOvqFcX5iHgSO8LaAM2jD.jpg', 'location_gammes/oYueSQz5OM0npGUdMWt0nbcutFoJJh4uYFR1ebZ4.jpg'], t: 'System Lease', p: 'Location longue durée et gestion optimale des flottes d’entreprise.',
    ico: '<path d="M3 3v18h18"/><path d="M7 14l4-4 3 3 5-6"/>',
    more: [['Offre', 'Location longue durée'], ['Inclus', 'Gestion de flotte'], ['Pour qui', 'Entreprises et institutions']] },
  { k: 'at', img: SP + 'service_images/4NHtds2ldWFsyepprJXh2VmVXqYpvBGKjh8f4Fa6.jpg', gal: ['service_images/4NHtds2ldWFsyepprJXh2VmVXqYpvBGKjh8f4Fa6.jpg', 'service_images/k6aZ1dsDYcflI5k4uDaKGXFeEqwx0GoxMGihNZob.jpg', 'header_images/3kNtVFHUYlAYGn2kDFegUdbpyYP1ZsfdaDw23i81.jpg', 'service_images/RmnzhSGwhL3h7RvPn5pLErrBqlALH6GmbvFljIF9.jpg'], t: 'Atelier & SAV', p: 'Entretien, diagnostic et réparation par des techniciens formés aux marques.',
    ico: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    more: [['Prestations', 'Entretien, diagnostic, réparation'], ['Services', 'Livraison et assistance'], ['Rendez-vous', 'En ligne, en 4 étapes']] },
];
const PIECES = { k: 'pr', img: SP + 'service_images/cNrVLFMKr3tmGJnGiK84MAjK1vxAdqzWSU8dr5D3.jpg', gal: ['service_images/cNrVLFMKr3tmGJnGiK84MAjK1vxAdqzWSU8dr5D3.jpg', 'service_images/UAXd17Eia2Y6M69qpul76iaiMawFkCBKivT5HyuY.jpg', 'service_images/DN1Ux84O4S5Woy4Ipg2bgkZOz8XxgQU7sNJ7l9MS.jpg', 'header_images/tOpyAzWBw9IW0JAmdATVZ8cHJHCKMBMYNbEidbW4.jpg'], t: 'Pièces d’origine', p: 'Magasin de pièces de rechange : disponibilité et fiabilité garanties.',
  ico: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  more: [['Origine', 'Pièces constructeur'], ['Disponibilité', 'Magasin dédié'], ['Pour', 'VL et VI']] };
SERVICES.push(PIECES);

const AGENCES = [
  ['Siège · Showroom', 'Avenue Amadou Thiam, Zone 4'],
  ['Agence', 'Boulevard Félix Houphouët-Boigny'],
  ['Agence', 'Bd Philippe Grégoire Yacé, Zone 3'],
  ['Site industriel', 'Route principale, zone industrielle'],
];

/* ---------- Construction du DOM dynamique ---------- */
const bento = $('#bento');
SERVICES.forEach((s, i) => {
  const b = document.createElement('button');
  const C = CATALOG[s.k];
  b.className = 'card rv' + (s.wide ? ' wide' : '') + (C || s.img ? ' has-cat' : '');
  b.style.setProperty('--i', i);
  b.dataset.k = s.k;
  b.innerHTML = `<span class="glow"></span><span class="ico"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${s.ico}</svg></span>
    <span><h3>${s.t}</h3><p>${s.p}</p></span>
    <span class="meta"><span class="mono">0${i + 1}</span>${C ? '<span class="cat-hint">Voir les ' + C.items.length + ' modèles</span>' : ''}<span class="plus"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg></span></span>`;
  if (C || s.img) {
    const ph = document.createElement('span'); ph.className = 'card-photo';
    ph.innerHTML = '<img alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" src="' + (C ? C.cover : s.img) + '">';
    b.prepend(ph);
  }
  if (C) {
    b.addEventListener('click', () => openCatalog(s.k, b));
  } else b.addEventListener('click', () => grow(b, `
    <div class="eyebrow">Services SOCIDA</div><h3>${s.t}</h3><p class="lead">${s.p}</p>
    ${s.gal ? '<div class="svc-gal">' + s.gal.map((g, j) => '<img src="' + SP + g + '" alt="" loading="lazy" referrerpolicy="no-referrer" style="--j:' + j + '">').join('') + '</div>' : ''}
    <ul>${s.more.map(([a, c]) => `<li><span>${a}</span><b>${c}</b></li>`).join('')}</ul>
    <div class="row"><button class="btn btn-red" data-jump="rdv" data-close>Être rappelé <span class="arr">→</span></button><button class="btn btn-ghost" data-close>Fermer</button></div>`));
  bento.appendChild(b);
});
$('#agList').innerHTML = AGENCES.map(([a, b], i) => `
  <div class="ag-item"><span class="k">0${i + 1}</span><div><h4>${a}</h4><span>${b} · Abidjan</span></div>
  <a class="go" target="_blank" rel="noopener" aria-label="Itinéraire" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('SOCIDA ' + b + ' Abidjan')}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M7 17 17 7M8 7h9v9"/></svg></a></div>`).join('');

/* ---------- Showroom (photos officielles) ---------- */
const tabs = $('#srTabs'), brandsEl = $('#srBrands');
let brandF = 'Toutes';
const BRANDS = ['Toutes', 'Suzuki', 'Geely', 'Renault'];
brandsEl.innerHTML = BRANDS.map(b => '<button class="chipbtn' + (b === brandF ? ' on' : '') + '" data-b="' + b + '">' + b + '</button>').join('');
function renderTabs() {
  tabs.innerHTML = MODELS.map((m, i) => (brandF === 'Toutes' || m.brand === brandF) ? '<button class="tab' + (i === W3.sel ? ' on' : '') + '" role="tab" data-i="' + i + '"><small>' + m.brand + '</small>' + m.name + '</button>' : '').join('');
}
const visibleIdx = () => MODELS.map((m, i) => i).filter(i => brandF === 'Toutes' || MODELS[i].brand === brandF);
function showModel(i) {
  i = (i + MODELS.length) % MODELS.length;
  const m = MODELS[i];
  // Moins d'animation : action fréquente → mise à jour immédiate
  $('#srIdx').textContent = String(i + 1).padStart(2, '0');
  $('#srTotal').textContent = String(MODELS.length).padStart(2, '0');
  $('#srBrand').textContent = m.brand;
  $('#srName').textContent = m.name;
  $('#srSub').textContent = m.sub;
  $('#srTag').textContent = m.tag;
  $('#srSpecs').innerHTML = [['Catégorie', m.cat], ['Marque', m.brand], ['Distributeur', 'SOCIDA']].map(([a, b]) => '<div><dt>' + a + '</dt><dd>' + b + '</dd></div>').join('');
  $('#srLink').href = m.url;
  W3.setModel(i);
  sync360();
  renderTabs();
  const on = tabs.querySelector('.on'); if (on) tabs.scrollLeft = on.offsetLeft - 18;
  $('#tryBtn').dataset.state = 'idle';
}
function step(d) { const v = visibleIdx(); const k = v.indexOf(W3.sel); showModel(v[((k < 0 ? 0 : k + d) + v.length) % v.length]); }
tabs.addEventListener('click', e => { const t = e.target.closest('.tab'); if (t) showModel(+t.dataset.i); });
brandsEl.addEventListener('click', e => {
  const b = e.target.closest('.chipbtn'); if (!b) return;
  brandF = b.dataset.b;
  $$('.chipbtn', brandsEl).forEach(x => x.classList.toggle('on', x === b));
  const v = visibleIdx(); showModel(v.includes(W3.sel) ? W3.sel : v[0]);
});
$('#prevM').onclick = () => step(-1);
$('#nextM').onclick = () => step(1);
addEventListener('keydown', e => {
  if (document.body.classList.contains('focus')) { if (e.key === 'Escape') closeGrow(); return; }
  const r = $('#showroom').getBoundingClientRect();
  if (r.top < innerHeight * .5 && r.bottom > innerHeight * .5) {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  }
});
// Montre que ça a marché
function runState(btn, ms = 750, hold = 2600) {
  if (btn.dataset.state !== 'idle') return Promise.resolve(false);
  btn.dataset.state = 'load';
  return new Promise(res => setTimeout(() => {
    btn.dataset.state = 'done';
    if (hold) setTimeout(() => { btn.dataset.state = 'idle'; }, hold);
    res(true);
  }, ms));
}
$('#tryBtn').onclick = e => runState(e.currentTarget);
$('#ficheBtn').onclick = e => {
  const m = MODELS[W3.sel];
  grow(e.currentTarget, '<div class="eyebrow">' + m.brand + ' · ' + m.sub + '</div><h3>' + m.name + '</h3><img class="grow-img" referrerpolicy="no-referrer" src="' + m.img + '" alt="' + m.brand + ' ' + m.name + '"><p class="lead">' + m.tag + '</p>' +
    '<ul><li><span>Catégorie</span><b>' + m.cat + '</b></li><li><span>Garantie</span><b>Constructeur, via SOCIDA</b></li><li><span>Entretien</span><b>Ateliers SOCIDA agréés</b></li></ul>' +
    '<div class="row"><button class="btn btn-red" data-jump="rdv" data-close>Demander un devis <span class="arr">→</span></button><a class="btn btn-ghost" target="_blank" rel="noopener" href="' + m.url + '">Fiche officielle ↗</a></div>');
};

/* ---------- Fais grandir l'élément + une chose à la fois ---------- */
let growEl = null, growFrom = null;
const backdrop = $('#backdrop');
function grow(from, html) {
  if (growEl) return;
  const r = from.getBoundingClientRect();
  const el = document.createElement('div');
  el.className = 'grow';
  el.innerHTML = `<button class="x" data-close aria-label="Fermer"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button><div class="grow-in">${html}</div>`;
  const fw = Math.min(720, innerWidth - 24);
  el.style.cssText = `left:-9999px;top:0;width:${fw}px;visibility:hidden`;
  document.body.appendChild(el);
  const fh = Math.min(innerHeight - 40, el.offsetHeight);
  const fx = (innerWidth - fw) / 2, fy = (innerHeight - fh) / 2;
  el.style.cssText = `left:${fx}px;top:${fy}px;width:${fw}px;height:${fh}px`;
  el.animate([
    { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: '6px' },
    { left: fx + 'px', top: fy + 'px', width: fw + 'px', height: fh + 'px', borderRadius: '8px' }
  ], { duration: REDUCED ? 1 : 520, easing: 'cubic-bezier(.2,.9,.1,1)' });
  requestAnimationFrame(() => el.classList.add('open'));
  document.body.classList.add('focus');
  backdrop.classList.add('on');
  growEl = el; growFrom = from;
  el.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeGrow(); });
  setTimeout(() => $('.x', el).focus({ preventScroll: true }), 60);
}
function closeGrow() {
  if (!growEl) return;
  const el = growEl, r = growFrom.getBoundingClientRect(), b = el.getBoundingClientRect();
  growEl = null;
  el.classList.add('closing');
  const a = el.animate([
    { left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px', opacity: 1 },
    { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px', opacity: 0 }
  ], { duration: REDUCED ? 1 : 360, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' });
  a.onfinish = () => el.remove();
  document.body.classList.remove('focus');
  backdrop.classList.remove('on');
  growFrom.focus({ preventScroll: true });
}
backdrop.onclick = closeGrow;

/* ---------- Icônes avec un flou ---------- */
$('#copyTel').onclick = async e => {
  const b = e.currentTarget, sw = $('.icon-swap', b), lbl = $('.lbl', b);
  try { await navigator.clipboard.writeText(b.dataset.copy); } catch (_) {}
  sw.classList.add('on'); lbl.textContent = 'Numéro copié';
  setTimeout(() => { sw.classList.remove('on'); lbl.textContent = '27 21 21 40 00'; }, 1800);
};
const mMenu = $('#mMenu'), menuBtn = $('#menuBtn');
menuBtn.onclick = () => { const on = !mMenu.classList.contains('on'); mMenu.classList.toggle('on', on); menuBtn.classList.toggle('on', on); };

/* ---------- Fais glisser l'entrée ---------- */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); countUp(e.target); }
}), { threshold: .18 });
$$('[data-reveal]').forEach(el => io.observe(el));
function countUp(root) {
  $$('[data-count]', root).forEach(el => {
    const end = +el.dataset.count, sup = el.querySelector('sup')?.outerHTML || '';
    const start = end > 1000 ? 1900 : 0, t0 = performance.now(), dur = 1400;
    const tick = now => {
      const k = clamp((now - t0) / dur), v = Math.round(lerp(start, end, easeOut(k)));
      el.innerHTML = v + sup;
      if (k < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* ---------- RDV : une question à la fois ---------- */
{
  const form = $('#rdvForm'), steps = $$('.step', form), dots = $$('#dots i'), back = $('#backBtn'), send = $('#sendBtn');
  const data = {}; let cur = 0;
  const go = n => {
    steps[cur].classList.remove('on'); steps[cur].classList.toggle('out', n > cur);
    cur = n;
    steps.forEach((s, i) => { if (i !== cur) s.classList.toggle('out', i < cur); });
    steps[cur].classList.add('on'); steps[cur].classList.remove('out');
    dots.forEach((d, i) => d.classList.toggle('on', i <= Math.min(cur, 3)));
    $('#stepLbl').textContent = cur < 4 ? `Étape ${cur + 1} / 4` : 'Confirmé';
    back.hidden = cur === 0 || cur === 4;
    send.hidden = cur !== 3;
    if (cur === 3) setTimeout(() => $('input[name="nom"]', form).focus({ preventScroll: true }), 300);
  };
  form.addEventListener('click', e => {
    const c = e.target.closest('.choice'); if (!c) return;
    $$('.choice', c.parentElement).forEach(x => x.classList.toggle('on', x === c));
    data[c.dataset.k] = c.dataset.v;
    setTimeout(() => go(cur + 1), 170);
  });
  back.onclick = () => go(cur - 1);
  const d = $('input[name="date"]', form), t = new Date(Date.now() + 864e5);
  d.min = t.toISOString().slice(0, 10);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const nom = $('input[name="nom"]', form), tel = $('input[name="tel"]', form);
    let ok = true;
    for (const [f, cond] of [[nom, nom.value.trim().length > 1], [tel, tel.value.replace(/\D/g, '').length >= 8]]) { f.classList.toggle('bad', !cond); if (!cond) ok = false; }
    if (!ok) return;
    // Prototype : aucune donnée n'est envoyée. Brancher ici l'API ou le CRM de SOCIDA.
    if (await runState(send, 900, 0)) {
      $('#recap').innerHTML = [data.profil, data.marque, data.besoin, d.value && new Date(d.value).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })]
        .filter(Boolean).map(x => `<span class="chip">${x}</span>`).join('');
      $('#okMsg').textContent = `Merci ${nom.value.trim().split(' ')[0]}. Un conseiller SOCIDA vous rappelle au ${tel.value} pour confirmer le créneau.`;
      setTimeout(() => go(4), 350);
    }
  });
}

/* =========================================================
   Défilement, réalisation caméra, HUD
   ========================================================= */
const storyEl = $('#story'), showEl = $('#showroom'), footEl = $('#footer'), page = $('#page');
const veil = $('#veil'), cutEl = $('#cut'), spdEl = $('#spd'), chapN = $('#chapN'), chapT = $('#chapT'), chapBar = $('#chapBar');
const M = {};
function measure() {
  const top = el => el.getBoundingClientRect().top + scrollY - bounce.x;
  M.vh = innerHeight;
  M.storyLen = storyEl.offsetHeight - innerHeight;
  M.showTop = top(showEl);
  M.showEnd = M.showTop + showEl.offsetHeight;
  M.cut2 = M.showEnd - innerHeight * .4;
  M.footTop = top(footEl);
  M.docEnd = document.documentElement.scrollHeight - innerHeight;
  M.secs = $$('[data-chapter]').map(el => ({ el, y: top(el), name: el.dataset.chapter }));
}
const S = { y: scrollY, ys: scrollY };

/* --- Navigation : saut rapide avec fondu (pas de long défilement) --- */
let jumping = false;
function jump(target) {
  if (jumping) return;
  mMenu.classList.remove('on'); menuBtn.classList.remove('on');
  if (growEl) closeGrow();
  jumping = true;
  cutEl.style.transition = 'opacity .18s'; cutEl.style.opacity = 1;
  setTimeout(() => {
    let y = 0;
    if (target !== 'top') { const el = document.getElementById(target); y = el.getBoundingClientRect().top + scrollY - bounce.x; if (target === 'showroom') y += 0; }
    scrollTo({ top: y, behavior: 'instant' });
    S.y = S.ys = y;
    setTimeout(() => { cutEl.style.opacity = ''; cutEl.style.transition = ''; jumping = false; }, 90);
  }, 190);
}
document.addEventListener('click', e => {
  const j = e.target.closest('[data-jump]'); if (!j) return;
  e.preventDefault();
  if (j.hasAttribute('data-close')) closeGrow();
  jump(j.dataset.jump);
});
$('#replay').onclick = () => jump('top');

/* --- Rebond en bas de page --- */
const bounce = { x: 0, v: 0 };
function pull(d) {
  if (scrollY >= M.docEnd - 2 && d > 0) { bounce.x = Math.max(bounce.x - d * .22, -110); }
}
addEventListener('wheel', e => pull(e.deltaY), { passive: true });
{
  let ty = 0;
  addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  addEventListener('touchmove', e => { const y = e.touches[0].clientY; pull((ty - y) * .5); ty = y; }, { passive: true });
}

/* --- Beats du récit --- */
const beats = $$('.beat').map(el => {
  const [a, b, c, d] = el.dataset.r.split(',').map(Number);
  const lines = $$('.ln > span', el);
  const extra = $$('.lead, .row, .chips, .eyebrow, .hero-meta', el);
  const typing = el.hasAttribute('data-typing') ? $$('[data-text]', el) : null;
  return { el, a, b, c, d, lines, extra, typing };
});
function updateBeats(t) {
  for (const B of beats) {
    const vin = B.a < 0 ? 1 : remap(t, B.a, B.b), vout = remap(t, B.c, B.d);
    const vis = vin > 0 && vout < 1;
    B.el.style.visibility = vis ? 'visible' : 'hidden';
    if (!vis) continue;
    B.el.style.opacity = 1 - vout;
    B.el.style.filter = vout > 0 ? `blur(${vout * 10}px)` : '';
    B.el.style.pointerEvents = vin > .9 && vout < .2 ? 'auto' : 'none';
    if (B.typing) {
      const total = B.typing.reduce((n, s) => n + s.dataset.text.length, 0);
      let k = Math.round(vin * total);
      for (const s of B.typing) { const n = Math.min(k, s.dataset.text.length); s.textContent = s.dataset.text.slice(0, n); k -= n; }
      continue;
    }
    B.lines.forEach((s, i) => {
      const k = easeOut(clamp(vin * 1.5 - i * .18));
      s.style.transform = `translateY(${(1 - k) * 110}%)`;
    });
    B.extra.forEach((x, i) => {
      const k = easeOut(clamp(vin * 1.6 - .35 - i * .1));
      x.style.opacity = k; x.style.transform = `translateY(${(1 - k) * 24}px)`;
    });
    if (B.a < 0) B.el.style.transform = `scale(${1 + vout * .25})`;
  }
}

/* --- Son (Web Audio, synthétisé) --- */
const audio = (() => {
  let ctx, master, eng1, eng2, filt, wind, windGain, on = false;
  function init() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
    filt = ctx.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 220; filt.Q.value = 4; filt.connect(master);
    const eg = ctx.createGain(); eg.gain.value = .22; eg.connect(filt);
    eng1 = ctx.createOscillator(); eng1.type = 'sawtooth'; eng1.frequency.value = 38; eng1.connect(eg); eng1.start();
    eng2 = ctx.createOscillator(); eng2.type = 'square'; eng2.frequency.value = 57; const g2 = ctx.createGain(); g2.gain.value = .08; eng2.connect(g2); g2.connect(filt); eng2.start();
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), d = buf.getChannelData(0);
    let last = 0; for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    wind = ctx.createBufferSource(); wind.buffer = buf; wind.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = .6;
    windGain = ctx.createGain(); windGain.gain.value = .15;
    wind.connect(bp); bp.connect(windGain); windGain.connect(master); wind.start();
    const pad = ctx.createOscillator(); pad.type = 'sine'; pad.frequency.value = 55; const pg = ctx.createGain(); pg.gain.value = .05; pad.connect(pg); pg.connect(master); pad.start();
  }
  return {
    get on() { return on; },
    toggle(v = !on) {
      if (!ctx) init();
      on = v; ctx.resume();
      master.gain.setTargetAtTime(on ? .5 : 0, ctx.currentTime, .3);
      $$('#soundBtn, #sndOpt .icon-swap').forEach(b => b.classList.toggle('on', on));
      $('#sndOpt .lbl').textContent = on ? 'Son activé' : 'Son coupé';
      $('#sndOpt').setAttribute('aria-pressed', on);
    },
    speed(kmh) {
      if (!ctx || !on) return;
      const k = clamp(kmh / 220);
      eng1.frequency.setTargetAtTime(36 + k * 70, ctx.currentTime, .12);
      eng2.frequency.setTargetAtTime(54 + k * 105, ctx.currentTime, .12);
      filt.frequency.setTargetAtTime(160 + k * 900, ctx.currentTime, .15);
      windGain.gain.setTargetAtTime(.08 + k * .5, ctx.currentTime, .2);
    }
  };
})();
$('#soundBtn').onclick = () => audio.toggle();
$('#sndOpt').onclick = () => audio.toggle();

/* --- Boucle principale : zoom et fondus des vraies photos, pilotés par le défilement --- */
let speed = 0, time = 0, frameN = 0, lastY = 0, lastT = performance.now();
const ndcFade = (y, c, h) => 1 - clamp(Math.abs(y - c) / h);
const mCta = $('#mCta');
const showLayer = () => showBg[W3.front];

function frame(now) {
  const dt = Math.min((now - lastT) / 1000, .05) || .016; lastT = now;
  time += dt;
  S.y = scrollY;
  const k = REDUCED ? 1 : 1 - Math.exp(-dt * 6);
  S.ys += (S.y - S.ys) * k;
  if (Math.abs(S.y - S.ys) < .05) S.ys = S.y;
  const y = S.ys, t = y / M.storyLen;

  // rebond (ressort amorti)
  bounce.v += (-bounce.x * 180 - bounce.v * 16) * dt;
  bounce.x += bounce.v * dt;
  if (Math.abs(bounce.x) < .05 && Math.abs(bounce.v) < .05) { bounce.x = 0; bounce.v = 0; }
  page.style.transform = bounce.x ? `translateY(${bounce.x}px)` : '';

  // phase : récit / showroom / sections / retour au début
  const inShowW = smooth(remap(y, M.storyLen + M.vh * .2, M.showTop)) * (1 - smooth(remap(y, M.cut2 - M.vh * .2, M.cut2 + M.vh * .1)));
  const outroW = smooth(remap(y, M.cut2 - M.vh * .1, M.cut2 + M.vh * .3));
  const loopW = smooth(remap(y, M.footTop - M.vh * .6, M.docEnd));

  // plans du récit
  for (const s of SCENES) {
    const [a, b, c, d] = s.r;
    const vin = a < 0 ? 1 : remap(t, a, b), vout = remap(t, c, d);
    let op = Math.min(vin, 1 - vout);
    if (s === SCENES[SCENES.length - 1]) op *= 1 - inShowW;
    if (op <= 0.001) { if (s.el.style.opacity !== '0') s.el.style.opacity = '0'; continue; }
    const p = remap(t, a < 0 ? 0 : a, d);
    const e = easeIO(p);
    const sc = lerp(s.zoom[0], s.zoom[1], e);
    const px = lerp(s.pan[0], s.pan[2], e), py = lerp(s.pan[1], s.pan[3], e);
    s.el.style.opacity = op.toFixed(3);
    s.img.style.transform = `translate3d(${px}%,${py}%,0) scale(${sc.toFixed(4)})`;
    if (s.dim) s.el.style.filter = `brightness(${1 - s.dim * smooth(remap(t, .8, .86))})`;
    if (s.rush) s.el.style.setProperty('--rush', (Math.sin(p * Math.PI)).toFixed(3));
  }
  // showroom
  for (const l of showBg) l.style.opacity = l === showLayer() ? inShowW.toFixed(3) : (l.classList.contains('on') ? inShowW : 0);
  showLayer().firstChild.style.transform = `scale(${(1.06 - .04 * inShowW + Math.sin(time * .15) * .008).toFixed(4)})`;
  // sections du bas : Abidjan la nuit, puis retour au plan d'ouverture
  outroEl.style.opacity = (outroW * (1 - loopW)).toFixed(3);
  outroEl.firstChild.style.transform = `scale(${(1.08 + (y - M.cut2) / M.vh * .015).toFixed(4)})`;
  loopEl.style.opacity = loopW.toFixed(3);
  loopEl.firstChild.style.transform = `scale(${lerp(1.25, 1.06, loopW).toFixed(4)})`;

  const veilA = Math.max(lerp(0, .58, outroW) * (1 - loopW * .7), 0);
  veil.style.opacity = veilA.toFixed(3);
  if (!jumping) { const c = ndcFade(y, M.cut2, M.vh * .12) * .9; cutEl.style.opacity = c > .001 ? c.toFixed(3) : ''; }

  // vitesse affichée : vitesse de défilement convertie
  const v = Math.abs(y - lastY) / dt; lastY = y;
  const target = y < M.showTop ? clamp(v / M.vh * 95, 0, 260) : clamp(v / M.vh * 40, 0, 120);
  speed += (target - speed) * (1 - Math.exp(-dt * 4));
  if (frameN % 3 === 0) spdEl.textContent = String(Math.round(speed)).padStart(3, '0');
  audio.speed(speed);

  // DOM
  updateBeats(t);
  let name = 'Abidjan, la nuit', idx = 1, prog = 0;
  const tc = clamp(t);
  if (y < M.showTop - M.vh * .5) {
    const ch = [[0, 'Depuis 1974'], [.1, 'Le Plateau'], [.29, 'Le boulevard'], [.45, 'La route'], [.64, 'Marcory']];
    for (let i = 0; i < ch.length; i++) if (tc >= ch[i][0]) { idx = i + 1; name = ch[i][1]; prog = remap(tc, ch[i][0], ch[i + 1] ? ch[i + 1][0] : 1); }
  } else {
    let cur = M.secs[0];
    for (const s of M.secs) if (y + M.vh * .5 >= s.y) cur = s;
    const order = ['Le showroom', 'Services', 'Agences', 'Rendez-vous', 'Abidjan, la nuit'];
    name = cur.name; idx = 6 + Math.max(0, order.indexOf(cur.name)); prog = remap(y, cur.y - M.vh * .5, cur.y + cur.el.offsetHeight - M.vh * .5);
    if (cur.el === footEl) idx = 1;
  }
  if (chapT.textContent !== name) chapT.textContent = name;
  chapN.textContent = String(idx).padStart(2, '0');
  chapBar.style.transform = `scaleX(${prog.toFixed(3)})`;
  { const sr = showEl.getBoundingClientRect(); document.body.classList.toggle('in-show', sr.top < innerHeight * .5 && sr.bottom > innerHeight * .5); }
  mCta.classList.toggle('hide', tc < .1 || (y > M.footTop - M.vh));
  frameN++;
  requestAnimationFrame(frame);
}

/* --- Crédits photo (licences libres) --- */
$("#credits").innerHTML = "Photos d'Abidjan : Wikimedia Commons, " + CREDITS.map(c => c[0] + " © " + c[1] + " (" + c[2] + ")").join(" · ") + ". Photos des véhicules : sites officiels Suzuki, Geely et Renault Côte d'Ivoire (SOCIDA).";

/* --- Démarrage : précharge les vraies photos --- */
const loopEl = document.createElement('div');
loopEl.className = 'scene';
loopEl.innerHTML = '<img alt="" decoding="async" referrerpolicy="no-referrer" style="object-position:50% 55%">';
stage.appendChild(loopEl);
addEventListener('resize', () => measure());
async function boot() {
  const bar = $('#ldBar');
  measure();
  showModel(0);
  updateBeats(0);
  const list = [...SCENES.map(s => s.src), OUTRO, MODELS[0].img];
  let done = 0;
  const step = () => { done++; bar.style.transform = `scaleX(${(done / list.length).toFixed(3)})`; };
  await Promise.race([
    Promise.all(list.map(src => preload(src).then(step))),
    new Promise(r => setTimeout(r, 12000)),
  ]);
  SCENES.forEach(s => { s.img.src = s.src; });
  outroEl.firstChild.src = OUTRO;
  loopEl.firstChild.src = LOOP;
  MODELS.slice(1).forEach(m => preload(m.img));
  if (document.fonts) await document.fonts.ready;
  bar.style.transform = 'scaleX(1)';
  measure();
  requestAnimationFrame(frame);
  $('#ld').classList.add('ready');
  const enter = () => {
    $('#loader').classList.add('gone');
    document.body.classList.remove('locked');
    measure();
  };
  $('#enterBtn').onclick = enter;
  if (scrollY > 10) enter();
}
history.scrollRestoration = 'manual';
scrollTo(0, 0);

