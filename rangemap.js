// Card-back range map: the real state outline and where the bird lives there, by season.
// The map data is large, so each state's file is only loaded the first time a card back needs it.
const FILES = { FL: () => import('./ranges-fl.js'), NC: () => import('./ranges-nc.js') };
const SEASONS = [['w', 'Winter'], ['s', 'Summer'], ['y', 'All year']];

export async function rangeMap(st, id, stateName) {
  const load = FILES[st];
  if (!load) return null;
  const { OUTLINE, RANGES } = await load();
  const r = RANGES[id];
  if (!r) return null;
  const { w, h, d } = OUTLINE;
  const layers = SEASONS.filter(([k]) => r[k]).map(([k]) => `<path d="${r[k]}" class="rm-${r.a ? 'a' : k}"/>`).join('');
  const svg = `<svg viewBox="-2 -2 ${w + 4} ${h + 4}" class="fl-map rm-map rm-${st.toLowerCase()}" role="img" aria-label="Range map of ${stateName}">`
    + `<defs><pattern id="rm-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" fill="#DCE4F0"/><rect width="2" height="5" fill="#A9BAD3"/></pattern></defs><path d="${d}" class="fm-land"/>${layers}<path d="${d}" class="fm-edge"/></svg>`;
  const shown = SEASONS.filter(([k]) => r[k]);
  const key = !r.a && (shown.length > 1 || !r.y)
    ? `<span class="rm-key">${[...shown].reverse().map(([k, n]) => `<span><i class="rm-${k}"></i>${n}</span>`).join('')}</span>` : '';
  const legend = `<span class="cb-map-label">${r.a ? 'Rough area' : 'Where it lives'} in ${stateName}</span>` + key;
  return svg + legend;
}
