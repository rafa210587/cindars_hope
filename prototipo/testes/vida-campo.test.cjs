const test=require('node:test'),assert=require('node:assert/strict');
const farm=require('../fazenda-visual'),village=require('../aldeia');
const inhabitants=require('../habitantes-animados');
require('../vento-cidade');

function drawing(age,index=0){
  const s={village:{plots:[],homesBuilt:['greenhouse']},x:.41,y:.36};
  const location=farm.location(index,s);
  Object.assign(s,location);
  s.village.plots=Array.from({length:index+1},(_,i)=>i===index?{age,seed:'item_seed_wheat'}:{});
  const texture={},cam={left:0,right:1536,top:0,bottom:1024};
  const noop=()=>{},ops=[];
  const ctx=new Proxy({transform:(...v)=>ops.push(v),drawImage:noop},{get:(g,k)=>g[k]||noop});
  return t=>{
    ops.length=0;
    const actors=farm.render(ctx,s,id=>id.endsWith('culturas.png')?texture:null,cam,noop,t);
    const crop=actors.find(a=>a.x===Math.round(location.x*1536)&&a.y===Math.round(location.y*1024));
    crop.draw(ctx);return ops.map(op=>op.slice());
  };
}
test('vento move espigas externas em oito poses com o pé fixo e poupa sementes e estufa',()=>{
  const days=village.cropDays('item_seed_wheat'),out=drawing(days),underGlass=drawing(days,10),seed=drawing(0);
  const poses=Array.from({length:8},(_,i)=>out(i*.29+.01));
  assert.equal(new Set(poses.map(v=>v.at(-1)[2])).size,8);
  for(const pose of poses)assert.ok(pose[0][2]===0&&pose[0][4]===0,'faixa da raiz imóvel');
  assert.deepEqual(seed(1),[]);assert.deepEqual(underGlass(1),[]);
});
test('os quatro animais terminam o passo e pastam para o lado em que chegaram',()=>{
  for(const key of ['cow','goat','sheep','chicken']){
    for(const dx of [-1,1]){
      const pose={x:42,y:61,moving:false,dx,dy:.1,distance:30,leg:1,sinceStop:.1,untilMove:2};
      const at=(props)=>inhabitants.body(key,'animal',{...pose,...props},30,4);
      for(const animal of [at({}),at({sinceStop:.9}),at({sinceStop:1.8,untilMove:.1})]){
        assert.equal(animal.flip,dx<0);assert.equal(animal.x,42);assert.equal(animal.y,61);
      }
      assert.equal(at({}).frame,10);
      assert.ok(at({sinceStop:.9}).frame>=14);
      assert.equal(at({sinceStop:1.8,untilMove:.1}).frame,10);
    }
  }
});

test('rebanho ocupa só o abrigo construído durante a noite e libera o pasto para visitantes',()=>{
  const rooms=require('../interiores-fazenda'),bodies=require('../corpos-mundo');
  const s={scene:'farm',village:{herd:{animal_chicken:{},animal_cow:{},animal_goat:{},animal_sheep:{}},homesBuilt:['coop','barn']}};
  const expected=['chicken','cow','goat','sheep'];
  for(const hora of [17.99,18,23,5.99,6]){
    s.hour=hora;const noite=hora>=18||hora<6,t=1.33;
    const pessoas=[...inhabitants.farm(s,t),{key:'visitante',kind:'npc'}];
    const grupos=[null,rooms.planos.barn,rooms.planos.coop].map(p=>farm.residents(s,pessoas,p));
    assert.ok(grupos[0].some(a=>a.key==='visitante'));
    assert.ok(grupos.slice(1).every(g=>g.every(a=>a.kind==='animal')));
    assert.deepEqual(grupos.flat().filter(a=>a.kind==='animal').map(a=>a.key).sort(),expected);
    assert.equal(grupos[0].filter(a=>a.kind==='animal').length,noite?0:4);
    for(const [index,p] of [rooms.planos.barn,rooms.planos.coop].entries()){
      const animais=grupos[index+1];
      assert.equal(animais.length,noite?(p.id==='coop'?1:3):0);
      if(!noite)continue;
      const livre=(x,y)=>rooms.livre(p,x/1536,y/1024);
      for(const a of animais){
        assert.ok(livre(a.x,a.y));assert.ok([17,18].includes(a.frame));
        assert.ok(bodies.passagem(a,a,animais.filter(other=>other!==a)));
      }
      const jogador={x:animais[0].x,y:animais[0].y,rx:8,ry:4};
      const corpos=bodies.criar().resolver(animais,jogador,livre,.016);
      assert.equal(corpos.length,animais.length);
      assert.ok(bodies.passagem(jogador,jogador,corpos));
    }
  }
  s.hour=22;s.village.homesBuilt=['coop'];delete s.village.herd.animal_goat;
  const animais=inhabitants.farm(s,3);
  assert.deepEqual(farm.residents(s,animais).map(a=>a.key).sort(),['cow','sheep']);
  assert.equal(farm.residents(s,animais,rooms.planos.barn).length,0);
});
