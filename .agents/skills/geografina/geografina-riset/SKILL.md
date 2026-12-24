---
name: geografina-riset
description: Riset editorial berbahasa Indonesia untuk GeografIna Kab/Kota, Provinsi, Fakta Unik, Paling di Indonesia, dan Indonesia dalam Angka. Pakai untuk meneliti profil wilayah, menjawab pertanyaan geografi, atau menyusun peringkat dari sumber kredibel, lalu membuat README berpeta dan narasi ekspresif untuk Gemini TTS.
---

# GeografIna Riset

Untuk kota baru, tentukan cakupan dengan [GeografIna Editorial](../geografina-editorial/SKILL.md). Setelah langkah 2, terapkan panduan tersebut pada langkah 3–4 untuk setiap naskah. Paket standar mencakup dokumenter, mini dokumenter dan cerita mandiri. Tujuh bab, kartu dan susunan bab di layar hanya berlaku bagi dokumenter lengkap. Untuk video pendek pilih bukti yang menjawab satu pertanyaan. Terapkan panduan format khusus ini juga saat membaca referensi.

Terima kategori, judul editorial, dan objek atau pertanyaan riset. Tentukan
kategori jika topiknya sudah jelas. Pastikan nama resmi dan cakupan geografis
sebelum membandingkan data. `Cianjur Asri` adalah judul, sedangkan Kabupaten
Cianjur adalah objeknya. Klarifikasi jika nama bisa merujuk ke wilayah yang
berbeda dan konteks pengguna belum cukup.

Contoh permintaan `Paling di Indonesia — Kabupaten Terluas di Indonesia` atau `Paling di Indonesia — 10 Gunung Tertinggi di Indonesia`. Tetapkan dulu definisi objek, ukuran, satuan, dan kandidat dekat batas daftar.

1. Baca [panduan riset](references/riset.md) untuk kategori dan sumber yang
   relevan. Cari dokumen serta dataset resmi yang paling baru **untuk periode
   yang diteliti**. Baca tabel atau dokumen aslinya sebelum mengambil angka.
2. Verifikasi klaim. Catat penerbit, judul dokumen, periode data, definisi,
   satuan, cakupan, dan tautan langsung. Untuk PDF, sebutkan nomor tabel atau
   halaman jika tersedia. Jelaskan sumber perbedaan ketika angka dari beberapa
   instansi memakai definisi, waktu pencatatan, atau batas wilayah berbeda.
3. Rumuskan atau pertajam judul editorial dengan skill global `copywriting`,
   `content-strategy`, dan `marketing-psychology`, lalu kunci hook dari janji
   judul dan bukti yang ditemukan. Pilih satu pertanyaan utama dan satu benang
   merah (objek, rute, perbandingan, atau gagasan konkret dari judul) yang akan
   muncul di pembuka, tiap babak, dan penutup. Susun bab agar jawabannya
   berkembang lewat lokasi, peristiwa, atau perbandingan yang saling berkaitan.
