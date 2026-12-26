import { readExif } from './exif.js';
import { inFlorida, generalArea, floridaMap } from './florida.js';
import { statePins, MAP_STATES } from './state-maps.js';
import { SIL, SIL_CREDITS } from './sil.js';
import {
  saveCard, deleteCard, allCards, keepData,
  saveBinder, deleteBinder, allBinders, getPref, setPref, memoryOnly } from './store.js';
import { SPECIES, byId, MASTER, BOOKS, setBook, viewIn, currentBook } from './species.js';
import { inNorthCarolina, STOCKED, ncMap } from './states.js';
import { factsFor } from './facts.js';
import { FAMILY_PHOTO } from './family-photos.js';
import { COLORS, COLOR_NAMES } from './colors.js';
import { rangeMap } from './rangemap.js';
import { buildShelf, selectBook, coverHTML, bookTotal, STATE_NAMES } from './library.js';
import { fx, soundOn, setSound } from './fx.js';
import { FAMILY_BLURB, LOOKALIKES, monthsFor, MONTH_NAMES } from './extras.js';

const $ = (id) => document.getElementById(id);
const TIER_LABEL = { common: 'Common', uncommon: 'Uncommon', rare: 'Rare', legendary: 'Legendary' };
const TIER_RANK = { common: 0, uncommon: 1, rare: 2, legendary: 3 };
const TIER_GLOW = { common: '#7F93B5', uncommon: '#9FC3E0', rare: '#E8B83A', legendary: '#A98CF5' };
const VIEWS = ['library', 'dex', 'collection', 'species', 'binder', 'add', 'card', 'profile'];
const TAB_FOR = { dex: 'library', species: 'library', binder: 'collection', card: 'collection' };
let dexFilter = 'all';
let dexWhere = 'all';
let dexQuery = '';
let dexColors = [];   // up to two color codes from colors.js
let dexSort = 'family';
let dexView = 'grid';     // 'grid' or 'families'
let dexGroup = null;      // a family opened from the families view
let cardsView = 'deck';   // 'deck' (scroll sideways) or 'grid'
const thisMonth = () => new Date().getMonth() + 1;
// Florida locals live here all year; everyone else is a seasonal visitor or migrant.
const isLocal = (s) => /^Year-round/.test(s.when || '');

let pending = null;      // the photo being turned into a card
let openCardId = null;
let openSpeciesId = null;
let openBinderId = null;
const history = [];      // where Back goes

// Photos are saved as text (a data URL); older cards kept a Blob, which some phones lose inside Claude.
const photoSrc = (card) => card.photoUrl || (typeof card.photo === 'string' ? card.photo : card.photo instanceof Blob ? URL.createObjectURL(card.photo) : '');
const speciesOf = (card) => viewIn(card.speciesId, card.state || 'FL') || { id: card.speciesId, name: 'Unknown bird', sci: '', tier: 'common' };
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const ordinal = (n) => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
// Inside Claude (the test version) some phone features are blocked: no location,
// no pop-up dialogs, no offline worker. Claude can identify photos there instead.
const inClaude = () => typeof window.claude?.use === 'function' || /claude/.test(location.hostname);
const claudeUse = (name) => (typeof window.claude?.use === 'function' ? window.claude.use(name).catch(() => null) : Promise.resolve(null));

// In-page yes/no dialog (works everywhere, unlike confirm()).
function ask(message, yes = 'Yes', no = 'Cancel') {
  return new Promise((resolve) => {
    const d = $('ask');
    $('ask-text').textContent = message;
    $('ask-yes').textContent = yes;
    $('ask-no').textContent = no;
    d.hidden = false;
    $('ask-yes').focus();
    const done = (v) => { d.hidden = true; $('ask-yes').onclick = $('ask-no').onclick = null; resolve(v); };
    $('ask-yes').onclick = () => done(true);
    $('ask-no').onclick = () => done(false);
  });
}

const formatDate = (d) => new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

// Card numbers follow the order cards were made: #0001 is your first card.
async function numbered() {
  const cards = await allCards();
  cards.forEach((c, i) => { c.number = i + 1; });
  return cards;
}

// ---------- navigation ----------
function show(view, remember = true) {
  if (view !== 'species') stopSound();
  const current = VIEWS.find((v) => !$('view-' + v).hidden);
  if (remember && current && current !== view) history.push(current);
  for (const v of VIEWS) $('view-' + v).hidden = v !== view;
  document.body.dataset.view = view;
  const tab = TAB_FOR[view] || view;
  document.querySelectorAll('.tab').forEach((t) => {
    t.classList.toggle('active', t.dataset.view === tab);
    if (t.dataset.view === tab) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
  });
  moveTabIndicator();
  window.scrollTo(0, 0);
}

// A blue pill glides from the old tab to the new one.
function moveTabIndicator(instant) {
  const nav = document.querySelector('.tabs');
  if (!nav) return;
  let ind = nav.querySelector('.tab-ind');
  if (!ind) { ind = document.createElement('span'); ind.className = 'tab-ind'; ind.setAttribute('aria-hidden', 'true'); nav.prepend(ind); instant = true; }
  const t = nav.querySelector('.tab.active');
  if (!t) { ind.style.opacity = '0'; return; }
  if (instant) ind.style.transition = 'none';
  ind.style.opacity = '1';
  ind.style.width = t.offsetWidth + 'px';
  ind.style.transform = `translateX(${t.offsetLeft}px)`;
  if (instant) { void ind.offsetWidth; ind.style.transition = ''; }
}
window.addEventListener('resize', () => moveTabIndicator(true));
requestAnimationFrame(() => moveTabIndicator(true));

async function refresh(view) {
  if (view === 'collection') { await renderCollection(); await renderBinders(); }
  if (view === 'library') await renderLibrary();
  if (view === 'dex') await renderDex();
  if (view === 'species') await renderSpecies();
  if (view === 'binder') await renderBinder();
  if (view === 'profile') await renderProfile();
}

document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', async () => {
  history.length = 0;
  const v = t.dataset.view;
  if (v === 'add') resetAdd();
  await refresh(v);
  show(v, false);
}));

document.querySelectorAll('.back').forEach((b) => b.addEventListener('click', async () => {
  const prev = history.pop() || 'library';
  await refresh(prev);
  show(prev, false);
}));

function setPane(pane) {
  for (const p of ['cards', 'binders', 'map']) {
    $(p + '-pane').hidden = p !== pane;
    $('seg-' + p).classList.toggle('on', p === pane);
    $('seg-' + p).setAttribute('aria-pressed', String(p === pane));
  }
}
$('seg-cards').addEventListener('click', () => setPane('cards'));
$('seg-map').addEventListener('click', async () => { mapState = null; await renderMap(); setPane('map'); });
$('binder-toggle').addEventListener('click', () => {
  const open = $('binder-panel').hidden;
  $('binder-panel').hidden = !open;
  $('binder-toggle').setAttribute('aria-expanded', String(open));
});
$('seg-binders').addEventListener('click', async () => { await renderBinders(); setPane('binders'); });

// ---------- adding a photo: choose, check, crop, name, keep, reveal ----------
const steps = ['place', 'crop', 'pick', 'sex', 'dupe'];
function step(name) {
  for (const s of steps) $(s).hidden = s !== name;
  // Once a photo is on its way to becoming a card, the "Spotted a bird?" panel steps aside.
  document.querySelector('#view-add .catch-hero').hidden = !!name;
  $('add-restart').hidden = !name;
  if (name) window.scrollTo(0, 0);
}

function resetAdd() {
  pending = null;
  step(null);
  $('add-error').hidden = true;
  $('camera').value = '';
  $('upload').value = '';
  $('search').value = '';
}

// help: list of strings, or { text, label, action } for a tappable fix.
function fail(message, help = []) {
  $('add-error-text').textContent = message;
  $('add-error-help').replaceChildren(...help.map((h) => {
    const li = document.createElement('li');
    if (typeof h === 'string') { li.textContent = h; return li; }
    li.append(document.createTextNode(h.text + ' '));
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = h.label;
    b.addEventListener('click', h.action);
    li.append(b);
    return li;
  }));
  $('add-error').hidden = false;
  step(null);
  pending = null;
  $('add-status').hidden = true;
  $('add-error').scrollIntoView({ block: 'center', behavior: 'smooth' });
  $('add-error').scrollIntoView({ block: 'nearest' });
}

const takePhotoInstead = { text: 'Or skip the upload:', label: 'Take a photo now', action: () => $('camera').click() };

function currentPosition() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('no geolocation'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lon: p.coords.longitude }),
      reject,
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  });
}

async function handlePhoto(file, source) {
  $('add-error').hidden = true;
  if (!file) return;
  $('add-status').hidden = false;
  try { await readPhoto(file, source); } catch (e) { cantOpen(file, e); }
  finally { $('add-status').hidden = true; $('camera').value = ''; $('upload').value = ''; }
}

function cantOpen(file, e) {
  console.warn('Photo could not be read', e);
  fail('Fieldex couldn\'t open this photo.', [
    /hei[cf]/i.test(file.type + file.name) ? 'This looks like a HEIC photo, which this browser can\'t open. On a Mac, open it in Photos and use File › Export › Export 1 Photo as JPEG (keep "Location" ticked), then upload that.' : 'Try the original photo from your camera roll, saved as a JPEG.',
    takePhotoInstead
  ]);
}

// Android removes the location from photos picked on a website, whatever the phone's settings are.
const isAndroid = /Android/i.test(navigator.userAgent);

async function readPhoto(file, source) {
  let takenAt, lat, lon;

  if (source === 'camera') {
    takenAt = new Date();
    try {
      ({ lat, lon } = await currentPosition());
    } catch (e) {
      if (inClaude()) { lat = null; lon = null; } else return fail('Fieldex couldn\'t get your location, so it can\'t make this card.', [
        'Check that Location is turned on for your phone.',
        'On iPhone: Settings › Privacy & Security › Location Services › Safari Websites (or Fieldex) › While Using.',
        'On Android: tap the lock icon or app settings › Permissions › Location › Allow.',
        'Then take the photo again.'
      ]);
    }
  } else {
    if (/hei[cf]/i.test(file.type + file.name)) throw new Error('heic');
    const bytes = await file.arrayBuffer();
    const info = readExif(bytes);
    if (!info.date && info.lat == null) {
      return fail('This photo has no saved date or location, so it can\'t become a card.', [
        'Pick the original photo from your camera roll, not a screenshot, a download or a photo sent in a chat. Those lose their details.',
        'Make sure your camera had location turned on when you took it. On iPhone, open the photo in Photos and swipe up: you should see a map.',
        'If the photo was shared to you, ask for the original file.',
        takePhotoInstead
      ]);
    }
    if (info.lat == null && !isAndroid) {
      return fail('This photo has a date but no saved location, so Fieldex can\'t confirm where it was taken.', [
        'Your camera\'s location setting may have been off. On iPhone: Settings › Privacy & Security › Location Services › Camera › While Using.',
        'Some phones remove location when a photo is shared. Choose the original from your photos.',
        takePhotoInstead
      ]);
    }
    if (!info.date) {
      return fail('This photo has a location but no saved date, so it can\'t be used.', [
        'Choose the original photo from your camera roll rather than an edited copy.',
        takePhotoInstead
      ]);
    }
    if (info.date > new Date(Date.now() + 86400000)) {
      return fail('This photo\'s saved date is in the future, so it can\'t be used.', ['Check the date and time on the camera that took it.']);
    }
    takenAt = info.date; lat = info.lat; lon = info.lon;
    if (lat == null) {
      // Ask for the state instead. Keep a copy of the photo, since the picker's file may stop being readable.
      pending = { file: new Blob([bytes], { type: file.type || 'image/jpeg' }), name: file.name, takenAt: takenAt.getTime(), lat: null, lon: null, source };
      return step('place');
    }
  }

  // Which state's book this catch goes in. Without a location (the test version in Claude), the open book.
  let state = currentBook;
  if (lat != null) {
    state = inFlorida(lat, lon) ? 'FL' : inNorthCarolina(lat, lon) ? 'NC' : null;
    if (!state) return failOutside();
  }
  pending = { file, takenAt: takenAt.getTime(), lat, lon, source, state };
  await beginCard();
}

function failOutside() {
  fail('This photo was taken outside Florida and North Carolina.', ['Fieldex has field guides for Florida and North Carolina so far. More states are coming.']);
}

// The photo's date and state are known: open the right book and crop.
async function beginCard() {
  const { file, takenAt, source, state } = pending;
  if (state !== currentBook) setBook(state);
  $('search').placeholder = `Search ${BOOKS[state]} birds`;

  await startCrop(file);
  $('photo-info').textContent = `Taken ${formatDate(takenAt)} in ${BOOKS[state]} · ${source === 'camera' ? 'with the Fieldex camera' : 'uploaded from your photos'}`;
}

