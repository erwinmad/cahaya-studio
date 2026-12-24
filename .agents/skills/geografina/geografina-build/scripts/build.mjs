import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, copyFile, mkdir, mkdtemp, readFile, readdir, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';
import { SFX_TYPES } from '../../../shorts-production/scripts/lib/sfx.mjs';
import { geometriKontur, petaIsometrik } from './peta-isometrik.mjs';

const run = promisify(execFile);
const root = fileURLToPath(new URL('../../../../../', import.meta.url));
const skill = resolve(import.meta.dirname, '..');
const series = join(root, 'series/1_geografina');
const shared = join(root, '.agents/skills/shorts-production');
const realSfx = join(root, '.agents/skills/real-sfx/scripts');
const tts = join(skill, '../geografina-riset/scripts/tts-narasi.mjs');
const pemeriksaAlurPath = join(skill, '../geografina-riset/scripts/periksa-alur.mjs');
const hyperframes = join(root, 'node_modules/.bin/hyperframes');
const categories = { 'kab-kota': 'Kab/Kota', provinsi: 'Provinsi', 'fakta-unik': 'Fakta Unik', 'top-spot': 'Paling di Indonesia', 'paling-di-indonesia': 'Paling di Indonesia', 'indonesia-dalam-angka': 'Indonesia dalam Angka' };
const platforms = ['facebook', 'youtube', 'instagram', 'tiktok'];
const peopleStyle = 'isometric-people-scene';
const episodePath = /^season\/(season-[1-9]\d*)\/([1-9]\d*_[a-z0-9]+(?:-[a-z0-9]+)*)$/u;
const researchPath = /^(kab-kota|provinsi|fakta-unik|top-spot|paling-di-indonesia|indonesia-dalam-angka)\/[a-z0-9]+(?:-[a-z0-9]+)*$/u;

const json = async path => JSON.parse(await readFile(path, 'utf8'));
const digest = text => createHash('sha256').update(text).digest('hex');
const escapeHtml = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const nonempty = value => typeof value === 'string' && Boolean(value.trim());

function formatOpeningTitle(title) {
  const split = /^(.+?)\s+[-–—]\s+(.+)$/u.exec(title.trim());
  if (!split) return { html: escapeHtml(title), length: title.length };
  const [, main, subtitle] = split;
  return {
    html: `<span class="geo-headline">${escapeHtml(main)}</span> <span class="geo-deck">${escapeHtml(subtitle)}</span>`,
    length: main.length,
  };
}

async function command(binary, args, cwd = root) {
  await new Promise((accept, reject) => {
    const child = spawn(binary, args, { cwd, stdio: 'inherit' });
    child.once('error', reject);
    child.once('close', (code, signal) => code === 0 ? accept() : reject(new Error(`${basename(binary)} gagal (${signal ?? code}).`)));
  });
}

async function salinLambang(localData, code, destination) {
  const file = /^\d{2}\.\d{2}$/u.test(code) ? `kab/${code.slice(0, 2)}/img/${code}.png`
    : /^\d{2}$/u.test(code) ? `prov/img/${code}.png` : '';
  if (!file) return false;
  try {
    await copyFile(join(localData, 'logo', file), destination);
    return true;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    return false;
  }
}

export async function siapkanOpening(shorts, title, category, mapCodes, options = {}) {
  if (typeof title !== 'string' || !title.trim() || !Object.hasOwn(categories, category)) {
    throw new Error('Opening perlu judul dan kategori GeografIna yang sah.');
  }
  const template = await readFile(join(skill, 'assets/opening.html'), 'utf8');
  if (['kab-kota', 'provinsi'].includes(category) && !mapCodes?.length) throw new Error('Profil wilayah perlu kodePeta pada episode-meta.json.');
  const headline = formatOpeningTitle(title);
  const size = headline.length > 62 ? 78 : headline.length > 32 ? 92 : 112;
  const localData = join(root, 'props/geografina/wilayah');
  const code = mapCodes?.length === 1 ? mapCodes[0] : '';
  const contextCode = options.kodeKonteksOpening ?? (category === 'kab-kota' && /^\d{2}\.\d{2}$/u.test(code) ? code.slice(0, 2) : undefined);
  const map = await petaIsometrik(localData, mapCodes, contextCode);
  const theme = options.latarOpening ?? (code === '32.03' ? 'sawah-gunung' : 'kontur');
  if (!['kontur', 'sawah-gunung'].includes(theme)) throw new Error('Latar opening tidak dikenal.');
  await mkdir(join(shorts, 'compositions'), { recursive: true });
  await mkdir(join(shorts, 'assets/fonts'), { recursive: true });
  let landscape = '';
  if (theme === 'sawah-gunung') {
    await copyFile(join(root, 'props/geografina/ilustrasi/sawah-gunung-flat.png'), join(shorts, 'assets/sawah-gunung-flat.png'));
    landscape = '<img class="geo-landscape-art" src="assets/sawah-gunung-flat.png" alt="">';
  }
  let emblem = '';
  if (['kab-kota', 'provinsi'].includes(category)
      && await salinLambang(localData, code, join(shorts, 'assets/lambang-wilayah.png'))) {
    emblem = '<div class="geo-emblem"><img src="assets/lambang-wilayah.png" alt="Lambang wilayah"></div>';
  }
  const replacements = { TITLE: headline.html, CATEGORY: categories[category], SIZE: size, MAP: map, LANDSCAPE: landscape, EMBLEM: emblem };
  const html = template.replace(/@@(TITLE|CATEGORY|SIZE|MAP|LANDSCAPE|EMBLEM)@@/gu, (_, key) => replacements[key]);
  await copyFile(join(root, 'props/geografina/brand/logo-isometrik.svg'), join(shorts, 'assets/logo-isometrik.svg'));
  for (const weight of ['Regular', 'Bold', 'ExtraBold']) {
    const font = `fonts/PlusJakartaSans-${weight}.ttf`;
    await copyFile(join(root, 'props/geografina/brand', font), join(shorts, 'assets', font));
  }
  await writeFile(join(shorts, 'assets/peta-opening.svg'), map);
  await writeFile(join(shorts, 'compositions/opening.html'), html);
}

