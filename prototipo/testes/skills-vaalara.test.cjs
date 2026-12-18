'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const {test}=require('node:test'),assert=require('node:assert/strict');
const book=require('../grimorio'),powers=require('../poderes-visuais');
require('../piso-caverna');
require('../grimorio-efeitos');
require('../escolas-efeitos');
function sample(id,age,override={}){
  const d=book.catalog[id],marks=[];
  let depth=0;
  const ctx=new Proxy({globalAlpha:1,save(){depth++;},restore(){depth--;},
    createRadialGradient(){return {addColorStop(){}};}},
    {get(target,key){
      if(key in target)return target[key];
      return (...args)=>{
        for(const x of args)if(typeof x==='number')assert.ok(Number.isFinite(x),id+' '+key);
        if(['fillRect','lineTo','ellipse','arc'].includes(key))marks.push([key,...args]);
      };
    }});
  const ev=Object.freeze({kind:'grim',scene:'cave',art:d.action,x:.5,y:.5,tx:book.self.has(id)?.5:.53,ty:.5,radius:32,rank:1,step:0,...override});
  assert.equal(powers.drawTechnique(ctx,ev,age,caveWidth,caveHeight),true);
  assert.equal(depth,0);
  return marks;
}
test('97 técnicas têm preparação, resolução por pulso e término sem resíduos',()=>{
  const active=Object.values(book.actions);
  assert.equal(active.length,97);
  for(const d of active){
    const wind=powers.windMs(d);
    assert.equal(wind,['D10','O20','M24'].includes(d.id)?250:d.k===1?420:320);
    assert.ok(sample(d.id,wind*.28).length,d.id);
    assert.ok(sample(d.id,70,{kind:'grimPulse',code:d.id}).length,d.id);
    assert.deepEqual(sample(d.id,wind*.28,{cancelled:true}),[]);
    assert.deepEqual(sample(d.id,1151,{kind:'grimPulse'}),[]);
    assert.deepEqual(sample(d.id,-1),[]);
  }
});
test('efeitos de área acompanham o raio de cada patente',()=>{
  for(const id of ['D23','C21','M20','S20','C08','C13','C20','D15','M11','M13','S03','O06','O11']){
    const width=radius=>{
      // O reparo lança fagulhas depois que o martelo desce.
      const xs=sample(id,id==='O06'?350:120,{kind:'grimPulse',code:id,radius}).map(m=>m[1]);
      return Math.max(...xs)-Math.min(...xs);
    };
    assert.ok(width(60)>width(38)*1.2,id);
  }
});
test('impactos em sequência respeitam o raio de cada queda e se dissipam',()=>{
  for(const id of ['M24','O20','O21']){
    const d=book.catalog[id];
    for(let r=1;r<=d.maxRank;r++){
      const profile=book.reference(d,r,1);
      for(let step=0;step<profile.count;step++){
        const point=p=>book.pulsePoint(id,p,step,{x:.53,y:.5},caveWidth,caveHeight);
        const {radius}=point(profile);
        assert.deepEqual(point(book.reference(d,r,80)),point(profile));
        const event={kind:'grimPulse',code:id,rank:r,radius,step};
        const marks=sample(id,160,event).filter(m=>m[0]==='fillRect');
        assert.ok(marks.some(m=>m[1]<.53*caveWidth-radius*.4),id);
        assert.ok(marks.some(m=>m[1]>.53*caveWidth+radius*.4),id);
        assert.deepEqual(sample(id,900,event),[]);
      }
    }
  }
});

test('cerco vem de fora da câmera e usa o destino de cada pulso',()=>{
  const W=caveWidth,H=caveHeight;
  for(const id of ['O18','O20']){
    const d=book.catalog[id],p=book.reference(d,2);
    const cast={id,p,x:.5,y:.5,start:0,run:1,floor:1};
    const frame=(step,left)=>{
      const marks=[],ctx={canvas:{width:320,height:220},save(){},restore(){},
        getTransform:()=>({a:1,d:1,e:160-W/2,f:110-H/2}),
        fillRect(x,y){marks.push([x,y])}};
      const clock=book.windMs(d)/1000+book.pulseDelay(p,step)-left;
      globalThis.GrimorioEfeitos.fields(ctx,{scene:'cave',adv:{clock,run:1,floor:1,grimCasts:[{...cast,step}]}},W,H);
      return marks;
    };
    for(let j=0;j<p.count;j++){
      const start=frame(j,j?.369:book.windMs(d)/1000-.001);
      assert.ok(start.length&&start.every(([x,y])=>id==='O18'?Math.abs(x-W/2)>160:y<H/2-110));
      const hit=book.pulsePoint(id,p,j,cast,W,H);
      assert.ok(frame(j,.001).some(([x,y])=>Math.hypot(x-hit.x*W,y-hit.y*H+9)<6));
    }
  }
});

test('cada poder final ganha desenho próprio por patente com raio e pulso fixos',()=>{
  const finals=Object.values(book.actions).filter(d=>d.ultimate);
  assert.equal(finals.length,9);
  for(const d of finals){
    const signatures=new Set();
    for(let rank=1;rank<=3;rank++){
      const ev={kind:'grimPulse',rank,code:d.id,radius:37,step:0};
      // Depois da faísca inicial, para exigir diferenças na silhueta da técnica.
      const age=d.id==='M24'?165:d.id==='D24'?230:520;
      signatures.add(JSON.stringify(sample(d.id,age,ev)));
      assert.deepEqual(sample(d.id,1151,ev),[]);
    }
    assert.equal(signatures.size,3,d.id);
  }
});

test('leque acompanha a mira nos dois lados e não emite após o contato',()=>{
  for(const dir of [1,-1]){
    // A fagulha de 4 px marca cada ponta. As penas e farpas têm pixels menores.
    const tips=sample('D05',350,{tx:.5+dir*.03}).filter(m=>m[0]==='fillRect'&&m[3]===4&&m[4]===4);
    assert.equal(tips.length,3);
    for(const [,x] of tips)assert.ok(dir*(x-caveWidth/2)>35);
    assert.equal(new Set(tips.map(m=>m[2])).size,3);
  }
  assert.deepEqual(sample('D05',420),[]);
});
test('corte duplo, raízes e engenhos têm trajetórias próprias',()=>{
  const emit=id=>sample(id,240);
  assert.notDeepEqual(emit('C06'),emit('C01'));
  const pulse=id=>sample(id,190,{kind:'grimPulse'});
  assert.notDeepEqual(pulse('S08'),pulse('O03'));
  assert.ok(pulse('S08').filter(m=>m[0]==='lineTo').length>pulse('S05').filter(m=>m[0]==='lineTo').length);
});
test('as 97 ativas têm movimentos distintos e preservam os impactos sucessivos',()=>{
  const seen=new Map();
  for(const d of Object.values(book.actions)){
    const frames=[70,180,310].map(age=>sample(d.id,age,{kind:'grimPulse',code:d.id}));
    const key=JSON.stringify(frames);
    assert.ok(!seen.has(key),d.id+' repetiu '+seen.get(key));seen.set(key,d.id);
    for(let rank=1;rank<=d.maxRank;rank++){
      const p=book.reference(d,rank);
      for(let step=1;step<p.count;step++){
        const ev={kind:'grimPulse',code:d.id,rank,step};
        assert.ok(sample(d.id,80,ev).length,d.id+' pulso '+step);
        assert.deepEqual(sample(d.id,1151,ev),[]);
      }
    }
  }
});
