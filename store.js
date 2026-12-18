// Saves cards (with their photos), binders and favourites on the phone using IndexedDB.
const DB_NAME = 'fieldex';

// If the browser blocks or stalls storage (some in-app browsers do), fall back to
// keeping things in memory so the app still works; cards then last until the page closes.
let dbPromise = null;
export let memoryOnly = false;
const mem = { cards: new Map(), binders: new Map(), prefs: new Map() };
const KEYS = { cards: 'id', binders: 'id', prefs: 'key' };

function open() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('storage timed out')), 2500);
    let req;
    try { req = indexedDB.open(DB_NAME, 2); } catch (e) { clearTimeout(timer); reject(e); return; }
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('cards')) db.createObjectStore('cards', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('binders')) db.createObjectStore('binders', { keyPath: 'id' });
      if (!db.objectStoreNames.contains('prefs')) db.createObjectStore('prefs', { keyPath: 'key' });
    };
    req.onsuccess = () => { clearTimeout(timer); resolve(req.result); };
    req.onerror = () => { clearTimeout(timer); reject(req.error); };
  }).catch((e) => { memoryOnly = true; console.warn('Fieldex: using memory storage', e); return null; });
  return dbPromise;
}

function memStore(store) {
  const m = mem[store];
  const r = (result) => ({ result });
  return {
    put: (v) => { m.set(v[KEYS[store]], v); return r(v[KEYS[store]]); },
    get: (k) => r(m.get(k)),
    getAll: () => r([...m.values()]),
    delete: (k) => { m.delete(k); return r(undefined); }
  };
}

async function run(store, mode, fn) {
  const db = await open();
  if (!db) { const req = fn(memStore(store)); return req && req.result; }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, mode);
    const req = fn(tx.objectStore(store));
    tx.oncomplete = () => resolve(req && req.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const saveCard = (card) => run('cards', 'readwrite', (s) => s.put(card));
export const allCards = async () =>
  ((await run('cards', 'readonly', (s) => s.getAll())) || []).sort((a, b) => a.createdAt - b.createdAt);

export async function deleteCard(id) {
  await run('cards', 'readwrite', (s) => s.delete(id));
  // Take the card out of any binder too.
  for (const b of await allBinders()) {
    if (b.cardIds.includes(id)) {
      b.cardIds = b.cardIds.filter((c) => c !== id);
      if (b.coverId === id) b.coverId = b.cardIds[0] || null;
      await saveBinder(b);
    }
  }
}

export const saveBinder = (binder) => run('binders', 'readwrite', (s) => s.put(binder));
export const deleteBinder = (id) => run('binders', 'readwrite', (s) => s.delete(id));
export const allBinders = async () =>
  ((await run('binders', 'readonly', (s) => s.getAll())) || []).sort((a, b) => a.createdAt - b.createdAt);

export async function getPref(key, fallback) {
  const row = await run('prefs', 'readonly', (s) => s.get(key));
  return row ? row.value : fallback;
}
export const setPref = (key, value) => run('prefs', 'readwrite', (s) => s.put({ key, value }));

// Ask the browser not to clear our data when space runs low.
export async function keepData() {
  if (navigator.storage && navigator.storage.persist) {
    try { await navigator.storage.persist(); } catch (e) { /* not supported */ }
  }
}