async function readEpisode(path, style) {
  const directory = await realpath(resolve(path));
  const match = episodePath.exec(relative(series, directory));
  if (!match) throw new Error('Gunakan episode di series/1_geografina/season/season-N/N_judul.');
  const episodeMeta = await json(join(directory, 'episode-meta.json'));
  const people = style === peopleStyle;
  const shorts = join(directory, people ? 'shorts-people' : 'shorts');
  const variant = people ? await json(join(shorts, 'gaya.json')) : {};
  const meta = { ...episodeMeta, ...variant, riset: episodeMeta.riset, bagian: episodeMeta.bagian };
  const source = typeof meta.riset === 'string' && researchPath.exec(meta.riset);
  if (!source || typeof meta.judul !== 'string' || !meta.judul.trim()) {
    throw new Error('episode-meta.json perlu judul dan riset berbentuk kategori/slug-topik.');
  }
  const topic = join(series, 'riset', meta.riset);
  const scripts = join(topic, 'scripts');
  let file = join(scripts, 'narasi.txt');
  const [readme, sourceNarrative] = await Promise.all([readFile(join(scripts, 'README.md'), 'utf8'), readFile(file, 'utf8')]);
  let narrative = sourceNarrative;
  const [, season, episodeFolder] = match;
  const { wilayahRender, nomorRender } = meta;
  if (!/^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/u.test(wilayahRender ?? '') ||
      !Number.isSafeInteger(nomorRender) || nomorRender < 1) {
    throw new Error('Isi wilayahRender (misalnya Bogor) dan nomorRender mulai 1 per wilayah.');
  }
  const category = releaseCategory(meta);
  const cityFolder = await regionPath(rubrics[category], wilayahRender);
  const renderFolder = meta.versiLama
    ? join(cityFolder, 'Versi-Lama', season + '-' + episodeFolder)
    : cityFolder;
  const output = people ? join(renderFolder, 'Versi-Lama', episodeFolder + '-' + peopleStyle) : renderFolder;
  const prefix = people || meta.versiLama ? '' :
    nomorRender + '_' + wilayahRender.toLowerCase() + '_' + (meta.horizontal ? 'horizontal' : 'vertikal');
  if (meta.bagian !== undefined) {
    const { nomor, barisAwal, barisAkhir } = meta.bagian ?? {};
    const lines = sourceNarrative.trim().split(/\r?\n/u).filter(line => line.trim());
    if (![nomor, barisAwal, barisAkhir].every(Number.isSafeInteger)
        || nomor < 1 || barisAwal < 1 || barisAkhir < barisAwal || barisAkhir > lines.length) {
      throw new Error('Bagian perlu nomor positif dan rentang baris narasi yang tersedia.');
    }
    narrative = lines.slice(barisAwal - 1, barisAkhir).join('\n') + '\n';
    file = join(directory, 'narasi.txt');
  }
  if (!readme.trim() || !narrative.trim()) throw new Error('README.md dan narasi.txt riset harus terisi.');
  const defaultVoice = category === 'paling-di-indonesia' ? 'Kore' : 'Charon';
  return {
    directory, meta, file, narrative, category, voice: meta.voice ?? defaultVoice, hash: digest(narrative),
    openingTitle: meta.judulOpening ?? meta.judul, shorts, output, prefix, people,
    readme: join(scripts, 'README.md'),
    cuePath: join(people ? shorts : directory, 'sfx.json'),
    storyboard: join(people ? shorts : directory, 'storyboard.md'),
  };
}

async function periksaAlur(context) {
  try {
    const { stdout } = await run(process.execPath, [pemeriksaAlurPath, '--file', context.file, '--readme', context.readme]);
    if (stdout.trim()) console.log(stdout.trim());
  } catch (error) {
    if (error.stdout) console.log(String(error.stdout).trim());
    if (error.stderr) console.error(String(error.stderr).trim());
  }
}

