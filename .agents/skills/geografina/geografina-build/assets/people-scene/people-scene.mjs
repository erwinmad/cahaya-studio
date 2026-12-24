import { iso, tri, C, TOPS, LEGS, onPlane, fillPoly, facet, rect, drawPerson, drawSeated, ss, eo, seg, lerp } from './kit.js';

const WIDTH = 1080;
const HEIGHT = 1920;
const METRE = 72;
const ground = '#E8DBCA';
const grout = '#D9CAB7';
const pathStone = '#F1E8D8';
const lawn = '#BFCCAD';
const water = '#9ABCB8';
const teal = '#729483';
const roofs = '#9D5942';
const mint = '#E6EBD5';
const soil = '#B88E64';
const cream = '#F5EBDC';
const black = '#2A2E29';

iso.W = WIDTH;
iso.H = HEIGHT;

let g;
let shot;
let localTime;
let reduced;
let emblem;
let brand;
let place;

const tones = new Map();
function palette(colour) {
  if (!tones.has(colour)) tones.set(colour, tri(colour));
  return tones.get(colour);
}

function plane(x, y, z, w, d, colour) {
  fillPoly(g, rect(x, x + w, y, y + d).map(([a, b]) => iso.P(a, b, z)), colour);
}

function solid(x, y, z, w, d, h, colour) {
  iso.box(x, y, z, w, d, h, palette(colour), { bias: -z - h / 2 });
}

function line(points, colour, width = 2) {
  g.strokeStyle = colour;
  g.lineWidth = width;
  g.beginPath();
  for (const [i, p] of points.entries()) {
    const xy = iso.P(...p);
    if (i === 0) g.moveTo(...xy);
    else g.lineTo(...xy);
  }
  g.stroke();
}

function tree(x, y, size = 1) {
  solid(x - .12 * size, y - .12 * size, 0, .24 * size, .24 * size, 1.48 * size, '#765D47');
  iso.sphere(x, y, 1.75 * size, .77 * size, palette('#719077'),
    { hi: false, bias: -1.75 * size });
  iso.sphere(x - .32 * size, y + .27 * size, 1.58 * size, .61 * size, palette('#8CA17C'),
    { hi: false, bias: -1.58 * size });
}

function landscaping() {
  g.fillStyle = ground;
  g.fillRect(0, 0, WIDTH, HEIGHT);
  const left = Math.floor(iso.cam.x / 2) * 2 - 48;
  const right = left + 96;
  plane(left, -38, 0, right - left, 29, lawn);
  plane(left, 11.9, 0, right - left, 26, lawn);
  plane(left, -1.25, 0, right - left, 4.65, pathStone);
  for (let i = left; i <= right; i += 2) {
    line([[i, -8.9, 0], [i, 11.8, 0]], grout);
  }
  for (let j = -8; j < 12; j += 2) {
    line([[left, j, 0], [right, j, 0]], grout);
  }
  line([[left, -1.3, 0], [right, -1.3, 0]], '#BCA68D', 3);
  line([[left, 3.45, 0], [right, 3.45, 0]], '#BCA68D', 3);

  const first = Math.floor((iso.cam.x - 22) / 7) * 7;
  for (let x = first; x < iso.cam.x + 24; x += 7) {
    if (iso.vis(x, -8.7, 0, 2.5)) tree(x, -8.7, x % 2 === 0 ? 1.18 : .92);
    if (iso.vis(x + 3.3, 12.2, 0, 2.5)) tree(x + 3.3, 12.2, 1.08);
    solid(x, -6.7, 0, 2.35, .52, .46, '#B58D69');
  }
  const fence = Math.floor(iso.cam.x / 3) * 3;
  for (let x = fence - 18; x <= fence + 21; x += 3) {
    solid(x, -10.4, 0, .27, .27, .88, '#A7A781');
    solid(x, -10.33, .48, 3, .13, .13, '#A7A781');
  }
}

