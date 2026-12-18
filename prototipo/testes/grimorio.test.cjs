'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test'), assert=require('node:assert/strict');
const av=require('../aventura.js'),g=require('../grimorio.js'),D=require('../aventura-dados.js');
const setup=require('./grimorio-arena.cjs')(av,g);
function simulate(s,seconds=2){for(let i=0;i<seconds*10;i++)av.tick(s,.1)}
test('Vontade investida amplia só sete magias, em degraus, sem aumentar dano ou raio de cada meteoro',()=>{
 for(const [n,expected] of [[0,0],[4,0],[5,3],[9,3],[10,6],[20,12],[30,18],[40,24],[99,24]]){
  for(const d of Object.values(g.actions)){
   const boosted=['M05','M08','M11','M18','M20','M23','M24'].includes(d.id);
   const base=g.reference(d,2,45),p=g.reference(d,2,45,n);
   assert.equal(p.areaBonus,boosted?expected:0,d.id);
   assert.equal(p.power,base.power);
   assert.equal(p.count,base.count);
   assert.ok(Math.abs(p.radius-base.radius*(1+(d.id==='M08'?0:p.areaBonus)/100))<1e-6,d.id);
   if(d.id==='M24')for(let j=0;j<p.count;j++){
    const hit=profile=>g.pulsePoint(d.id,profile,j,{x:0,y:0},caveWidth,caveHeight);
    assert.equal(hit(p).radius,hit(base).radius);
   }
  }
 }
});
test('Vontade atinge a borda nova, sem estender a profundidade do cone e da muralha',()=>{
 for(const id of ['M05','M08','M11','M18','M20','M23'])for(const points of [0,40]){
  const {s,p,e,d}=setup(id,1);
  p.attributes={willpower:points};e.postureStun=100;
  const r=g.reference(d,1).radius;
  const edge=id==='M08'?g.halfWidth(id,106):r;
  const target={...e,id:'edge',y:e.y+(edge+4)/caveHeight};
  const far={...e,id:'far',x:s.x+(id==='M08'?240:106+r+4)/caveWidth};
  p.visited['1-1'].enemies.push(target,far);
  av.act(s,'av:target:'+e.id);
  assert.equal(av.act(s,'av:slot:0'),d.name);
  simulate(s,.4);
  assert.equal(target.hp<10000,points===40,id);
  if(id==='M08'||id==='M23')assert.equal(far.hp,10000,id);
 }
});