async function audio(context, dry) {
  await periksaAlur(context);
  const assets = join(context.shorts, 'assets');
  const destination = join(assets, 'narasi.wav');
  if (context.meta.montase) {
    const plan = context.meta.montase;
    if (context.meta.jedaNarasi || context.meta.bagian || !episodePath.test(plan.episode) ||
        plan.naskah !== context.hash || !plan.klip?.length) {
      throw new Error('Periksa episode sumber, naskah dan potongan montase.');
    }
    const original = await readEpisode(join(series, plan.episode));
    const source = join(original.shorts,'assets/narasi.wav');
    const stamp = await json(join(original.shorts,'assets/narasi-build.json'));
    if (original.directory === context.directory || stamp.hash !== original.hash ||
        stamp.voice !== context.voice || digest(await readFile(source)) !== plan.sha256) {
      throw new Error('Sumber montase berubah. Periksa suara dan batas potongan.');
    }
    const length = Number((await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',source])).stdout);
    let cursor = 0;
    const filters = plan.klip.map(({awal,akhir,mulai},i)=>{
      if (![awal,akhir,mulai].every(Number.isSafeInteger) || awal<0 || akhir<=awal ||
          akhir>length*30+.001 || mulai<cursor) throw new Error('Rentang montase tidak valid pada klip '+(i+1));
      const gap = mulai-cursor;
      cursor = mulai+akhir-awal;
      return `[0:a]aresample=24000,atrim=start_sample=${awal*800}:end_sample=${akhir*800},asetpts=PTS-STARTPTS,adelay=${gap*800}S:all=1[c${i}]`;
    });
    filters.push(filters.map((_,i)=>`[c${i}]`).join('')+`concat=n=${filters.length}:v=0:a=1[out]`);
    console.log(`Montase ${plan.klip.length} klip dari rekaman ${stamp.voice}. Tanpa sintesis baru.`);
    if (dry) return;
    await mkdir(assets,{recursive:true});
    const tmp = await mkdtemp(join(assets,'.montase-'));
    try {
      const output = join(tmp,'edit.wav');
      await command('ffmpeg',['-v','error','-i',source,'-filter_complex',filters.join(';'),'-map','[out]','-c:a','pcm_s16le',output]);
      await rename(output,destination);
      await writeFile(join(assets,'narasi-build.json'), JSON.stringify({
        hash: context.hash, voice: stamp.voice, montase: digest(JSON.stringify(plan)), wav: digest(await readFile(destination)),
      })+'\n');
    } finally { await rm(tmp,{recursive:true,force:true}); }
    return;
  }
  if (context.meta.bagian) await writeFile(context.file, context.narrative);
  let speechFile = context.file;
  if (context.meta.horizontal && context.meta.babSuara) {
    speechFile = join(assets,'bab-suara.txt');
    const lines = context.narrative.trim().split(/\r?\n/);
    await writeFile(speechFile,lines.map((line,i)=>(context.meta.babSuara.includes(i+1)?'\n':'')+line).join('\n')+'\n');
  }
  const base = [tts, '--file', speechFile, '--voice', context.voice];
  await command(process.execPath, [...base, '--dry-run']);
  if (dry) return;
  const tempo = context.meta.jedaNarasi;
  if (tempo === undefined) {
    await command(process.execPath, [...base, '--out', destination]);
  } else {
    const staging = await mkdtemp(join(assets, '.tempo-'));
    try {
      const original = join(staging, 'sumber.wav');
      const edited = join(staging, 'narasi.wav');
      await command(process.execPath, [...base, '--out', original]);
      const fingerprint = createHash('sha256').update(await readFile(original)).digest('hex');
      if (fingerprint !== tempo.sha256) throw new Error('Audio sumber berubah. Cocokkan ulang titik jeda dengan WAV terbaru.');
      const filters = [];
      let from = 0;
      for (const { frame, jeda } of tempo.edits) {
        if (!Number.isInteger(frame) || frame <= from || !Number.isInteger(jeda) || !jeda) {
          throw new Error('Titik jeda harus berurutan, tidak tumpang tindih, dan dinyatakan dalam frame.');
        }
        const padding = jeda > 0 ? `,apad=pad_dur=${jeda / 30}` : '';
        filters.push(`[0:a]atrim=start=${from / 30}:end=${frame / 30},asetpts=PTS-STARTPTS${padding}[a${filters.length}]`);
        from = frame + Math.max(0, -jeda);
      }
      filters.push(`[0:a]atrim=start=${from / 30},asetpts=PTS-STARTPTS[a${filters.length}]`);
      const inputs = filters.map((_, i) => `[a${i}]`).join('');
      filters.push(`${inputs}concat=n=${filters.length}:v=0:a=1[narasi]`);
      await command('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', original,
        '-filter_complex', filters.join(';'), '-map', '[narasi]', '-c:a', 'pcm_s16le', edited]);
      await rename(edited, destination);
    } finally {
      await rm(staging, { recursive: true, force: true });
    }
  }
  await writeFile(join(assets, 'narasi-build.json'), JSON.stringify({
    hash: context.hash, voice: context.voice, tempo: tempo === undefined ? undefined : digest(JSON.stringify(tempo)),
  }) + '\n');
}

const rubrics = {'kab-kota':'1_kab-kota', provinsi:'2_provinsi', 'fakta-unik':'3_fakta-unik', 'top-spot':'4_paling-di-indonesia', 'paling-di-indonesia':'4_paling-di-indonesia','indonesia-dalam-angka':'5_indonesia-dalam-angka'};
const renderRoot = join(series, 'render');
function releaseCategory(meta) {
  const category=meta.rubrikRender ?? meta.riset.split('/')[0];
  if(!Object.hasOwn(rubrics,category)) throw Error('Rubrik render tidak dikenal.');
  if(category==='fakta-unik') return 'kab-kota';
  if(category==='top-spot') return 'paling-di-indonesia';
  return category;
}
async function regions(rubric) {
  const entries = await readdir(join(renderRoot,rubric),{withFileTypes:true}).catch(e=>{
    if(e.code==='ENOENT') return [];
    throw e;
  });
  return entries.filter(e=>e.isDirectory() && /^\d+_/.test(e.name)).map(e=>e.name)
    .sort((a,b)=>parseInt(a)-parseInt(b));
}
async function regionPath(rubric,city) {
  const folders=await regions(rubric);
  const existing=folders.find(f=>f.split('_')[1].toLowerCase()===city.toLowerCase());
  return join(renderRoot,rubric,existing || ((parseInt(folders.at(-1))||0)+1)+'_'+city);
}
async function renderIndex() {
  const titles=new Map();
  for(const season of await readdir(join(series,'season'))) {
    if(!/^season-\d+$/.test(season)) continue;
    const base=join(series,'season',season);
    for(const e of await readdir(base)) {
      if(!/^\d+_/.test(e)) continue;
      const m=await json(join(base,e,'episode-meta.json')).catch(err=>{
        if(err.code==='ENOENT') return null;
        throw err;
      });
      if(!m?.wilayahRender || m.versiLama) continue;
      const file=m.nomorRender+'_'+m.wilayahRender.toLowerCase()+'_'+(m.horizontal?'horizontal':'vertikal')+'.mp4';
      titles.set(rubrics[releaseCategory(m)]+'/'+file,m.judul);
    }
  }
  const lines=['# GeografIna · Hasil render','','| Rubrik | Wilayah | Vertikal | Horizontal | Total video |','|---|---:|---:|---:|---:|'];
  const detail=[], unique=new Set(), seenRubrics=new Set();
  let vertical=0,horizontal=0;
  for(const [key,r] of Object.entries(rubrics)) {
    if(seenRubrics.has(r)) continue;
    seenRubrics.add(r);
    let v=0,h=0,count=0;
    const folders=await regions(r);
    if(folders.length) detail.push('', '## '+r);
    for(const folder of folders) {
      const path=r+'/'+folder+'/';
      const assets=await readdir(join(renderRoot,path));
      const files=assets.filter(f=>/^\d+_[\w-]+_(vertical|vertikal|horizontal)\.mp4$/.test(f)).sort((a,b)=>parseInt(a)-parseInt(b));
      if(files.length){count++;unique.add(folder.split('_')[1].toLowerCase());}
      detail.push('', '### ['+folder+']('+path+') · '+files.length+' video','');
      for(const f of files) {
        const wide=f.endsWith('_horizontal.mp4');
        if(wide) h++; else v++;
        detail.push('- ['+(wide?'Horizontal ':'Vertikal ')+parseInt(f)+' · '+(titles.get(r+'/'+f)||f)+']('+path+f+')');
      }
      if(assets.includes('Versi-Lama')) detail.push('- [Versi lama]('+path+'Versi-Lama/)');
    }
    lines.push('| '+(folders.length?'['+categories[key]+']('+r+'/)' : categories[key])+' | '+[count,v,h,v+h].join(' | ')+' |');
    vertical+=v;horizontal+=h;
  }
  lines.push('| **Total** | '+[unique.size,vertical,horizontal,vertical+horizontal].join(' | ')+' |','','Total wilayah dihitung unik lintas rubrik. Versi lama dan pratinjau tidak dihitung.',...detail,'');
  await mkdir(renderRoot,{recursive:true});
  const tmp=join(renderRoot,'.README-'+process.pid+'.tmp');
  await writeFile(tmp,lines.join('\n'));
  await rename(tmp,join(renderRoot,'README.md'));
}

async function index(season) {
  await renderIndex();
  const folders = await readdir(season, { withFileTypes: true });
  const episodes = [];
  for (const folder of folders) {
    const number = /^(\d+)_/u.exec(folder.name)?.[1];
    if (!folder.isDirectory() || !number) continue;
    const meta = await json(join(season, folder.name, 'episode-meta.json')).catch(error => {
      if (error.code === 'ENOENT') return null;
      throw error;
    });
    if (meta) episodes.push({ nomor: Number(number), folder: folder.name, judul: meta.judul, riset: meta.riset, rubrikRender: releaseCategory(meta) });
  }
  episodes.sort((a, b) => a.nomor - b.nomor);
  if (new Set(episodes.map(episode => episode.nomor)).size !== episodes.length) throw new Error('Nomor episode ganda di season.');
  await writeFile(join(season, 'indeks.json'), JSON.stringify({ season: basename(season), jumlahEpisode: episodes.length, episode: episodes }, null, 2) + '\n');
}

const attribute = (tag, key) => new RegExp(`(?:^|\\s)${key}=["']([^"']*)["']`, 'u').exec(tag)?.[1];

async function releaseInputs(context) {
  const { aset = [] } = context.meta;
  const musicLibrary = join(root, 'props/geografina/musik');
  const episodeBgm = context.meta.bgm !== undefined;
  const bgm = episodeBgm ? context.meta.bgm : (await json(join(musicLibrary, 'rubrik.json')))[context.category];
  if (bgm?.mulaiDetik !== undefined && (!Number.isFinite(bgm.mulaiDetik) || bgm.mulaiDetik < 0)) {
    throw Error('Periksa mulaiDetik pada konfigurasi BGM.');
  }
  const musicDirectory = episodeBgm ? join(context.directory, 'assets') : musicLibrary;
  if (!bgm || !['file', 'judul', 'kreator', 'url', 'lisensi', 'urlLisensi', 'diunduh'].every(key => nonempty(bgm[key]))
      || !/^https:\/\//u.test(bgm.url) || !/^https:\/\//u.test(bgm.urlLisensi)) {
    throw new Error(`Lengkapi metadata BGM dan tautan lisensi untuk rubrik ${context.category}.`);
  }
  const localAsset = async name => {
    if (!nonempty(name) || name !== basename(name) || ['.', '..'].includes(name)) {
      throw new Error('Aset BGM perlu nama berkas lokal tanpa jalur folder.');
    }
    const file = join(musicDirectory, name);
    await access(file);
    return file;
  };
  if (!Array.isArray(aset) || aset.some(item => !item || !['judul', 'url', 'lisensi'].every(key => nonempty(item[key])))) {
    throw new Error('Lengkapi judul, tautan sumber, dan lisensi tiap aset tambahan.');
  }
  const [music, captions] = await Promise.all([localAsset(bgm.file), json(join(context.directory, 'caption.json'))]);
  const split = context.meta.shortsYoutube;
  const required = context.meta.horizontal ? ['youtube'] : split ? platforms.filter(platform => platform !== 'youtube') : platforms;
  const missing = required.filter(platform => !nonempty(captions[platform]));
  if (missing.length) throw new Error(`Lengkapi caption.json untuk ${missing.join(', ')}.`);
  return { bgm, aset, music, captions, proof: bgm.bukti ? await localAsset(bgm.bukti) : null };
}

export async function siapkanLogoAngka(codes) {
  if (!Array.isArray(codes) || !codes.length) throw Error('Isi kodePeta dengan kode wilayah peserta grafik.');
  const base=join(root,'props/geografina/wilayah');
  const names=await json(join(base,'indeks.json'));
  const dest=join(series,'remotion/public/lambang');
  await mkdir(dest,{recursive:true});
  for(const code of new Set(codes)) {
    if(typeof code!=='string'||!/^\d{2}(\.\d{2})?$/.test(code)||!names[code]) throw Error('Periksa kode wilayah '+code);
    const src=code.includes('.')?'kab/'+code.slice(0,2)+'/img':'prov/img';
    const png=await readFile(join(base,'logo',src,code+'.png')).catch(e=>{
      if(e.code!=='ENOENT') throw e;
      console.warn('Logo belum tersedia untuk '+names[code]+'. Menggunakan kode wilayah.');
      return null;
    });
    const body=png ? `<image href="data:image/png;base64,${png.toString('base64')}" width="100" height="100" preserveAspectRatio="xMidYMid meet"/>`
      : `<rect width="100" height="100" rx="16" fill="#102a43"/><text x="50" y="58" text-anchor="middle" font-family="sans-serif" font-size="29" fill="white">${code}</text>`;
    await writeFile(join(dest,code+'.svg'),`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${body}</svg>`);
  }
}

async function check(context) {
  if(context.category==='indonesia-dalam-angka') await siapkanLogoAngka(context.meta.kodePeta);
  await periksaAlur(context);
  const stamp = await json(join(context.shorts, 'assets/narasi-build.json'));
  if (stamp.montase || context.meta.montase) {
    if (!context.meta.montase || stamp.montase !== digest(JSON.stringify(context.meta.montase)) ||
        stamp.wav !== digest(await readFile(join(context.shorts,'assets/narasi.wav')))) {
      throw new Error('Montase atau WAV berubah. Ulangi tahap audio.');
    }
  }
  if (stamp.hash !== context.hash || stamp.voice !== context.voice) throw new Error('Narasi atau suara berubah. Ulangi tahap audio.');
  const tempo = context.meta.jedaNarasi;
  if (stamp.tempo !== (tempo === undefined ? undefined : digest(JSON.stringify(tempo)))) {
    throw new Error('Pengaturan jeda berubah. Ulangi tahap audio dan cocokkan ulang waktu visual.');
  }
  if (context.meta.gaya === 'remotion-h4' && !context.people) {
    const {duration, komposisi} = context.meta;
    if (!/^[A-Za-z][A-Za-z0-9-]*$/.test(komposisi ?? '') || !(duration > 0 && (context.meta.horizontal === true || duration <= 180))) throw Error('Periksa komposisi dan durasi H4.');
    const app = join(series, 'remotion');
    await access(join(app, 'src', komposisi + '.tsx'));
    await access(context.storyboard);
    await command('npm', ['--prefix', app, 'run', 'typecheck']);
    const wav = join(context.shorts, 'assets/narasi.wav');
    const voice = Number((await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',wav])).stdout);
    if (!(voice > 0 && voice + 5 <= duration)) throw Error('Periksa panjang narasi dan ending.');
    const {cues} = await json(context.cuePath);
    if (!cues?.length || cues.some(c => !Number.isFinite(c.t) || c.t < 0 || c.t >= duration || !Object.hasOwn(SFX_TYPES,c.type))) throw Error('Periksa cue H4.');
    return {...await releaseInputs(context), duration, voiceStart: 0};
  }
  const html = await readFile(join(context.shorts, 'index.html'), 'utf8');
  const tags = html.match(/<(?:main|div|audio)\b[^>]*>/giu) ?? [];
  const main = tags.find(tag => attribute(tag, 'data-composition-id') === 'main');
  const opening = tags.find(tag => attribute(tag, 'data-composition-id') === 'opening-geografina');
  const voice = tags.find(tag => attribute(tag, 'src') === 'assets/narasi.wav');
  if (!main || [attribute(main, 'data-width'), attribute(main, 'data-height'), attribute(main, 'data-fps')].join('/') !== '1080/1920/30') {
    throw new Error('Komposisi GeografIna wajib 1080 × 1920 dan 30 fps.');
  }
  if (!voice || !attribute(voice, 'id')) throw new Error('Komposisi wajib memasang audio narasi dengan id.');
  const duration = Number(attribute(main, 'data-duration'));
  const parts = context.meta.shortsYoutube;
  if (parts !== undefined) {
    if (!Array.isArray(parts) || parts[0]?.mulai !== 0 || context.meta.bagian) {
      throw new Error('Gunakan shortsYoutube dari detik nol pada episode utuh.');
    }
    for (const [i, part] of parts.entries()) {
      const length = (parts[i + 1]?.mulai ?? duration) - part?.mulai;
      if (!Number.isFinite(part?.mulai) || !(length > 0 && length <= 180) || !nonempty(part.caption)) {
        throw new Error(`Short ${i + 1} perlu caption dan durasi 0–180 detik. Periksa jeda narasi.`);
      }
    }
  }
  if (context.meta.bagian && duration > 180) throw new Error('Durasi setiap bagian Shorts maksimal 180 detik.');
  if (context.meta.gaya === 'iso-infographic' && !context.people) {
    if (!/<canvas[^>]+id="atlas"/u.test(html)) throw new Error('Komposisi infografis memerlukan kanvas atlas.');
  } else if (context.people) {
    if (!/<canvas[^>]+id="people-stage"[^>]*>/u.test(html)) {
      throw new Error('Komposisi Isometric People Scene memerlukan panggung Canvas.');
    }
  } else {
    if (!opening || attribute(opening, 'data-composition-src') !== 'compositions/opening.html') {
      throw new Error('Komposisi wajib memasang opening-geografina.');
    }
    const openingFile = await readFile(join(context.shorts, 'compositions/opening.html'), 'utf8');
    if (!openingFile.includes(`<h1 class="geo-title">${formatOpeningTitle(context.openingTitle).html}</h1>`)) {
      throw new Error('Judul opening berbeda dari episode. Ulangi tahap opening.');
    }
  }
  const { stdout } = await run('ffprobe', ['-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=duration', '-of', 'csv=p=0', join(context.shorts, 'assets/narasi.wav')]);
  const audioLength = Number(stdout.trim());
  const voiceStart = Number(attribute(voice, 'data-start'));
  const voiceLength = Number(attribute(voice, 'data-duration'));
  if (tempo !== undefined && Math.abs(voiceLength - audioLength) > .05) {
    throw new Error('Durasi WAV hasil penyuntingan jeda berbeda dari komposisi.');
  }
  if (!(duration > 0 && audioLength > 0 && voiceStart >= 0 && voiceLength >= audioLength - .05
      && voiceStart + Math.max(voiceLength, audioLength) <= duration + .05)) throw new Error('Durasi timeline memotong narasi atau atribut audio belum lengkap.');
  const sfx = await json(context.cuePath);
  if (!Array.isArray(sfx.cues) || !sfx.cues.length || sfx.cues.some(cue =>
    !Number.isFinite(cue.t) || cue.t < 0 || cue.t >= duration || !Object.hasOwn(SFX_TYPES, cue.type))) {
    throw new Error('sfx.json perlu cue bertipe Openverse yang diketahui dan waktu dalam timeline.');
  }
  const release = await releaseInputs(context);
  await access(context.storyboard);
  await command(hyperframes, ['check', context.shorts]);
  return { ...release, duration, voiceStart };
}

async function credits(path) {
  const [{ cues }, { sounds }] = await Promise.all([json(path), json(join(root, 'sfx-library/catalog.json'))]);
  const catalog = new Map(sounds.map(sound => [join(root, 'sfx-library', sound.file), sound]));
  if (!cues.length) throw new Error('Mix tidak memakai rekaman SFX. Periksa cue dan library.');
  const recordings = new Set(cues.map(cue => {
    const sound = catalog.get(cue.source_file);
    if (cue.source !== 'library' || !sound || !['cc0', 'by'].includes(sound.license)) {
      throw new Error(`SFX tanpa bukti lisensi Openverse yang sesuai (${cue.source_file ?? 'tanpa berkas'}).`);
    }
    return sound;
  }));
  return [...recordings].map(sound => ({
    attribution: `${sound.title} oleh ${sound.creator} · Openverse/Freesound · ${sound.license === 'by' ? 'CC BY' : 'CC0'} · ${sound.url} · ${sound.license_url}`,
    required: sound.license === 'by',
  }));
}

async function publishVertical(context, release, mixed, work, licenses, creditLines) {
  const title = context.meta.judul.split(/\s+[-–—]\s+/u)[0];
  const name = title.toLowerCase().replace(/[^a-z0-9]+/gu, '-').replace(/^-|-$/gu, '') || basename(context.meta.riset);
  const full = join(work, 'full');
  const shorts = join(work, 'shorts');
  await mkdir(full);
  await mkdir(shorts, { recursive: true });
  const caption = text => [text.trim(), '', ...creditLines, ''].join('\n');
  for (const site of ['facebook', 'instagram', 'tiktok']) {
    await writeFile(join(full, `caption-${site}.txt`), caption(release.captions[site]));
  }
  const parts = context.meta.shortsYoutube;
  for (const [i, part] of parts.entries()) {
    const number = String(i + 1).padStart(2, '0');
    const length = (parts[i + 1]?.mulai ?? release.duration) - part.mulai;
    const output = join(shorts, `${name}-${number}.mp4`);
    await command('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-ss', String(part.mulai),
      '-i', mixed, '-t', String(length), '-map', '0:v:0', '-map', '0:a:0',
      '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p',
      '-af', `volume=-0.5dB,afade=in:d=0.08,afade=out:st=${Math.max(0,length-.12)}:d=0.12`,
      '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', output]);
    const { stdout } = await run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration',
      '-of', 'csv=p=0', output]);
    if (!(Number(stdout) <= 180)) throw new Error(`Durasi Short ${number} melebihi 180 detik.`);
    await writeFile(join(shorts, 'index.html'), `<main data-duration="${length}"></main>`);
    await command(process.execPath, [join(shared, 'scripts/cek-render.mjs'), '--project', work, '--file', output]);
    await writeFile(join(shorts, `caption-youtube-${number}.txt`), caption(part.caption));
  }
  await rename(mixed, join(full, `${name}.mp4`));
  if (context.meta.sambunganShorts === true) {
    await command('python3', [join(import.meta.dirname, 'sambung-shorts.py'),
      '--episode', context.directory, '--output', work]);
  }
  await writeFile(join(work, 'lisensi.md'), licenses.join('\n'));
  for (const dir of ['full', 'shorts']) {
    await mkdir(join(context.output, dir), { recursive: true });
    for (const file of await readdir(join(work, dir))) {
      if (file.endsWith('.mp4') || file.endsWith('.txt')) {
        await rename(join(work, dir, file), join(context.output, dir, file));
      }
    }
  }
  await rename(join(work, 'lisensi.md'), join(context.output, 'lisensi.md'));
  if (release.proof) await copyFile(release.proof, join(context.output, 'bukti-lisensi-bgm.pdf'));
  await renderIndex();
  console.log(context.output);
}

