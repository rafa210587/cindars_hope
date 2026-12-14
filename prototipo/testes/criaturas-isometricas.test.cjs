const test=require('node:test'),assert=require('node:assert/strict');
const iso=require('../criaturas-isometricas.js'),anim=require('../criaturas-animadas.js');
const dados=require('../aventura-dados.js'),fichas=require('../criaturas-fichas.js');
test('Trilhas isométricas respeitam fronteiras, direções e soltura',()=>{
  assert.equal(new Set(iso.ids).size,10);
  iso.ids.forEach((id,i)=>{
    for(const dir of ['up','upRight','down','downRight','right']){
      const walk=new Set();
      for(let k=0;k<16;k++)walk.add(iso.index(id,[1,k],dir));
      assert.equal(walk.size,i===8&&!dir.startsWith('up')?10:5);
      assert.equal(Math.min(...walk),i===3?(dir.startsWith('up')?25:0):dir.startsWith('up')?25*i:i===8?25*i+5:300+i*5);
      for(const [act,row] of Object.entries(fichas[id][2])){
        if(i===3){
          const base=(dir.startsWith('up')?25:0)+(row===4?10:act.endsWith('_special')?20:15);
          assert.deepEqual([0,7,8,15].map(k=>iso.index(id,[row,k],dir,act)),[base,base+1,base+2,base+4]);
          continue;
        }
        const prep=new Set(),strike=new Set();
        for(let k=0;k<16;k++){
          const n=iso.index(id,[row,k],dir,act);
          const authored=iso.fixIndex(id,[row,k],dir,act);
          if(authored!=null){assert.equal(n,authored,act);continue;}
          assert.ok(Number.isInteger(n)&&(dir.startsWith('up')?n>=350+i*5&&n<355+i*5:
            Math.floor(n/25)===i||i>=8&&Math.floor(n/25)===i+2),act);
          (k<8?prep:strike).add(n);
        }
        for(const n of strike)assert.ok(!prep.has(n),act);
      }
    }
  });
  assert.equal(iso.index('enemy_cave_bat',[1,4],'up'),null);
});
test('Arqueiro e drow distinguem três solturas e o feixe usa a segunda folha',()=>{
  for(const [i,row,act] of [[3,5,'action_thorn_archer_special'],[2,6,'shadowDance']]){
    const ids=[0,1,2].map(step=>iso.index(iso.ids[i],[row,8],'down',act,{step}));
    assert.equal(new Set(ids).size,3);
  }
  assert.equal(iso.index(iso.ids[8],[5,8],'down','beam'),260);
  assert.equal(iso.index(iso.ids[8],[3,0],'down','',{exposed:1}),274);
});
test('Ritmos por espécie e ciclo por distância independem da taxa de atualização',()=>{
  const pace=i=>anim.pace(iso.ids[i],dados.enemies[iso.ids[i]]);
  assert.ok(pace(1)>pace(0)&&pace(4)>pace(8));
  assert.ok(iso.duration(iso.ids[1],'melee')<iso.duration(iso.ids[0],'melee'));
  for(const id of iso.ids){
    const frame=hz=>anim.sequence(id,{motion:{stride:hz*(120/hz),phase:0},moving:true});
    assert.deepEqual(frame(30),frame(60));
  }
});
