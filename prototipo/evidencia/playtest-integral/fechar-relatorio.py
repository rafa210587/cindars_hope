from pathlib import Path
import base64,csv,html,json,re
p=Path(__file__).resolve().parent
load=lambda n:(p/n).read_text(encoding='utf-8-sig')
r=[json.loads(l) for l in load('partida.jsonl').splitlines()]
samples=[e['msg'] for e in r if isinstance(e['msg'],dict) and 'lvl' in e['msg']]
s=json.loads(load('save-partida.json'));a=s['adv'];end=r[-1]['sec'];best=max(v['floor'] for v in samples)
ko=[e['msg']['ko'] for e in r if isinstance(e['msg'],dict) and 'ko' in e['msg']]
stats={'segundos':end,'andar_max':best,'nivel':s['level'],'xp_no_nivel':s['xp'],'mortes_por_andar':ko,'vitorias':sum(a['kills'].values()),'especies_derrotadas':len([v for v in a['kills'].values() if v]),'dia':s['day'],'ouro_final':s['gold'],'semente':a['world'],'talentos':a['ranks']}
(p/'resumo-partida.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2),encoding='utf8')
summary=f"Joguei **{end//60} min {end%60:02d} s de relógio** na campanha principal, incluindo exploração e menus. Cheguei ao **andar {best}**, nível **{s['level']}**, com **{stats['vitorias']} criaturas derrotadas de {stats['especies_derrotadas']} espécies**. O jogo registrou {len(ko)} derrotas, nos andares "+', '.join(str(v) for v in ko)+f". A última gravação ficou no dia {s['day']}, com {s['gold']} moedas. A run foi abreviada dentro da faixa autorizada porque a equipe já havia reproduzido bloqueios de epílogo, itens, recompensas e progressão.\n\n"
summary+="Plantei e adubei trigo, comprei semente de cenoura e poção, vendi na feira e aceitei a missão de suprimentos. Passei do nível 1 ao 2 e treinei Pegada de Ferro. Depois da primeira derrota no andar 6, paguei 50 moedas na Fonte pelos pertences. Pesquei perca-do-rio, dormi, colhi quatro trigos dourados, iniciei o galinheiro e encomendei uma carga de irrigador. Na caverna reparei a espada de 0 a 100 por 8 moedas, preparei Cura Menor, equipei o amuleto de Kanthor e superei o guardião do andar 10. Após ficar sem ouro, despachei 12 uvas e amanheci com 624. Depois da recuperação e da compra de cinco poções, adquiri e equipei o machado de pedra negra por 35, passando de 375 a 340 moedas. [Métricas da campanha](resumo-partida.json)"
report=load('RELATORIO.md').replace('RESUMO_DA_RUN',summary)
if '[Veios testados]' not in report:report=report.replace('| Interface e persistência |','| Mineração e deuses | Extraí os 14 tipos de veio com a picareta do grau correspondente em bancada. Cataloguei 11 marcas. As regressões também cobriram altar, remessa, esquiva, armadilha e convergência. Há sete biomas regulares e dois destinos finais na caverna. [Veios testados](mineracao.csv) · [Marcas](marcas.csv) |\n| Interface e persistência |')
(p/'RELATORIO.md').write_text(report,encoding='utf8')
cat=load('catalogo.html')
pat=r'(<script type="application/json" id="data">)(.*?)(</script>)'
m=re.search(pat,cat,re.S);data=json.loads(m[2])
for f,title in [('mineracao.csv','Mineração'),('marcas.csv','Marcas dos deuses')]:
 with (p/f).open(encoding='utf-8-sig',newline='') as src:
  rows=csv.reader(src,delimiter=';');data[title]={'cols':next(rows),'rows':list(rows)}
cat=cat[:m.start(2)]+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+cat[m.end(2):]
(p/'catalogo.html').write_text(cat,encoding='utf8')
def inline(v):
 v=html.escape(v);anchors={'catalogo.html':'#buscar','itens-e-habilidades.md':'#itens','vale-relatorio.md':'#vale','criaturas-e-chefes.md':'#criaturas','fable-parecer.md':'#fable'}
 def link(m):
  label,url=m.groups()
  return '<a href="'+anchors[url]+'">'+label+'</a>' if url in anchors else label
 v=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',link,v)
 v=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',v)
 return re.sub(r'`([^`]+)`',r'<code>\1</code>',v)
def article(text):
 out=[];heads=[]
 for line in text.splitlines():
  z=line.strip()
  if not z:continue
  if z.startswith('|'):
   row=[v.strip() for v in z.strip('|').split('|')]
   if not heads:heads=row;continue
   if all(re.fullmatch(r'[-: ]+',v) for v in row):continue
   out.append('<section class="finding"><h4>'+inline(row[0])+'</h4>'+''.join('<p><b>'+inline(k)+'</b> '+inline(v)+'</p>' for k,v in zip(heads[1:],row[1:]))+'</section>');continue
  heads=[]
  if z.startswith('#'):
   n=min(4,1+len(z)-len(z.lstrip('#')));out.append(f'<h{n}>'+inline(z.lstrip('# '))+f'</h{n}>')
  else:out.append('<p>'+inline(z)+'</p>')
 return ''.join(out)
content='<nav><a href="#analise">Análise</a><a href="#detalhes">Por sistema</a><a href="#buscar">Buscar nas fichas</a></nav><article id="analise">'+article(report)+'</article>'
for name,cap in [('andar-11.webp','Floresta Subterrânea na campanha principal'),('colheita.webp','Colheita na fazenda da campanha principal')]:
 content+='<figure><img alt="'+cap+'" src="data:image/webp;base64,'+base64.b64encode((p/name).read_bytes()).decode()+'"><figcaption>'+cap+'</figcaption></figure>'
content+='<h2 id="detalhes">Análise por sistema</h2>'
for key,label,file in [('itens','Itens e habilidades','itens-e-habilidades.md'),('criaturas','Criaturas e chefes','criaturas-e-chefes.md'),('vale','Fazenda, moradores e cidade','vale-relatorio.md'),('fable','Revisão com Fable','fable-parecer.md')]:
 content+='<details id="'+key+'"><summary>'+label+'</summary>'+article(load(file))+'</details>'
style='<style>a{color:#b7e7ce}p,code{overflow-wrap:anywhere}figure{margin:14px 0}figure img{width:100%;height:auto}.finding{background:#22332d;padding:10px 14px;margin:10px 0;border-left:3px solid #9ebda6}.finding h4,.finding p{margin:.45em 0}nav{flex-wrap:wrap}figcaption{color:#bdcfc4}</style>'
cut=cat.index('<header>');cat=cat[:cut]+style+content+'<h2 id="buscar">Buscar nas fichas</h2>'+cat[cat.index('<label>Grupo',cut):]
cat=cat.replace('</html>',"<script>addEventListener('hashchange',()=>{const el=document.getElementById(location.hash.slice(1));if(el?.tagName==='DETAILS')el.open=true;});</script></html>")
(p/'playtest-completo.html').write_text(cat,encoding='utf8');print(stats)