test('152 talentos, distribuição, rotas mínimas e transações sem compra duplicada',()=>{
 assert.equal(Object.keys(g.catalog).length,152);
 for(const code of 'DSO'){
  const {s,p}=setup();p.ranks={};p.points=17;p.grimPractice=Object.fromEntries(Object.keys(g.catalog).map(id=>[id,100]));
  assert.equal(Object.values(g.catalog).filter(d=>d.id[0]===code&&d.fx).length,15);
  av.act(s,'av:grim:'+code+'24:0');assert.equal(p.points,17);
  for(let i of [1,2,3,6,10,17,20,22,24]){
   const id=code+String(i).padStart(2,'0');
   for(let j=0;j<(i===24?1:2);j++){
    const before=p.points;av.act(s,'av:grim:'+id+':'+j);av.act(s,'av:grim:'+id+':'+j);
    assert.equal(p.points,before-1,id);
   }
  }
  assert.equal(p.points,0);
  p.points=3;
  for(const j of [1,2,2])av.act(s,'av:grim:'+code+'24:'+j);
  assert.equal(g.rank(p,code+'24'),3);assert.equal(p.points,1);
  av.act(s,'av:grim:'+code+'01:1');assert.equal(p.points,1);
 }
});
test('97 ativas em todas as patentes, oito direções, relógio real de combate e snapshot em voo',()=>{
 for(const d of Object.values(g.actions))for(let r=1;r<=d.maxRank;r++)for(let dir=0;dir<8;dir++){
   const {s,p}=setup(d.id,r,dir);
   assert.equal(av.act(s,'av:slot:0'),d.name,d.id+' '+dir);
   const energy=s.energy,mana=s.mana;
   av.act(s,'av:slot:0');assert.deepEqual([s.energy,s.mana],[energy,mana]);
   const copy=JSON.parse(JSON.stringify(s));simulate(copy,10);
   assert.ok(!copy.adv.grimCasts?.length,d.id);
   assert.ok(Number.isFinite(copy.adv.visited['1-1'].enemies[0].hp),d.id);
   assert.ok(av.effects(copy).some(e=>e.kind==='grimPulse'),d.id+' '+dir);
 }
});
test('30 kits fixos, níveis individuais e sinergia sem aprendizado antecipado',()=>{
 const sets=new Set();
 for(const [key,kit] of g.kits){
   const {s,e,p}=setup();s.village.party=[key];
   assert.deepEqual(g.unlocked(s,key),[kit.ids[0]]);
   av.rewardXp(s,49152);
   assert.deepEqual(g.unlocked(s,key),kit.ids);
   assert.equal(new Set(kit.ids).size,15);
   sets.add([...kit.ids].sort().join());
   assert.equal(kit.ids.filter(id=>g.catalog[id].fx).length,12);
   const copy=JSON.parse(JSON.stringify(s));assert.deepEqual(g.unlocked(copy,key),kit.ids);
 }
 assert.equal(sets.size,30);
});
test('crescimento medido, equipamento íntegro, recurso e reações',()=>{
 for(const [id,attr,weapon] of [['C01','strength','weapon_sword_mithril'],['D03','dexterity','weapon_bow_meteoric'],['M05','intelligence','weapon_staff_meteoric'],['O03','intelligence','weapon_hammer_bromecian']]){
   const {s,p,d}=setup(id);const get=()=>av.grimProfile(s,id,1).power;
   const base=get();p.attributes={[attr]:18};const trained=get();assert.ok(trained>base,id);
   p.right=weapon;p.durability[weapon]=80;const armed=get();assert.ok(armed>trained,id+' '+[base,trained,armed]);
   p.durability[weapon]=0;assert.ok(get()<armed);
 }
 const {s,p}=setup('D03');p.right='weapon_sword_iron';av.act(s,'av:slot:0');assert.equal(s.energy,100);
});
test('efeitos agendados não atravessam a saída da caverna',()=>{
 const {s}=setup('M24',2);av.act(s,'av:slot:0');s.scene='farm';simulate(s);assert.equal(s.adv.grimCasts,undefined);
});
test('30 companheiros escolhem técnicas aprendidas adequadas e abrem janela de dupla',()=>{
 for(const [key,kit] of g.kits){
   const {s,p,e}=setup();s.village.party=[key];s.village.companionXp={[key]:35000};
   e.postureStun=100;
   const techniques=new Set();
   for(let i=0;i<420;i++){
     av.tick(s,.1);
     if(p.grimPair?.until>p.clock){
       assert.equal(p.grimPair.rank,g.allyRank(s,key,p.grimPair.id));
       techniques.add(p.grimPair.id);
     }
   }
   assert.ok(techniques.size>=2,key);
   assert.ok([...techniques].every(id=>kit.ids.includes(id)&&g.catalog[id].fx),key);
   assert.ok(e.hp<10000,key);
 }
});

test('30 sequências preferenciais exigem o companheiro, a ordem e a janela no mesmo andar',()=>{
 for(const [key,k] of g.kits){
   const {s,p}=setup();s.village.party=[key];
   assert.ok(k.ids.includes(k.start)&&g.catalog[k.start].fx&&g.catalog[k.finish].damage,key);
   p.grimPair={key,id:k.start,run:p.run,floor:p.floor,until:p.clock+4};
   const q={id:k.finish};
   assert.equal(g.linkBonus(s,q),1.35);
   assert.equal(g.linkBonus(s,{id:'S24'}),1.15);
   assert.equal(g.linkBonus(s,{...q,ally:key}),1);
   s.village.party=[];assert.equal(g.linkBonus(s,q),1);s.village.party=[key];
   p.floor++;assert.equal(g.linkBonus(s,q),1);p.floor--;
   p.clock+=4;assert.equal(g.linkBonus(s,q),1);
 }
});
test('o dano recebido cresce com atributo, arma, patente e sinergia de breu',()=>{
 function damage(intelligence,weapon,r=1,duo=false){
   const {s,p,e}=setup('M05',r);e.postureStun=99;
   p.attributes={intelligence};p.right=weapon;p.durability[weapon]=50;
   if(duo){
     e.pitchUntil=p.clock+5;
     s.village.party=['npc_ozzra'];p.grimPair={key:'npc_ozzra',id:'O11',run:p.run,floor:p.floor,until:p.clock+4};
   }
   av.act(s,'av:slot:0');simulate(s,.4);return 10000-e.hp;
 }
 const low='weapon_staff_apprentice',high='weapon_staff_meteoric';
 const results=[damage(0,low),damage(20,low),damage(20,high),damage(20,high,2),damage(20,high,2,true)];
 assert.ok(results.every((n,i)=>n>(results[i-1]||0)),String(results));
});