function person(id, x, y, { walk = 0, dir = 1, seated = false, alpha = 1, caseType = false, lift = 0 } = {}) {
  const p = { h: 1.64 + (id % 4)*.035, top:TOPS[id % TOPS.length], legs:LEGS[(id + 2) % LEGS.length],
    hairLong: id % 5 === 3, bagc: '#967455' };
  if (alpha < .02) return;
  const bodyPhase = walk * Math.PI * 2 / .69;
  iso.bill(x, y, seated ? .36 : 0, ctx => {
    ctx.save();
    ctx.globalAlpha = alpha;
    if (seated) drawSeated(ctx, p);
    else drawPerson(ctx, p, { phase: bodyPhase * dir, walking: walk > 0, bag: caseType, lift, caseUp:false });
    ctx.restore();
  }, { r:2, bias:seated ? -.36 : 0 });
  globalThis.__POS?.push({ i:`${shot.id}-${id}`, k:seated ? 's' : 'w', x, y, a:alpha });
}

function walk(from, to, offset, span) {
  const p = reduced ? 1 : ss(seg(localTime, offset, offset + span));
  const distance = Math.abs(to - from) * p;
  return [lerp(from, to, p), p > 0 && p < 1 ? distance : 0];
}

function guides(x, y, start = .15) {
  for (let i = 0; i < 3; i++) {
    const [pos, phase] = walk(x + 4.4 + i*.82, x - 1.6 + i*.82, start + i*.18, 4.6);
    person(i, pos, y + (i % 2)*.98, { walk:phase });
  }
}

function arrow(x, y, length, colour = C.accent) {
  const fraction = reduced ? 1 : eo(seg(localTime, .45, 2));
  if (fraction < .08) return;
  const tail = x, tip = x - length * fraction;
  const a = Math.min(.54, (tail-tip)*.55);
  fillPoly(g, [[tail,y-.075],[tip+a,y-.075],[tip+a,y-.24],[tip,y],
    [tip+a,y+.24],[tip+a,y+.075],[tail,y+.075]].map(([a,b])=>iso.P(a,b,0)), colour);
}

function pavilion(x, y, width, depth, lift = false, badges = false) {
  const height = 2.94;
  plane(x, y, 0, width, depth, '#D9C0A4');
  for (const cx of [x+.15, x+width*.5, x+width-.36]) {
    for (const cy of [y+.22,y+depth-.29]) {
      solid(cx, cy, 0, .22, .22, height, '#9C694E');
    }
  }
  const section = (width-.08)/4;
  for (let i=0; i<4; i++) {
    solid(x+.04+i*section,y,0,section,.24,1.08,'#D1AF87');
  }
  solid(x+.03, y+depth-.19, 0, width-.07, .19, .48, '#D1AF87');
  for (let i = 1; i < 4; i++) {
    const cx = x + width * i / 4;
    solid(cx, y-.13, 1.33, .29, .10, 1.16, '#B28A68');
  }
  const turn = lift ? (reduced ? 1.39 : ss(seg(localTime, .54, 2.7)) * 1.39) : 0;
  const hinge = y-.29;
  const cover = lift ? (depth+.65)*.55 : depth+.65;
  const roof = [[x-.32,hinge,height],[x+width+.32,hinge,height],
    [x+width+.32,hinge+cover*Math.cos(turn),height+cover*Math.sin(turn)],
    [x-.32,hinge+cover*Math.cos(turn),height+cover*Math.sin(turn)]];
  iso.add(x + width/2 + y + depth/2, () => {
    facet(g, roof, palette(roofs), { both:true, color:turn < 1.2 ? roofs : cream });
    if (turn < .48) {
      const edge = roof.slice(2);
      const face = [edge[1], edge[0], [edge[0][0],edge[0][1],edge[0][2]-.17],[edge[1][0],edge[1][1],edge[1][2]-.17]];
      facet(g, face, palette(roofs), { both:true, color:'#813F31' });
    }
  });
  if (badges) {
    const ax = x + width - .72;
    const ay = y + depth + .25;
    solid(ax - 3.8, ay, 0, 3.8, .22, 1.47, '#D6BE9A');
    iso.add(ax - 1.75 + ay + .23, () => onPlane(g, ax - 3.59, ay+.23, 1.32, 'xz', ctx => {
      ctx.fillStyle = '#EADAC2';
      ctx.fillRect(0, 0, 3.38, 1.05);
      if (brand?.complete) ctx.drawImage(brand, .10, .19, .78, .62);
      ctx.fillStyle = black;
      ctx.font = '800 .24px Jakarta';
      ctx.fillText('GeografIna Kab/Kota', .90, .51);
      ctx.font = '700 .18px Jakarta';
      ctx.fillText(place, .91, .78);
      if (emblem?.complete) ctx.drawImage(emblem, 2.68, .12, .62, .78);
    }));
  }
}

