'use strict';
// Unidades da pose projetada (grade própria de cada corpo), antes do zoom da câmera.
const assert=require('node:assert/strict');
const env=require('./palco-elenco.cjs')();
const {Piloto:P,HabitantesAnimados:H}=env;
const distance=(a,b)=>Math.hypot(...a.map((x,i)=>x-b[i]));
const xy=a=>a.slice(0,2);
const length=(a,b)=>distance(xy(a),xy(b));
const round=x=>Math.round(x*100)/100;

// Inspecionar a camada que de fato recebe cada manga. A posição da
// costura pode estar correta mesmo quando o desenho salta sobre as costas.
function checkShoulders(look,p,n){
  // Em perfil as duas costuras podem ocupar o mesmo pixel.
  const covered=new Set();
  const limbs=p.limbs.map(l=>({...l,get shoulder(){covered.add(l.s);return l.shoulder;}}));
  env.Oficina.paint(env.paint,null,look,n,'bracos',{...p,limbs});
  const behind=p.limbs.filter(l=>Math.abs(p.dx)<.1?p.back:l.s*p.dx<0).map(l=>l.s);
  assert.deepEqual([...covered].sort(),Array.from(behind).sort(),look.dir+' fase '+n+' · mangas atrás do tronco');
}

function sample(id,i,n){
  const dir=P.dirs[i];
  let p,actor;
  if(id==='player'||id==='civil'){
    const civil=id==='civil';
    const look=env.HeroiEquipado.look({right:'weapon_sword_iron',worn:civil?{}:{shield:'item_shield_buckler'}},{dir,rural:civil});
    const frame=env.HeroiEquipado.motion(look,{walking:true,dir,distance:70*(n+.5)/20,remaining:civil?-Infinity:7});
    assert.equal(frame,n);
    assert.equal(look.action,'walk');
    p=P.pose(look,frame);
    checkShoulders(look,p,n);
    const left=p.limbs[0];
    if(civil)assert.ok(look.hideStarter&&!p.buckler&&!p.armed);
    else{
      assert.ok(p.buckler&&p.armed);
      assert.ok(distance(p.buckler.brace,left.elbow.map((x,k)=>.35*x+.65*left.hand[k]))<.001);
    }
  }else{
    const key='npc_'+id;
    actor=H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),
      moving:true,distance:n},H.porte(key,'town'),n/20);
    actor.activity='walk';
    if(id==='sael')actor.previewRig={study:env.SaelCamadas};
    const {opt,frame}=env.ElencoArticulado.options(actor,null,'sheet',x=>x);
    assert.equal(frame,n);
    assert.equal(opt.dir,dir);
    p=P.pose(opt,frame);
    if(id==='sael')p=env.SaelCamadas.attach(p,actor,null);
    if(id==='sael'||id==='gurd')checkShoulders(opt,p,n);
  }
  for(const l of p.limbs){
    for(const end of [l.socket,l.wrist])assert.ok(Math.abs(distance(l.joint,end)-10)<.001);
  }

  if(id==='brumdar')return env.Manequim.rig(p,Math.floor(actor.frame/5),actor.flip);
  return p;
}

function audit(id){
  const peaks={};
  function record(metric,value,i,n,side){
    assert.ok(Number.isFinite(value));
    if(!peaks[metric]||value>peaks[metric].value)
      peaks[metric]={value,dir:P.dirs[i],n,side};
  }
  for(let i=0;i<8;i++){
    const poses=Array.from({length:20},(_,n)=>sample(id,i,n));
    for(const side of [0,1]){
      const cycle=poses.map(p=>p.limbs[side]);
      const spans=cycle.map(l=>length(l.hand,l.shoulder));
      for(const [n,l] of cycle.entries()){
        const next=cycle[(n+1)%cycle.length];
        for(const joint of ['hand','elbow','foot'])
          record(joint,length(l[joint],next[joint]),i,n,side);
        record('span',spans[n]-Math.min(...spans),i,n,side);
        if(i%2===1)assert.ok(Math.abs(poses[n].limbs[0].foot[0]-poses[n].limbs[1].foot[0])>=7);
      }
      if(i%4===0){
        const arc=cycle.map(l=>l.hand[0]-l.shoulder[0]);
        const ahead=cycle.map(l=>l.foot[0]);
        // Em perfil, punho e pé do mesmo lado avançam em sentidos opostos.
        const center=a=>{
          const mean=a.reduce((s,v)=>s+v,0)/a.length;
          return a.map(x=>x-mean);
        };
        const a=center(arc),b=center(ahead);
        const correlation=a.reduce((s,x,k)=>s+x*b[k],0)/(Math.hypot(...a)*Math.hypot(...b));
        record('sync',correlation,i,null,side);
      }
    }
  }
  return peaks;
}
const results=Object.fromEntries(['player','civil','sael','gurd','brumdar'].map(id=>[id,audit(id)]));
console.log(JSON.stringify(results,(key,x)=>key==='value'?round(x):x,2));
// Margens de regressão destes quatro corpos e desta cadência, na grade de cada pose.
// Uma vista encurtada pela projeção não tem o mesmo alcance que outra.
const limits={
  player:  {hand:2,elbow:2.5,foot:3.5,span:4.5},
  civil:   {hand:4,elbow:4,foot:5,span:12},
  sael:    {hand:3,elbow:2.5,foot:4,span:2.5},
  gurd:    {hand:4,elbow:3.5,foot:3.5,span:5},
  brumdar: {hand:3,elbow:2.5,foot:4.5,span:2.5}
};
const errors=[];
for(const [id,peaks] of Object.entries(results)){
  for(const [metric,max] of Object.entries({...limits[id],sync:-.8})){
    const {value,dir,n,side}=peaks[metric];
    if(value>max)errors.push([id,dir,side,n??'ciclo',metric,round(value),'>',max].join(' '));
  }
}
assert.equal(errors.length,0,errors.join('\n'));
