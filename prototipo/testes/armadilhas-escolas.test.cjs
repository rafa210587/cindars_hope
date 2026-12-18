'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../estado'),A=require('../aventura'),T=require('../armadilhas-escolas'),grid=require('../piso-caverna');
const examples={spikes:1,stakes:5,blast:6,stone:9,acid:11};
function arena(kind){
 const s=E.novo();s.scene='cave';const a=s.adv;
 a.world=713;a.floor=examples[kind];a.grace=0;
 const trap=A.view(s).trap,f=a.visited[a.run+'-'+a.floor];
 assert.equal(trap.kind,kind);
 f.enemies=[];
 s.x=trap.x;s.y=trap.y;s.hp=100;
 return {s,a,f,trap};
}
function step(s,n){for(let i=0;i<n;i++)A.tick(s,.1)}
function save(s,shelf){
 assert(E.salvar(s,'trap',shelf));
 return E.carregar('trap',shelf);
}
for(const [kind,d] of Object.entries(T.types)){
 test(kind+' • aviso, retomada, resolução única e revisita',()=>{
   const {s,a,trap}=arena(kind);
   const hp=s.hp;
   assert.match(A.stepTrap(s),new RegExp(d.name));step(s,3);
   assert.equal(s.hp,hp);assert.equal(A.view(s).trap.warning,true);
   const shelf={getItem(){return this.data??null},setItem(_,data){this.data=data}};
   const clone=save(s,shelf),t=A.view(clone).trap;
   assert.equal(t.kind,kind);assert.equal(t.warning,true);
   assert.equal(A.stepTrap(clone),'');
   const f=clone.adv.visited[a.run+'-'+a.floor];
   step(clone,Math.ceil(d.wind*10)-2);
   if(kind==='stone'){
     const stone=f.enemies[0];assert.ok(stone);assert(grid.separado(stone,clone));
     assert.equal(stone.id,a.run+'-'+a.floor+'-stone');stone.hp=0;
   }else{
     const after=clone.hp;assert(after<hp);
     step(clone,45);
     if(kind==='acid')assert.equal(hp-clone.hp,5*(hp-after));
     else assert.equal(after,clone.hp);
   }
   const replay=save(clone,shelf);replay.adv.floor=2;A.view(replay);replay.adv.floor=a.floor;
   assert.equal(A.view(replay).trap.armed,false);
   const back=replay.adv.visited[a.run+'-'+a.floor];
   assert.equal(back.enemies.length,kind==='stone'?1:0);
   if(kind==='stone')assert.equal(back.enemies[0].hp,0);
   assert.equal(A.stepTrap(replay),'');
   assert.equal(A.view(replay).trap.x,trap.x);
 });
 test(kind+' • desarmar não aciona perigo ou recompensa duplicada',()=>{
   const {s,f}=arena(kind);
   assert.match(A.act(s,'av:trap'),/desarmada/);
   assert.equal(A.stepTrap(s),'');step(s,15);
   assert.equal(s.hp,100);assert.equal(f.enemies.length,0);
   assert.match(A.act(s,'av:trap'),/indisponível/);
 });
 if(kind!=='stone')test(kind+' • sair do alcance durante o aviso evita o dano',()=>{
   const {s}=arena(kind);A.stepTrap(s);s.x+=(d.rx+10)/globalThis.PisoCaverna.width;step(s,45);assert.equal(s.hp,100);
 });
}
test('cada semieixo de colisão coincide com o limite de dano em coordenadas do piso',()=>{
 for(const [kind,t] of Object.entries(T.types)){
   if(!t.base)continue;
   for(const axis of ['x','y'])for(const offset of [-.25,.25]){
     const point={x:.5,y:.5,device:{kind}},f={depth:11,terrain:{mine:{encounter:{trap:point}}}};
     T.trigger(point,0);
     const view=T.view(point,false,false);
     assert.equal(view.armed,false);assert(view.warning);
     const s={x:point.x,y:point.y,adv:{clock:t.wind,step:t.wind}};
     s[axis]+=(view['r'+axis]+offset)/((axis==='x'?1536:1024)*grid.escala);
     let hits=0;
     T.tick(s,f,grid,()=>true,()=>++hits,()=>{});
     assert.equal(hits,Number(offset<0),kind+' '+axis+' '+offset);
   }
 }
});
