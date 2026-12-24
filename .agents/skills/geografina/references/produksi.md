# Kelanjutan produksi H4

## Wajib

- Gunakan satu perintah GeografIna. Astra adalah preferensi pengguna. Kerjakan dalam sesi aktif tanpa meminta pengguna berpindah model. Jangan menganggap ada pengaturan model otomatis.
- Saat mulai atau melanjutkan, dari akar proyek jalankan `node .agents/skills/geografina/scripts/status.mjs`. Tambahkan jalur folder episode jika sudah ada progres.json. Pemeriksaan hanya membaca file. Jika ada selisih, identifikasi perubahan yang disengaja dan periksa dampaknya. Jaga pekerjaan pengguna, jangan memulihkan atau mengganti acuan otomatis.
- Gunakan komponen H4 yang tersedia terlebih dahulu. Untuk perubahan satu episode, pisahkan data dan komposisi episode dari kit bersama. Saat permintaan memang mengubah kit, uji adegan terdampak dan satu contoh lama. Perbarui hanya checksum file terkait setelah review. Dari akar proyek gunakan `shasum -a 256 <file>`. Simpan pasangan jalur relatif akar dan hash di h4/acuan.json. Jangan hash file hasil generate yang berubah rutin.
- Acuan tetap di folder h4 berasal dari render proyek. Gunakan semua.jpg untuk tata letak, ekonomi.png untuk hierarki ekonomi lama, grafik.png untuk grafik terkini dan ending-sumber.png untuk kartu sumber serta follow. Panduan grafik terbaru mengungguli contoh batang. Cocokkan hasil pada ukuran ponsel. Jangan menyalin angka, nama wilayah atau rujukan Jakarta ke wilayah lain.

## Pilihan kreatif

Pilih tema utama, perbandingan, jumlah adegan, detail lokal dan ritme berdasarkan sumber. Utamakan fakta yang mewakili cakupan judul. Pertahankan gaya, tipografi dan identitas H4. Sesuaikan durasi dengan bukti dan kecepatan bicara.

## Catatan dan pemeriksaan per tahap

Setelah setiap tahap dan sebelum jeda, perbarui progres.json di folder sumber episode. Selama riset yang belum punya nomor, simpan catatan di scripts/progres.md dalam folder riset dan teruskan saat episode dibuat. Format progres.json mengikuti contoh episode 9 Jakarta. Isi episode dan riset, tahap, tinjauan pengguna, langkah lanjut, daftar hasil dan pemeriksaan. Dalam berkas simpan hash masukan dan hasil yang benar-benar telah diperiksa. Tambahkan voice, status dry-run dan identitas WAV bila tersedia. Jangan menyimpan kredensial. Cocokkan catatan dengan berkas aktual sebelum melanjutkan. Jika catatan hilang, bangun dari bukti yang ada tanpa mengasumsikan persetujuan.

| Tahap | Periksa sebelum dicatat selesai |
| --- | --- |
| Riset | Skala wilayah, periode, pembanding, satuan, definisi dan sumber tiap klaim |
| Editorial | Janji judul, jawaban, alur, review dan periksa-alur.mjs |
| Visual | Storyboard, typecheck, still awal/tengah/akhir, gerak, label, subtitle dan kontrol ponsel |
| Suara | Tinjauan yang diminta pengguna, dry-run, kecocokan teks dan suara, durasi WAV, transkripsi dan sinkronisasi |
| Render | Cek dan indeks GeografIna, durasi dan rasio, SFX rekaman, BGM, cek-render.mjs sesudah mix |
| Rilis | Semua sumber, kredit, akun, caption setiap platform dan jalur MP4 aktual |

## Revisi terbatas

Caption saja cukup sunting teks dan periksa ulang sumber. Warna atau posisi cukup ubah visual, pertahankan WAV dan uji render terkait. Jika waktu berubah, sesuaikan cue dan subtitle. Perubahan naskah memerlukan pemeriksaan ulang fakta terkait, audio yang terdampak dan seluruh sinkronisasi turunannya. Jangan mengulang sintesis bila naskah, suara dan rekaman masih cocok. Pisahkan pratinjau dari hasil rilis. Saat melanjutkan, hormati persetujuan yang sudah ada dan batas tinjauan yang masih berlaku.

## Delegasi produksi

- Untuk semua episode, jangan mengubah model utama atau konfigurasi global. Ikuti instruksi terbaru pengguna bila berbeda.
- Mulai dari Jakarta dan untuk episode berikutnya, bila sesi utama Astra mendukung delegasi dan pemilihan model, panggil satu subagent dengan model eksplisit `gpt-6.2-sol` untuk paket teknis mandiri. Sol dapat memeriksa kesiapan teknis sebelum storyboard selesai. Gunakan kembali agen yang sama untuk implementasi setelah storyboard siap. Gunakan konteks baru dengan ringkasan dan jalur berkas yang perlu dibaca. Bila delegasi atau model tidak tersedia, lanjutkan sendiri dan laporkan kondisi tersebut. Jangan menganggap model anak otomatis Sol.
- Agen utama menangani riset, verifikasi, editorial, naskah, storyboard, TTS, integrasi, QC dan rilis lokal. Sol menangani komposisi episode Remotion, SVG, peta, grafik, subtitle dan uji teknis sesuai kebutuhan. Sol tidak mendelegasikan lagi, tidak mengubah kit bersama, tidak memakai kuota TTS dan tidak mengunggah. Untuk diskusi, riset saja atau revisi ringan, kerjakan sendiri.
- Tentukan berkas yang boleh disunting, hindari perubahan bersamaan dan jangan mengirim kredensial. Minta hasil, daftar berkas, pemeriksaan dan kendala. Tunggu hasil dan periksa sendiri sebelum integrasi. Catat penggunaan agen aktual dan hasil QC pada progres episode. Jangan menjanjikan penghematan tanpa pengukuran.
