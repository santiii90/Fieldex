// Minimal JPEG EXIF reader: returns { date: Date|null, lat: number|null, lon: number|null }.
// Only reads what Fieldex needs: when the photo was taken and where.
export function readExif(buffer) {
  const view = new DataView(buffer);
  const result = { date: null, lat: null, lon: null };
  if (view.byteLength < 4 || view.getUint16(0) !== 0xffd8) return result; // not a JPEG
  let offset = 2;
  while (offset + 4 <= view.byteLength) {
    const marker = view.getUint16(offset);
    const size = view.getUint16(offset + 2);
    if (marker === 0xffe1 && view.getUint32(offset + 4) === 0x45786966) { // "Exif"
      return parseTiff(view, offset + 10, result);
    }
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) break; // start of image data
    offset += 2 + size;
  }
  return result;
}

function parseTiff(view, start, result) {
  const little = view.getUint16(start) === 0x4949;
  const u16 = (o) => view.getUint16(start + o, little);
  const u32 = (o) => view.getUint32(start + o, little);
  const readIfd = (ifdOffset) => {
    const tags = {};
    if (start + ifdOffset + 2 > view.byteLength) return tags;
    const count = u16(ifdOffset);
    for (let i = 0; i < count; i++) {
      const e = ifdOffset + 2 + i * 12;
      if (start + e + 12 > view.byteLength) break;
      tags[u16(e)] = { type: u16(e + 2), count: u32(e + 4), valueOffset: e + 8 };
    }
    return tags;
  };
  const ascii = (t) => {
    const at = t.count > 4 ? u32(t.valueOffset) : t.valueOffset;
    let s = '';
    for (let i = 0; i < t.count - 1 && start + at + i < view.byteLength; i++) s += String.fromCharCode(view.getUint8(start + at + i));
    return s;
  };
  const rationals = (t) => {
    const at = u32(t.valueOffset);
    const out = [];
    for (let i = 0; i < t.count; i++) {
      const den = u32(at + i * 8 + 4);
      out.push(den ? u32(at + i * 8) / den : 0);
    }
    return out;
  };
  const ifd0 = readIfd(u32(4));
  if (ifd0[0x8769]) { // Exif sub-IFD
    const exif = readIfd(u32(ifd0[0x8769].valueOffset));
    const tag = exif[0x9003] || exif[0x9004]; // DateTimeOriginal / DateTimeDigitized
    const raw = tag ? ascii(tag) : (ifd0[0x0132] ? ascii(ifd0[0x0132]) : '');
    const m = raw.match(/^(\d{4}):(\d{2}):(\d{2}) (\d{2}):(\d{2}):(\d{2})/);
    if (m) result.date = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]);
  }
  if (ifd0[0x8825]) { // GPS IFD
    const gps = readIfd(u32(ifd0[0x8825].valueOffset));
    if (gps[2] && gps[4]) {
      const toDeg = ([d, m, s]) => d + m / 60 + s / 3600;
      let lat = toDeg(rationals(gps[2]));
      let lon = toDeg(rationals(gps[4]));
      if (gps[1] && ascii({ ...gps[1], count: 2 }) === 'S') lat = -lat;
      if (gps[3] && ascii({ ...gps[3], count: 2 }) === 'W') lon = -lon;
      if (lat || lon) { result.lat = lat; result.lon = lon; }
    }
  }
  return result;
}
