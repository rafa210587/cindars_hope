'use strict';
// Grava somente em perfil de teste do navegador. Os cortes são marcados no relógio do áudio.
module.exports=async({evaluate,press,walk,sleep,scene,c,click})=>{
 const parte=process.env.PROTO_CINEMA;
 const marca=async nome=>evaluate("logAudio.push([Date.now()-epoch,'scene',"+JSON.stringify(nome)+"])");
 const passo=async(k,t)=>{await walk(k,t);await sleep(180)};
 const pos=()=>evaluate("[live.scene,live.day,Math.round(live.x*1500),Math.round(live.y*1000),FazendaVisual.room(live),document.querySelector('#shade').hidden]");
 const rota=async(area,ms)=>{
  console.log(area,await evaluate('filmeMapa.walkTo('+JSON.stringify(area)+')'));
  let anterior='',parado=0;
  for(let i=0;i<ms/300;i++){
   await sleep(300);const p=await pos(),chave=JSON.stringify(p);
   if(!p.at(-1)){await press('Escape','Escape');break}
   if(area.startsWith('>')&&p[0]===area.slice(1))break;
   parado=chave===anterior?parado+1:0;anterior=chave;if(parado>=5)break;
  }
  await evaluate("logAudio.push([Date.now()-epoch,'fim',"+JSON.stringify(area)+"])");
  console.log(area,await pos());await sleep(450);
 };
 await evaluate(`(()=>{
   window.preparar=(nome,dia,x,y,hora=11)=>{
     const s=Estado.novo(),v=s.village,cidade=nome.startsWith('cidade');
     Object.assign(s,{scene:cidade?'town':'farm',intro:-1,tutorial:false,hour:hora,day:dia,x:x/(cidade?1250:1500),y:y/(cidade?833:1000)});
     if(!cidade){
       v.homesBuilt=['barn','coop','cheese','kitchen'];
       for(const key of ['cow','cow#2','sheep','sheep#2','sheep#3','chicken','chicken#2','chicken#3','chicken#4'])
         v.herd['animal_'+key]={fed:1,neglect:0,days:5,stock:1,growing:0,bond:4};
       s.bag.item_seed_sunpepper=16;
       v.plots.forEach((p,i)=>{
        if(nome==='plantar'&&i<5)return;
        const seed=i<5?'item_seed_sunpepper':'item_seed_wheat';
        Object.assign(p,{tilled:true,seed,age:Aldeia.cropDays(seed),watered:true});
       });
     }
     window.recomendados={[nome]:{s}};
   }
 })()`);
 const abrir=async(nome,...args)=>{
  await evaluate('preparar(...'+JSON.stringify([nome,...args])+')');await scene(nome);await sleep(900);
 };
 if(parte==='florada'){
  await abrir('cidadeFlores',3,566,331);
  // Aguarda o próximo voo natural, sem adiantar o relógio da animação.
  await sleep(await evaluate('23000-performance.now()%23000'));
  await marca('voo');await sleep(6100);return;
 }
 if(parte==='calendario'){
  for(const i of [0,1,2,3]){
   await abrir('cidadeAno'+i,3+28*i,566,331);
   await sleep(3800);
   await abrir('cidadeRio'+i,3+28*i,375,419);
   await passo('a',1750);await sleep(850);
  }
  await abrir('cidadeNeve',87,714,424);
  await evaluate("live.village.weather='Neve'");
  await passo('d',2750);await sleep(1500);return;
 }
 if(parte==='portas'){
  for(const id of ['Bakery','AlchemyLab','Blacksmith','Inn']){
   const p=await evaluate("Mundo.places.town.find(p=>p.area==='door:House_"+id+"')");
   await abrir('cidade'+id,3,p.x*1250,p.y*833,id==='Inn'?20:12);
   await sleep(2150);await press('e','KeyE');await sleep(750);
   await walk('w',350);await sleep(750);
   if(await evaluate('live.scene')!=='interior')throw Error(id);
   await marca(id);await passo('w',620);await passo('a',490);await passo('d',850);await sleep(1250);
   if(id==='Inn'){
    await marca('corredor');
    if(!await evaluate("filmeMapa.walkTo('room:guest_01')"))throw Error('quarto de hóspedes');
    for(let j=0;j<70;j++){
     await sleep(200);
     if(await evaluate("Mundo.interiorGeo(live).roomAt(live.x,live.y)==='guest_01'"))break;
    }
    if(!await evaluate("Mundo.interiorGeo(live).roomAt(live.x,live.y)==='guest_01'"))throw Error('acesso ao quarto');
    await marca('quarto');await sleep(3200);
   }
  }
  await abrir('cidadeLua',3,566,331,21);
  await sleep(5400);
  return;
 }
 if(parte==='chefes'||parte==='abismo'){
  const obs=require('./arsenal-magico-campanha.cjs')([]);
  const final=parte==='abismo';
  for(const andar of final?[80]:[20,30,80]){
    await scene(andar);await sleep(420);
    await obs.locateGuardian({evaluate,event:()=>{},s:{panel:null},close:()=>{}});
    const tecla=(key,type)=>c('Input.dispatchKeyEvent',{key,code:'Key'+key.toUpperCase(),type});
    let key='',ultimo=0;
    for(let i=0;i<470;i++){
      const [hp,pv,resto,ponto,y,agora,vigor,rec]=await evaluate(`(()=>{
        const s=live,a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies.find(o=>o.boss);
        const r=[s.hp,e.hp,e.pending?.at-a.clock,window.recentVisibleBoss,(s.y-e.y)*2048,a.clock,s.energy,a.cooldowns.dodge];
        logAudio.push([Date.now()-epoch,'vida',s.hp,e.hp]);return r;
      })()`);
      if(!hp||!pv)break;
      if(final&&i===296){await tecla(key,'keyUp');key='';await marca('resistencia')}
      const nova=final&&i>=296?'':y>60?'w':y< -60?'s':key||'s';
      if(nova!==key){if(key)await tecla(key,'keyUp');key=nova;await tecla(key,'keyDown')}
      if(ponto)await c('Input.dispatchMouseEvent',{type:'mouseMoved',x:ponto.cx,y:ponto.cy,pointerType:'mouse'});
      if((!final||i<296)&&resto>0&&resto<.27&&!(rec>agora))await press(' ','Space');
      else if(hp<68&&andar!==80&&agora>ultimo+3){await press('z','KeyZ');ultimo=agora}
      else if(i%53===0)await press('1','Digit1');
      else if(i%31===3)await press('3','Digit3');
      else if(i%21===6||vigor<13&&i%6===1)await press('4','Digit4');
      else if(i%5===1&&vigor>12)await press('x','KeyX');
      await sleep(115);
    }
    if(key)await tecla(key,'keyUp');
    console.log(andar,await evaluate('logAudio.filter(x=>x[1]==="vida").at(-1)'));
    await sleep(andar===80?4700:2850);
  }
  return;
 }
 if(parte==='mina'){
  const {prepare}=require('./duelos-r22.cjs');
  await evaluate(`(()=>{
    window.recomendados={};
    for(let n=1;n<=4;n++){
      const s=structuredClone(duel),a=s.adv;
      a.floor=n;delete a.visited[a.run+'-'+n];Aventura.view(s);
      const f=a.visited[a.run+'-'+n],alvo=f.enemies.find(o=>o.hp&&!o.sealed);
      const q=(${prepare.toString()})(JSON.stringify(s),n,alvo.type,0,'parado',Estado,Aventura,PisoCaverna,n===4?36:155);
      const b=q.s.adv;
      for(const o of b.visited[b.run+'-'+n].enemies)delete o.sealed;
      b.spell=n===3?'spell_ice_nova':'spell_fireball';
      if(n===4){
        b.right='weapon_sword_iron';b.durability[b.right]=100;b.left=null;
        b.ranks.melee_whirl_cut=2;b.ranks.melee_battle_dash=1;b.ranks.melee_leap_attack=2;
        b.slots=['skill_melee_whirl_cut','skill_melee_battle_dash','skill_melee_leap_attack',null];
      }
      recomendados[n]=q;
    }
  })()`);
  const seq=[['x','3','x','4',' ','x','3','x','x'],['f','4',' ','x','f','4','x','f','x'],['4','f','3',' ','x','f','4','x','3'],['x','1','q',' ','2','x','3','1','q','x']];
  await sleep(1000);
  for(let n=1;n<=4;n++){
    await scene(n);await sleep(700);
    for(const [i,k] of seq[n-1].entries()){
      const d=await evaluate(`(()=>{const a=live.adv,f=a.visited[a.run+'-'+a.floor];
        const e=f.enemies.filter(o=>o.hp>0&&!o.sealed&&Aventura.sight(live,live,o)).sort((a,b)=>Math.hypot(a.x-live.x,a.y-live.y)-Math.hypot(b.x-live.x,b.y-live.y))[0];
        if(!e)return null;
        const dx=(e.x-live.x)*3072,dy=(e.y-live.y)*2048;
        return [Math.abs(dx)>Math.abs(dy)?dx<0?'a':'d':dy<0?'w':'s',Math.hypot(dx,dy)]})()`);
      if(!d)break;
      if(i===3)await walk(await evaluate('free'),330);
      else if(i)await walk(d[0],Math.max(80,Math.min(n===4?560:420,(d[1]-(n===4?25:120))*7)));
      await press(k,k===' '?'Space':/^[1-4]$/.test(k)?'Digit'+k:'Key'+k.toUpperCase());
      await sleep(k==='q'?940:740);
      await evaluate("logAudio.push([Date.now()-epoch,'acao',live.adv.effect?.kind,live.adv.effects?.at(-1)?.art||live.history[0]?.msg,live.hp])");
      if(await evaluate('live.adv.dead'))break;
    }
    await sleep(950);
  }
  return;
 }
 if(parte==='cidade'||parte==='estrada'){
  await sleep(8800);await evaluate("document.querySelector('#start').click()");await marca('intro');
  await sleep(5750);await press('Escape','Escape');await marca('fazenda');await sleep(1300);
  await passo('a',1230);await passo('w',930);await passo('d',760);
  await marca('estrada');await rota('>town',22500);await sleep(700);
  await marca('chegada');
  if(parte==='estrada')return;
  if(await evaluate("live.scene==='town'"))await rota('market',17500);
  for(const [i,x,y,alvo,outro] of [[0,634,404,'quests','market'],[1,490,398,'companions','shrine'],[2,712,406,'services','market'],[3,635,402,'quests','>farm']]){
   await abrir('cidade'+i,3+i*28,x,y,i===2?16:11);
   await rota(alvo,10800);await rota(outro,12500);
   await sleep(850);console.log(i,await pos());
  }
  return;
 }
 await scene('farm');await sleep(800);
 if(parte==='horta'){
  for(const nome of ['plantar','colher']){
    await abrir(nome,nome==='plantar'?31:39,625,388);
    for(let i=0;i<5;i++){
      if(i){
        const falta=await evaluate('FazendaVisual.location('+i+',live).x*1500-live.x*1500');
        await passo('d',Math.max(60,Math.round(falta*11.6)));
      }
      await evaluate('live.village.index='+i);
      const lista=nome==='plantar'?['till','seed:item_seed_sunpepper','water']:['harvest'];
      for(const op of lista){
        await evaluate(`(()=>{const id='v:plots:${op}';if(!filmeMapa.directPlot(id))filmeApi.action(id);logAudio.push([Date.now()-epoch,'acao',id,live.history[0]?.msg,live.village.index,live.x*1500,live.y*1000]);})()`);
        await sleep(1090);
      }
      console.log(i,await evaluate('[live.x*1500,live.village.plots[live.village.index].seed,live.history[0]?.msg]'));
    }
    await sleep(900);await passo('d',540);
  }
  return;
 }
 if(parte==='estacoes'){
  for(const [i,x,y,alvos] of [[0,631,724,['market','quests']],[1,490,398,['companions','shrine','market']],[2,712,406,['services','market']],[3,447,255,['services','quests','>farm']]]){
   await abrir('cidade'+i,3+i*28,x,y,i===2?16:11);
   for(const alvo of alvos)await rota(alvo,17000);
   await sleep(350);
  }
  return;
 }
 if(parte==='inverno'){
  await abrir('cidade3',87,447,255,13);
  await rota('services',15500);await rota('quests',12000);
  await rota('>farm',12000);await sleep(800);return;
 }
 if(parte==='casa'){
  await abrir('pasto',39,274,658);await passo('d',1530);await passo('a',2370);await passo('w',1050);await passo('d',1570);
  await abrir('aves',39,545,748);await passo('a',1100);await passo('d',1840);await passo('w',1080);await passo('a',1570);
  await abrir('varanda',39,831,462);await rota('farmhouse',11000);await marca('dentro');
  await passo('w',500);await passo('a',490);await passo('d',540);await sleep(900);
  await rota('farmhouse',6500);await marca('saida');await passo('s',620);
  await rota('>cave',20500);await sleep(2300);return;
 }
};
