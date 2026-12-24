---
name: geografina-style
description: Sistem visual bersama GeografIna untuk mengunci tata letak, tipografi, warna, motion, dan variasi mode tiap rubrik.
---

# GeografIna Visual System · Full-Scene v1

Skill ini adalah sumber kebenaran untuk gaya visual semua rubrik GeografIna.
Skill rubrik menentukan isi dan sudut cerita. Skill ini menentukan cara cerita
tersebut terlihat dan bergerak. Jangan membuat aturan visual baru di skill
rubrik tanpa memperbarui dokumen ini.

## Identitas yang dikunci

- `styleId`: `geografina-h4-scene-v1`
- kanvas utama: vertikal 1080 × 1920, 30 fps,
- gaya: H4 Swiss Motion Design, flat 2D, ilustrasi dan peta lokal yang
  memenuhi adegan,
- font: Plus Jakarta Sans,
- warna dasar: paper `#faf7ee`, navy `#102a43`, hijau `#00775e`,
  merah `#db412d`, emas `#ffd053`, dan mint `#dcefe8`,
- logo GeografIna berada di kanan atas dan tidak menggeser hierarki judul,
- subtitle putih di atas blok navy, maksimal dua baris, berada di zona aman
  bawah,
- sumber data lalu ajakan follow selalu menjadi ending.

Episode lama berlabel `iso-infographic`, `versiLama`, atau komposisi slide lama
dipertahankan untuk revisi yang memang meminta reproduksi. Episode baru memakai
full-scene dan tidak mencampur shell lama dengan shell baru dalam satu video.

## Shell full-scene yang sama di semua rubrik

Semua episode baru menggunakan satu adegan penuh, bukan kolom judul di kiri dan
ilustrasi di kanan. Lapisan yang tetap konsisten adalah:

1. **Scene penuh** berupa peta, ilustrasi, atau grafik yang mengisi kanvas.
2. **Judul overlay** muncul di atas scene saat pembukaan. Judul boleh memakai
   blok paper atau navy untuk kontras, tetapi tidak membentuk panel terpisah.
3. **Label tertambat** mengikuti objek, wilayah, atau angka yang sedang
   dibahas.
4. **Subtitle** di bawah tengah untuk narasi yang sedang diucapkan.
5. **Progress line** tipis di bawah selama isi utama.
6. **Logo** tetap di kanan atas dan tidak mengambil alih scene.

Scene menjadi pusat perhatian. Judul, label, subtitle, dan logo adalah lapisan
di atas scene, bukan dua area konten yang bersaing. Ketika mode visual berganti,
komposisi kamera dan objek berubah, sementara aturan overlay tetap sama.

## Kontrak pembukaan

- Frame 0 sudah memperlihatkan scene dan objek utama atau hubungan yang
  dijanjikan.
- Judul overlay masuk pada 0,3–1,5 detik, maksimal dua baris, lalu tetap
  terbaca sampai sekitar detik ke-2. Setelah hook selesai, judul boleh menyusut
  menjadi label kecil atau menghilang agar scene mengambil alih.
- Pembukaan tidak memakai layar hitam, logo saja, peta kosong, atau daftar
  panjang.
- Judul pada frame pertama harus dapat dipakai sebagai thumbnail otomatis di
  YouTube, TikTok, Instagram, dan Facebook.

## Kontrak ritme

Gunakan beat yang sama, walaupun durasi setiap episode berbeda:

- **Hook**: pertanyaan atau kontras terlihat sejak frame pertama.
- **Orientasi**: penonton tahu wilayah, arah, dan skala.
- **Bukti**: satu visual utama bertahan selama satu gagasan narasi.
- **Perpindahan**: objek lama memberi alasan bagi objek baru melalui arah,
  skala, waktu, atau konsekuensi.
- **Jawaban**: sorotan terakhir menjawab hook.
- **Ending**: sumber data, lalu follow.

Jangan mengganti ilustrasi pada setiap kalimat. Pertahankan visual selama
gagasan yang sama masih dibahas dan ubah sorotan atau label seperlunya.

## Motion tokens full-scene

Motion mengikuti `design-motion-principles` dengan Jakub sebagai lensa utama
untuk polish produksi dan Emil sebagai lensa kedua untuk menahan gerak yang
tidak perlu. Jhey digunakan selektif untuk detail karakter atau objek lokal.

- **Enter scene**: scene sudah terbaca pada frame 0. Jika perlu, gunakan
  `opacity` 0→1 dan `filter` blur ringan selama 8–15 frame, bukan kartu kosong.