for (const b of document.querySelectorAll('#place [data-state]')) {
  b.addEventListener('click', async () => {
    if (!pending) return;
    if (!b.dataset.state) return failOutside();
    pending.state = b.dataset.state;
    const { file, name } = pending;
    try { await beginCard(); } catch (e) { cantOpen({ type: file.type, name }, e); }
  });
}

$('camera').addEventListener('change', (e) => { if (e.target.files[0]) fx.shutter(); handlePhoto(e.target.files[0], 'camera'); });
$('upload').addEventListener('change', (e) => handlePhoto(e.target.files[0], 'upload'));

// ----- crop: drag to move, slider to zoom -----
const crop = { bitmap: null, base: 1, zoom: 1, x: 0, y: 0, w: 0, h: 0 };

async function startCrop(file) {
  crop.bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const c = document.createElement('canvas');
  c.width = crop.bitmap.width; c.height = crop.bitmap.height;
  c.getContext('2d').drawImage(crop.bitmap, 0, 0);
  const url = await new Promise((r) => c.toBlob((b) => r(URL.createObjectURL(b)), 'image/jpeg', 0.9));
  $('crop-img').src = url;
  $('crop-img').style.width = crop.bitmap.width + 'px';
  $('crop-img').style.height = crop.bitmap.height + 'px';
  step('crop');
  const box = $('crop-box').getBoundingClientRect();
  crop.w = box.width; crop.h = box.height;
  crop.base = Math.max(crop.w / crop.bitmap.width, crop.h / crop.bitmap.height);
  crop.zoom = 1;
  $('crop-zoom').value = 1;
  crop.x = (crop.w - crop.bitmap.width * crop.base) / 2;
  crop.y = (crop.h - crop.bitmap.height * crop.base) / 2;
  drawCrop();
}

function clampCrop() {
  const s = crop.base * crop.zoom;
  crop.x = Math.min(0, Math.max(crop.w - crop.bitmap.width * s, crop.x));
  crop.y = Math.min(0, Math.max(crop.h - crop.bitmap.height * s, crop.y));
}

function drawCrop() {
  clampCrop();
  $('crop-img').style.transform = `translate(${crop.x}px, ${crop.y}px) scale(${crop.base * crop.zoom})`;
}

$('crop-zoom').addEventListener('input', (e) => {
  // zoom around the centre of the box
  const old = crop.base * crop.zoom;
  crop.zoom = +e.target.value;
  const now = crop.base * crop.zoom;
  const cx = crop.w / 2, cy = crop.h / 2;
  crop.x = cx - ((cx - crop.x) / old) * now;
  crop.y = cy - ((cy - crop.y) / old) * now;
  drawCrop();
});

{
  const pointers = new Map();
  let startDist = 0, startZoom = 1;
  const box = $('crop-box');
  box.addEventListener('pointerdown', (e) => { box.setPointerCapture(e.pointerId); pointers.set(e.pointerId, e); });
  box.addEventListener('pointermove', (e) => {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    pointers.set(e.pointerId, e);
    if (pointers.size === 1) {
      crop.x += e.clientX - prev.clientX;
      crop.y += e.clientY - prev.clientY;
      drawCrop();
    } else if (pointers.size === 2) { // pinch to zoom
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
      if (!startDist) { startDist = d; startZoom = crop.zoom; return; }
      const z = Math.min(4, Math.max(1, startZoom * (d / startDist)));
      $('crop-zoom').value = z;
      $('crop-zoom').dispatchEvent(new Event('input'));
    }
  });
  const end = (e) => { pointers.delete(e.pointerId); if (pointers.size < 2) startDist = 0; };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
}

$('crop-done').addEventListener('click', async () => {
  if (!pending) return;
  const s = crop.base * crop.zoom;
  const out = document.createElement('canvas');
  out.width = 900; out.height = 1200;
  out.getContext('2d').drawImage(crop.bitmap, -crop.x / s, -crop.y / s, crop.w / s, crop.h / s, 0, 0, 900, 1200);
  pending.photo = await new Promise((r) => out.toBlob(r, 'image/jpeg', 0.86));
  $('preview').src = URL.createObjectURL(pending.photo);
  step('pick');
  renderResults('');
  identify(pending.photo);
  $('pick').scrollIntoView({ block: 'start' });
});

// ----- photo ID: Claude suggests the top 3 (test version inside Claude) -----
let idRun = 0;
async function identify(photo) {
  const box = $('id-box');
  const run = ++idRun;
  const sample = await claudeUse('sample');
  let canImage = false;
  try { canImage = !!(sample && (await sample.limits()).images); } catch (e) { canImage = false; }
  if (!canImage) return identifyHere(photo, run);
  box.hidden = false;
  $('id-status').textContent = 'Identifying your bird…';
  $('id-matches').replaceChildren();
  const list = SPECIES.map((s) => `${s.id}: ${s.name} (${s.sci})`).join('\n');
  const where = BOOKS[(pending && pending.state) || currentBook];
  const prompt = `You are a careful ${where} bird identifier. The photo was taken in ${where}. Look at the photo and pick up to 3 likely species, ONLY from this list (id: name):\n${list}\n\n` +
    'Reply with JSON only: {"matches":[{"id":"<id from the list>","confidence":<0-100>,"sex":"male"|"female"|"unknown"}],"isBird":true|false,"note":"<one short sentence, e.g. what you see, or that the bird may not be on the list>"}. ' +
    'For sex, say male or female only when the plumage clearly shows it, otherwise unknown. Order matches from most to least likely. If no listed species fits, return an empty matches array and say so in note.';
  try {
    const res = await sample.json(prompt, { images: [photo], modelTier: 'default' });
    if (run !== idRun) return;
    const matches = (res && Array.isArray(res.matches) ? res.matches : []).filter((m) => byId[m.id]).slice(0, 3);
    $('id-status').textContent = res && res.isBird === false ? 'Claude doesn\'t see a bird in this photo. Pick from the list if there is one.'
      : matches.length ? 'Is it one of these?' : `Not sure which ${where} bird this is. Search below.`;
    $('id-note').textContent = res && typeof res.note === 'string' ? res.note : '';
    $('id-matches').replaceChildren(...matches.map((m) => {
      const s = byId[m.id];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'id-match';
      b.innerHTML = '<span class="r-name"></span><span class="id-conf"></span>';
      b.querySelector('.r-name').textContent = s.name;
      b.querySelector('.id-conf').textContent = `${Math.round(Math.max(0, Math.min(100, +m.confidence || 0)))}% sure`;
      b.addEventListener('click', () => chooseSpecies(s, m.sex));
      return b;
    }));
  } catch (e) {
    if (run !== idRun) return;
    $('id-status').textContent = e && e.code === 'rate_limited' ? 'Photo ID is busy right now. Pick from the list below.' : 'Photo ID isn\'t available right now. Pick from the list below.';
  }
}

// On the live app: a bird ID model that runs on the phone itself (no account, nothing uploaded).
function matchButton(s, label, sex) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = 'id-match';
  b.innerHTML = '<span class="r-name"></span><span class="id-conf"></span>';
  b.querySelector('.r-name').textContent = s.name;
  b.querySelector('.id-conf').textContent = label;
  b.addEventListener('click', () => chooseSpecies(s, sex));
  return b;
}
async function identifyHere(photo, run) {
  const box = $('id-box');
  box.hidden = false;
  $('id-matches').replaceChildren();
  $('id-note').textContent = '';
  $('id-status').textContent = 'Identifying your bird…';
  const slow = setTimeout(() => { if (run === idRun) $('id-note').textContent = 'The first time takes a little longer while Fieldex gets its bird guide ready.'; }, 2500);
  try {
    const { identifyOnDevice } = await import('./bird-id.js');
    const allowed = new Set(SPECIES.map((s) => s.id));
    const all = await identifyOnDevice(photo, allowed);
    if (run !== idRun) return;
    const top = all.filter((m) => m.score >= 0.02).slice(0, 3);
    const where = BOOKS[(pending && pending.state) || currentBook];
    $('id-status').textContent = top.length ? 'Is it one of these?' : `Not sure which ${where} bird this is. Search below.`;
    $('id-note').textContent = top.length ? 'Suggested by Fieldex\'s on-phone bird ID. Check it before you pick.' : 'Try cropping closer to the bird, or search by name.';
    $('id-matches').replaceChildren(...top.map((m) => matchButton(byId[m.id], `${Math.max(1, Math.round(m.score * 100))}% match`)));
  } catch (e) {
    console.warn('On-device bird ID failed', e);
    if (run !== idRun) return;
    $('id-status').textContent = 'Photo ID couldn\'t start on this device. Pick from the list below.';
    $('id-note').textContent = '';
  } finally { clearTimeout(slow); }
}

// ----- name the bird -----
$('search').addEventListener('input', (e) => renderResults(e.target.value));

function renderResults(query) {
  const q = query.trim().toLowerCase();
  const list = SPECIES.filter((s) => !q || s.name.toLowerCase().includes(q) || s.sci.toLowerCase().includes(q));
  $('results').replaceChildren(...list.map((s) => {
    const li = document.createElement('li');
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = '<span class="r-name"></span><span class="r-sci"></span>';
    b.querySelector('.r-name').textContent = s.name;
    b.querySelector('.r-sci').textContent = s.sci;
    b.addEventListener('click', () => chooseSpecies(s));
    li.append(b);
    return li;
  }));
}

// ----- male or female? (only for birds where they look different) -----
const SEX_LABEL = { male: '♂ Male', female: '♀ Female' };
// Drawn male/female signs: the ♂/♀ text characters come from a fallback font and sit off-centre.
const SEX_SVG = {
  male: '<svg class="sx-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="14" r="6"/><path d="M14.5 9.5L20 4M14.5 4H20V9.5"/></svg>',
  female: '<svg class="sx-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="6"/><path d="M12 15v7M8.5 18.5h7"/></svg>',
};
function sexMark(sex) { const i = document.createElement('span'); i.className = 'sx'; i.innerHTML = SEX_SVG[sex]; i.setAttribute('aria-label', sex === 'male' ? 'male' : 'female'); return i; }
async function chooseSpecies(species, guess) {
  if (!pending) return;
  pending.species = species;
  pending.sex = null;
  if (!species.sexes) return checkRepeat();
  $('sex-text').textContent = `${species.name}: male or female?`;
  const g = guess === 'male' || guess === 'female' ? guess : null;
  $('sex-guess').hidden = !g;
  $('sex-guess').textContent = g ? `Claude thinks this looks like a ${g}.` : '';
  for (const id of ['sex-male', 'sex-female']) {
    const on = $(id).dataset.sex === g;
    $(id).className = on ? 'primary-button' : 'secondary-button';
  }
  step('sex');
  $('sex').scrollIntoView({ block: 'start' });
}
for (const id of ['sex-male', 'sex-female', 'sex-unknown']) {
  $(id).addEventListener('click', () => {
    if (!pending || !pending.species) return;
    const v = $(id).dataset.sex;
    pending.sex = v === 'unknown' ? null : v;
    checkRepeat();
  });
}

// ----- repeat bird? -----
async function checkRepeat() {
  if (!pending || !pending.species) return;
  const species = pending.species;
  const existing = (await allCards()).filter((c) => c.speciesId === species.id);
  if (!existing.length) return makeCard();
  const favs = await getPref('favourites', {});
  const face = existing.find((c) => c.id === favs[species.id]) || existing[existing.length - 1];
  const firstOfSex = pending.sex && !existing.some((c) => c.sex === pending.sex);
  $('dupe-text').textContent = `This would be your ${ordinal(existing.length + 1)} ${species.name} card.` +
    (firstOfSex ? ` It's your first ${pending.sex}!` : '') + ' Keep it?';
  $('dupe-old').src = photoSrc(face);
  $('dupe-old').alt = `Your favorite ${species.name} card`;
  $('dupe-new').src = URL.createObjectURL(pending.photo);
  $('dupe-new').alt = 'Your new photo';
  step('dupe');
  $('dupe').scrollIntoView({ block: 'start' });
}
$('dupe-keep').addEventListener('click', () => makeCard());
$('add-restart').addEventListener('click', () => { resetAdd(); window.scrollTo(0, 0); });
$('dupe-discard').addEventListener('click', () => { resetAdd(); window.scrollTo(0, 0); });

// ----- save, then reveal -----
async function makeCard() {
  if (!pending || !pending.species) return;
  const species = pending.species;
  const existing = await allCards();
  const card = {
    id: crypto.randomUUID(),
    speciesId: species.id,
    photo: await toDataUrl(pending.photo),
    takenAt: pending.takenAt,
    lat: pending.lat,
    lon: pending.lon,
    source: pending.source,
    sex: pending.sex || null,
    state: pending.state || 'FL',
    createdAt: Date.now(),
    firstSighting: !existing.some((c) => c.speciesId === species.id)
  };
  const before = earnedBadges(existing);
  await saveCard(card);
  newBadges = earnedBadges([...existing, card]).filter((b) => !before.includes(b));
  resetAdd();
  await renderCollection();
  card.number = existing.length + 1;
  revealCard(card);
}

