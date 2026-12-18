// The library: one shelf of state field guides, A to Z. The chosen book stands face-out.
import { STATE_NAMES, ABBR, BOOK_COLOR, OUTLINE, STOCKED } from './states.js';
import { listFor, BOOKS } from './species.js';

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const color = (n) => BOOK_COLOR[n] || ['#2C6E63', '#fff'];
// Spines vary a little in thickness, like real books (same width every time).
export const spineWidth = (n) => 42 + ((n.length * 7 + n.charCodeAt(0)) % 11);
export const bookTotal = (n) => (STOCKED[n] ? listFor(STOCKED[n]).length : null);

export function spineHTML(n) {
  const [bg, fg] = color(n);
  const words = n.split(' ');
  const fs = n.length > 12 ? 19 : n.length > 8 ? 21 : 23;
  const title = words.length > 1 && n.length > 10 ? words.map((w) => `<span>${esc(w)}</span>`).join('') : `<span>${esc(n)}</span>`;
  return `<span class="sp${fg !== '#fff' ? ' lt' : ''}" style="background-color:${bg};color:${fg}">` +
    `<svg viewBox="-3 -3 106 106" aria-hidden="true"><path d="${OUTLINE[n]}" fill="currentColor"/></svg>` +
    `<span class="t" style="font-size:${fs}px">${title}</span><span class="ab">${ABBR[n]}</span></span>`;
}

let artId = 0;
function art(n) {
  const p = OUTLINE[n];
  const id = 'bk' + (artId++);
  let rays = '';
  for (let a = 0; a < 360; a += 6) {
    const r = (a * Math.PI) / 180;
    rays += `<line x1="50" y1="50" x2="${(50 + 90 * Math.cos(r)).toFixed(1)}" y2="${(50 + 90 * Math.sin(r)).toFixed(1)}"/>`;
  }
  let ticks = '';
  for (let a = 0; a < 360; a += 15) {
    const r = (a * Math.PI) / 180;
    ticks += `<line x1="${(50 + 62 * Math.cos(r)).toFixed(1)}" y1="${(50 + 62 * Math.sin(r)).toFixed(1)}" x2="${(50 + 70 * Math.cos(r)).toFixed(1)}" y2="${(50 + 70 * Math.sin(r)).toFixed(1)}"/>`;
  }
  return `<svg viewBox="-22 -22 144 144" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><clipPath id="${id}"><path d="${p}"/></clipPath></defs>` +
    `<circle cx="50" cy="50" r="66" fill="none" stroke="currentColor" stroke-width=".5" opacity=".35"/>` +
    `<g stroke="currentColor" stroke-width=".9" opacity=".35">${ticks}</g>` +
    `<path d="${p}" fill="currentColor" opacity=".14"/>` +
    `<g clip-path="url(#${id})"><g stroke="currentColor" stroke-width=".45" opacity=".55">${rays}</g><circle cx="50" cy="50" r="7" fill="currentColor" opacity=".7"/></g>` +
    `<path d="${p}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
}

export function coverHTML(n, big) {
  const [bg, fg] = color(n);
  const total = bookTotal(n);
  const size = big ? (n.length > 10 ? 40 : 48) : (n.length > 10 ? 34 : 42);
  return `<span class="cv" style="background-color:${bg};color:${fg}">` +
    `<span class="k">Field guide · Birds of</span>` +
    `<span class="t" style="font-size:${size}px">${n.split(' ').map(esc).join('<br>')}</span>` +
    `<span class="art">${art(n)}</span>` +
    `<span class="ft"><span>${total ? total + ' birds' : 'Coming soon'}</span><span>Fieldex</span></span></span>`;
}

// Builds the shelf once; select() turns a book face-out.
export function buildShelf(strip, onPick, onOpen) {
  strip.replaceChildren(...STATE_NAMES.map((n) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lb' + (STOCKED[n] ? ' stocked' : '');
    b.dataset.state = n;
    b.style.setProperty('--w', spineWidth(n) + 'px');
    b.setAttribute('aria-label', `${n} field guide${STOCKED[n] ? '' : ', coming soon'}`);
    b.innerHTML = `<span class="lb-box"><span class="lb-spine">${spineHTML(n)}</span><span class="lb-cover"></span></span>`;
    b.style.setProperty('--s', spineWidth(n) + 'px');
    // Tap a spine to turn it out; tap the face-out book to open it.
    let x0 = null, moved = false;
    b.addEventListener('pointerdown', (e) => { x0 = e.clientX; moved = false; });
    b.addEventListener('pointermove', (e) => { if (x0 != null && Math.abs(e.clientX - x0) > 8) moved = true; });
    b.addEventListener('pointerup', (e) => {
      if (x0 == null) return;
      const dx = e.clientX - x0; x0 = null;
      if (b.classList.contains('out') && Math.abs(dx) > 36) onPick(dx < 0 ? 1 : -1, true);
    });
    b.addEventListener('click', () => {
      if (moved) return;
      if (b.classList.contains('out')) onOpen(n); else onPick(n);
    });
    return b;
  }));
}

export const COVER_W = () => Math.min(268, Math.round(window.innerWidth * 0.66));

// Each book is a real 3D block: spine and cover share an edge. Turning a book out rotates the
// whole block a quarter turn while its slot widens and the shelf glides, all on one clock.
const turn = new Map();           // state name -> 0 (spine out) .. 1 (cover out)
let raf = 0;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const DUR = 620;

function pose(b, p) {
  const S = spineWidth(b.dataset.state), C = COVER_W();
  const a = (1 - p) * Math.PI / 2, sin = Math.sin(a), cos = Math.cos(a);
  b.style.width = (C * cos + S * sin).toFixed(2) + 'px';
  b.style.marginLeft = (6 * p).toFixed(2) + 'px';
  b.style.marginRight = (10 * p).toFixed(2) + 'px';
  const box = b.firstElementChild;
  box.style.width = C + 'px';
  box.style.transform = `translateX(${(S * sin).toFixed(2)}px) rotateY(${((1 - p) * 90).toFixed(2)}deg)`;
  b.style.setProperty('--shade-c', (sin * 0.4).toFixed(3));
  b.style.setProperty('--shade-s', (cos * 0.3).toFixed(3));
  b.style.zIndex = p > 0 ? '2' : '';
}

export function selectBook(strip, name, smooth = true) {
  cancelAnimationFrame(raf);
  const items = [...strip.children];
  const from = new Map();
  items.forEach((b) => {
    const n = b.dataset.state, on = n === name;
    if (on) { const cover = b.querySelector('.lb-cover'); if (!cover.firstChild) cover.innerHTML = coverHTML(n); }
    b.classList.toggle('out', on);
    const p0 = turn.get(n) || 0, p1 = on ? 1 : 0;
    if (p0 !== p1 || !b.style.width) from.set(b, [p0, p1]);
  });
  const target = () => {
    const b = items.find((x) => x.dataset.state === name);
    return Math.max(0, b.offsetLeft - strip.offsetLeft + b.offsetWidth / 2 - strip.clientWidth / 2);
  };
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!smooth || reduce) {
    items.forEach((b) => { const p = b.dataset.state === name ? 1 : 0; turn.set(b.dataset.state, p); pose(b, p); });
    strip.scrollLeft = target();
    return;
  }
  const s0 = strip.scrollLeft, t0 = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - t0) / DUR), e = ease(t);
    from.forEach(([a, z], b) => { const p = a + (z - a) * e; turn.set(b.dataset.state, p); pose(b, p); });
    strip.scrollLeft = s0 + (target() - s0) * e;
    if (t < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
}

export { STATE_NAMES, STOCKED, BOOKS };