- **Enter judul**: overlay masuk dari titik fokus scene dengan gerak kecil,
  sekitar 24 px→0 selama 12–18 frame. Judul tidak menggeser scene menjadi
  kolom kedua.
- **Kamera**: pan, push-in, atau pull-out menghubungkan satu objek dengan objek
  berikutnya. Kamera bergerak karena alasan geografis atau narasi, bukan untuk
  memberi efek slideshow.
- **Fokus peta**: zoom atau pan hanya ketika narasi mengubah skala atau lokasi.
  Batasi perubahan skala agar orientasi tetap terbaca.
- **Label**: muncul setelah objek atau wilayah siap, bukan sebelum objeknya.
- **Transisi bab**: utamakan match cut, route draw, reveal berbasis peta, atau
  cut pada arah gerak. Geser horizontal hanya boleh dipakai ketika berarti
  perjalanan antarlokasi. Jangan memakai perpindahan panel kiri-kanan sebagai
  transisi default.
- **Micro-motion**: satu aksi kecil yang menjelaskan fungsi objek, seperti air
  bergelombang, bendera berkibar, kereta bergerak, atau angklung bergetar.
  Amplitudo kecil dan tidak mengalihkan subtitle.
- Animasi hanya mengubah `transform`, `opacity`, atau `filter`. Hindari
  pantulan, bounce besar, spin, parallax, dan zoom berulang.
- Tidak ada animasi dekoratif yang berjalan terus tanpa alasan editorial.

Untuk preview interaktif, sediakan keadaan reduced-motion yang langsung
menampilkan state akhir. Pada render video, makna tetap harus dapat dipahami
meski gerak dihilangkan.

## Mode adegan

Rubrik boleh memilih mode berikut tanpa mengganti shell full-scene:

- **Map-led**: administrasi, arah perjalanan, batas, konektivitas, atau
  perubahan skala. Peta menjadi objek utama dan label muncul berurutan.
- **Illustration-led**: ekonomi, sejarah, budaya, wisata, kuliner, atau
  aktivitas manusia. Ilustrasi menjadi objek utama dan memiliki satu aksi
  penjelas.
- **Data-led**: indikator atau peringkat. Grafik, angka, dan penanda bergerak
  mengikuti urutan narasi dengan satuan yang jelas.

Provinsi memakai map-led untuk identitas, pembagian kabupaten/kota, dan rute.
Provinsi memakai illustration-led untuk ekonomi, budaya, wisata, sejarah,
dan kuliner. Kedua mode harus tetap terasa sebagai satu episode karena scene
penuh, overlay, tipografi, subtitle, warna, dan logika kamera yang sama.

## Aturan khusus per rubrik

- **Kab/Kota**: scene utama peta kabupaten/kota atau satu objek lokal.
- **Provinsi**: scene utama peta provinsi atau hubungan antarkabupaten/kota.
- **Fakta Unik**: satu objek atau lokasi dengan satu gerak pembuktian.
- **Paling di Indonesia**: peta pembuka, adegan fokus per objek, lalu ringkasan
  peringkat ilustratif.
- **Indonesia dalam Angka**: grafik H4 dengan label bergerak dan periode yang
  selalu terlihat.

Perbedaan rubrik berada pada isi scene dan struktur data, bukan pada font,
aturan overlay, warna, pembuka, subtitle, atau ending.

## Cara mengunci style di storyboard

Setiap storyboard episode baru wajib mencantumkan:

```yaml
styleId: geografina-h4-scene-v1
mode: map-led | illustration-led | data-led
openingObject: objek yang terlihat pada frame 0
composition: full-scene
cameraFocus: objek atau wilayah yang menjadi fokus
motion: satu aksi utama per adegan
transition: match-cut | route-reveal | cut | travel-slide
```

Jika ada kebutuhan di luar token ini, tulis alasannya di storyboard dan tandai
sebagai perubahan versi. Jangan membiarkan komposisi memilih gaya hanya dari
nama wilayah atau komponen lama.

## Gerbang review visual

Sebelum render final, periksa satu still pembuka, satu frame perpindahan, dan
satu frame ending pada ukuran ponsel:

- apakah full-scene dan hierarkinya sama dengan episode GeografIna lain,
- apakah frame pertama langsung menjelaskan objek dan judul,
- apakah gerak mengarahkan mata ke bukti yang sedang dinarasikan,
- apakah subtitle dan label tetap berada di zona aman,
- apakah peta masih berorientasi setelah zoom atau pan,
- apakah sumber dan follow memiliki penutup yang konsisten.

Jika hasilnya terlihat seperti seri visual lain, hentikan render dan kembali ke
`styleId` ini sebelum memperbaiki aset atau narasinya.
