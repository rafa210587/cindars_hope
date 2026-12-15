'use strict';

// Cada braço começa em Estado.novo(). Somente as caminhadas são abreviadas.
// Nenhuma recarga usa ação remota. O regador deve estar no píer ou no poço.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
for(const name of ['aldeia','mochila','aventura','marcas','estado','pastagem','fazenda-visual','arvores-rurais','terreno-livre'])require('../'+name);
const temporada=require('./temporada-fazenda.cjs'),livre=require('./temporada-livre.cjs');

const snapshots=new WeakMap();
function persistencia(s){
  const storage={getItem:()=>snapshots.get(s),setItem:(_,val)=>snapshots.set(s,val)};
  assert.ok(Estado.salvar(s,'teste',storage),'save recusado no D'+s.day+' · '+JSON.stringify(s.village.buildingLevels));
  const restored=Estado.carregar('teste',storage);
  assert.ok(restored,'falha na recarga do D'+s.day);
  assert.deepEqual([restored.day,restored.gold,restored.bag,restored.village.water,restored.village.plots.length],
                   [s.day,s.gold,s.bag,s.village.water,s.village.plots.length]);
  return restored;
}

// Reaproveita as rotas v4. Cada etapa pode escolher planos e executar ações
// antes da lavoura e depois da colheita, inclusive antes de enviar o excedente.
function campanha(nome,{rota='base',dias=28,antes,aposCampo,observar,opcoes={}}={}){
  const early=Estado.novo();
  let saldo=early.gold;
  assert.equal(saldo,100);
  const r=livre(options=>temporada({...options,...opcoes,
    antes(s,row,act){
      if(row.dia===1)assert.deepEqual(s.bag,early.bag);
      options.antes?.(s,row,act);
      antes?.(s,row,act);
    },
    aposCampo,
    observar(s,row){
      options.observar?.(s,row);
      assert.equal(row.abertura,saldo);
      assert.ok(row.vigor>=0&&row.vigor<=100,'vigor D'+row.dia);
      assert.equal(row.acoes.at(-1),'v:bed:sleep');
      saldo+=row.remessa-row.custos;
      assert.equal(row.fechamento,saldo);
      assert.ok(saldo>=0);
      const recarga=row.dia%28===0?persistencia(s):null;
      observar?.(s,row,recarga);
    }
  }),rota,dias);
  assert.equal(r.dia,dias+1);assert.equal(r.diario.length,dias);
  if(dias===28)assert.equal(r.estacao,'Brasa');
  const diario=r.diario.map(({acoes,...row})=>{
    const contagem=Object.create(null);
    for(const id of acoes){
      // O token da cotação de venda é efêmero e não é uma identificação de item.
      const key=id.startsWith('v:shipping:put:')?id.split(':').slice(0,5).join(':'):id;
      contagem[key]=(contagem[key]||0)+1;
    }
    return {...row,acoes:acoes.length,contagem};
  });
  const soma=f=>diario.reduce((n,d)=>n+f(d),0);
  const resumo={nome,dias,abertura:early.gold,ouro:r.ouro,parcelas:r.resumo.parcelas,
    custos:r.totais.custos,remessas:r.totais.remessa,vigor:r.totais.vigor,
    regas:soma(d=>d.contagem['v:plots:water']||0),
    recargas:soma(d=>(d.contagem['v:water:fill']||0)+(d.contagem['v:well:fill']||0)),
    distanciaMinimaPier:soma(d=>d.distanciaMinimaPier),
    acoes:soma(d=>d.acoes),horasAcordado:soma(d=>d.horaDeDormir-d.horaInicial)};
  return {resumo,obras:r.obras,gastos:r.totais,diario};
}

function cobre(rota){
  let pedido=0;
  const run=campanha(rota+'-cobre',{rota,
    aposCampo(s,row,act){
      if(pedido||s.gold<285)return; // guardar pelo menos 65 de capital de giro
      const before=s.gold,msg=act('tools:water:1:full','ferramentas');
      assert.equal(before-s.gold,220,msg);
      pedido=s.day;row.eventos.push('Regador de cobre encomendado');
    },
    observar(s,row,recarga){
      if(!pedido)return;
      assert.equal(FerramentasRurais.capacity(s.village),10);
      if(recarga)assert.equal(FerramentasRurais.capacity(recarga.village),10);
      if(row.dia===pedido)row.eventos.push('Entrega do regador D'+s.day);
    }
  });
  assert.ok(pedido>0&&pedido<28,'a campanha precisa usar o novo regador');
  run.resumo.pedido=pedido;
  return run;
}

function v5(){
  const runs=[];
  for(const rota of ['base','intensivo']){
    const a=campanha(rota,{rota}),b=cobre(rota);
    // Isolar o efeito do tanque sem misturar gestos em área e aspersores.
    assert.equal(a.resumo.regas,b.resumo.regas);
    assert.equal(a.resumo.vigor,b.resumo.vigor);
    assert.equal(a.resumo.ouro-b.resumo.ouro,220);
    assert.ok(b.resumo.recargas<a.resumo.recargas);
    runs.push(a,b);
  }
  return runs;
}

