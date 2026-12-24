// Tata letak identitas GeografIna — Minimalis Tipografi (Swiss Flat).
// Semua ukuran mengikuti kanvas 1080 × 1920 (9:16).
export const GADING = '#F7F1E3';
export const NAVY = '#1D3557';
export const RED = '#E63946';
export const BLUE = '#457B9D';
export const YELLOW = '#FFB703';
export const BLOCK_TOP = 626;
export const BLOCK_BOTTOM = 1339;

const LEFT = 95;
const TITLE_LEFT = 92;
const TITLE_TOP = 324;
const TITLE_WIDTH = 896;
const KICKER_WIDTH = 842;
const CAPTION_TOP = 1507;
const PLACE_Y = 1377;
const THEME_LABELS = {
  atlas: 'ATLAS',
  archive: 'ARSIP',
  data: 'DATA',
  field: 'LAPANGAN',
  coast: 'PESISIR',
  culture: 'BUDAYA',
};

export const sectionLabel = theme => THEME_LABELS[theme] ?? 'ATLAS';

const clamp = value => Math.min(1, Math.max(0, value));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const smooth = t => {
  const n = clamp(t);
  return n * n * (3 - 2 * n);
};
const mix = (a, b, t) => a + (b - a) * t;

function shape(g, points, fill) {
  g.beginPath();
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.closePath();
  g.fillStyle = fill;
  g.fill();
}

function stroke(g, points, color, width) {
  g.beginPath();
  points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
  g.strokeStyle = color;
  g.lineWidth = width;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  g.stroke();
}

function drawLeader(g, points, progress) {
  const pieces = points.slice(1).map((end, i) => ({
    start: points[i], end, length: Math.hypot(end[0] - points[i][0], end[1] - points[i][1]),
  }));
  let remaining = pieces.reduce((total, piece) => total + piece.length, 0) * progress;
  const visible = [points[0]];
  for (const { start, end, length } of pieces) {
    if (remaining <= 0) break;
    const t = Math.min(1, remaining / length);
    visible.push([mix(start[0], end[0], t), mix(start[1], end[1], t)]);
    remaining -= length;
  }
  stroke(g, visible, RED, 3);
}

// Latar datar: bidang gading penuh dan blok biru solid untuk panggung diorama.
export function background() {
  const canvas = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
  const g = canvas.getContext('2d');
  g.fillStyle = GADING;
  g.fillRect(0, 0, 1080, 1920);
  g.fillStyle = BLUE;
  g.fillRect(0, BLOCK_TOP, 1080, BLOCK_BOTTOM - BLOCK_TOP);
  return canvas;
}

export function brandMark(g, brand, emblem) {
  g.save();
  g.drawImage(brand, 99, 156, 80, 61);
  g.font = '800 46px Jakarta';
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.letterSpacing = '-1.8px';
  g.fillStyle = NAVY;
  g.fillText('GeografIna', 218, 187, 560);
  g.restore();
  if (!emblem) return;
  g.save();
  g.fillStyle = NAVY;
  g.beginPath();
  g.roundRect(881, 147, 104, 104, 19);
  g.fill();
  const scale = Math.min(70 / emblem.naturalWidth, 70 / emblem.naturalHeight);
  const width = emblem.naturalWidth * scale, height = emblem.naturalHeight * scale;
  g.drawImage(emblem, 881 + (104 - width) / 2, 147 + (104 - height) / 2, width, height);
  g.restore();
}

// Label kecil bernomor babak: kotak merah + teks navy berjarak.
export function chapterLabel(g, label) {
  if (!label) return;
  g.save();
  g.fillStyle = RED;
  g.fillRect(LEFT, 280, 24, 24);
  g.font = '800 22px Jakarta';
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.letterSpacing = '3.5px';
  g.fillStyle = NAVY;
  g.fillText(String(label).toLocaleUpperCase('id-ID'), 134, 293, 846);
  g.restore();
}