4. Tulis README mengikuti [kerangka rubrik](references/riset.md#kerangka-keluaran-per-rubrik).
   Sebelum menulis prosa, susun peta babak (pertanyaan babak, jawaban singkat,
   jembatan ke babak berikut) di tabel `Alur narasi` sesuai
   [panduan alur dan konsistensi](references/alur-dan-konsistensi.md). Catat
   nilai sumber dan versi pembacaan di tabel `Alur narasi`, lalu tulis narasi
   dari peta babak, tabel, dan uraian README. Periksa ulang keduanya sebelum
   diserahkan.

## Judul editorial dan hook

Jika pengguna belum menetapkan judul, atau meminta judul yang lebih menarik,
pakai skill global `copywriting` (mencari sudut dan janji yang kuat tetapi bisa
dibuktikan), `content-strategy` (memilih angle yang layak diangkat),
`marketing-psychology` (rasa penasaran yang jujur), dan `copy-editing`
(memadatkan). Skill ada di `~/.agents/skills/` dan dapat dipanggil lewat
namanya. GeografIna adalah konten edukasi, jadi jangan memakai kerangka halaman
penjualan atau CTA produk dari skill tersebut.

1. Selesaikan riset inti dulu, lalu catat satu temuan paling kuat atau satu
   ketegangan nyata yang dijawab di dalam episode.
2. Tulis 3–5 kandidat judul dengan sudut berbeda: pertanyaan, angka konkret,
   kontras, detail tempat, atau rasa penasaran. Sertakan nama wilayah resmi
   atau sebutan yang tidak ambigu.
3. Uji tiap kandidat: apakah janjinya dijawab di narasi? Apakah panjangnya
   nyaman untuk judul video dan blok opening? Apakah berbeda dari judul episode
   lain di rubrik yang sama? Buang yang tidak lolos.
4. Pilih satu judul, lalu turunkan hook yang sesuai dan tulis `Pertanyaan
   utama` serta `Benang merah` di README. Judul dan hook tidak boleh
   menjanjikan hal di luar isi.

Pilih judul yang **menarik karena tepat**, bukan karena berlebihan: "Dari Kali
ke Rel" membawa objek konkret yang benar-benar dibahas, sedangkan "Rahasia
Kota yang Terungkap" tidak. Lihat [panduan judul dan contoh hook](references/riset.md#judul-editorial).

## Hook yang sesuai judul

Tulis satu atau dua kalimat yang memuat subjek judul dan hal spesifik yang
dijanjikan. Jadikan kalimat itu pembuka bagian `Pembuka dan ringkasan` di README
dan ucapan pertama narator. Jawab atau mulai jawab di bab pertama. Perbedaan
penulisan untuk pelafalan dan jeda TTS boleh digunakan selama maknanya sama.

- **Kab/Kota dan Provinsi.** Mulai dengan fakta tempat, peristiwa, atau pola
  yang membuat judul itu relevan bagi wilayah tersebut.
- **Fakta Unik.** Sebutkan fenomena dan cakupannya, lalu ajukan pertanyaan
  yang bisa dijawab dengan data atau dokumen dalam riset. Pertanyaan
  “mengapa” memerlukan bukti yang mendukung penjelasan sebab-akibat.
- **Paling di Indonesia.** Sebutkan objek, cakupan, dan ukuran peringkat sejak pembuka dengan hook spesifik (*buried lead* dilarang). Jika judul menjanjikan sejumlah entri, bawakan seluruh entri tersebut dalam narasi dengan jembatan relasi antar-objek.

Uji hook dengan membaca judul, hook, dan bab pertama berurutan. Pastikan
pendengar dapat mengenali topiknya dari kalimat pertama dan memperoleh
jawaban yang sepadan dengan janji judul. Lihat [contoh hook](references/riset.md#contoh-hook).

## Benang merah dan kesinambungan

Naskah tidak boleh terasa loncat atau seperti daftar fakta per babak. Ikuti
[panduan alur dan konsistensi](references/alur-dan-konsistensi.md) sebelum
menulis `narasi.txt`.

- **Satu episode, satu pertanyaan utama, satu benang merah.** Benang merah
  adalah objek, rute, perbandingan, atau gagasan konkret yang muncul di hook,
  disentuh kembali di tiap babak, dan kembali di penutup. Fakta yang tidak
  membantu menjawab pertanyaan utama disimpan di README, bukan di narasi.
- **Rancang peta babak dulu.** Isi tabel sementara dengan kolom pertanyaan
  babak, jawaban singkat, dan jembatan ke babak berikut. Babak tanpa pertanyaan
  sendiri atau tanpa jembatan adalah tanda naskah akan terasa loncat.
- **Setiap babak punya empat gerakan:** sambungan dari kata kunci babak
  sebelumnya, pertanyaan/klaim, bukti yang diterjemahkan maknanya, lalu
  simpulan dan jembatan ke babak berikutnya.
- **Perpindahan wajib punya titik tolak.** Saat berganti tempat, waktu, skala,
  atau topik, sebut apa yang disambung. Hindari pembuka kosong seperti
  "Sekarang kita bahas...", "Lalu...", atau "Selain itu..." tanpa objek yang
  menjelaskan kaitannya.
- **Satu blok satu gagasan utama.** Jangan menempelkan dua topik dalam satu
  blok; pecah dan beri sambungan eksplisit.
- **Konsisten dalam nama, angka, sapaan, dan suara.** Nama resmi sekali di awal
  lalu satu bentuk pendek yang sama; nilai, periode, satuan, dan pembulatan
  yang sama saat diulang; pilih sapaan "kita" atau "kamu" secara konsisten di
  dalam babak; label ekspresi mengikuti fungsi babak.
- **Penutup menjawab pembuka.** Kembalikan kata kunci benang merah dan jawab
  pertanyaan utama tanpa fakta baru.

## Keluaran per topik

Gunakan judul huruf kecil dengan tanda hubung pada jalur
`series/1_geografina/riset/<kategori>/<slug-judul>/scripts/`. Jalur Cianjur Asri
adalah `series/1_geografina/riset/kab-kota/cianjur-asri/scripts/`. Kategori yang tersedia
adalah `kab-kota`, `provinsi`, `fakta-unik`, `paling-di-indonesia` (riset lama `top-spot` tetap terbaca), dan `indonesia-dalam-angka`.

- **`README.md`** memuat hook, kesimpulan awal, pembahasan, dan peta bila
  relevan. Letakkan sumber serta batas bukti di dekat setiap klaim. Cantumkan
  pertanyaan utama dan benang merah di `Pembuka dan ringkasan`. Akhiri dengan
  tabel `Alur narasi` yang menghubungkan bab video, fakta di README, versi yang
  dibacakan, rujukannya, serta kolom **pertanyaan babak** dan **jembatan ke
  babak berikut**.
- **`narasi.txt`** memuat teks siap dibacakan. Tulis dari peta babak di
  [panduan alur dan konsistensi](references/alur-dan-konsistensi.md), bukan
  langsung dari daftar fakta. Mulai dengan hook yang terjawab, beri orientasi,
  dan susun fakta dalam urutan yang bisa diikuti pendengar. Setiap blok terhubung
  dengan blok sebelumnya dan menyiapkan blok berikutnya. Sesuaikan panjang
  dengan isi riset dan alurnya. Ikuti target durasi jika diberikan dan laporkan
  estimasi durasi berdasarkan teks yang dibacakan.

## Profil lengkap Kab/Kota dan Provinsi

Susun dokumenter penjelas yang mudah diikuti penonton baru. Gunakan urutan
bagian README dalam [panduan](references/riset.md#profil-kabkota-dan-provinsi).
Sebelum menulis teks ucap, buat kerangka babak berikut di tabel Alur narasi.

| Urutan | Babak | Hal yang dipahami penonton |
| --- | --- | --- |
| Pembuka | Pengenalan | Nama resmi, posisi di peta induk, ciri wilayah dan gambaran urutan bahasan |
| 01 | Sejarah | Asal-usul dan peristiwa yang membentuk wilayah, secara kronologis |
| 02 | Geografi dan administrasi | Batas, pembagian, pusat pemerintahan dan perubahan bentang alam sepanjang satu arah |
| 03 | Demografi | Jumlah, komposisi dan persebaran penduduk, dilanjutkan satu perbandingan wilayah |
| 04 | Ekonomi | Peran sektor utama, contoh komoditas dan indikator kesejahteraan |
| 05 | Pariwisata | Apa yang bisa dilihat sepanjang satu rute dan ciri tiap tempat |
| 06 | Budaya dan tokoh | Tradisi, pelaku dan bagaimana warisan itu diteruskan |
| 07 | Kuliner | Bahan, cara mengolah dan kaitan makanan dengan daerah |
| Penutup | Rangkuman | Jawaban pertanyaan awal lewat dua atau tiga temuan yang saling terkait |

Satu babak dapat terdiri dari beberapa adegan. Beri setiap babak satu
pertanyaan, contoh nyata, simpulan, dan kalimat jembatan ke babak berikutnya
sesuai [panduan alur dan konsistensi](references/alur-dan-konsistensi.md).
Selesaikan perbandingan sebelum berganti topik. Sisipkan penghubung yang
menyebut apa yang disambung dan mengapa penonton diajak beralih; jangan memakai
pembuka kosong seperti "Sekarang kita bahas..." atau "Lalu...". Sebut lokasi
acuan bila kembali ke titik awal atau berganti skala.
Untuk judul "Mengenal …", langsung kenalkan daerah dan tunjukkan susunan
babak di layar. Dalam pembuka singkat, hindari membaca semua judul.

Simpan rincian seperti daftar kecamatan, angka bulanan dan riwayat yang
tidak membantu jawaban di README. Jika bukti kurang, catat kekosongannya
di sana dan jangan membuat narasi atau kartu kosong. Pertahankan urutan
babak yang memiliki bukti. Fakta Unik dan Paling di Indonesia tetap mengikuti kerangka
masing-masing. Profil tematik mengikuti fokus yang diminta pengguna.

## Peta dan logo lokal

Gunakan [data lokal](../../../../props/geografina/wilayah/manifest.json) di
`props/geografina/wilayah/`. Kode wilayah dari rujukan Kemendagri disimpan
sebagai teks, misalnya `32.03`. Batas visual berasal dari
`cahyadsn/wilayah_boundaries` versi yang tercatat di manifest. Sebutkan sifat
geometri yang disederhanakan dan periksa sumber BIG atau dokumen batas resmi
untuk klaim tentang status batas. Paket lokal mencakup provinsi, kabupaten/kota,
kecamatan, desa/kelurahan, data SQL wilayah, serta PNG asli dan thumbnail dari
`wilayah_logo`. Jika fitur berisi `catatan_batas` tentang kotak indikatif,
periksa geometri resmi atau jelaskan keterbatasannya di keterangan peta. Pakai
logo asli jika tersedia. Cantumkan sumber peta dan logo di README.

Jalankan dari akar proyek. Pembuat PNG memakai Python 3 dan Pillow.

```bash
python3 .agents/skills/geografina/geografina-riset/scripts/wilayah.py cari Cianjur
python3 .agents/skills/geografina/geografina-riset/scripts/peta.py --kode 32.03 \
  --out series/1_geografina/riset/kab-kota/cianjur-asri/assets/peta-wilayah.png
```

Sematkan gambar melalui jalur relatif `../assets/peta-wilayah.png`. Untuk
profil, tampilkan konteks provinsi atau nasional dan pembagian administratif
yang relevan. Untuk Fakta Unik atau Paling di Indonesia, gunakan peta jika persebaran
membantu menjelaskan cerita. Opsi `--nasional` menyediakan peta Indonesia.
`--kode` dapat diulang untuk menyorot beberapa wilayah. `--titik` menerima
berkas JSON berisi daftar objek `nama`, `bujur`, dan `lintang` dari sumber yang
terverifikasi. Urutan penanda sesuai urutan daftar titik. Sertakan daftar
bernomor dan sumber koordinatnya di README.

Jika aset hilang, periksa dengan `wilayah.py cek`. Jalankan `wilayah.py unduh`
saat menyiapkan salinan pertama atau `wilayah.py unduh --perbarui` ketika ada
permintaan pemutakhiran atau pemulihan. Riset biasa memakai aset lokal.

## Narasi untuk Gemini TTS

Gunakan satu bagian pembacaan per baris. Beri ekspresi singkat yang sesuai
dengan fungsi bagian. Gunakan titik, koma, dan tanda tanya secara alami, serta
eja angka, singkatan, atau satuan yang berpotensi salah dibaca. Penanda
`<short pause>` boleh dipakai setelah angka atau kesimpulan yang perlu
dicerna, sebelum kalimat masuk ke topik berikutnya. Tutup tiap bab dengan
kalimat yang sudah utuh, lalu mulai bab berikutnya pada baris berikutnya.
Tandai batas bab itu di tabel `Alur narasi` agar produksi tahu di mana
menahan visual dan memberi jeda.

```text
NARATOR (penasaran, nada percakapan): "Dari kaki Gunung Gede, bisakah kamu sampai ke pantai tanpa keluar dari Kabupaten Cianjur?"
NARATOR (hangat, tempo sedang): "Bisa. <short pause> Di utara ada dataran tinggi di kaki Gunung Gede. Ikuti wilayahnya ke selatan, dan kamu akan sampai ke pesisir. Salah satunya Pantai Jayanti, di Cidaun."
```

Rujukan contoh [morfologi Kabupaten Cianjur](https://bapperida.cianjurkab.go.id/assets/dokumen/1760577064_1e28f3cbbad697b8f169.pdf#page=41)
dan [lokasi Pantai Jayanti](https://bapperida.cianjurkab.go.id/assets/dokumen/1760575558_bc28d5bb745c4b937713.pdf#page=132).

Ekspresi dalam kurung diteruskan sebagai metadata pembacaan. Baris kosong
memulai blok sintesis baru dan bisa dipakai untuk memakai ulang rekaman per bab.
Pertahankan ekspresi yang sama dalam bagian dengan pembawaan serupa. Perubahan ekspresi
membuka blok sintesis baru dan diperhitungkan dalam kuota. Untuk uji suara,
gunakan skrip narasi GeografIna dan `--dry-run` terlebih dahulu:

```bash
node .agents/skills/geografina/geografina-riset/scripts/tts-narasi.mjs \
  --file <jalur-narasi.txt> --voice <suara-gemini> --dry-run
```

Saat hanya diminta riset dan narasi, serahkan berkas teks beserta visual yang
relevan. Saat audio diminta, ganti `--dry-run` dengan `--out <jalur-narasi.wav>`.
Skrip GeografIna memakai mesin Gemini TTS dan kuota bersama proyek.

## Pemeriksaan sebelum produksi

- Baca hanya judul tiap babak, kalimat pertama dan kalimat penutupnya.
  Pastikan urutannya masuk akal. Uji lagi seluruh narasi tanpa gambar.
  Jika berpindah tempat atau indikator tanpa alasan, kelompokkan ulang fakta.
  Saat satu objek muncul kembali, pastikan pertanyaannya sudah berbeda.
- Jalankan **uji sambung tanpa gambar**: baca kalimat terakhir blok N
  bergantian dengan kalimat pertama blok N+1. Keduanya harus berbagi kata
  kunci atau rujukan yang jelas; jika tidak, tulis ulang sambungannya.
- Jalankan **uji hapus** dan **uji benang merah** dari
  [panduan alur dan konsistensi](references/alur-dan-konsistensi.md#8-uji-sebelum-mengunci-narasi).
  Pastikan benang merah muncul di pembuka, sebagian besar babak, dan penutup,
  serta penutup menjawab pertanyaan utama tanpa fakta baru.
- Periksa konsistensi daftar istilah dan angka: nama wilayah, periode, satuan,
  pembulatan, dan sapaan harus sama di setiap kemunculan. Jalankan
  `node .agents/skills/geografina/geografina-riset/scripts/periksa-alur.mjs
  --file <narasi.txt> --readme <README.md>` sebagai pemeriksaan mekanis awal;
  tindak lanjuti setiap peringatan dengan membaca ulang maknanya.
- Untuk profil lengkap, tandai kartu babak, fokus gambar, akhir gagasan
  dan jeda antarbab di Alur narasi.
  Petunjuk visual dan nama kartu tetap di README, terpisah dari teks TTS.

- Cocokkan tiap klaim narasi dan rencana visual dengan README. Periksa nama
  wilayah, periode pengamatan, satuan, definisi indikator, dan status angka.
  Pertahankan tanda pembulatan seperti “sekitar” saat narasi menyebut angka ringkas.
- Cantumkan semua nilai yang tampil dalam grafik dan legenda visual di README
  atau tabel sumber yang dirujuk langsung. Bedakan total tahunan dari nilai per
  bulan, gabah dari beras, proyeksi dari hasil sensus, dan perkiraan dari hitungan.
- Cocokkan kalimat pembuka README dan narasi dengan judul. Periksa bahwa bab
  pertama mulai menjawab hook dan perpindahan antarbab punya hubungan yang
  bisa diikuti. Baca naskah dengan tempo wajar untuk menemukan pergantian
  yang masih menumpuk beberapa angka atau topik dalam satu tarikan napas.
- Cocokkan setiap baris tabel `Alur narasi` dengan bagian README, rujukan, dan
  kalimat di `narasi.txt`. Periksa cakupan rubrik, keterbacaan peta, dan gambar
  lokal. Koreksi perbedaan sebelum mengunci narasi untuk TTS.

## Perbandingan dan tren profil wilayah

Awali setiap bab profil dari skala wilayah yang diteliti. Untuk ekonomi, bandingkan PDRB harga berlaku dengan wilayah setingkat, sebut denominator, sektor dominan dan pertumbuhan riil sebelum menyoroti contoh lokal. Jangan memakai komoditas satu kecamatan atau kabupaten untuk mewakili ekonomi provinsi.

Untuk profil lengkap cari seri penduduk hingga sepuluh tahun dan seri PDRB, pertumbuhan riil, kemiskinan, pengangguran serta IPM selama lima sampai sepuluh tahun bila tersedia. Gunakan edisi konsisten, cek perubahan wilayah, tahun dasar, metode, periode survei, proyeksi dan revisi. Catat kekosongan. Jangan menyambung titik yang tidak sebanding atau mengarang nilai antara. Untuk Short tematik telusuri hanya indikator yang menjawab pertanyaannya.

## Daftar sumber per video

Sebelum tabel Alur narasi, beri setiap sumber ID stabil dan catat penerbit, judul, periode, halaman atau nomor tabel, URL langsung, cakupan dan klaim terkait. Tautkan setiap klaim yang diucapkan atau ditampilkan ke ID, termasuk geometri, lokasi, perhitungan dan ilustrasi data. Pisahkan bacaan latar yang tidak dipakai. Untuk dokumenter dan tiap Short, teruskan semua sumber yang digunakan pada video tersebut ke editorial.

## Indonesia dalam Angka

Gunakan rubrik `indonesia-dalam-angka`, folder `5_indonesia-dalam-angka` dan `wilayahRender` Indonesia untuk perbandingan nasional. Ikuti [standar terkunci Indonesia dalam Angka](../references/indonesia-dalam-angka.md). Gunakan Line Chart Race H4, maksimal 15 garis, logo dan label bergerak, BGM Inspired mulai detik ke-37, lalu sumber dan follow. Periksa pemekaran dan tahun dasar persentase sebelum produksi.

### Status Fakta Unik

Rubrik Fakta Unik dicadangkan sampai konsepnya disepakati. Gunakan Kab/Kota untuk video pendek bertema fakta daerah. Riset lama di `fakta-unik` tetap dapat dibaca dan dirilis melalui `kab-kota`. Pertahankan profil provinsi di rubrik Provinsi.