// The reveal: your photo develops, the rarity frame grows around it, light sweeps across, the name appears.
let revealTimers = [];
function revealCard(card) {
  const s = speciesOf(card);
  const screen = $('reveal');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pace = { common: 0.8, uncommon: 0.9, rare: 1, legendary: 1.15 }[s.tier] || 1;
  screen.style.setProperty('--glow', TIER_GLOW[s.tier]);
  screen.dataset.tier = s.tier;
  screen.dataset.cardId = card.id;
  $('reveal-kicker').textContent = card.firstSighting ? 'New species' : 'New card';
  $('reveal-title').textContent = { common: 'Nice find!', uncommon: 'Uncommon find!', rare: 'Rare find!', legendary: 'Legendary!' }[s.tier];
  const el = cardElement(card, { big: true });
  el.classList.add('rv-card');
  const sweep = document.createElement('div'); sweep.className = 'rv-sweep';
  el.querySelector('.frame').append(sweep);
  const burst = document.createElement('div'); burst.className = 'rv-burst';
  $('reveal-front').replaceChildren(burst, el);
  $('reveal-after').hidden = true;
  $('reveal-line').textContent = `${TIER_LABEL[s.tier]} · card #${String(card.number).padStart(4, '0')}` +
    (card.firstSighting ? ' · first one in your dex' : '');
  screen.className = 'reveal-screen';
  screen.hidden = false;
  revealTimers.forEach(clearTimeout);
  revealTimers = [];
  const at = (ms, f) => revealTimers.push(setTimeout(f, calm ? 0 : ms * pace));
  void screen.offsetWidth;
  screen.classList.add('rv-1');
  at(250, () => { screen.classList.add('rv-2'); fx.develop(); });
  at(1500, () => { screen.classList.add('rv-3'); fx.frame(s.tier); });
  at(2350, () => {
    screen.classList.add('rv-4');
    fx.burst(s.tier);
    if (!calm) sparkle({ common: 8, uncommon: 14, rare: 24, legendary: 44 }[s.tier]);
  });
  at(3100, () => { screen.classList.add('rv-5'); $('reveal-after').hidden = false; $('reveal-done').focus(); });
}
// Tap during the reveal to skip to the end.
$('reveal-card').addEventListener('click', () => {
  const screen = $('reveal');
  if (screen.classList.contains('rv-5')) return;
  revealTimers.forEach(clearTimeout);
  screen.classList.add('rv-1', 'rv-2', 'rv-3', 'rv-4', 'rv-5');
  $('reveal-after').hidden = false;
});

function sparkle(n) {
  const layer = document.createElement('div');
  layer.className = 'sparkles';
  for (let i = 0; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = '50%'; p.style.top = '46%';
    const a = Math.random() * Math.PI * 2, r = 120 + Math.random() * 160;
    p.style.setProperty('--dx', `${Math.cos(a) * r}px`);
    p.style.setProperty('--dy', `${Math.sin(a) * r}px`);
    p.style.animationDelay = `${Math.random() * 0.3}s`;
    p.style.background = ['#fff', '#FFE27A', '#BDE8FF', '#E3D2FF'][i % 4];
    layer.append(p);
  }
  $('reveal').append(layer);
  setTimeout(() => layer.remove(), 2200);
}

$('reveal-done').addEventListener('click', async () => {
  $('reveal').hidden = true;
  $('reveal').querySelectorAll('.sparkles').forEach((x) => x.remove());
  history.length = 0;
  history.push('collection');
  await openCard($('reveal').dataset.cardId);
  setTimeout(showNextBadge, 450);
});

// A new badge slides up in a sheet under the card you just made (one at a time).
let newBadges = [];
const earnedBadges = (cards) => { const sp = new Set(cards.map((c) => c.speciesId)); return BADGES.filter((b) => b.test(cards, sp)); };
function showNextBadge() {
  const b = newBadges.shift();
  if (!b) return;
  $('bd-img').src = `badges/${b.img}.jpg`;
  $('bd-name').textContent = b.name;
  $('bd-desc').textContent = b.desc || '';
  const sh = $('bd-sheet');
  clearTimeout(sh._t);
  sh.hidden = false;
  void sh.offsetWidth;
  sh.classList.add('open');
  fx.chime();
}
function closeBadge() {
  const sh = $('bd-sheet');
  sh.classList.remove('open');
  clearTimeout(sh._t);
  sh._t = setTimeout(() => { sh.hidden = true; showNextBadge(); }, 360);
}
$('bd-ok').addEventListener('click', closeBadge);
$('bd-sheet').addEventListener('click', (e) => { if (e.target === $('bd-sheet')) closeBadge(); });

// ---------- drawing a card ----------
function placeText(card, species) {
  if (card.placeName) return card.placeName;
  if (card.lat == null) return BOOKS[card.state] || 'Location not saved';
  if (species.sensitive) {
    const p = generalArea(card.lat, card.lon);
    return `Around ${p.lat.toFixed(2)}, ${p.lon.toFixed(2)} (general area)`;
  }
  return `${card.lat.toFixed(4)}, ${card.lon.toFixed(4)}`;
}

function cardElement(card, { big = false, onClick = null, favourite = false, tier = null } = {}) {
  const s0 = speciesOf(card);
  const s = tier ? { ...s0, tier } : s0;
  const el = document.createElement(onClick ? 'button' : 'div');
  if (onClick) { el.type = 'button'; el.addEventListener('click', onClick); }
  el.className = `card tier-${s.tier}${big ? ' big' : ''}`;
  el.innerHTML = `
    <div class="frame">
      <img class="photo" alt="">
      <div class="holo"></div>
      <div class="fade"></div>
      <div class="shine"></div>
      <div class="bottom"><span class="c-name"></span><span class="c-sci"></span><span class="c-tier"><i class="dot"></i><span class="c-tier-text"></span></span></div>
    </div>`;
  el.querySelector('.photo').src = photoSrc(card);
  el.querySelector('.photo').alt = `Your photo of a ${s.name}`;
  el.querySelector('.c-name').textContent = (favourite ? '♥ ' : '') + s.name;
  if (card.sex === 'male' || card.sex === 'female') el.querySelector('.c-name').append(sexMark(card.sex));
  el.querySelector('.c-tier-text').textContent = TIER_LABEL[s.tier];
  el.querySelector('.c-sci').textContent = s.sci;
  if (big) addShimmer(el);
  return el;
}

// Drag a finger across a big card and a light follows it.
function addShimmer(el) {
  const move = (e) => {
    if (el.closest('.card-flip.dragging')) { el.classList.remove('shimmering'); el.style.transform = ''; return; }
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${((e.clientX - r.left) / r.width) * 100}%`);
    el.style.setProperty('--my', `${((e.clientY - r.top) / r.height) * 100}%`);
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -8;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const flip = el.closest('.card-flip');
    if (flip) tiltFlip(flip, rx, ry);
    else el.style.transform = `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };
  el.addEventListener('pointerdown', (e) => { el.classList.add('shimmering'); move(e); });
  el.addEventListener('pointermove', (e) => { if (el.classList.contains('shimmering') || e.pointerType === 'mouse') { el.classList.add('shimmering'); move(e); } });
  const stop = () => {
    el.classList.remove('shimmering'); el.style.transform = '';
    const flip = el.closest('.card-flip');
    if (flip) { flip.classList.remove('tilting'); flip.style.rotate = ''; lightFlip(flip); }
  };
  el.addEventListener('pointerup', stop);
  el.addEventListener('pointerleave', stop);
  el.addEventListener('pointercancel', stop);
}

// ---------- library ----------
let libBook = localStorage.getItem('libBook') || 'Florida';
let shelfBuilt = false;
function pickBook(which, swiped) {
  const i = STATE_NAMES.indexOf(libBook);
  const next = typeof which === 'number' ? STATE_NAMES[Math.max(0, Math.min(STATE_NAMES.length - 1, i + which))] : which;
  if (next === libBook && !swiped) return;
  libBook = next;
  localStorage.setItem('libBook', libBook);
  fx.tap && fx.tap();
  selectBook($('lib-strip'), libBook);
  renderLibInfo();
}
let libCards = [];
function renderLibInfo() {
  const code = STOCKED[libBook];
  const total = bookTotal(libBook);
  $('lib-name').textContent = libBook;
  $('lib-tag').textContent = code ? '' : ' · Coming soon';
  if (code) {
    const ids = new Set(SPECIES_IN(code));
    const got = new Set(libCards.map((c) => c.speciesId).filter((id) => ids.has(id))).size;
    $('lib-meta').textContent = `${total} birds · ${got} caught · ${Math.floor((got / total) * 100)}% complete`;
  } else $('lib-meta').textContent = 'This field guide is still being written.';
  $('lib-open').textContent = code ? 'Open' : 'Soon';
  $('lib-open').disabled = !code;
}
const SPECIES_IN = (code) => MASTER.filter((s) => s[code.toLowerCase()]).map((s) => s.id);
async function renderLibrary() {
  libCards = await allCards();
  const n = new Set(libCards.map((c) => c.speciesId)).size;
  $('lib-got').textContent = String(n);
  const RC = 2 * Math.PI * 19;
  $('lib-ring-fg').setAttribute('stroke-dasharray', `${Math.max(1.5, (n / MASTER.length) * RC).toFixed(1)} ${RC.toFixed(1)}`);
  if (!shelfBuilt) { buildShelf($('lib-strip'), pickBook, openBook); shelfBuilt = true; }
  requestAnimationFrame(() => selectBook($('lib-strip'), libBook, false));
  renderLibInfo();
}
async function openBook(name) {
  const code = STOCKED[name];
  if (!code) { fx.tap && fx.tap(); return; }
  if (code !== currentBook) { setBook(code); dexFilter = 'all'; dexGroup = null; dexQuery = ''; dexColors = []; renderColorChips(); }
  localStorage.setItem('libBook', name);
  const go = async () => { await renderDex(); show('dex'); };
  // The cover lifts off the shelf and becomes the top of the Dex.
  const out = document.querySelector('.lb.out .lb-cover');
  if (document.startViewTransition && out && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    out.style.viewTransitionName = 'bookcover';
    const t = document.startViewTransition(async () => { out.style.viewTransitionName = ''; await go(); $('dx-cover').style.viewTransitionName = 'bookcover'; });
    t.finished.finally(() => { $('dx-cover').style.viewTransitionName = ''; });
  } else await go();
}
$('lib-prev').addEventListener('click', () => pickBook(-1));
$('lib-next').addEventListener('click', () => pickBook(1));
$('lib-open').addEventListener('click', () => openBook(libBook));
$('dx-lib').addEventListener('click', async () => { history.length = 0; await renderLibrary(); show('library', false); });

// ---------- collection ----------
$('f-tier').addEventListener('change', renderCollection);
$('f-sort').addEventListener('change', renderCollection);

async function renderCollection() {
  const cards = await numbered();
  const species = new Set(cards.map((c) => c.speciesId));
  $('count').textContent = String(species.size);
  $('empty').hidden = cards.length > 0;

  const tier = $('f-tier').value;
  const sort = $('f-sort').value;
  let list = cards.filter((c) => !tier || speciesOf(c).tier === tier);
  const sorters = {
    new: (a, b) => b.takenAt - a.takenAt,
    old: (a, b) => a.takenAt - b.takenAt,
    name: (a, b) => speciesOf(a).name.localeCompare(speciesOf(b).name) || b.takenAt - a.takenAt,
    rarity: (a, b) => TIER_RANK[speciesOf(b).tier] - TIER_RANK[speciesOf(a).tier] || b.takenAt - a.takenAt
  };
  list = list.sort(sorters[sort]);
  const deck = cardsView === 'deck';
  $('deck').hidden = !deck || !list.length;
  $('deck-dots').hidden = !deck || list.length < 2;
  $('grid').hidden = deck;
  $('f-sort-wrap').hidden = deck;
  $('cards-count').textContent = list.length ? plural(list.length, 'card') : '';
  $('cards-view').classList.toggle('as-grid', !deck);
  $('cards-view').setAttribute('aria-label', deck ? 'Show as grid' : 'Show as a row to swipe');
  if (!deck) {
    $('grid').replaceChildren(...list.map((c) => cardElement(c, { onClick: () => openCard(c.id) })));
    return;
  }
  $('deck').replaceChildren(...list.map((c) => {
    const slide = document.createElement('div');
    slide.className = 'deck-slide';
    slide.append(cardElement(c, { big: true, onClick: () => openCard(c.id) }));
    return slide;
  }));
  $('deck-dots').replaceChildren(...list.slice(0, 12).map(() => document.createElement('i')));
  deckIndex = 0;
  deckLayout();
}