function mapDecal(x, y, world, emphasized) {
  const isWestJava = world === 'provinsi';
  const map = isWestJava ? MAPS.provinsi : MAPS.kabupaten;
  const size = isWestJava ? 8.4 : 7.1;
  for (const feature of map) {
    const target = emphasized.includes(feature.id);
    g.beginPath();
    for (const ring of feature.rings) {
      for (const [i,[dx,dy]] of ring.entries()) {
        const p = iso.P(x+dy*size, y-dx*size, 0);
        if (i === 0) g.moveTo(...p); else g.lineTo(...p);
      }
      g.closePath();
    }
    g.fillStyle = target && (localTime > .75 || reduced) ? C.accent : target ? '#C9A880' : '#9EB5A2';
    g.fill('evenodd');
    g.strokeStyle = cream;
    g.lineWidth = 1.7;
    g.stroke();
  }
}

function hill(x, y, h, base) {
  const pts = [[x-2.3,y-1.0],[x-.6,y-2.5],[x+2.35,y-1.7],[x+2.9,y+.5],[x+1.35,y+1.8],[x-.8,y+1.5]];
  for (let j = 0; j < pts.length; j++) {
    const a = pts[j], b = pts[(j+1)%pts.length];
    iso.add((a[0]+b[0]+a[1]+b[1])/2, () => facet(g, [[...a,0],[...b,0],[x+.1,y-.4,h]], palette(base), { both:true, color:palette(base)[j % 3] }));
  }
}

function coastal(x, y, coastLabels = true) {
  const extent = [[x-6,y-4.3],[x+5.9,y-4.3],[x+5.9,y+.8],[x+3.7,y+.16],[x+1.9,y+.55],[x+.4,y-.25],[x-2.2,y+.26],[x-6,y-.37]];
  fillPoly(g, extent.map(([a,b])=>iso.P(a,b,0)), water);
  const wave = (localTime > 0 && localTime < 2.9 && !reduced) ? ss(seg(localTime,.3,2.9))*.28 : .28;
  for (let k = 0; k < 3; k++) {
    const ay = y-.28-k*.77-wave;
    line([[x-5.4,ay-.24,0],[x-3.4,ay,0],[x-1.9,ay-.1,0],[x+.1,ay-.43,0],[x+2.1,ay+.11,0],[x+4.8,ay-.05,0]], '#E9EFE1', 3);
  }
  if (coastLabels) {
    for (const dx of [-2.8,2.1,4.4]) tree(x+dx,y+2.9,.74);
  }
}

function crate(x, y, z, colour, fill) {
  solid(x, y, z, .73, .61, .36, colour);
  solid(x+.11,y+.10,z+.32,.52,.41,.10,fill);
}