test('401 fichas de patente seguem o perfil de combate e as nove supremas progridem',()=>{
 let total=0;
 for(const d of Object.values(g.catalog)){
   assert.equal(d.maxRank,d.fx?3:2);
   for(let r=1;r<=d.maxRank;r++){
     total++;
     const text=d.effect.replace(/\{([^}]+)\}/g,(_,values)=>values.split('|')[r-1]);
     assert.ok(text&&!/undefined|[{}]/.test(text),d.id);
     if(!d.fx)continue;
     const p=g.reference(d,r);
     assert.ok(p.cd>0&&p.mana+p.energy>0&&p.count<=20,d.id);
     if(d.damage)assert.ok(g.perHit(d,p)>0,d.id);
     if(r>1){
       const prior=g.reference(d,r-1);
       if(d.damage)assert.ok(g.perHit(d,p)>g.perHit(d,prior),d.id);
       if(g.shield.has(d.id))assert.ok(p.heal>prior.heal,d.id);
     }
   }
 }
 assert.equal(total,401);
 assert.deepEqual([1,2,3].map(r=>{
   const p=g.reference(g.catalog.M24,r);
   return [p.power,p.count,p.duration,p.radius];
 }),[[26,8,4,40],[34,14,6,60],[43,20,8,72]]);
});

// A bancada mantém defesa, posição inicial e alvo idênticos entre patentes.
test('dano por uso cresce em todas as técnicas ofensivas e patentes contra alvo em alcance',()=>{
 for(const d of Object.values(g.actions).filter(d=>d.damage)){
  for(const level of [1,20,50,80,100]){
   let before=0;
   for(let r=1;r<=d.maxRank;r++){
    const {s,e}=setup(d.id,r,0,level);
    if(g.self.has(d.id))e.x=s.x+32/caveWidth;
    e.postureStun=100;
    assert.equal(av.act(s,'av:slot:0'),d.name);
    simulate(s,10);
    const loss=10000-e.hp;
    assert.ok(loss>before,d.id+' nv '+level+' patente '+r+' · '+before+' → '+loss);
    before=loss;
   }
  }
 }
});
test('raio acompanha a patente e independe do nível do herói, inclusive no limite da área e sem ampliar tiros simples',()=>{
 for(const id of g.areas){
   const {s}=setup(id);
   const radius=(level,r)=>{s.level=level;return av.grimProfile(s,id,r).radius};
   assert.ok(radius(1,2)>radius(1,1),id);
   for(let r=1;r<=g.catalog[id].maxRank;r++){
     assert.equal(radius(80,r),radius(1,r),id);
     const base=radius(1,r);
     s.adv.ranks[g.catalog.M12.storage]=2;
     assert.equal(radius(80,r),base+(['M11','M13','M20'].includes(id)?6:0),id);
     delete s.adv.ranks[g.catalog.M12.storage];
   }
   assert.equal(radius(100,1),radius(80,1));
 }
 for(const id of ['M05','M24','C05','S20','O03'])for(const level of [1,10,80])for(let r=1;r<=g.catalog[id].maxRank;r++){
   const {s,p,e,d}=setup(id,r,0,level);
   if(g.self.has(id))e.x=s.x+30/caveWidth;
   e.postureStun=100;av.act(s,'av:target:'+e.id);
   assert.equal(av.act(s,'av:slot:0'),d.name);
   const q=p.grimCasts[0],rad=id==='M24'?37:q.p.radius;
   const targets=[-1,1,37].map(offset=>({...e,id:'b'+offset,x:q.x,y:q.y+(rad+offset)/caveHeight}));
   p.visited['1-1'].enemies.push(...targets);simulate(s,.4);
   assert.ok(targets[0].hp<10000,id+' dentro');
   if(id==='O03'&&r===3)assert.ok(targets[1].hp<10000&&targets[1].hp>targets[0].hp,'estilhaços');
   else assert.equal(targets[1].hp,10000,id+' fora');
   assert.equal(targets[2].hp,10000,id+' além dos estilhaços');
 }
 const {s}=setup('D03');s.level=1;const r=av.grimProfile(s,'D03',1).radius;
 s.level=80;assert.equal(av.grimProfile(s,'D03',1).radius,r);
});
test('reação da passiva é automática e o aviso não consome outro atalho',()=>{
 for(const r of [1,2]){
   const {s,p,e}=setup('M10');e.wetUntil=8;e.postureStun=100;
   p.ranks[g.catalog.M19.storage]=r;
   av.act(s,'av:slot:0');const mana=s.mana;simulate(s,.4);
   assert.equal(s.mana,mana+r);
   assert.equal(av.effects(s).filter(x=>x.kind==='grimPassive'&&x.code==='M19').length,1);
   assert.equal(p.slots.filter(Boolean).length,1);
 }
});
test('30 aberturas reais e respostas do herói em cada patente causam impacto com sinergia',()=>{
 for(const [key,kit] of g.kits)for(let r=1;r<=g.catalog[kit.finish].maxRank;r++){
   const {s,p,e,d}=setup(kit.finish,r);e.postureStun=100;
   s.village.party=[key];s.village.companionXp={[key]:35000};
   for(let j=0;j<420&&p.grimPair?.id!==kit.start;j++)av.tick(s,.1);
   assert.equal(p.grimPair?.id,kit.start,key);
   // Normaliza a distância de resposta após o deslocamento da abertura.
   e.x=s.x+(d.k===0?40:95)/caveWidth;e.y=s.y;
   av.act(s,'av:target:'+e.id);
   const before=e.hp;
   assert.equal(av.act(s,'av:slot:0'),d.name,key);
   simulate(s,.6);
   assert.ok(e.hp<before&&av.effects(s).some(ev=>ev.code==='link'),key+' '+d.id);
 }
});

