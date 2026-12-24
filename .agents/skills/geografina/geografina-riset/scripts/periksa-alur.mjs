/** Pemeriksa mekanis alur dan konsistensi narasi GeografIna. */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';

const pattern = /^NARATOR[ \t]+\(([^()]+)\):[ \t]*"(.+)"$/iu;
const pembukaGenerik = /^(sekarang|lalu|selanjutnya|selain itu|di sisi lain|kemudian|berikutnya|kembali ke|lanjut|kini)\b/iu;

const kataUmum = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'itu', 'ini', 'dengan', 'untuk', 'pada',
  'dalam', 'ada', 'adalah', 'atau', 'juga', 'sebagai', 'oleh', 'karena',
  'bisa', 'akan', 'sudah', 'telah', 'tidak', 'bukan', 'kita', 'kami', 'kamu',
  'anda', 'mereka', 'dia', 'nya', 'se', 'sang', 'si', 'para', 'lebih',
  'paling', 'saat', 'ketika', 'jika', 'kalau', 'agar', 'supaya', 'bahwa',
  'maka', 'lalu', 'selain', 'setelah', 'sebelum', 'sampai', 'hingga',
  'antara', 'atas', 'bawah', 'luar', 'sekitar', 'hampir', 'hanya', 'masih',
  'belum', 'pernah', 'sedang', 'tetap', 'pun', 'lah', 'kah', 'kembali',
  'menjadi', 'merupakan', 'memiliki', 'mempunyai', 'dapat', 'harus', 'mulai',
  'makin', 'semakin', 'begitu', 'begini', 'demikian', 'tersebut', 'sebuah',
  'seekor', 'seorang', 'setiap', 'semua', 'banyak', 'beberapa',
  'the', 'and', 'of', 'to', 'in', 'is', 'are', 'was', 'were', 'be', 'been',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'can', 'could',
  'should', 'this', 'that', 'these', 'those', 'it', 'its', 'as', 'at', 'by',
  'for', 'from', 'on', 'or', 'not', 'no', 'but', 'if', 'then', 'so', 'than',
  'ribu', 'juta', 'miliar', 'triliun', 'persen', 'orang', 'jiwa', 'ton',
  'kilometer', 'hektare', 'tahun', 'abad', 'hari', 'tanggal', 'pukul',
  'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan',
  'sepuluh', 'seratus', 'seribu', 'sejuta', 'pertama', 'kedua', 'ketiga',
]);

function kataKunci(teks) {
  return new Set(
    teks
      .replace(/<short pause>/giu, ' ')
      .toLowerCase()
      .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
      .split(/\s+/u)
      .filter((kata) => kata.length >= 4 && !kataUmum.has(kata)),
  );
}

function irisan(a, b) {
  return [...a].filter((kata) => b.has(kata));
}

function potong(teks, batas = 64) {
  const bersih = teks.replace(/\s+/gu, ' ').trim();
  return bersih.length > batas ? `${bersih.slice(0, batas - 1)}…` : bersih;
}

async function bacaNarasi(jalur) {
  const isi = await readFile(jalur, 'utf8');
  const galat = [];
  const barisNarasi = [];
  for (const [indeks, mentah] of isi.split(/\r?\n/u).entries()) {
    const baris = mentah.trim();
    if (!baris) continue;
    const cocok = pattern.exec(baris);
    if (!cocok) {
      galat.push(`Baris ${indeks + 1}: harus berbentuk NARATOR (ekspresi): "teks ucap".`);
      continue;
    }
    const gaya = cocok[1].trim();
    const teks = cocok[2].trim();
    if (!gaya || !teks) {
      galat.push(`Baris ${indeks + 1}: ekspresi atau teks ucap kosong.`);
      continue;
    }
    barisNarasi.push({ baris: indeks + 1, gaya, teks });
  }
  return { galat, barisNarasi };
}

