'use strict';
// Conferir os saves, além das ações anotadas durante as viagens.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('./agente.cjs');
const [raiz,saida,...sementes]=process.argv.slice(2);
if(!sementes.length||!saida)throw Error('Informe pasta, arquivo de saída e sementes');
const rotas=[];
function medirRitmo(dir,dia,atual=false){
  const ler=nome=>fs.readFileSync(path.join(dir,nome),'utf8');
  const r=JSON.parse(ler('resultado.json'));
  const linhas=ler('diario.txt').trim().split(/\r?\n/);
  const entregas=linhas.filter(l=>l.includes(' · quests:finish:mq_')).map(l=>{
    const [dia,andar,acao,,premio]=l.split(' · ');
    return {dia:+dia,andar:+andar,id:acao.slice('quests:finish:'.length),ouro:parseInt(premio,10)};
  });
  const cenasAto=linhas.filter(l=>/ · (Cena · |quests:council · )/.test(l)).map(l=>{
    const [dia,andar,tipo,nome]=l.split(' · ');
    return {dia:+dia,andar:+andar,id:tipo==='Cena'?nome:'council'};
  });
  if(process.env.PROTO_N20&&atual){
    assert.deepEqual(entregas.map(x=>[x.id,x.ouro]),AldeiaDados.story.map(q=>[q.id,q.gold]));
    let i=-1;
    for(const id of ['receipt','proof','rescue','tape','wheel','stretcher','mother','charge','bargain','council','book','custody','record','verse95','roll','lock','inscription','order','hope']){
      const indices=cenasAto.flatMap((x,j)=>x.id===id?[j]:[]);
      assert.ok(indices.length===1&&indices[0]>i,id+' fora de ordem em '+dir);
      i=indices[0];
    }
    for(const [id,andar] of Object.entries({tape:65,wheel:70,mother:75,inscription:100,order:101}))
      assert.equal(cenasAto.find(x=>x.id===id).andar,andar,id);
  }
  const marcos=[75,90,95,100].map(andar=>r.marcos.find(x=>x.andar===andar));
  const base=marcos[0];
  const faixas=[[76,89],[90,94],[95,99],[100,100],[101,101]].map(([de,ate])=>{
    const trecho=linhas.filter(x=>{
      const andar=Number(x.split(' · ')[1]);
      return andar>=de&&andar<=ate;
    });
    const recuos=trecho.filter(x=>x.includes(' · Recuo '));
    const cultivo=trecho.reduce((n,x)=>n+Number(x.match(/Cultivo e remessas · (\d+)/)?.[1]||0),0);
    return {de,ate,recuos:recuos.length,anciao:recuos.filter(x=>x.includes('Recuo enemy_draconic_elder ')).length,vigorZero:recuos.filter(x=>x.endsWith('vigor 0')).length,cultivo};
  });
  const ordem=linhas.filter(x=>/ · (Cena · |Vitória boss_|Vitória enemy_draconic_elder$)/.test(x));
  const pos=id=>ordem.findIndex(x=>x.endsWith(' · '+id));
  const seq=['Cena · lock','Vitória enemy_draconic_elder','Cena · inscription','Vitória boss_vel_karaum',
    'Vitória boss_cindrathel','Cena · pardon','Cena · deposition','Vitória boss_archivist_of_silence',
    'Cena · bells','Cena · rest','Cena · voices','Cena · hope'];
  if(r.social.inscricao){
    let anterior=-1;
    for(const id of seq){
      assert.ok(pos(id)>anterior,id+' fora de ordem em '+dir);
      anterior=pos(id);
    }
  }
  const recuosApos75=faixas.reduce((n,x)=>n+x.recuos,0);
  assert.equal(recuosApos75,r.recuos-base.recuos,'Recuos ausentes no diário de '+dir);
  return {entregas,cenasAto,pocoesAteDecisao:r.pocoes,diasMarcos:marcos.map(x=>x.dia),diaFonte:dia,diasApos75:dia-base.dia,
    segundosApos75:Math.round(r.segundosCombate-base.segundosCombate),
    recuosApos75,derrotas:r.derrotas,
    cultivoApos75:faixas.reduce((n,x)=>n+x.cultivo,0),faixas,
    cenas:ordem.filter(x=>/ · 10[01] · /.test(x))};
}
// Cópia em memória. Não atribuir a leitura tardia à campanha anterior à decisão.
function revisitarArquivo(s,raw){
  for(let i=0;i<7;i++){
    s.scene='farm';s.house=null;
    const dia=s.day;
    Estado.dispatch(s,'v:bed:sleep');
    assert.equal(s.day,dia+1);
    if(s.hour<11)Estado.tempo(s,11-s.hour);
    s.scene='town';
    if(!Aldeia.actions(s,'door:House_Archive').some(x=>!x.disabled))continue;
    Estado.dispatch(s,'v:enter:House_Archive');
    if(s.house!=='House_Archive')continue;
    const id='v:interior:record:arc';
    if(!Aldeia.actions(s,'interior').some(x=>x.id===id&&!x.disabled))continue;
    Estado.dispatch(s,id);
    const store={getItem:()=>raw,setItem:(_,x)=>raw=x};
    assert.ok(Estado.salvar(s,'teste',store));
    const salvo=Estado.carregar('teste',store);
    assert.ok(salvo.village.flags.read_arc&&salvo.adv.ending===s.adv.ending);
    return salvo.day;
  }
  return null;
}
for(const mundo of sementes)for(const nome of ['altruista','oportunista','misto']){
  const arquivo=f=>fs.readFileSync(path.join(raiz,mundo,nome,f),'utf8');
  const r=JSON.parse(arquivo('resultado.json')),pos=JSON.parse(arquivo('pos.json'));
  const {acoes,escolhas}=r.social;
  assert.equal(r.social.nome,nome);
  assert.equal(r.mundo,+mundo);
  assert.ok(r.vitoria&&r.missoes===21);
  const bruto=JSON.parse(arquivo('decisao.json')).bruto;
  const s=Estado.carregar('teste',{getItem:()=>bruto}),v=s.village;
  const selecionar=trecho=>acoes.filter(x=>x.id.includes(trecho));
  const envios=acoes.filter(x=>x.id==='v:festival:festival-chest');
  const premios={};
  for(const {dia} of envios){
    const f=CalendarioVinculos.date(dia).festival;
    for(const item of [f.dish,f.gift])premios[item]=(premios[item]||0)+1;
  }
  for(const [item,n] of Object.entries(premios))assert.equal(v.chest[item],n,item);
  const registros=selecionar(':record:').map(x=>({dia:x.dia,origem:x.id.split(':')[1],id:x.id.split(':')[3]}));
  const inscricao=r.social.inscricao;
  if(process.env.PROTO_REFERENCIA)assert.ok(inscricao,'Faltou a inscrição em '+mundo+'/'+nome);
  if(inscricao){
    assert.equal(inscricao.andar,100);
    assert.ok(inscricao.dia<=s.day&&v.continuity.inscription);
    if(inscricao.acao==='copy')registros.push({dia:inscricao.dia,origem:'tranca',id:'arc'});
    assert.equal(!!v.flags.read_arc,registros.some(x=>x.id==='arc'));
    for(const pista of ['deed','gate','translation','response','mother','charge','litany','verse95','order','voices','hope'])
      assert.ok(v.continuity[pista],pista);
  }
  const momentos=selecionar(':moment:');
  const convites=selecionar(':invitation:');
  const falas=arquivo('diario.txt').split(/\r?\n/).filter(x=>x.includes(' · v:residents:invitation:'))
    .map(x=>x.split(' · ').slice(3).join(' · '));
  assert.equal(falas.length,convites.length);
  assert.ok(falas.every(Boolean));
  assert.ok(acoes.some(x=>x.id.startsWith('retorno:')));
  assert.equal(new Set(registros.map(x=>x.id)).size,registros.length);
  assert.equal(Object.values(v.events).filter(x=>x.done).length,selecionar(':festival-finish').length);
  assert.equal(v.continuity.book,nome==='altruista'?'sealed':'open');
  assert.equal(v.rescue.pip,nome!=='oportunista');
  const ids=new Set(momentos.map(x=>x.id.split(':').at(-1)));
  for(const id of ids)assert.ok(v.moments[id],id);
  for(const reg of registros)assert.ok(v.flags['read_'+reg.id],reg.id);
  const finais=[];
  for(const fim of ['protect','seal','use']){
    const p=pos.find(x=>x.fim===fim);
    assert.ok(p?.ok&&p.diario&&p.beneficio);
    const raw=arquivo(fim+'.json');
    const salvo=Estado.carregar('teste',{getItem:()=>raw});
    require('./conclusao.cjs')(salvo,fim);
    assert.ok(salvo.adv.branchDone&&salvo.village.epilogue.dragon);
    if(process.env.PROTO_N20){
      const arquivoMissoes=Aldeia.journal(salvo).filter(e=>e.group==='story'&&e.state==='done');
      assert.deepEqual(arquivoMissoes.map(e=>[e.id,e.reward.gold]),AldeiaDados.story.map(q=>[q.id,q.gold]));
      assert.ok(!salvo.village.continuity.recess);
    }
    assert.equal(salvo.village.continuity.book,escolhas.book);
    for(const reg of registros)assert.ok(salvo.village.flags['read_'+reg.id]);
    for(const id of ids)assert.equal(salvo.village.moments[id],v.moments[id]);
    const arcoTardio=salvo.village.flags.read_arc?undefined:revisitarArquivo(salvo,raw);
    for(const [item,n] of Object.entries(premios))assert.equal(salvo.village.chest[item],n,item);
    if(p.combates){
      assert.equal(p.combates.length,p.pv.length);
      if(fim==='protect')assert.equal(p.pv.length,0);
      else{
        assert.equal(p.pv.at(-1),0);
        for(const [i,c] of p.combates.entries()){
          if(i)assert.equal(c.pv,p.pv[i-1],'Ithryndor recuperou PV ao reentrar');
          assert.equal(c.restante,p.pv[i]);
        }
      }
    }
    finais.push({fim,dia:p.dia,combates:p.combates,tentativas:p.pv.length,retentativa:p.retentativa,retentativaSementes:p.retentativaSementes,arcoTardio});
  }
  const row={mundo:r.mundo,nome,inicio:r.inicioReal,termino:r.fimReal,dia:s.day,ouro:s.gold,missoes:r.missoes,
    inscricao,ritmo:medirRitmo(path.join(raiz,mundo,nome),s.day,true),
    cultivo:[...arquivo('diario.txt').matchAll(/Cultivo e remessas · (\d+)/g)].map(x=>+x[1]),
    combates:r.encontros,recuos:r.recuos,derrotas:r.derrotas,finalPrincipal:r.final,escolhas,
    retorno:selecionar('retorno:'),agua:v.waterOrders?.agua_calha,resgate:v.rescue,registros,
    aceitos:selecionar(':accept:').length,recusados:selecionar(':decline:').length,
    envios:envios.length,tiposNoBau:Object.keys(premios).length,premios,
    visitas:convites.length,respostasDistintas:new Set(falas).size,anfitrioes:[...new Set(convites.map(x=>x.id.split(':')[3]))],
    momentos:momentos.length,momentosDistintos:ids.size,aniversarios:selecionar(':moment:aniversario_').length,
    festivais:selecionar('v:festival:moment:').length,inscricoes:Object.keys(v.events).length,
    tarefas:Object.keys(v.events).filter(id=>v.events[id].done),
    concluidos:Object.values(v.events).filter(e=>e.done).length,afinidade:Object.keys(v.friend).length,finais};
  if(process.env.PROTO_REFERENCIA){
    const dir=path.join(process.env.PROTO_REFERENCIA,mundo,nome);
    const base=JSON.parse(fs.readFileSync(path.join(dir,'resultado.json')));
    assert.ok(base.vitoria&&base.mundo===r.mundo&&base.classe===r.classe&&base.social.nome===nome&&base.final===r.final);
    const ate75=x=>x.marcos.filter(m=>m.andar<=75);
    assert.deepEqual(ate75(r),ate75(base),'Divergência até o andar 75 em '+mundo+'/'+nome);
    const anteriores=JSON.parse(fs.readFileSync(path.join(dir,'pos.json')));
    row.referencia=medirRitmo(dir,anteriores[0].decisao);
    row.referencia.tentativas=Object.fromEntries(anteriores.map(x=>[x.fim,x.pv.length]));
  }
  rotas.push(row);
  console.log(mundo,nome,row.dia,row.visitas,row.respostasDistintas,row.momentos,row.festivais,row.registros.length,row.concluidos);
}
fs.writeFileSync(saida,JSON.stringify({node:process.version,rotas},null,2)+'\n');
