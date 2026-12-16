'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),M=require('../mira-controle'),T=require('../taticas-inimigos');
const arena=require('./grimorio-arena.cjs')(A,G);
for(const dispositivo of ['mouse','controle']){
  test(dispositivo+' permite atirar à direita e esquivar à esquerda, mesmo com alvo antigo atrás',()=>{
    const {s,p,e}=arena('M01');
    p.right='weapon_bow_basic';p.durability[p.right]=50;p.heading='left';
    e.x=s.x+100/3072;
    const costas={...e,id:'costas',x:s.x-50/3072};
    p.visited['1-1'].enemies.push(costas);
    if(dispositivo==='mouse')M.mouse(s,e);else M.stick(s,1,0,false);
    p.target=costas.id;
    assert.equal(M.heading(s),'right');
    A.act(s,'av:light');A.advanceWeapons(s,2);
    assert.ok(e.hp<e.maxHp);assert.equal(costas.hp,costas.maxHp);
    const x=s.x;A.act(s,'av:dodge');assert.ok(s.x<x);
    assert.equal(M.heading(s),'right');
    p.floor++;assert.equal(M.vetor(s),null);
  });
}
test('a cadência aumenta após 1,2 s parado e volta ao normal ao sair da área',()=>{
  const {s,p}=arena('M01'),e={level:30},acao={cd:2.8,recovery:.7};
  const observar=()=>T.observar(s,.1,3072,2048);
  p.clock=0;observar();
  const normal=T.intervalo(e,acao,false,p);
  p.clock=1.3;observar();assert.ok(T.intervalo(e,acao,false,p)<normal);
  s.x+=26/3072;observar();
  assert.equal(T.intervalo(e,acao,false,p),normal);
  const alvo=T.antecipar(p,.8,3072,2048);
  assert.ok(alvo.x>s.x&&(alvo.x-s.x)*3072<=44.01);
  p.floor++;observar();assert.equal(T.antecipar(p,.8,3072,2048),null);
  p.festivalMatch={};observar();assert.equal(T.intervalo(e,acao,false,p),T.recovery(e,acao,false,p.clock));
});
test('mesmo golpe comum após espera, sem cura, nos quatro níveis de proteção',()=>{
  const perdas=[];
  for(const armor of [null,'item_armor_light_leather','item_armor_medium_bromecian','item_armor_heavy_steel']){
    const {s,p,e}=arena('M01',1,0,38);
    p.floor=50;p.visited['1-50']=p.visited['1-1'];p.visited['1-50'].depth=50;
    p.worn={armor};p.grace=0;p.clock=0;
    Object.assign(e,{x:s.x+27/3072,type:'enemy_stone_rat',hp:100,maxHp:100,level:50,phase:1,next:1.5,stun:0,uses:0});
    for(let i=0;i<180&&s.hp===100;i++)A.tick(s,.025);
    perdas.push(100-s.hp);
  }
  assert.ok(perdas.every((n,i)=>n>0&&(!i||n<perdas[i-1])),perdas.join(', '));
});
