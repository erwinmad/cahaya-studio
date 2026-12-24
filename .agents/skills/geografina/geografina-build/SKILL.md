---
name: geografina-build
description: Produksi GeografIna dari README riset dan narasi hingga paket rilis video vertikal. Pakai untuk Gemini TTS, Remotion H4 dan reproduksi HyperFrames lama, opening dan logo, SFX Openverse, BGM berlisensi, serta caption unggahan.
---

# GeografIna Build

Baca `README.md` dan `narasi.txt` dari hasil [geografina-riset](../geografina-riset/SKILL.md)
sebelum menyiapkan produksi. Angka, wilayah, peta, dan klaim visual mengikuti
README beserta rujukannya. Narasi menentukan alur dan isi suara. Gunakan data
dan logo daerah dari `props/geografina/wilayah/` bila relevan.

## Pilih naskah sebelum produksi

Ikuti [GeografIna Editorial](../geografina-editorial/SKILL.md) untuk setiap naskah baru. Periksa bukti, review B + A + C dan jawaban judul sebelum audio dry-run. Satu slug vertikal menghasilkan satu episode mandiri untuk Shorts, TikTok dan Reels. Gaya utama terkunci untuk GeografIna baru adalah H4 Swiss Motion Design. Gunakan Remotion dan motion graphics flat 2D dengan gerak yang menjelaskan bukti dan [standar tipografi H4](references/tipografi-h4.md). Instruksi isometrik hanya berlaku untuk episode bergaya isometrik. Perlihatkan objek penting sejak kalimat pertama. Jangan mendahulukan logo atau daftar bab.

Baca [GeografIna Visual System](../geografina-style/SKILL.md) sebelum membuat storyboard atau komposisi baru. Cantumkan `styleId: geografina-h4-scene-v1`, `composition: full-scene`, dan satu `mode` (`map-led`, `illustration-led`, atau `data-led`) di storyboard. Gunakan komponen shell full-scene bersama. Jangan memakai layout slide dua kolom. Perbedaan rubrik hanya mengubah scene, kamera, dan bukti, bukan tipografi, warna, pembuka, subtitle, progress, atau ending.

Paket kota juga memiliki naskah dokumenter horizontal 16:9. Alur build.mjs ini khusus vertikal. Jangan memasukkan dokumenter horizontal ke render vertikal atau memecahnya otomatis. Untuk permintaan horizontal siapkan storyboard lebar terpisah dan verifikasi dukungan komposisi, render dan validasi 16:9 sebelum produksi.

## Produksi baru H4

