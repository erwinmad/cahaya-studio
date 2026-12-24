"""Tambahkan kartu narasi penghubung ke dua Shorts dari satu episode GeografIna."""
import argparse
import json
import math
import shutil
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[5]


def run(*args):
    subprocess.run([str(arg) for arg in args], check=True)


def duration(path):
    return float(subprocess.check_output([
        'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
        '-of', 'csv=p=0', str(path),
    ]))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('--episode', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    episode = args.episode.resolve()
    output = args.output.resolve()
    meta = json.loads((episode / 'episode-meta.json').read_text())
    parts = meta['shortsYoutube']
    if len(parts) != 2:
        raise ValueError('Sambungan ini memerlukan tepat dua Shorts.')
    import re
    title = re.split(r'\s+[-–—]\s+', meta['judul'])[0]
    name = re.sub(r'[^a-z0-9]+', '-', title.lower()).strip('-')
    category = meta['riset'].split('/')[0]
    music_info = meta.get('bgm')
    music = episode / 'assets' / music_info['file'] if music_info else (
        ROOT / 'props/geografina/musik' /
        json.loads((ROOT / 'props/geografina/musik/rubrik.json').read_text())[category]['file']
    )
    master = output / 'full' / f'{name}.mp4'
    if not master.is_file():
        raise FileNotFoundError(master)
    cues = episode / 'assets/sambungan'
    stop = float(parts[1]['mulai'])
    total = duration(master)
    durations = [math.ceil((duration(cues / f'{side}.wav') + .35) * 30) / 30
                 for side in ('akhir', 'awal')]
    if stop + durations[0] > 180 or total - stop + durations[1] > 180:
        raise ValueError('Durasi sambungan membuat Shorts melebihi 180 detik.')
    with tempfile.TemporaryDirectory(prefix='geografina-sambung-') as temp:
        work = Path(temp)
        # Kartu memakai frame akhir bagian pertama dan awal bagian kedua.
        for side, at, length in [('akhir', stop - .2, durations[0]), ('awal', stop + .4, durations[1])]:
            still = work / f'{side}.png'
            run('ffmpeg', '-hide_banner', '-loglevel', 'error', '-ss', str(at), '-i', master,
                '-frames:v', '1', '-y', still)
            # Sambungan disampaikan hanya dengan suara, tanpa subtitle tambahan.
            # Pilih frame yang tidak memuat subtitle lama sebelum memakai alat ini.
            run('ffmpeg', '-hide_banner', '-loglevel', 'error', '-loop', '1', '-framerate', '30',
                '-i', still, '-i', cues / f'{side}.wav', '-stream_loop', '-1', '-i', music,
                '-filter_complex', '[0:v]null[v];[1:a]aresample=48000,apad,volume=0.65[voc];'
                '[2:a]aresample=48000,volume=0.02[bg];[voc][bg]amix=inputs=2:duration=first:normalize=0,'
                'alimiter=limit=0.82[a]', '-map', '[v]', '-map', '[a]', '-t', str(length),
                '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p',
                '-c:a', 'aac', '-ar', '48000', '-ac', '2', '-b:a', '192k', '-y', work / f'{side}.mp4')
        for i, (offset, length, side) in enumerate(((0, stop, 'akhir'), (stop, total-stop, 'awal')), 1):
            source = work / f'bagian-{i}.mp4'
            run('ffmpeg', '-hide_banner', '-loglevel', 'error', '-ss', str(offset), '-i', master,
                '-t', str(length), '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16',
                '-pix_fmt', 'yuv420p', '-af', 'volume=-0.35dB,alimiter=limit=0.75:level=0:latency=1', '-c:a', 'aac', '-ar', '48000', '-ac', '2',
                '-b:a', '192k', '-y', source)
            order = [source, work / f'{side}.mp4'] if i == 1 else [work / f'{side}.mp4', source]
            playlist = work / f'{i}.txt'
            playlist.write_text(''.join(f"file '{p}'\n" for p in order))
            rendered = work / f'{name}-{i:02}.mp4'
            run('ffmpeg', '-hide_banner', '-loglevel', 'error', '-f', 'concat', '-safe', '0',
                '-i', playlist, '-c', 'copy', '-movflags', '+faststart', '-y', rendered)
            actual = duration(rendered)
            if actual > 180 or abs(actual-(length+durations[i-1])) > .12:
                raise ValueError(f'Durasi Shorts {i} tidak sesuai: {actual}')
            (work / 'shorts').mkdir(exist_ok=True)
            (work / 'shorts/index.html').write_text(f'<main data-duration="{actual}"></main>')
            run('node', ROOT / '.agents/skills/shorts-production/scripts/cek-render.mjs',
                '--project', work, '--file', rendered)
        for i in (1, 2):
            shutil.copy2(work / f'{name}-{i:02}.mp4', output / 'shorts' / f'{name}-{i:02}.mp4')
        print(f'Shorts 1 dan 2 tersimpan di {output / "shorts"}')


if __name__ == '__main__':
    main()