function v6(){
  const runs=[];
  for(const dias of [28,112])for(const metaCeleiro of [2,6]){
    if(dias===28&&metaCeleiro===6)continue; // a compra dos seis depende das remessas de Brasa
    for(const rota of ['racao','pasto']){
      const sample=campanha(rota+'-'+metaCeleiro+'-vacas-'+dias,{rota,dias,opcoes:{metaCeleiro},
        observar(s,row){
          row.racoes=s.bag.item_animal_feed||0;
          row.pasto=s.village.paddock?.served.length||0;
          if(row.estacao==='Gelo')assert.equal(row.pasto,0,'consumo externo no Gelo');
        }
      });
      const {resumo,diario}=sample;
      const inverno=diario.filter(r=>r.estacao==='Gelo');
      const qtdRacao=r=>Object.keys(r.contagem).filter(k=>k.startsWith('v:animals:feed:')).reduce((s,k)=>s+r.contagem[k],0);
      assert.equal(diario.at(-1).rebanho,metaCeleiro);
      const racoes=diario.reduce((n,r)=>n+qtdRacao(r),0);
      const pasto=diario.reduce((n,r)=>n+r.pasto,0);
      const animaisDia=diario.reduce((n,r)=>n+r.rebanho,0);
      assert.equal(racoes+pasto,animaisDia,'uma alimentação por animal e dia');
      assert.equal(sample.gastos.racao+5-racoes,diario.at(-1).racoes,'estoque restante');
      const racoesGelo=inverno.reduce((n,r)=>n+qtdRacao(r),0);
      assert.equal(racoesGelo,metaCeleiro*inverno.length);
      Object.assign(resumo,{metaCeleiro,racoes,pasto,racoesGelo,estoque:diario.at(-1).racoes});
      runs.push(sample);
    }
  }
  return runs;
}

function disponivel(s,id){
  const q=Aldeia.actions(s,id.split(':')[0]).find(q=>q.id==='v:'+id);
  return q&&!q.disabled;
}
function materiais(s,act,wood,stone){
  const tem=()=>s.bag.item_material_wood||0,rochas=()=>s.bag.item_material_stone||0;
  while(tem()<wood&&s.energy>=6&&disponivel(s,'forest:tree'))act('forest:tree');
  while(tem()<wood&&s.energy>=4&&disponivel(s,'forest:wood'))act('forest:wood');
  while(rochas()<stone&&s.energy>=4&&disponivel(s,'forest:stone'))act('forest:stone');
  return tem()>=wood&&rochas()>=stone;
}
function melhorias(id,nivel,dias){
  // Custos aprovados em V7, sempre adquiridos na campanha sem mineração.
  const specs={
    coop:[[620,22,6,3],[1500,42,16,4]],barn:[[1300,40,16,4],[3200,70,30,5]],
    greenhouse:[[4100,72,24,5],[8400,96,48,7]]
  };
  const upgrades={};
  const run=campanha(id+'-'+nivel+'-'+dias,{dias,opcoes:{projetos:[id],metaCeleiro:16,metaGalinheiro:12},
    aposCampo(s,row,act){
      const v=s.village;
      if(!v.homesBuilt.includes(id)||v.construction)return;
      const level=v.buildingLevels?.[id]||1;
      if(level>=nivel)return;
      const [gold,wood,stone,nights]=specs[id][level-1];
      if(!materiais(s,act,wood,stone)||s.gold<gold+65)return;
      const before=s.gold,cmd='projects:upgrade:'+id+':'+(level+1);
      const msg=act(cmd,'construcoes');
      assert.equal(before-s.gold,gold,id+' D'+s.day+' '+msg);
      assert.equal(v.construction.ready,s.day+nights,id+' prazo');
      upgrades[level+1]={inicio:s.day,entrega:v.construction.ready};
      row.eventos.push('Melhoria '+id+' '+(level+1));
    },
    observar(s,row,recarga){
      const v=s.village;
      const entregue=Object.entries(upgrades).find(([,work])=>work.entrega===s.day);
      row.nivel=v.buildingLevels?.[id]||0;
      if(entregue)assert.equal(row.nivel,+entregue[0]);
      if(recarga&&row.nivel)assert.equal(recarga.village.buildingLevels[id],row.nivel);
    }
  });
  run.melhorias=upgrades;
  const tail=run.diario.at(-1);
  if(dias>=112)assert.equal(tail.nivel,nivel,id+' D'+dias);
  Object.assign(run.resumo,{nivel:tail.nivel,animais:tail.rebanho,dia28:run.diario[27].fechamento,
    dia112:run.diario[111]?.fechamento});
  return run;
}
function v7(){
  const runs=[melhorias('coop',2,28)];
  assert.equal(runs[0].diario[27].nivel,2);
  for(const id of ['coop','barn','greenhouse']){
    let control;
    for(const nivel of [1,2,3]){
      const r=melhorias(id,nivel,224);
      if(control){
        let d=r.diario.length-1;
        while(d>=0&&r.diario[d].fechamento>control.diario[d].fechamento)d--;
        r.resumo.superaNivelAnterior=d===r.diario.length-1?null:d+2;
      }
      runs.push(r);control=r;
    }
  }
  return runs;
}

function registrar(etapa,runs){
  assert.match(String(etapa),/^(?:[5-9]|1[0-3])$/);
  assert.ok(runs.length);
  const out=path.join(__dirname,'../evidencia/safras-progressivas');
  fs.mkdirSync(out,{recursive:true});
  const data={etapa,metodo:'Node · Estado.novo e despacho de ações. Compras pagas, caminhadas abreviadas. Distância mínima entre canteiros externos e píer em pixels lógicos, ida e volta. Horas acordado medem o relógio simulado e excluem deslocamentos e tempo humano. Recarga do save em memória a cada 28 noites.',rotas:runs};
  fs.writeFileSync(path.join(out,'v'+etapa+'.json'),JSON.stringify(data,null,2)+'\n');
  console.table(runs.map(({resumo})=>resumo));
}
module.exports={campanha,registrar,persistencia};
if(require.main===module){
  const etapa=Number(process.argv[2]),run=({5:v5,6:v6,7:v7})[etapa];
  if(!run)throw Error('Roteiro de etapa ainda não registrado: '+etapa);
  registrar(etapa,run());
}
