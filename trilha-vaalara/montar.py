import json,subprocess as sp,os
from pathlib import Path
os.chdir(Path(__file__).parent)
ff=next(Path('../Library/revisao-codecs/imageio_ffmpeg/binaries').glob('ffmpeg*.exe')).resolve()
tracks=json.loads(Path('faixas.js').read_text('utf-8-sig').split('=',1)[1])
notes="""Fazenda · Primavera|A flauta abre o dia sobre a harpa. Uma resposta ascendente sugere as primeiras folhas surgindo.
Fazenda · Verão|A mesma frase sai mais depressa, com contratempos, pequenas corridas de notas e percussão na colheita.
Fazenda · Outono|A melodia passa para as cordas graves em tom menor. O piano responde enquanto o baixo desce.
Fazenda · Inverno|Na varanda vazia, um vento leve atravessa as pausas longas do piano.
Cidade · Primavera|Na praça que desperta, a flauta conduz uma valsa leve. A harpa responde com notas ascendentes.
Cidade · Verão|A feira ganha velocidade. Palheta e flauta se alternam sobre o ritmo saltitante das barracas.
Cidade · Outono|A valsa em tom menor troca a flauta por cordas graves. O piano recorda a feira em acordes quebrados.
Cidade · Inverno|O piano marca os três tempos da valsa. Entre as frases, o vento passa pela praça vazia.
Caverna de Pedra · 1–10|Na primeira descida. Notas curtas deixam espaço para o eco dos passos.
Floresta Subterrânea · 11–25|Entre raízes e vegetação. A flauta se move sobre uma sequência de cordas dedilhadas.
Caverna de Gelo · 26–40|Nas galerias congeladas. Os sinos em cinco tempos dão a sensação de caminhar sobre gelo fino.
Caverna de Fogo · 41–55|Na aproximação da lava. Tambores e notas rápidas acompanham o calor crescente.
Ruínas Antigas · 56–70|Ao explorar as estruturas esquecidas. A harpa desenha uma melodia em três tempos.
Abismo Sombrio · 71–85|Na descida mais escura. Vozes sintetizadas e ecos longos deixam o pulso quase desaparecer.
Núcleo Corrompido · 86–99|Perto da origem da corrupção. O ritmo de cinco tempos quebra a regularidade da marcha.
Limiar final · 100|Na chegada ao último andar, antes da luta. O tema da fazenda reaparece em tom menor.
Perigo noturno · Exterior|Entra quando há uma ameaça ativa à noite. O pulso grave cessa quando o perigo passa e o tema local pode voltar.
Meteor Ooze King|Na luta contra o rei viscoso. Os saltos entre notas graves e agudas acompanham seus movimentos.
Cave Mite Queen|Na luta contra a rainha. O dedilhado acelerado sugere muitas patas se aproximando.
Fungal Patriarch|No confronto com o patriarca. Uma valsa em tom menor dá aos esporos um movimento circular.
Rimelock Colossus|Contra o colosso de gelo. Os sinos do bioma voltam por cima de passos pesados.
Cindershard Wyrm|Durante a investida da criatura de fogo. Os metais rápidos respondem aos tambores.
Gravedelver Artificer Lord|No duelo com o artífice. A batida em cinco tempos soa como engrenagens fora de compasso.
Abyssal Gatekeeper|Diante do guardião do abismo. O coro sustenta a tensão entre os golpes graves.
Void Herald|Na batalha com o arauto do vazio. Os saltos da melodia interrompem uma batida regular.
Draconic Guardian|Contra o guardião dracônico. Os metais em três tempos sugerem o bater das asas.
Draconic Elder|Diante do ancião. O coro desacelera a marcha para dar peso ao encontro.
Vel-Karaum|Na defesa do arco. A fanfarra se apoia em uma sequência assimétrica de cinco tempos.
Archivist of Silence|No confronto com o arquivista. A música se interrompe de repente e deixa um sino sozinho.
Cindrathel|No duelo com Cindrathel. A flauta da fazenda reaparece em uma valsa acelerada e melancólica.
Ithryndor|Para o confronto culminante. Os metais retomam as primeiras notas de casa em ritmo de batalha.""".splitlines()
assert len(tracks)==len(notes)==31
def stamp(n):
 s=round(n/32000)
 return f'{s//3600:02}:{s//60%60:02}:{s%60:02}'