// Size the deck from its real width so the first card opens centred, not half-way to the left.
let deckIndex = 0;
function deckLayout() {
  const deck = $('deck');
  const W = deck.clientWidth;
  if (!W || !deck.children.length) return;
  const w = Math.round(W * 0.72);
  deck.style.setProperty('--slide', w + 'px');
  deck.style.paddingLeft = deck.style.paddingRight = Math.round((W - w) / 2) + 'px';
  deck.scrollLeft = deckIndex * w;
  deckFocus();
}
new ResizeObserver(() => deckLayout()).observe($('deck'));

// The sideways deck: the card in the middle is full size, its neighbours a little smaller.
function deckFocus() {
  const deck = $('deck');
  const mid = deck.scrollLeft + deck.clientWidth / 2;
  let best = 0, bestD = Infinity;
  [...deck.children].forEach((slide, i) => {
    // Cards sit on a big wheel: the further from the middle, the lower and more tilted.
    const off = (slide.offsetLeft + slide.offsetWidth / 2 - mid) / slide.offsetWidth;
    const d = Math.abs(off);
    const t = Math.min(d, 2);
    const sign = Math.sign(off);
    slide.style.transform = `translateY(${(t * t * 22).toFixed(1)}px) rotate(${(sign * t * 7).toFixed(2)}deg) scale(${(1 - Math.min(t, 1) * 0.08).toFixed(3)})`;
    slide.style.opacity = String(1 - Math.min(t, 1) * 0.25);
    slide.style.zIndex = String(10 - Math.round(t * 3));
    if (d < bestD) { bestD = d; best = i; }
  });
  deckIndex = best;
  [...deck.children].forEach((slide, i) => {
    slide.classList.toggle('center', i === best);
  });
  $('deck-dots').querySelectorAll('i').forEach((dot, i) => dot.classList.toggle('on', i === Math.min(best, 11)));
}
$('deck').addEventListener('scroll', () => requestAnimationFrame(deckFocus), { passive: true });
$('cards-view').addEventListener('click', () => { cardsView = cardsView === 'deck' ? 'grid' : 'deck'; renderCollection(); });

async function openCard(id, reveal = false) {
  const all = await numbered();
  const card = all.find((c) => c.id === id);
  if (!card) return;
  const favs = await getPref('favourites', {});
  const fav = favs[card.speciesId];
  const mine = all.filter((c) => c.speciesId === card.speciesId).sort((a, b) => a.takenAt - b.takenAt);
  $('carousel').replaceChildren(...mine.map((c) => {
    const slide = document.createElement('div');
    slide.className = 'slide';
    slide.dataset.id = c.id;
    const el = cardElement(c, { big: true, favourite: c.id === fav });
    if (reveal && c.id === id) el.classList.add('reveal');
    const flip = document.createElement('div');
    flip.className = 'card-flip';
    flip.append(el, cardBack(c, mine));
    addEdges(flip);
    makeFlippable(flip);
    slide.append(flip);
    return slide;
  }));
  $('dots').replaceChildren(...mine.map((_, i) => {
    const d = document.createElement('button');
    d.type = 'button';
    d.setAttribute('aria-label', `Card ${i + 1} of ${mine.length}`);
    d.addEventListener('click', () => goToCard(i));
    return d;
  }));
  $('card-nav').hidden = mine.length < 2;
  show('card');
  const index = mine.findIndex((c) => c.id === id);
  const slides = $('carousel').children;
  const jump = () => $('carousel').scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: 'instant' });
  jump();
  requestAnimationFrame(jump);
  await showDetails(mine, index);
}

// The card is a thin 3D object: a front, a back, and edges you only see when it turns.
const THICK = 2;
function addEdges(flip) {
  const e = document.createElement('div');
  e.className = 'card-edges';
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = [1, 2, 3].map((k) => `<i class="layer" style="transform:translateZ(${(-k * THICK / 4).toFixed(2)}px)"></i>`).join('') +
    '<i class="side l"></i><i class="side r"></i><i class="side t"></i><i class="side b"></i>';
  flip.prepend(e);
  const shade = document.createElement('div');
  shade.className = 'flip-light';
  flip.querySelector('.card .frame')?.append(shade);
  const backShade = document.createElement('div');
  backShade.className = 'flip-light';
  flip.querySelector('.card-back')?.append(backShade);
}
// Light and shadow follow the angle: the face darkens as it turns away, the edge catches light.
function lightFlip(flip, deg) {
  const m = /rotateY\((-?[\d.]+)deg\)/.exec(flip.style.transform || '');
  const a = ((deg ?? (m ? +m[1] : 0)) % 360 + 360) % 360;
  const rad = (a * Math.PI) / 180;
  flip.style.setProperty('--turn', Math.abs(Math.sin(rad)).toFixed(3));
  flip.style.setProperty('--side', (Math.sin(rad) > 0 ? 1 : -1).toString());
  const slide = flip.parentElement;
  if (slide) slide.style.setProperty('--spread', Math.max(0.12, Math.abs(Math.cos(rad))).toFixed(3));
}
function tiltFlip(flip, rx, ry) {
  if (flip.classList.contains('dragging')) return;
  flip.classList.add('tilting');
  const ang = Math.hypot(rx, ry);
  flip.style.rotate = ang ? `${(rx / ang).toFixed(3)} ${(ry / ang).toFixed(3)} 0 ${ang.toFixed(2)}deg` : '';
  flip.style.setProperty('--tilt', (ang / 8).toFixed(3));
}

// Flip a card like a real one: drag sideways and it turns with your finger,
// then lands on whichever side is showing more when you let go.
function makeFlippable(flip) {
  let startX = 0, startY = 0, base = 0, rot = 0, active = false, dragging = false;
  const set = (deg, animate) => {
    flip.style.transition = animate ? 'transform .45s cubic-bezier(.2,.8,.2,1)' : 'none';
    flip.style.transform = `rotateY(${deg}deg)`;
    lightFlip(flip, deg);
  };
  flip.addEventListener('dragstart', (e) => e.preventDefault());
  flip.addEventListener('pointerdown', (e) => { startX = e.clientX; startY = e.clientY; active = true; dragging = false; });
  flip.addEventListener('pointermove', (e) => {
    if (!active) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!dragging) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy)) return;
      dragging = true;
      flip.classList.add('dragging');
      try { flip.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    }
    rot = base + (dx / flip.offsetWidth) * 180;
    set(rot, false);
  });
  const end = () => {
    if (!active) return;
    active = false;
    if (!dragging) return;
    dragging = false;
    flip.classList.remove('dragging');
    const moved = rot - base;
    if (Math.abs(moved) > 70) { base += moved > 0 ? 180 : -180; fx.flip(); }
    set(base, true);
    flip.classList.toggle('flipped', Math.abs(Math.round(base / 180)) % 2 === 1);
  };
  flip.addEventListener('pointerup', end);
  flip.addEventListener('pointercancel', end);
}

// Move between your cards of one bird with the arrows or the dots.
function goToCard(index) {
  const slides = $('carousel').children;
  if (!slides[index]) return;
  $('carousel').scrollTo({ left: slides[index].offsetLeft - slides[0].offsetLeft, behavior: 'smooth' });
}
function currentIndex() {
  const w = $('carousel').clientWidth + 16;
  return Math.round($('carousel').scrollLeft / w);
}
$('card-prev').addEventListener('click', () => goToCard(currentIndex() - 1));
$('card-next').addEventListener('click', () => goToCard(currentIndex() + 1));

// The back of a card: a few facts, lots of space.
function cardBack(card, mine) {
  const s = speciesOf(card);
  const el = document.createElement('div');
  el.className = `card-back tier-${s.tier}`;
  el.innerHTML = `
    <div class="cb-name"></div><div class="cb-sci"></div>
    <div class="cb-tier"><i class="dot"></i><span></span></div>
    <div class="cb-stats"></div>
    <div class="cb-map"></div>
    <div class="cb-rows"></div>
    <div class="cb-foot"></div>`;
  el.querySelector('.cb-name').textContent = s.name;
  el.querySelector('.cb-sci').textContent = s.sci;
  const tierEl = el.querySelector('.cb-tier span');
  tierEl.textContent = TIER_LABEL[s.tier];
  if (card.sex === 'male' || card.sex === 'female') { tierEl.append(' · ', sexMark(card.sex), card.sex === 'male' ? 'Male' : 'Female'); }
  if (s.sensitive) tierEl.append(' · Protected');
  // Every bird's back has the same layout: size, a range map for the state, and three rows.
  const st = card.state || 'FL';
  const f = factsFor(s.id, st);
  const stats = el.querySelector('.cb-stats');
  if (f) {
    stats.replaceChildren(...f.stats.map(([v, k]) => {
      const d = document.createElement('div');
      d.innerHTML = '<b></b><span></span>';
      d.firstChild.textContent = v; d.lastChild.textContent = k;
      return d;
    }));
  } else stats.remove();
  const mapEl = el.querySelector('.cb-map');
  const oldMap = () => { if (f && f.range) mapEl.innerHTML = (st === 'NC' ? ncMap(f.range) : floridaMap(f.range)) + `<span class="cb-map-label">Where it lives in ${BOOKS[st]}</span>`; else mapEl.remove(); };
  rangeMap(st, s.id, BOOKS[st]).then((html) => { if (html) mapEl.innerHTML = html; else oldMap(); }).catch(oldMap);
  const rows = [['Lives in', f ? f.habitat : s.where], ['In ' + BOOKS[st], s.when], ['Status', f ? f.status : '']];
  el.querySelector('.cb-rows').replaceChildren(...rows.filter((r) => r[1]).map(([k, v]) => {
    const r = document.createElement('div');
    r.className = 'cb-row';
    r.innerHTML = '<span class="k"></span><span class="v"></span>';
    r.querySelector('.k').textContent = k;
    r.querySelector('.v').textContent = v;
    return r;
  }));
  const i = mine.findIndex((c) => c.id === card.id);
  el.querySelector('.cb-foot').textContent = `Seen ${formatDate(card.takenAt)} · ${placeText(card, s)}\nCard #${String(card.number || 0).padStart(4, '0')}` + (mine.length > 1 ? ` · ${i + 1} of ${mine.length}` : '') + (card.firstSighting ? ' · First sighting' : '');
  return el;
}

// Fill in the details under the card that's currently showing.
async function showDetails(mine, index) {
  const card = mine[index];
  if (!card) return;
  openCardId = card.id;
  const s = speciesOf(card);
  const favs = await getPref('favourites', {});
  $('dots').querySelectorAll('button').forEach((d, i) => d.classList.toggle('on', i === index));
  $('card-prev').disabled = index === 0;
  $('card-next').disabled = index === mine.length - 1;
  const isFav = favs[card.speciesId] === card.id;
  $('favourite').firstElementChild.textContent = isFav ? '♥' : '♡';
  $('favourite').classList.toggle('on', isFav);
  $('favourite').disabled = false;
  $('favourite').setAttribute('aria-pressed', String(isFav));
  await renderBinderChoices(card);
}

let scrollTimer = null;
$('carousel').addEventListener('scroll', () => {
  clearTimeout(scrollTimer);
  scrollTimer = setTimeout(async () => {
    const w = $('carousel').clientWidth + 16;
    const index = Math.round($('carousel').scrollLeft / w);
    const ids = [...$('carousel').children].map((c) => c.dataset.id);
    if (ids[index] && ids[index] !== openCardId) {
      const all = await numbered();
      const mine = ids.map((i) => all.find((c) => c.id === i));
      await showDetails(mine, index);
    }
  }, 120);
});

async function renderBinderChoices(card) {
  const binders = await allBinders();
  if (!binders.length) {
    const p = document.createElement('p');
    p.className = 'hint';
    p.textContent = 'No binders yet. Make one in My cards › Binders.';
    $('binder-choices').replaceChildren(p);
    return;
  }
  $('binder-choices').replaceChildren(...binders.map((b) => {
    const inIt = b.cardIds.includes(card.id);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'chip' + (inIt ? ' on' : '');
    btn.setAttribute('aria-pressed', String(inIt));
    btn.textContent = (inIt ? '✓ ' : '+ ') + b.name;
    btn.addEventListener('click', async () => {
      b.cardIds = inIt ? b.cardIds.filter((x) => x !== card.id) : [...b.cardIds, card.id];
      if (!b.coverId || (inIt && b.coverId === card.id)) b.coverId = b.cardIds[0] || null;
      await saveBinder(b);
      await renderBinderChoices(card);
    });
    return btn;
  }));
}

