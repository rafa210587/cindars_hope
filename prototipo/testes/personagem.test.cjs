const test=require('node:test'),assert=require('node:assert/strict');
require('../personagem-quadros.js');
const ator=require('../personagem-animado.js');
const base={distance:0,walking:false,idleTime:0,dir:'down',age:0};
test('as oito direções têm ciclos de locomoção, espada, arco e ataque pesado',()=>{
  for(const [x,y,dir] of [[1,0,'right'],[1,1,'downright'],[0,1,'down'],[-1,1,'downleft'],[-1,0,'left'],[-1,-1,'upleft'],[0,-1,'up'],[1,-1,'upright']]){
    assert.equal(ator.heading(x,y),dir);
    for(const [action,clip] of [['','walk'],['sword','attack_sword'],['heavy','attack_heavy'],['bow','bow']]){
      const pose=ator.pose({...base,dir,walking:true,action,age:.15});
      assert.equal(pose.key,clip+'/'+dir);assert.ok(QuadrosPersonagem[pose.key].frames.length>=4);
    }
  }
});
test('distância comanda os passos e uma ação finita termina em repouso',()=>{
  const a=ator.pose({...base,walking:true,distance:18});
  assert.equal(a.frame,ator.pose({...base,walking:true,distance:18,idleTime:9}).frame);
  assert.notEqual(a.frame,ator.pose({...base,walking:true,distance:40}).frame);
  assert.equal(ator.pose({...base,action:'heavy',age:.70}).frame,QuadrosPersonagem['attack_heavy/down'].frames.length-1);
  assert.equal(ator.pose({...base,action:'heavy',age:.75}).key,'idle/down');
  const semear=ator.pose({...base,action:'sow',age:.36});
  assert.equal(semear.key,'gesture_kneel/down');
  assert.equal(semear.bend,0);
  assert.notEqual(semear.frame,ator.pose({...base,action:'sow',age:0}).frame);
});
test('os 20 gestos mantêm apoio dos pés, grip de ferramenta e intervalos de leitura',()=>{
  const actions={hoe:'swing',pick:'swing',axe:'swing',sow:'kneel',harvest:'kneel',gather:'kneel',cast:'invoke',guard:'brace',dodge:'sidestep'};
  const total={hoe:.76,pick:.70,axe:.75,sow:.76,harvest:.77,gather:.68,cast:.62,guard:2,dodge:.31};
  for(const dir of ['right','left','up','down']){
    for(const [action,drawing] of Object.entries(actions)){
      const clip=QuadrosPersonagem['gesture_'+drawing+'/'+dir];
      assert.equal(clip.authored,true);assert.equal(clip.frames.length,6);
      const pivot=clip.frames[0].slice(4);
      for(let i=0;i<clip.frames.length;i++){
        const end=clip.phase[i+1]??1,age=(clip.phase[i]+end)/2*total[action];
        const p=ator.pose({...base,dir,action,age});
        assert.equal(p.frame,i);assert.deepEqual(p.hand,clip.grips[i]);
        assert.equal(p.turn,0);assert.equal(p.bend,0);
        assert.deepEqual(clip.frames[i].slice(4),pivot);
      }
      assert.equal(ator.pose({...base,dir,action,age:total[action]}).key,'idle/'+dir);
    }
  }
});
test('segurar o disparo mantém a preparação até soltar',()=>{
  for(const [bow,clip] of [[true,'bow'],[false,'attack_heavy']]){
    const before=ator.pose({...base,charge:{bow,age:0}});
    const held=ator.pose({...base,charge:{bow,age:1}});
    assert.equal(held.key,clip+'/down');
    assert.ok(held.frame>before.frame);
    assert.equal(ator.pose({...base,charge:{bow,age:4}}).frame,held.frame);
    assert.equal(ator.pose({...base,action:bow?'bow':'heavy',age:.12}).action,bow?'bow':'heavy');
  }
});
