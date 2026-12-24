# Musik, caption, dan lisensi GeografIna

## Musik dan efek suara

Trek dipilih dari rubrik di `episode-meta.json` pada kolom `riset`.
Berkas dan kredit disimpan di `props/geografina/musik/`.

| Rubrik | BGM default |
| --- | --- |
| Kab/Kota | [Carefree](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400037) |
| Provinsi | [Perspectives](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1300027) |
| Fakta Unik | [Cipher](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100844) |
| Paling di Indonesia | [Floating Cities](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600018) *(default baru; `top-spot` lama memakai Pamgaea)* |

Semua trek default oleh Kevin MacLeod dengan lisensi [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Jika episode memakai trek khusus, pertahankan karakter musik rubrik. Simpan
berkas di `assets/` dan isi `bgm` pada `episode-meta.json` dengan kolom
`file`, `judul`, `kreator`, `url`, `lisensi`, `urlLisensi`, dan
`diunduh` (`YYYY-MM-DD`). Unduh dari halaman resmi aset dan verifikasi izin
publikasinya. Untuk Pixabay, catat status Content ID. Jika tersedia, simpan PDF bukti
unduh di folder yang sama dan tulis nama berkas di `bgm.bukti`. Gunakan
`aset` sebagai daftar opsional berisi `judul`, `url`, dan `lisensi` untuk
peta, foto, atau materi pihak lain yang tampil dalam video. Cantumkan lisensi
dataset yang dipakai untuk peta atau aset lokal pada rilis yang menggunakannya.

Biarkan narasi sebagai audio di komposisi HyperFrames. Tahap `render` membuat
bed BGM dengan fade, menurunkan musik saat narator berbicara, lalu mencampur
SFX Openverse dengan mode pustaka rekaman dan proteksi suara. Periksa level
akhir dengan telinga dan pemeriksa MP4 proyek.

## Empat caption unggahan

Tulis `caption.json` di episode dengan kunci `facebook`, `instagram`, dan
`tiktok`. Untuk episode baru gunakan satu entri mulai nol tanpa penomoran Part. Tulis caption tiap potongan di `shortsYoutube[].caption` dalam
`episode-meta.json`. Episode lama yang merilis satu MP4 untuk semua platform
memakai kunci `youtube` di `caption.json`. Gunakan Bahasa Indonesia dan
sesuaikan isi dengan README serta narasi yang terdengar dalam setiap video.

| Platform | Bentuk |
| --- | --- |
| Facebook | Pembuka informatif dan konteks lokal, lalu pertanyaan jika relevan. |
| YouTube Shorts | Judul di baris pertama. Buka deskripsi dengan jawaban awal, jelaskan satu atau dua bukti dan artinya bagi wilayah itu. Cantumkan sumber utama beserta tautan langsung. |
| Instagram Reels | Buka dengan detail visual yang khas. Susun dua atau tiga paragraf pendek yang menghubungkan tempat, fakta dan dampak yang terlihat. Tutup dengan pertanyaan lokal jika berguna. |
| TikTok | Awali dengan pertanyaan yang wajar diucapkan penonton. Berikan jawaban konkret dan konteks dalam beberapa kalimat. Jika relevan, undang warga menceritakan pengalaman spesifik. |

## Satu video, satu cerita yang bisa dipahami dari caption

Tulis versi final untuk setiap platform saat menyiapkan rilis. Caption harus bisa dipahami tanpa audio dan tanpa melihat video lain. Gunakan bahasa jurnalistik yang akrab, detail visual yang hidup, dan rasa penasaran yang jujur sesuai [panduan editorial](../../geografina-editorial/SKILL.md).

1. Cocokkan slug, judul dan narasi final. Pilih satu frasa pencarian alami yang menggabungkan tempat dengan topik, misalnya “sejarah kereta di Kota Bekasi”. Gunakan di awal jika enak dibaca. Jangan mengklaim volume pencarian tanpa data.
2. Sebut wilayah secara tepat. Bedakan kota dengan kabupaten bernama sama. Jelaskan apa yang terjadi, di mana, kapan jika relevan, dan mengapa temuan itu menarik. Sertakan tahun data dan satuan untuk angka. Nyatakan penyebab atau dampak hanya bila terbukti dan dibahas dalam video.
3. Untuk mini dokumenter, hubungkan dua ciri daerah dalam satu gambaran. Untuk cerita tematik, jawab satu pertanyaan sampai tuntas. Untuk peringkat, jelaskan ukuran, cakupan dan periode. Hindari menyalin ringkasan seluruh paket kota ke setiap unggahan.
4. Beri atribusi ringkas pada fakta kunci, misalnya nama penerbit dan tahun data. Pisahkan sumber, tagar dan kredit dari isi dengan baris kosong. Pilih tagar lokasi, topik dan brand. Hindari tagar tren yang tidak berkaitan.
5. Bila bermanfaat, pakai satu ajakan yang mudah dijawab. Untuk video tentang perjalanan kereta, misalnya “Kalau berangkat dari Bekasi, biasanya kamu naik dari stasiun mana?” Hindari menumpuk ajakan suka, komentar, bagikan dan ikuti.
6. Untuk dokumenter YouTube horizontal yang diminta, siapkan judul dan deskripsi terpisah di folder episode sebagai `deskripsi-youtube.md`. Buka dengan pertanyaan dan temuan utama, lanjutkan dengan ringkasan alur, sumber per topik serta kredit aktual. Tambahkan daftar bab dengan waktu dari video final saja. Jangan mengarang penanda waktu atau tautan ke video yang belum terbit.

### Pemeriksaan sebelum menyerahkan caption

- Baca baris pertama saja. Apakah lokasi dan alasan menonton jelas? Baca sisanya. Apakah jawabannya konkret? Jika bisa dipindahkan ke video lain tanpa perubahan berarti, tulis ulang dengan detail khusus video.
- Bandingkan pembuka antarvideo dan antarplatform. Sesuaikan sudut dan panjang dengan pembaca. Pertahankan makna fakta dan batas buktinya. Hapus pengulangan, catatan internal dan isian sementara.
- Periksa hasil akhir TXT setelah kredit otomatis ditambahkan. Hitung panjang judul dan isi secara terpisah untuk YouTube. Untuk setiap platform, cocokkan dengan batas yang berlaku, termasuk tagar, tautan dan kredit. Jika terlalu panjang, padatkan prosa dahulu. Jangan menggandakan atau memangkas atribusi wajib.
- Jika tersedia data performa, bandingkan video serupa pada platform dan usia unggahan yang sama. Catat perubahan yang diuji. Selisih views saja tidak membuktikan pengaruh caption.

## Judul dan caption yang menarik

Gunakan skill global `copywriting`, `social`, dan `copy-editing` (terpasang di
`~/.agents/skills/`, dapat dipanggil sebagai `/copywriting`, `/social`,
`/copy-editing`) sebelum menulis judul atau caption. Untuk variasi hook, pakai
`marketing-psychology`; untuk angle iklan, `ad-creative`. Prinsip bersama untuk
semua series ada di [panduan judul, caption, dan deskripsi](../../../shorts-production/references/judul-caption.md).
Jika skill tidak tersedia di mesin lain, aturan di bagian ini tetap berlaku.
Jangan memakai kerangka halaman penjualan atau CTA produk dari skill tersebut
secara mentah — GeografIna adalah konten edukasi geografi, bukan halaman
jualan.

Alur kerjanya:

1. Baca README riset dan narasi yang benar-benar terdengar di video atau
   potongan yang sedang diberi caption. Tandai satu ide inti, satu fakta
   paling mengejutkan, dan satu pertanyaan yang dijawab di dalam video itu.
2. Tulis tiga sampai lima kandidat judul/hook. Untuk tiap kandidat, periksa
   apakah janjinya dijawab di dalam video. Buang kandidat yang menjanjikan hal
   di luar isi.
3. Pilih satu kandidat terbaik, lalu kembangkan caption platform sesuai tabel
   di atas. Gunakan `~/.agents/skills/social/references/short-form-video.md`
   dan `platform-limits.md` untuk panduan hook dan batas panjang.
4. Jalankan `copy-editing` (atau baca `references/checklist.md`-nya) untuk
   memadatkan: buang kalimat pembuka yang bertele-tele, kata sifat kosong,
   dan pola AI seperti "bukan X, melainkan Y" atau daftar "tanpa X, tanpa Y".

Aturan isi:

- **Judul menjanjikan, video menepati.** Pertanyaan atau ketegangan di judul
  harus dijawab di narasi. Jangan memakai "ternyata", "rahasia", atau
  "terungkap" jika isinya hanya profil biasa.
- **Angka dan nama harus sama dengan README.** Jangan membulatkan diam-diam,
  mengganti nama resmi wilayah, atau menyebut tahun yang tidak ada di riset.
- **Konkret lebih menarik daripada superlatif.** "Kecamatan dengan warga
  terbanyak belum tentu yang paling padat" lebih kuat daripada "kota yang
  luar biasa menarik".
- **Rasa penasaran jujur.** Hook boleh membuka pertanyaan, tetapi harus
  dijawab di paragraf atau kalimat berikutnya, bukan dibiarkan menggantung.
- **Satu hook per potongan.** Setiap Short YouTube dan tiap platform mendapat
  sudut yang sesuai dengan isi potongannya sendiri; jangan menyalin hook
  bagian pertama ke semua bagian.
- **Judul YouTube di baris pertama.** Taruh kata kunci utama di awal supaya
  tetap terbaca saat terpotong; hindari HURUF KAPITAL SEMUA dan tumpukan emoji.
- **Tagar seperlunya.** Tiga sampai lima tagar relevan (misalnya
  `#GeografIna #KotaBekasi #GeografiIndonesia`); jangan menjejali caption.
- **Sumber dan kredit tetap.** Tautan sumber utama di caption YouTube/Facebook
  dan kredit CC BY (musik, SFX, aset) yang ditambahkan skrip tidak boleh
  dihapus atau dipindah ke luar caption.

Periksa nama, angka, tahun, dan tautan terhadap riset, lalu baca caption keras
seperti penonton yang baru melihat video itu. Skrip menambahkan kredit
musik dan SFX CC BY aktual ke tiap caption. Di folder hasil episode, periksa
master di `full/`, potongan dan caption di `shorts/`, dan daftar kredit di
`lisensi.md`. Jika ada bukti BGM, salin PDF bersamanya.

## Ending H4

Berlaku untuk semua Short, mini dokumenter dan dokumenter baru. Sesudah jawaban terakhir tampilkan seluruh rujukan yang digunakan dalam video, baru kartu follow. Di layar tampilkan penerbit, judul ringkas yang dapat diidentifikasi, tahun dan nomor tabel, pasal atau halaman bila relevan. Untuk data olahan sebutkan sumber asli dan metode di deskripsi. Cantumkan daftar lengkap bertautan di deskripsi setiap platform bersama kredit musik, visual, peta dan SFX yang wajib. Periksa panjang sesudah kredit otomatis. Jangan cetak URL panjang di layar.

Gunakan komponen Remotion src/kit/Ending.tsx pada series/1_geografina/remotion. Sediakan sources sesuai tipe Source (issuer, title, detail, url), dari episode aktif. SumberGrafik.tsx hanya contoh empat rujukan grafik Jakarta. Gunakan endSeconds(sources) saat menghitung total timeline dan durasi BGM. Atur orientasi sesuai komposisi. Untuk 9:16 maksimal tiga rujukan per halaman, standar 9 detik per halaman, tambah waktu bila padat. Pertahankan font minimal 30 px. Animasi latar ringan, teks stabil. Akhiri dengan 5 detik YouTube @geografina, TikTok @geografina_ dan Instagram @geografina_.

Saat QC cocokkan ID sumber terhadap semua halaman, cek halaman pertama, terakhir, perpindahan dan keterbacaan nama akun. Bila melewati 180 detik untuk Short, ringkas cerita atau kurangi jumlah klaim. Pertahankan sumber untuk setiap klaim yang tersisa.