$('favourite').addEventListener('click', async () => {
  fx.pop();
  const card = (await allCards()).find((c) => c.id === openCardId);
  if (!card) return;
  const favs = await getPref('favourites', {});
  if (favs[card.speciesId] === card.id) delete favs[card.speciesId];
  else favs[card.speciesId] = card.id;
  await setPref('favourites', favs);
  const scroll = $('carousel').scrollLeft;
  await openCard(card.id);
  $('carousel').scrollLeft = scroll;
});

$('to-species').addEventListener('click', async () => {
  const card = (await allCards()).find((c) => c.id === openCardId);
  if (!card) return;
  openSpeciesId = card.speciesId;
  await renderSpecies();
  show('species');
});

$('delete').addEventListener('click', async () => {
  if (!openCardId || !(await ask('Delete this card? This can\'t be undone.', 'Delete'))) return;
  await deleteCard(openCardId);
  const favs = await getPref('favourites', {});
  for (const k of Object.keys(favs)) if (favs[k] === openCardId) delete favs[k];
  await setPref('favourites', favs);
  openCardId = null;
  history.length = 0;
  await renderCollection();
  show('collection', false);
});

// ---------- dex ----------
const SILHOUETTE = '<svg class="silhouette" viewBox="0 0 64 48" aria-hidden="true"><path d="M8 34c4-9 13-15 24-14 3-7 11-9 16-5l8 1-8 4c-1 10-8 17-20 19l-12 8 3-9c-6 0-10-2-11-4z"/></svg>';

$('dex-sort').addEventListener('change', (e) => { dexSort = e.target.value; renderDex(); });
// Color chips in the search sheet: pick up to two; a third replaces the oldest.
function renderColorChips() {
  $('dx-colors').replaceChildren(...COLOR_NAMES.map(([c, name, hex]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cc' + (dexColors.includes(c) ? ' on' : '');
    b.setAttribute('aria-pressed', String(dexColors.includes(c)));
    b.innerHTML = `<i style="background:${hex}"></i>`;
    b.append(name);
    b.addEventListener('click', () => {
      dexColors = dexColors.includes(c) ? dexColors.filter((x) => x !== c) : [...dexColors, c].slice(-2);
      renderColorChips(); renderDex();
    });
    return b;
  }));
}
renderColorChips();
$('dex-search').addEventListener('input', (e) => { dexQuery = e.target.value.trim().toLowerCase(); renderDex(); });
document.querySelectorAll('[data-dex]').forEach((b) => b.addEventListener('click', () => {
  dexFilter = b.dataset.dex;
  document.querySelectorAll('[data-dex]').forEach((x) => {
    x.classList.toggle('on', x === b);
    x.setAttribute('aria-pressed', String(x === b));
  });
  renderDex();
}));

async function renderDex() {
  const cards = await numbered();
  const favs = await getPref('favourites', {});
  const caught = new Set(cards.map((c) => c.speciesId));
  $('count').textContent = String(caught.size);
  const inThis = new Set(SPECIES.map((x) => x.id));
  const got = [...caught].filter((id) => inThis.has(id)).length;
  $('dx-book').textContent = BOOKS[currentBook];
  if ($('dx-cover').dataset.book !== currentBook) { $('dx-cover').innerHTML = coverHTML(BOOKS[currentBook], true); $('dx-cover').dataset.book = currentBook; }
  const countText = `${got} of ${SPECIES.length} ${BOOKS[currentBook]} birds photographed`;
  const rows = SPECIES.map((s) => ({ s, n: s.num })).filter(({ s }) =>
    dexFilter === 'all' ||
    (dexFilter === 'caught' && caught.has(s.id)) ||
    (dexFilter === 'missing' && !caught.has(s.id)) ||
    (dexFilter === 'now' && monthsFor(s.when).has(thisMonth())) ||
    (dexFilter === 'local' && isLocal(s)) ||
    (dexFilter === 'seasonal' && !isLocal(s)) ||
    (dexFilter === 'special' && (s.tier === 'rare' || s.tier === 'legendary'))).filter(({ s }) =>
    dexWhere === 'all' || (dexWhere === 'local' ? isLocal(s) : !isLocal(s))).filter(({ s }) =>
    !dexQuery || s.name.toLowerCase().includes(dexQuery) || s.sci.toLowerCase().includes(dexQuery)).filter(({ s }) =>
    dexColors.every((c) => (COLORS[s.id] || '').includes(c))).filter(({ s }) =>
    !dexGroup || s.group === dexGroup);
  const label = { now: `around in ${MONTH_NAMES[thisMonth() - 1]}`, local: `${BOOKS[currentBook]} locals`, seasonal: 'seasonal visitors', caught: 'caught', missing: 'not seen yet', special: 'rare or legendary' }[dexFilter];
  const colorText = dexColors.map((c) => COLOR_NAMES.find((x) => x[0] === c)[1].toLowerCase()).join(' and ');
  $('dex-count').textContent = (label || dexQuery || colorText) ? `${rows.length} ${label || 'birds'}${colorText ? ` with ${colorText}` : ''}${dexQuery ? ` matching "${dexQuery}"` : ''}` : '';
  $('hero-got').textContent = String(got);
  $('hero-all').textContent = String(SPECIES.length);
  const RC = 2 * Math.PI * 19;
  $('dx-ring-fg').setAttribute('stroke-dasharray', `${Math.max(1.5, (got / SPECIES.length) * RC).toFixed(1)} ${RC.toFixed(1)}`);
  $('dx-more').classList.toggle('active', !!dexQuery || dexColors.length > 0 || dexWhere !== 'all' || dexSort !== 'family' || dexView === 'families');
  $('hero-bar').style.width = `${Math.max(1.5, (got / SPECIES.length) * 100)}%`;
  $('hero-sub').textContent = got ? `${SPECIES.length - got} birds still to find` : 'Photograph a bird to start your collection';
  const fams = dexView === 'families';
  $('dex-seg-birds').classList.toggle('on', !fams); $('dex-seg-birds').setAttribute('aria-pressed', String(!fams));
  $('dex-seg-fams').classList.toggle('on', fams); $('dex-seg-fams').setAttribute('aria-pressed', String(fams));
  $('dex-sort').parentElement.hidden = fams;
  $('dex-count').hidden = !!dexGroup;
  $('fam-head').hidden = !dexGroup;
  if (dexGroup) {
    const members = SPECIES.filter((x) => x.group === dexGroup);
    $('fam-title').textContent = dexGroup;
    $('fam-sub').textContent = `${FAMILY_BLURB[dexGroup] || ''} ${members.filter((x) => caught.has(x.id)).length} of ${members.length} seen.`;
  }
  $('dex').classList.toggle('families', dexView === 'families' && !dexGroup);
  if (dexView === 'families' && !dexGroup) { renderFamilies(rows, cards, favs, caught); return; }
  if (dexSort === 'az') rows.sort((x, y) => x.s.name.localeCompare(y.s.name));
  if (dexSort === 'rarity') rows.sort((x, y) => TIER_RANK[y.s.tier] - TIER_RANK[x.s.tier] || x.n - y.n);
  const tiles = rows.map(({ s, n }) => {
    const mine = cards.filter((c) => c.speciesId === s.id);
    const b = document.createElement('button');
    b.type = 'button';
    const special = s.tier === 'rare' || s.tier === 'legendary';
    b.className = `dex-slot tier-${s.tier}` + (mine.length ? ' caught' : special ? ' special-missing' : '');
    b.innerHTML = '<span class="slot-pic"><span class="slot-num"></span><span class="slot-name"></span></span>';
    b.querySelector('.slot-num').textContent = String(n).padStart(3, '0');
    b.querySelector('.slot-name').textContent = s.name;
    b.setAttribute('aria-label', mine.length ? `${s.name}, ${plural(mine.length, 'card')}` : `${s.name}, not seen yet`);
    const face = mine.find((c) => c.id === favs[s.id]) || mine[mine.length - 1];
    if (face && !mine.some((c) => (c.state || 'FL') === currentBook)) {
      const from = document.createElement('small');
      from.className = 'from';
      from.textContent = 'From ' + (face.state || 'FL');
      b.querySelector('.slot-name').prepend(from);
    }
    if (face) {
      const img = document.createElement('img');
      img.alt = '';
      img.src = photoSrc(face);
      b.querySelector('.slot-pic').prepend(img);
      if (s.sexes) {
        const sx = document.createElement('span');
        sx.className = 'sexes';
        sx.innerHTML = `<i class="m">${SEX_SVG.male}</i><i class="f">${SEX_SVG.female}</i>`;
        sx.querySelector('.m').classList.toggle('got', mine.some((c) => c.sex === 'male'));
        sx.querySelector('.f').classList.toggle('got', mine.some((c) => c.sex === 'female'));
        b.querySelector('.slot-pic').append(sx);
      }
      if (mine.length > 1) {
        const copies = document.createElement('span');
        copies.className = 'copies';
        copies.textContent = '×' + mine.length;
        b.querySelector('.slot-pic').append(copies);
      }
    } else {
      if (SIL[s.id]) {
        const sil = document.createElement('span');
        sil.className = 'silhouette sil-shape';
        sil.setAttribute('aria-hidden', 'true');
        sil.style.setProperty('--sil', `url(sil/${SIL[s.id]}.svg)`);
        b.querySelector('.slot-pic').append(sil);
      } else b.querySelector('.slot-pic').insertAdjacentHTML('beforeend', SILHOUETTE);
    }
    b.addEventListener('click', async () => {
      if (face) { await openCard(face.id); return; }
      openSpeciesId = s.id; await renderSpecies(); show('species');
    });
    return b;
  });
  // In family order, add a header at the start of each family with how many you've caught.
  const out = [];
  tiles.forEach((tile, k) => {
    const s = rows[k].s;
    if (false && (k === 0 || rows[k - 1].s.group !== s.group)) {
      const members = SPECIES.filter((x) => x.group === s.group);
      const head = document.createElement('div');
      head.className = 'dex-head';
      head.innerHTML = '<span class="dh-name"></span><span class="dh-count"></span>';
      head.firstChild.textContent = s.group;
      head.lastChild.textContent = `${members.filter((x) => caught.has(x.id)).length}/${members.length}`;
      out.push(head);
    }
    out.push(tile);
  });
  $('dex').replaceChildren(...out);
}

// Families: one big row per group of birds, easy to scroll through.
function renderFamilies(rows, cards, favs, caught) {
  const groups = [];
  for (const { s } of rows) {
    let g = groups[groups.length - 1];
    if (!g || g.name !== s.group) groups.push(g = { name: s.group, list: [] });
    g.list.push(s);
  }
  $('dex').replaceChildren(...groups.map((g) => {
    const members = SPECIES.filter((x) => x.group === g.name);
    const got = members.filter((x) => caught.has(x.id)).length;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'fam-row';
    b.innerHTML = '<img class="fam-photo" alt="" loading="lazy"><span class="fam-text"><span class="fam-name"></span><span class="fam-blurb"></span><span class="fam-pics"></span></span><span class="fam-ring"></span>';
    const fp = FAMILY_PHOTO[g.name];
    if (fp) b.querySelector('.fam-photo').src = fp.src; else b.querySelector('.fam-photo').remove();
    b.querySelector('.fam-name').textContent = g.name;
    b.querySelector('.fam-blurb').textContent = FAMILY_BLURB[g.name] || '';
    const pct = got / members.length;
    const C = 2 * Math.PI * 20;
    b.querySelector('.fam-ring').innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" class="ring-bg"/>${got ? `<circle cx="24" cy="24" r="20" class="ring-fg" stroke-dasharray="${(pct * C).toFixed(1)} ${C.toFixed(1)}"/>` : ''}</svg><span><b>${got}</b>/${members.length}</span>`;
    const seenHere = [...new Set(cards.filter((c) => byId[c.speciesId]?.group === g.name).map((c) => c.speciesId))];
    const pics = b.querySelector('.fam-pics');
    seenHere.slice(0, 5).forEach((sid) => {
      const mine = cards.filter((c) => c.speciesId === sid);
      const face = mine.find((c) => favs[sid] === c.id) || mine[mine.length - 1];
      const img = document.createElement('img'); img.alt = ''; img.src = photoSrc(face); pics.append(img);
    });
    if (!seenHere.length) pics.remove();
    b.setAttribute('aria-label', `${g.name}, ${got} of ${members.length} seen`);
    b.addEventListener('click', () => { dexGroup = g.name; renderDex(); window.scrollTo(0, 0); });
    return b;
  }));
}
$('dex-seg-birds').addEventListener('click', () => { dexView = 'grid'; dexGroup = null; renderDex(); });
$('dex-seg-fams').addEventListener('click', () => { dexView = 'families'; dexGroup = null; renderDex(); });
// Search, order, families and locals/seasonal live behind the magnifier.
// The sheet slides up from the bottom and back down.
function openDxSheet() {
  const sh = $('dx-sheet');
  clearTimeout(sh._t);
  sh.hidden = false;
  void sh.offsetWidth;
  sh.classList.add('open');
}
function closeDxSheet() {
  const sh = $('dx-sheet');
  sh.classList.remove('open');
  clearTimeout(sh._t);
  sh._t = setTimeout(() => { sh.hidden = true; }, 340);
}
$('dx-more').addEventListener('click', openDxSheet);
$('dx-done').addEventListener('click', closeDxSheet);
$('dx-sheet').addEventListener('click', (e) => { if (e.target === $('dx-sheet')) closeDxSheet(); });
$('dex-search').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.target.blur(); closeDxSheet(); } });
document.querySelectorAll('[data-dex-alt]').forEach((b) => b.addEventListener('click', () => {
  dexWhere = b.dataset.dexAlt;
  if (dexFilter === 'local') { dexFilter = 'all'; document.querySelectorAll('[data-dex]').forEach((x) => { x.classList.toggle('on', x.dataset.dex === 'all'); x.setAttribute('aria-pressed', String(x.dataset.dex === 'all')); }); }
  document.querySelectorAll('[data-dex-alt]').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  renderDex();
}));
$('fam-back').addEventListener('click', () => { dexGroup = null; renderDex(); window.scrollTo(0, 0); });