Gunakan proyek series/1_geografina/remotion dan komponen SVG lokal. Setiap episode baru wajib menyertakan [ending H4](references/rilis.md#ending-h4). Jalankan typecheck, render still, cek visual setiap babak dan transisi, serta validasi MP4 setelah campuran real-sfx. Jangan jalankan renderer HyperFrames pada komposisi Remotion. Periksa dukungan build.mjs untuk cek dan indeks sebelum produksi. Gunakan jalur opening dan render HyperFrames di bawah hanya untuk proyek lama.

## Siapkan episode

Sumber produksi berada di `series/1_geografina/season/season-N/N_judul/`.
Jika topik sudah dipilih dan belum punya nomor, pakai season aktif terakhir
dan nomor berikutnya. Untuk produksi pertama gunakan season 1 dan episode 1.
Isi `riset` di `episode-meta.json` dengan jalur relatif terhadap
`series/1_geografina/riset/`.

```json
{
  "judul": "Cianjur Asri",
  "riset": "kab-kota/cianjur-asri",
  "kodePeta": ["32.03"],
  "voice": "Charon"
}
```

Gunakan suara GeografIna yang telah dipilih pengguna jika tersedia. `Charon`
adalah default produksi awal. Tentukan satu pertanyaan utama dari narasi dan
buat `storyboard.md` yang menunjukkan bagaimana setiap adegan membantu
menjawabnya. Simpan keputusan visual, sumber peta, satuan, dan tahun data
bersama sumber episode.

## Babak profil lengkap

Ikuti [urutan babak riset](../geografina-riset/SKILL.md#profil-lengkap-kabkota-dan-provinsi)
hanya untuk dokumenter lengkap Kab/Kota dan Provinsi. Untuk mini dokumenter dan cerita vertikal, lewati bagian ini. Buka dengan peta dan nama wilayah, lalu tampilkan
susunan babak. Mulai tiap tema utama dengan kartu judul tersendiri sepanjang
2–3 detik. Tampilkan nomor, nama wilayah, judul dan satu ilustrasi yang
mengantar isi. Musik tetap berjalan. Akhiri kata dan subtitle lama sebelum
kartu masuk. Mulai narasi baru setelah kartu selesai dan gambar sudah siap.
Kartu sudah mengisi jeda antarbahasan. Hindari menumpuk jeda tambahan.

Tulis nomor babak, tujuan, waktu mulai dan akhir, fokus, pemicu narasi,
gerak dan transisi di storyboard. Storyboard mengikuti peta babak dan benang
merah di README riset: setiap perpindahan adegan mengikuti jembatan narasi di
kalimat terakhir babak sebelumnya. Pertahankan objek, lokasi, atau penanda
visual yang sama saat babak berikutnya menyambung dari objek tersebut, dan
jangan menampilkan topik visual baru sebelum narasi menghubungkannya. Gunakan
warna latar yang konsisten di dalam babak. Dahulukan perubahan sorotan pada
objek yang sama. Pertahankan label babak saat berganti adegan. Akhiri dengan
rangkuman yang menjawab pembuka. Ukur ulang durasi termasuk seluruh kartu.

Saat meninjau, tonton tiap perpindahan dari kalimat akhir melalui kartu
hingga kalimat pertama babak berikut. Periksa gambar tanpa suara untuk
orientasi dan dengarkan narasi tanpa gambar untuk kesinambungan.

## Video vertikal mandiri

Gunakan satu entri `shortsYoutube` dengan `mulai` nol dan caption YouTube lengkap. Isi caption platform lain sesuai [panduan rilis](references/rilis.md). Jangan memakai `bagian` atau `sambunganShorts`. Jika melebihi 180 detik termasuk opening, padatkan cerita sebelum render. Untuk semua episode ikuti bagian caption di bawah.

## Khusus reproduksi episode lama yang sudah terbagi

Rangkai satu video vertikal lengkap untuk TikTok, Instagram dan Facebook.
Susun YouTube Shorts dari master yang sama. Pilih jumlah bagian paling sedikit
yang masih memungkinkan pemotongan di jeda antarbahasan, maksimal 180 detik
per bagian. Gunakan pembuka yang memberi alasan untuk menonton pada kalimat
pertama setiap bagian. Pastikan pertanyaan atau pernyataan itu juga mengalir
alami di dalam video utuh. Cek ujung kata terakhir dan awal kata berikutnya
dari WAV aktual setelah memperhitungkan waktu mulai narasi di video.

Di `episode-meta.json` isi `shortsYoutube` dengan urutan waktu mulai absolut
dalam detik dan caption tiap bagian. Bagian pertama dimulai pada detik nol.
Setiap bagian berakhir saat bagian berikutnya mulai, bagian terakhir saat
video selesai. Contoh untuk master 354 detik dengan jeda setelah panen padi:

```json
{
  "shortsYoutube": [
    {"mulai": 0, "caption": "Sebelum Bandung, di mana ibu kota Priangan? #Cianjur #Shorts"},
    {"mulai": 174.2, "caption": "Apa yang membuat Pandanwangi begitu khas? #Cianjur #Shorts"}
  ]
}
```

Jika episode dibagi menjadi beberapa Shorts, tambahkan kalimat penghubung
khusus pada akhir setiap bagian yang berlanjut dan pada awal bagian berikutnya.
Akhir menyebut bahwa cerita berlanjut serta memberi petunjuk topik berikut.
Pembuka menyebut nama wilayah, merangkum singkat pembahasan sebelumnya,
dan mengantar pertanyaan baru. Gunakan suara episode dan identitas rubrik.
Sampaikan penghubung hanya lewat narasi, tanpa subtitle tambahan; beri musik
dan jeda yang cukup, lalu ukur durasi setiap bagian termasuk penghubungnya.

Tuliskan teks dan rekaman penghubung di `assets/sambungan/`. Gunakan
`tts.mjs --preview --dry-run` sebelum membuat rekaman Gemini. Untuk episode
dengan tepat dua Shorts, `scripts/sambung-shorts.py --episode <episode>
--output <folder-render>` membentuk ulang kedua bagian dari master dan
menambahkan rekaman `akhir.wav` serta `awal.wav`. Isi `"sambunganShorts": true`
di metadata episode agar tahap render menerapkannya otomatis. Periksa frame
yang dipakai tidak mengandung subtitle lama dan dengarkan sambungan; skrip
menjalankan `cek-render.mjs` untuk kedua MP4 sebelum menyimpannya.

## Caption dan hasil semua episode

Untuk setiap video baru, terapkan [panduan caption per video dan pemeriksaan akhir](references/rilis.md#satu-video-satu-cerita-yang-bisa-dipahami-dari-caption). Serahkan caption lengkap yang siap disalin untuk YouTube, TikTok dan Instagram. Pertahankan kunci Facebook untuk kompatibilitas build.

Tuliskan caption `tiktok`, `instagram`, dan `facebook` di `caption.json`.
Sebelum menulis judul dan caption, ikuti bagian "Judul dan caption yang
menarik" di [panduan rilis](references/rilis.md): gunakan skill global
`copywriting`, `social`, dan `copy-editing`, lalu ikat janji judul ke isi
README dan narasi yang terdengar di tiap video/potongan.
Tahap render mencampur audio sekali, lalu memeriksa master serta seluruh
potongan dengan cek-render. Di folder hasil episode, simpan master dan
caption di `full/`, potongan dan caption YouTube di `shorts/`, dan kredit
di `lisensi.md`.

Episode lama dengan `bagian` dapat memilih rentang baris pembacaan dari narasi riset
dengan `"bagian": {"nomor": 1, "barisAwal": 1, "barisAkhir": 5}`. Baris
kosong dilewati. Tahap audio menyiapkan kutipan narasi sesuai rentang itu.
Hasil tiap bagian memakai folder episode bernomor sesuai sumbernya.

## Isometric Infographic

Gunakan [panduan Isometric Infographic](../../ismoteric/SKILL.md) untuk
GeografIna. Isi `"gaya": "iso-infographic"` untuk komposisi Canvas dengan
`id="atlas"` di `shorts/index.html`. Untuk profil Kab/Kota dan Provinsi, tahap
`opening` menyiapkan komponen `kontur.mjs` dan data peta dari satu `kodePeta`. Pakai
`contourOpening` untuk pembuka dan `lowerThird` untuk label di badan video.
Mulai dengan hook yang menghubungkan judul dan isi README dengan pertanyaan
utama. Tarik garis kontur logo G menuju batas wilayah. Angkat siluet pada
penyebutan pertama yang relevan, lalu tahan judul saat jawaban terdengar.
Kabupaten/kota memakai konteks provinsi induk, sementara provinsi memakai
konteks Indonesia. Sambungkan waktu pengangkatan siluet ke narasi episode.

Pertahankan tata letak identitas, blok judul, dan lower third lintas episode.
Gunakan latar sesuai bahasan, misalnya hijau atlas untuk peta, sepia untuk
sejarah, biru kelabu untuk data, hijau sawah untuk panen, biru air untuk
pesisir, dan warna tanah untuk kuliner atau budaya. Tahan latar yang sama
selama pembahasan masih berlanjut. Beri waktu membaca sebelum berpindah bab.
Gunakan diorama tiga nada, proyeksi 30°, gerak kamera yang mengikuti penjelasan,
dan legenda yang memberi ukuran pada setiap ikon. Pakai Plus Jakarta Sans,
subtitle berkotak di bawah dan sisakan ruang bagi kontrol aplikasi.

Tempatkan hanya monogram G asli GeografIna tanpa teks di kanan atas sepanjang video.
Letakkan lambang daerah dari `kodePeta` di kiri atas bila diperlukan.
Gunakan subtitle ringkas di tengah bawah, satu baris bila muat dan maksimal
dua baris. Untuk 1080 × 1920 mulai dari 42 px dengan pusat blok sekitar 80%
tinggi layar. Pertahankan posisi selama transisi dan cek keterbacaan di ponsel
dengan kontrol platform agar teks bebas dari nama akun dan caption. Gunakan
geser horizontal untuk pergantian bab atau lokasi, garis serong untuk
pengungkapan peta dan grafik, dan larut singkat untuk pergantian suasana.
Pakai potongan langsung untuk kelanjutan dalam satu bahasan dan mode
gerak dikurangi.

## Animasi adegan dan sorotan peta

- Beri setiap adegan isometrik satu gerak utama yang menjelaskan kalimatnya.
  Contohnya kapal bergerak menuju dermaga, hasil panen berpindah tangan,
  jalur tumbuh mengikuti perjalanan, atau batang data tumbuh sesuai urutan
  narasi. Catat aksi, frasa pemicu, waktu dari WAV, dan titik tahan di
  storyboard. Pergerakan kamera mendukung aksi yang sedang terlihat.
- Saat wilayah yang tampil di peta disebut, naikkan poligon sesuai bentuk
  GeoJSON dengan kedalaman isometrik, beri satu warna aksen, lalu munculkan
  label yang terhubung ke wilayah. Mulai dari gerak naik 0,35–0,55 detik.
  Pertahankan sudut peta dan posisi wilayah lain agar penonton tetap punya
  orientasi. Untuk titik lokasi yang tidak punya poligon di peta, angkat
  penanda dari koordinatnya.
- Pada daftar wilayah, angkat satu wilayah per sebutan dan kembalikan
  sorotan lama secara halus. Tahan kenaikan terakhir atau tampilan rangkuman
  agar nama-namanya terbaca. Beri jeda baca tambahan saat ada angka atau
  perbandingan. Dalam mode gerak dikurangi, tampilkan aksen dan label pada
  waktu yang sama dengan perubahan posisi minimal.

## Tempo informasi untuk semua gaya

Susun ritme per gagasan. Untuk setiap pergantian topik, catat di storyboard
kapan kalimat lama selesai, berapa lama visual lama bertahan, kapan
transisi berlangsung, dan kapan kalimat berikutnya dimulai.

- Pertahankan peta, diorama, atau grafik saat beberapa kalimat masih
  membahas objek yang sama. Perbarui sorotan atau label mengikuti narasi.
  Setelah angka atau kesimpulan muncul, tahan cukup lama untuk dibaca sebelum
  menambah informasi berikutnya.
- Di batas bab, mulai dari jeda narasi sekitar 0,8–1,3 detik. Tahan visual
  sebelumnya dan biarkan musik mengisi ruang. Setelah penonton sempat membaca
  poin lama, pindahkan gambar. Mulai kalimat dan subtitle berikutnya saat
  visual baru sudah terbaca. Gerakan geser atau larut sekitar 0,6–0,8 detik
  bisa dipakai sebagai titik awal.
- Beri ruang baca lebih lama pada peta berlabel, grafik dengan beberapa angka,
  atau nama tempat yang panjang. Saat durasi Shorts ketat, ringkas pengulangan
  di dalam bab atau pangkas fakta sekunder sambil mempertahankan jawaban.
- Bila menyunting WAV Gemini, ukur jeda yang sudah ada terlebih dahulu.
  Gunakan hanya bagian suara yang tenang. Geser peta waktu adegan, subtitle,
  SFX, dan batas Shorts bersama-sama. Cianjur memakai `jedaNarasi` di
  `episode-meta.json`. `sha256` adalah sidik WAV sumber, `frame` adalah posisi
  pada WAV sebelum penyuntingan, dan `jeda` adalah jumlah frame yang ditambah
  atau dikurangi pada 30 fps. Tahap `audio` menerapkan edit setelah memilih
  rekaman Gemini yang sama.

## Isometric People Scene

Gunakan [Isometric People Scene](../isometric-people-scene/SKILL.md)
ketika gaya ini dipilih. Komposisi Canvas berada di `shorts-people/`; narasi,
storyboard, dan cue tetap mengikuti riset serta suara episode. Tambahkan
`--gaya isometric-people-scene` pada tahap `audio`, `opening`, `cek`, dan
`render` untuk memakai komposisi dan campuran suaranya. Paket hasil berada di
subfolder `isometric-people-scene/` dalam folder hasil episode.

## Menggunakan rekaman episode sebelumnya

Untuk penyuntingan ulang kalimat utuh yang sudah direkam, contoh
`7_mengenal-kabupaten-cianjur` memakai `montase` di `episode-meta.json`.
Sertakan jalur `episode` relatif dari series, `sha256` WAV sumber, `naskah`
berisi SHA-256 narasi baru dan `klip` berurutan dalam bingkai 30 fps.
`awal` inklusif dan `akhir` eksklusif di WAV sumber, `mulai` adalah posisi
di WAV tujuan. Sisakan ruang untuk kartu. Pilih batas saat suara tenang,
cocokkan setiap kutipan dengan naskah dan pindahkan waktu subtitle sumber.
Gunakan tahap audio dengan dry-run terlebih dulu. Montase memerlukan rekaman
dan naskah sumber yang cocok serta suara yang sama. Jangan gabungkan dengan
`bagian` atau `jedaNarasi`. Untuk kalimat baru gunakan alur Gemini TTS biasa.

## Bangun dan render

1. Jalankan tahap `audio --dry-run`, lalu `audio`. Tahap `audio` dan `cek`
   menjalankan `periksa-alur.mjs` dan menampilkan peringatan alur secara
   otomatis; tindak lanjuti peringatan yang masuk akal sebelum mengunci audio.
   Alat GeografIna mengirim
   teks dan ekspresi lewat Gemini TTS proyek dan menyimpan `shorts/assets/narasi.wav`.
   Ukur durasi WAV. Jika membuat subtitle, transkripsikan WAV aktual dengan
   VoiceStudio untuk memperoleh waktu tampil. Koreksi pelafalan, toponim,
   angka, dan keterbacaan subtitle berdasarkan narasi serta README.
2. Cocokkan storyboard, label, angka, dan subtitle dengan peta alur serta
   sumber di README. Pertahankan arti, periode, satuan, dan cakupan indikator saat
   mengubahnya menjadi gambar. Jalankan tahap `opening`. Rangkai `shorts/index.html` di HyperFrames
   dengan durasi dan timing berdasarkan WAV. Baca acuan visual sesuai
   gaya episode, yaitu panduan Isometric People Scene di atas atau
   [acuan isometrik infografis](references/visual.md),
   dan terapkan [design-motion-principles](../../design-motion-principles/SKILL.md)
   saat membuat storyboard dan animasi setiap adegan. Kaitkan gerak dengan
   informasi yang sedang dibacakan. Terapkan [tempo informasi](#tempo-informasi-untuk-semua-gaya)
   pada perpindahan yang sudah ditandai di storyboard dan periksa komposisi
   pada pengaturan reduced motion.
3. Tulis `sfx.json` berdasarkan waktu aksi di storyboard yang sudah dikunci.
   Pilih rekaman yang sesuai dengan aksi visual. Pakai aksen yang jelas
   untuk pengangkatan wilayah, kemunculan judul, dan perpindahan bab.
   Sinkronkan puncak bunyinya pada saat gerak mencapai fokus. Tempatkan cue
   pada waktu absolut, termasuk offset awal opening. Setel gain aksen dan
   ambience per cue. Periksa MP4 setelah ducking agar aksen terdengar pada
   volume ponsel yang wajar dan kata-kata narator tetap jelas. Kunci sampel
   penting setelah memastikan asal rekamannya. Untuk komposisi infografis,
   isi `"pemetaanSfx": "pemetaan-sfx.json"` di metadata episode dan simpan
   pemetaan jenis, `file` relatif terhadap `sfx-library/`, `role`, dan
   `anchor` di `shorts/pemetaan-sfx.json`.
4. Gunakan BGM default dari `props/geografina/musik/rubrik.json`. Setiap
   rubrik punya trek instrumental berlisensi sendiri. Lisensi, kredit,
   dan penggantian trek untuk kebutuhan khusus mengikuti
   [panduan rilis](references/rilis.md).
5. Setelah menambah episode, jalankan tahap `indeks`. Jalankan `cek`, lalu
   `render`. Tahap render memeriksa episode, mencari sampel Openverse CC0/CC BY,
   membuat MP4 HyperFrames, dan mencampur rekaman serta BGM dengan `real-sfx`.
   Putar MP4 pada kecepatan normal di pratinjau ponsel dengan audio. Periksa
   opening, setiap perpindahan bab, dan awal serta akhir setiap Short.
   Pastikan poin lama sempat dibaca, jeda narasi terdengar, visual baru siap
   sebelum poin berikutnya, dan durasi setiap Short maksimal 180 detik.
   Koreksi tempo dan cek ulang bagian yang masih terasa terburu-buru.
   Periksa juga penempatan cue, pelafalan narator, dan level musik.
   Kredit CC BY yang terpakai masuk ke caption.

```sh
B=.agents/skills/geografina/geografina-build/scripts/build.mjs
E=series/1_geografina/season/season-1/1_cianjur-asri
node "$B" --episode "$E" --tahap audio --dry-run
node "$B" --episode "$E" --tahap audio
node "$B" --episode "$E" --tahap opening
node "$B" --episode "$E" --tahap indeks
node "$B" --episode "$E" --tahap cek
node "$B" --episode "$E" --tahap render
```

MP4 akhir, caption unggahan, dan `lisensi.md` berada di
`series/1_geografina/render/<nomor-rubrik>_<rubrik>/<nomor-wilayah>_<wilayah>/<nomor>_<wilayah>_<vertikal|horizontal>.mp4`.
Isi `wilayahRender` (misalnya `Bogor`) dan `nomorRender` (bilangan mulai 1 per wilayah, berurutan lintas format) di `episode-meta.json`. Gunakan nomor berikutnya yang belum terpakai untuk video baru. Pertahankan nomor untuk revisi. Gunakan nama wilayah berbeda bila kota dan kabupaten bernama sama. Gunakan `rubrikRender` atau kategori riset bila tidak diisi. Urutan folder di dalam render mengikuti rubrik lalu wilayah. Gunakan `1_kab-kota`, `2_provinsi`, `3_fakta-unik`, `4_paling-di-indonesia`, dan `5_indonesia-dalam-angka`. Contoh `1_kab-kota/1_Bogor/1_bogor_vertikal.mp4` dan `1_kab-kota/1_Bogor/2_bogor_vertikal.mp4`. Beri caption dan lisensi awalan yang sama. Tanpa subfolder format atau episode dan tanpa ZIP. Biarkan skrip build memberi nomor folder wilayah mulai 1 per rubrik, memakai ulang nomor yang ada dan menambahkan wilayah baru setelah nomor terbesar. Isi `wilayahRender` tanpa angka. Tahap indeks dan publikasi MP4 memperbarui rekap per rubrik di `series/1_geografina/render/README.md` secara otomatis.

Setelah MP4 final dan tahap `indeks` selesai, jalankan `python3 .agents/skills/geografina/geografina-build/scripts/buat-thumbnail.py` dari akar proyek. Skrip membaca `render/README.md`, mengambil bingkai MP4, menulis `*_thumbnail.jpg` di samping MP4, dan memperbarui `series/1_geografina/render/THUMBNAIL.md`.
Format rilis adalah 1080 × 1920,
30 fps. Rujuk [alat produksi bersama](../../shorts-production/SKILL.md) dan
[real-sfx](../../real-sfx/SKILL.md) untuk troubleshooting. Produksi
GeografIna memakai skrip dan gerbang episodenya sendiri.

## Paling di Indonesia

Sebelum render final, putar pratinjau ringkasan 9:16 dan 16:9. Wajib ada ilustrasi utama yang menjelaskan data, penanda bergerak dan sorotan sesuai narasi. Perbaiki bila hanya ada kartu atau batang polos.

Gunakan rubrik `paling-di-indonesia` dan folder `4_paling-di-indonesia` (riset lama di `top-spot/` tetap terbaca dan dirilis ke `4_paling-di-indonesia`). **Folderisasi per judul (bukan disatukan di `1_Indonesia/`):** `series/1_geografina/render/4_paling-di-indonesia/<nomor>_<slug-judul>/` dengan `1_<slug-judul>_vertikal.mp4` dan `2_<slug-judul>_horizontal.mp4` beserta caption & lisensi masing-masing. Gunakan alur visual Remotion H4 ilustratif (bukan Bar Chart Race): pembuka peta nusantara (*Alt B*), adegan fokus per objek menyesuaikan metrik (tumpuk siluet 1:1 *Alt A*, piktogram/grid titik, atau profil melintang), lalu [ringkasan ilustratif bergerak ala Palung](../references/ringkasan-paling.md) sebelum ending sumber data + follow. Produksi standar menghasilkan **vertikal 9:16 (`1080×1920`) dan horizontal 16:9 (`1920×1080`)** dengan komposisi terpisah (`<Nama>.tsx` dan `<Nama>Wide.tsx`), memakai ulang satu rekaman audio TTS perempuan **`Kore`**, BGM default **Floating Cities** (Kevin MacLeod, CC BY 4.0; `props/geografina/musik/floating-cities.mp3`), dan SFX rekaman nyata (`paper`, `whoosh`, `pop`/`click`, `chime`, `riser`, `impact` halus) via `real-sfx`.

## Indonesia dalam Angka

Gunakan rubrik `indonesia-dalam-angka`, folder `5_indonesia-dalam-angka` dan `wilayahRender` Indonesia untuk perbandingan nasional. Ikuti [standar terkunci Indonesia dalam Angka](../references/indonesia-dalam-angka.md). Gunakan Line Chart Race H4, maksimal 15 garis, logo dan label bergerak, BGM Inspired mulai detik ke-37, lalu sumber dan follow. Periksa pemekaran dan tahun dasar persentase sebelum produksi.

### Status Fakta Unik

Rubrik Fakta Unik dicadangkan sampai konsepnya disepakati. Gunakan Kab/Kota untuk video pendek bertema fakta daerah. Riset lama di `fakta-unik` tetap dapat dibaca dan dirilis melalui `kab-kota`. Pertahankan profil provinsi di rubrik Provinsi.
