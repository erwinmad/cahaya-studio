"""Siapkan revisi Isometric People Scene dari narasi Cianjur yang sudah disintesis."""

from bisect import bisect_left
from difflib import SequenceMatcher
from html import escape
from pathlib import Path
import argparse
import json
import re
import shutil

ROOT = Path(__file__).resolve().parents[5]
SKILL = Path(__file__).resolve().parent.parent
PROPS = ROOT / "props/geografina"
REFERENSI = PROPS / "referensi/lemo-opuscar"
KIT = REFERENSI / "styles/isometric-picture-book/demo"
CACHE = ROOT / ".cache/geografina"
EPISODES = ROOT / "series/1_geografina/season/season-1"
STYLE = "https://github.com/lemomo-ai/lemo-opuscar/blob/439b98a/styles/isometric-picture-book"
VOICE_ONSET = .42

# Frasa pemicu mengikuti naskah sumber. Kata yang dicat di lantai menamai
# informasi yang sedang dijelaskan oleh tindakan atau formasi.
TREATMENTS = [
    [
        (None, "gate", ["Cianjur", "Ibu Kota Priangan", "yang Terlupakan"]),
        ("Perintah pindah sudah", "history", ["1856 → 1864", "Cianjur ke Bandung"]),
        ("Sekarang, coba lihat", "province", ["Jawa Barat", "Kabupaten Cianjur"]),
        ("Kalau kamu mengikuti batasnya", "district", ["Batas Cianjur", "Samudra Hindia"], {"highlights":["32.03.23"]}),
        ("Keseluruhan wilayah itu", "district", ["3.631,92 km²", "Luas wilayah · 2025"], {"highlights":[]}),
        ("Kabupaten Cianjur dalam pemerintahan", "pavilion", ["8 Agustus 1950", "Pembentukan kabupaten"]),
        ("Sekarang, wilayahnya terbagi", "district", ["32 kecamatan", "354 desa · 6 kelurahan"], {"highlights":[]}),
        ("Pusat pemerintahannya berada", "district", ["Kecamatan Cianjur", "Pusat pemerintahan"], {"highlights":["32.03.01"]}),
        ("Bagaimana bentuk lahannya", "relief", ["Cianjur utara", "Gede, Pangrango · Citarum"]),
        ("Ke arah tengah", "relief", ["Perbukitan", "Bagian tengah"]),
        ("Lalu, di selatan", "coast", ["Sungai Cibuni", "Samudra Hindia"]),
        ("Di utara, salah satu peristiwa", "district", ["Cugenang", "21 November 2022 · M 5,6"], {"highlights":["32.03.11"]}),
    ],
    [
        (None, "gate", ["Cianjur", "Penduduk dan komoditas"]),
        ("Badan Pusat Statistik memproyeksikan", "crowd", ["2.634.844", "Jiwa · proyeksi 2026"], {"count":20}),
        ("Lebih dari dua pertiga", "economy", ["68,26%", "Usia 15–64 tahun"], {"values":[68.26,31.74]}),
        ("Ambil dua contoh", "compare", ["±180 ribu jiwa", "Karangtengah · Kec. Cianjur"]),
        ("Luas Karangtengah", "compare", ["48,48 dan 26,46 km²", "Karangtengah · Kec. Cianjur"]),
        ("Kalau kita pakai ukuran", "density", ["≈40 kali", "6.820 dan 169 jiwa per km²", "Kec. Cianjur · Naringgul"]),
        ("Kalau kita lihat komoditasnya", "scallions", ["≈75%", "Bawang daun · Cipanas dan Pacet"]),
        ("Dari kebun sayur", "rice", ["≈800 ribu ton", "Gabah kering giling · 2025"]),
        ("Salah satu varietas khasnya", "district", ["Pandanwangi", "Warungkondang"], {"highlights":["32.03.02"]}),
        ("Beras Pandanwangi Cianjur terdaftar", "rice", ["Pandanwangi", "Indikasi geografis"]),
        ("Cianjur juga dikenal", "food", ["Tauco", "Bumbu kedelai fermentasi"]),
        ("Besarnya peran pertanian", "economy", ["31,76%", "Pertanian, kehutanan, perikanan"], {"values":[31.76,14.51,11.64]}),
        ("Perdagangan dan reparasi kendaraan", "economy", ["14,51% dan 11,64%", "Perdagangan · transportasi"], {"values":[14.51,11.64]}),
        ("Dari sisi kesejahteraan", "crowd", ["9,82%", "Di bawah garis kemiskinan", "Maret 2025"], {"count":10}),
    ],
    [
        (None, "gate", ["Cianjur", "Wisata dan budaya"]),
        ("Pertama, Kebun Raya Cibodas", "garden", ["Kebun Raya Cibodas", "Cimacan, Cipanas"]),
        ("Dari sana, kita beralih", "terraces", ["Gunung Padang", "Karyamukti, Campaka · 5 teras"]),
        ("Pemberhentian terakhir", "coast", ["Pantai Jayanti", "Cidamar, Cidaun"]),
        ("Untuk melihat skala pariwisatanya", "crowd", ["3,12 juta · 185 ribu", "Kunjungan domestik · mancanegara", "2025"], {"count":20}),
        ("Jejak sejarah Cianjur", "pavilion", ["Pendopo Cianjur", "Pusat kabupaten"]),
        ("Di sana ada makam", "district", ["Dalem Cikundul", "Cijagang, Cikalongkulon"], {"highlights":["32.03.12"]}),
        ("Tanggal dua belas Juli", "pavilion", ["12 Juli 1677", "Hari jadi Cianjur"]),
        ("Ada pula Raden Adipati", "music", ["Dalem Pancaniti", "Bupati Cianjur"]),
        ("Seni ini tercatat", "music", ["Mamaos Cianjuran", "Warisan Budaya Takbenda · 2015"]),
    ],
]

