from pathlib import Path
import os, json, subprocess as sp, math
os.chdir(Path(__file__).parent)
ff=next(Path('../Library/revisao-codecs/imageio_ffmpeg/binaries').glob('ffmpeg*.exe'))
faixas=json.loads(Path('guia.js').read_text('utf-8-sig').split('=',1)[1])
amb=['Gotas de água com dois ecos','Folhas, pequenos pássaros e grilos','Estalos e ressonância dos cristais','Bolhas graves e crepitar da lava','Pedras soltas caindo ao longe','Rajadas graves no fundo do abismo','Pulso subterrâneo e respiração do núcleo','A música recua até o silêncio']
for i,t in enumerate(faixas):
 t['file']=Path(t['long']).name
 n=6 if i==16 else round(t['VaalaraSamples']/t['SelecaoSamples'])
 t['duration']=n*t['seconds']+(27.5 if i==30 else 0)
 t['cuts']=[0]
 if i>=16:t['cuts'] += [math.floor(n*x+.5)*t['seconds'] for x in [.32,.69]]
 if i==30:t['cuts'] += [192,216]
 if 8<=i<16:t['note']=amb[i-8]
 if i<8 and i%4!=3:t['note']+=' '+('A praça fica em primeiro plano por quatro compassos.' if i>=4 else 'O canto dos pássaros aparece nas pausas.')
 if i==16:t['note']='A ameaça cresce em três etapas. O pulso acelera e depois se afasta.'
 if i>=17:t['note']+=' As fases de vida são simuladas por tempo.'
 if i==30:t['note']='A batalha muda para ré maior e retoma a primavera. Três segundos depois da vitória, só o piano.'
parts=[]
def add(i,start,length,title,text):
 parts.append(dict(i=i,start=start,length=length,title=title,text=text))
add(0,0,11,'A melodia de casa','Guarde as primeiras notas da flauta. Elas voltam no fim da batalha.')
add(5,0,7,'Cidade no verão','A feira começa com o tema conhecido.')
add(5,5*23.2258125/4,17,'Pausa na praça','O movimento da feira continua quando os instrumentos param. A valsa volta aos poucos.')
add(5,7*23.2258125,9,'Outra volta pela cidade','Uma resposta de cordas dedilhadas ocupa o espaço entre as frases.')
for i in range(8,16):
 t=faixas[i]
 add(i,t['duration']-12 if i==15 else t['seconds']*1.375,12 if i==15 else 8,t['where'],amb[i-8]+'.')
for i,labels in [(16,['Algo se aproxima','Perigo confirmado','A perseguição']),(29,['Cindrathel · 100–70%','Cindrathel · 70–30%','Cindrathel · abaixo de 30%'])]:
 for k,label in enumerate(labels):
  start=faixas[i]['cuts'][k]
  add(i,start,9 if i==16 else 9.6,label,(['Um pulso espaçado acompanha a noite.','A batida dobra e a percussão entra.','Cordas rápidas acompanham a ameaça.'] if i==16 else ['A flauta apresenta o tema.','Entram caixa, cordas e acentos graves.','Metais, arpejos e viradas de caixa intensificam a valsa.'])[k])
add(30,180,12,'Ithryndor · Última investida','A última passagem em tom menor prepara a volta da fazenda.')
add(30,192,24,'Ithryndor · A aurora','O tema de casa passa ao piano, à flauta e às cordas, com metais e tambores.')
add(30,216,27.5,'Depois da vitória','Três segundos de silêncio. O piano volta ao andamento da primavera.')
meta=[';FFMETADATA1','title=Vaalara • Da varanda à aurora','album=Cindar’s Hope']
data=bytearray()
for c in parts:
 t=faixas[c['i']]
 c['at']=len(data)/128000
 print(round(c['at'],1),c['title'])
 d=c['length']
 fade=.05 if c['i']==30 else .23
 out=.04 if c['i']==30 else .55
 stream=sp.check_output([ff,'-v','error','-ss',str(c['start']),'-i','escuta/'+t['file'],'-t',str(d),'-af',f'afade=t=in:d={fade},afade=t=out:st={d-out}:d={out}','-f','s16le','pipe:1'])
 assert abs(len(stream)/128000-d)<.05
 data.extend(stream)
 meta+=['[CHAPTER]','TIMEBASE=1/32000','START='+str(round(c['at']*32000)),'END='+str(len(data)//4),'title='+c['title']]
Path('escuta/previa.ffmeta').write_text('\n'.join(meta)+'\n',encoding='utf8')
sp.run([ff,'-y','-v','error','-f','s16le','-ar','32000','-ac','2','-i','pipe:0','-f','ffmetadata','-i','escuta/previa.ffmeta','-map_metadata','1','-map_chapters','1','-b:a','192k','escuta/Previa.mp3'],input=data,check=True)
Path('escuta/lista.js').write_text('const faixas='+json.dumps(faixas,ensure_ascii=False)+';\nconst capitulos='+json.dumps(parts,ensure_ascii=False),encoding='utf8')
print(len(data)/128000)