function cropBeds(x, y, rice) {
  const plant = rice ? '#8F9D53' : '#58816C';
  for (let i = 0; i < 4; i++) {
    const bx = x - 3.4 + i*1.65;
    plane(bx, y - 3.6, 0, 1.16, 4.1, rice ? '#B2A46C' : '#B39571');
    for (let j = 0; j < 6; j++) {
      for (const dx of [.22,.60,.94]) {
        const pos = y - 3.38 + j * .65;
        solid(bx+dx, pos, 0, .09,.12,.32, plant);
        if (rice) solid(bx+dx-.07,pos,.27,.09,.09,.11,'#D7AE63');
      }
    }
  }
  for (let i = 0; i < 2; i++) {
    const [px, step] = walk(x + 2.65+i*1.25, x - 2.25+i*1.25, 0.4+i*.24, 4);
    person(16+i, px, y+.88+i*.68, { walk:step });
    crate(px+.35, y+.80+i*.68, .1, '#B3885C', plant);
  }
}

function food(x,y) {
  pavilion(x-3.78,y-4.5,7.3,4.75,true);
  solid(x-2.85,y-2.8,0,4.7,1.1,.87,'#AE7B51');
  for (let i=0;i<3;i++) {
    const sx=x-2.14+i*1.5;
    iso.cyl(sx,y-2.26,.87,.31,.18,palette(i===1?'#9A6647':'#EBD7B6'),{n:12,bias:-.12});
  }
  person(7,x-1.08,y-3.20);
  const [p,step]=walk(x+4.18,x-.1,.25,3.5);
  person(6,p,y+.57,{walk:step});
  person(8,p+.96,y+1.66,{walk:step});
}

function bars(x, y, values) {
  const length = 8.0;
  const largest = Math.max(...values);
  for (let i = 0; i < values.length; i++) {
    const lineY = y - 3.10 + i*1.60;
    plane(x - length*.5, lineY, 0, length, .63, '#D8C7B0');
    const fraction = reduced ? 1 : eo(seg(localTime, .85 + i*.76, 2.06 + i*.76));
    if (fraction > 0) plane(x - length*.5, lineY, 0, length * values[i]/largest*fraction, .63, i===0 ? teal : C.accent);
  }
}

function parcels(x,y,kind) {
  const factor = kind === 'luas' ? 1.83 : 1;
  const width = kind === 'padat' ? 5.1 : 2.9;
  plane(x-3.92,y-4.35,0,width*factor,4.0,'#C1CEB4');
  plane(x-3.92,y+.18,0,width,4.0,'#D9BA9F');
  const totalA = kind === 'padat' ? 40 : 16;
  const totalB = kind === 'padat' ? 1 : 16;
  function sample(count, startX, startY, stepX, cols, first) {
    for (let i=0; i<count; i++) {
      const row=Math.floor(i/cols);
      const px=startX+row*stepX;
      const py=startY+(i%cols)*.75;
      const [arrive, phase]=walk(px+.60,px,.18+row*.23,1.25);
      const show=reduced?1:eo(seg(localTime,.08+row*.23,.42+row*.23));
      person(first+i,arrive,py,{walk:phase,alpha:show});
    }
  }
  if (kind === 'padat') {
    sample(totalA,x-3.60,y-4.04,.62,5,20);
    sample(totalB,x-1.85,y+2.05,.90,4,70);
  } else {
    sample(totalA,x-3.53,y-3.84,1.37,4,20);
    sample(totalB,x-3.59,y+.72,.79,4,70);
  }
}

function dateTable(x,y) {
  for (const dx of [-2.4,1.55]) {
    solid(x+dx-1.22,y-2.65,0,2.25,1.1,.93,'#AF8760');
    solid(x+dx-.9,y-2.35,.94,1.18,.65,.06,cream);
  }
  arrow(x+4.45,y+.63,7.5);
  const [p,step]=walk(x+3.6,x-2.4,.3,5.05);
  person(11,p,y+.35,{walk:step,caseType:true});
  person(12,x+.45,y-3.32);
}

function terraces(x,y) {
  for (let i=0;i<5;i++) {
    const ax=x-3.55+i*1.07;
    const ay=y-3.60+i*.18;
    solid(ax,ay,0,1.22,5.3,.36+(4-i)*.36,'#85977D');
    for (let n=0;n<4;n++) {
      solid(ax+.08,ay+.46+n*1.08,.36+(4-i)*.36,.48,.54,.14,'#B1A38D');
    }
  }
  for (let i=0;i<3;i++) {
    const [px,phase]=walk(x+5.18+i*.74,x-.23+i*.74,.3+i*.16,4.3);
    person(10+i,px,y+2.79,{walk:phase});
  }
}

