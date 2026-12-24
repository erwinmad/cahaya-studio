import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const codeFormat = /^\d{2}(?:\.\d{2}(?:\.\d{2}(?:\.\d{4})?)?)?$/u;

function collection(code) {
  switch (code.split('.').length) {
    case 1: return 'provinsi.geojson';
    case 2: return `kab-kota/${code.slice(0, 2)}.geojson`;
    case 3: return `kecamatan/${code.slice(0, 2)}.geojson`;
    default: return `desa-kelurahan/${code.slice(0, 2)}/${code.slice(0, 5)}.geojson`;
  }
}

const rings = ({ geometry }) => geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat();

export async function geometriKontur(directory, codes, title, category) {
  const [code] = codes ?? [];
  if (codes?.length !== 1 || typeof code !== 'string' || !/^\d{2}(?:\.\d{2})?$/u.test(code)) {
    throw new Error('Opening Kontur GeografIna perlu satu kode provinsi atau kabupaten/kota.');
  }
  const file = await readFile(join(directory, 'geojson', collection(code)), 'utf8');
  const { features } = JSON.parse(file);
  const feature = features.find(row => row.id === code);
  if (!feature) throw new Error(`Geometri opening belum tersedia untuk kode ${code}.`);
  const latitude = rings(feature)[0][0][1] * Math.PI / 180;
  const factor = Math.cos(latitude);
  const geometry = features.map(row => ({
    id: row.id,
    name: row.properties.nama,
    rings: rings(row).map(ring => ring.map(([lon, lat]) => [
      Number(((lon * factor + lat) * Math.sqrt(3) / 2).toFixed(5)),
      Number(((lon * factor - lat) / 2).toFixed(5)),
    ])),
  }));
  const provinces = code.includes('.')
    ? JSON.parse(await readFile(join(directory, 'geojson', 'provinsi.geojson'), 'utf8')).features
    : [];
  const parent = provinces.find(row => row.id === code.slice(0, 2));
  return { code, title, category, context: parent?.properties.nama ?? 'Indonesia', geography: geometry };
}

function inside(point, ring) {
  const [x, y] = point;
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i];
    const [c, d] = ring[j];
    if ((b > y) !== (d > y) && x < a + (c - a) * (y - b) / (d - b)) hit = !hit;
  }
  return hit;
}

const contains = (point, outlines) => outlines.reduce((hit, ring) => inside(point, ring) !== hit, false);

