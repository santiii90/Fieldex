// Rough outline of Florida (lat, lon), good to a few km. Used only to check a photo was taken in Florida.
const OUTLINE = [
  [31.00, -87.60], [30.99, -85.00], [30.71, -84.86], [30.71, -82.05], [30.36, -82.04],
  [30.58, -81.40], [29.80, -81.20], [28.70, -80.55], [27.20, -80.10], [25.80, -80.05],
  [25.10, -80.25], [24.45, -81.80], [24.50, -82.20], [25.10, -81.20], [25.90, -81.80],
  [26.70, -82.30], [27.80, -82.90], [28.90, -82.80], [29.70, -83.50], [30.05, -84.30],
  [29.60, -85.30], [30.10, -86.00], [30.25, -87.50], [30.30, -87.60]
];

// A more detailed outline, used only to draw the map.
const MAP_OUTLINE = [
  [31.00, -87.60], [31.00, -86.50], [31.00, -85.00], [30.70, -84.86], [30.62, -83.60], [30.57, -82.20],
  [30.70, -82.05], [30.72, -81.45], [30.33, -81.39], [29.90, -81.29], [29.20, -81.00], [28.75, -80.70],
  [28.45, -80.55], [28.00, -80.53], [27.45, -80.28], [26.95, -80.08], [26.30, -80.07], [25.77, -80.13],
  [25.45, -80.33], [25.25, -80.40], [25.15, -80.75], [24.95, -80.55], [24.70, -81.05], [24.60, -81.50],
  [24.55, -81.80], [24.65, -81.60], [24.80, -81.00], [25.10, -80.90], [25.35, -81.15], [25.85, -81.70],
  [26.15, -81.82], [26.50, -82.05], [26.95, -82.35], [27.30, -82.58], [27.60, -82.75], [27.95, -82.85],
  [28.40, -82.70], [28.80, -82.75], [29.10, -83.05], [29.60, -83.40], [29.95, -83.85], [30.05, -84.30],
  [29.90, -84.50], [29.70, -85.00], [29.68, -85.35], [30.00, -85.55], [30.15, -85.75], [30.38, -86.50],
  [30.32, -87.20], [30.28, -87.52]
];

// A small map of Florida as SVG, with the parts where a bird lives shaded.
// range: 'statewide', or a list of areas: 'panhandle', 'north', 'central', 'south', 'keys'.
const AREAS = {
  panhandle: { lat: [29, 31.2], lon: [-87.8, -83.2] },
  north: { lat: [29, 31.2], lon: [-83.2, -79] },
  central: { lat: [27, 29.2], lon: [-87.8, -79] },
  south: { lat: [24.9, 27.2], lon: [-87.8, -79] },
  keys: { lat: [24.3, 25.4], lon: [-87.8, -80.2] }
};
export function floridaMap(range = 'statewide') {
  const W = 200, H = 160, lon0 = -87.8, lon1 = -79.8, lat0 = 24.3, lat1 = 31.2;
  const x = (lon) => ((lon - lon0) / (lon1 - lon0)) * W;
  const y = (lat) => H - ((lat - lat0) / (lat1 - lat0)) * H;
  const d = 'M' + MAP_OUTLINE.map(([la, lo]) => `${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('L') + 'Z';
  const areas = range === 'statewide' ? [] : range;
  const rects = areas.map((a) => AREAS[a]).filter(Boolean).map((r) =>
    `<rect x="${x(r.lon[0]).toFixed(1)}" y="${y(r.lat[1]).toFixed(1)}" width="${(x(r.lon[1]) - x(r.lon[0])).toFixed(1)}" height="${(y(r.lat[0]) - y(r.lat[1])).toFixed(1)}"/>`).join('');
  const fill = range === 'statewide'
    ? `<path d="${d}" class="fm-range"/>`
    : `<clipPath id="fm-clip">${rects}</clipPath><path d="${d}" class="fm-range" clip-path="url(#fm-clip)"/>`;
  return `<svg viewBox="0 0 ${W} ${H}" class="fl-map" role="img" aria-label="Range map of Florida"><path d="${d}" class="fm-land"/>${fill}<path d="${d}" class="fm-edge"/></svg>`;
}

export function inFlorida(lat, lon) {
  let inside = false;
  for (let i = 0, j = OUTLINE.length - 1; i < OUTLINE.length; j = i++) {
    const [yi, xi] = OUTLINE[i];
    const [yj, xj] = OUTLINE[j];
    if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// Blur a location into a general area: rounds to about 5 km, used for sensitive species.
export function generalArea(lat, lon) {
  const step = 0.05;
  return { lat: Math.round(lat / step) * step, lon: Math.round(lon / step) * step };
}

// A bigger map of Florida with a pin for each sighting. Protected birds get a soft circle instead.
const PIN_COLOR = { common: '#3B6FF0', uncommon: '#1FB57F', rare: '#D9A520', legendary: '#A77BFF' };
export function floridaPins(pins = []) {
  const W = 320, H = 280, lon0 = -87.8, lon1 = -79.8, lat0 = 24.3, lat1 = 31.2;
  const x = (lon) => ((lon - lon0) / (lon1 - lon0)) * W;
  const y = (lat) => H - ((lat - lat0) / (lat1 - lat0)) * H;
  const d = 'M' + MAP_OUTLINE.map(([la, lo]) => `${x(lo).toFixed(1)},${y(la).toFixed(1)}`).join('L') + 'Z';
  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const marks = pins.map((p) => {
    const cx = x(p.lon).toFixed(1), cy = y(p.lat).toFixed(1), col = PIN_COLOR[p.tier] || PIN_COLOR.common;
    const shape = p.rough
      ? `<circle cx="${cx}" cy="${cy}" r="14" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-dasharray="3 3"/>`
      : `<circle cx="${cx}" cy="${cy}" r="6" fill="${col}" stroke="#fff" stroke-width="2"/>`;
    return `<g class="pin" data-card="${esc(p.id)}" role="button" tabindex="0"><title>${esc(p.name)}</title><circle cx="${cx}" cy="${cy}" r="16" fill="transparent"/>${shape}</g>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" class="pin-map" role="img" aria-label="Map of your sightings in Florida"><path d="${d}" class="fm-land"/><path d="${d}" class="fm-edge"/>${marks}</svg>`;
}