function musicCourt(x,y) {
  pavilion(x-3.9,y-4.35,7.6,4.85,true);
  for (let i=0;i<3;i++) {
    const dx=x-2.8+i*1.72;
    solid(dx,y-2.76,0,.67,.63,.39,'#BE9C76');
    person(10+i,dx+.3,y-2.46,{seated:true});
    solid(dx-.47,y-1.97,0,1.45,.61,.28,'#B17D4F');
    for (let s=0;s<5;s++) {
      const sy=y-1.92+s*.095;
      line([[dx-.39,sy,.286],[dx+.87,sy,.286]], '#514D3A', 1.7);
    }
  }
  for (let i=0;i<5;i++) {
    const dx=x-3.04+i*1.05;
    solid(dx,y+.96,0,.67,.68,.44,'#B9A588');
    person(20+i,dx+.33,y+1.29,{seated:true});
  }
}

function crowd(x,y,n) {
  for (let i=0;i<n;i++) {
    const row=Math.floor(i/5);
    const px=x-3.2+row*1.07;
    const py=y-2.7+i%5*1.05;
    const [p,m]=walk(px+3.3,px,.08+row*.27,3.3);
    person(20+i,p,py,{walk:m});
  }
}

function action() {
  const x = shot.x - 2.0;
  const y = -2.0;
  switch (shot.scene) {
    case 'gate':
      pavilion(x-4.1,y-5.15,8.5,4.65,true,true);
      arrow(x+3.0,y+1.17,4.9);
      guides(x,y+.58);
      break;
    case 'history':
      dateTable(x,y);
      break;
    case 'province':
      mapDecal(x-4.65,y+.2,'provinsi',['32.03']);
      guides(x,y+1.8);
      break;
    case 'district':
      mapDecal(x-3.85,y+.04,'kabupaten',shot.highlights ?? ['32.03.01']);
      guides(x,y+1.45,.6);
      break;
    case 'relief':
      hill(x-1.65,y-2.75,2.65,'#7D9D7F');
      hill(x+1.5,y-2.66,1.89,'#A2AD7C');
      for(let i=0;i<3;i++) tree(x-2.55+i*2.75,y-4.37,.78);
      guides(x,y+.48);
      break;
    case 'coast':
      coastal(x,y-1.89);
      guides(x,y+1.0);
      break;
    case 'compare':
      parcels(x,y,'luas');
      break;
    case 'density':
      parcels(x,y,'padat');
      break;
    case 'scallions':
      cropBeds(x,y,false);
      break;
    case 'rice':
      cropBeds(x,y,true);
      break;
    case 'food':
      food(x,y);
      break;
    case 'economy':
      bars(x,y,shot.values ?? [31.76,14.51,11.64]);
      guides(x,y+2.7);
      break;
    case 'garden':
      for (let i=0;i<6;i++) tree(x-3.7+i*1.45,y-3.6,(i%3+3)/4);
      for (let i=0;i<3;i++) {
        plane(x-3.8+i*2.45,y-1.87,0,1.73,1.45,'#AABE93');
        tree(x-3.0+i*2.45,y-1.19,.62);
      }
      guides(x,y+1.12);
      break;
    case 'terraces':
      terraces(x,y);
      break;
    case 'pavilion':
      pavilion(x-4.06,y-5,8.1,4.9,true);
      guides(x,y+1.42);
      break;
    case 'music':
      musicCourt(x,y);
      break;
    default:
      crowd(x,y,Math.min(shot.count ?? 12,24));
      break;
  }
}