export async function petaIsometrik(directory, codes = [], contextCode) {
  if (!Array.isArray(codes) || codes.some(code => typeof code !== 'string' || !codeFormat.test(code))) {
    throw new Error('kodePeta harus berupa daftar kode Kemendagri, misalnya ["32.03"].');
  }
  const load = async file => JSON.parse(await readFile(join(directory, 'geojson', file), 'utf8')).features;
  const collections = [...new Set(codes.length ? codes.map(collection) : ['provinsi.geojson'])];
  const features = (await Promise.all(collections.map(load))).flat().filter(feature => !codes.length || codes.includes(feature.id));
  if (!features.length || codes.some(code => !features.some(row => row.id === code))) {
    throw new Error(`Geometri opening belum tersedia untuk kode ${codes.join(', ')}.`);
  }
  let contextFeatures = [];
  if (contextCode) {
    if (!/^\d{2}$/u.test(contextCode) || !codes.length || codes.some(code => !code.startsWith(`${contextCode}.`))) {
      throw new Error('Kode konteks opening harus provinsi yang menaungi wilayah sorotan.');
    }
    contextFeatures = (await load('provinsi.geojson')).filter(row => row.id === contextCode);
    if (!contextFeatures.length) throw new Error(`Geometri provinsi ${contextCode} tidak tersedia.`);
  }

  const allRings = features.flatMap(rings);
  const extentRings = contextFeatures.length ? contextFeatures.flatMap(rings) : allRings;
  const factor = Math.cos(extentRings[0][0][1] * Math.PI / 180);
  const rotate = ([lon, lat]) => [(lon * factor + lat) * Math.sqrt(3) / 2, (lon * factor - lat) / 2];
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  for (const ring of extentRings) for (const position of ring) {
    const [x, y] = rotate(position);
    x1 = Math.min(x1, x); x2 = Math.max(x2, x);
    y1 = Math.min(y1, y); y2 = Math.max(y2, y);
  }
  const scale = Math.min(710 / (x2 - x1), 380 / (y2 - y1));
  const project = position => {
    const [x, y] = rotate(position);
    return [Math.round(450 + (x - (x1 + x2) / 2) * scale), Math.round(278 + (y - (y1 + y2) / 2) * scale)];
  };
  const path = ring => {
    const points = [];
    for (const position of ring) {
      const next = project(position).join(',');
      if (next !== points.at(-1)) points.push(next);
    }
    return points.length >= 3 ? `M${points.join('L')}Z` : '';
  };

  const paths = features.map(feature => rings(feature).map(path).join('')).filter(Boolean);
  const silhouettes = paths.map((data, index) => `<path id="p${index}" d="${data}" fill-rule="evenodd"/>`).join('');
  let outlines = '';
  let detail = '';
  let labels = '';
  if (codes.length === 1 && codes[0].length <= 5) {
    const children = await load(codes[0].length === 2 ? `kab-kota/${codes[0]}.geojson` : `kecamatan/${codes[0].slice(0, 2)}.geojson`);
    const districts = children.filter(row => row.id.startsWith(`${codes[0]}.`));
    outlines = districts.map((row, i) => `<path fill="${['#91ad6b', '#a9be80', '#a1b478', '#9db477'][i % 4]}" d="${rings(row).map(path).join('')}" fill-rule="evenodd"/>`).join('');
    if (codes[0] === '32.03') {
      const outline = allRings.map(ring => ring.map(project));
      const districtOutline = code => districts.filter(row => row.id === code).flatMap(rings).map(ring => ring.map(project));
      const city = districtOutline('32.03.01');
      const coast = districtOutline('32.03.23');
      const dots = [];
      for (let y = 104; y < 453; y += 14) for (let x = 175; x < 735; x += 18) {
        const point = [x + (y % 3) * 4, y + (x % 5)];
        if (contains(point, outline)) dots.push(point);
      }
      detail = dots.map(([x,y], i) => {
        if (contains([x,y], city)) {
          const height = 12 + i % 7;
          return `<g transform="translate(${x} ${y})"><path fill="#ceb18b" d="M-8-4 0 1v-${height}l-8-5z"/><path fill="#a08364" d="M0 1 8-4v-${height}l-8 5z"/><path fill="#edcf9e" d="M-8 ${-4-height} 0 ${1-height} 8 ${-4-height} 0 ${-9-height}z"/></g>`;
        }
        if (i % 3 === 0 || contains([x,y], coast)) return '';
        const size = 6 + i % 5;
        return `<g transform="translate(${x} ${y})"><path fill="#755a3b" d="M-1 0h2v-6h-2z"/><path fill="#769750" d="M-${size} -5 0 ${-size*2} ${size} -5 0 -1z"/><path fill="#527c46" d="M0 ${-size*2} ${size} -5 0 -1z"/></g>`;
      }).join('');
      const anchor = outline => {
        const points = outline.flat();
        if (!points.length) return null;
        const xs = points.map(point => point[0]);
        const ys = points.map(point => point[1]);
        const center = [Math.round((Math.min(...xs) + Math.max(...xs)) / 2),
          Math.round((Math.min(...ys) + Math.max(...ys)) / 2)];
        for (let offset = 0; offset < 42; offset += 3) {
          for (const [dx, dy] of [[0, offset], [0, -offset], [offset, 0], [-offset, 0]]) {
            const candidate = [center[0] + dx, center[1] + dy];
            if (contains(candidate, outline)) return candidate;
          }
        }
        return points[0];
      };
      const callout = (point, caption, side) => {
        if (!point) return '';
        const [x, groundY] = point;
        const y = groundY - (contextCode ? 12 : 0);
        const baseline = y - (caption === 'CIDAUN' ? 106 : 59);
        const tip = x + side * 34;
        return `<g class="geo-callout"><path class="geo-leader" pathLength="1" d="M${x} ${y}V${baseline}H${tip}"/><circle cx="${x}" cy="${y}" r="5"/><text class="geo-label" x="${tip + side * 7}" y="${baseline + 5}" text-anchor="${side < 0 ? 'end' : 'start'}">${caption}</text></g>`;
      };
      labels = callout(anchor(contextCode ? outline : city), 'CIANJUR', -1)
        + (contextCode ? '' : callout(anchor(coast), 'CIDAUN', -1));
    }
  }
  const contextPaths = contextFeatures.map(feature => rings(feature).map(path).join('')).join('');
  const contextName = contextFeatures.length
    ? String(contextFeatures[0].properties.nama).toLocaleUpperCase('id').replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    : '';
  const contextLabel = contextName ? `<text class="geo-label" x="420" y="316">${contextName}</text>` : '';
  const layers = (id, top, bottom, color) => Array.from({ length: bottom - top + 1 },
    (_, index) => `<use href="#${id}" y="${bottom - index}" fill="${color}"/>`).join('');
  const contextLayer = contextPaths
    ? `<use href="#geo-province" y="26" fill="#dce8da"/>${layers('geo-province', 1, 19, '#71967e')}<use href="#geo-province" fill="#bad3b6" stroke="#eaf1df" stroke-width="2"/>`
    : '';
  return `<svg class="geo-art" data-layout-allow-overflow xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 620" role="img" aria-label="Peta wilayah dalam diorama isometrik"><defs><g id="land">${silhouettes}</g>
  <path id="geo-province" d="${contextPaths}" fill-rule="evenodd"/>
  <clipPath id="land-clip" clipPathUnits="userSpaceOnUse">${paths.map(data => `<path d="${data}" clip-rule="evenodd"/>`).join('')}</clipPath></defs>
  <g class="geo-board">${contextLayer}
  ${contextCode ? layers('land', -11, 0, '#b67c37') : layers('land', 1, 18, '#6c947e')}
  <use href="#land" y="${contextCode ? -12 : 0}" fill="${contextCode ? '#e4b865' : '#aec9a8'}" stroke="#f2f3dd" stroke-width="2"/>
  ${contextCode ? '' : `<g clip-path="url(#land-clip)" stroke="#e3e7b9" stroke-width="1">${outlines}</g>${detail}`}</g>${contextLabel}${labels}</svg>`;
}