for t,line in zip(tracks,notes):
 t['where'],t['note']=line.split('|')
 t['long']='album/'+t['file'].replace('.ogg','.mp3')
# Quatro compassos iniciais de cada versão para comparar a mesma frase.
preview=bytearray()
for t in tracks[:8]:
 n=round(t['seconds']*8000)
 t['compare']=len(preview)/128000
 print(t['where'],stamp(len(preview)//4),flush=True)
 preview.extend(sp.check_output([ff,'-v','error','-i',t['file'],'-af',f'atrim=end_sample={n},afade=t=in:d=0.04,afade=t=out:st={n/32000-.52}:d=0.5','-f','s16le','pipe:1']))
 preview.extend(bytes(44800))
sp.run([ff,'-v','error','-y','-f','s16le','-ar','32000','-ac','2','-i','pipe:0','-b:a','192k','Estacoes.mp3'],input=preview,check=True)
# A primavera serve de referência antes das duas versões em modo menor.
recorte=bytearray()
for i in [0,2,3,4,6,7]:
 t=tracks[i]
 secs=t['seconds']/(4 if i%4==0 else 2)
 recorte.extend(sp.check_output([ff,'-v','error','-i',t['file'],'-af',f'atrim=end={secs},afade=t=in:d=0.04,afade=t=out:st={secs-.65}:d=0.64','-f','s16le','pipe:1']))
 recorte.extend(bytes(57600))
sp.run([ff,'-v','error','-y','-f','s16le','-ar','32000','-ac','2','-i','pipe:0','-b:a','192k','Outono-e-Inverno.mp3'],input=recorte,check=True)
for mode in ['Selecao','Vaalara']:
 short=mode=='Selecao'
 meta=[';FFMETADATA1','title=De volta a Vaalara · '+mode,'album=Cindar’s Hope']
 pos=0
 def decode(t):
  cmd=[ff,'-v','error','-i',t['file' if short else 'long']]
  if short:cmd+=['-af',f"afade=t=in:d=0.06,afade=t=out:st={t['seconds']-.85}:d=0.84"]
  return sp.check_output(cmd+['-f','s16le','-ar','32000','-ac','2','pipe:1'])
 for i,t in enumerate(tracks):
  n=round(t['seconds']*32000)
  if not short:n*=round((268 if i<8 else 209 if i<16 else 150 if i==16 else 226)/t['seconds'])
  t[mode]=pos/32000
  t[mode+'Time']=stamp(pos)
  t[mode+'Samples']=n
  end=pos+n
  meta+=['[CHAPTER]','TIMEBASE=1/32000','START='+str(pos),'END='+str(end),'title='+t['where']+' — '+t['title'].split(' · ')[0]]
  pos=end
 Path(mode+'.ffmeta').write_text('\n'.join(meta)+'\n',encoding='utf8')
 args=[]
 filters=[]
 for i,t in enumerate(tracks):
  args+=['-i',t['file' if short else 'long']]
  n=t[mode+'Samples']
  fade=f"afade=t=in:d=0.06,afade=t=out:st={t['seconds']-.85}:d=0.84," if short else ''
  filters.append(f'[{i}:a]{fade}apad=whole_len={n},atrim=end_sample={n},asetpts=PTS-STARTPTS[a{i}]')
 filters.append(''.join(f'[a{i}]' for i in range(len(tracks)))+'concat=n=31:v=0:a=1[out]')
 sp.run([ff,'-y','-v','error',*args,'-f','ffmetadata','-i',mode+'.ffmeta','-filter_complex',';'.join(filters),'-map','[out]','-map_metadata','31','-map_chapters','31','-b:a','192k',mode+'.mp3'],check=True)
 print(mode,stamp(pos),flush=True)
Path('guia.js').write_text('const lista='+json.dumps(tracks,ensure_ascii=False,indent=1),encoding='utf8')
Path('Guia.md').write_text('# De volta a Vaalara\n\nUse os horários da primeira coluna para Selecao.mp3 e os da segunda para Vaalara.mp3. Os encontros indicam a intenção musical de cada tema.\n\n| Seleção | Álbum | Local ou chefe | Faixa | Cena sugerida |\n|---|---|---|---|---|\n'+'\n'.join('| '+' | '.join(t[k] for k in ['SelecaoTime','VaalaraTime','where','title','note'])+' |' for t in tracks),encoding='utf8')
