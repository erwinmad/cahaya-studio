/** Siapkan dan sintesis narasi GeografIna melalui mesin TTS proyek. */
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFile, mkdir, mkdtemp, open, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';
import { acquireLock } from '../../../shorts-production/scripts/lib/tts-guard.mjs';

const run = promisify(execFile);
const provider = fileURLToPath(new URL('../../../shorts-production/scripts/tts.mjs', import.meta.url));
const voiceProfiles = new URL('../../../shorts-production/assets/voice-profiles.json', import.meta.url);
const runtime = fileURLToPath(new URL('../../../../../.cache/geografina/tts/', import.meta.url));

export function kelompokNarasi(source) {
  const pattern = /^NARATOR[ \t]+\(([^()]+)\):[ \t]*"(.+)"$/iu;
  const groups = [];
  let newSection = true;
  for (const [index, raw] of source.split(/\r?\n/u).entries()) {
    const line = raw.trim();
    if (!line) {
      newSection = true;
      continue;
    }
    const match = pattern.exec(line);
    const style = match?.[1].trim();
    const text = match?.[2].trim();
    if (!style || !text) {
      throw new Error(`Baris ${index + 1} harus berbentuk NARATOR (ekspresi): "teks ucap".`);
    }
    const previous = groups.at(-1);
    if (!newSection && previous?.style === style) previous.text += `\n${text}`;
    else groups.push({ style, text });
    newSection = false;
  }
  if (!groups.length) throw new Error('Narasi kosong.');
  return groups;
}

async function hasAudio(path) {
  const file = await open(path, 'r').catch((error) => {
    if (error.code === 'ENOENT') return null;
    throw error;
  });
  if (!file) return false;
  try {
    const header = Buffer.alloc(12);
    const { bytesRead } = await file.read(header, 0, header.length, 0);
    return bytesRead === 12 && header.toString('ascii', 0, 4) === 'RIFF'
      && header.toString('ascii', 8, 12) === 'WAVE' && (await file.stat()).size > 1024;
  } finally {
    await file.close();
  }
}

async function renderBlock(block, voice, directory) {
  const input = join(directory, 'blok.txt');
  const output = join(directory, 'blok.wav');
  await writeFile(input, block.text);
  const { stdout } = await run(process.execPath,
    [provider, '--preview', input, '--voice', voice, '--style', block.style, '-o', output]);
  if (!await hasAudio(output)) throw new Error('Blok TTS gagal menghasilkan WAV yang dapat dibaca.');
  await rename(output, block.audio);
  console.log(stdout.trim());
}

async function gabungAudio(inputs, output) {
  if (inputs.length === 1) {
    await copyFile(inputs[0], output);
    return;
  }
  const labels = inputs.map((_, index) => `[${index}:a]`).join('');
  await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y',
    ...inputs.flatMap(file => ['-i', file]), '-filter_complex', `${labels}concat=n=${inputs.length}:v=0:a=1[narasi]`,
    '-map', '[narasi]', '-c:a', 'pcm_s16le', output]);
}

async function main() {
  const { values } = parseArgs({ options: {
    file: { type: 'string' }, voice: { type: 'string' }, out: { type: 'string' },
    'dry-run': { type: 'boolean' }, help: { type: 'boolean' },
  } });
  if (values.help) {
    console.log('Penggunaan: node tts-narasi.mjs --file <narasi.txt> --voice <Gemini> [--dry-run | --out <narasi.wav>]');
    return;
  }
  const dryRun = values['dry-run'];
  if (!values.file || !values.voice || (!dryRun && extname(values.out ?? '').toLowerCase() !== '.wav')) {
    throw new Error('Isi --file dan --voice. Untuk sintesis, tentukan --out dengan ekstensi .wav.');
  }
  const groups = kelompokNarasi(await readFile(resolve(values.file), 'utf8'));
  const { tts } = JSON.parse(await readFile(voiceProfiles, 'utf8'));
  const audioPath = join(runtime, 'blok');
  if (!dryRun) {
    await acquireLock(join(runtime, 'narasi.lock'), `GeografIna ${basename(values.file)}`);
    await mkdir(audioPath, { recursive: true });
  }
  const blocks = [];
  for (const group of groups) {
    const fingerprint = createHash('sha256').update(JSON.stringify({
      ...group, voice: values.voice, model: tts.model, language: tts.language,
      endpoint: process.env.GEMINI_TTS_ENDPOINT ?? tts.endpoint,
    })).digest('hex');
    const audio = join(audioPath, `${fingerprint}.wav`);
    blocks.push({ ...group, audio, cached: await hasAudio(audio) });
  }
  const pending = blocks.filter(block => !block.cached);
  const newBlocks = [...new Map(pending.map(block => [block.audio, block])).values()];
  const directory = await mkdtemp(join(dryRun ? tmpdir() : runtime, 'geografina-'));
  try {
    if (newBlocks.length) {
      const probe = join(directory, 'uji.txt');
      await writeFile(probe, newBlocks[0].text);
      const { stdout } = await run(process.execPath,
        [provider, '--preview', probe, '--voice', values.voice, '--style', newBlocks[0].style,
          '-o', join(directory, 'uji.wav'), '--dry-run']);
      const quota = stdout.match(/\bsisa (\d+)\b/u);
      if (!quota) throw new Error('Sisa kuota Gemini TTS tidak terbaca dari dry-run mesin proyek.');
      console.log(`${blocks.length} blok, ${newBlocks.length} request baru, sisa kuota ${quota[1]}.`);
      if (newBlocks.length > Number(quota[1])) throw new Error('Kuota hari ini belum cukup untuk semua blok.');
    } else {
      console.log(`${blocks.length} blok tersedia di cache.`);
    }
    if (dryRun) return;
    for (const block of newBlocks) await renderBlock(block, values.voice, directory);

    const output = resolve(values.out);
    await mkdir(dirname(output), { recursive: true });
    const staging = await mkdtemp(join(dirname(output), '.narasi-'));
    try {
      const stagedAudio = join(staging, 'narasi.wav');
      await gabungAudio(blocks.map(block => block.audio), stagedAudio);
      await rename(stagedAudio, output);
    } finally {
      await rm(staging, { recursive: true, force: true });
    }
    console.log(output);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch(error => {
    console.error((error.stderr || error.message).trim());
    process.exitCode = 1;
  });
}
