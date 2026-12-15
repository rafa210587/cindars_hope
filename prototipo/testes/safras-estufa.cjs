'use strict';
// Comparação do adendo da estufa, independente dos diários históricos V7/V13.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {persistencia}=require('./safras-progressivas.cjs');
require('../mundo-dados.js');
const world=require('../mundo.js'),farm=FazendaVisual;
const wood='item_material_wood',stone='item_material_stone',grape='brigandini_grape';
const cuts=[28,112,224],sizes=[0,8,16,32];
const dist=(a,b)=>Math.hypot(1536*(a.x-b.x),1024*(a.y-b.y));
const point=(x,y)=>({x:x/1500,y:y/1000});
const cache=new Map();
function campaign(limit,days=224){
  const s=Estado.novo(),v=s.village,diary=[],builds=[];
  assert.equal(s.gold,100);
  let row,clock=0;
  const level=()=>ProjetosRurais.nivel(v,'greenhouse');
  const bag=k=>s.bag[k]||0;
  const available=id=>Aldeia.actions(s,id.split(':')[0]).some(a=>a.id==='v:'+id&&!a.disabled);
  function act(id){
    const before=s.gold,energy=s.energy;
    const result=Estado.dispatch(s,'v:'+id);
    assert.doesNotMatch(result||'',/Ação indisponível|Mochila cheia/,id+' · D'+row.dia+' · '+result);
    row.acoes++;
    if(id!=='bed:sleep'){
      row.vigor+=energy-s.energy;
      row.custos+=before-s.gold;
    }
    return result;
  }
  function walk(to,refill=false){
    if(dist(s,to)<.1)return;
    const key=[level(),v.inGreenhouse||false,v.glassRoom,s.x,s.y,to.x,to.y].join('/');
    let steps=cache.get(key);
    if(!steps){
      steps=world.path(world.farmNav(s),s,to);
      assert.ok(steps.length&&dist(steps.at(-1),to)<2,'Sem rota D'+s.day+' · '+key);
      cache.set(key,steps);
    }
    for(const p of steps){
      const pixels=dist(s,p),seconds=pixels*farm.escala/(133*Aventura.speed(s));
      if(refill)row.segundosAgua+=seconds;
      row.segundosAPe+=seconds;
      s.x=p.x;s.y=p.y;clock+=seconds;
      while(clock>=4){
        Estado.tempo(s,1/6);clock-=4;assert.equal(s.day,row.dia);
      }
    }
  }
  function water(inside){
    if(!v.water){
      const saved={x:s.x,y:s.y};
      walk(inside?EstufaVisual.spots(v).find(p=>p.area==='well'):point(620,282),true);
      assert.ok(Aldeia.atWell(s));
      const answer=act('well:fill');assert.ok(v.water>0,answer);
      walk(saved,true);
      if(inside)row.viagensInternas++;else row.viagensExternas++;
    }
    const before=v.water,answer=act('plots:water');
    assert.equal(before-v.water,1,answer);
    if(inside)row.regasEstufa++;
  }
  function seed(kind,quantity=1){
    const id='item_seed_'+kind;
    if(bag(id)>=quantity)return true;
    if(v.inGreenhouse)return false;
    const special=kind===grape,shop=special?'shop_seeds_tools':'shop_general_store';
    s.scene='town';
    if(s.hour<9)act('market:wait');
    if(v.shop!==shop){act('market:choose');act('market:shop:'+shop);}
    const cmd='market:'+(special?'seed':'buy')+':'+id;
    while(bag(id)<quantity&&available(cmd)){
      const old=bag(id);act(cmd);assert.ok(bag(id)>old);
    }
    s.scene='farm';
    return !!bag(id);
  }
  function field(){
    const cal=Aldeia.calendar(s);
    for(let i=0;i<v.plots.length;i++){
      assert.equal(v.index,i);
      const p=v.plots[i],inside=p.zone==='greenhouse';
      if(inside){
        const wing=farm.glassWingFor(p.slot);
        if(!v.inGreenhouse){
          seed(grape,v.plots.filter(b=>b.zone==='greenhouse'&&!b.seed).length);
          assert.ok(farm.enterGlass(s));
        }
        if(v.glassRoom!==wing){
          walk(EstufaVisual.spots(v).find(a=>a.area==='glass:'+wing));
          act('projects:room:'+wing);
        }
        assert.equal(v.glassRoom,wing);
        assert.equal(farm.room(s),'greenhouse');
      }
      const loc=farm.location(i,s);
      if(inside)walk(loc);
      else {s.x=loc.x;s.y=loc.y;}
      if(p.seed&&p.age>=Aldeia.cropDays(p.seed)&&s.energy>=2){
        const id=p.seed.replace('item_seed_','item_crop_'),initial=bag(id);
        const msg=act('plots:harvest');assert.ok(bag(id)>initial,msg);
        if(inside)row.uvas+=bag(id)-initial;
      }
      if(!p.seed&&s.energy>=(p.tilled?4:7)){
        const kind=inside?grape:cal.season==='Semeio'?(bag('item_seed_carrot')?'carrot':'wheat'):
          cal.season==='Gelo'?null:i<6?grape:cal.season==='Véu'?'carrot':'wheat';
        if(kind&&(inside||cal.day+Aldeia.cropDays('item_seed_'+kind)<=28)&&seed(kind)){
          if(!p.tilled)act('plots:till');
          const msg=act('plots:seed:item_seed_'+kind);assert.ok(p.seed,msg);
        }
      }
      if(p.seed&&!p.watered&&p.age<Aldeia.cropDays(p.seed)&&(inside||cal.season!=='Gelo')&&s.energy>=2)water(inside);
      if(inside&&p.seed)row.ocupados++;
      act('plots:next');
    }
    if(v.inGreenhouse){
      walk(EstufaVisual.spots(v).find(a=>a.leaving));farm.leaveGlass(s);
      assert.ok(!v.inGreenhouse);
    }
  }
  function construction(){
    const n=level()+1;if(n>limit||v.construction)return;
    const plan=n===1?Aldeia.blueprint.greenhouse:ProjetosRurais.quote(s,'greenhouse',n);
    const cash=n===1?plan.gold:plan.cost;
    for(const [id,need,key,energy] of [[wood,plan.wood,'tree',6],[wood,plan.wood,'wood',4],[stone,plan.stone||0,'stone',4]]){
      while(bag(id)<need&&s.energy>=energy&&available('forest:'+key)){
        const before=bag(id);act('forest:'+key);assert.ok(bag(id)>before);
      }
    }
    const cmd=n===1?'buildings:greenhouse':'projects:upgrade:greenhouse:'+n;
    if(s.gold<cash+65||!available(cmd))return;
    const before=s.gold,msg=act(cmd);
    assert.equal(before-s.gold,cash,msg);
    assert.equal(v.construction.ready,s.day+plan.days);
    builds.push({nivel:n,inicio:s.day,entrega:v.construction.ready,ouro:cash,madeira:plan.wood,pedra:plan.stone||0});
  }
  for(let day=1;day<=days;day++){
    assert.equal(day,s.day);
    Aldeia.init(s);
    const capacity=v.plots.filter(p=>p.zone==='greenhouse').length;
    assert.equal(capacity,sizes[level()]);
    row={dia:day,nivel:level(),capacidade:capacity,abertura:s.gold,custos:0,acoes:0,vigor:0,
      ocupados:0,uvas:0,regasEstufa:0,viagensInternas:0,viagensExternas:0,segundosAgua:0,segundosAPe:0};
    field();construction();
    for(const id of Object.keys(s.bag).filter(k=>k.startsWith('item_crop_'))){
      const amount=bag(id),q=Aldeia.shipmentQuote(s,id,amount);
      act('shipping:put:'+id+':'+amount+':'+q.token);assert.equal(bag(id),0);
    }
    row.horaDormir=+s.hour.toFixed(2);
    act('bed:sleep');assert.equal(s.day,day+1);
    row.remessa=v.lastReceipt;row.ouro=s.gold;
    assert.equal(row.abertura-row.custos+row.remessa,row.ouro);
    assert.ok(row.ouro>=0);
    for(const key of ['segundosAgua','segundosAPe'])row[key]=+row[key].toFixed(2);
    if(day%28===0){
      const saved=persistencia(s);
      assert.deepEqual(saved.village.plots,v.plots);
      assert.equal(ProjetosRurais.nivel(saved.village,'greenhouse'),level());
    }
    diary.push(row);
  }
  return {limite:limit,obras:builds,diario:diary};
}
function summary(run,previous,day){
  const diary=run.diario.slice(0,day),last=diary.at(-1);
  const total=key=>diary.reduce((n,d)=>n+d[key],0);
  const diff=i=>diary[i].ouro-previous.diario[i].ouro;
  const investment=run.obras.filter(o=>o.inicio<=day).reduce((n,o)=>n+o.ouro,0);
  const used=Math.max(...diary.map(d=>d.ocupados));
  let first=null;
  if(previous)for(let i=day-1;i>=0&&diff(i)>0;i--)first=i+1;
  return {limite:run.limite,dia:day,nivel:last.nivel,ouro:last.ouro,diferenca:previous?diff(day-1):null,
    vantagemSustentada:first,uvas:total('uvas'),diasCanteiroOcioso:total('capacidade')-total('ocupados'),
    investimento:investment,ocupacaoMaxima:used,ouroPorCanteiroOcupado:used?+(investment/used).toFixed(2):null,
    viagensInternas:total('viagensInternas'),viagensExternas:total('viagensExternas'),
    minutosAgua:Math.round(total('segundosAgua')/60),minutosAPe:Math.round(total('segundosAPe')/60),
    vigor:total('vigor'),custos:total('custos'),remessas:total('remessa')};
}
if(require.main===module){
  const rotas=[0,1,2,3].map(n=>campaign(n));
  const resumo=cuts.flatMap(d=>rotas.map((run,i)=>summary(run,rotas[i-1],d)));
  for(const r of rotas){
    assert.equal(r.diario.at(-1).nivel,r.limite);
    assert.ok(r.diario.some(d=>d.ocupados===sizes[r.limite]));
    if(r.limite)assert.ok(r.diario.some(d=>d.viagensInternas&&d.uvas));
  }
  const metodo='Estado.novo, 100 ouro e mochila normal. Plantio externo igual e uvas dentro da estufa. Caminhos de rega e entre canteiros internos por Mundo.path, sem montaria, com relógio de jogo. Deslocamentos comerciais, serviços e demais percursos externos abreviados, sem tempo de animação. Vantagem medida contra o nível anterior até a data de corte. Recarga de conferência a cada 28 noites.';
  fs.writeFileSync(path.join(__dirname,'../evidencia/safras-progressivas/estufa-adendo.json'),JSON.stringify({metodo,resumo,rotas},null,2)+'\n');
  console.table(resumo);
}
module.exports={campaign,summary};