async function renderSpecies() {
  const s = byId[openSpeciesId];
  if (!s) return;
  const cards = (await numbered()).filter((c) => c.speciesId === s.id);
  const favs = await getPref('favourites', {});
  $('sp-name').textContent = s.name;
  $('sp-sci').textContent = s.sci;
  $('sp-tier').textContent = TIER_LABEL[s.tier];
  $('sp-tier').className = 'tier-badge ' + s.tier;
  $('sp-when').textContent = s.when || '';
  $('sp-where').textContent = s.where || '';
  $('sp-info').textContent = (cards.length ? `You have ${plural(cards.length, 'card')}.` : 'Not seen yet. Go find it!') +
    (s.sexes ? ` Males and females look different: male ${cards.some((c) => c.sex === 'male') ? '✓' : 'not yet'}, female ${cards.some((c) => c.sex === 'female') ? '✓' : 'not yet'}.` : '') +
    (s.sensitive ? ' Protected species: locations show only a general area.' : '');
  $('sp-hear').href = `https://xeno-canto.org/explore?query=${encodeURIComponent(s.sci)}`;
  loadSound(s);
  const looks = (LOOKALIKES[s.id] || []).filter((l) => byId[l.id]);
  $('sp-look-box').hidden = !looks.length;
  $('sp-look').replaceChildren(...looks.map((l) => {
    const o = byId[l.id];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'look-row';
    b.innerHTML = '<span class="look-name"></span><span class="look-tip"></span>';
    b.querySelector('.look-name').textContent = o.name + ' ›';
    b.querySelector('.look-tip').textContent = l.tip;
    b.addEventListener('click', async () => { history.push('species'); openSpeciesId = o.id; await renderSpecies(); window.scrollTo(0, 0); });
    return b;
  }));
  const fav = favs[s.id];
  const hero = cards.find((c) => c.id === fav) || cards[cards.length - 1];
  $('sp-hero').hidden = !hero;
  $('sp-hero').replaceChildren();
  if (hero) { const img = document.createElement('img'); img.alt = ''; img.src = photoSrc(hero); $('sp-hero').append(img); }
  $('sp-cards-label').hidden = !cards.length;
  cards.sort((a, b) => (b.id === fav) - (a.id === fav) || b.takenAt - a.takenAt);
  $('sp-grid').replaceChildren(...cards.map((c) => cardElement(c, { favourite: c.id === fav, onClick: () => openCard(c.id) })));
}

// ---------- sightings map ----------
const regionName = (lat, lon) => inNorthCarolina(lat, lon)
  ? (lon < -81.2 ? 'NC Mountains' : lon < -78.6 ? 'NC Piedmont' : lon > -76.1 && lat > 34.9 ? 'Outer Banks, NC' : 'NC Coast')
  : lat < 25.35 && lon > -82.2 && lon < -80.2 ? 'Florida Keys'
  : lat >= 29 && lon < -83.2 ? 'Panhandle' : lat >= 29 ? 'North Florida' : lat >= 27 ? 'Central Florida' : 'South Florida';
let mapState = null;
const cardState = (c) => c.state || (inFlorida(c.lat, c.lon) ? 'FL' : inNorthCarolina(c.lat, c.lon) ? 'NC' : null);
async function renderMap() {
  const cards = await numbered();
  const located = cards.filter((c) => typeof c.lat === 'number' && typeof c.lon === 'number' && MAP_STATES.includes(cardState(c)));
  // Show the state you're in (the open book) unless your sightings are all somewhere else.
  if (!mapState) {
    const count = (st) => located.filter((c) => cardState(c) === st).length;
    mapState = MAP_STATES.includes(currentBook) && (count(currentBook) || !located.length) ? currentBook
      : [...MAP_STATES].sort((x, y) => count(y) - count(x))[0];
  }
  $('map-states').replaceChildren(...MAP_STATES.map((st) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (st === mapState ? ' on' : '');
    b.setAttribute('aria-pressed', String(st === mapState));
    b.textContent = BOOKS[st];
    b.addEventListener('click', () => { mapState = st; renderMap(); });
    return b;
  }));
  const placed = located.filter((c) => cardState(c) === mapState);
  const pins = placed.map((c) => {
    const s = speciesOf(c);
    if (s.sensitive) { const g = generalArea(c.lat, c.lon); return { id: c.id, lat: g.lat, lon: g.lon, rough: true, tier: s.tier, name: s.name }; }
    return { id: c.id, lat: c.lat, lon: c.lon, rough: false, tier: s.tier, name: s.name };
  });
  $('sight-map').innerHTML = statePins(mapState, BOOKS[mapState], pins);
  $('sight-map').querySelectorAll('[data-card]').forEach((el) => el.addEventListener('click', () => openCard(el.dataset.card)));
  const missing = cards.length - located.length;
  $('map-note').textContent = placed.length ? 'Dashed circles are protected birds, shown only roughly.' : 'Your sightings will appear here as pins.';
  const recent = [...placed].sort((x, y) => y.takenAt - x.takenAt).slice(0, 6);
  $('sight-list').replaceChildren(...recent.map((c) => {
    const s = speciesOf(c);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sight-row';
    b.innerHTML = '<img alt=""><span class="sr-text"><b></b><span></span></span><i class="dot"></i>';
    b.querySelector('img').src = photoSrc(c);
    b.querySelector('b').textContent = s.name;
    b.querySelector('.sr-text span').textContent = `${formatDate(c.takenAt)} · ${c.placeName || regionName(c.lat, c.lon)}${s.sensitive ? ' (rough area)' : ''}`;
    b.querySelector('.dot').className = `dot tier-${s.tier}`;
    b.addEventListener('click', () => openCard(c.id));
    return b;
  }));
  if (missing) {
    const p = document.createElement('p');
    p.className = 'hint small';
    p.textContent = `${plural(missing, 'card')} with no saved location ${missing === 1 ? 'is' : 'are'} not on the map.`;
    $('sight-list').append(p);
  }
}

// ---------- binders ----------
// ---------- binders: little books with a colored cover ----------
const BINDER_COLORS = [
  ['green', '#1F9E6B', '#3DC48A', '#13734C', 'Green'],
  ['blue', '#2A47C9', '#4F6EF0', '#1A2F94', 'Blue'],
  ['coral', '#E0663F', '#F58A63', '#B04727', 'Coral'],
  ['teal', '#0E8A94', '#2DB3BC', '#09636B', 'Teal'],
  ['purple', '#7A4FD6', '#9B78F0', '#5532A6', 'Purple'],
  ['gold', '#E3A92B', '#F5C858', '#B47F12', 'Gold'],
  ['pink', '#E05C93', '#F483B0', '#B23D6E', 'Pink'],
  ['stone', '#D8D5CE', '#F1EFEA', '#B9B5AC', 'Stone']
];
const binderColor = (b) => BINDER_COLORS.find((c) => c[0] === (b && b.color))
  || BINDER_COLORS[[...String((b && b.id) || '')].reduce((n, ch) => n + ch.charCodeAt(0), 0) % (BINDER_COLORS.length - 1)];
function bookEl(color, badge) {
  const [, c, lt, dk] = color;
  const el = document.createElement('div');
  el.className = 'bbook' + (color[0] === 'stone' ? ' light' : '');
  el.style.cssText = `--c:${c};--lt:${lt};--dk:${dk}`;
  el.innerHTML = '<span class="bb-back"></span><span class="bb-pages"></span><span class="bb-cover"></span>';
  if (badge) { const t = document.createElement('span'); t.className = 'bb-tag'; t.textContent = badge; el.append(t); }
  return el;
}
function swatches(holder, current, onPick) {
  holder.replaceChildren(...BINDER_COLORS.map((col) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'swatch' + (col[0] === current ? ' on' : '');
    b.setAttribute('role', 'radio');
    b.setAttribute('aria-checked', String(col[0] === current));
    b.setAttribute('aria-label', col[4]);
    b.style.cssText = `--c:${col[1]};--lt:${col[2]}`;
    b.addEventListener('click', () => onPick(col[0]));
    return b;
  }));
}
let nbColor = 'green';
function paintNewBinder() {
  $('nb-preview').replaceChildren(bookEl(binderColor({ color: nbColor })));
  swatches($('nb-colors'), nbColor, (c) => { nbColor = c; paintNewBinder(); });
}
function openNewBinder() {
  nbColor = BINDER_COLORS[Math.floor(Math.random() * (BINDER_COLORS.length - 1))][0];
  $('binder-name').value = '';
  paintNewBinder();
  const sh = $('nb-sheet');
  clearTimeout(sh._t);
  sh.hidden = false;
  void sh.offsetWidth;
  sh.classList.add('open');
  setTimeout(() => $('binder-name').focus(), 50);
}
function closeNewBinder() {
  const sh = $('nb-sheet');
  sh.classList.remove('open');
  clearTimeout(sh._t);
  sh._t = setTimeout(() => { sh.hidden = true; }, 360);
}
$('nb-sheet').addEventListener('click', (e) => { if (e.target === $('nb-sheet')) closeNewBinder(); });
$('new-binder').addEventListener('submit', async (e) => {
  e.preventDefault();
  const name = $('binder-name').value.trim();
  if (!name) { $('binder-name').focus(); return; }
  await saveBinder({ id: crypto.randomUUID(), name, color: nbColor, cardIds: [], coverId: null, createdAt: Date.now() });
  closeNewBinder();
  await renderBinders();
});

const monthYear = (t) => new Date(t || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
async function renderBinders() {
  const binders = await allBinders();
  const cards = await numbered();
  const byCard = Object.fromEntries(cards.map((c) => [c.id, c]));
  const items = binders.map((b) => {
    const ids = b.cardIds.filter((id) => byCard[id]);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'binder';
    btn.append(bookEl(binderColor(b), String(ids.length)));
    const name = document.createElement('span');
    name.className = 'binder-name';
    name.textContent = b.name;
    const date = document.createElement('span');
    date.className = 'binder-date';
    date.textContent = monthYear(b.createdAt);
    btn.append(name, date);
    btn.setAttribute('aria-label', `${b.name}, ${plural(ids.length, 'card')}`);
    btn.addEventListener('click', async () => { openBinderId = b.id; await renderBinder(); show('binder'); });
    return btn;
  });
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'binder binder-new';
  add.innerHTML = '<span class="bb-new" aria-hidden="true">+</span><span class="binder-name">New binder</span>';
  add.addEventListener('click', openNewBinder);
  $('binders').replaceChildren(...items, add);
}

async function renderBinder() {
  const b = (await allBinders()).find((x) => x.id === openBinderId);
  if (!b) return;
  const cards = await numbered();
  const byCard = Object.fromEntries(cards.map((c) => [c.id, c]));
  $('binder-title').value = b.name;
  swatches($('binder-colors'), binderColor(b)[0], async (c) => { b.color = c; await saveBinder(b); await renderBinder(); });
  const ids = b.cardIds.filter((id) => byCard[id]);
  $('binder-empty').hidden = ids.length > 0;
  $('binder-grid').replaceChildren(...ids.map((id, i) => {
    const wrap = document.createElement('div');
    wrap.className = 'binder-item';
    wrap.append(cardElement(byCard[id], { onClick: () => openCard(id) }));
    const controls = document.createElement('div');
    controls.className = 'binder-controls';
    const mk = (label, text, fn, disabled = false) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'icon-button';
      btn.setAttribute('aria-label', label);
      btn.textContent = text;
      btn.disabled = disabled;
      btn.addEventListener('click', async () => { fn(); await saveBinder(b); await renderBinder(); });
      return btn;
    };
    const swap = (j) => { [b.cardIds[i], b.cardIds[j]] = [b.cardIds[j], b.cardIds[i]]; };
    controls.append(
      mk('Move earlier', '◀', () => swap(i - 1), i === 0),
      mk(b.coverId === id ? 'Cover card' : 'Make cover card', b.coverId === id ? '★' : '☆', () => { b.coverId = id; }),
      mk('Move later', '▶', () => swap(i + 1), i === ids.length - 1)
    );
    wrap.append(controls);
    return wrap;
  }));
}

