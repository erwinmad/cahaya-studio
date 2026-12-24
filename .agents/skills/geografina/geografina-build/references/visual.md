# Arah visual GeografIna

Acuannya [Isometric Infographic dari Lemo-Opuscar](https://lemomo-ai.github.io/lemo-opuscar/styles/iso-infographic/).
Ambil prinsip diorama isometrik, bidang warna datar, dan label yang menjelaskan
hubungan antarelemen. Gunakan identitas GeografIna, artwork episode, dan
komposisi 9:16 sendiri.

Salinan lokal ada di [panduan gaya Lemo-Opuscar](../../../../../props/geografina/referensi/lemo-opuscar/styles/iso-infographic/STYLE.md).
Gunakan bagian proyeksi, kamera, dan gerak untuk menyesuaikan storyboard.
Proyeksi tetap isometrik saat kamera pan atau zoom. Untuk menunjukkan bagian
dalam, gambar garis potong sebelum memisahkan satu lapisan. Untuk menunjukkan
skala, tampilkan ikon berulang dengan legenda yang mengatakan berapa nilai
setiap ikon. Simpan artwork, musik, serta tipografi rilis GeografIna sendiri.

## Opening dan identitas

Mulai dengan pertanyaan visual atau kalimat pembuka. Masukkan opening setelah
beat pertama jika itu membuat pertanyaan lebih jelas. Pada video yang langsung
menyebut objek, mulai dengan opening. Jadikan judul topik elemen terbesar.
Satukan monogram G, nama rubrik seperti GeografIna Kab/Kota, dan judul dalam
satu blok tipografi. Gunakan **Plus Jakarta
Sans** dari `props/geografina/brand/fonts/` untuk judul, label, dan subtitle.
Lambang bersumber dari `props/geografina/brand/logo-isometrik.svg`.
Gunakan pola `lt-kicker-name` dan `lt-mask-reveal` dari katalog HyperFrames
sebagai acuan reveal. Di opening GeografIna, logo dan rubrik masuk pada pita
berujung miring, judul terbuka lewat mask, lalu garis atlas memanjang di bawahnya.

Komposisi bawaan menampilkan judul dari detik lokal `0.12`, diorama dari
`0.32`, dan titik lokasi pertama dari `0.72`. Garis lalu teks mengikuti titik.
Isikan `kodePeta` dengan kode Kemendagri dari riset, misalnya
`["32.03"]` untuk Cianjur. Opening kabupaten/kota menampilkan provinsi induk
sebagai konteks dan mengangkat wilayah pilihan sebagai bidang sorotan. Untuk
Cianjur, Jawa Barat menjadi peta dasar dan poligon Kabupaten Cianjur menjadi
bidang emas. Sisi isometrik mengikuti siluet batas GeoJSON. Lambang daerah dari aset lokal tampil pada plakat di samping
judul, dengan warna lambang aslinya. Profil wilayah perlu kode yang benar. Jika Fakta
Unik atau Paling di Indonesia mencakup Indonesia, peta nasional tersedia sebagai default.
Tahap opening memproyeksikan poligon lokal dan menggambar kedalaman tanpa
mengubah perbandingan dasar wilayah. Tahan opening sekitar 3 detik dan tambah waktu baca untuk
judul panjang. Gunakan judul display pendek jika judul editorial tidak muat
dengan baik dan simpan di `episode-meta.json` sebagai `judulOpening`.
Pemisah ` - ` memecah judul menjadi nama utama dan subjudul dalam blok yang
sama, misalnya `Cianjur - Ibu Kota Priangan yang Terlupakan`. Pasang
subkomposisi berikut pada `shorts/index.html`. Sesuaikan
`data-start`, waktu tampil, dan track dengan episode.

```html
<div id="opening-geografina" class="clip" data-composition-id="opening-geografina"
     data-composition-src="compositions/opening.html" data-start="1.4"
     data-duration="3.2" data-width="1080" data-height="1920"
     data-track-kind="graphics" data-track-index="2"></div>
```

Setel komposisi root `main` dengan `data-width="1080"`, `data-height="1920"`,
`data-fps="30"`, dan durasi berdasarkan audio. Muat GSAP lokal dan daftarkan
timeline yang paused di `window.__timelines.main`. Pasang narasi dengan
`<audio id="narasi" class="clip" src="assets/narasi.wav">` serta atribut waktu
dan lane audio. Jika ada subtitle, sisakan area baca di bawah judul dan
penanda agar dua informasi yang sedang dipakai bersamaan tetap terlihat.

## Adegan data

- Gunakan pandangan isometrik tetap dengan bidang sekitar 30°/30°. Bedakan
  sisi atas dan ketebalan wilayah dengan nilai terang yang jelas. Untuk peta
  administrasi, gunakan siluet wilayah sebagai bentuk utama isometrik.
  Pakai latar hijau pucat, daratan hijau, dan aksen emas untuk wilayah sorotan.
  Pakai garis penunjuk tipis, titik berbingkai, dan teks dengan tepian krem.
  Judul, angka, dan teks baca tetap menghadap penonton.
- Buat detail sesuai objek riset. Pada contoh Cianjur, blok permukiman
  dikelompokkan dalam Kecamatan Cianjur, Cidaun diberi penunjuk pesisir, dan
  pohon adalah tekstur ilustratif. Gunakan warna, ikon, dan keterangan yang
  membedakan ilustrasi dari batas administratif yang bersumber dari GeoJSON.
- Pilih ilustrasi kartun isometrik flat berdasarkan temuan README. Gunakan
  `latarOpening: "sawah-gunung"` untuk aset transparan
  `props/geografina/ilustrasi/sawah-gunung-flat.png` ketika sawah dan dataran
  tinggi menjadi bagian dari topik. Letakkan ilustrasi di ruang samping judul.
  Biarkan judul dibaca dulu dan peta administrasi tetap jelas sebagai informasi
  utama di bagian bawah. Preview Cianjur memakai motif ini berdasarkan sumber pemerintah daerah. [Morfologi
  Kabupaten Cianjur](https://bapperida.cianjurkab.go.id/assets/dokumen/1760577064_1e28f3cbbad697b8f169.pdf#page=41)
- Ungkap informasi dengan gerak yang menjawab narasi. Contohnya, naikkan
  lapisan wilayah saat nama muncul, tarik leader line saat titik lokasi
  disebut, atau tumbuhkan bar saat membuat perbandingan. Sisakan hold setelah
  tiap reveal. Gunakan jauh-dekat atau perubahan ketinggian hanya saat membantu
  menunjukkan struktur atau skala.
- Gunakan geometri dan koordinat dari riset untuk peta. Pertahankan hubungan
  spasial dan tunjukkan arah bila relevan. Bedakan miniatur dekoratif pada
  opening dari peta yang menjelaskan fakta. Misalnya, untuk perbandingan
  penduduk, tampilkan label tahun, satuan, dan baseline yang konsisten.
- Tempatkan SFX sesuai gerak yang bisa dilihat. Pilih sedikit bunyi dengan
  warna yang konsisten, seperti sapuan lembut pada perpindahan dan bunyi
  pendek pada data. Dengarkan di bawah dialog pada level ponsel.

## Design Motion Principles

Utamakan ketenangan dan keterbacaan ala Jakub Krehel. Gunakan sentuhan
eksploratif ala Jhey Tompkins pada reveal yang membantu menjelaskan bentuk
atau hubungan antarwilayah. Di storyboard, sebutkan fokus yang hendak dituju
mata, kata narasi yang memicu perubahan, dan kapan komposisi kembali diam.

Biarkan identitas, legenda, satuan, dan acuan skala stabil setelah kemunculannya.
Gunakan easing melambat saat elemen menetap dan gerak kecil saat judul masuk.
Berikan waktu baca setelah transisi selesai. Simpan pergeseran kamera untuk
perubahan konteks yang berarti. Selaraskan SFX dengan awal aksi yang tampak.

Pada preview HTML dengan `prefers-reduced-motion: reduce`, tampilkan posisi
akhir dan semua label opening langsung. Untuk adegan data yang perlu
mengungkap informasi seiring narasi, gunakan pergantian statis pada waktu
yang sama. Tinjau hasil normal dan reduced motion untuk memastikan fokus,
keutuhan informasi, keterbacaan pada layar ponsel, dan transisi antarbeat.
