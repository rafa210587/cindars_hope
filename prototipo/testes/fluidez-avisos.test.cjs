'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {drawGround}=require('../combate-animado');
globalThis.AventuraDados=require('../aventura-dados');
require('../piso-caverna');
const dark='#291e30',hot='#fff4bd';
function sample(q,clock=.5){
  const lines=[],fills=[],dashes=[];
  let shape=[];
  const stack=[];
  const ctx={globalAlpha:1,save(){stack.push(this.globalAlpha);},restore(){this.globalAlpha=stack.pop();},beginPath(){shape=[];},closePath(){},
    moveTo(x,y){shape.push([x,y]);},lineTo(x,y){shape.push([x,y]);},
    ellipse(...args){shape.push(['ellipse',...args]);},arc(...args){shape.push(['arc',...args]);},
    stroke(){lines.push({color:this.strokeStyle,w:this.lineWidth,alpha:this.globalAlpha,shape});},
    fill(rule){fills.push({rule,shape});},setLineDash(a){dashes.push(a);}};
  const pending=Object.freeze({id:'action_thorn_archer_ranged',x:.6,y:.5,at:1,duration:1,...q});
  const s={scene:'cave',adv:{clock,run:1,floor:1}};
  drawGround(ctx,s,{enemies:[{x:.5,y:.5,pending}]},clock,1000,800);
  assert.equal(ctx.globalAlpha,1);assert.equal(stack.length,0);
  return {lines,fills,dashes};
}
test('aviso fino e translúcido reforça o fim da preparação sem alterar o alcance',()=>{
  const ring=t=>sample({id:'action_orc_grunt_melee'},t).lines.find(l=>l.shape[0][3]>40&&l.color!==dark);
  const start=ring(.5),end=ring(.95);
  assert.equal(start.alpha,.39);assert.equal(end.alpha,.68);
  assert.ok(start.w<=1&&end.w<=1.4);
  assert.ok(start.shape[0][7]-start.shape[0][6]<.4);
  assert.deepEqual(start.shape,end.shape);
});
test('arqueiro marca a origem, avança 48 px além do alvo e para na parede',()=>{
  const {lines,dashes}=sample({});
  assert.ok(lines.some(l=>l.shape[0][0]==='ellipse'&&l.shape[0][1]===500&&l.shape[0][2]===400));
  assert.deepEqual(lines.find(l=>l.shape.length===2).shape,[[500,400],[648,400]]);
  assert.deepEqual(dashes,[[6,5],[]]);
  const prev=globalThis.Aventura;
  try{
    globalThis.Aventura={effects:()=>[],sight:(s,e,p)=>p.x<=.62};
    const limit=sample({}).lines.find(l=>l.shape.length===2).shape[1][0];
    assert.ok(limit<=620&&limit>617);
  }finally{globalThis.Aventura=prev;}
});
test('urgência sem piscar no fim da preparação, cancelamento e término sem marcas',()=>{
  const urgent=(duration,clock)=>sample({duration},clock).lines.some(l=>l.color===hot);
  assert.ok(!urgent(1,.81)&&urgent(1,.83)&&urgent(1,.99));
  assert.ok(!urgent(.25,.89)&&urgent(.25,.91));
  assert.deepEqual(sample({cancelled:true}).lines,[]);
  assert.deepEqual(sample({},1.01).lines,[]);
  assert.deepEqual(sample({},.93).dashes,[[],[]]);
});
test('orc mostra todo o raio da arma e mantém a direção independente do alcance',()=>{
  const {lines}=sample({id:'action_orc_grunt_melee',x:.4});
  const r=1.4*16*PisoCaverna.escala*1.2;
  assert.ok(lines.some(l=>l.shape[0][3]===r&&l.shape[0][4]===r));
  const arrow=lines.find(l=>l.shape.length===3).shape;
  assert.ok(arrow[1][0]<arrow[0][0]);
});
test('linhas paralelas do Artífice preservam a meia largura e os corredores livres',()=>{
  const lanes=[.44,.5,.56].map(y=>({x:.5,y,tx:.7,ty:y}));
  for(const clock of [.25,.97]){
    const {lines,fills}=sample({id:'artificerOverload',lanes,beamWidth:12},clock);
    assert.equal(fills.length,3);
    assert.equal(lines.filter(l=>l.color===dark&&l.shape.length===5).length,3);
    for(const [i,{shape}] of fills.entries()){
      const y=lanes[i].y*800;
      assert.deepEqual(shape,[[500,y+12],[700,y+12],[700,y-12],[500,y-12]]);
    }
  }
});
test('o anel preserva o centro seguro, a borda do cone e a meia-lua usam a geometria de contato',()=>{
  const ring=sample({id:'gateErosion',radiusPx:115,safeRadiusPx:70},.995);
  assert.equal(ring.fills[0].rule,'evenodd');
  for(const l of ring.lines.filter(l=>l.shape.length===2))for(const [x,y] of l.shape)
    assert.ok(Math.hypot(x-600,y-400)>=70-1e-7);
  const cone=sample({id:'sparkBreath',conePx:100});
  assert.deepEqual(cone.fills[0].shape,[[500,392],[600,360],[600,440],[500,408]]);
  const sweep=sample({id:'shadowDance',sweepPx:80}).fills[0].shape[1];
  assert.deepEqual(sweep,['arc',500,400,80,-Math.PI/2,Math.PI/2]);
});
