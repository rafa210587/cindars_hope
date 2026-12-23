'use strict';
// Análise posterior: os arquivos de evidência nunca são lidos pelo piloto.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
require('./agente.cjs');
const [raiz,saida,...mundos]=process.argv.slice(2);
assert.ok(saida&&mundos.length);
// Contraste local posterior à campanha. Muda apenas o texto entregue ao
// leitor. Não altera o conteúdo do jogo nem o arquivo salvo do participante.
function contraste(mundo,eventos,travas){
  const pendente=travas.find(x=>x.titulo==='A descarga'&&x.apoio.includes('Sael'));
  if(!pendente)return null;
  const s=Estado.novo(),v=s.village;
  s.day=pendente.dia;s.hour=11;s.intro=-1;
  s.adv.fragments=['water','memory','life'];s.adv.chapter=4;
  for(const q of AldeiaDados.story.slice(0,18))v.quests[q.id]={done:true};
  v.quests.mq_act4_03_vel_karaum={spoken:false};
  v.rescue={wheel:true};
  const npc='npc_sael',p=RotinasCidade.plan(s,npc);
  assert.ok(p?.place);
  s.house=p.place.startsWith('House_')?p.place:null;s.scene=s.house?'interior':p.place;
  v.chosen=npc;v.node=null;
  Estado.dispatch(s,'v:residents:talk');
  const mais=Aldeia.actions(s,'residents').filter(x=>!x.disabled&&x.id.startsWith('v:residents:say:')&&!/^Voltar/.test(x.label));
  const t=[pendente.titulo,pendente.descricao,pendente.falta,pendente.apoio].join(' ');
  const teste=texto=>mais[require('./leitura.cjs')(+mundo).assunto(texto,mais.map(x=>x.label))];
  const anterior=t.replace('carimbos de Nela e marés','cartas e marés');
  const original=teste(anterior),alternativa=teste(anterior.replace('cartas e marés','carimbos de Nela e marés'));
  const alvo=mais.find(x=>x.id.endsWith(':vida_tide'));
  assert.ok(alvo,'Não há opção da maré');
  assert.notEqual(original,alvo);
  assert.equal(alternativa,alvo);
  Estado.dispatch(s,alternativa.id);
  assert.ok(v.rescue.tide&&v.rescue.wheel);
  return {dia:pendente.dia,abordagens:eventos.filter(x=>x.tipo==='diário'&&x.texto.startsWith('Sael')).length,
    opcoes:mais.map(x=>x.label),original:original?.label||null,alternativa:alternativa.label,mare:v.rescue.tide};
}
const rotas=mundos.map(mundo=>{
  const pasta=path.join(raiz,mundo);
  const ler=f=>fs.readFileSync(path.join(pasta,f),'utf8'),json=f=>JSON.parse(ler(f));
  const r=json('resultado.json'),d=r.descoberta;
  const eventos=t=>d.eventos.filter(x=>x.tipo===t);
  const linhas=ler('diario.txt').trim().split(/\r?\n/);
  const missoes=eventos('missão');
  const conversas=d.eventos.filter(e=>['livre','agendado','calendário','diário'].includes(e.tipo));
  const pessoas=lista=>new Set(lista.map(e=>e.texto)).size;
  const cenas=linhas.filter(l=>l.includes(' · Cena · ')).map(l=>{
    const [dia,andar,,id]=l.split(' · ');return {id,dia:+dia,andar:+andar};
  });
  const marcos=[...new Set([...cenas,...missoes].map(e=>e.dia))].sort((a,b)=>a-b);
  const intervalos=marcos.slice(1).map((dia,i)=>({inicio:marcos[i],fim:dia,dias:dia-marcos[i]})).sort((a,b)=>b.dias-a.dias);
  const frequencias=lista=>Object.fromEntries([...new Set(lista)].map(x=>[x,lista.filter(y=>x===y).length]));
  const freq=frequencias(conversas.map(e=>e.texto+' · '+e.fala));
  const repetidas=Object.entries(freq).filter(([,n])=>n>1).sort((a,b)=>b[1]-a[1]);
  const resultado={mundo:r.mundo,terminou:r.vitoria,dia:r.dia,final:d.final,
    missoes,cenas,decisoes:eventos('cena').filter(x=>x.opcoes.length>1),intervalos,
    diasCultivo:linhas.reduce((a,l)=>a+Number(l.match(/Cultivo e remessas · (\d+)/)?.[1]||0),0),
    totalPorTipo:frequencias(d.eventos.map(x=>x.tipo)),moradores:pessoas(conversas),livres:pessoas(eventos('livre')),
    anfitrioes:pessoas(eventos('visita')),conversas:conversas.length,repeticoes:conversas.length-Object.keys(freq).length,
    repetidas:repetidas.slice(0,5),assuntos:eventos('assunto').length,registros:eventos('registro'),
    investigacao:eventos('investigação'),retomadas:eventos('retomar'),compras:eventos('compra'),
    avisos:frequencias(linhas.filter(l=>/ · Conclua “/.test(l)).map(l=>l.split(' · ')[2])),
    preparo:linhas.filter(l=>/ · residents:say:vida_(wheel|tide) · /.test(l)),
    visitasFoco:['Savra Escama-Verde','Peregrino de Vaalara'].map(nome=>{
      const falas=conversas.filter(e=>e.texto===nome).map(e=>e.fala);
      return {nome,total:falas.length,distintas:new Set(falas).size,frequencia:frequencias(falas)};
    }),
    desgaste:[73,89].map(andar=>{
      const recuos=linhas.filter(l=>l.includes(' · '+andar+' · Recuo '));
      const vigor=recuos.map(l=>Number(l.split(' vigor ')[1]));
      assert.ok(vigor.every(Number.isFinite));
      return {andar,recuos:recuos.length,abaixoDeDois:vigor.filter(x=>x<2).length,vigor};
    }),
    recuosTrecho:frequencias(linhas.filter(l=>/ · (7\d|8\d|90) · Recuo /.test(l)).map(l=>l.split(' · ')[1])),
    contadores:linhas.filter(l=>/ · Pessoas libertadas · \d+$/.test(l)).length,
    marcosTrecho:[...cenas,...missoes].filter(x=>x.andar>=70&&x.andar<=90)
      .sort((a,b)=>a.dia-b.dia).map(x=>[x.dia,x.andar,x.id||x.texto]),
    respostasIguais:linhas.filter(l=>l.endsWith('Eu também vou segurar o cabo.')).length};
  if(r.vitoria){
    const salvo=Estado.carregar('teste',{getItem:()=>json('final.json').bruto});
    const feito=require('./conclusao.cjs')(salvo,r.final);
    assert.equal(feito.andares,101);
    assert.equal(missoes.length,21);
    assert.deepEqual(missoes.map(x=>x.texto),feito.entregas.map(x=>x.nome));
    resultado.contraste=contraste(mundo,d.eventos,d.travas);
    resultado.conversasLivres=frequencias(eventos('livre').map(x=>x.texto));
    resultado.avisosDescarga=linhas.filter(l=>l.includes(' · quests:vida:'));
    resultado.pip=salvo.village.rescue.pip;
    resultado.livro=feito.veredito;resultado.socorros=feito.servos;
    resultado.lidos=Object.keys(salvo.village.flags).filter(k=>k.startsWith('read_')&&salvo.village.flags[k]);
    if(fs.existsSync(path.join(pasta,'pos.json'))){
      const [pos]=json('pos.json');
      assert.ok(pos.ok&&pos.fim===r.final&&pos.diario);
      const depois=Estado.carregar('teste',{getItem:()=>ler(pos.fim+'.json')});
      assert.ok(depois.adv.branchDone&&depois.village.epilogue.dragon);
      require('./conclusao.cjs')(depois,pos.fim);
      resultado.pos={dia:pos.dia,tentativas:pos.pv.length,escolhas:pos.escolhas};
    }
  }else resultado.bloqueio={motivo:r.fim,diario:d.travas.at(-1)};
  console.log(mundo,r.fim,r.dia,missoes.length,resultado.lidos?.length,resultado.pos?.dia);
  return resultado;
});
fs.writeFileSync(saida,JSON.stringify({node:process.version,rotas},null,2)+'\n');
