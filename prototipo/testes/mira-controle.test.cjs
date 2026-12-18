'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const test=require('node:test'),assert=require('node:assert/strict');
const A=require('../aventura'),G=require('../grimorio'),T=require('../mira-controle');
const arena=require('./grimorio-arena.cjs')(A,G);
const W=caveWidth,H=caveHeight;
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,x+' ≠ '+y);
const floor=s=>s.adv.visited['1-1'];
test('mira com mouse usa ponto do mundo e limita distância sem alterar o custo',()=>{
 for(const dx of [85,400]){
  const {s,p}=arena('M24',3);
  assert.ok(T.begin(s,0));T.pointAt(s,{x:s.x+dx/W,y:s.y});
  assert.equal(s.mana,100);release(s);
  close((p.grimCasts[0].x-s.x)*W,Math.min(dx,218));
 }
});
test('arrastar junto à borda alcança o raio integral dos dois lados e mantém a direção',()=>{
 for(const gap of [34,39,43,44,46,78])for(const sign of [-1,1]){
  const {s,p}=arena('M24',3);
  const x=sign>0?844-gap:gap;
  assert.ok(T.begin(s,0));T.move(s,...T.drag(x,210,sign*(gap-6),0,844,390));release(s);
  close((p.grimCasts[0].x-s.x)*W,sign*218);
 }
 assert.deepEqual(T.drag(150,200,36,0,390,844),[.5,0]);
});
function release(s,assist=true){
 let msg;
 const warning=T.release(s,id=>{msg=A.act(s,id)},assist);
 return warning||msg;
}
test('arrasto de meteoros confirma o mesmo centro nas oito direções sem acumular custo',()=>{
 const compass=['right','downright','down','downleft','left','upleft','up','upright'];
 for(const [i,dir] of compass.entries()){
  const {s,d,p}=arena('M24',3);
  const angle=i*Math.PI/4,x=Math.cos(angle),y=Math.sin(angle);
  assert.ok(T.begin(s,0));T.move(s,2*x,2*y);
  assert.equal(T.heading(s),dir);
  assert.equal(s.mana,100);assert.ok(!p.grimCasts);
  assert.equal(release(s),d.name);
  const q=p.grimCasts[0];
  close((q.x-s.x)*W,218*x);close((q.y-s.y)*H,218*y);
  assert.equal(s.mana,100-q.p.mana);assert.equal(p.heading,dir);
  assert.equal(release(s),undefined);assert.equal(p.grimCasts.length,1);
 }
});
test('97 técnicas em todas as patentes e direções só disparam depois de soltar o analógico',()=>{
 let cases=0;
 for(const d of Object.values(G.actions))for(let rank=1;rank<=d.maxRank;rank++)for(let dir=0;dir<8;dir++){
  const {s,p}=arena(d.id,rank,dir),a=dir*Math.PI/4;
  assert.ok(T.begin(s,0),d.id);
  T.stick(s,.75*Math.cos(a),.75*Math.sin(a));T.stick(s,0,0);
  assert.ok(!p.grimCasts);
  assert.equal(release(s),d.name,d.id);
  const q=p.grimCasts[0];
  assert.equal(q.id,d.id);assert.equal(q.rank,rank);
  if(!G.self.has(d.id)&&d.id!=='M16'){
   close((q.x-.5)*W,G.aimRange(d)*.75*Math.cos(a));
   close((q.y-.6)*H,G.aimRange(d)*.75*Math.sin(a));
  }
  cases++;
 }
 assert.equal(cases,97*3*8);
});
test('prévia da chuva usa o raio de dispersão e o primeiro impacto da patente aprendida',()=>{
 for(const rank of [1,2,3]){
  const {s,p}=arena('M24',rank,0,75);
  const arcs=[],moves=[];
  const ctx={
   save(){},restore(){},scale(){},rotate(){},beginPath(){},lineTo(){},moveTo(){},
   setLineDash(){},fill(){},stroke(){},translate(x,y){moves.push([x,y])},arc(x,y,r){arcs.push(r)}
  };
  T.begin(s,0);T.move(s,0,.5);T.draw(ctx,s,1536,1024);
  const profile=A.grimProfile(s,'M24',rank);
  assert.deepEqual(arcs,[profile.radius,37,8]);
  close(moves[1][1],109);
  assert.equal(s.mana,100);release(s);
  close((p.grimCasts[0].y-s.y)*H,109);
 }
});
test('a prévia de deslocamento respeita a colisão e a aterrissagem da técnica',()=>{
 for(const id of ['S11','M16','C13']){
  const {s,d}=arena(id,1);
  const mine=floor(s).terrain.mine;
  mine.rows=mine.rows.map(row=>row.slice(0,49)+'#'+row.slice(50));
  const moves=[],ctx={
   save(){},restore(){},scale(){},rotate(){},beginPath(){},lineTo(){},moveTo(){},
   setLineDash(){},fill(){},stroke(){},translate(x,y){moves.push([x,y])},arc(){}
  };
  T.begin(s,0);T.move(s,1,0);T.draw(ctx,s,1536,1024);
  assert.ok(moves[1][0]>0&&moves[1][0]<G.steps[id]);
  assert.equal(s.x,.5);assert.equal(release(s),d.name);
  close((s.x-.5)*W,moves[1][0]);
 }
});
test('cancelamento, troca de atalho e perda de foco não debitam mana, vigor ou flechas',()=>{
 for(const id of ['M01','C01','D01']){
  const {s,p}=arena(id,1);
  const before=JSON.stringify(s);
  T.begin(s,0);T.move(s,0,-1);T.cancel(s);
  assert.equal(release(s),undefined);assert.equal(JSON.stringify(s),before);
  T.begin(s,0);T.stick(s,1,0);T.reset(s);assert.equal(release(s),undefined);
  assert.equal(JSON.stringify(s),before);
  T.begin(s,0);p.slots[0]='skill_ranged_charged_shot';
  assert.equal(release(s),undefined);assert.equal(T.begin(s,0),false);
  assert.ok(!p.grimCasts);
 }
});
test('mira rejeita parede e coordenadas inválidas antes do débito, sem afetar o próximo disparo',()=>{
 const {s,p,d}=arena('D10',2);
 const mine=floor(s).terrain.mine,y=Math.floor(s.y*1024/mine.cell);
 mine.rows[y]=mine.rows[y].slice(0,50)+'#'+mine.rows[y].slice(51);
 const ammo=()=>s.bag.item_ammo_arrow_wood;
 T.begin(s,0);T.move(s,1,0);
 assert.match(release(s),/obstruída/);
 for(const point of [{x:1,y:s.y},{x:NaN,y:s.y},{x:s.x+110/W,y:s.y}]){
  const msg=G.withAim(s,d,point,()=>A.act(s,'av:slot:0'));
  assert.match(msg,/obstruída/);
 }
 assert.equal(s.energy,100);assert.equal(ammo(),20);assert.ok(!p.cooldowns[d.action]);
 T.begin(s,0);T.move(s,-1,0);assert.equal(release(s),d.name);
 assert.equal(ammo(),19);close((s.x-p.grimCasts[0].x)*W,218);
});
test('R3 escolhe somente hostis visíveis, troca pelo analógico, destrava e expira na morte do alvo',()=>{
 const {s,e,p}=arena('M01',1);
 const left={...e,id:'left',x:s.x-142/W};
 const hidden={...e,id:'hidden',x:s.x-5/W,hidden:true};
 const ally={...e,id:'neutral',x:s.x+4/W,type:'enemy_silence_warden'};
 s.village.flags={warden_peaceful_forever:true};
 floor(s).enemies.push(left,hidden,ally);
 assert.equal(T.lock(s),true);assert.equal(p.target,e.id);
 T.stick(s,-1,0);T.stick(s,0,0);assert.equal(p.target,left.id);
 assert.equal(T.heading(s),'left');
 assert.equal(T.lock(s),false);assert.equal(p.target,null);
 assert.ok(T.lock(s));e.hp=0;
 assert.equal(T.heading(s),null);assert.equal(p.target,null);
});
test('toque usa assistência opcional e nunca sobrescreve a direção do arrasto',()=>{
 for(const assist of [true,false]){
  const {s,e,p}=arena('M01',1);p.heading='up';
  T.begin(s,0,assist);release(s,assist);
  const q=p.grimCasts[0];
  assert.equal(q.target,assist?e.id:null);
  if(!assist)close((s.y-q.y)*H,218);
 }
 const {s,e,p}=arena('M01',1);
 T.lock(s);T.begin(s,0);T.move(s,0,1);release(s);
 assert.equal(p.target,e.id);assert.equal(p.grimCasts[0].target,null);
 close((p.grimCasts[0].y-s.y)*H,218);
});
test('só uma ação válida pode consumir recursos no fim da prévia',()=>{
 const {s,p}=arena('M24',2);
 T.begin(s,0);T.move(s,0,-.5);p.silenceUntil=p.clock+5;
 assert.ok(release(s));assert.equal(s.mana,100);assert.ok(!p.grimCasts);
 p.silenceUntil=0;T.begin(s,0);T.move(s,0,-.5);
 assert.throws(()=>T.release(s,()=>{throw Error('UI')}),/UI/);
 assert.equal(T.active(s),false);
 p.heading='right';A.act(s,'av:slot:0');assert.equal(p.grimCasts[0].target,'bat');
});