test('todos os 401 investimentos debitam um ponto e só as 97 ativas usam atalhos',()=>{
 for(const school of g.schools){
  const {s,p}=setup();p.ranks={};p.points=1+school.rows.flat().reduce((n,id)=>n+g.catalog[id].maxRank,0);p.grimPractice=Object.fromEntries(Object.keys(g.catalog).map(id=>[id,100]));p.slots=[null,null,null,null];
  for(const row of school.rows)for(const id of row){
   const d=g.catalog[id];
   for(let r=0;r<d.maxRank;r++){
    const before=p.points;
    assert.equal(g.check(p,d),'',d.id);
    av.act(s,'av:grim:'+d.id+':'+r);
    assert.equal(p.points,before-1,d.id);assert.equal(g.rank(p,d.id),r+1);
    if(!d.fx)assert.equal(d.action,null);
    assert.deepEqual(p.slots,[null,null,null,null]);
   }
   assert.ok(g.check(p,d));
  }
  assert.equal(p.points,1);
 }
});
test('passivas permanentes, reduções de custo, extensão da área e recuperação em grupo',()=>{
 for(const r of [1,2]){
  const {s,p,e}=setup('M05');
  const learn=id=>p.ranks[g.catalog[id].storage]=r;
  const profile=id=>av.grimProfile(s,id,1);
  const mana=profile('M05').mana,energy=profile('O03').energy,heal=profile('S05').energy,area=profile('M11').radius;
  for(const id of ['M04','M02','O07','S22','S04','S02','M12','M22'])learn(id);
  assert.equal(av.limits(s).mana,100+10*r);assert.equal(av.limits(s).hp,100+5*r);assert.equal(av.limits(s).energy,100+10*r);
  assert.equal(profile('M05').mana,mana-r);assert.equal(profile('O03').energy,energy-r);
  assert.equal(profile('M11').radius,area+3*r);assert.equal(profile('S05').energy,heal);
  s.village.party=['npc_pip'];assert.equal(profile('S05').energy,heal-r);s.village.party=[];
  e.postureStun=10;
  for(const i of [-1,1])p.visited['1-1'].enemies.push({...e,id:'bat'+i,y:e.y+i*20/caveHeight});
  av.act(s,'av:slot:0');const spent=s.mana;simulate(s,.4);
  assert.equal(s.mana,spent+Math.min(3*r,Math.floor(profile('M05').mana*.75)));
  assert.equal(av.effects(s).filter(x=>x.code==='M22').length,1);
 }
});
test('trocar de piso cancela a chuva e a sinergia, inclusive ao voltar imediatamente',()=>{
 const {s,p}=setup('M24',3);
 av.act(s,'av:slot:0');p.grimPair={key:'npc_pip',until:4,run:p.run,floor:p.floor};
 av.act(s,'av:down');assert.equal(p.floor,2);
 assert.equal(p.grimCasts,undefined);assert.equal(p.grimPair,undefined);
 av.act(s,'av:up');assert.equal(p.floor,1);
 simulate(s,1);assert.ok(!av.effects(s).some(e=>e.kind==='grimPulse'));
});

