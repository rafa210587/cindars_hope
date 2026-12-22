// Ferramenta de leitura. Cada aba usa os IDs do protótipo. Os resumos editoriais são sinalizados.
(()=>{
'use strict';
const D=AldeiaDados,R=RelacoesMoradores,C=CenasMoradores,M=EncontrosMoradores,J=EscolhasOficios;
const main=document.querySelector('main'),nav=document.querySelector('nav');
const people=Object.keys(D.birthdays).sort(),network=[...new Set(R.lacos.flatMap(l=>l.slice(0,2)))].sort();
const name=id=>id==='npc_vaalara_wanderer_01'?'Peregrino':D.people[id]?.name||id;
const short=id=>({npc_alaric:'Alaric',npc_velorin:'Velorin',npc_corvus:'Corvus'})[id]||name(id).split(' ')[0];
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const pos=n=>n>0?'+'+n:String(n);
const btn=(id,label,on=false)=>`<button data-go="${esc(id)}" class="${on?'on':''}" aria-pressed="${on}">${esc(label)}</button>`;
const box=(id,heading,body,cls='')=>`<article class="box ${cls}" id="${id}"><small>${esc(heading)}</small>${body}</article>`;
const paragraph=s=>'<p>'+esc(s)+'</p>';
const intro=(title,blurb)=>'<h2>'+esc(title)+'</h2><p class="intro">'+esc(blurb)+'</p>';
const tabs={trama:'Teia da Fonte',segredos:'Segredos',dilemas:'Dilemas',oficios:'Escolhas',comparar:'Comparar',resgate:'Resgate',rede:'Vínculos',pedidos:'Pedidos',campanha:'Campanha',balanco:'Consequências'};
const quests=who=>C.ids.filter(k=>k.startsWith('sq_'+who.slice(4)+'_')||k.startsWith('trust_'+who+'_')).sort();
const stat=(title,n)=>n?`<span class="stat ${n<0?'minus':title==='Ouro'?'coin':''}">${title} ${pos(n)}</span>`:'';
const changes=delta=>(delta||[]).map((n,i)=>stat(['Confiança','Respeito','Mágoa','Ouro'][i],n)).join('');
const roots=Object.keys(J.effects).filter(key=>!key.includes('_'));
const arcs=roots.map(key=>{
  const who=J.scenes[key][0];
  const prior=quests(who).flatMap(q=>C.get(q).choices.map(c=>{
    const mock={day:1,village:{flags:Object.fromEntries(c.flags.map(f=>[f,true])),chainLog:{[q]:{done:true}}}};
    if(J.next(mock,who)!==key)return;
    return {q,c,prompt:J.prompt(mock.village,key)[0]};
  }).filter(Boolean));
  const paths=Object.keys(J.effects[key]);
  return {key,who,prior,paths,peer:J.scenes[key+'_'+paths[0]][0]};
});
const outcomes=arcs.flatMap(a=>a.paths.flatMap(p=>{
  const f=a.key+'_'+p;
  return Object.keys(J.effects[f]).map(o=>({a,p,f,o,first:J.effects[a.key][p],second:J.effects[f][o],echo:J.echo[p+'_'+o]}));
}));
document.querySelector('#counts').textContent=people.length+' moradores  ·  '+R.lacos.length+' vínculos  ·  '+C.ids.length+' cenas  ·  '+M.scenes.length+' encontros';
let edges=[];
function chart(cols,links,style=''){
  edges=links;
  return '<div class="flow '+style+'"><svg aria-hidden="true"></svg>'+cols.map(c=>'<section>'+c+'</section>').join('')+'</div>';
}
function draw(){
  const svg=main.querySelector('svg');if(!svg||!svg.clientWidth)return;
  const b=svg.getBoundingClientRect();
  svg.innerHTML='<defs><marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path fill="#85bfb6" d="M0 0L6 3L0 6Z"/></marker></defs>'+edges.map(([from,to])=>{
    const a=document.getElementById(from).getBoundingClientRect(),z=document.getElementById(to).getBoundingClientRect();
    const x=a.right-b.left,y=a.top+a.height/2-b.top,u=z.left-b.left-2,v=z.top+z.height/2-b.top,m=(x+u)/2;
    return `<path d="M${x} ${y} C${m} ${y},${m} ${v},${u} ${v}" stroke="#85bfb6" fill="none" stroke-width="1.6" marker-end="url(#tip)"/>`;
  }).join('');
}
function menu(tab,ids,current){
  return '<div class="strip">'+ids.map(i=>btn(tab+'/'+i,short(i),i===current)).join('')+'</div>';
}
function jobs(id,prior,path,ending){
  const a=arcs.find(a=>a.who===id)||arcs.find(a=>a.key==='tracks'),{key,who,peer,paths}=a;
  const first=a.prior.find(x=>x.c.id===prior)||a.prior[0],p=paths.includes(path)?path:paths.at(-1),f=key+'_'+p;
  const next=J.scenes[f],options=Object.keys(next[3]),o=options.includes(ending)?ending:options[0];
  const memory=p+'_'+o,delta=J.effects[key][p],second=J.effects[f][o];
  const jump='oficios/'+who+'/'+first.c.id+'/';
  const gold=(delta[3]||0)+(second[3]||0);
  return menu('oficios',arcs.map(a=>a.who),who)+
    '<div class="row"><small>Decisão anterior</small>'+a.prior.map(x=>btn('oficios/'+who+'/'+x.c.id+'/'+p+'/'+o,x.c.label.pt,x===first)).join('')+'</div>'+
    chart([
      box('start','01　·　'+short(who),'<h3>'+esc(first.prompt)+'</h3>'+paths.map(k=>btn(jump+k,J.scenes[key][3][k][0][0],k===p)).join('')+paragraph(J.scenes[key][3][p][1][0])+changes(delta),'root'),
      box('middle','02　·　'+short(peer)+'　/　outro dia','<h3>'+esc(next[2][0])+'</h3>'+options.map(k=>btn(jump+p+'/'+k,next[3][k][0][0],k===o)).join('')+paragraph(next[3][o][1][0])+changes(second)),
      box('last','03　·　'+short(who)+'　/　outro dia','<h3>“'+esc(J.scenes[key+'_return'][3][memory][1][0])+'”</h3>'+changes(J.echo[memory])+'<p>Saldo da rota　<strong>'+gold+' de ouro</strong></p><code>'+key+' → '+p+' → '+o+'</code>','end')
    ],[['start','middle'],['middle','last']])+
    '<div class="row">'+btn('pedidos/'+who+'/'+first.q,'Ver pedido anterior')+btn('rede/'+who,'Vínculos de '+short(who))+btn('comparar/'+who+'/'+p+'.'+o+'//'+first.c.id,'Comparar duas rotas')+btn('balanco/'+who,'Ver os seis desfechos')+'</div>'+
    '<p class="dim">Selecione as falas para seguir outra rota. Cada coluna mostra a variação prevista para aquela pessoa antes dos limites de 0 a 100. O saldo exclui a recompensa do pedido anterior. As duas etapas seguintes ficam disponíveis em dias posteriores, sem prazo.</p>';
}
function meeting(q){
  const phase=['Antes da Água','Investigação','Fase tardia'][q.phase];
  const when=q.request?phase+' em diante':phase;
  return box('event-'+q.id,when+' · '+q.hour+'h','<h3>'+esc(q.where[0])+'</h3>'+paragraph(q.present.map(short).join(' · '))+
    paragraph((q.id==='ingressos'?'Lembrança · ':'')+'“'+FalasEncontros[q.id].lines[0][1]+'”')+'<code>'+q.id+'</code>'+
    (q.request?btn('pedidos/'+q.request.replace(/^(sq_|trust_npc_)/,'npc_').slice(0,-2)+'/'+q.request,'Pedido · '+C.get(q.request).choices.find(c=>c.id===q.choice).label.pt):'')+
    (['pedra','ingressos'].includes(q.id)?paragraph('Exige a perda confirmada de Liora.'):''));
}
function ties(id){
  const who=network.includes(id)?id:'npc_tovin',links=[],peers=new Set();
  const side=incoming=>R.lacos.filter(l=>l[incoming?1:0]===who).map(([a,b,layer,n,desc],i)=>{
    const target=incoming?a:b,node=(incoming?'in':'out')+i;
    peers.add(target);links.push(incoming?[node,'person']:['person',node]);
    return box(node,R.camadas[layer]+' · '+pos(n),'<strong>'+short(a)+' → '+short(b)+'</strong>'+paragraph(desc)+btn('rede/'+target,'Seguir '+short(target)));
  }).join('')||'<p class="dim">Sem vínculo nesta direção.</p>';
  const left=side(true),right=side(false),arc=arcs.find(a=>a.who===who||a.peer===who);
  const mid=box('person','Pessoa em foco','<h2>'+esc(name(who))+'</h2>'+paragraph(peers.size+' conexões distintas')+
    (quests(who).length?btn('pedidos/'+who,'Abrir pedidos')+secretLink(who.slice(4)):'')+(arc?btn('oficios/'+arc.who,'Seguir o arco de '+short(arc.who)):''),'root');
  const events=M.scenes.filter(q=>q.cast.includes(who));
  return menu('rede',network,who)+paragraph('A seta parte de quem sente ou guarda o vínculo. A força de −3 a +3 pertence à relação entre os moradores. O Peregrino é um contato externo aos 28.')+
    chart([left,mid,right],links)+'<h2>Encontros com '+short(who)+' · '+events.length+'</h2><div class="grid">'+events.map(meeting).join('')+'</div>';
}
function requests(id,quest){
  const who=people.includes(id)?id:'npc_tovin',keys=quests(who),q=keys.includes(quest)?quest:keys.at(-1),scene=C.get(q);
  const arc=arcs.find(a=>a.prior.some(x=>x.q===q)),links=[];
  const branches=scene.choices.map((c,i)=>{
    links.push(['request','answer'+i],['answer'+i,'result'+i]);
    const events=M.scenes.filter(m=>m.request===q&&m.choice===c.id);
    return [box('answer'+i,'Escolha '+(i+1),'<h3>'+esc(c.label.pt)+'</h3>'+paragraph(c.result.pt)),
      box('result'+i,'Escolha '+(i+1)+' · amizade direta',Object.entries(c.friend||{}).map(([id,n])=>stat(short(id),n)).join('')+
      '<p><code>'+c.flags.join(' · ')+'</code></p>'+events.map(meeting).join('')+(arc?btn('oficios/'+who+'/'+c.id,'Continuar com '+short(arc.peer)):''),
      'end')];
  });
  const req=D.chains.find(r=>r.id===q);
  return menu('pedidos',people,who)+'<div class="row">'+keys.map(k=>btn('pedidos/'+who+'/'+k,'Pedido '+k.at(-1),q===k)).join('')+btn('rede/'+who,'Vínculos')+'</div>'+
    chart([box('request',name(who),'<code>'+q+'</code><h3>'+esc(scene.text.pt)+'</h3>'+paragraph(scene.hint?.pt||'')+
      (req?paragraph('Nível '+req.level+(req.act?' · Ato '+req.act:'')+' · '+req.gold+' ouro base'):'')+
      (scene.when?paragraph('Há uma condição adicional de cena.'):'') ,'root'),
      branches.map(r=>r[0]).join(''),branches.map(r=>r[1]).join('')],links,'request-flow')+
    '<p class="dim">As colunas alinham escolhas e efeitos na mesma ordem. Os códigos identificam o que fica gravado. A tela exibe efeitos diretos e encontros associados à escolha. Reações indiretas, rotinas e bloqueios dependem da partida.</p>';
}
function balance(id){
  const rows=outcomes.filter(r=>!arcs.some(a=>a.who===id)||r.a.who===id);
  const paid=rows.filter(r=>r.first[3]),hurt=paid.filter(r=>r.first[2]>0);
  return '<div class="row">'+btn('balanco','Todos',!id)+menu('balanco',arcs.map(a=>a.who),id)+'</div>'+
    intro(rows.length+' desfechos de diálogo',paid.length+' passam por um pagamento inicial. Em '+hurt.length+' desses caminhos, a primeira pessoa também guarda mágoa. Compare o respeito que pode surgir depois. Os dois antecedentes de cada história mudam a abertura e convergem nas mesmas opções.')+
    '<div class="scroll"><table><thead><tr><th>Morador</th><th>Primeira decisão</th><th>Segunda decisão</th><th>Ouro total</th><th>Retorno ao primeiro morador¹</th></tr></thead><tbody>'+
    rows.map(({a,p,f,o,first,second,echo})=>'<tr><td>'+short(a.who)+'</td><td>'+esc(J.scenes[a.key][3][p][0][0])+'</td><td>'+btn('oficios/'+a.who+'/'+a.prior[0].c.id+'/'+p+'/'+o,short(a.peer)+' · '+J.scenes[f][3][o][0][0])+'</td><td>'+(stat('Ouro',(first[3]||0)+(second[3]||0))||'0')+'</td><td>'+changes(first.slice(0,3).map((v,i)=>v+(echo?.[i]||0)))+'</td></tr>').join('')+
    '</tbody></table></div><p class="dim">¹ Soma das alterações iniciais e do reencontro, sem os limites de 0 a 100 ou outras interações. A mágoa cresce com sinal positivo. Clique na segunda decisão para abrir a rota e conferir a reação do intermediário.</p>';
}
// As duas rotas compartilham o mesmo pedido inicial. Cada ator recebe apenas os efeitos que vivenciou.
function compare(id,one,two,prior){
  const a=arcs.find(a=>a.who===id)||arcs.find(a=>a.key==='tracks');
  const rows=outcomes.filter(r=>r.a===a);
  const code=r=>r.p+'.'+r.o;
  const routeA=rows.find(r=>code(r)===one)||rows[0];
  const routeB=rows.find(r=>code(r)===two)||rows.find(r=>r.first[3]&&r.p!==routeA.p)||rows[0];
  const start=a.prior.find(x=>x.c.id===prior)||a.prior[0];
  const link=(x,y,pre=start)=>['comparar',a.who,code(x),code(y),pre.c.id].join('/');
  const both=[routeA,routeB],names=[short(a.who),short(a.peer)];
  const gold=r=>(r.first[3]||0)+(r.second[3]||0);
  const totals=r=>r.first.slice(0,3).map((n,i)=>n+(r.echo?.[i]||0));
  const card=(r,i)=>{
    const go=row=>i?link(routeA,row):link(row,routeB);
    const prompts=a.paths.map(p=>btn(go(rows.find(x=>x.p===p&&(r.p!==p||r.o===x.o))),J.scenes[a.key][3][p][0][0],r.p===p)).join('');
    const replies=rows.filter(x=>x.p===r.p).map(x=>btn(go(x),J.scenes[x.f][3][x.o][0][0],x===r)).join('');
    return '<section class="box route"><div class="row"><small>Rota '+(i?'B':'A')+'</small><strong>'+gold(r)+' de ouro</strong></div>'+
      '<h3>1 · '+names[0]+'</h3><div class="strip">'+prompts+'</div>'+
      '<h3>2 · '+names[1]+'</h3><div class="strip">'+replies+'</div>'+
      '<blockquote><small>Reencontro · '+names[0]+'</small>“'+esc(J.scenes[a.key+'_return'][3][r.p+'_'+r.o][1][0])+'”</blockquote>'+
      btn(['oficios',a.who,start.c.id,r.p,r.o].join('/'),'Ler a conversa completa')+'</section>';
  };
  const compareLine=(label,x,y)=>{
    const diff=y-x;
    return '<div class="meterRow"><span>'+esc(label)+'</span><b>'+pos(x)+'</b><b>'+pos(y)+'</b><span class="diff">'+(diff?pos(diff):'＝')+'</span></div>';
  };
  const indicators=names.map((person,i)=>{
    const [left,right]=both.map(r=>i?r.second:totals(r));
    return '<div class="box"><div class="meterRow"><strong>'+person+'</strong><b>A</b><b>B</b><small>B − A</small></div>'+
      ['Confiança','Respeito','Mágoa'].map((label,k)=>compareLine(label,left[k],right[k])).join('')+'</div>';
  }).join('');
  const gain=gold(routeB)-gold(routeA);
  return menu('comparar',arcs.map(x=>x.who),a.who)+
    '<div class="row"><small>Mesmo ponto de partida</small>'+a.prior.map(x=>btn(link(routeA,routeB,x),x.c.label.pt,x===start)).join('')+'</div>'+
    '<p class="dim">'+esc(start.prompt)+'</p><div class="pair">'+both.map(card).join('')+'</div>'+
    '<div class="row"><h2>'+(routeA===routeB?'As rotas coincidem':gain?'A rota B rende '+Math.abs(gain)+' de ouro a '+(gain>0?'mais':'menos'):'O saldo em ouro é igual')+'</h2>'+btn(link(routeB,routeA),'Inverter A e B')+'</div>'+
    '<div class="pair">'+indicators+'</div><p class="dim">A primeira pessoa acumula a escolha e o reencontro. A segunda reage ao que recebe. A última coluna mostra quanto muda ao trocar A por B. Mágoa positiva indica mais ressentimento. Valores anteriores aos limites de 0 a 100, sem recompensa do pedido.</p>';
}
// A divisão em trechos segue ENREDO.md. O identificador de uma missão não determina o ato narrativo.
const beats=[
 ['Prólogo','A doação','A escritura de Mara confirma uma doação. Faltam a certidão de óbito e a explicação para as botas de Dário.','Pip leva o jogador a Sylveth. A ficha do lote cai da mochila.','mara','pip','mq_act1_00'],
 ['Água','A primeira volta','Maelor pede que se contem as luas no céu e na água. O sino de Brumdar tem um segundo cabo.','Preservar o cabo permite ouvir as batidas. Se cortado, a marca de Bento continua na peça.','maelor','brumdar','mq_act1_01_fonte_adormecida'],
 ['Memória','Uma partida sem testemunhas','O lacre do aviso coincide com a falha dos recibos. Mara corrige o paradeiro de Dário. Orlan reconhece o professor.','A rota das pedras aponta para a loja de Sethra. A liderança só será confirmada na cripta.','tovin','orlan','mq_act2_01_records_of_silver'],
 ['Vida','A página e a escritura','Alaric encontra a página. A assinatura do protagonista está na lista de Corvus. A escritura liga Mara a Lina.','A revelação de Sethra na cripta independe dos pedidos de Yael. As provas essenciais ficam no caminho principal.','corvus','yael','mq_act3_01_blackstone_ledger'],
 ['Crise','Duas equipes','Antes do andar 95, Savra avisa quem está em risco. O jogador pode voltar aos preparativos.','Hund e Sael reconstroem a rota da válvula. Um amigo pode reconhecer uma voz no arquivo. O tempo na fazenda não decide a perda.','savra','hund','mq_act4_01_litany_complete'],
 ['Esperança','A última testemunha','O rangido da maca devolve a ordem do professor. Sethra e Yael precisam uma da outra para abrir o armário.','Mesmo quem estende a mão a Nyx pode chamar por ajuda. A cidade responde antes da decisão sobre o Arco.','tibbet','liora','mq_act4_04_broken_remembrance']
];
function chapter(n){
  const [title,headline,premise,consequence,first,other,start]=beats[n];
  const i=D.story.findIndex(q=>q.id===start),j=beats[n+1]?D.story.findIndex(q=>q.id===beats[n+1][6]):D.story.length;
  const cards=D.story.slice(i,j).map(q=>'<article><small>'+(q.depth?'Andar '+q.depth:'Missão')+'</small><h3>'+esc(q.name)+'</h3><code>'+q.id+'</code></article>').join('');
  return '<div class="row">'+beats.map(([name],i)=>btn('campanha/'+i,name,n===i)).join('')+'</div>'+
    '<div class="pair"><section class="box"><small>Enredo · '+title+'</small><h2>'+headline+'</h2>'+paragraph(premise)+paragraph(consequence)+
    '<div class="strip">'+secretLink(first)+secretLink(other)+(n?btn('trama/'+(actors[first]?first:'corvus')+'/'+(n-1),'Ver a teia'):'')+'</div></section>'+
    '<section class="box"><small>Catálogo do protótipo · ordem dos registros</small><div class="missions">'+cards+'</div></section></div>'+
    (n===4||n===5?'<aside class="box root"><strong>Continuidade a revisar · O Carcereiro</strong>'+paragraph('No enredo, o Carcereiro guarda o andar 100 e o Arquivista ocupa o 101. No protótipo, a missão O Carcereiro pede a derrota do Arauto do Vazio no andar 90. O nome da missão não comprova que o confronto do enredo já aconteceu.')+'</aside>':'');
}
function rescue(partner,water,proof,ending){
  const people={none:'Sem parceiro exposto',liora:'Liora',thalindra:'Thalindra',other:'Outro parceiro'};
  const who=Object.hasOwn(people,partner)?partner:'liora',withPartner=who!=='none';
  const valve=water!=='0',archive=proof!=='0',end=['protect','seal','use'].includes(ending)?ending:'seal';
  const go=(p=who,v=valve,a=archive,e=end)=>['resgate',p,+v,+a,e].join('/');
  const risks=[...(!valve?['Pip']:[]),...(withPartner&&!archive?[who==='other'?'parceiro':people[who]]:[])];
  const safe=risks.length?'Em risco · '+risks.join(' e '):withPartner?'É possível salvar os dois':'A frente de Pip está preparada';
  const consequence=end==='seal'?(who==='liora'&&!archive?'Se Liora morrer, Gruta assume o segundo verso ao lado de Mara. Se sobreviver, Liora canta.':'Mara e Liora cantam juntas, com o Arco em silêncio.') :
    end==='protect'?'Mara abre a horta. Orlan põe em circulação o livro de Iria com os peixes e as lacunas.':'A Fonte recebe parte do Arco purificado. Mara avalia o pedido de alguém que quer vender a infância.';
  return '<div class="row">'+btn('campanha/4','← Voltar à campanha')+'<span class="tag">Simulação editorial · andar 95 até a Vigília</span></div>'+
    intro('Quem está em risco?', 'Explore os preparativos e o final em separado. A simulação indica riscos previstos no roteiro e não determina mortes nem altera o save.')+
    '<div class="strip">'+Object.entries(people).map(([id,label])=>btn(go(id),label,who===id)).join('')+'</div>'+
    chart([box('brief','Antes da descarga','<h3>Savra avisa quem está em perigo</h3>'+paragraph('Mesmo depois do inverno, o jogador pode voltar à cidade e preparar as equipes.'),'root'),
      box('wheel','Equipe da válvula','<h3>Isolar o ramal de Pip</h3>'+paragraph('Mapa de Bento, horas de Nela, marés de Sael e roda consertada. Hund opera a roda.')+btn(go(who,!valve),valve?'✓ Preparada · retirar equipe':'Preparar a válvula',valve))+
      box('voice','Equipe do arquivo','<h3>'+(withPartner?'Separar as vozes':'Sem exposição conjugal')+'</h3>'+paragraph(!withPartner?'A amizade de Liora continua relevante. Neste recorte ela sobrevive fora da rota de perda do casal.':who==='thalindra'?'Mara abre o arquivo com outra testemunha. Thalindra não pode salvar a si mesma.':'Thalindra usa os originais. Uma memória vivida ou um amigo identifica a voz.')+
      (withPartner?btn(go(who,valve,!archive),archive?'✓ Preparada · retirar equipe':'Preparar o arquivo',archive):'')),
      box('risk','Andares 96–99','<h3>'+safe+'</h3>'+paragraph(!valve?'Se Pip morrer, Hund leva a mochila à fazenda.':withPartner&&!archive?'Se o parceiro morrer e Pip sobreviver, o menino organiza a escala de visitas.':'A proteção vem dos preparativos. O estado civil não concede imunidade.')+btn(go(who,true,true),'Preparar todas as frentes'),'end')],
      [['brief','wheel'],['wheel','risk'],...(withPartner?[['brief','voice'],['voice','risk']]:[])])+
    '<div class="row"><small>Depois do Arquivista</small>'+['Proteger','Selar','Usar'].map((label,i)=>{const k=['protect','seal','use'][i];return btn(go(who,valve,archive,k),label,k===end)}).join('')+'</div>'+
    box('vigil','Próxima Vigília',paragraph(consequence)+paragraph('O retorno básico permanece. Iria, Nela, Bento e Lina continuam mortos.'))+'<div class="row">'+btn('campanha/5','Ver o Ato IV')+'</div>';
}
function campaign(page){
  const selected=/^[0-5]$/.test(page)?Number(page):4;
  const s={village:{quests:{}}};
  const track=RitmoCampanha.stages.map(([floor,title,,,end],i)=>{
    const day=RitmoCampanha.due(s,i);s.village.quests[end]={finishedDay:day};
    return box('m'+i,'Andar '+floor,'<h3>'+title+'</h3>'+paragraph('Dia '+day+' ou depois'));
  });
  const origin=box('begin','Prólogo','<h3>Chegada</h3>'+paragraph('Dia 1'),'root');
  const final=box('last','Andares 100–101','<h3>Esperança</h3>'+paragraph('Decisão final'),'end');
  return intro('Passagem do tempo','Mínimos teóricos para uma partida nova com prólogo concluído no dia 1. O protótipo exige também a missão anterior. Concluir um marco tarde desloca o seguinte. O intervalo de 28 dias vale até o andar 95.')+
    '<div class="track">'+[origin,...track,final].join('<b>→</b>')+'</div>'+
    chapter(selected)+'<div class="row">'+btn('resgate','Simular a crise e comparar finais')+'</div>'+
    intro('Crise familiar · desenho do enredo','Resumo editorial de ENREDO.md. As frentes podem ocorrer juntas. Este diagrama não comprova a implementação dos resgates ou dos epílogos.')+
    chart([box('alarm','Antes da descarga','<h3>Savra identifica quem corre risco</h3>'+paragraph('Rever os preparativos antes de confirmar. A passagem dos dias na fazenda não decide a perda.'),'root'),
      box('valve','Pip · válvula','<h3>Isolar o ramal</h3>'+paragraph('Mapa de Bento, horas de Nela e marés de Sael. Hund pode reconstruir a rota com Sael e operar a roda consertada.')+btn('pedidos/npc_pip','Pedidos de Pip'))+
      box('archive','Parceiro em risco · arquivo','<h3>Separar as vozes</h3>'+paragraph('Originais de Thalindra e uma memória ou testemunha. Mara assume o arquivo se Thalindra estiver em risco.')+btn('rede/npc_thalindra','Vínculos de Thalindra')),
      box('risk','Resultado das duas frentes','<h3>Quem volta para casa?</h3>'+paragraph('As duas equipes preparadas podem salvar ambos. Cada frente desprotegida deixa uma pessoa em risco. Sem parceiro exposto, não há perda conjugal a resolver.'),'end')],[['alarm','valve'],['alarm','archive'],['valve','risk'],['archive','risk']])+
    '<div class="grid">'+box('protect','Final · Proteger','Mara abre a horta. Orlan preserva as lacunas do livro de Iria.')+box('seal','Final · Selar','O Arco se cala. Se Liora morreu, Gruta assume o segundo verso.')+box('use','Final · Usar','Escutas consentidas tornam-se possíveis. Mara enfrenta o pedido de alguém que quer vender a infância.')+'</div>'+
    intro('Relações pessoais · resumo editorial','Rotas do piloto em historias-vaalara.js. Estes resumos mostram os pontos de decisão e omitem as falas intermediárias.')+
    '<div class="grid">'+box('pip','Pip · pertencimento','Encomenda → dar a mão ou guardar a mochila → reencontro → depois da carta, escolher a porteira ou a mesa → ler a resposta.'+btn('pedidos/npc_pip/sq_pip_1','Encomenda'))+
    box('tib','Tibbet · confiança','Sacristia → preservar a confiança e cuidar das flores ou expor o segredo → respeitar o silêncio ou corrigir com Corvus → reencontro sem recuperar a chave.'+btn('pedidos/npc_tibbet','Sacristia'))+
    box('lio','Liora · vínculo','Canção → amizade, adiamento ou encontro → namoro opcional → compromisso → votos. Na crise, até um amigo pode recordar um gesto vivido.'+btn('pedidos/npc_liora/sq_liora_1','Canção'))+'</div>';
}
const {periods,secrets,actors,links,conflicts}=TramaVaalara;
let graph;
const actorName=id=>actors[id]?.[3]||short('npc_'+id);
const secretLink=id=>secrets[id]?btn('segredos/'+id,'Segredo de '+actorName(id)):'';
function plot(focus='sethra',stage='4'){
  const phase=/^[0-4]$/.test(stage)?Number(stage):4;
  const visible=links.filter(x=>x[2]<=phase),ids=new Set(visible.flatMap(l=>l.slice(0,2)));
  if(!ids.has(focus))focus=visible[0][0];
  return '<div class="row"><small>Revelações até</small>'+periods.map((t,i)=>btn('trama/'+focus+'/'+i,t,phase===i)).join('')+'</div>'+
    '<div class="workspace"><div class="plotbox"><div class="row controls"><small>Disputa pela Fonte</small><button id="fit">Enquadrar</button><button id="zoomIn" aria-label="Aproximar">+</button><button id="zoomOut" aria-label="Afastar">−</button><button id="savegraph">Salvar PNG</button></div>'+
    '<div id="graph" data-focus="'+focus+'" data-phase="'+phase+'" role="group" aria-label="Grafo interativo. A lista de pessoas abaixo também permite navegar."></div>'+
    '<div class="dim legend"><span>● Interesses em conflito</span>　<span>● Testemunhas e envolvidos</span>　◆ Lugares e mecanismos</div></div><aside id="inspector"></aside></div>'+
    '<div class="strip maplinks">'+[...ids].map(id=>btn('trama/'+id+'/'+phase,actorName(id),id===focus)).join('')+'</div>'+
    '<p class="dim">Mapa editorial do enredo, com spoilers. O filtro acumula pistas por etapa. Uma seta pode representar um documento ou uma influência, sem contato pessoal. O painel explica a verdade de autoria, inclusive revelações futuras. Arraste os nomes para reorganizar a vista.</p>';
}
function mount(){
  const el=document.getElementById('graph');
  if(!el)return;
  const phase=+el.dataset.phase,focus=el.dataset.focus;
  const visible=links.filter(x=>x[2]<=phase),ids=[...new Set(visible.flatMap(l=>l.slice(0,2)))];
  const palette={poder:['#58332e','#ffa67f'],pista:['#193f40','#8ce1cf'],lugar:['#453c29','#fed792']};
  // Corredores entre as fileiras para ligações que atravessam outros nós.
  const bends={'sethra-vaelrion':[[400,283],[400,135]],'dario-fonte':[[-50,220],[-50,629],[454,629]],'arquivo-arco':[[464,455],[464,336]],'corvus-sethra':[[198,143],[198,290]]};
  function segments(source,target,via){
    const [x,y]=actors[source],dx=actors[target][0]-x,dy=actors[target][1]-y,length=Math.hypot(dx,dy);
    return {
      weights:via.map(([a,b])=>((a-x)*dx+(b-y)*dy)/(length*length)),
      distances:via.map(([a,b])=>((b-y)*dx-(a-x)*dy)/length)
    };
  }
  function inspect(id,edgeIndex){
    const [,,,label,kind,goal,clue]=actors[id],d=conflicts.find(x=>x[0]===id);
    const near=visible.filter(l=>l[0]===id||l[1]===id);
    const relation=i=>{
      const l=visible[i];
      return '<button class="relation" data-side="'+(l[0]===id?l[1]:l[0])+'"><b>'+actorName(l[0])+' → '+actorName(l[1])+'</b><br>'+esc(l[4])+'</button>';
    };
    const link=visible[edgeIndex];
    document.querySelector('#inspector').innerHTML='<small>'+(link?'Elo · '+periods[link[2]]:kind==='poder'?'Interesse em conflito':'Papel na história')+'</small><h2>'+label+'</h2>'+paragraph(goal)+
      (link?relation(edgeIndex):paragraph(clue))+'<div class="strip">'+secretLink(id)+(d?btn('dilemas/'+id,'Dilema proposto'):'')+'</div><small>Conexões · '+near.length+'</small>'+near.filter(x=>x!==link).map(l=>relation(visible.indexOf(l))).join('');
    for(const b of document.querySelectorAll('[data-side]'))b.onclick=()=>select(b.dataset.side);
    document.querySelector('#inspector').scrollTop=0;
    for(const b of document.querySelectorAll('.maplinks button')){
      const current=b.dataset.go.split('/')[1]===id;
      b.setAttribute('aria-pressed',current);b.classList.toggle('on',current);
    }
  }
  function select(id,index){
    const active=graph.getElementById(id);
    graph.batch(()=>{
      graph.elements().removeClass('focus dimmed selected');
      graph.elements().difference(active.closedNeighborhood()).addClass('dimmed');
      active.addClass('focus');
      if(index!=null)graph.getElementById('edge'+index).addClass('selected');
    });
    inspect(id,index);
    history.replaceState(null,'','#trama/'+id+'/'+phase);
    for(const b of document.querySelectorAll('[data-go^="trama/"]'))if(!b.closest('.maplinks'))b.dataset.go='trama/'+id+'/'+b.dataset.go.split('/')[2];
  }
  graph=cytoscape({container:el,layout:{name:'preset',padding:22},minZoom:.15,maxZoom:3,wheelSensitivity:.25,boxSelectionEnabled:false,
    elements:[...ids.map(id=>{
      const [x,y,,label,type]=actors[id],[color,stroke]=palette[type];
      return {data:{id,label,color,stroke,type},position:{x,y}};
    }),...visible.map(([source,target,,label],i)=>{
      const b=bends[source+'-'+target];
      return {data:{source,target,label,id:'edge'+i,index:i,...(b?segments(source,target,b):{})},classes:b?'bent':actors[source][1]===actors[target][1]?'horizontal':''};
    })],
    style:[
      {selector:'node',style:{'background-color':'data(color)','border-color':'data(stroke)','border-width':2,shape:'round-rectangle',width:137,height:52,label:'data(label)',color:'#fff8ed','text-valign':'center','font-size':19,'font-weight':600,'font-family':'Segoe UI, sans-serif'}},
      {selector:'node[type="lugar"]',style:{shape:'hexagon'}},
      {selector:'edge',style:{width:2,'line-color':'#86bdb7','target-arrow-color':'#86bdb7','target-arrow-shape':'triangle','arrow-scale':1.15,'curve-style':'straight',label:'data(label)','text-wrap':'wrap','text-max-width':109,'text-background-color':'#102126','text-background-opacity':1,'text-background-padding':3,'font-size':15,'font-family':'Segoe UI, sans-serif',color:'#c5e2df'}},
      {selector:'edge.bent',style:{'curve-style':'round-segments','edge-distances':'node-position','segment-weights':e=>e.data('weights'),'segment-distances':e=>e.data('distances'),'segment-radii':28,'text-margin-y':-15}},
      {selector:'edge.horizontal',style:{'text-margin-y':-13}},
      {selector:'.dimmed',style:{opacity:.62}},
      {selector:'edge.dimmed',style:{'text-opacity':0}},
      {selector:'edge.selected',style:{width:4,'line-color':'#ffd18d','target-arrow-color':'#ffd18d'}},
      {selector:'node.focus',style:{'border-color':'#fff6df','border-width':4,'outline-width':5,'outline-color':'#ffca80','outline-opacity':.34}}
    ]});
  graph.on('tap','node',e=>select(e.target.id()));
  graph.on('tap','edge',e=>select(e.target.source().id(),e.target.data('index')));
  const fit=()=>{graph.resize();graph.fit(undefined,22)};
  document.querySelector('#fit').onclick=fit;
  for(const [action,scale] of [['zoomIn',1.3],['zoomOut',1/1.3]])document.getElementById(action).onclick=()=>graph.zoom({level:graph.zoom()*scale,renderedPosition:{x:graph.width()/2,y:graph.height()/2}});
  document.querySelector('#savegraph').onclick=()=>{
    const a=document.createElement('a');a.download='vaalara-'+periods[phase]+'.png';a.href=graph.png({full:true,scale:2,bg:'#102126'});a.click();
  };
  select(focus);fit();
  graph.on('resize',e=>{if(e.cy===graph)graph.fit(undefined,22);});
}
function knowledge(id){
  if(!Object.hasOwn(secrets,id))id='yael';
  const [origin,truth,knows,clue,question]=secrets[id],who='npc_'+id;
  const related=R.lacos.filter(([a,b,t])=>t==='segredo'&&(a===who||b===who));
  const description={E:'Enredo',P:'Proposta',F:'Ficha'}[origin];
  return '<div class="strip">'+people.map(i=>btn('segredos/'+i.slice(4),short(i),i===who)).join('')+'</div>'+
    '<div class="row"><h2>'+esc(name(who))+'</h2><span class="tag">'+description+' · origem na lore</span></div>'+
    chart([box('truth','01 · Segredo de autoria','<h3>'+esc(truth)+'</h3>','root'),box('knowledge','02 · Quem sabe o quê',paragraph(knows)),box('clue','03 · Pista para o jogador',paragraph(clue)+btn('pedidos/'+who,'Consultar os pedidos'),'end')],[['truth','knowledge'],['knowledge','clue']])+
    box('question','Pergunta de design','<h3>'+esc(question)+'</h3><div class="strip">'+btn('rede/'+who,'Ver vínculos')+(actors[id]?btn('trama/'+id+'/4','Seguir na trama'):'')+(conflicts.some(c=>c[0]===id)?btn('dilemas/'+id,'Comparar alternativas'):'')+'</div>')+
    '<div class="grid">'+related.map(([a,b,,n,t],i)=>box('link'+i,'Laço de segredo registrado',short(a)+' → '+short(b)+paragraph(t)+secretLink((a===who?b:a).slice(4)))).join('')+'</div>'+
    '<p class="dim">As 28 fichas resumem a seção “Segredos dos 28 moradores” de ENREDO.md. A origem classifica a informação no texto, mesmo se uma proposta já ganhou cena no protótipo. Só as relações explicitamente marcadas como segredo aparecem abaixo do dilema. Não há leitura de save.</p>';
}
function dilemmas(id){
  const [who,title,when,ask,options]=conflicts.find(r=>r[0]===id)||conflicts[0];
  return '<div class="row">'+conflicts.map(([k])=>btn('dilemas/'+k,actorName(k),k===who)).join('')+'</div><div class="tag">Propostas de roteiro · fora do jogo</div>'+
    intro(title,when)+chart([box('conflict','Decisão','<h3>'+esc(ask)+'</h3>'+btn('trama/'+who+'/4','Examinar a trama')+secretLink(who),'root'),
    options.map(([option,gain],i)=>box('option'+i,'Opção '+(i+1),'<h3>'+esc(option)+'</h3>'+paragraph(gain))).join(''),
    options.map(([,,cost],i)=>box('effect'+i,'Consequência '+(i+1),paragraph(cost),'end')).join('')],options.flatMap((_,i)=>[['conflict','option'+i],['option'+i,'effect'+i]]),'dilemma-flow')+
    '<p class="dim">Possibilidades para debate. A campanha mantém uma alternativa independente de romance ou amizade. Nenhuma dessas opções altera uma partida.</p>';
}

// Índice local derivado dos catálogos e dos textos editoriais.
const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function searchIndex(){
  const rows=[];
  function add(group,title,url,text){
    rows.push({group,title,url,text,match:plain([title,url,text].join(' '))});
  }
  for(const id of people){
    const k=id.slice(4);
    add('Segredo',name(id),'segredos/'+k,secrets[k].slice(1).join(' '));
    for(const key of quests(id)){
      const sc=C.get(key);
      add('Pedido',short(id)+' · '+key.at(-1),'pedidos/'+id+'/'+key,[sc.text.pt,...sc.choices.flatMap(c=>[c.label.pt,c.result.pt,...c.flags])].join(' '));
    }
  }
  for(const [id,a] of Object.entries(actors))add('Trama',a[3],'trama/'+id+'/4',a.slice(5).join(' '));
  for(const [a,b,,label,t] of links)add('Conexão',actorName(a)+' → '+actorName(b),'trama/'+a+'/4',label+' · '+t);
  for(const [k,title,when,ask,options] of conflicts)add('Proposta',actorName(k)+' · '+title,'dilemas/'+k,[when,ask,...options.flat()].join(' '));
  for(const [i,[label,title,t,echo,,,start]] of beats.entries()){
    const from=D.story.findIndex(q=>q.id===start),to=beats[i+1]?D.story.findIndex(q=>q.id===beats[i+1][6]):D.story.length;
    add('Campanha',label+' · '+title,'campanha/'+i,[t,echo,...D.story.slice(from,to).flatMap(q=>[q.name,q.id])].join(' '));
  }
  for(const {a,p,f,o} of outcomes)add('Rota',short(a.who)+' → '+short(a.peer),'oficios/'+a.who+'/'+a.prior[0].c.id+'/'+p+'/'+o,
    [J.scenes[a.key][3][p][0][0],J.scenes[f][3][o][0][0],J.scenes[a.key+'_return'][3][p+'_'+o][1][0]].join(' '));
  return rows;
}
const index=searchIndex(),field=document.querySelector('#query'),results=document.querySelector('#matches');
function search(){
  const terms=plain(field.value.trim()).split(/\s+/);
  results.hidden=!terms[0];
  if(results.hidden){results.innerHTML='';return;}
  const list=index.filter(r=>terms.every(t=>r.match.includes(t))).sort((a,b)=>Number(plain(b.title).includes(terms[0]))-Number(plain(a.title).includes(terms[0])));
  results.innerHTML='<div class="row"><small>'+list.length+' resultados</small><button id="dismiss">Fechar busca</button></div><div class="grid">'+list.map(r=>{
    const at=Math.max(0,plain(r.text).indexOf(terms[0])-32);
    return '<button class="match" data-go="'+r.url+'"><small>'+r.group+'</small><h3>'+esc(r.title)+'</h3>'+paragraph((at?'…':'')+r.text.slice(at,at+120)+(r.text.length>at+120?'…':''))+'</button>';
  }).join('')+'</div>';
}
function closeSearch(){field.value='';search();}
field.addEventListener('input',search);
document.querySelector('header').addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeSearch();field.focus();}
  if(e.key==='Enter'&&e.target===field)results.querySelector('.match')?.click();
});
document.querySelector('header').addEventListener('click',e=>{
  if(e.target.closest('#dismiss')){closeSearch();field.focus();}
});
function render(){
  if(graph){graph.destroy();graph=null;}
  const [route,...args]=location.hash.slice(1).split('/'),tab=Object.hasOwn(tabs,route)?route:'trama';
  nav.innerHTML=Object.entries(tabs).map(([k,v])=>btn(k,v,k===tab)).join('');
  main.dataset.tab=tab;
  edges=[];
  main.innerHTML=({comparar:compare,resgate:rescue,trama:plot,segredos:knowledge,dilemas:dilemmas,oficios:jobs,rede:ties,pedidos:requests,campanha:campaign,balanco:balance})[tab](...args);
  mount();draw();
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button[data-go]');if(!target)return;
  const hash=target.dataset.go;
  if(!results.hidden){closeSearch();window.scrollTo(0,0);}
  if(location.hash!=='#'+hash)location.hash=hash;
});
window.addEventListener('hashchange',()=>{
  const active=document.activeElement?.dataset?.go;
  const prev=main.dataset.tab;
  render();
  const match=[...document.querySelectorAll('button[data-go]')].find(b=>b.dataset.go===active&&b.classList.contains('on'));
  if(prev===main.dataset.tab&&!match&&['comparar','resgate','campanha'].includes(prev))return;
  if(match){
    match.focus({preventScroll:true});
    if(match.getBoundingClientRect().top<0||match.getBoundingClientRect().bottom>innerHeight)match.scrollIntoView({block:'center'});
  }else window.scrollTo(0,0);
});
new ResizeObserver(draw).observe(main);
render();
})();