def read_json(path):
    return json.loads(path.read_text())

def write_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")

def simplify_map(raw, selected):
    features = [f for f in raw["features"] if selected(f["id"])]
    rings = []
    for f in features:
        geom = f["geometry"]
        coordinates = geom["coordinates"]
        polygons = [coordinates] if geom["type"] == "Polygon" else coordinates
        rings.append((f["id"], [r for polygon in polygons for r in polygon]))
    points = [p for _, feature in rings for ring in feature for p in ring]
    xs, ys = zip(*points)
    center_x,center_y=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2
    scale=max(max(xs)-min(xs),max(ys)-min(ys))
    results = []
    for id_, feature in rings:
        projected = []
        for ring in feature:
            points = [[round((x-center_x)/scale,4),round((center_y-y)/scale,4)] for x,y in ring]
            path = [p for i,p in enumerate(points) if i == 0 or p != points[i-1]]
            if len(path) >= 4:
                projected.append(path)
        if projected:
            results.append({"id":id_,"rings":projected})
    return results

geo = PROPS / "wilayah/geojson"
MAPS = {"provinsi": simplify_map(read_json(geo/"kab-kota/32.geojson"), lambda _: True),
        "kabupaten": simplify_map(read_json(geo/"kecamatan/32.geojson"), lambda key: key.startswith("32.03."))}

def tokens(text):
    return re.findall(r'[a-z0-9]+', text.casefold())

def mapper(text, aligned, length):
    words = tokens(text)
    seen = [(token, float(word["start"])) for segment in aligned["segments"]
            for word in segment.get("words",[]) for token in tokens(word["word"])]
    timestamps = {0:0.,len(words):length}
    for matched in SequenceMatcher(None, words, [w for w,_ in seen], autojunk=False).get_matching_blocks():
        for offset in range(matched.size):
            timestamps[matched.a+offset]=seen[matched.b+offset][1]
    keys=sorted(timestamps)
    def time(index):
        p=bisect_left(keys,index)
        if index in timestamps:
            return timestamps[index]
        a,b=keys[p-1:p+1]
        return timestamps[a]+(timestamps[b]-timestamps[a])*(index-a)/(b-a)
    def find(text):
        phrase=tokens(text)
        return time(next(i for i in range(len(words)) if words[i:i+len(phrase)]==phrase))
    return time,find

def cue_text(text, time, length):
    pieces = []
    for sentence in re.split(r'(?<=[.!?])\s+',text):
        active = ''
        for word in sentence.split():
            if active and len(active)+1+len(word)>63:
                pieces.append(active)
                active=word
            else:
                active=(active+' '+word).strip()
        if active:
            pieces.append(active)
    position=0
    cue_times=[]
    for piece in pieces:
        cue_times.append(time(position)+VOICE_ONSET)
        position+=len(tokens(piece))
    cue_times.append(length)
    captions=[]
    for i,piece in enumerate(pieces):
        if cue_times[i+1]-cue_times[i] >= .32:
            captions.append({"start":round(cue_times[i],3),"end":round(cue_times[i+1],3),"text":piece})
        elif captions:
            captions[-1]["text"]+=" "+piece
            captions[-1]["end"]=round(cue_times[i+1],3)
    return captions