test('450 habilidades progridem pelo XP individual, sem gastar pontos e sem treinar ausentes',()=>{
 for(const [key,kit] of g.kits){
  const {s,p}=setup();s.village.party=[key];p.ranks={};
  for(let level=1;level<=100;level++){
   if(level>1)av.rewardXp(s,12*(2*level-3));
   assert.equal(g.allyLevel(s,key),level);
   kit.ids.forEach((id,i)=>assert.equal(g.allyRank(s,key,id),
     level>=[5,9,13,18,25,33,44,56,70,16,28,38,50,62,80][i]?2:level>=[1,3,6,10,15,22,30,40,55,8,18,26,36,48,65][i]?1:0));
  }
  assert.deepEqual(p.ranks,{});
  const copy=JSON.parse(JSON.stringify(s));copy.village.party=[];
  av.rewardXp(copy,200);assert.equal(copy.village.companionXp[key],12*99**2);
  assert.ok(kit.ids.every(id=>g.allyRank(copy,key,id)===2));
 }
});
test('potência relativa dos 30 parceiros por sequência, com e sem equipamento',()=>{
 for(const [key,kit] of g.kits)for(const level of [1,36,100]){
  const {s,p}=setup('M01',1,0,level);p.ranks={};
  s.village.party=[key];s.village.companionXp={[key]:120000};
  for(const weapon of ['','weapon_staff_meteoric','weapon_sword_iron']){
   const m={key,gear:{id:weapon}};
   const inRange=(x)=>assert.ok(x>=.799999&&x<=.880001,key+' '+x);
   inRange(av.companionPower(s,m)/av.stats(s).find(x=>x.id==='lightDamage').value);
   for(const id of kit.ids.filter(id=>g.catalog[id].fx))for(const r of [1,2]){
    const ally=av.grimProfile(s,id,r,m),hero=av.grimProfile(s,id,r);
    inRange(ally.power*ally.count/(hero.power*hero.count));
    assert.equal(ally.heal,Math.floor(ally.factor*hero.heal));
    p.ranks[g.catalog[id].storage]=1;
    const capped=av.grimProfile(s,id,r,m),first=av.grimProfile(s,id,1);
    assert.ok(capped.power*capped.count<=first.power*first.count*.880001);
    p.ranks={};
   }
  }
 }
});
test('pressões simultâneas de três monstros não acumulam dano no mesmo instante',()=>{
 const {s,e,p}=setup();
 p.grace=0;
 const f=p.visited['1-1'];
 for(let i=0;i<3;i++){
   const o=i?{...e,id:'cinder-'+i}:e;
   o.type='enemy_cinder_spitter';o.level=50;o.stun=0;
   o.pending={id:'action_cinder_shade_melee',at:.1,pressure:43,element:'physical',areas:[{x:s.x,y:s.y,radiusPx:40}]};
   if(i)f.enemies.push(o);
 }
 av.tick(s,.1);
 assert.equal(s.hp,100-Math.round(43*1.12));
 assert.equal(f.enemies.filter(o=>o.pressureAt).length,1);
 assert.ok(f.enemies.every(o=>!o.pending));
});

test('compras e reforços mantêm as três escolas competitivas em profundidade',()=>{
 for(const [id,attr,starter,upgrade] of [
   ['C01','strength','weapon_sword_iron','weapon_sword_steel'],
   ['D01','dexterity','weapon_bow_basic','weapon_bow_steel'],
   ['M01','intelligence','weapon_staff_apprentice','weapon_staff_oak']
 ]){
   const {s,p}=setup(id,2,0,75);p.attributes={[attr]:49};
   const power=()=>av.grimProfile(s,id,2);
   p.right=starter;p.durability[starter]=80;
   const original=power();assert.equal(original.mastery,.7);
   p.upgrades={[starter]:{rank:5,runes:[],element:'none'}};
   const forged=power();assert.equal(forged.mastery,1);assert.ok(forged.power>original.power);
   p.right=upgrade;p.durability[upgrade]=80;assert.ok(power().power>original.power,id);
   s.level=10;p.upgrades={};p.right=starter;assert.equal(power().mastery,1);
 }
});

test('a barreira de magia e o disparo de arco respeitam o custo e o efeito exibidos',()=>{
 const mage=setup('M06',1,0,10);
 const shield=av.grimProfile(mage.s,'M06',1);
 assert.equal(shield.cd,6);assert.equal(shield.heal,22);
 av.act(mage.s,'av:slot:0');
 assert.equal(mage.p.barrier,shield.heal);
 assert.equal(mage.p.cooldowns[mage.d.action],shield.cd);
 const bow=setup('D03',1,0,10);
 bow.e.postureStun=100;bow.p.target=bow.e.id;
 const shot=av.grimProfile(bow.s,'D03',1);
 assert.equal(shot.energy,5);assert.equal(shot.power,25);
 av.act(bow.s,'av:slot:0');
 assert.equal(bow.s.energy,100-shot.energy);
 assert.equal(bow.s.bag.item_ammo_arrow_wood,19);
 simulate(bow.s,1);assert.ok(bow.e.hp<10000);
});
