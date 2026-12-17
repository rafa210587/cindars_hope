'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs');
const env=require('./palco-elenco.cjs')();
const H=env.HabitantesAnimados,profiles=env.RotinasCidade.profiles;
const actor=(key,i,n,moving=true)=>H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),distance:n,moving,sinceStop:n/6},49,n/6);
test('Gurd e Hund mantêm o porte e o antebraço ligado ao punho durante a passada',()=>{
  const dot=(a,x,y)=>[a[0]+x,a[1]+y];
  const between=(a,b,t)=>[0,1].map(i=>Math.round(a[i]+(b[i]-a[i])*t));
  for(const key of ['npc_gurd','npc_hund'])for(let i=0;i<8;i++)for(let n=0;n<20;n++){
    const {opt,frame}=env.ElencoArticulado.options(actor(key,i,n),null,'sheet',x=>x);
    const p=env.Piloto.pose(opt,frame);
    for(const limb of p.limbs){
      const parts=[];
      opt.costume.armArt(env.paint,limb,p,{between,dot,part:(...args)=>parts.push(args)});
      const upper=parts.find(([a,b])=>a===limb.shoulder&&b===limb.elbow);
      const lower=parts.find(([a,b])=>a===limb.elbow&&b===limb.hand);
      assert.ok(upper&&lower,key);
      assert.ok(upper[2]>lower[2]&&lower[3]>=3);
      assert.ok(upper[2]*2>=opt.costume.waist);
    }
  }
});
test('o elenco completo projeta as articulações do piloto e mantém as suas próprias folhas',()=>{
  const sheets=fs.readdirSync(path.join(__dirname,'../arte/habitantes')).filter(f=>f.startsWith('npc_'));
  assert.equal(Object.keys(profiles).length,30);
  assert.deepEqual(sheets.sort(),Object.keys(profiles).map(k=>k+'.png').sort());
  for(const [key,profile] of Object.entries(profiles))for(let i=0;i<8;i++){
    const phases=new Set(),poses=new Set();
    const options=a=>env.ElencoArticulado.options(a,H.workPose(a),'sheet',x=>x);
    for(let n=0;n<20;n++){
      const a=actor(key,i,n);a.activity=profile.work[0];
      const {opt,frame}=options(a),p=env.Piloto.pose(opt,frame);
      assert.equal(a.sector,i);assert.equal(frame,n);assert.equal(p.i,i);
      phases.add(frame);poses.add(JSON.stringify(p.limbs.map(l=>[l.knee,l.foot,l.elbow,l.hand])));
      assert.ok(p.limbs.flatMap(l=>[...l.foot,...l.hand]).every(Number.isFinite));
      assert.ok(env.Manequim.hasProfile(key));
      if(n===4||['npc_gurd','npc_hund','npc_hess'].includes(key)){
        env.draws.length=0;
        assert.ok(H.draw(env.paint,a,x=>x));
        const heads=env.draws.filter(([src])=>typeof src==='string'&&src.includes('npc_'));
        if(key==='npc_brumdar'){
          assert.ok(heads.length>=18);
          assert.ok(heads.every(([,x,y,w,h])=>x+w<=96&&y%96+h<=96&&w<=45&&h<=52));
          continue;
        }
        if(key==='npc_vaalara_wanderer_01'){
          // A copa é desenhada à parte. A folha fornece o rosto e as orelhas.
          const row=Math.floor(a.frame/5),start=[22,22,26,28,30][row],end=[49,49,49,41,47][row];
          assert.deepEqual(heads.map(([,x,y])=>y),Array.from({length:end-start},(_,j)=>row*96+start+j));
        }else assert.ok(heads.length>15,key);
        for(const [src,x,y,w,h] of heads){
          assert.ok(src.endsWith((key)+'.png'));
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
test('medidas locais preservam articulações nos 30 perfis e não vazam para o próximo NPC',()=>{
  const M=env.Manequim,initial=M.proportions('npc_brumdar');
  assert.equal(initial.legs,1.27);
  initial.legs=.8;
  assert.equal(M.proportions('npc_brumdar').legs,1.27);
  assert.equal(M.proportions('npc_gurd').legs,1.19);
  assert.equal(M.proportions('npc_gurd',{legs:Infinity}).legs,1.19);
  for(const key of Object.keys(profiles))for(let i=0;i<8;i++){
    const a=actor(key,i,4);
    const pose=()=>{const {opt,frame}=env.ElencoArticulado.options(a,null,'sheet',x=>x);return env.Piloto.pose(opt,frame)};
    const before=pose();
    a.previewRig={proportions:{arms:1.16,chest:1.12,legs:1.27,waist:1.06,hem:1.16}};
    const after=pose();
    for(const [j,l] of after.limbs.entries()){
      for(const k of ['foot','hand','knee','elbow'])assert.deepEqual(l[k],before.limbs[j][k],key+' '+k);
    }
  }
});
test('Brumdar troca de roupa durante as 20 fases em oito rumos sem recorrer a células inteiras',()=>{
  for(let i=0;i<8;i++)for(let n=0;n<20;n++){
    const a=actor('npc_brumdar',i,n),sets=new Set();
    for(const outfit of ['forge','shirt','steel']){
      env.draws.length=0;a.previewRig={outfit};
      H.draw(env.paint,a,x=>x);
      assert.ok(env.draws.length>15);
      assert.ok(env.draws.every(([,x,y,w,h,...dest])=>[x,y,w,h,...dest].every(Number.isFinite)&&w<96&&h<96));
      sets.add(JSON.stringify(env.draws));
    }
    assert.equal(sets.size,3);
  }
});
test('diagonais mantêm duas pistas para os pés durante todas as fases',()=>{
  for(const key of Object.keys(profiles))for(const i of [1,3,5,7])for(let n=0;n<20;n++){
    const a=actor(key,i,n),{opt,frame}=env.ElencoArticulado.options(a,null,'sheet',s=>s);
    const p=env.Piloto.pose(opt,frame);
    const legs=key==='npc_brumdar'?env.Manequim.rig(p,Math.floor(a.frame/5),a.flip).limbs:p.limbs;
    assert.ok(Math.abs(legs[0].foot[0]-legs[1].foot[0])>=7,[key,i,n].join(' '));
  }
});
test('provador usa todas as armaduras do protagonista nos 30 corpos em oito direções',()=>{
  const catalog=require('../piloto-catalogo').slots.armor;
  for(const key of Object.keys(profiles))for(const [id,item] of Object.entries(catalog))for(let i=0;i<8;i++){
    const a=actor(key,i,0);
    a.previewRig={armor:env.HeroiEquipado.look({worn:{armor:id}},{dir:env.Piloto.dirs[i]})};
    assert.equal(a.previewRig.armor.suit,item.style);
    assert.equal(a.previewRig.armor.armorVariant,item.variant);
    env.draws.length=0;
    assert.ok(H.draw(env.paint,a,s=>s));
    assert.ok(env.draws.length,key+' '+id);
  }
});

test('Memória da Fonte tem folha própria e o porte segue a referência racial',()=>{
  const atlas=id=>fs.readFileSync(path.join(__dirname,'../arte/habitantes/npc_'+id+'.png'));
  assert.ok(!atlas('nymiriano').equals(atlas('vaalara_wanderer_01')));
  for(const [id,height] of Object.entries({nymiriano:50,zrix:60,brumdar:40,ozzra:35,gurd:55})){
    assert.equal(H.porte('npc_'+id,'town'),height);
  }
});

test('sono e aceno liberam objetos e respeitam o porte de cada morador',()=>{
  for(const key of Object.keys(profiles)){
    const a=actor(key,2,0,false);
    a.height=H.porte(key,'interior');
    const bed={x:20,y:100};
    const initial=H.bedPose(a,bed,0),end=H.bedPose(a,bed,1);
    assert.equal(initial.height,a.height);
    assert.equal(end.x,20);
    assert.ok(Math.abs(end.height-H.porte(key,'town'))<1e-6);
    assert.ok(Math.abs(end.y-end.height*.81-37)<1e-6);
    for(const verb of ['sleep','greet']){
      a.activity=verb;
      a.clock=a.sinceStop=H.period(verb)/2;
      const {opt}=env.ElencoArticulado.options(a,H.workPose(a),'sheet',x=>x);
      const [left,right]=opt.stance.hands;
      assert.equal(left,null,key);
      if(verb==='sleep')assert.equal(right,null,key);
      else assert.ok(right[2]>40,key);
      env.draws.length=0;
      H.draw(env.paint,a,x=>x);
      assert.ok(!env.draws.some(([url])=>url==='arte/habitantes/oficios.png'),key);
    }
  }
});
test('pá tem duração de impacto nas duas entradas de ataque',()=>{
  for(const mode of ['light','heavy'])assert.equal(env.Piloto.duration(mode,'weapon_tool_shovel'),.6);
});

test('vigia, escuta e aceno não projetam a cabeça para trás',()=>{
  for(const key of Object.keys(profiles))for(let i=0;i<8;i++){
    for(const activity of ['guard','listen','greet'])for(let n=0;n<12;n++){
      const a=actor(key,i,n,false);
      a.activity=activity;
      a.clock=a.sinceStop=n*H.period(activity)/12;
      const {opt,frame}=env.ElencoArticulado.options(a,H.workPose(a),'sheet',url=>url);
      const pose=env.Piloto.pose(opt,frame);
      assert.equal(opt.stance.forward,0,key);
      assert.ok(Math.abs(pose.head[0]-pose.chest[0])<=1,key);
    }
  }
});

test('Gruta separa a manga do avental e mantém a mão livre visível na diagonal',()=>{
  const dot=(a,x,y)=>[a[0]+x,a[1]+y];
  for(let i=0;i<8;i++)for(let n=0;n<20;n++){
    const a=actor('npc_gruta',i,n);
    const {opt,frame}=env.ElencoArticulado.options(a,null,'sheet',url=>url);
    const p=env.Piloto.pose(opt,frame);
    env.draws.length=0;
    opt.costume.panel(env.paint,p,{part:()=>{},dot});
    const strips=env.draws.filter(([image])=>image==='sheet');
    const row=Math.floor(a.frame/5);
    const skirt=strips.filter(([,x,y])=>y>=3*96);
    assert.equal(skirt.length,row===0?0:1);
    for(const [,x,y,w,h] of strips){
      if(y>=3*96){assert.deepEqual([x,y%96,w,h],row>=3?[32,63,32,19]:[32,67,13,15]);continue;}
      if(row===2&&x===25){assert.deepEqual([y,w,h],[43,10,12]);continue;}
      assert.ok(row<3&&Math.floor(y/96)===(row===1?1:0)&&x>=33&&x+w<=57&&y%96+h<=81);
    }
    if(row<3){
      const [bodice,apron]=strips.slice(-2);
      assert.equal(bodice[6]+bodice[8],apron[6]);
      assert.equal(bodice[5]+bodice[7]/2,apron[5]+apron[7]/2+p.chest[0]*(a.flip?-1:1)-p.hip[0]*(a.flip?-1:1));
    }
    env.draws.length=0;
    opt.costume.hairBehind(env.paint,p);
    if(row===1)assert.ok(env.draws.some(([,x,y,w])=>y===96+52&&x<=75&&x+w>75));
    if(row>=3)assert.equal(env.draws.length,0);
    if(i===3)assert.ok(p.limbs[1].hand[0]<p.hip[0]-opt.costume.waist,'punho oculto em '+n);
  }
});

test('as mechas e o capuz continuam abaixo da nuca sem copiar a roupa entre as mechas',()=>{
  for(const [id,dirs,y,x,skip] of [
    ['liora',[1,3],51,64,57],['liora',[0,4],57,39,46],
    ['corvus',[5,7],55,54,44],['zrix',[5,7],52,55,27],
    ['thalindra',[1,3],50,63,56],['thalindra',[0,4],50,31,45],
    ['thalindra',[5,7],56,60,40],['thalindra',[6],57,49,32],
    ['velorin',[5,7],55,54,30],['corvus',[0,4],50,62,50],
    ['gruta',[1,3],54,51,45],['gruta',[5,7],46,54,41],
    ['nymiriano',[1,3],57,60,52],['nymiriano',[0,4],57,54,37],
    ['mirela',[0,4],56,59,50],['mirela',[1,3],51,60,47],
    ['tibbet',[1,3],61,42,30],['tovin',[0,4],53,37,30],
    ['gruta',[6],63,51,25],['mirela',[5,7],55,42,64],
    ['zrix',[0,4],50,46,35]
  ])for(const i of dirs){
    const a=actor('npc_'+id,i,0);
    const {opt,frame}=env.ElencoArticulado.options(a,null,'sheet',x=>x);
    env.draws.length=0;
    opt.portrait(env.paint,env.Piloto.pose(opt,frame));
    const includes=u=>env.draws.some(([,l,v,w,h])=>v===Math.floor(a.frame/5)*96+y&&h===1&&l<=u&&u<l+w);
    assert.ok(includes(x),id+' perdeu a ponta na direção '+i);
    assert.ok(!includes(skip),id+' trouxe tecido da folha na direção '+i);
  }
});

test('o perfil preserva a ponta do nariz e os focinhos nos dois sentidos',()=>{
  for(const [key,x,y] of [['npc_vaalara_wanderer_01',74,43],['npc_savra',27,44],['npc_ozzra',32,44]]){
    for(const i of [0,4]){
      env.draws.length=0;
      H.draw(env.paint,actor(key,i,4),k=>k);
      assert.ok(env.draws.some(([url,l,v,w])=>url==='arte/habitantes/'+key+'.png'&&
        v===192+y&&l<=x&&x<l+w),key+' '+i);
    }
  }
});

test('a capa é tecido independente e o cajado usa somente o ornamento da folha',()=>{
  for(const key of ['npc_corvus','npc_velorin','npc_thalindra','npc_liora']){
    for(let i=0;i<8;i++){
      const a=actor(key,i,3);
      const {opt,frame}=env.ElencoArticulado.options(a,null,'sheet',url=>url);
      const p=env.Piloto.pose(opt,frame);
      env.draws.length=0;
      opt.costume.cape(env.paint,p);
      assert.equal(env.draws.length,0,key+' capa '+i);
      assert.ok(opt.cloak.civil);
      if(['npc_corvus','npc_velorin'].includes(key)){
        H.draw(env.paint,a,url=>url);
        const tops=env.draws.filter(([,x,y,w,h])=>x===62&&y===10&&w===15&&h===35);
        assert.equal(tops.length,1,key+' cajado '+i);
        assert.ok(Math.abs(p.limbs[0].hand[0]-p.head[0])>=9,key+' rosto '+i);
      }
    }
  }
});