def prepare(ep, part, alignment):
    source = ep / "shorts"
    dest = ep / "shorts-people"
    assets = dest / "assets"
    assets.mkdir(parents=True,exist_ok=True)
    tools = dest / "tools"
    tools.mkdir(exist_ok=True)
    episode=read_json(ep/"episode-meta.json")
    html=(source/"index.html").read_text()
    duration=float(re.search(r'<main[^>]+data-duration="([0-9.]+)"',html)[1])
    audio_tag=re.search(r'<audio id="narasi"[^>]+></audio>',html)[0]
    text=" ".join(line.split(': "',1)[1].rstrip('"').replace("<short pause>","") for line in (ep/"narasi.txt").read_text().splitlines() if line.strip())
    time,find=mapper(text,read_json(alignment/f"{ep.name}.json"),duration-VOICE_ONSET)
    shots=[]
    cues=[]
    for index,row in enumerate(TREATMENTS[part-1]):
        phrase,scene,words,*extra=row
        where=round((find(phrase)+VOICE_ONSET-.08)*30)/30 if phrase else 0.
        if index:
            where=max(3.60,where,shots[-1]["start"]+2.80)
        specs=dict(id=index,start=round(where,3),x=-13.8*index,scene=scene,words=words,**(extra[0] if extra else {}))
        shots.append(specs)
        if scene=="gate":
            cues.append({"t":where+.24,"type":"footstep","query":"sandals footsteps","gain":.72})
            cues.append({"t":where+.82,"type":"chime","query":"metal bell","gain":.65})
        elif scene in {"history","province","rice","scallions","terraces","pavilion","food","coast","music"}:
            cues.append({"t":round(where+.48,3),"type":"footstep","query":"sandals footsteps","gain":.72})
        elif scene in {"district","economy","density","compare"}:
            cues.append({"t":round(where+.55,3),"type":"chime","query":"metal bell","gain":.65})
        if scene in {"food","pavilion"}:
            cues.append({"t":round(where+1.12,3),"type":"paper","query":"paper rustle","gain":.72})
    assert shots[-1]["start"]<duration
    write_json(assets/"treatment.json",{"place":"Cianjur","duration":duration,"shots":shots,"captions":cue_text(text,time,duration-.25),"maps":MAPS})
    write_json(dest/"sfx.json",{"cues":cues})
    samples = ROOT/"sfx-library"
    write_json(dest/"pemetaan-sfx.json",{
        "footstep":{"file":str(samples/"foley/foley-sandals-footsteps-footsteps-sandals-on-4706cb5f.mp3"),
                    "role":"foley","slice":[.18,1.58],"anchor":"start"},
        "chime":{"file":str(samples/"chime/chime-metal-bell-bell-ding-58ab7974.mp3"),
                 "role":"chime","slice":[0,.77],"anchor":"start"},
        "paper":{"file":str(samples/"paper/paper-page-turn-page-turn-02-wav-82f0a358.mp3"),
                 "role":"paper","anchor":"start"},
    })
    write_json(dest/"gaya.json",{
        "pemetaanSfx":"pemetaan-sfx.json",
        "bgm":{"file":"dream-culture.mp3","judul":"Dream Culture","kreator":"Kevin MacLeod",
               "url":"https://www.incompetech.com/music/royalty-free/index.html?isrc=USUAN1300046",
               "lisensi":"CC BY 4.0","urlLisensi":"https://creativecommons.org/licenses/by/4.0/",
               "diunduh":"2026-12-13"},
        "aset":[*episode.get("aset",[]),
                {"judul":"Engine dan kit isometrik · Lemomo (LemoLab)","url":STYLE+"/demo","lisensi":"MIT"}],
    })
    for name in ["narasi.wav","narasi-build.json","gsap.min.js","lambang-wilayah.png","logo-isometrik.svg"]:
        shutil.copyfile(source/"assets"/name,assets/name)
    for name in ["engine.js","kit.js"]:
        shutil.copyfile(KIT/name,assets/name)
    shutil.copyfile(REFERENSI/"LICENSES/MIT.txt",assets/"LICENSE-Opuscar-MIT.txt")
    shutil.copyfile(SKILL/"assets/people-scene/people-scene.mjs",assets/"people-scene.mjs")
    shutil.copyfile(CACHE/"people-scene/dream-culture.mp3",ep/"assets/dream-culture.mp3")
    fonts=assets/"fonts"
    fonts.mkdir(exist_ok=True)
    for name in ["PlusJakartaSans-Bold.ttf","PlusJakartaSans-ExtraBold.ttf"]:
        shutil.copyfile(PROPS/"brand/fonts"/name,fonts/name)
    motion=(KIT/"tools/motion_check.mjs").read_text().replace(
        "'../../../../core/render/page.mjs'", json.dumps((REFERENSI/"core/render/page.mjs").as_uri()))
    (tools/"motion_check.mjs").write_text(motion)

    label=escape(episode["judul"])
    (dest/"index.html").write_text(f"""<!doctype html>
<html lang="id">
<head><meta charset="utf-8"><title>{label} · Isometric People Scene</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
@font-face{{font-family:Jakarta;src:url('assets/fonts/PlusJakartaSans-Bold.ttf');font-weight:700}}
@font-face{{font-family:Jakarta;src:url('assets/fonts/PlusJakartaSans-ExtraBold.ttf');font-weight:800}}
html,body{{margin:0;width:100%;height:100%;overflow:hidden;background:#e8dbca}}
main{{position:relative;width:1080px;height:1920px}} canvas{{display:block;width:1080px;height:1920px}}
</style><script src="assets/gsap.min.js"></script></head>
<body><main data-composition-id="main" id="main" data-width="1080" data-height="1920" data-fps="30" data-start="0" data-duration="{duration:.3f}">
<canvas id="people-stage" width="1080" height="1920" aria-label="{label}. Adegan orang dan peta lantai di pelataran Cianjur."></canvas>
{audio_tag}
</main>
<script type="module">
import {{stage}} from './assets/people-scene.mjs';
const loadImage = async (src) => {{
  const image = new Image(); image.src = src; await image.decode(); return image;
}};
const [data, emblem, brand] = await Promise.all([
  fetch('./assets/treatment.json').then(response => response.json()),
  loadImage('./assets/lambang-wilayah.png'), loadImage('./assets/logo-isometrik.svg'),
  document.fonts.load('700 34px Jakarta'), document.fonts.load('800 100px Jakarta'),
]);
const film = stage(document.getElementById('people-stage'), data, {{emblem, brand}});
window.DUR = data.duration;
window.SHOTS = data.shots.map(shot => [shot.start, shot.scene]);
window.render = film.render;
window.TEXTS = film.texts;
const playhead = {{time:0}};
const timeline = gsap.timeline({{paused:true}});
timeline.to(playhead, {{time:data.duration,duration:data.duration,ease:'none',onUpdate:()=>film.render(playhead.time)}});
window.__timelines ??= {{}};
window.__timelines.main = timeline;
film.render(0);
window.READY = true;
</script>
</body></html>
""")

    rows=["# Cianjur · Isometric People Scene", "",
          "Pelataran pendopo digambar sebagai satu ruang ilustratif dengan jalur jalan kaki. Peta dicat di lantai dari geometri administratif lokal. Lanskap dan tindakan pengunjung merupakan peragaan. Narasi Cianjur dan waktunya berasal dari WAV Gemini Charon.", "",
          "| Detik | Kata di lantai | Gerak yang membawa informasi |",
          "| ---: | --- | --- |"]
    acts={
        "gate":"Atap pendopo terangkat dari sisi jauh. Pengunjung menyusuri jalur dan judul dicat di lantai.",
        "history":"Seorang pembawa dokumen berjalan di sepanjang penanda waktu.",
        "province":"Pengunjung mendekati peta lantai. Poligon Cianjur disorot.",
        "district":"Penanda bidang kecamatan berubah ketika nama wilayah disebut.",
        "compare":"Jumlah figur di dua petak sama. Luas petaknya berbeda.",
        "density":"Dua petak sama luas diisi figur dengan rasio ilustratif 40 banding 1.",
        "scallions":"Pembawa peti berjalan di jalur samping petak sayur.",
        "rice":"Pembawa hasil panen mengikuti pematang di samping hamparan padi.",
        "food":"Atap warung terbuka. Pengunjung berhenti di depan meja saji.",
        "economy":"Panjang bidang warna tumbuh dari garis dasar yang sama.",
        "pavilion":"Atap terbuka pada sisi jauh dan pengunjung masuk melalui tepi pelataran.",
        "music":"Atap pendopo terbuka memperlihatkan jajaran pemain dan penonton.",
        "terraces":"Pengunjung menyusuri tepi susunan lima teras ilustratif.",
        "coast":"Figur mengikuti jalur paving di tepi bidang air.",
        "relief":"Pengunjung menyusuri jalur di kaki bentuk lahan tiga nada.",
        "garden":"Pengunjung berjalan di antara petak hijau dan pepohonan.",
        "crowd":"Figur masuk bergiliran dengan jarak kaki tetap terbaca.",
    }
    for s in shots:
        rows.append(f"| {s['start']:.2f} | {' · '.join(s['words'])} | {acts[s['scene']]} |")
    (dest/"storyboard.md").write_text("\n".join(rows)+"\n")
    print(f"Bagian {part}: {len(shots)} adegan · {duration:.2f} detik · {len(cues)} cue SFX")

if __name__ == "__main__":
    args=argparse.ArgumentParser(description=__doc__)
    args.add_argument("--bagian", type=int, choices=(1,2,3))
    args.add_argument("--alignment-dir",type=Path,default=CACHE/"alignment")
    opts=args.parse_args()
    for ep in sorted(EPISODES.glob("*_cianjur-*")):
        part = read_json(ep / "episode-meta.json").get("bagian", {}).get("nomor")
        if part in (1, 2, 3) and (not opts.bagian or opts.bagian == part):
            prepare(ep,part,opts.alignment_dir)
