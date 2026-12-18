'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),D=require('../aventura-dados');
const P=require('../piso-caverna');
function arena(id='sword_steel',px=30){
  const s={scene:'cave',day:1,hour:8,gold:100,hp:100,energy:100,mana:100,level:1,xp:0,x:.5,y:.5,bag:{item_ammo_arrow_wood:10}};
  A.init(s);const a=s.adv;a.world=713;a.heading='right';a.right='weapon_'+id;a.durability[a.right]=100;
  const e={id:'alvo',type:'enemy_kobold_scout',hp:300,maxHp:300,x:s.x+px/caveWidth,y:s.y,phase:1,next:100};
  a.target=e.id;
  const f=a.visited['1-1']={depth:1,layout:1,enemies:[e],nodes:[],sites:[],trap:false,
    terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  return {s,a,e,f};
}
test('o impulso bate na primeira criatura e a rolagem sai pela lateral livre do cerco',()=>{
  for(const cmd of ['dash','dodge']){
    const {s,e,f}=arena('sword_steel',23),start={x:s.x,y:s.y};
    for(const dx of [-23,50,-50,78])f.enemies.push({...e,id:'vizinho'+dx,x:s.x+dx/caveWidth});
    A.act(s,'av:'+cmd);
    const dx=(s.x-start.x)*caveWidth,dy=(s.y-start.y)*caveHeight;
    assert.ok(f.enemies.every(o=>P.separado(s,o)));
    if(cmd==='dash'){
      assert.ok(dx>0&&dx<=7.001);assert.equal(dy,0);
      A.tick(s,.04);assert.equal(s.hp,97);
    }else{
      assert.ok(dx>30&&Math.abs(dy)>8);
      assert.ok(Math.hypot(dx,dy)<=A.dodgeDistance(s)+.001);
      A.tick(s,.04);assert.equal(s.hp,100);
    }
  }
});
test('o ângulo manual e a direção livre não giram até um alvo lateral nos oito rumos',t=>{
  const prior=globalThis.MiraControle;
  t.after(()=>{if(prior)globalThis.MiraControle=prior;else delete globalThis.MiraControle;});
  const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
  for(const [i,dir] of dirs.entries())for(const manual of [false,true]){
    const angle=i*Math.PI/4;
    globalThis.MiraControle={vetor:()=>manual?{x:Math.cos(angle),y:Math.sin(angle)}:null};
    for(const [weapon,r,degrees,hit] of [['spear_steel',60,6,true],['spear_steel',60,19,false],
      ['dagger_steel',28,28,true],['dagger_steel',28,50,false],['sword_steel',38,50,true],
      ['sword_steel',38,67,false],['sword_blackstone',44,63,true],['axe_steel',46,70,false],
      ['hammer_steel',39,20,true],['hammer_steel',39,65,false]]){
      const {s,a,e}=arena(weapon),theta=angle+degrees*Math.PI/180;
      a.heading=dir;if(!manual)a.target=null;
      e.x=s.x+Math.cos(theta)*r/caveWidth;e.y=s.y+Math.sin(theta)*r/caveHeight;
      const msg=A.act(s,'av:light');A.advanceWeapons(s,1);
      assert.equal(e.hp<300,hit,[dir,manual,weapon,degrees].join(' '));
      assert.equal(msg==='Golpe no ar.',!hit);
    }
  }
});
test('colisão durante avanço da IA respeita guarda, esquiva e imunidade de chegada',()=>{
  for(const mode of ['normal','block','grace','dodge','stun']){
    const {s,a,e,f}=arena('sword_steel',18);
    if(mode==='block')A.act(s,'av:block');
    if(mode==='grace')a.grace=1;
    if(mode==='dodge'){a.heading='left';A.act(s,'av:dodge');e.x=s.x+18/caveWidth;}
    if(mode==='stun')e.postureStun=1;
    P.move(e,s.x,s.y,f.nodes,[s],null,s);
    assert.ok(P.separado(s,e));
    A.tick(s,.02);
    assert.equal(s.hp,mode==='normal'?97:100,mode);
  }
});
test('um toque por aproximação, sem dano acumulado no cerco nem pulso por tempo',()=>{
  const {s,e,f}=arena('sword_steel',17);
  const other={...e,id:'outro',x:s.x-17/caveWidth};f.enemies.push(other);
  for(let i=0;i<80;i++){
    e.x=s.x+17/caveWidth;other.x=s.x-17/caveWidth;
    P.encostar(s,e);P.encostar(s,other);A.tick(s,.025);
  }
  assert.equal(s.hp,97);
  e.x+=50/caveWidth;other.x-=50/caveWidth;A.tick(s,.025);
  e.x=s.x+17/caveWidth;P.encostar(s,e);A.tick(s,.025);
  assert.equal(s.hp,94);
  e.x+=50/caveWidth;A.tick(s,.025);
  e.x=s.x+17/caveWidth;P.encostar(s,e);A.tick(s,.025);
  assert.equal(s.hp,94);
});
test('a saída apertada desloca só o corpo comum livre e mantém bases separadas',()=>{
  for(const mode of ['normal','boss','huge','windup','solo']){
    const {s,e,f}=arena('sword_steel',17),start=s.x;
    if(mode==='boss')Object.assign(e,{boss:true,x:s.x+23/caveWidth});
    if(mode==='huge')Object.assign(e,{type:'enemy_lava_bulwark',x:s.x+25/caveWidth});
    if(mode==='windup')e.pending={at:1};
    if(mode!=='solo')f.enemies.push({...e,id:'outro',x:s.x-28/caveWidth});
    const dest={x:s.x+3/caveWidth,y:s.y};
    assert.equal(P.abrirPassagem(s,dest,f.nodes,f.enemies),mode==='normal',mode);
    assert.equal(s.x,mode==='normal'?dest.x:start);
    assert.ok(f.enemies.every(o=>P.separado(o,s)));
  }
});
test('contato no perímetro e erro logo fora dele, por porte e direção',()=>{
  const sizes={enemy_cave_mite:2,enemy_kobold_scout:4,enemy_construct_sentry:7,
    enemy_corrupted_bone_knight:11,enemy_lava_bulwark:16,boss_ithryndor:21};
  for(const [type,r] of Object.entries(sizes))for(const weapon of ['sword_steel','hammer_steel','spear_steel','bow_steel']){
    for(let i=0;i<8;i++)for(const extra of [0,.01]){
      const {s,e}=arena(weapon),angle=i*Math.PI/4;
      const d=A.stats(s).find(x=>x.id==='reach').value+r-(weapon==='bow_steel'?4:0)+extra;
      Object.assign(e,{type,x:s.x+Math.cos(angle)*d/caveWidth,y:s.y+Math.sin(angle)*d/caveHeight});
      const label=[type,weapon,i,d].join(' ');
      assert.equal(A.weaponTargetInReach(s,e.id),!extra,label);
      assert.equal(A.act(s,'av:light')==='Golpe no ar.',!!extra,label);
      A.advanceWeapons(s,1);
      assert.equal(e.hp<300,!extra,label);
    }
  }
});
test('a mira livre não vira de costas, a seleção explícita pode virar',()=>{
  for(const marked of [true,false]){
    const {s,e,a}=arena('sword_steel',-30);
    if(!marked)a.target=null;
    assert.equal(A.act(s,'av:light')==='Golpe no ar.',!marked);
    A.advanceWeapons(s,1);assert.equal(e.hp<300,marked);
  }
});
test('o contato acompanha o corpo que se afasta durante a preparação',()=>{
  for(const delta of [2,6]){
    const {s,e}=arena('sword_steel',42.2);
    A.act(s,'av:light');A.advanceWeapons(s,.05);
    assert.equal(e.hp,300);e.x+=delta/caveWidth;
    A.advanceWeapons(s,.2);assert.equal(e.hp<300,delta===2);
  }
});
test('borda lateral do setor, ponta da lança e cabeça do martelo com mira fixa',t=>{
  const prior=globalThis.MiraControle;
  t.after(()=>{if(prior)globalThis.MiraControle=prior;else delete globalThis.MiraControle;});
  globalThis.MiraControle={vetor:()=>({x:1,y:0})};
  for(const [weapon,x,y,expected] of [['sword_steel',20,31,true],['sword_steel',20,36,false],
    ['spear_steel',10,7,true],['spear_steel',10,9,false],['hammer_steel',10,21,true],['hammer_steel',10,24,false]]){
    const {s,e}=arena(weapon,x);e.y+=y/caveHeight;
    const msg=A.act(s,'av:light');A.advanceWeapons(s,1);
    assert.equal(e.hp<300,expected,[weapon,x,y].join(' '));
    assert.equal(msg==='Golpe no ar.',!expected);
  }
});
test('derrubar um vizinho preserva o alvo principal e não duplica o Sifão',()=>{
  const {s,a,e,f}=arena('sword_steel',26);
  const forge=require('../equipamento-jogo');
  s.gold=9999;s.hp=40;
  forge.act(s,'forge:'+a.right+':leech');
  const other={...e,id:'secundario',hp:1,y:e.y+15/caveHeight};
  f.enemies.push(other);
  A.act(s,'av:light');A.advanceWeapons(s,1);
  assert.equal(other.hp,0);assert.ok(e.hp>0);assert.equal(a.target,e.id);
  const impact=A.effects(s).find(ev=>ev.kind==='impact'&&ev.resolved);
  assert.ok(Math.abs(s.hp-40+a.leechCarry-(300-e.hp)*(impact.critical?.03:.015))<1e-7);
});
test('a espada cobre o setor de contato em oito rumos e não replica o custo',()=>{
  for(let i=0;i<8;i++){
    const {s,a,e,f}=arena('sword_steel',26);
    function at(id,offset,r=26){
      const angle=i*Math.PI/4+offset;
      return {...e,id,x:s.x+r*Math.cos(angle)/caveWidth,y:s.y+r*Math.sin(angle)/caveHeight};
    }
    const list=[at('alvo',0),at('esquerda',-.7),at('direita',.7),at('costas',Math.PI),at('lado',1.35),at('longe',0,86)];
    f.enemies=list;
    A.act(s,'av:light');const energy=s.energy;
    A.advanceWeapons(s,1);
    const losses=list.map(unit=>300-unit.hp);
    assert.ok(losses[0]>losses[1]&&losses[1]>0&&losses[2]>0,JSON.stringify(losses));
    assert.deepEqual(losses.slice(3),[0,0,0]);
    assert.equal(s.energy,energy);assert.equal(a.durability[a.right],99);
  }
});
test('machado pesado amplia o arco, lança é estreita e flecha para no primeiro corpo',()=>{
  for(const [id,cmd,count] of [['axe_steel','light',3],['axe_steel','heavy',4],['spear_iron','light',1],['bow_steel','light',1]]){
    const {s,e,f}=arena(id,24);
    for(let i=0;i<3;i++)f.enemies.push({...e,id:'vizinho'+i,y:e.y+[14,-14,22][i]/caveHeight});
    A.act(s,'av:'+cmd);A.advanceWeapons(s,1);
    assert.equal(f.enemies.filter(x=>x.hp<300).length,count,id);
  }
});
test('Bola de Fogo e Espinho explodem na vítima, respeitam o raio e não vazam por paredes',()=>{
  for(const [spell,radius] of [['spell_fireball',72],['spell_ice_spike',44]]){
    const {s,a,e,f}=arena('staff_apprentice',110);
    // Centro da célula 32, para haver uma parede até a vítima a 40 px.
    s.y=e.y=32.5/64;
    a.grimoire.push(spell);a.spell=spell;
    const near={...e,id:'near',x:e.x+18/caveWidth},edge={...e,id:'edge',x:e.x+radius/caveWidth},
      out={...e,id:'out',x:e.x+(radius+1)/caveWidth},wall={...e,id:'wall',y:e.y+40/caveHeight};
    f.enemies.push(near,edge,out,wall);
    const col=Math.floor(wall.x*96);
    f.terrain.mine.rows[33]='.'.repeat(col)+'#'+'.'.repeat(95-col);
    const mana=s.mana;
    A.act(s,'av:cast');
    assert.equal(e.hp,300);for(const enemy of f.enemies)enemy.postureStun=enemy.recoverUntil=10;
    A.tick(s,.25);A.tick(s,.2);
    assert.ok(e.hp<near.hp&&near.hp<edge.hp&&edge.hp<300,[spell,e.hp,near.hp,edge.hp].join());
    assert.equal(out.hp,300);assert.equal(wall.hp,300);
    assert.equal(s.mana,mana-D.spells[spell].mana);
    assert.equal(A.effects(s).find(x=>x.art===spell&&x.kind==='magic').blastPx,radius);
  }
});
test('Fagulha II estoura na presa e só alcança os dois vizinhos mais próximos',()=>{
  const setup=require('./grimorio-arena.cjs')(A,require('../grimorio'));
  for(const rank of [1,2]){
    const {s,p,e}=setup('M01',rank),list=p.visited['1-1'].enemies;
    for(const dy of [22,-26,35])list.push({...e,id:'v'+dy,y:e.y+dy/caveHeight});
    A.act(s,'av:slot:0');for(let n=0;n<9;n++)A.tick(s,.05);
    assert.equal(list.filter(x=>x.hp<10000).length,rank===2?3:1);
    assert.equal(list[3].hp,10000);assert.ok(e.hp<list[1].hp);
  }
});
test('o custo entra no comando, o dano só na fase de contato, inclusive no último uso',()=>{
  for(const id of Object.keys(D.weapons))for(const cmd of ['light','heavy']){
    const {s,e,a}=arena(id.slice(7),20);a.durability[id]=1;
    A.act(s,'av:'+cmd);
    const ev=A.effects(s).find(v=>v.kind===cmd);
    assert.ok(ev.delaySeconds>0,id);assert.equal(e.hp,300);assert.equal(a.durability[id],0);
    const paid=s.energy;assert.ok(paid<100);
    A.advanceWeapons(s,ev.delaySeconds-.0001);assert.equal(e.hp,300,id);
    A.advanceWeapons(s,.0001);
    if(ev.projectile){assert.equal(e.hp,300,id);A.advanceWeapons(s,.1);}
    assert.ok(e.hp<300,id);
    const remaining=e.hp;
    A.advanceWeapons(s,2);assert.equal(e.hp,remaining);assert.equal(s.energy,paid);
    assert.equal(A.effects(s).filter(v=>v.kind==='impact'&&v.resolved).length,1);
  }
});
test('a IA pode sair do arco antes da descida ou entrar na trajetória de um golpe livre',()=>{
  for(const swap of [true,false]){
    const {s,e}=arena('axe_steel',swap?40:128);
    A.act(s,'av:heavy');
    e.x=s.x+(swap?-40:40)/caveWidth;
    A.advanceWeapons(s,1);
    assert.equal(e.hp===300,swap);
  }
});
test('a mira acompanha a preparação, depois o alvo pode esquivar sem curva da flecha',()=>{
  for(const id of ['bow_steel','crossbow_steel','wand_fire','staff_oak']){
    const {s,e}=arena(id,70);A.act(s,'av:light');
    const ev=A.effects(s).find(v=>v.kind==='light');
    e.y+=25/caveHeight;A.advanceWeapons(s,ev.delaySeconds+.01);
    assert.ok(ev.flight.y>s.y);assert.equal(e.hp,300);
    e.y-=50/caveHeight;A.advanceWeapons(s,1);
    assert.equal(e.hp,300);assert.equal(ev.done,true);
    assert.equal(s.bag.item_ammo_arrow_wood,id.includes('bow')?9:10);
  }
});
test('um único passo de simulação não atravessa parede, caixote nem criatura intermediária',()=>{
  for(const block of ['wall','box','foe']){
    const {s,e,f}=arena('bow_steel',160);A.act(s,'av:light');
    const ev=A.effects(s).find(v=>v.kind==='light');A.advanceWeapons(s,ev.delaySeconds+.01);
    const entry={...e,id:'intercepta',x:s.x+88/caveWidth};
    if(block==='wall')f.terrain.mine.rows[32]='.'.repeat(50)+'#'+'.'.repeat(45);
    if(block==='box'){entry.kind='breakable';f.sites.push(entry);}
    if(block==='foe')f.enemies.push(entry);
    A.advanceWeapons(s,.25);assert.equal(e.hp,300);assert.equal(ev.done,true);
    if(block!=='wall')assert.ok(entry.hp<300);
  }
});
test('tick processa contato e cancela o ataque ao mudar de cenário, andar ou incursão',()=>{
  for(const change of ['none','scene','floor','run','dead']){
    const {s,a,e}=arena();A.act(s,'av:light');
    if(change==='scene')s.scene='farm';
    if(change==='floor')a.floor++;
    if(change==='run')a.run++;
    if(change==='dead')a.dead=true;
    if(change==='none')A.tick(s,.16);else A.advanceWeapons(s,.16);
    assert.equal(e.hp<300,change==='none');
    a.floor=a.run=1;a.dead=false;s.scene='cave';const hp=e.hp;
    A.advanceWeapons(s,1);assert.equal(e.hp,hp);
  }
});