function floorText(lines, t, isTitle, duration) {
  const outOfFrame = [];
  const longest = Math.max(...lines.map(line => line.length));
  const step = Math.min(.14, Math.max(.038, (duration - 2) / longest));
  for (const [index, line] of lines.entries()) {
    const baseSize = index === 0 ? (isTitle ? 2.05 : 1.62) : .84;
    const face = `${index === 0 ? 800 : 700} 100px Jakarta`;
    g.font = face;
    const total = [...line].reduce((w,ch) => w+g.measureText(ch).width*.01+.013,0);
    const size = Math.min(baseSize, 9.35/Math.max(total,1));
    const anchorX = shot.x + 1.6 + index*1.04;
    const anchorY = 7.20 + index*.30;
    let offset=0;
    for (const [i,ch] of [...line].entries()) {
      const start = (index===0 ? (isTitle ? -.28 : .19) : .46) + i*step;
      const progress = reduced ? 1 : eo(seg(t,start,start+.34));
      const advance=(g.measureText(ch).width*.01+.013)*size;
      if (progress > 0 && ch !== ' ') {
        onPlane(g,anchorX,anchorY-offset,0,'xy',ctx=>{
          ctx.font = face;
          ctx.globalAlpha=progress;
          ctx.scale(size/100*lerp(1.22,1,progress),size/100*lerp(1.22,1,progress));
          ctx.fillStyle = index===0 && /[\d%×]/u.test(ch) ? C.accent : black;
          ctx.fillText(ch,0,0);
        });
      }
      offset += advance;
    }
    const a=iso.P(anchorX,anchorY,0), b=iso.P(anchorX-size,anchorY-offset,0);
    outOfFrame.push({text:line,x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),y0:Math.min(a[1],b[1]),y1:Math.max(a[1],b[1])});
  }
  return outOfFrame;
}

function subtitles(cue) {
  if (!cue) return;
  g.font='700 34px Jakarta';
  const lines=[];
  for (const word of cue.text.split(' ')) {
    const past=lines.at(-1);
    if (!past) lines.push(word);
    else if (g.measureText(`${past} ${word}`).width>605) lines.push(word);
    else lines[lines.length-1]=`${past} ${word}`;
  }
  const h=lines.length*45+43;
  const y=1432-h;
  g.beginPath();
  g.roundRect(111,y,662,h,14);
  g.fillStyle='#FBF4E7';
  g.fill();
  g.lineWidth=2;
  g.strokeStyle='#B59C80';
  g.stroke();
  g.fillStyle=black;
  for (const [i,line] of lines.entries()) g.fillText(line,136,y+43+i*45);
}

let MAPS;
export function stage(canvas,data,images={}) {
  g = canvas.getContext('2d', { alpha:false });
  iso.g = g;
  emblem = images.emblem;
  brand = images.brand;
  place = data.place ?? 'GeografIna';
  MAPS = data.maps;
  const qs = matchMedia('(prefers-reduced-motion: reduce)');
  const hasSubtitles = new URLSearchParams(location.search).get('nosub') !== '1';
  let last = [];
  let stillKey = '';
  function render(time) {
    const t=Math.max(0,Math.min(time,data.duration-1e-5));
    shot = data.shots.findLast(item=>item.start<=t) ?? data.shots[0];
    localTime=t-shot.start;
    reduced=qs.matches;
    const cue = hasSubtitles ? data.captions.find(item => item.start <= t && item.end > t) : null;
    const key = (reduced || localTime >= 6.2) ? `${shot.id}|${reduced}|${cue?.text ?? ''}` : '';
    if (key && key === stillKey && !globalThis.__POS) return;
    stillKey = key;
    const hold=reduced?0:ss(seg(localTime,.10,4.9));
    iso.cam={x:shot.x+.75-hold*.49,y:-.16,z:-3.45,k:METRE*(1+.046*hold)};
    iso.seq=0;
    iso.items=[];
    landscaping();
    action();
    const end = data.shots[shot.id + 1]?.start ?? data.duration;
    last=floorText(shot.words,localTime,shot.scene==='gate',end-shot.start);
    iso.flush();
    subtitles(cue);
  }
  return { render, texts:()=>last };
}
