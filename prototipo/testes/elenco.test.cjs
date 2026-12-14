'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const env=require('./palco-elenco.cjs')();
const H=env.HabitantesAnimados,profiles=env.RotinasCidade.profiles;
const actor=(key,i,n,moving=true)=>H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),distance:n,moving,sinceStop:n/6},49,n/6);
test('o elenco completo projeta as articulações do piloto e mantém as suas próprias folhas',()=>{
  const sheets=fs.readdirSync(path.join(__dirname,'../arte/habitantes')).filter(f=>f.startsWith('npc_'));
  assert.equal(Object.keys(profiles).length,30);
  assert.deepEqual(sheets.sort(),Object.keys(profiles).filter(k=>k!=='npc_nymiriano').map(k=>k+'.png').sort());
  for(const [key,profile] of Object.entries(profiles))for(let i=0;i<8;i++){
    const phases=new Set(),poses=new Set();
    const options=a=>env.ElencoArticulado.options(a,H.workPose(a),'sheet',x=>x);
    for(let n=0;n<20;n++){
      const a=actor(key,i,n);a.activity=profile.work[0];
      const {opt,frame}=options(a),p=env.Piloto.pose(opt,frame);
      assert.equal(a.sector,i);assert.equal(frame,n);assert.equal(p.i,i);
      phases.add(frame);poses.add(JSON.stringify(p.limbs.map(l=>[l.knee,l.foot,l.elbow,l.hand])));
      assert.ok(p.limbs.flatMap(l=>[...l.foot,...l.hand]).every(Number.isFinite));
      if(n===4){
        env.draws.length=0;
        assert.ok(H.draw(env.paint,a,x=>x));
        const heads=env.draws.filter(([src])=>typeof src==='string'&&src.includes('npc_'));
        assert.ok(heads.length>15,key);
        for(const [src,x,y,w,h] of heads){
          assert.ok(src.endsWith((key==='npc_nymiriano'?'npc_vaalara_wanderer_01':key)+'.png'));
          assert.ok(x>=0&&x+w<=96&&y%96+h<=96&&w<70&&h<=80,'só máscaras de rosto e adorno da coluna neutra');
        }
      }
    }
    assert.equal(phases.size,20);assert.ok(poses.size>=18,key+' '+i);
    for(const verb of ['idle','sleep',profile.work[0],profile.after[0]])for(let n=0;n<12;n++){
      const a=actor(key,i,n,false);a.activity=verb;
      const {opt,frame}=options(a),p=env.Piloto.pose(opt,frame);
      assert.ok(p.limbs.every(l=>l.hand.every(Number.isFinite)));
    }
  }
});
test('Dagna e Brumdar separam minério com as duas mãos e sem o adorno civil',()=>{
  for(const key of ['npc_dagna','npc_brumdar'])for(let i=0;i<8;i++){
    const frames=new Set();
    for(let n=0;n<20;n++){
      const a=actor(key,i,n,false);
      a.activity=profiles[key].after[0];
      a.clock=a.sinceStop=n*H.period(a.activity)/20;
      const work=H.workPose(a),{opt}=env.ElencoArticulado.options(a,work,'sheet',x=>x);
      assert.equal(work.row,16);
      frames.add(work.frame);
      const [l,r]=opt.stance.hands;
      assert.equal(l[2],r[2]);assert.equal(l[0],r[0]);assert.equal(l[1],-r[1]);
      env.draws.length=0;
      H.draw(env.paint,a,x=>x);
      assert.equal(env.draws.filter(([src])=>src==='arte/habitantes/oficios.png').length,1);
      assert.ok(!env.draws.some(([src,x,y,w,h])=>src==='arte/habitantes/npc_dagna.png'&&x===14&&y===61&&w===30&&h===29));
    }
    assert.equal(frames.size,6);
  }
});
test('a anatomia separa estatura, cintura e força dos ombros',()=>{
  const build=id=>{
    const {opt,height}=env.ElencoArticulado.options(actor('npc_'+id,2,0,false),null);
    return {...opt.costume,...opt.stance,height};
  };
  assert.ok(build('pip').hip<build('orlan').hip&&build('orlan').hip<build('sael').hip);
  assert.ok(build('gurd').arm>build('orlan').arm);
  assert.ok(build('gruta').waist>build('hund').waist);
  assert.ok(build('brumdar').span>build('maelor').span);
});
test('a troca de roupa libera as duas mãos e conserva a leitura da espada na marcha',()=>{
  for(const key of Object.keys(profiles))for(const dir of ['down','downright','downleft']){
    const {native,opt}=env.ElencoArticulado.companion(key,dir,'sheet');
    assert.ok(opt.stance.equipped&&opt.stance.hands.every(h=>h===null),key);
    assert.equal(opt.costume.panel,null);
    assert.equal(native.skin,opt.costume.skin);
    if(key==='npc_mella'||key==='npc_gruta'){
      assert.equal(native.panel,null);
      assert.equal(native.armArt,null);
    }
    for(let frame=0;frame<20;frame++){
      const p=env.Piloto.pose({...opt,dir,id:'weapon_sword_iron',action:'walk',carry:'hand',inHand:true},frame);
      assert.ok(Math.hypot(p.blade[0],p.blade[1])>=.71,key+' '+dir);
    }
  }
});
test('o pé mantém a fase durante uma pausa e só avança pela distância aceita na curva',()=>{
  const sim=require('../corpos-mundo').criar();
  function move(x,y,moving){
    return sim.resolver([{...actor('npc_pip',0,0,moving),x,y}],{x:500,y:500},()=>true,.08)[0];
  }
  move(0,0,true);
  const first=move(2,0,true),stop=move(2,0,false),again=move(2,2,true);
  assert.equal(first.passada,2);assert.equal(stop.passada,2);
  assert.equal(again.stepFrame,4);assert.equal(again.sector,2);
});
test('os nove figurantes respiram sem deslocar a base',()=>{
  const extras=require('../cidade-componentes-dados').catalogo.filter(c=>c.tipo==='figurante');
  assert.equal(extras.length,9);
  for(const record of extras){
    const offsets=new Set();
    const ctx=new Proxy({translate(x,y){offsets.add(y)}},{get:(o,k)=>o[k]||(()=>{})});
    for(let i=0;i<40;i++)H.extra(ctx,record,()=>{},i*.1);
    assert.equal(offsets.size,3,record.id);assert.ok(offsets.has(0));
  }
});
