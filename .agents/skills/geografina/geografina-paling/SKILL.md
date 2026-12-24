---
name: geografina-paling
description: Rubrik Paling di Indonesia untuk peringkat, rekor, atau titik ekstrem berbasis metrik objektif.
---

# Rubrik Paling di Indonesia

Gunakan folder `4_paling-di-indonesia`. Fokus pada satu metrik dan satu periode. Hook menyebut objek, cakupan, dan ukuran peringkat sejak awal. Setiap objek mendapat narasi dan adegan fokus sendiri.

- Pakai sumber resmi BIG, Gazeter Republik Indonesia, Kepmendagri, BPS, BMKG, ESDM, PVMBG, KLHK, atau PUPR.
- Jangan memakai nama provisional sebagai nama resmi.
- Gunakan peta pembuka, perbandingan ilustratif, ringkasan bergerak, sumber, lalu follow.
- Bandingkan calon episode dengan master `KabTerluas`, `PendudukTerbanyak`, dan `LautTerdalam`.
- Produksi standar menghasilkan vertikal 1080×1920 dan horizontal 1920×1080 dengan komposisi terpisah.
- Audio default adalah Kore, Floating Cities, dan SFX nyata dari `sfx-library`.

Baca `geografina-riset`, `geografina-editorial`, `geografina-human-editor`, `geografina-style`, dan `geografina-build` sesuai tahap. Gunakan mode `data-led` untuk peringkat dan `map-led` untuk orientasi awal, tetap dalam shell full-scene.

## Pembuka thumbnail-first

Frame pertama menampilkan peta atau objek ekstrem yang menjadi janji peringkat. Judul layar maksimal dua baris dan memuat metrik utama. Judul muncul pada 0,3–1,5 detik dan tetap terbaca sampai sekitar detik ke-2.

## Editorial Paling di Indonesia

Judul dan hook harus menyebut objek, cakupan, metrik, dan periode. Untuk setiap peringkat, urutkan `lokasi → nilai → perbandingan → arti posisi`. Hubungkan objek dengan jembatan yang menjelaskan mengapa sorotan berpindah. Tulis jawaban pembuka, pembanding konkret, urutan sorotan, dan jeda baca di storyboard sebelum TTS. Jangan membuat listicle yang hanya membaca nama dan angka.
