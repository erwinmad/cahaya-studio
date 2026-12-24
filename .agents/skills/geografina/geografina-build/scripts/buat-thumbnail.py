from PIL import Image,ImageDraw,ImageFont,ImageOps
from pathlib import Path
import subprocess,re,json,io,concurrent.futures
ROOT=Path(__file__).resolve().parents[5]
base=ROOT/'series/1_geografina'; root=base/'render'; pub=base/'remotion/public'
logos=ROOT/'props/geografina/wilayah/logo'
entries=dict((p,t) for t,p in re.findall(r'\[(?:Vertikal|Horizontal) \d+ · (.*?)\]\(([^\n)]+\.mp4)\)',(root/'README.md').read_text()))
rubrics={'1':'Kab/Kota','2':'Provinsi','4':'Paling di Indonesia','5':'Indonesia dalam Angka'}
hooks={
'Bogor':['Kok masih di Bogor?','Hujan tiap hari, kok kalah basah?','Penduduk sedikit, kok paling padat?','Apa penggerak ekonomi Bogor?','Siapa Soedjana Kassan?','Apa cerita di balik jembatan ini?'],
'Bekasi':['Kereta ramai. Ekonominya dari mana?','19,5 juta aktivitas. Berapa orang?','Kali Bekasi bermula di mana?','Dari mana bayam Bekasi?','Bekasi lahir 1996 atau 1997?','Apa yang terjadi di balik gerbang?'],
'Denpasar':['Dua penyeberangan, ke mana?','1788 atau 1992?','Barat atau Selatan?','Sektor apa yang paling besar?','Sanur yang mana?','Dari pasar, sampai ke laut?'],
'Jakarta':['Jakarta punya bupati?','Lima kota. Wilayah keenamnya?','Timur terbanyak, Pusat terpadat?','Seberapa besar ekonomi Jakarta?','Kok ada Balai Kota di museum?','Pulau Pramuka masih Jakarta?'],
'Jawa-Barat':['Tiga waduk, satu sungai?','Kenapa dua hari setelah proklamasi?','Bogor atau Bandung?','Empat dari sepuluh, dari mana?','Satu angklung, satu lagu?','Tujuh mata air, bermuara ke mana?'],
'Indonesia':['Kapan Jawa Barat menyalip?','Siapa memimpin pendapatan APBD?']}
top=[('8 Kabupaten Terluas','Dua pulau memborong semuanya?'),('10 Provinsi Terpadat Penduduknya','Di mana 7 dari 10 warga tinggal?'),('10 Gunung Tertinggi','9 di Papua. Satu lagi di mana?'),('5 Laut Terdalam','Puncak Jaya masih tenggelam 2,5 km?'),('10 Taman Nasional Terluas','Lebih luas dari 13 kali TN Komodo?'),('10 Provinsi dengan Pendapatan APBD Terbesar 2025','Cukupkah tiga provinsi Jawa lawan Jakarta?'),('10 Provinsi dengan PAD Terbesar 2025','Kenapa Banten dapat dua peringkat?')]
top[1]=('10 Provinsi Berpenduduk Terbanyak',top[1][1])
codes={'Bogor':'32.71','Bekasi':'32.75','Denpasar':'51.71','Jakarta':'31','Jawa-Barat':'32'}
accent={'1':'#007664','2':'#116a86','4':'#a1372c','5':'#155379'}
files=sorted(p for p in root.rglob('*.mp4') if 'cianjur' not in str(p).lower())
def font(sz,b=True):return ImageFont.truetype(str(pub/('PlusJakartaSans-ExtraBold.ttf' if b else 'PlusJakartaSans-Bold.ttf')),sz)
def run(p):
 rel=p.relative_to(root); cat=rel.parts[0][0]; region=rel.parts[1].split('_',1)[1]; code=codes.get(region); legacy='Versi-Lama' in rel.parts
 n=int(p.name.split('_')[0]) if not legacy else 6
 title=entries.get(str(rel),'')
 if legacy:
  suff=re.search(r'-(0[12])$',p.stem)
  cap=p.parent/('caption-youtube'+('-'+suff.group(1) if suff else '')+'.txt')
  title=cap.read_text().strip().splitlines()[0].split('| GeografIna')[0].strip() if cap.exists() else region+' · Dokumenter'
  hook={'Jakarta':'Dari Ciliwung ke Kepulauan Seribu','Bekasi':'Dari kali ke rel','Bogor':'Dari kebun raya ke kota hujan'}[region]
  if suff:hook=title.split(' — ')[-1]
 elif cat=='4':
  title,hook=top[int(rel.parts[1].split('_')[0])-1]
 else:hook=hooks[region][n-1]
 title=title or region.replace('-',' ')
 info=json.loads(subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height:format=duration','-of','json',p]))
 v=info['streams'][0]; wide=v['width']>v['height']; W,H=(1280,720) if wide else (1080,1920)
 duration=float(info['format']['duration']); t=min(duration*.20,38 if cat!='4' else 52)
 if cat=='4' and 'taman' in region:t=96
 raw=subprocess.check_output(['ffmpeg','-v','error','-ss',str(t),'-i',p,'-frames:v','1','-an','-vf','scale=900:-2','-f','image2pipe','-c:v','png','-threads','1','-'])
 im=Image.open(io.BytesIO(raw)).convert('RGB')
 w,h=im.size
 art=im.crop((int(w*.045),int(h*(.23 if not wide else .24)),int(w*.955),int(h*(.77 if not wide else .79))))
 out=Image.new('RGB',(W,H),'#faf7ee'); d=ImageDraw.Draw(out); col=accent[cat]
 box=(650,137,1224,663) if wide else (58,708,1022,1685)
 bw,bh=box[2]-box[0],box[3]-box[1]
 art=ImageOps.fit(art,(bw,bh),centering=(.53,.51))
 mask=Image.new('L',art.size);ImageDraw.Draw(mask).rounded_rectangle((0,0,bw,bh),radius=36,fill=255)
 out.paste(art,box[:2],mask)
 d.rectangle((0,H-13,W,H),fill=col)
 def logo(img,x,y,size):
  ic=Image.open(img).convert('RGBA');ic.thumbnail((size,size));out.paste(ic,(x+(size-ic.width)//2,y+(size-ic.height)//2),ic)
 logo(pub/'logo-geografina.png',W-(138 if wide else 178),28,100 if wide else 124)
 x=55 if wide else 65; y=44 if wide else 104
 if code:
  logo(next(logos.rglob(code+'.png')),x,y-12,63 if wide else 78);x+=80 if wide else 99
 d.text((x,y),rubrics[cat].upper(),font=font(24 if wide else 32),fill=col)
 x=56 if wide else 65; y=148 if wide else 246; maxw=550 if wide else 945
 def wrap(t,f,w):
  lines=['']
  for word in t.split():
   cand=(lines[-1]+' '+word).strip()
   if f.getlength(cand)>w and lines[-1]:lines.append(word)
   else:lines[-1]=cand
  return lines
 for size in range(69 if wide else 98,25,-1):
  f=font(size); lines=wrap(hook,f,maxw)
  if len(lines)<=(4 if wide else 3) and max(f.getlength(l) for l in lines)<=maxw:break
 for i,line in enumerate(lines):
  d.text((x,y),line,font=f,fill=col if i==len(lines)-1 else '#102c43',anchor='lt');y+=round(size*1.13)
 d.rounded_rectangle((x,y+16,x+86,y+23),radius=3,fill=col)
 tf=font(25 if wide else 35,False)
 for i,l in enumerate(wrap(title,tf,maxw)):
  d.text((x,y+45+i*(32 if wide else 43)),l,font=tf,fill='#102c43',anchor='lt')
 if not wide:d.text((65,1750), 'GEOGRAFINA',font=font(31),fill=col)
 file=p.with_name(p.stem+'_thumbnail.jpg');out.save(file,quality=91,optimize=True)
 return (str(rel),str(file.relative_to(root)),title,hook,wide)
with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:rows=list(ex.map(run,files))
assert len(rows)==len(files)
(root/'THUMBNAIL.md').write_text('# Thumbnail GeografIna\n\nLambang wilayah dari koleksi [Cahya DSN](https://github.com/cahyadsn/wilayah_logo).\n\n| Video | Hook thumbnail | Berkas |\n|---|---|---|\n'+''.join(f'| [{r[2].replace("|","·")}]({r[0]}) | {r[3].replace("|","·")} | [JPG]({r[1]}) |\n' for r in rows))
print(len(rows),sum(r[-1] for r in rows))
