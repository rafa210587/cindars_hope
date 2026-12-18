'use strict';
const A=require('../aventura'),G=require('../grimorio'),E=require('../estado'),P=require('../piso-caverna'),M=require('../mochila');
const {schools,custom,prepare}=require('./balanco-especializacoes.cjs'),assert=require('node:assert/strict');
const {Worker,isMainThread,workerData,parentPort}=require('node:worker_threads'),fs=require('node:fs'),path=require('node:path');
const specs=Object.entries(G.specialties).flatMap(([school,list])=>list.map(spec=>({school,spec})));
const {width:W,height:H}=P,dist=(p,q)=>Math.hypot((p.x-q.x)*W,(p.y-q.y)*H);
const dirs='right downright down downleft left upleft up upright'.split(' ');
const pilot=require('./piloto-tatico.cjs');
// A execução normal inclui todas as fichas. 0 congela o piloto inicial e 1 repete só as árvores afetadas.
const replay=process.env.PILOTO_VIGOR==='1',initial=process.env.PILOTO_VIGOR==='0';
const usesReserve=school=>['light','survival','crafting'].includes(school);
const batch=replay?'vigor':initial?'tatico':'final';
const seed=713,D=require('../aventura-dados');
const mode=process.argv[2],reserve=mode==='reserva-solo'||mode==='reserva-dupla';
const discoveries=mode==='descobertas'||mode==='controle-descobertas';
const isolatedPair=mode==='dupla-pisos',duo=discoveries||mode==='dupla'||isolatedPair||mode==='reserva-dupla',economy=duo||mode==='recursos'||reserve,field=mode==='expedicao'||economy&&!isolatedPair,supply=field||mode==='logistica',continuous=mode==='continua'||supply,targeted=mode==='revisao';
const pairs=require('./pares-campanha.cjs');
const resources={kits:'item_consumable_repair_kit_standard',arrows:'item_ammo_arrow_wood',potions:'item_consumable_potion_hp_medium',bombs:'item_consumable_bomb_physical',water:'item_consumable_irrigator_charge',camp:'item_consumable_camp_supply',dressings:'item_consumable_field_dressing'};
function pathTo(f,goal){
 const map=new Int32Array(96*64),queue=[],pt=i=>({x:(i%96+.5)/96,y:(Math.floor(i/96)+.5)/64});
 const idx=p=>Math.floor(p.y*64)*96+Math.floor(p.x*96);
 const open=i=>P.clear(pt(i).x,pt(i).y,f.nodes);
 let start=idx(goal);
 if(!open(start))start=[-1,1,96,-96,95,97,-95,-97].map(n=>n+start).find(open);
 if(!start)return ()=>goal;
 queue.push(start);map[start]=start;
 for(let q=0;q<queue.length;q++){
   const i=queue[q];
   for(const k of [1,-1,96,-96,95,-95,97,-97]){
     const j=i+k;
     if(map[j])continue;
     if(Math.abs(k)%96&&Math.abs(k)>1&&(!open(i+Math.sign(k)*96)||!open(j-Math.sign(k)*96)))continue;
     if(!open(j)){map[j]=-1;continue}
     {
       const p=pt(i),dest=pt(j);
       let clear=true;
       for(let n=1;n<5;n++)if(!P.clear(p.x+(dest.x-p.x)*n/5,p.y+(dest.y-p.y)*n/5,f.nodes)){clear=false;break}
       if(!clear)continue;
     }
     map[j]=i;queue.push(j);
   }
 }
 return s=>{
   if(dist(s,goal)<38)return goal;
   const i=idx(s),candidates=[0,1,-1,96,-96,95,-95,97,-97].map(t=>t+i).filter(j=>map[j]>0);
   if(!candidates.length)return goal;
   let j=candidates[0];
   if(j===start)return goal;
   const ahead=pt(map[j]);
   {
     for(let i=1;i<8;i++)if(!P.clear(s.x+(ahead.x-s.x)*i/8,s.y+(ahead.y-s.y)*i/8,f.nodes))return dist(s,pt(j))>1?pt(j):ahead;
   }
   return ahead;
 };
}
const potion='item_consumable_potion_hp_medium';
function run({school,spec},depth,state){
 const conserve=!initial&&usesReserve(school);
 const [weapon,attr,,route]=schools[school],skills=(custom[spec.id]||route).split(' ');
 const s=state||E.novo(),a=s.adv,act=k=>A.act(s,'av:'+k);
 const repairs=[],delivery={},spent={},prevStock={};
 const pair=duo?pairs.pairs[spec.id]:null;
 const usage={spent,casts:0,links:0,dodges:0,blocks:0,broken:false};
 function inventory(){
   if(!economy||a.dead)return;
   for(const k in resources){
     const amount=s.bag[resources[k]]||0;
     if(prevStock[k]>amount)spent[k]=(spent[k]||0)+prevStock[k]-amount;
     prevStock[k]=amount;
   }
 }
 if(!state){
 s.level=50;a.world=seed;a.floor=depth;a.awarded=25;
 prepare(s,school,skills,spec,depth%2?'a':'b');
 const level=s.level=Math.min(100,Math.max(50,depth)),extra=level-50;
 a.attributes[attr]+=Math.ceil(extra*.6);a.attributes.constitution+=Math.floor(extra*.4);
 let w=['blade','duelist'].includes(spec.id)?'sword_iron':weapon;
 w=w.split('_')[0]+'_'+({dagger:['steel','mithril'],sword:['steel','meteoric'],hammer:['steel','bromecian'],bow:['steel','meteoric'],staff:['oak','meteoric']})[w.split('_')[0]][depth>=75?1:0];
 a.right='weapon_'+w;assert(D.weapons[a.right]);a.durability[a.right]=continuous?A.durabilityMax(a,a.right):100;
 a.worn={armor:'item_armor_medium_'+(depth>=75?'bromecian':'steel')};
 assert(D.items[a.worn.armor]?.equippable);
 a.slots=skills.map(id=>G.catalog[id].action);
 s.bag.item_ammo_arrow_wood=100;s.bag[potion]=3;
 for(const id of ['bomb_physical','irrigator_charge','camp_supply','field_dressing','repair_kit_basic','repair_kit_standard','improvised_lure'])s.bag['item_consumable_'+id]=10;
 if(continuous){
   s.bag[potion]=20;s.bag.item_ammo_arrow_wood=school==='ranged'?600:0;
   s.bag.item_consumable_repair_kit_standard=15;
   for(const id of ['bomb_physical','irrigator_charge','camp_supply','field_dressing'])s.bag['item_consumable_'+id]=30;
 }
 if(pair)pairs.join(s,spec.id);
 const start=A.limits(s);Object.assign(s,{hp:start.hp,energy:start.energy,mana:start.mana});
 a.grace=1.5;A.arrive(s,P.patamar('ascent'));
 }else{
   assert.equal(a.floor,depth);
   for(let i=A.attributePoints(s);i>0;i--)act('attribute:'+(i%3?attr:'constitution'));
   if(supply&&(depth-1)%10===0){
     const stock={[potion]:20,item_consumable_repair_kit_standard:15};
     if(school==='ranged')stock.item_ammo_arrow_wood=600;
     for(const [id,count] of Object.entries(stock)){
       const missing=Math.max(0,count-(s.bag[id]||0));
       if(missing){delivery[id]=missing;s.bag[id]=count}
     }
   }
   inventory();
   for(const piece of [a.right,a.worn.armor]){
     const kit='item_consumable_repair_kit_standard';
     while(A.integrity(a,piece)<A.durabilityMax(a,piece)*(economy?(piece===a.right?.44:.35):supply?.65:.25)&&s.bag[kit]){
       const before=A.integrity(a,piece),stock=s.bag[kit];
       const msg=act('kitRepair:'+piece+':standard'),after=A.integrity(a,piece);
       const success=after>before&&stock-(s.bag[kit]||0)===1;
       repairs.push({piece,before,after,success,msg});
       if(!success||!supply)break;
     }
   }
 }
 inventory();
 let lastReady=a.allyTactics?.[pair?.key]?.ready||0,usedLink;
 const level=s.level,w=a.right.slice(7),limits=A.limits(s),doses=s.bag[potion]||0,arrows=s.bag.item_ammo_arrow_wood||0;
 const hostile={},seen=new WeakSet(),tactics={dodge:0,healer:0,attempt:0,interrupt:0};
 const watched=new Map(),ranged=school==='ranged'||w.startsWith('staff');
 const f=a.visited['1-'+depth],exit=P.patamar('descent'),bosses=f.enemies.filter(e=>e.boss);
 let target,guide,casts=0,basics=0,dmg=0,result='tempo',steps=0,walk=0;
 let anchor={x:s.x,y:s.y};
 const n=f.enemies.length;let beforeHit;
 const finds=[];
 const stops=mode==='descobertas'?(f.discoveries||[]).filter(p=>['altar','lake','pack','camp','crystal','spring','anvil'].includes(p.type)):[];
 const seenStops=new Set();let detour,deadline=0;
 function explore(steps){
   const useful=p=>!p.used&&!seenStops.has(p)&&(p.type==='lake'?s.hp<limits.hp*.9||s.mana<limits.mana*.65||s.energy<limits.energy*.6:p.type==='crystal'?s.mana<limits.mana*.6:p.type==='altar'?!(a.blessing?.until>a.clock+20):true);
   for(const p of stops){
     if(!useful(p)||dist(s,p)>72||!A.sight(s,s,p))continue;
     const i=f.discoveries.indexOf(p);
     const choice=A.actions(s,'discovery:'+i).find(r=>!r.disabled);
     if(choice){A.act(s,choice.id);if(p.used)finds.push(p.god||p.type)}
   }
   if(detour&&(!useful(detour)||steps>=deadline||dist(s,detour)<33)){seenStops.add(detour);detour=null;}
   if(!detour&&steps<390){
     detour=stops.find(p=>useful(p)&&['lake','altar'].includes(p.type)&&dist(s,p)<(p.type==='lake'?380:235)&&dist(s,p)>72&&A.sight(s,s,p));
     deadline=steps+17;
   }
   return detour;
 }
 for(;steps<450&&!a.dead;steps++){
   const boss=bosses.find(e=>e.hp>0&&!e.sealed),goal=boss||(stops.length&&explore(steps))||exit;
   if(!boss&&depth===101){result=(a.fragments.includes('hope')||a.carried.includes('hope'))?'fonte':'portão';break}
   if(!boss&&dist(s,exit)<38){
     act('down');result=a.floor>depth?'desceu':'portão';break;
   }
   if(target!==goal){target=goal;guide=pathTo(f,goal)}
   const {target:nearest,distance:gap,danger,cast:spell,healer}=pilot.plan(s,f,ranged,A.sight);
   const path=guide(s),face=nearest||path;
   // Em expedição, não persiga um apoio que ficou para trás depois do objetivo.
   const leaving=field&&!boss&&bosses.length>0;
   let p=!leaving&&(!conserve||gap<62)&&!ranged&&(healer||spell)&&gap>38&&gap<=98?nearest:path;
   let dodged=false;
   // Quem depende de vigor preserva ao menos uma técnica e o ataque seguinte.
   const roll= !conserve||s.energy>=44||s.hp<limits.hp*.30&&s.energy>=20;
   if(roll&&danger&&!(a.grace>a.clock)&&!(a.cooldowns.dodge>a.clock)&&!M.pendingUse(s)){
     const dir=pilot.escape(s,f,danger,path);
     if(dir>=0){
       a.heading=dirs[dir];act('dodge');
       if(a.cooldowns.dodge>a.clock){dodged=true;tactics.dodge++;p=s}
     }
   }
   a.heading=dirs[(Math.round(Math.atan2((face.y-s.y)*H,(face.x-s.x)*W)*4/Math.PI)+8)%8];
   if(!dodged&&steps>0&&steps%10===0){
     if(dist(anchor,s)<10){
       a.heading=dirs[(Math.round(Math.atan2((p.y-s.y)*H,(p.x-s.x)*W)*4/Math.PI)+8)%8];act('dodge');
     }
     anchor={x:s.x,y:s.y};
   }
   if(!dodged&&!M.pendingUse(s)){
    const stock=s.bag.item_consumable_repair_kit_standard||0;
    const need=field&&stock&&A.integrity(a,a.right)<=Math.max(3,A.durabilityMax(a,a.right)*.15);
    if(need&&steps%5===0&&!danger){
      const before=A.integrity(a,a.right),msg=act('kitRepair:'+a.right+':standard');
      const after=A.integrity(a,a.right);
      if(after>before)repairs.push({piece:a.right,before,after,msg,step:steps});
    }else if(s.hp<limits.hp*.55&&s.bag[potion]&&!M.useInfo(s,potion).blocked)M.act(s,'pack:food:'+potion);
    else if(nearest&&(!leaving||gap<44)&&(!field||s.energy>=12||ranged||spell)&&(steps%2===0||spell)){
      act('target:'+nearest.id);
      if(healer)tactics.healer++;
      let cast=false;
      if(spell&&(!conserve||s.energy>26)&&gap<=(ranged?185:53)){
        const index=skills.findIndex(id=>['P1','C21','D18'].includes(id)&&!(a.cooldowns[G.catalog[id].action]>a.clock));
        if(index>=0&&!(a.grimReady>a.clock)&&act('slot:'+index)===G.catalog[skills[index]].name){casts++;cast=true}
        if(!cast&&!(a.cooldowns.weapon>a.clock)){
          act(ranged?'light':'heavy');
          if(a.cooldowns.weapon>a.clock){basics++;cast=true}
        }
        if(cast&&!watched.has(spell)){watched.set(spell,nearest);tactics.attempt++}
      }
      if(danger&&!cast&&['duelist','paladin'].includes(spec.id))act('block');
      const opening=pair&&a.grimPair;
      const kit=opening&&!opening.used&&opening.until>a.clock&&G.kits.get(pair.key);
      const response=kit&&[kit,kit.previous].find(k=>k?.start===opening.id)?.finish;
      const order=response?[...skills.entries()].sort((x,y)=>Number(y[1]===response)-Number(x[1]===response)):skills.entries();
      if(!cast&&!(a.grimReady>a.clock))for(const [i,id] of order){
       const d=G.catalog[id];
       if(reserve&&['O03','O20','O05'].includes(id)){
         // Trinta cargas iniciais. Sobra de uma faixa continua disponível na próxima.
         const stock=s.bag[id==='O05'?resources.water:resources.bombs]||0;
         const floorBudget=Math.max(0,30-3*Math.ceil(depth/10));
         if(stock<=floorBudget)continue;
         if(!nearest.boss&&!nearest.eliteAffix&&!D.enemies[nearest.type]?.mini){
           if(stock<=floorBudget+2||f.enemies.filter(o=>o.hp>0&&!o.hidden&&!o.sealed&&dist(nearest,o)<70&&A.sight(s,nearest,o)).length<3)continue;
         }
       }
       if(economy&&id==='O06'&&A.integrity(a,a.right)>A.durabilityMax(a,a.right)*.55)continue;
       if(economy&&id==='S10'&&a.barrier>0)continue;
       if(conserve&&['S05','S21'].includes(id)&&s.hp>limits.hp*.70)continue;
       if(a.cooldowns[d.action]>a.clock||d.k===0&&gap>64)continue;
       if(act('slot:'+i)===d.name){casts++;cast=true;break}
      }
      if(!cast&&!(a.cooldowns.weapon>a.clock)&&(gap<55||school==='ranged'||w.startsWith('staff'))){act('light');basics++}
      if(s.energy<14)act('breathe');
    }
   }
   const prev={x:s.x,y:s.y},ratio=Math.min(1,24.2*A.speed(s)/(dist(s,p)||1));
   const nearby=f.enemies.filter(e=>e.hp>0&&!e.sealed&&dist(e,s)<65);
   P.move(s,s.x+ratio*(p.x-s.x),s.y+ratio*(p.y-s.y),f.nodes,nearby);
   if(dist(prev,s)<.1&&nearby.length>1){
     const k=Math.min(ratio,6/(dist(s,p)||1));
     P.abrirPassagem(s,{x:s.x+k*(p.x-s.x),y:s.y+k*(p.y-s.y)},f.nodes,nearby);
   }
   walk+=dist(s,prev);A.stepTrap(s,prev);
   if(supply)beforeHit={hp:s.hp,durability:A.integrity(a,a.right),arrows:s.bag.item_ammo_arrow_wood||0,potions:s.bag[potion]||0,kits:s.bag.item_consumable_repair_kit_standard||0};
   inventory();
   if(economy&&A.integrity(a,a.right)===0)usage.broken=true;
   const hp=s.hp;A.tick(s,.2);dmg+=Math.max(0,hp-s.hp);
   inventory();
   if(pair){
     const ready=a.allyTactics?.[pair.key]?.ready||0;
     if(ready>lastReady){usage.casts++;lastReady=ready}
     if(a.grimPair?.key===pair.key&&a.grimPair.used&&usedLink!==a.grimPair){
       usage.links++;usedLink=a.grimPair;
     }
   }
   for(const [q,e] of watched){
     if(e.pending!==q||e.hp<=0||a.clock>=q.at){
       if(a.clock<q.at&&e.hp>0&&!e.pending)tactics.interrupt++;
       watched.delete(q);
     }
   }
   if(process.env.RUN_HOSTIL)for(const v of A.effects(s)){
     if(seen.has(v))continue;
     seen.add(v);
     if(v.kind==='release'&&/^(aid|school)_/.test(v.art)){
       const key=v.art+'_'+v.rank;
       hostile[key]=(hostile[key]||0)+1;
     }
   }
 }
 if(a.dead)result='KO';
 if(economy)for(const e of f.enemies){usage.dodges+=e.dodges||0;usage.blocks+=e.blocks||0}
 return {s,row:{...(discoveries?{finds}:{}),...(economy?{usage}:{}),tactics,bossHp:bosses.map(e=>[e.type,e.hp,e.maxHp]),...(process.env.RUN_HOSTIL?{hostile}:{}),...(supply?{repairs,delivery,beforeHit}:{}),depth,level,w,n,result,time:steps/5,walk:Math.round(walk),kills:f.enemies.filter(e=>e.hp<=0).length,bosses:bosses.length,won:bosses.filter(e=>e.hp<=0).length,casts,basics,dmg:Math.round(dmg),hp:Math.round(s.hp),mana:Math.round(s.mana),vigor:Math.round(s.energy),potions:a.dead?null:doses-(s.bag[potion]||0),ammo:a.dead?null:arrows-(s.bag.item_ammo_arrow_wood||0),xp:s.xp,durability:a.durability[a.right]}};
}
if(!isMainThread){
 const rows=[];
 let state;
 for(const depth of workerData.depths){
   const {s,row}=run(workerData.build,depth,state);rows.push(row);
   if(continuous){state=s;if(row.result!=='desceu')break}
 }
 parentPort.postMessage(rows);
}else if(process.argv[2]==='pilot'){
 for(const depth of [1,5,10,20,50,74,75,90,100,101]){console.time('f');console.log(run(specs[+process.argv[3]||0],depth).row);console.timeEnd('f')}
}
else{
 const depths=targeted?[15,30,45,60,75,85,90,95,100,101]:Array.from({length:101},(_,i)=>i+1);
 const file=economy?mode:field?'expedicao':supply?'logistica':continuous?'continua':targeted?'ajuste':'';
 if(!file||isolatedPair)depths.reverse();
 const selection=reserve?specs.filter(b=>b.school==='crafting'):replay?specs.filter(b=>usesReserve(b.school)):specs;
 const queue=selection.slice(),out=[];
 async function worker(){
   while(queue.length){
     const build=queue.shift();
     const rows=await new Promise((resolve,reject)=>{
       const w=new Worker(__filename,{argv:mode?[mode]:[],workerData:{build,depths}});
       w.once('message',resolve);w.once('error',reject);
     });
     if(!file||isolatedPair)rows.reverse();out.push({...build,...(duo?{pair:pairs.pairs[build.spec.id]}:{}),rows});
     const count=k=>rows.filter(r=>r.result===k).length;
     console.log(build.spec.id,count('desceu'),count('KO'),count('tempo'),count('fonte'),rows.reduce((n,r)=>n+r.kills,0));
     fs.writeFileSync(path.join(__dirname,'../evidencia/campanha-27-'+batch+(file?'-'+file:'')+'.json'),JSON.stringify({seed,W,H,out:out.sort((a,b)=>a.spec.id.localeCompare(b.spec.id))}));
   }
 }
 Promise.all(Array.from({length:replay?7:field?8:12},worker)).then(()=>assert.equal(out.length,selection.length));
}
