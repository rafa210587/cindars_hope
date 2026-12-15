'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const farm=require('../fazenda-visual'),people=require('../habitantes-animados');
const rooms=require('../interiores-fazenda'),bodies=require('../corpos-mundo');
const art=require('../arte-rebanho');
function scenario(keys){
  const herd={};
  for(const id of keys)herd['animal_'+id]={fed:7,days:4,bond:3,stock:1,growing:id.endsWith('#2')?1:0};
  return {day:7,hour:12,scene:'farm',bag:{item_animal_feed:2},x:0,y:0,
    village:{herd,weather:'Sol',homesBuilt:['barn','coop']}};
}
test('decisões individuais respeitam cercas, companhia, manejo e o save',()=>{
  const s=scenario(['cow','sheep','goat','sheep#2','chicken']),initial=JSON.stringify(s);
  const poses={},last={};
  for(let tick=0;tick<1100;tick++){
    const actors=farm.residents(s,people.farm(s,tick/10));
    assert.equal(new Set(actors.map(a=>a.bodyId)).size,5);
    for(const a of actors){
      assert.ok(farm.animalClear(a.x/1536,a.y/1024,a),a.bodyId);
      const prev=last[a.bodyId];
      if(prev)assert.ok(Math.hypot(a.x-prev.x,a.y-prev.y)<2.2,'sem teletransporte');
      last[a.bodyId]=a;
      (poses[a.bodyId]??=new Set()).add(a.behavior);
    }
  }
  for(const [id,expected] of Object.entries({cow:['drink','graze','chew'],sheep:['follow','graze'],
    goat:['sniff','hop'],chicken:['peck','flap']})){
    for(const action of expected)assert.ok(poses['animal_'+id].has(action),id+' '+action);
  }
  assert.ok(last['animal_sheep#2'].height<last.animal_sheep.height);
  assert.equal(JSON.stringify(s),initial);
});
test('animal com vínculo e fome segue o jogador com ração, alimentado apenas olha',()=>{
  for(const fed of [6,7]){
    const s=scenario(['cow']);s.village.herd.animal_cow.fed=fed;s.bag.item_animal_feed=3;
    s.x=266/1500;s.y=627/1000;
    const seen=new Set();
    for(let i=0;i<=20;i++)seen.add(people.farm(s,i/10)[0].behavior);
    assert.equal(seen.has('follow'),fed===6);assert.equal(seen.has('look'),fed===7);
  }
});
test('lotação máxima mantém apoios independentes e o rebanho dorme no abrigo certo',()=>{
  for(const species of ['cow','goat','sheep','chicken']){
    const n=species==='chicken'?4:6,room=rooms.planos[n===4?'coop':'barn'];
    const s=scenario(Array.from({length:n},(_,i)=>species+(i?'#'+(i+1):'')));
    s.hour=23;
    const actors=people.farm(s,10),inside=farm.residents(s,actors,room);
    assert.equal(inside.length,n);assert.equal(farm.residents(s,actors).length,0);
    for(const a of inside){
      assert.equal(a.behavior,'sleep');assert.ok(rooms.livre(room,a.x/1536,a.y/1024));
      assert.ok(bodies.passagem(a,a,inside.filter(b=>b!==a)));
    }
  }
});
test('desenho troca as poses, mantendo as coordenadas do animal',()=>{
  for(const key of ['cow','goat','sheep','chicken']){
    const a={key,kind:'animal',x:80,y:90,height:42,dx:-1,clock:1.3334};
    const draw=behavior=>{
      const pixels=[],pivots=[],ctx={save(){},restore(){},scale(){},translate(x,y){pivots.push([x,y]);},
        fillRect(...p){pixels.push([this.fillStyle,...p]);}};
      assert.ok(art.draw(ctx,{...a,behavior}));assert.deepEqual(pivots[0],[80,90]);assert.ok(pixels.length>20);return {pixels,pivots};
    };
    assert.notDeepEqual(draw('sleep'),draw('walk'));
    assert.notDeepEqual(draw('idle'),draw(key==='chicken'?'peck':'graze'));
  }
});