async function render(context) {
  const release = await check(context);
  await command(process.execPath, [join(shared, 'scripts/openverse-sfx.mjs'),
    '--episode', context.directory, '--cues', context.cuePath, '--index']);
  const cache = join(root, '.cache/geografina/build');
  await mkdir(cache, { recursive: true });
  const work = await mkdtemp(join(cache, `${basename(context.directory)}-`));
  const draft = join(work, 'narasi.mp4');
  if (context.meta.gaya === 'remotion-h4' && !context.people) {
    const app = join(series, 'remotion');
    const id = context.meta.komposisi;
    await command(join(app,'node_modules/.bin/remotion'), ['render', 'src/' + id + '.tsx', id, draft, '--concurrency=3', '--crf=16'], app);
    const seconds = Number((await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',draft])).stdout);
    if (!(Math.abs(seconds-release.duration) < .05)) throw Error('Durasi komposisi H4 berbeda dari metadata.');
  } else await command(hyperframes, ['render', context.shorts, '--fps', '30', '--quality', 'delivery', '--no-best-effort', '-o', draft]);
  await mixAndPublish(context, release, draft, work);
}

async function mixAndPublish(context, release, draft, work) {
  const cues = join(work, 'cues.json');
  const mixed = join(work, 'mix.mp4');
  const musicStem = join(work, 'music.wav');
  const voiceStem = join(work, 'voice.wav');
  await copyFile(join(context.shorts, 'assets/narasi.wav'), voiceStem);
  const fade = Math.min(.45, release.duration / 3);
  await command('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-stream_loop', '-1',
    ...(release.bgm.mulaiDetik ? ['-ss', String(release.bgm.mulaiDetik)] : []), '-i', release.music,
    '-t', String(release.duration), '-vn', '-af',
    `loudnorm=I=-30:TP=-8:LRA=9,afade=t=in:d=${fade},afade=t=out:st=${release.duration - fade}:d=${fade}`,
    '-ar', '48000', '-c:a', 'pcm_s16le', musicStem]);
  let mapping = join(shared, 'assets/sfx-kind-map.json');
  if (context.meta.pemetaanSfx === 'pemetaan-sfx.json') {
    const preset = join(context.shorts, 'pemetaan-sfx.json');
    if (context.people) {
      mapping = preset;
    } else {
      const base = await json(mapping);
      const recordings = await json(preset);
      for (const [kind, item] of Object.entries(recordings)) {
        base[kind] = { ...item, file: resolve(root, 'sfx-library', item.file) };
      }
      mapping = join(work, 'pemetaan-sfx.json');
      await writeFile(mapping, JSON.stringify(base));
    }
  }
  await command('python3', [join(realSfx, 'from_cues.py'), context.cuePath, '--video', draft,
    '--out', cues, '--ui', 'library', '--keep-original', '--map', mapping]);
  await command('python3', [join(realSfx, 'mix.py'), cues, '--out', mixed, '--voice-safe', '--voice-depth', 'light',
    '--base-audio', `${voiceStem}@${release.voiceStart}`, musicStem, '--duck-music', '--no-match-layer',
    ...(context.people ? ['--target-lufs', '-15.2', '--ceiling-db', '-1.7'] : ['--loudnorm'])]);
  await publish(context, release, mixed, work);
}

export async function resumeH4Mix(episode, work) {
  const context = await readEpisode(episode);
  if (context.meta.gaya !== 'remotion-h4' || !basename(work).startsWith(basename(context.directory)+'-')) throw Error('Periksa folder mix H4.');
  if (digest(await readFile(join(work,'voice.wav'))) !== digest(await readFile(join(context.shorts,'assets/narasi.wav')))) throw Error('Narasi berubah.');
  await publish(context, await check(context), join(work,'mix.mp4'), work);
}

async function publish(context, release, mixed, work) {
  if (context.meta.gaya === 'remotion-h4' && !context.people) {
    const voice = join(context.shorts, 'assets/narasi.wav');
    const end = Number((await run('ffprobe',['-v','error','-show_entries','format=duration','-of','csv=p=0',voice])).stdout);
    const master = join(work, 'master.mp4');
    const filter = `volume='1+1.45*clip((t-${end})/1.4,0,1)':eval=frame,loudnorm=I=-14:TP=-1.7:LRA=8`;
    await command('ffmpeg', ['-loglevel','error','-y','-i',mixed,'-c:v','copy','-af',filter,'-ar','48000','-c:a','aac','-b:a','256k','-movflags','+faststart',master]);
    mixed = master;
  }
  const mixReport = await json(join(work, 'mix_resolved_cues.json'));
  if (!mixReport.keep_audio || !mixReport.voice_stems?.length) throw new Error('Mix belum mempertahankan stem narator.');
  const attribution = await credits(join(work, 'mix_resolved_cues.json'));
  let probeProject = context.directory;
  if (context.people) {
    probeProject = work;
    await mkdir(join(work, 'shorts'));
    await copyFile(join(context.shorts, 'index.html'), join(work, 'shorts/index.html'));
  }
  await command(process.execPath, [join(shared, 'scripts/cek-render.mjs'), '--project', probeProject, '--file', mixed]);
  await mkdir(context.output, { recursive: true });
  const file = name => join(context.output, context.prefix ? context.prefix + '_' + name : name);
  const bgm = release.bgm;
  const musicCredit = `${bgm.judul} oleh ${bgm.kreator} · ${bgm.lisensi} · ${bgm.url} · ${bgm.urlLisensi}`;
  const musicEdit = 'Musik disetel levelnya dan diberi fade untuk video.';
  const boundary = (await json(join(root, 'props/geografina/wilayah/manifest.json'))).sumber.wilayah_boundaries;
  const licenses = ['# Lisensi dan kredit aset', '', '## Musik', '', `- ${musicCredit} · diunduh ${bgm.diunduh}`,
    ...(release.proof ? ['- Bukti unduh: `bukti-lisensi-bgm.pdf`.'] : []), '', musicEdit, '', '## SFX', '',
    ...attribution.map(item => `- ${item.attribution}`), '', 'Rekaman dipotong, disetel levelnya, dan dicampur untuk video.',
    '', '## Visual opening', '', `- Geometri peta, disederhanakan dan diproyeksikan ulang · ${boundary.url}/tree/${boundary.commit}`,
    ...(context.category==='indonesia-dalam-angka' ? ['- Lambang wilayah dari koleksi Cahya DSN · https://github.com/cahyadsn/wilayah_logo',await readFile(join(root,'props/geografina/wilayah/lisensi/wilayah_logo.txt'),'utf8')] : []),
    '- Plus Jakarta Sans · SIL Open Font License 1.1 · https://github.com/tokotype/PlusJakartaSans',
    ...(release.aset.length ? ['', '## Aset lain', '', ...release.aset.map(item => `- ${item.judul} · ${item.lisensi} · ${item.url}`)] : []), ''];
  const publishCredits = attribution.filter(item => item.required).map(item => item.attribution);
  if (context.meta.shortsYoutube) {
    return publishVertical(context, release, mixed, work, licenses,
      ['Musik', musicCredit, musicEdit, ...(publishCredits.length ? ['', 'SFX', ...publishCredits] : [])]);
  }
  await writeFile(file('lisensi.md'), licenses.join('\n'));
  for (const platform of context.meta.horizontal ? ['youtube'] : platforms) {
    await writeFile(file(`caption-${platform}.txt`),
      [release.captions[platform].trim(), '', 'Musik', musicCredit, musicEdit, ...(publishCredits.length ? ['', 'SFX', ...publishCredits] : []), ''].join('\n'));
  }
  if (release.proof) await copyFile(release.proof, file('bukti-lisensi-bgm.pdf'));
  await rename(mixed, join(context.output, context.prefix ? context.prefix + '.mp4' : `${basename(context.directory)}-${context.meta.horizontal ? 'horizontal' : 'shorts'}.mp4`));
  await renderIndex();
  console.log(context.output);
}

async function main() {
  const { values } = parseArgs({ options: {
    episode: { type: 'string' }, tahap: { type: 'string' }, gaya: { type: 'string' }, 'dry-run': { type: 'boolean' },
  } });
  const { episode, tahap, gaya } = values;
  if (!episode || !['audio', 'opening', 'indeks', 'cek', 'render'].includes(tahap) || (values['dry-run'] && tahap !== 'audio')) {
    throw new Error('Gunakan --episode <folder> --tahap audio|opening|indeks|cek|render. --dry-run untuk audio.');
  }
  if (gaya && gaya !== peopleStyle) throw new Error(`Gunakan --gaya ${peopleStyle} untuk komposisi Canvas.`);
  const context = await readEpisode(episode, gaya);
  if (tahap === 'audio') await audio(context, values['dry-run']);
  if (tahap === 'opening') {
    if (context.people || context.meta.gaya === 'iso-infographic') {
      await access(join(context.shorts, 'index.html'));
      if (!context.people && ['kab-kota', 'provinsi'].includes(context.category)) {
        const assets = join(context.shorts, 'assets');
        const localData = join(root, 'props/geografina/wilayah');
        const data = await geometriKontur(localData,
          context.meta.kodePeta, context.openingTitle, categories[context.category]);
        await mkdir(assets, { recursive: true });
        data.emblem = await salinLambang(localData, data.code, join(assets, 'lambang-wilayah.png'));
        await copyFile(join(skill, 'assets/kontur.mjs'), join(assets, 'kontur.mjs'));
        await writeFile(join(assets, 'kontur.json'), JSON.stringify(data) + '\n');
      }
    } else {
      await siapkanOpening(context.shorts, context.openingTitle, context.category, context.meta.kodePeta, context.meta);
    }
  }
  if (tahap === 'indeks') await index(dirname(context.directory));
  if (tahap === 'cek') await check(context);
  if (tahap === 'render') await render(context);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => { console.error(error.message); process.exitCode = 1; });
}