$('binder-title').addEventListener('change', async () => {
  const b = (await allBinders()).find((x) => x.id === openBinderId);
  const name = $('binder-title').value.trim();
  if (!b || !name) return;
  b.name = name;
  await saveBinder(b);
});

$('delete-binder').addEventListener('click', async () => {
  if (!openBinderId || !(await ask('Delete this binder? Your cards stay in your collection.', 'Delete'))) return;
  await deleteBinder(openBinderId);
  openBinderId = null;
  history.length = 0;
  await renderBinders();
  await renderCollection();
  setPane('binders');
  show('collection', false);
});

// ---------- display case ----------
async function caseCards(cards, favs) {
  const chosen = (await getPref('caseCards', null));
  const byIdC = Object.fromEntries(cards.map((c) => [c.id, c]));
  if (Array.isArray(chosen)) return chosen.map((id) => byIdC[id]).filter(Boolean).slice(0, 6);
  // Until you choose: your favourites first, then the rarest, then the newest.
  return [...cards].sort((x, y) => (favs[y.speciesId] === y.id) - (favs[x.speciesId] === x.id) ||
    TIER_RANK[speciesOf(y).tier] - TIER_RANK[speciesOf(x).tier] || y.takenAt - x.takenAt)
    .filter((c, i, arr) => arr.findIndex((o) => o.speciesId === c.speciesId) === i).slice(0, 6);
}
async function renderCase(cards, favs) {
  const shown = await caseCards(cards, favs);
  const slots = [...shown, ...Array(6 - shown.length).fill(null)];
  const shelves = [slots.slice(0, 3), slots.slice(3, 6)].map((row) => {
    const shelf = document.createElement('div');
    shelf.className = 'cab-shelf';
    shelf.append(...row.map((c) => {
      const slot = document.createElement('div');
      slot.className = 'cab-slot';
      if (c) {
        const el = cardElement(c, { onClick: () => openCard(c.id) });
        el.classList.add('cab-card');
        slot.append(el);
      } else {
        const empty = document.createElement('button');
        empty.type = 'button';
        empty.className = 'cab-empty';
        empty.setAttribute('aria-label', 'Empty spot. Choose cards for the case');
        empty.addEventListener('click', openCasePicker);
        slot.append(empty);
      }
      return slot;
    }));
    return shelf;
  });
  $('case-shelves').replaceChildren(...shelves);
  $('case-note').textContent = shown.length ? `${plural(shown.length, 'card')} on display` : 'Catch a bird to fill your case';
  $('case-edit').hidden = !cards.length;
}
let casePick = [];
async function openCasePicker() {
  const cards = await numbered();
  if (!cards.length) return;
  casePick = (await caseCards(cards, await getPref('favourites', {}))).map((c) => c.id);
  const draw = () => {
    $('case-grid').replaceChildren(...cards.map((c) => {
      const el = cardElement(c, { onClick: () => {
        const k = casePick.indexOf(c.id);
        if (k >= 0) casePick.splice(k, 1); else if (casePick.length < 6) casePick.push(c.id);
        fx.tap(); draw();
      } });
      const k = casePick.indexOf(c.id);
      if (k >= 0) { el.classList.add('picked'); el.dataset.pos = String(k + 1); }
      return el;
    }));
  };
  draw();
  $('case-pick').hidden = false;
}
$('case-edit').addEventListener('click', openCasePicker);

// ---------- add cards to a binder ----------
let binderPick = [];
async function openBinderPicker() {
  const b = (await allBinders()).find((x) => x.id === openBinderId);
  if (!b) return;
  const cards = await numbered();
  binderPick = b.cardIds.filter((id) => cards.some((c) => c.id === id));
  $('bp-hint').textContent = cards.length ? 'Tap the cards you want in this binder. Tap again to take one out.' : 'You have no cards yet. Catch a bird first, then add it here.';
  const draw = () => {
    $('bp-grid').replaceChildren(...cards.map((c) => {
      const el = cardElement(c, { onClick: () => {
        const k = binderPick.indexOf(c.id);
        if (k >= 0) binderPick.splice(k, 1); else binderPick.push(c.id);
        fx.tap(); draw();
      } });
      if (binderPick.includes(c.id)) { el.classList.add('picked'); el.dataset.pos = '✓'; }
      return el;
    }));
  };
  draw();
  $('bp-pick').hidden = false;
}
$('binder-add').addEventListener('click', openBinderPicker);
$('bp-pick').addEventListener('click', (e) => { if (e.target === $('bp-pick')) $('bp-pick').hidden = true; });
$('bp-done').addEventListener('click', async () => {
  const b = (await allBinders()).find((x) => x.id === openBinderId);
  if (b) { b.cardIds = binderPick.slice(); await saveBinder(b); }
  $('bp-pick').hidden = true;
  await renderBinder();
  await renderBinders();
});
$('case-done').addEventListener('click', async () => {
  await setPref('caseCards', casePick.slice(0, 6));
  $('case-pick').hidden = true;
  await renderProfile();
});

// ---------- sound setting ----------
function drawSound() { $('sound-toggle').setAttribute('aria-checked', String(soundOn())); }
$('sound-toggle').addEventListener('click', () => { setSound(!soundOn()); drawSound(); fx.pop(); });
drawSound();

// ---------- profile ----------
const BADGE_ART = {
  diamond: '<path d="M7 9l5-5 5 5-5 11z"/><path d="M7 9h10"/>',
  star: '<path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.4L12 16l-4.9 2.7 1.1-5.4-4-3.7 5.4-.6z"/>',
  shield: '<path d="M12 3.5l7 2.5v5c0 5-3 8-7 9.5-4-1.5-7-4.5-7-9.5V6z"/>',
  sun: '<circle cx="12" cy="14" r="4"/><path d="M3 18h18M12 4v3M5 8l2 2M19 8l-2 2"/>',
  pin: '<path d="M12 20s-6-6-6-10.5a6 6 0 0 1 12 0C18 14 12 20 12 20z"/><circle cx="12" cy="9.5" r="2"/>',
  pair: '<circle cx="9" cy="10" r="4"/><circle cx="15" cy="14" r="4"/>'
};
const BADGES = [
  { icon: '1', img: 'first-catch', desc: 'Your very first card. Welcome to Fieldex.', name: 'First catch', test: (c) => c.length >= 1 },
  { icon: '10', img: '10-cards', desc: 'Ten cards in your collection.', name: '10 cards', test: (c) => c.length >= 10 },
  { icon: '5', img: '5-species', desc: 'Five different kinds of birds.', name: '5 species', test: (c, sp) => sp.size >= 5 },
  { icon: '15', img: '15-species', desc: 'Fifteen different kinds of birds.', name: '15 species', test: (c, sp) => sp.size >= 15 },
  { icon: '50', img: '50-species', desc: 'Fifty different kinds of birds.', name: '50 species', test: (c, sp) => sp.size >= 50 },
  { icon: '100', img: '100-species', desc: 'A hundred different kinds of birds.', name: '100 species', test: (c, sp) => sp.size >= 100 },
  { art: 'pair', img: 'male-female', desc: 'Both the male and the female of one bird.', name: 'Male and female', test: (c) => c.some((a) => a.sex === 'male' && c.some((b) => b.sex === 'female' && b.speciesId === a.speciesId)) },
  { art: 'diamond', img: 'rare-find', desc: 'You found a rare bird.', name: 'Rare find', test: (c) => c.some((x) => speciesOf(x).tier === 'rare') },
  { art: 'star', img: 'legendary', desc: 'You found a legendary bird.', name: 'Legendary', test: (c) => c.some((x) => speciesOf(x).tier === 'legendary') },
  { art: 'shield', img: 'protected', desc: 'You found a protected bird. Thanks for keeping your distance.', name: 'Protected bird', test: (c) => c.some((x) => speciesOf(x).sensitive) },
  { art: 'sun', img: 'early-bird', desc: 'A photo taken before 7 in the morning.', name: 'Early bird', test: (c) => c.some((x) => new Date(x.takenAt).getHours() < 7) },
  { art: 'pin', img: 'road-trip', desc: 'Two cards taken far apart.', name: 'Road trip', test: (c) => c.some((a) => c.some((b) => a.lat != null && b.lat != null && Math.hypot(a.lat - b.lat, a.lon - b.lon) > 2)) }
];

async function renderProfile() {
  if (memoryOnly) $('backup-msg').textContent = 'Heads up: this browser isn\'t keeping your cards after you close the page. Save a backup to keep them.';
  const cards = await numbered();
  const species = new Set(cards.map((c) => c.speciesId));
  $('st-species').textContent = species.size;
  $('st-cards').textContent = cards.length;
  $('st-rare').textContent = new Set(cards.filter((c) => TIER_RANK[speciesOf(c).tier] >= 2).map((c) => c.speciesId)).size;
  $('st-total').textContent = String(MASTER.length);
  $('st-bar').style.width = `${Math.max(1.5, (species.size / MASTER.length) * 100)}%`;
  $('st-left').textContent = `${MASTER.length - species.size} still to find in Florida and North Carolina`;
  const favsP = await getPref('favourites', {});
  await renderCase(cards, favsP);
  const fanCards = [...cards].sort((x, y) => (favsP[y.speciesId] === y.id) - (favsP[x.speciesId] === x.id) || TIER_RANK[speciesOf(y).tier] - TIER_RANK[speciesOf(x).tier] || y.takenAt - x.takenAt).slice(0, 3);
  $('pf-fan').replaceChildren(...fanCards.reverse().map((c) => cardElement(c)));
  $('pf-fan').dataset.n = String(fanCards.length);
  const done = BADGES.map((b) => ({ ...b, done: b.test(cards, species) })).sort((x, y) => y.done - x.done);
  $('badge-count').textContent = `${done.filter((b) => b.done).length} of ${done.length}`;
  $('st-badges').textContent = String(done.filter((b) => b.done).length);
  $('badges').replaceChildren(...done.map((b) => {
    const earned = b.done;
    const el = document.createElement('div');
    el.className = 'badge' + (earned ? ' earned' : '');
    el.innerHTML = '<span class="b-icon" aria-hidden="true"></span><span></span>';
    if (b.img) { const im = document.createElement('img'); im.src = `badges/${b.img}${earned ? '' : '-grey'}.jpg`; im.alt = ''; el.firstChild.append(im); }
    else if (b.art) el.firstChild.innerHTML = `<svg viewBox="0 0 24 24">${BADGE_ART[b.art]}</svg>`;
    else el.firstChild.textContent = b.icon;
    el.lastChild.textContent = b.name;
    el.setAttribute('aria-label', `${b.name}: ${earned ? 'earned' : 'not earned yet'}`);
    return el;
  }));
  const recent = [...cards].sort((a, b) => b.takenAt - a.takenAt);
  $('journal-empty').hidden = recent.length > 0;
  $('journal').replaceChildren(...recent.slice(0, 8).map((c) => {
    const s = speciesOf(c);
    const w = document.createElement('div');
    w.className = 'pf-r';
    w.append(cardElement(c, { onClick: () => openCard(c.id) }));
    const d = document.createElement('span');
    d.className = 'pf-date';
    d.textContent = formatDate(c.takenAt);
    w.append(d);
    w.setAttribute('aria-label', `${s.name}, ${formatDate(c.takenAt)}`);
    return w;
  }));
}

// ---------- backup ----------
const toDataUrl = (blob) => new Promise((r) => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob); });

