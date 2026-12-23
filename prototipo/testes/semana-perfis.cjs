'use strict';
// Roteiros comparáveis no simulador. Aproximações de mapa seguem lab/historia e lab/luta.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
require('./lab/preparo.cjs');
const E=Estado,V=Aldeia,D=AldeiaDados,A=Aventura,F=require('../fazenda-visual'),R=require('../rotinas-cidade');
const P=require('../piso-caverna'),fight=require('./lab/luta.cjs'),build=require('./lab/classes.cjs').estrategia('guerreiro','equilibrado');
const stall=require('../barraca-festival').spot;
const profiles=['altruista','oportunista','explorador'];
function week(seed,profile,mode='normal',duration=7,comCenas=false){
  const mixed=profile==='misto',transition=duration>28;
  const mining=mode.startsWith('minerar'),rescue=mode.endsWith('resgate');
  const choice=mode==='devolver'||((profile==='altruista'||mixed)&&mode!=='ler')?'devolver':'ler';
  let rng=seed;
  Math.random=()=>((rng=(Math.imul(rng,1664525)+1013904223)>>>0)/4294967296);
  let s=E.novo(),raw;
  s.adv.world=s.village.treeSeed=seed;
  const store={getItem:()=>raw,setItem:(_,x)=>raw=x};
  const aid=profile==='altruista',trade=profile==='oportunista',explore=profile==='explorador';
  const days=[],start=new Date().toISOString(),initial={gold:s.gold,bag:{...s.bag},weapon:s.adv.right,hour:s.hour};
  let day,peak=0,kills=0,retreats=0,ko=0;
  const status=()=>({durability:s.adv.durability[s.adv.right],day:s.day,hour:+s.hour.toFixed(2),gold:s.gold,level:s.level,hp:s.hp,energy:s.energy,hunger:s.hunger,
    main:D.story.filter(q=>s.village.quests[q.id]?.done).length,requests:Object.keys(s.village.chainLog).filter(k=>s.village.chainLog[k].done),
    friends:Object.fromEntries(Object.entries(s.village.friend).filter(([,n])=>n>0)),pip:s.village.social?.npc_pip,
    ...(transition?{water:s.adv.fragments.includes('water'),carried:s.adv.carried.includes('water'),floor:s.adv.floor}:{}),
    peak,kills,retreats,ko,stones:s.bag.item_material_stone||0});
  function log(id,msg,delta=0){day.actions.push([+s.hour.toFixed(2),id,msg,delta]);}
  function go(place){s.scene=place;s.house=null;}
  function spend(minutes){if(minutes>0)E.tempo(s,minutes/60);}
  function until(hour){if(s.hour<hour){day.wait+=hour-s.hour;spend((hour-s.hour)*60);}}
  const find=id=>V.actions(s,id.split(':')[0]).find(o=>o.id==='v:'+id);
  function act(id,minutes=0,optional=false){
    const o=find(id);
    if(!o||o.disabled){if(!optional)log(id,'BLOQUEIO '+(o?.disabled||'ausente'));return false;}
    const gold=s.gold,msg=E.dispatch(s,'v:'+id);
    assert.doesNotMatch(msg,/^Ação indisponível|^Mochila cheia/,id);
    log(id,msg,s.gold-gold);
    if(id==='residents:talk'&&duration>=28)day.actions.at(-1).push(s.village.chosen);
    spend(minutes);return true;
  }
  function visit(name){
    go('town');spend(20);
    const id='npc_'+name,p=R.plan(s,id)?.place;
    if(!p||p==='farm'){log(name,'BLOQUEIO '+p);return false;}
    if(p!=='town'){
      const gate=V.actions(s,'door:'+p)[0];
      if(!gate||gate.disabled){log(name,'BLOQUEIO '+(gate?.disabled||'porta'));return false;}
      log('enter:'+p,E.dispatch(s,'v:enter:'+p));
      if(s.house!==p)return false;
    }
    if(s.village.chosen!==id&&!act('residents:choose:'+id))return false;
    act('residents:talk',10);
    act('residents:say:mission',0,true);
    act('residents:say:arrival',0,true);
    return true;
  }
  function cenas(){
    if(comCenas)require('./lab/historia.cjs').cenas(s,msg=>log('cena',msg));
  }
  function story(){
    cenas();
    const q=D.story.find(q=>!s.village.quests[q.id]?.done);
    if(!q||q.talk==='npc_maelor'&&s.hour<20||q.talk==='npc_vaelrion')return;
    if(q.talk&&!visit(q.talk.slice(4)))return;
    act('quests:finish:'+q.id);
  }
  function pip(){
    if(!visit('pip'))return;
    if(!s.village.chainLog.sq_pip_1?.done){
      if(!s.village.chainLog.sq_pip_1)act('residents:request:sq_pip_1');
      act('services:objective:sq_pip_1',20);
      act('residents:scene:sq_pip_1:'+choice,10);
    }else{
      for(const [k,a] of [['letters',aid||mixed?'hand':'bag'],['hand','slow'],['bag','keep']]){
        if(act('residents:say:story_'+k,0,true)){act('residents:say:story_'+k+'_'+a,10);break;}
      }
    }
  }
  function field(n,fest=false){
    go('farm');const v=s.village;
    for(let i=0;i<v.plots.length;i++){
      const p=v.plots[v.index];
      if(p.seed)act('plots:harvest',5,true);
      const kind=fest?'thandra_wheat':s.bag.item_seed_carrot?'carrot':'wheat';
      if(!p.seed&&n>0&&s.bag['item_seed_'+kind]){
        if(!p.tilled)act('plots:till',5);
        if(act('plots:seed:item_seed_'+kind,5))n--;
      }
      if(p.seed&&!p.watered&&!fest){
        if(!v.water){s.x=.663;s.y=.646;act('water:fill',10);}
        act('plots:water',5);
      }
      act('plots:next');
    }
  }
  function ship(){
    go('farm');
    for(const id of Object.keys(s.bag).filter(x=>x.startsWith('item_crop_')||trade&&/item_material_(wood|fiber)/.test(x))){
      for(let i=s.bag[id];i>0;i--)if(!act('shipping:put:'+id,1))break;
    }
  }
  // Controle da transição. Busca só o material do próximo grau e uma amostra de prata.
  function mine(f){
    const target=['','copper','iron','silver'][s.adv.pick];
    const item='item_material_'+target+'_ore',need=[0,2,3,1][s.adv.pick];
    for(const n of f.nodes){
      if(!target||!n.remaining||require('../aventura-dados').ores[n.type]?.item!==item)continue;
      s.x=n.x;s.y=n.y;
      const id='av:mine:'+n.id;
      while(n.remaining>0&&(s.bag[item]||0)<need&&s.hour<18){
        if(!A.actions(s,'mine').some(o=>o.id===id&&!o.disabled))break;
        const before=n.remaining;
        log('minerar:'+target,E.dispatch(s,id));spend(5);
        if(n.remaining>=before)break;
      }
    }
  }
  function cave(count){
    if(mining){
      go('farm');
      if(s.adv.pick<3&&A.actions(s,'workshop').some(o=>o.id==='av:pick'&&!o.disabled)){
        const gold=s.gold;
        log('picareta',E.dispatch(s,'av:pick'),s.gold-gold);spend(20);
      }
    }
    if(s.adv.durability[s.adv.right]<12&&mode!=='sem-reparo'&&visit('brumdar')){
      const gold=s.gold;
      log('reparo',A.act(s,'av:repair:'+s.adv.right),s.gold-gold);spend(20);
    }
    go('cave');A.arrive(s,P.patamar('ascent'));
    const a=s.adv;peak=Math.max(peak,a.floor);log('entrar',a.floor);spend(30);
    let fought=0;
    for(let i=0;i<count&&s.hour<18&&!a.dead;i++){
      cenas();
      if(transition&&(a.carried.includes('water')||a.floor>=25&&(!mining||s.village.quests.mq_act2_01_records_of_silver?.done)))break;
      const f=a.visited[a.run+'-'+a.floor];
      if(mining&&!fought&&!s.village.quests.mq_act2_01_records_of_silver?.done)mine(f);
      const enemy=f.enemies.find(e=>e.hp>0&&!e.hidden&&!e.sealed&&!e.neutral);
      if(!enemy||fought>=(mode==='atalho'?1:2)&&!f.enemies.some(e=>e.boss&&e.hp>0)){
        fought=0;
        const before=a.floor;
        Object.assign(s,P.patamar('descent'));log('descer',A.act(s,'av:down'));spend(15);
        peak=Math.max(peak,a.floor);if(before===a.floor)break;
        continue;
      }
      require('./lab/preparo.cjs').treinar(s,build);fought++;
      const gold=s.gold,hp=s.hp;
      const won=fight(s,enemy,msg=>log('luta',msg),build,{habilidades:{},pocoes:0});
      log('luta',enemy.type+' '+hp+'→'+s.hp+' PV '+(won?'vitória':'recuo'),s.gold-gold);spend(30);
      if(won)kills++;else{retreats++;break;}
    }
    if(!a.dead)cenas();
    if(a.dead){ko++;log('retorno',A.act(s,'av:respawn'));}
    if(rescue&&a.corpse&&!a.dead){
      go('town');spend(20);
      const gold=s.gold;
      log('resgate',A.act(s,'av:recoverPaid'),s.gold-gold);
    }
    if(s.scene==='cave'){Object.assign(s,P.patamar('ascent'));log('superfície',A.act(s,'av:surface'));}
    assert.notEqual(s.scene,'cave');
    if(transition&&a.carried.includes('water')){
      go('town');spend(20);
      log('integrar',A.act(s,'av:integrate:water'));
    }
  }
  function festival(){
    go('town');s.x=stall.x;s.y=stall.y;spend(20);
    act('festival:festival');act('festival:enroll');
    field(5,true);
    go('town');s.x=stall.x;s.y=stall.y;spend(20);
    day.dry=s.village.plots.filter(p=>p.seed==='item_seed_thandra_wheat'&&!p.watered).length;
    day.festival=act('festival:festival-finish');
    field(0);
  }

  function supplies(d){
    const bread='item_consumable_food_bread',seed='item_seed_wheat';
    const meal=Object.keys(s.bag).find(id=>id.startsWith('item_dish_')&&s.bag[id])||bread;
    const n=d<=25||d>28?(trade?7:aid||mixed?3:1):0;
    const need=n-s.village.plots.filter(p=>p.seed).length;
    const hungry=s.hunger<45;
    if((need>(s.bag[seed]||0)||hungry&&!s.bag[meal])&&visit('sylveth')&&act('residents:selectshop')){
      if(hungry&&!s.bag[meal])act('market:buy:'+bread,5);
      for(let i=s.bag[seed]||0;i<need;i++)if(!act('market:buy:'+seed,2))break;
    }
    go('farm');
    if(hungry&&s.bag[meal]){
      for(let t=0;t<44;t++)A.tick(s,.25);
      log('comer',E.dispatch(s,'pack:food:'+meal));
      for(let t=0;t<12&&Mochila.pendingUse(s);t++)A.tick(s,.25);
      spend(10);
    }
    if(need>0)field(need);
  }
  for(let d=1;d<=duration;d++){
    assert.equal(s.day,d);
    day={d,weather:s.village.weather,wait:0,actions:[]};days.push(day);
    until(8);
    if(d===1)log('carta',F.act(s,'farm:letter'));
    field(d===1?(trade?6:explore?1:3):0);
    const maelor=s.village.quests.mq_act1_02_registros_perdidos?.done;
    const reserve=mode==='reservar'&&!s.village.chainLog.sq_dagna_1?.done;
    if((s.bag.item_material_stone||0)<5&&!maelor||reserve)
      for(let i=0;i<2;i++)if(!act('forest:stone',15,true))break;
    until(9);
    if(d===7)festival();
    if(d===21){
      go('town');s.x=stall.x;s.y=stall.y;spend(20);
      day.caravan=act('festival:festival');
    }
    if(d>7)supplies(d);
    if(d<3)story();
    if(!explore){
      pip();
      if(aid||mixed){
        const neighbors=['sylveth','dagna','gruta','renko','liora'];
        for(const name of mixed?[neighbors[(d-1)%neighbors.length]]:neighbors){
          if(!visit(name))continue;
          const key='sq_'+name+'_1';
          if(!s.village.chainLog[key])act('residents:request:'+key,0,true);
          if(name==='renko'&&!s.village.chainLog[key]?.done){
            go('town');
            for(let i=0;i<3;i++)act('services:objective:'+key,10,true);
            visit(name);
          }
          const o=V.actions(s,'residents').find(o=>o.id.startsWith('v:residents:scene:'+key+':')&&!o.disabled);
          if(o&&!(reserve&&name==='dagna'&&!maelor))act(o.id.slice(2),10);
        }
      }else{
        go('farm');for(let i=0;i<2;i++)act('forest:wood',15);
        act('forest:fruit',10,true);
        if(d===1&&visit('sylveth')){act('residents:selectshop');act('market:buy:item_seed_wheat',10);field(1);}
      }
    }
    if(explore||d===4||mixed&&[2,4,6].includes(d%7))cave(explore||mixed?8:2);
    ship();
    if(aid&&mode==='comprar'&&d===3&&visit('dagna')){
      act('residents:selectshop');
      for(let i=0;i<5;i++)act('market:buy:item_material_stone',2);
    }
    if(aid&&d<=3){
      until(18);
      if(visit('liora')){
        if(!s.village.chainLog.sq_liora_1?.done)act('residents:scene:sq_liora_1:inventar');
        else if(act('residents:say:story_song',0,true))act('residents:say:story_song_mime');
      }
    }
    if(d>=3){until(20);story();}
    if(d===7){
      go('farm');spend(20);until(20);
      const msg=E.dispatch(s,'mark:pray:mark_alihana_mirror');
      log('oração',msg);assert.match(msg,/Alihana/);
    }
    go('farm');until(21);
    day.end=status();assert.equal(s.day,d);day.wait=+day.wait.toFixed(2);
    const spoken=JSON.stringify(s.village.smallTalk);
    assert.ok(act('bed:sleep'));
    assert.ok(E.salvar(s,'teste',store));const before=status();
    s=E.carregar('teste',store);assert.ok(s);assert.deepEqual(status(),before);
    assert.equal(JSON.stringify(s.village.smallTalk),spoken);
    day.wake=status();
  }
  assert.equal(s.day,duration+1);
  return {seed,profile,mode,choice,start,finish:new Date().toISOString(),initial,days,final:status(),pending:Object.keys(s.village.chainLog).filter(k=>!s.village.chainLog[k].done),stories:s.village.stories,encounters:s.village.encounters,save:raw};
}
if(require.main===module){
  const runs=[];
  const season=process.argv.includes('--estacao'),repeat=!season&&process.argv.includes('--repetir');
  const seeds=repeat||season?[17,108,257,512,863]:process.argv.length===2?[192,73,401]:process.argv.slice(2).map(Number);
  const controls=season?{}:{ler:'altruista',comprar:'altruista','sem-reparo':'explorador'};
  if(repeat)Object.assign(controls,{reservar:'altruista',devolver:'oportunista',atalho:'explorador'});
  const out=path.resolve(__dirname,'../../Library/semana-perfis',season?'semeio':repeat?'rodada-2':'.');
  fs.mkdirSync(out,{recursive:true});
  for(const seed of seeds){
    for(const p of [...profiles,...Object.keys(controls)]){
      const {save,...r}=profiles.includes(p)?week(seed,p,'normal',season?28:7):week(seed,controls[p],p);
      fs.writeFileSync(path.join(out,seed+'-'+p+'.json'),JSON.stringify(r,null,2));
      fs.writeFileSync(path.join(out,seed+'-'+p+'.save'),save);
      runs.push({...r,days:r.days.map(({actions,...day})=>({...day,actions:actions.filter(a=>a[1]!=='plots:next')}))});
      const f=r.final;console.log(seed,p,f.gold,f.level,f.main,f.peak,f.kills,f.retreats,f.ko,Object.keys(f.friends).length,f.requests,r.days[6].festival);
    }
  }
  const folder=path.resolve(__dirname,'../evidencia/semana-perfis');
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,season?'semeio.json':repeat?'rodada-2.json':'partidas.json'),JSON.stringify(runs,null,1));
}
module.exports=week;