async function bacaReadme(jalur) {
  const isi = await readFile(jalur, 'utf8');
  const baris = isi.split(/\r?\n/u);
  const awal = baris.findIndex((b) => /^##\s+Alur narasi\b/iu.test(b.trim()));
  if (awal < 0) return { ada: false, pesan: 'README tidak memiliki bagian "## Alur narasi".' };
  const akhir = baris.findIndex((b, i) => i > awal && /^##\s+/u.test(b.trim()));
  const bagian = baris.slice(awal + 1, akhir < 0 ? undefined : akhir);
  const tabel = bagian.find((b) => /\|/u.test(b) && !/^\s*\|?\s*[-:|\s]+\|?\s*$/u.test(b));
  if (!tabel) return { ada: false, pesan: 'Bagian "Alur narasi" tidak memiliki tabel.' };
  const kolom = tabel.trim().replace(/^\|/u, '').replace(/\|$/u, '').split('|').map((k) => k.trim().toLowerCase());
  const barisData = bagian.filter((b) => /\|/u.test(b)).length - 2;
  return { ada: true, kolom, barisData: Math.max(0, barisData) };
}

const { values } = parseArgs({
  options: {
    file: { type: 'string' },
    readme: { type: 'string' },
  },
});
if (!values.file) {
  console.error('Gunakan --file <narasi.txt> [--readme <README.md>]');
  process.exit(2);
}

const jalurNarasi = resolve(values.file);
const { galat, barisNarasi } = await bacaNarasi(jalurNarasi);
const peringatan = [];

if (barisNarasi.length) {
  const pembuka = barisNarasi[0].teks;
  const penutup = barisNarasi.at(-1).teks;
  if (!pembuka.includes('?')) {
    peringatan.push('Pembuka tidak memuat pertanyaan. Pastikan hook memuat janji judul atau pertanyaan yang dijawab episode.');
  }
  if (barisNarasi.length > 1 && !irisan(kataKunci(pembuka), kataKunci(penutup)).length) {
    peringatan.push('Penutup tidak berbagi kata kunci dengan pembuka. Kembalikan benang merah dan jawab pertanyaan utama secara langsung.');
  }
}

for (let i = 1; i < barisNarasi.length; i += 1) {
  const lama = barisNarasi[i - 1];
  const baru = barisNarasi[i];
  const bersama = irisan(kataKunci(lama.teks), kataKunci(baru.teks));
  if (!bersama.length) {
    peringatan.push(
      `Baris ${lama.baris} → ${baru.baris}: kemungkinan loncat. Akhir "${potong(lama.teks)}" dan pembuka "${potong(baru.teks)}" tidak berbagi kata kunci. Sebut objek/tempat/gagasan yang disambung.`,
    );
  }
  if (pembukaGenerik.test(baru.teks)) {
    peringatan.push(
      `Baris ${baru.baris}: pembuka generik "${potong(baru.teks, 48)}". Sebut apa yang disambung dari baris sebelumnya.`,
    );
  }
}

for (const { baris, teks } of barisNarasi) {
  if (/\d/u.test(teks)) {
    peringatan.push(`Baris ${baris}: ada angka berbentuk digit. Eja angka untuk TTS.`);
  }
  const tanpaJeda = teks.replace(/<short pause>\s*$/iu, '').trim();
  if (!/[.!?…]["”'\]]?$/u.test(tanpaJeda)) {
    peringatan.push(`Baris ${baris}: baris berakhir tanpa kalimat utuh.`);
  }
}

let readme = null;
if (values.readme) {
  readme = await bacaReadme(resolve(values.readme));
  if (readme.ada) {
    if (!readme.kolom.some((k) => k.includes('pertanyaan'))) {
      peringatan.push('Tabel Alur narasi belum memiliki kolom pertanyaan babak.');
    }
    if (!readme.kolom.some((k) => k.includes('jembatan') || k.includes('sambung'))) {
      peringatan.push('Tabel Alur narasi belum memiliki kolom jembatan ke babak berikut.');
    }
  } else {
    peringatan.push(readme.pesan);
  }
}

console.log(`Periksa alur: ${jalurNarasi}`);
console.log(`  Baris NARATOR: ${barisNarasi.length}`);
if (readme?.ada) console.log(`  Tabel Alur narasi: ${readme.barisData} baris · kolom: ${readme.kolom.join(', ')}`);

if (galat.length) {
  console.log(`\nKesalahan format (${galat.length}):`);
  for (const pesan of galat) console.log(`  ✗ ${pesan}`);
}
if (peringatan.length) {
  console.log(`\nPeringatan (${peringatan.length}):`);
  for (const pesan of peringatan) console.log(`  ! ${pesan}`);
}
if (!galat.length && !peringatan.length) console.log('\nTidak ada temuan mekanis.');
process.exit(galat.length ? 1 : 0);
