# Panduan Riset GeografIna

## Sumber resmi menurut kebutuhan

| Yang dicari | Mulai dari |
| --- | --- |
| Penduduk, demografi, tenaga kerja, ekonomi, dan produksi | BPS pusat atau daerah. Cari *Dalam Angka*, tabel statistik, sensus, proyeksi, atau berita resmi statistik sesuai klaim. Untuk data administrasi kependudukan, cari rilis resmi Ditjen Dukcapil atau Disdukcapil daerah dan catat semester serta definisinya. |
| Nama, kode, status, pembentukan, dan perubahan administrasi | Kepmendagri, peraturan pembentukan, atau dokumen JDIH yang berlaku. Cocokkan nama dan kode dengan cakupan tahun statistik bila pernah terjadi pemekaran. Lihat [rujukan Kepmendagri untuk paket peta awal](https://peraturan.bpk.go.id/Details/322912/keputusan-mendagri-no-30022-2430-tahun-2025). |
| Batas, koordinat, pulau, bentang alam, dan puncak | Dataset atau gazeter [Geoportal BIG](https://geoportal.big.go.id/), peraturan batas, atau dataset spesifik instansi teknis. Untuk puncak gunung, periksa nama, koordinat, dan jenis titik ukur. |
| Komoditas, kunjungan, dan data sektoral | Instansi yang menghasilkan datanya, seperti dinas teknis, publikasi BPS, atau portal [Satu Data Indonesia](https://data.go.id/about) dan [data terbuka pemerintah daerah](https://data.jabarprov.go.id/). Periksa produsen data dan dokumen metodologinya pada halaman dataset. |
| Sejarah, budaya, dan tokoh | Arsip, peraturan, museum atau lembaga kebudayaan, situs pemerintah daerah, dan penelitian asli. Untuk hubungan seorang tokoh dengan daerah, sebutkan hubungan yang dibuktikan, misalnya lahir, berkarya, atau menjabat di wilayah itu. |
| Kuliner khas | Dinas pariwisata atau kebudayaan, portal resmi pemerintah daerah, inventaris Warisan Budaya Takbenda, dan penelitian kuliner. Telusuri sumber yang mendokumentasikan hubungan hidangan dengan wilayahnya. |

Pilih sumber berdasarkan instansi yang berwenang dan cara data dikumpulkan.
Tanggal unggah portal dapat berbeda dengan periode pengamatan. Misalnya,
[Kabupaten Cianjur Dalam Angka 2026](https://cianjurkab.bps.go.id/id/publication/2026/02/27/38462077f7cde56ea24f6524/kabupaten-cianjur-dalam-angka-2026.html)
terbit pada 2026 dan memuat data keadaan 2025. Catat tahun pada tabel yang
dipakai serta instansi asal jika tabel itu mengompilasi data dinas. Gunakan
tautan halaman dataset atau publikasi yang tepat di README, disertai nama tabel
atau halaman jika perubahan versi bisa mempersulit pencarian.

Untuk kutipan sekunder yang menarik, telusuri dokumen asalnya. Gunakan studi
primer dari lembaga riset atau universitas ketika pertanyaan membutuhkan
penjelasan sebab-akibat. Jika bukti yang ditemukan hanya menunjukkan
keterkaitan, gunakan bahasa yang mencerminkan batas tersebut. Untuk angka
yang bertentangan, catat kedua periode dan definisinya, pilih angka sesuai
pertanyaan, lalu jelaskan alasannya. Jika klaim belum bisa didukung, tandai
sebagai belum terverifikasi dan keluarkan dari narasi.

## Kerangka keluaran per rubrik

Mulai README dengan judul editorial, rubrik, nama resmi wilayah atau objek,
dan tanggal pemeriksaan sumber. Gunakan judul bagian berikut untuk profil
Kab/Kota dan Provinsi.

```markdown
# [Judul episode]

**GeografIna [Rubrik] · [Nama resmi wilayah]**
Riset diperiksa pada [tanggal].

## Pembuka dan ringkasan
- Pertanyaan utama:
- Benang merah:
- Istilah baku:
## Identitas dan sejarah
## Peta dan administrasi
## Kependudukan dan demografi
## Ekonomi dan komoditas
## Pariwisata
## Budaya dan tokoh
## Kuliner khas
## Alur narasi
```

- **Fakta Unik** memakai `Pembuka dan ringkasan`, `Pertanyaan dan cakupan`,
  `Bukti dan penjelasan`, `Batas kesimpulan`, dan `Alur narasi`.
- **Paling di Indonesia** memakai `Pembuka dan ringkasan`, `Kriteria peringkat`,
  `Daftar peringkat`, `Catatan perbandingan`, dan `Alur narasi`.

Di `Pembuka dan ringkasan`, tulis **pertanyaan utama**, **benang merah**, dan
**istilah baku** (lihat [panduan alur dan konsistensi](alur-dan-konsistensi.md#1-tentukan-benang-merah-lebih-dulu)).
Benang merah adalah objek, rute, perbandingan, atau gagasan konkret dari judul
yang muncul di hook, disentuh kembali di tiap babak, dan kembali di penutup.
Istilah baku berisi satu bentuk penulisan untuk setiap nama wilayah, objek, dan
istilah yang dipakai berulang, sehingga narasi tidak berganti-ganti sebutan.

Dalam setiap bagian, kaitkan temuan dengan pertanyaan utama. Jika data inti
belum terverifikasi, pertahankan bagian itu dan sebutkan data yang belum
tersedia. Saat meninjau ulang satu episode, pertahankan periode dan cakupan
yang dipilih. Jika memperbaruinya, perbarui semua kalimat dan tabel yang
menggunakan data tersebut.

## Judul editorial

Judul ditulis setelah temuan inti riset diketahui, bukan sebelum mencari data.
Gunakan skill global `copywriting`, `content-strategy`, `marketing-psychology`,
dan `copy-editing` (`~/.agents/skills/`) untuk mencari sudut dan memadatkan,
tetapi tetap ikat setiap kata pada isi README dan narasi.

Bentuk judul yang cocok untuk GeografIna:

- **Objek atau rute konkret** — `Kota Bekasi — Dari Kali ke Rel`, `Kota Bogor —
  Kebun Raya di Jantung Kota Hujan`. Kekuatannya ada pada detail yang benar-benar
  dibahas di video.
- **Pertanyaan wilayah** — `Di mana ibu kota Priangan sebelum Bandung?` Cocok
  jika narasi benar-benar menjawabnya.
- **Angka atau peringkat** — `3 Danau Vulkanik Terluas di Indonesia`. Hanya
  pakai angka yang dibuktikan dan dihitung dalam episode.
- **Kontras atau perubahan** — `Desa yang Berubah Jadi Kota`. Sebut kedua sisi
  tanpa menjebak.
- **Julukan atau identitas yang terdokumentasi** — `Ibu Kota Priangan yang
  Terlupakan`. Pastikan julukan itu memang ada di sumber, bukan dibuat sendiri.

Alur singkat:

1. Tulis 3–5 kandidat dengan sudut berbeda; jangan langsung mengunci kandidat
   pertama.
2. Untuk tiap kandidat, tanya: fakta atau pertanyaan apa di README/narasi yang
   menjawab janji judul ini? Jika tidak ada, buang.
3. Buang superlatif tanpa bukti, huruf kapital semua, tanda seru berlebihan, dan
   pola clickbait ("ternyata", "rahasia", "terungkap", "bikin kaget") untuk
   konten profil biasa.
4. Pakai `copy-editing` untuk memadatkan: judul yang baik biasanya cukup satu
   gagasan, mudah diucapkan, dan tidak mengulang pola episode sebelumnya.
5. Kunci satu judul, lalu selaraskan hook, `Pertanyaan utama`, dan `Benang
   merah` di README.

## Contoh hook

**Kab/Kota · Cianjur — Ibu Kota Priangan yang Terlupakan**

```text
NARATOR (penasaran, nada percakapan): "Sebelum Bandung, di mana ibu kota Keresidenan Priangan? <short pause> Di sini, di Cianjur!"
```

Bab pertama menjelaskan perpindahan kantor residen ke Bandung pada 1864.
Jeda antara perintah dan perpindahan bisa menjadi bagian sejarah dengan
menyebut tahun kedua peristiwa. [Bank Indonesia Institute, *Geliat Kota Bandung*, hlm. 19–23](https://www.bi.go.id/id/bi-institute/publikasi/Documents/Buku_Sejarah_KPwBI_BANDUNG.pdf#page=39).

**Provinsi · Kepulauan Riau — Ibu Kota di Pulau Bintan**

```text
NARATOR (penasaran, nada percakapan): "Di pulau mana ibu kota Kepulauan Riau berada? Di Pulau Bintan, tepatnya di Kota Tanjungpinang."
```

Bab pertama menunjukkan hubungan kota, pulau, dan provinsi pada peta. [UU No. 25 Tahun 2002, Pasal 7](https://www.peraturan.go.id/files/uu25-2002.pdf#page=4), [Pemkot Tanjungpinang, Rencana Pembangunan Daerah 2024–2026, Bab II](https://api.tanjungpinangkota.go.id/data-download/1194-230526-rencana-pembangunan-daerah-tahun-2024-2026.pdf#page=29).

## Profil Kab/Kota dan Provinsi

Mulai dari pertanyaan yang khas untuk wilayah. Beri pembaca orientasi melalui
peta, posisi, tetangga, dan bentang alam. Untuk daftar batas, periksa arah
mata angin dan batas laut jika relevan. Jelaskan kemudian bagaimana sejarah
singkat, permukiman, dan kegiatan ekonomi membantu menggambarkan wilayah
sekarang. Masukkan asal nama apabila ada bukti dan tandai cerita turun-temurun
sebagai tradisi jika dinyatakan demikian oleh sumbernya. Gunakan kelompok
berikut untuk mengecek kelengkapan. Untuk profil lengkap, urutkan video
menurut [kerangka babak](../SKILL.md#profil-lengkap-kabkota-dan-provinsi).
Pertahankan urutan tema meskipun sumber berisi beberapa topik dalam satu tabel.

- **Identitas dan sejarah.** Nama resmi, pusat pemerintahan, pembentukan, dan
  satu perubahan historis yang membantu memahami keadaan sekarang.
- **Peta dan administrasi.** Letak, luas, tetangga atau batas laut, dan bentuk
  lahan yang membedakan wilayah. Untuk kabupaten/kota
  sertakan jumlah dan daftar kecamatan. Untuk provinsi sertakan jumlah dan
  daftar kabupaten serta kota. Letakkan pusat pemerintahan di peta jika
  koordinatnya terverifikasi.
- **Kependudukan dan demografi.** Cantumkan jumlah penduduk terbaru yang bisa
  diverifikasi, periode, dan jenis data. Tunjukkan persebaran atau kepadatan,
  serta minimal satu indikator komposisi bila tersedia. Jelaskan dasar
  perhitungan bila kepadatan dihitung.
- **Ekonomi dan komoditas.** Jelaskan kegiatan utama dan contoh komoditas
  dengan ukuran, satuan, serta tahun yang jelas. Bahas lokasi produksinya
  bila didukung data setempat.
- **Pariwisata.** Pilih lokasi bernama yang membantu membaca wilayah. Gunakan
  statistik kunjungan saat menyebut sebuah destinasi paling banyak dikunjungi.
- **Budaya dan tokoh.** Jelaskan contoh tradisi dan peran tokoh yang
  hubungannya dengan daerah terdokumentasi.
- **Kuliner khas.** Sebutkan nama hidangan, bahan utama, dan ciri olahan atau
  penyajiannya. Jelaskan di mana hidangan itu dikenal dan hubungkan dengan
  komoditas, tradisi, atau kehidupan sehari-hari bila didukung sumber.
  Jika hidangan juga dikenal di daerah lain, jelaskan varian atau kaitan
  setempat yang terdokumentasi. Cantumkan asal-usul hanya jika ada bukti
  dan beri rujukan di dekat klaim.

Pakailah tabel untuk rincian administrasi dan angka kunci. Pertahankan narasi
penghubung di antara tabel. Jika menggambarkan hubungan bentang alam dengan
komoditas atau permukiman, tunjukkan letak pola itu dan bukti yang mendukung
penjelasannya.

Pada bagian `Alur narasi`, letakkan baris sesuai urutan pembacaan. Sebutkan
bagian README yang memuat klaim, nilai sumber beserta satuan dan periodenya,
kalimat yang dibacakan, tautan sumber, **pertanyaan babak**, dan **jembatan ke
babak berikut**. Peta babak diisi lebih dulu sebelum prosa ditulis (lihat
[panduan alur dan konsistensi](alur-dan-konsistensi.md#2-susun-peta-babak-sebelum-menulis-prosa)).
Jembatan harus menyebut objek, tempat, atau gagasan yang sudah ada di babak itu
dan akan dipakai babak berikutnya. Gunakan tabel ini saat mencocokkan naskah
dan memilih visual. Untuk grafik, tautkan tabel dataset lengkap yang dirujuk
dalam uraian README.

| Bab narasi | Fakta di README | Kalimat atau angka yang dibacakan | Pertanyaan babak | Jembatan ke babak berikut | Rujukan |
| --- | --- | --- | --- | --- | --- |
| Produksi padi | Ekonomi dan komoditas. Produksi seluruh varietas di Kabupaten Cianjur mencapai **800.735,23 ton gabah kering giling** pada 2025. | “Pada dua ribu dua puluh lima, produksi padi Cianjur dari seluruh varietas mencapai lebih dari delapan ratus ribu ton gabah kering giling.” | Berapa besar panen padi Cianjur? | Panen yang besar perlu tempat menjual dan nilai tambah; berikutnya pasar dan industri olahan. | [BPS Jawa Barat, produksi padi 2025, baris Cianjur, kolom tahunan](https://jabar.bps.go.id/en/statistics-table/2/OTM3IzI%3D/produksi-tanaman-padi-kabupaten-kota-menurut-bulan-di-provinsi-jawa-barat---ton-gkg-.html) |

### Contoh kesinambungan profil Cianjur

Untuk profil lengkap, tambahkan juga kolom **Tujuan dan visual** serta
**Simpulan dan sambungan**. Ulangi nomor babak bila pembahasan membutuhkan
beberapa baris. Kartu muncul satu kali saat nomor berganti. Tandai jeda antarbab. Cek nilai dan tahun terhadap tabel asal.

- **Demografi.** Tunjukkan jumlah penduduk dan luas dua kecamatan. Luas
  yang berbeda membantu menjelaskan kepadatannya. Pertahankan peta saat
  sorotan bergeser, lalu simpulkan apa arti selisih itu bagi pembaca.
- **Ekonomi.** Selesaikan pembahasan panen, pangsa ekonomi dan kesejahteraan
  bersama. Jangan menyamakan produksi semua varietas dengan hasil Pandanwangi,
  atau pangsa sektor gabungan dengan sumbangan padi saja.
- **Pariwisata.** Tunjukkan utara dan selatan dalam satu peta. Ikuti Cibodas,
  Gunung Padang, lalu Pantai Jayanti. Angka kunjungan seluruh kabupaten harus
  diberi label cakupan yang jelas.
- **Kuliner.** Bahas aroma nasi Pandanwangi, lalu tauco sebagai bahan geco.
  Menyisipkan tauco di tengah babak ekonomi memutus perbandingan produksi dan
  nilai tambah. Simpan rincian bulanan di tabel riset.

## Fakta Unik

Tetapkan pertanyaan dan ukuran sebelum mencari penjelasan. Untuk penduduk Jawa,
misalnya, **jumlah penduduk**, **proporsi dari Indonesia**, dan **kepadatan per
kilometer persegi** menjawab pertanyaan yang berbeda. Tentukan apakah cakupan
yang dimaksud pulau secara geografis atau kumpulan provinsi untuk keperluan
statistik. Gunakan tahun dan definisi yang sepadan, lalu jelaskan faktor yang
didukung bukti dengan konteks sejarah dan batas kesimpulannya. Susun narasinya
mengikuti peta babak: fenomena yang dijanjikan judul → pertanyaan → bukti dan
penjelasan → batas kesimpulan → jawaban yang kembali ke benang merah.

## Paling di Indonesia

Tentukan cakupan, definisi objek, ukuran, satuan, periode data, serta perlakuan
untuk nilai seri atau selisih antarsumber. Periksa juga kandidat dekat batas
daftar (#6 atau #11). Untuk kabupaten terluas, kunci satu edisi tabel resmi
(BPS/Kepmendagri) agar seluruh angka berasal dari acuan yang sama. Untuk
gunung tertinggi, jelaskan apakah kriteria berlaku untuk tiap puncak atau satu
puncak utama per massif, serta periksa apakah data mengukur elevasi puncak
dengan acuan yang sama. Beri sumber pada tiap entri atau kelompok yang memakai
dataset sama, dan siapkan koordinat terverifikasi (`--titik`) bila memakai peta
nasional.

Gunakan prinsip **`copywriting` dan `copy-editing`** untuk narasi dan hook:
- **Hook langsung pada pola/kontras** (*buried lead* dilarang): sebut objek,
  cakupan, dan temuan paling kuat di kalimat pertama (mis. skala pembanding yang
  langsung kebayang seperti *"lebih luas dari Provinsi Jawa Barat"*).
- **Three-Question Gate** di tiap klaim penting: bisa dibayangkan? bisa
  dibuktikan benar/salah? lolos *swap test* (tidak generik)?
- **Narasi per objek, anti-template:** setiap entri punya adegan fokus dan
  kalimat jembatan berbasis relasi nyata (selisih angka, loncatan pulau, atau
  skala), bukan sekadar *"Selanjutnya nomor X..."* berulang-ulang.
- **Visual ilustratif menyesuaikan metrik:** pembuka peta nusantara (*Alt B*),
  fokus per objek (tumpuk peta 1:1 *Alt A* untuk luas, piktogram/grid titik
  untuk penduduk/kepadatan, atau profil melintang untuk tinggi/dalam/panjang),
  lalu ringkasan poster (*Alt C*) sebelum ending sumber + follow.
- **Wajib sumber resmi & terdokumentasi:** gunakan instansi resmi (BIG / Gazeter
  Republik Indonesia / Kepmendagri / BPS / BMKG / ESDM / PVMBG / KLHK / PUPR).
  Jangan menyajikan katalog komunitas atau nama sementara (*provisional*) seperti
  `X Chain` sebagai nama resmi Indonesia. Jika sumber resmi tunggal tidak
  tersedia, laporkan kekurangannya dan minta persetujuan pengguna sebelum TTS/render.
- **Format keluaran:** siapkan **vertikal 9:16 dan horizontal 16:9** dengan
  komposisi Remotion H4 terpisah (tata letak menyamping untuk 16:9) memakai satu
  rekaman TTS `Kore`, BGM **Floating Cities**, dan SFX nyata yang sama.
- **Audio default:** suara TTS perempuan **`Kore`**, BGM tenang
  **Floating Cities** (Kevin MacLeod, CC BY 4.0), dan SFX rekaman nyata
  (`paper`, `whoosh`, `pop`/`click`, `chime`, `riser`, `impact` halus).
