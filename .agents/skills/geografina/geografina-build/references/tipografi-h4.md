# Tipografi H4 · vertikal 1080 × 1920

Plus Jakarta Sans Bold. Ukuran dalam piksel pada kanvas asli. Skala seragam dengan lebar / 1080 untuk pratinjau 9:16.

| Fungsi | px | Batas |
| --- | ---: | --- |
| Judul pembuka | 64 | dua baris |
| Judul adegan | 52 | satu baris, hilangkan saat informasi utama masuk |
| Angka utama | 72 | satu nilai beserta satuan |
| Label peta, keterangan visual | 36 | dua baris |
| Tahun dan sumber ringkas | 30 | sertakan sumber lengkap di deskripsi |
| Subtitle narasi | 42 | dua baris, ideal satu |
| Ajakan ending | 48 | satu baris |
| Slogan ending | 34 | satu baris |
| Nama platform | 32 | satu baris |
| Nama akun | 40 | satu baris, pertahankan garis bawah |

Margin kiri 72 px. Sisakan 160 px kanan untuk teks penting. Judul rata kiri, tinta gelap dan satu aksen merah. Monogram asli tanpa teks di kanan atas. Subtitle putih di navy dengan sorotan emas, pusat sekitar 80% tinggi, jarak baris 1,22. Jika panjang, pecah pada batas frasa dan sinkronkan dengan suara. Jangan mengecilkan font demi memuat teks. Cek dengan tampilan kontrol aplikasi.

Ending memakai ruang kosong, garis merah yang bergerak dan kapal. Pertahankan semua akun terbaca bersama minimal 3 detik. Rujuk series/1_geografina/branding/README.md. Hindari subtitle yang menduplikasi ajakan. Caption unggahan mengikuti aturan rilis, ukuran hurufnya diatur aplikasi.

## Acuan dan uji visual

Bandingkan still awal, tengah dan akhir dengan panel 02 di `series/1_geografina/branding/preview-h4/referensi.png`. Pertahankan detail fasad, bentuk karakter, kabin kapal dan hierarki peta pada ukuran ponsel. Terapkan ukuran teks di atas meski judul referensi lebih besar. Pastikan label bebas dari landmark dan objek bergerak. Animasi objek harus tetap terlihat ketika kamera diam.

Prototipe di `series/1_geografina/remotion` memakai SVG berlapis. Jalankan `npm run typecheck` dan `npm run render -- JakartaH4 ../branding/preview-h4/Jakarta-Remotion.mp4` dari sana. Komposisi ini khusus uji gerak tanpa audio, dengan rute skematis dan subtitle sementara. Jangan gunakan sebagai peta navigasi atau berkas rilis.

Untuk menilai desain H4 sebelum penguncian, gunakan render aktual Remotion di proyek GeografIna. Jalankan `sh preview.sh` dari `series/1_geografina/remotion/` untuk merender komposisi BabakH4 dan mengambil frame dari MP4. Hasil uji di `series/1_geografina/branding/preview-h4/babak-v2/`. Gunakan isi naskah episode untuk memilih visual dan periksa tiap panel pada ukuran ponsel. Jangan mengganti still render dengan ilustrasi generatif. Akhiri latar sampai tepi bawah, dengan ruang atas sekitar 8%. Pratinjau 5 detik per babak memakai teks sementara tanpa TTS.

Untuk peta wilayah, proyeksikan poligon GeoJSON lokal dari props/geografina/wilayah/geojson menurut kode resmi, dengan titik dari README yang memakai proyeksi sama. Labeli peta, rute skematis dan ilustrasi secara tepat. Contoh Jakarta memakai peta.mjs untuk enam wilayah administrasi dan dua titik BIG. Periksa keterbacaan pulau kecil. Jaga agar judul dan subtitle tetap terbaca selama animasi. Gunakan variasi fasad, busana, aktivitas, dan komposisi yang sesuai tema. Untuk kuliner, animasikan tindakan mengolah bahan. Sambungkan adegan dengan gerak yang meneruskan fokus penonton.

Tempatkan subtitle, judul dan logo pada lapisan terpisah dari masker perpindahan adegan. Periksa frame tengah transisi agar dua kalimat tidak tersambung secara keliru.