function wrapWords(g, text, maxWidth) {
  const words = String(text).trim().split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (const word of words) {
    const attempt = line ? line + ' ' + word : word;
    if (!line || g.measureText(attempt).width <= maxWidth) line = attempt;
    else {
      lines.push(line);
      line = word;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function layoutTitle(g, heading, kicker) {
  const kickerSize = 31, kickerLh = 39;
  let chosen = null;
  for (let size = 95; size >= 60; size -= 3) {
    g.font = `800 ${size}px Jakarta`;
    g.letterSpacing = `${(-0.05 * size).toFixed(2)}px`;
    const lines = heading ? wrapWords(g, heading, TITLE_WIDTH) : [];
    const lh = size * 0.98;
    g.font = `700 ${kickerSize}px Jakarta`;
    g.letterSpacing = '-0.3px';
    const kickerLines = kicker ? wrapWords(g, kicker, KICKER_WIDTH) : [];
    const gap = lines.length ? Math.max(24, Math.round(size * 0.36)) : 0;
    const height = lines.length * lh + (kickerLines.length ? gap + kickerLines.length * kickerLh : 0);
    const maxLines = size >= 84 ? 2 : 3;
    chosen = {
      size, lines, lh, gap, kickerLines, kickerSize, kickerLh,
      kickerTop: TITLE_TOP + lines.length * lh + gap, height,
    };
    if (lines.length <= maxLines && TITLE_TOP + height <= BLOCK_TOP - 16) break;
  }
  return chosen;
}

// Blok judul Swiss Flat: label babak, judul navy besar dan rapat, kicker biru.
export function titleBlock(g, label, heading, kicker = '') {
  g.save();
  if (label) chapterLabel(g, label);
  if (!heading && !kicker) {
    g.restore();
    return;
  }
  const layout = layoutTitle(g, heading || '', kicker || '');
  if (layout.lines.length) {
    g.font = `800 ${layout.size}px Jakarta`;
    g.letterSpacing = `${(-0.05 * layout.size).toFixed(2)}px`;
    g.fillStyle = NAVY;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    layout.lines.forEach((line, i) => {
      g.fillText(line, TITLE_LEFT, TITLE_TOP + (i + 0.5) * layout.lh, TITLE_WIDTH + 40);
    });
  }
  if (layout.kickerLines.length) {
    g.font = `700 ${layout.kickerSize}px Jakarta`;
    g.letterSpacing = '-0.3px';
    g.fillStyle = BLUE;
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    layout.kickerLines.forEach((line, i) => {
      g.fillText(line, LEFT, layout.kickerTop + (i + 0.5) * layout.kickerLh, KICKER_WIDTH + 30);
    });
  }
  g.restore();
}

// Label tempat minimal: kotak merah + rubrik biru + nama navy.
export function lowerThird(g, brand, title, category) {
  const titleText = String(title ?? '').toLocaleUpperCase('id-ID');
  const categoryText = category ? String(category).toLocaleUpperCase('id-ID') : '';
  if (!titleText && !categoryText) return;
  g.save();
  g.fillStyle = RED;
  g.fillRect(LEFT, PLACE_Y - 10, 20, 20);
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  g.letterSpacing = '2px';
  const parts = [];
  if (categoryText) {
    parts.push({ text: categoryText, weight: 700, color: BLUE });
    parts.push({ text: '  ·  ', weight: 700, color: BLUE });
  }
  if (titleText) parts.push({ text: titleText, weight: 800, color: NAVY });
  let total = 0;
  for (const part of parts) {
    g.font = `${part.weight} 25px Jakarta`;
    total += g.measureText(part.text).width;
  }
  const scale = total > 870 ? 870 / total : 1;
  g.translate(LEFT + 32, PLACE_Y + 1);
  g.scale(scale, scale);
  let x = 0;
  for (const part of parts) {
    g.font = `${part.weight} 25px Jakarta`;
    g.fillStyle = part.color;
    g.fillText(part.text, x, 0);
    x += g.measureText(part.text).width;
  }
  g.restore();
}

const STOPWORDS = new Set((
  'yang dan di ke dari untuk pada dengan dalam itu ini atau sebagai oleh karena akan tidak bukan juga sudah telah masih lebih para sebuah seorang sejak hingga sampai saat ketika bagi agar supaya adalah ialah merupakan menjadi ada bisa dapat harus kami kita mereka kamu saya ia dia tentang terhadap secara antara serta bahwa jika kalau maka lalu kemudian namun tetapi tapi hanya saja punya memiliki membuat banyak sedikit sangat paling semua setiap tiap beberapa dua tiga satu'
).split(' '));
const cleanWord = token => token.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '').toLocaleLowerCase('id-ID');

function pickHighlight(tokens, explicit) {
  if (explicit) {
    const target = cleanWord(String(explicit));
    if (target) {
      let found = tokens.findIndex(token => cleanWord(token) === target);
      if (found < 0) found = tokens.findIndex(token => cleanWord(token).includes(target));
      if (found >= 0) return found;
    }
  }
  let chosen = -1;
  tokens.forEach((token, i) => {
    const word = cleanWord(token);
    if (word.length >= 6 && !STOPWORDS.has(word)) chosen = i;
  });
  return chosen;
}

// Strip caption kuning solid: teks navy tebal rata kiri, satu kata kunci disorot blok navy.
export function captionStrip(g, caption, options = {}) {
  if (!caption) return;
  const raw = typeof caption === 'string' ? caption : caption.text;
  if (!raw || !raw.trim()) return;
  const x = 92, width = 896, padX = 43, padTop = 38, padBottom = 40;
  const tokens = raw.trim().split(/\s+/);
  const explicit = options.highlight ?? (typeof caption === 'object' ? caption.highlight : null);
  const highlight = pickHighlight(tokens, explicit);
  let size = 40, lh = 50.4, lines = [];
  for (const candidate of [40, 38, 36, 34, 32]) {
    size = candidate;
    lh = size * 1.26;
    g.save();
    g.font = `700 ${size}px Jakarta`;
    g.letterSpacing = '-0.4px';
    const space = g.measureText(' ').width;
    const widths = tokens.map((token, i) => g.measureText(token).width + (i === highlight ? 16 : 0));
    lines = [];
    let line = [], lineWidth = 0;
    tokens.forEach((_, i) => {
      const add = widths[i] + (line.length ? space : 0);
      if (line.length && lineWidth + add > width - 2 * padX) {
        lines.push(line);
        line = [];
        lineWidth = 0;
      }
      lineWidth += widths[i] + (line.length ? space : 0);
      line.push(i);
    });
    if (line.length) lines.push(line);
    g.restore();
    if (lines.length <= 3) break;
  }
  g.save();
  g.font = `700 ${size}px Jakarta`;
  g.letterSpacing = '-0.4px';
  g.textBaseline = 'middle';
  g.textAlign = 'left';
  const space = g.measureText(' ').width;
  const height = padTop + lines.length * lh + padBottom;
  g.fillStyle = YELLOW;
  g.fillRect(x, CAPTION_TOP, width, height);
  lines.forEach((line, row) => {
    const cy = CAPTION_TOP + padTop + row * lh + lh / 2;
    let cx = x + padX;
    for (const i of line) {
      const wordWidth = g.measureText(tokens[i]).width;
      if (i === highlight) {
        const boxHeight = Math.round(size * 1.14);
        g.fillStyle = NAVY;
        g.beginPath();
        g.roundRect(cx - 8, cy - boxHeight / 2, wordWidth + 16, boxHeight, 5);
        g.fill();
        g.fillStyle = GADING;
        g.fillText(tokens[i], cx, cy + 1);
        cx += wordWidth + 16 + space;
      } else {
        g.fillStyle = NAVY;
        g.fillText(tokens[i], cx, cy + 1);
        cx += wordWidth + space;
      }
    }
  });
  g.restore();
}

export function drawTransition(g, before, after, type, t) {
  const p = smooth(t);
  g.save();
  g.beginPath();
  g.rect(0, 560, 1080, 800);
  g.clip();
  if (type === 'dissolve') {
    g.globalAlpha = 1 - p;
    g.drawImage(before, 0, 0);
    g.globalAlpha = p;
    g.drawImage(after, 0, 0);
  } else if (type === 'slide') {
    const edge = 1080 * (1 - p);
    g.save();
    g.clip(new Path2D(`M0 560H${edge}V1360H0Z`));
    g.drawImage(before, -112 * p, 0);
    g.restore();
    g.clip(new Path2D(`M${edge} 560H1080V1360H${edge}Z`));
    g.drawImage(after, 112 * (1 - p), 0);
  } else {
    const edge = mix(-590, 1080, p);
    const foot = edge + 590;
    g.save();
    g.clip(new Path2D(`M${edge} 560H1671V1360H${foot}Z`));
    g.drawImage(before, 0, 0);
    g.restore();
    g.clip(new Path2D(`M0 560H${edge}L${foot} 1360H0Z`));
    g.drawImage(after, 0, 0);
  }
  g.restore();
}

const extent = rings => rings.flat().reduce(([l, t, r, b], [x, y]) =>
  [Math.min(l, x), Math.min(t, y), Math.max(r, x), Math.max(b, y)],
[Infinity, Infinity, -Infinity, -Infinity]);

function fit([left, top, right, bottom], wide, tall) {
  return [(left + right) / 2, (top + bottom) / 2, Math.min(wide / (right - left), tall / (bottom - top))];
}

function pathFor(rings) {
  const path = new Path2D();
  for (const ring of rings) {
    const [[x, y], ...points] = ring;
    path.moveTo(x, y);
    for (const [px, py] of points) path.lineTo(px, py);
    path.closePath();
  }
  return path;
}

function revealBoundary(g, rings, amount) {
  const segments = [];
  let total = 0;
  for (const ring of rings) {
    for (let i = 1; i <= ring.length; i++) {
      const a = ring[i - 1], b = ring[i % ring.length];
      const length = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (length) {
        segments.push({ a, b, length, newRing: i === 1 });
        total += length;
      }
    }
  }
  g.beginPath();
  let left = total * clamp(amount);
  for (const { a, b, length, newRing } of segments) {
    if (left <= 0) break;
    if (newRing) g.moveTo(...a);
    const part = Math.min(1, left / length);
    g.lineTo(mix(a[0], b[0], part), mix(a[1], b[1], part));
    left -= length;
  }
  g.strokeStyle = NAVY;
  g.lineWidth = 4;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.stroke();
}

export function contourOpening(g, brand, data, emblem) {
  const { code, category, geography, title, context } = data;
  const subject = geography.find(item => item.id === code);
  const bounds = extent(subject.rings);
  const full = geography.reduce(([l, t, r, b], { rings }) => {
    const [x0, y0, x1, y1] = extent(rings);
    return [Math.min(l, x0), Math.min(t, y0), Math.max(r, x1), Math.max(b, y1)];
  }, [Infinity, Infinity, -Infinity, -Infinity]);
  const view = fit(full, 826, 640);
  const close = fit(bounds, 400, 330);
  const zoomLimit = code.includes('.') ? 2.9 : 8;
  const focus = close[2] > view[2] * 1.62 ? [close[0], close[1], Math.min(close[2], view[2] * zoomLimit)] : view;
  const [name, deck = ''] = title.split(/\s+[-–—]\s+(.+)/u);
  const plate = geography.map(({ id, rings }) => ({ id, path: pathFor(rings) }));
  const topo = background('atlas');
  const mapLayer = Object.assign(document.createElement('canvas'), { width: 1080, height: 1920 });
  const map = mapLayer.getContext('2d');
  const openingLabel = `${String(category).toLocaleUpperCase('id-ID')} · ${String(context ?? '').toLocaleUpperCase('id-ID')}`;
  const placeLabel = context ? `Peta ${context} masa kini` : 'Peta masa kini';
  return function drawOpening(time, hook, answerAt, reduced, mapFocusAt = answerAt) {
    g.drawImage(topo, 0, 0);
    const reveal = reduced ? Number(time >= answerAt) : ease((time - answerAt) / .72);
    const surveyAt = Math.max(0, mapFocusAt - 2.38);
    const survey = time >= surveyAt;
    const zoomDuration = Math.min(1.1, Math.max(.36, mapFocusAt - surveyAt));
    const zoom = reduced ? Number(survey) : smooth((time - surveyAt) / zoomDuration);
    const centerY = 984;
    const mx = mix(view[0], focus[0], zoom);
    const my = mix(view[1], focus[1], zoom);
    const scale = mix(view[2], focus[2], zoom);
    const project = ([x, y]) => [515 + (x - mx) * scale, centerY + (y - my) * scale];
    const rings = subject.rings.map(r => r.map(project));
    const [entry] = rings[0];
    const mapReveal = reduced ? Number(time >= mapFocusAt) : ease((time - mapFocusAt) / .72);
    const lift = 50 * mapReveal;
    const trace = reduced ? Number(survey) : ease((time - (mapFocusAt - 1.18)) / .9);
    map.clearRect(0, 0, 1080, 1920);
    map.save();
    map.beginPath();
    map.rect(60, BLOCK_TOP + 10, 960, BLOCK_BOTTOM - BLOCK_TOP - 20);
    map.clip();
    map.save();
    map.translate(515 - mx * scale, centerY - my * scale);
    map.scale(scale, scale);
    for (const [y, color] of [[10, '#2F6382'], [0, '#6FA2C2']]) {
      map.save();
      map.translate(0, y / scale);
      map.fillStyle = color;
      for (const { path } of plate) map.fill(path, 'evenodd');
      if (!y) {
        map.lineWidth = 1.6 / scale;
        map.strokeStyle = '#A9CBE0';
        for (const { path } of plate) map.stroke(path);
      }
      map.restore();
    }
    map.restore();
    const mask = pathFor(rings);
    if (lift > 0) {
      for (let i = 0; i <= lift; i += 2) {
        map.save();
        map.translate(0, -i);
        map.fillStyle = i < lift * .62 ? '#C08A00' : '#D99B00';
        map.fill(mask, 'evenodd');
        map.restore();
      }
    }
    map.save();
    map.translate(0, -lift);
    if (lift > 0) {
      map.fillStyle = YELLOW;
      map.fill(mask, 'evenodd');
      map.save();
      map.translate(0, 1.5);
      map.lineWidth = 2.4;
      map.strokeStyle = NAVY;
      map.stroke(mask);
      map.restore();
    }
    if (trace) revealBoundary(map, rings, trace);
    map.restore();
    map.restore();
    g.drawImage(mapLayer, 0, 0);
    if (survey && time < mapFocusAt + .6 && entry[0] > 82 && entry[0] < 1000) {
      const leader = reduced ? 1 : ease((time - (mapFocusAt - 2.08)) / .86);
      const points = [[104, 224], [42, 268], [42, BLOCK_TOP - 24], [entry[0], BLOCK_TOP - 24], [entry[0], entry[1]]];
      g.save();
      g.globalAlpha = (1 - mapReveal) * .8;
      drawLeader(g, points, leader);
      g.restore();
    }
    brandMark(g, brand, emblem);
    chapterLabel(g, openingLabel);
    const hookFade = time < answerAt ? Math.min(1, (answerAt - time) * 3.5) : 0;
    if (hookFade > 0) {
      g.save();
      g.globalAlpha = hookFade;
      g.translate(0, 12 * (1 - hookFade));
      titleBlock(g, null, hook?.[0] ?? '', hook?.[1] ?? '');
      g.restore();
    }
    if (reveal > 0) {
      g.save();
      g.globalAlpha = reveal;
      g.translate(0, 17 * (1 - reveal));
      titleBlock(g, null, name, deck);
      g.restore();
    }
    lowerThird(g, brand, placeLabel, null);
  };
}