$('backup').addEventListener('click', async () => {
  $('backup-msg').textContent = 'Preparing your backup…';
  const cards = await allCards();
  const data = {
    app: 'fieldex', version: 1, exportedAt: new Date().toISOString(),
    cards: await Promise.all(cards.map(async (c) => (c.photo instanceof Blob ? { ...c, photo: await toDataUrl(c.photo) } : c))),
    binders: await allBinders(),
    favourites: await getPref('favourites', {})
  };
  const name = `fieldex-backup-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([JSON.stringify(data)], name, { type: 'application/json' });
  try {
    const downloads = await claudeUse('downloads');
    if (downloads) {
      await downloads.save({ filename: name, data: await file.text() });
    } else if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Fieldex backup' });
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(file);
      a.download = name;
      a.click();
    }
    await setPref('lastBackup', Date.now());
    $('backup-msg').textContent = `Backup saved with ${plural(cards.length, 'card')}.`;
  } catch (e) {
    $('backup-msg').textContent = 'Backup cancelled.';
  }
});

$('restore').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    if (data.app !== 'fieldex' || !Array.isArray(data.cards)) throw new Error('not a backup');
    if (!(await ask(`Add ${plural(data.cards.length, 'card')} from this backup? Cards you already have are kept.`, 'Restore'))) return;
    const have = new Set((await allCards()).map((c) => c.id));
    let added = 0;
    for (const c of data.cards) {
      if (have.has(c.id)) continue;
      await saveCard(c);
      added++;
    }
    const binderIds = new Set((await allBinders()).map((b) => b.id));
    for (const b of data.binders || []) if (!binderIds.has(b.id)) await saveBinder(b);
    await setPref('favourites', { ...(data.favourites || {}), ...(await getPref('favourites', {})) });
    $('backup-msg').textContent = `Restored ${plural(added, 'card')}.`;
    await renderProfile();
  } catch (err) {
    $('backup-msg').textContent = 'That file isn\'t a Fieldex backup.';
  }
});

// ---------- first-run screens ----------
let obStep = 0;
function showOb(n) {
  obStep = n;
  document.querySelectorAll('.ob-slide').forEach((s) => { s.hidden = +s.dataset.step !== n; });
  document.querySelectorAll('.ob-dots span').forEach((d, i) => d.classList.toggle('on', i === n));
  $('ob-next').textContent = n === 2 ? 'Allow location and start' : 'Next';
}
function startOnboarding() { $('onboard').hidden = false; showOb(0); $('ob-next').focus(); }
function finishOnboarding() { $('onboard').hidden = true; localStorage.setItem('onboarded', '1'); }
$('ob-next').addEventListener('click', () => {
  if (obStep < 2) return showOb(obStep + 1);
  // Ask for location now, with the reason on screen, rather than mid-photo.
  currentPosition().catch(() => {}).finally(finishOnboarding);
});
$('ob-skip').addEventListener('click', finishOnboarding);
$('replay-intro').addEventListener('click', startOnboarding);

// ---------- start ----------
keepData();
renderCollection();
renderLibrary();
$('splash').addEventListener('click', () => {
  $('splash').classList.add('gone');
  sessionStorage.setItem('started', '1');
  if (!localStorage.getItem('onboarded')) startOnboarding();
});
if (sessionStorage.getItem('started')) $('splash').classList.add('gone');
if (!inClaude() && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});


// ---------- everyone starts clean ----------
// Earlier test builds added an example heron card. Remove it if it's still there.
(async function removeExampleHeron() {
  try {
    const cards = await allCards();
    if (!cards.some((c) => c.id === 'heron-example')) return;
    await deleteCard('heron-example');
    await renderCollection();
    await renderDex();
    if (!$('view-library').hidden) await renderLibrary();
  } catch (e) { console.warn('Could not remove the example card', e); }
})();

// A photo that can't be loaded (old cards saved before build 33) shows a clear note instead of a broken image.
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement) || img.dataset.lost) return;
  const holder = img.closest('.card .frame, .dex-slot .slot-pic');
  if (!holder) return;
  img.dataset.lost = '1';
  img.removeAttribute('src');
  holder.classList.add('photo-lost');
}, true);

// Clean-up: cards whose photo was lost (saved before build 33) are removed when the app opens,
// so the bird goes back to "not seen" and can be caught again. Working older photos are re-saved safely.
(async function removeLostPhotos() {
  try {
    const cards = await allCards();
    const canLoad = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(true); i.onerror = () => ok(false); i.src = src; });
    let removed = 0;
    for (const c of cards) {
      if (c.photoUrl || typeof c.photo === 'string') continue;
      const blob = c.photo instanceof Blob ? c.photo : null;
      const url = blob ? URL.createObjectURL(blob) : '';
      if (blob && await canLoad(url)) {
        try { await saveCard({ ...c, photo: await toDataUrl(blob) }); } catch (e) { /* keep as is */ }
      } else { await deleteCard(c.id); removed++; }
      if (url) URL.revokeObjectURL(url);
    }
    if (removed) { await renderCollection(); await renderDex(); if (!$('view-library').hidden) await renderLibrary(); }
  } catch (e) { console.warn('Photo clean-up skipped', e); }
})();

// Photo credits for the example family photos (Profile > Photo credits).
$('credits-list').replaceChildren(...Object.entries(FAMILY_PHOTO).map(([g, c]) => {
  const li = document.createElement('li');
  const who = document.createElement(c.url ? 'a' : 'span');
  if (c.url) { who.href = c.url; who.target = '_blank'; who.rel = 'noopener'; }
  who.textContent = c.by;
  li.append(`${c.bird} (${g}): `, who, c.url ? ` · ${c.license}` : '');
  return li;
}));

// Silhouette credits (PhyloPic). CC BY artists by name; public domain ones counted.
{
  const cc = SIL_CREDITS.filter((c) => c.lic === 'CC BY').map((c) => c.by);
  const pd = SIL_CREDITS.length - cc.length;
  $('sil-credits').textContent = `Bird silhouettes from PhyloPic (phylopic.org). CC BY 3.0/4.0: ${cc.join('; ')}. Public domain: ${pd} more artists.`;
}

// Bird sounds, played inside the app. The phone asks Wikimedia Commons for free-licence
// recordings of the species (mostly xeno-canto recordists' uploads), keeps the best three,
// and streams them as MP3 (plays on iPhone and Android). Each shows its recordist and licence.
// Results are remembered on the phone for 30 days, so each bird is looked up once.
const snd = { list: [], i: 0, id: null };
const sndAudio = $('snd-audio');
const mmss = (t) => (isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '0:00');
const stripTags = (h) => (new DOMParser().parseFromString(h || '', 'text/html').body.textContent || '').replace(/\s+/g, ' ').trim(); // DOMParser: never runs or loads anything
function stopSound() { if (!sndAudio.paused) sndAudio.pause(); }
function soundKind(t) {
  const m = /type:\s*([a-z ,-]+)/i.exec(t);
  const k = (m ? m[1] : t).toLowerCase();
  return /song/.test(k) ? 'song' : /call/.test(k) ? 'call' : '';
}
function pickSounds(pages, sci) {
  const genus = sci.split(' ')[0].toLowerCase();
  const items = [];
  for (const p of pages) {
    const v = (p.videoinfo || [])[0];
    if (!v) continue;
    const m = v.extmetadata || {};
    const lic = (m.LicenseShortName && m.LicenseShortName.value) || '';
    if (!lic || /\b(nc|nd)\b/i.test(lic.replace(/-/g, ' '))) continue; // only licences that allow use in an app
    const u = v.mime === 'audio/mpeg' ? v.url : ((v.derivatives || []).find((x) => /^audio\/mpeg/.test(x.type)) || {}).src;
    const by = stripTags(m.Artist && m.Artist.value).slice(0, 60);
    if (!u || !by) continue;
    const desc = stripTags(m.ImageDescription && m.ImageDescription.value);
    if (!(p.title + ' ' + desc).toLowerCase().includes(genus)) continue;
    const xc = (/XC ?(\d{3,7})/.exec(p.title) || [])[1] || '';
    const d = Math.round(v.duration || 0);
    const k = soundKind(p.title + ' ' + desc);
    const score = (d >= 8 && d <= 75 ? 3 : d > 4 && d <= 150 ? 1 : -3) + (k === 'song' ? 2 : 0) + (xc ? 1 : 0);
    items.push({ u: u.split('?')[0], d, k, by, l: lic, p: v.descriptionurl, xc, score, key: xc || p.title });
  }
  items.sort((a, b) => b.score - a.score);
  const seen = new Set();
  return items.filter((x) => !seen.has(x.key) && seen.add(x.key)).slice(0, 3).map(({ score, key, ...r }) => r);
}
async function fetchSounds(s) {
  const key = 'fieldex-snd-' + s.id;
  try { const c = JSON.parse(localStorage.getItem(key)); if (c && Date.now() - c.at < (c.list.length ? 30 : 1) * 864e5) return c.list; } catch {}
  const ask = async (gen) => {
    const q = new URLSearchParams({ action: 'query', ...gen, prop: 'videoinfo', viprop: 'url|mime|derivatives|extmetadata',
      viextmetadatafilter: 'LicenseShortName|Artist|ImageDescription', format: 'json', origin: '*' });
    const data = await (await fetch('https://commons.wikimedia.org/w/api.php?' + q)).json();
    if (data.error) throw new Error(data.error.code);
    return Object.values((data.query && data.query.pages) || {});
  };
  let pages;
  try { pages = await ask({ generator: 'search', gsrnamespace: '6', gsrsearch: `filetype:audio "${s.sci}"`, gsrlimit: '25' }); }
  catch { // search busy: fall back to the species' sound folders on Commons
    const cat = (c) => ask({ generator: 'categorymembers', gcmtitle: c, gcmtype: 'file', gcmlimit: '40' });
    pages = [...await cat(`Category:${s.sci} (audio files)`), ...await cat(`Category:Audio files of ${s.sci}`)];
  }
  const list = pickSounds(pages, s.sci);
  try { localStorage.setItem(key, JSON.stringify({ at: Date.now(), list })); } catch {}
  return list;
}
function setRecording(i) {
  const r = snd.list[i];
  snd.i = i;
  stopSound();
  sndAudio.src = r.u;
  $('snd-kind').textContent = r.k === 'call' ? 'Hear its call' : r.k === 'song' ? 'Hear its song' : 'Hear this bird';
  $('snd-time').textContent = r.d ? mmss(r.d) : '';
  $('snd-bar').value = 0;
  $('snd-bar').disabled = false;
  $('snd-play').disabled = false;
  $('snd-by').textContent = `Recording: ${r.by}${r.xc ? ` (xeno-canto XC${r.xc})` : ''},`;
  $('snd-lic').textContent = r.l;
  $('snd-lic').href = r.p;
  $('snd-next').hidden = snd.list.length < 2;
  $('snd-play').classList.remove('playing', 'loading');
}
async function loadSound(s) {
  if (snd.id === s.id) return;
  snd.id = s.id;
  snd.list = [];
  stopSound();
  sndAudio.removeAttribute('src');
  // While looking: show the player, waiting.
  $('sp-sound').hidden = false;
  $('sp-hear').hidden = true;
  $('snd-kind').textContent = 'Hear this bird';
  $('snd-time').textContent = '';
  $('snd-by').textContent = 'Finding a recording…';
  $('snd-lic').textContent = '';
  $('snd-next').hidden = true;
  $('snd-bar').value = 0;
  $('snd-bar').disabled = true;
  $('snd-play').disabled = true;
  $('snd-play').classList.add('loading');
  let list = [];
  let failed = false;
  try { list = await fetchSounds(s); } catch { failed = true; }
  if (snd.id !== s.id) return;
  if (failed) snd.id = null; // try again next time the page opens // moved on to another bird meanwhile
  snd.list = list;
  $('snd-play').classList.remove('loading');
  if (list.length) setRecording(0);
  else { $('sp-sound').hidden = true; $('sp-hear').hidden = false; } // none free to play here: offer xeno-canto instead
}
$('snd-play').addEventListener('click', () => {
  if (sndAudio.paused) {
    $('snd-play').classList.add('loading');
    sndAudio.play().catch(() => { $('snd-play').classList.remove('loading'); toastSound(); });
  } else sndAudio.pause();
});
function toastSound() { $('snd-time').textContent = navigator.onLine ? "Couldn't play" : 'Needs signal'; }
$('snd-next').addEventListener('click', () => { setRecording((snd.i + 1) % snd.list.length); sndAudio.play().catch(toastSound); $('snd-play').classList.add('loading'); });
sndAudio.addEventListener('playing', () => { $('snd-play').classList.add('playing'); $('snd-play').classList.remove('loading'); $('snd-play').setAttribute('aria-label', 'Pause recording'); });
sndAudio.addEventListener('pause', () => { $('snd-play').classList.remove('playing', 'loading'); $('snd-play').setAttribute('aria-label', 'Play recording'); });
sndAudio.addEventListener('ended', () => { $('snd-bar').value = 0; });
sndAudio.addEventListener('error', () => { $('snd-play').classList.remove('playing', 'loading'); if (sndAudio.getAttribute('src')) toastSound(); });
sndAudio.addEventListener('timeupdate', () => {
  const d = sndAudio.duration;
  if (!isFinite(d) || !d) return;
  if (!snd.dragging) $('snd-bar').value = Math.round((sndAudio.currentTime / d) * 1000);
  $('snd-time').textContent = `${mmss(sndAudio.currentTime)} / ${mmss(d)}`;
});
$('snd-bar').addEventListener('input', () => { snd.dragging = true; });
$('snd-bar').addEventListener('change', () => {
  snd.dragging = false;
  const d = sndAudio.duration;
  if (isFinite(d) && d) sndAudio.currentTime = ($('snd-bar').value / 1000) * d;
});
