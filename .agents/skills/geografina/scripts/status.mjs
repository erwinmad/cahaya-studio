// Pemeriksaan baca-saja. Tidak menjalankan TTS, render, atau memperbarui acuan.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
const skill=fileURLToPath(new URL('../',import.meta.url));
const root=resolve(skill,'../../..');
const read=async path=>JSON.parse(await readFile(path,'utf8'));
async function verify(files) {
  for(const [file,expected] of Object.entries(files)){
    const contents=await readFile(join(root,file)).catch(e=>{if(e.code!=='ENOENT')throw e});
    if(!contents || createHash('sha256').update(contents).digest('hex')!==expected){
      console.error(contents?'Berubah •':'Hilang •',file);
      process.exitCode=1;
    }
  }
}
await verify(await read(join(skill,'references/h4/acuan.json')));
if(!process.exitCode) console.log('Acuan dan komponen H4 sesuai.');
if(process.argv[2]){
  const dir=resolve(process.argv[2]);
  const meta=await read(join(dir,'episode-meta.json'));
  const state=await read(join(dir,'progres.json'));
  if(state.episode!==relative(root,dir)||state.riset!==meta.riset)throw Error('Progres milik episode lain. Cocokkan folder dan slug.');
  await verify(state.berkas);
  console.log(meta.judul,'\nTahap •',state.tahap,'\nTinjauan •',state.tinjauan);
  if(process.exitCode)console.error('Tinjau selisih sebelum mengandalkan catatan progres.');
  else console.log('Lanjut •',state.lanjut);
  const audio=await readFile(join(dir,'shorts/assets/narasi.wav')).catch(e=>{if(e.code!=='ENOENT')throw e});
  console.log(audio?.length?'WAV tersedia. Periksa kecocokan naskah dan suara.':'WAV belum tersedia.');
}
