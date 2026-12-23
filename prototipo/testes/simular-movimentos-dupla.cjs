'use strict';
// Exercita comandos de desenho e poses, sem rasterização ou decisões de IA.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
let draws=0,label='';
function canvas(){
  const surface={getContext:()=>ctx};
  const ctx={canvas:surface};
  for(const key of 'drawImage fillRect clearRect save restore translate scale rotate beginPath closePath arc fill stroke clip lineTo moveTo rect ellipse setTransform transform strokeRect quadraticCurveTo bezierCurveTo createLinearGradient createRadialGradient setLineDash roundRect'.split(' ')){

    ctx[key]=(...args)=>{
      for(const value of args)if(typeof value==='number'&&!Number.isFinite(value))assert.fail(label+' '+key);
      if(key.endsWith('Gradient'))return {addColorStop(){}};
      if(key==='drawImage'||key==='fillRect')draws++;
    };
  }
  return surface;
}
const stage=canvas(),ctx=stage.getContext();
const env=vm.createContext({
  Math,Number,Array,Object,Map,Set,
  Grimorio:require('../grimorio'),
  document:{createElement:canvas,querySelector:()=>stage},
  // O teste monta as vistas diretamente, sem iniciar a interface.
  Image:class {decode(){return new Promise(()=>{});}}
});
for(const [,src] of read('companheiros.html').matchAll(/<script src="([^"]+)"><\/script>/g)){
  const file=src.split(/[?#]/,1)[0];
  vm.runInContext(read(file),env,{filename:file});
  if(file==='companheiros.js')break;
}
const {Piloto:P,Companhia:C,Oficina,Mostruario,Tecnica}=vm.runInContext('({Piloto,Companhia,Oficina,Mostruario,Tecnica})',env);
const {HabitantesAnimados:H,ElencoArticulado:E,GrupoCampanha:G}=env;
const civil='idle walk guard examine tend cook craft read trade listen play fish pray deliver sleep greet'.split(' ');
const gestures=Object.keys(C.gestures);
const weapons=new Map();
for(const id of Object.keys(Mostruario.slots.weapons))weapons.set(Tecnica.family(id),id);
assert.equal(new Set(P.dirs).size,8);
const sheet={naturalWidth:480},load=()=>sheet;
const full=!process.argv.includes('--rapido');
const summary={},stationary=[];
for(const key of ['npc_sael','npc_gurd']){
  const actor=G.create(key);
  actor.views=P.dirs.map(dir=>E.companion(key,dir,sheet));
  const kit=actor.defaults.id;
  const stats=summary[key]={kit,actions:[],cases:{}};
  function run(group,dir,action,n,paint){
    const counts=stats.cases[group]??={cycles:0,frames:0};
    counts.cycles++;
    for(let f=0;f<n;f++){
      label=[key,dir,group,action,actor.gear.id,f].join(' ');
      const before=draws;
      paint(f,f/n);
      if(group==='civil'||full||f===0||f===Math.floor(n/2)||f===n-1)assert.ok(draws>before,label);
      counts.frames++;
    }
  }
  for(const [i,dir] of P.dirs.entries()){
    console.error(key,dir);
    for(const activity of civil){
      const moving=activity==='walk',work=!moving&&activity!=='idle';
      run('civil',dir,activity,work?24:P.frames(activity,kit),(f,t)=>{
        const clock=work?t*H.period(activity):moving?t:(f+.5)*E.cast[key.slice(4)][3]/12;
        const a=H.body(key,'npc',{x:0,y:0,dx:Math.cos(i*Math.PI/4),dy:Math.sin(i*Math.PI/4),
          moving,distance:f,sinceStop:clock},H.porte(key,'town'),clock);
        a.activity=activity;
        assert.equal(a.sector,i,label);
        assert.equal(!!H.workPose(a),work,label);
        if(!work)assert.equal(E.options(a,null,sheet,load).frame,f,label);
        H.draw(ctx,a,load);
      });
    }
    function cycle(group,action,gesture=false){
      const id=actor.gear.id;
      const n=gesture?24:P.frames(action,id);
      const poses=new Set();
      run(group,dir,action,n,(f,t)=>{
        const opt=C.equipped(actor,dir,action,t);
        assert.equal(opt.action,gesture?'idle':action,label);
        assert.equal(!!opt.gesture,gesture,label);
        assert.equal(opt.id,id,label);
        const frame=gesture?Math.floor(t*P.frames(opt.action,id)):f;
        const p=P.pose(opt,frame);
        assert.equal(p.i,i,label);
        const points=[...P.rootStep(opt,frame),...p.chest,...p.head,...p.limbs.flatMap(l=>[...l.hand,...l.elbow])];
        assert.ok(points.every(Number.isFinite),label);
        poses.add(points.join());
        if(full||f===0||f===Math.floor(n/2)||f===n-1)Oficina.paint(ctx,sheet,opt,frame,'all',p);
      });
      if(poses.size===1)stationary.push(label);
    }
    actor.gear={...actor.defaults};
    for(const action of gestures)cycle(action.split('/')[0]===action?'gestures':action.split('/')[0],action,true);
    // Um modelo por família. O ateliê permite guarda e esquiva com ambas as classes.
    for(const id of new Set([kit,...[...weapons].filter(([family])=>family!==Tecnica.family(kit)).map(([,id])=>id)])){
      actor.gear={...actor.defaults,id};
      assert.ok(G.valid(actor.gear));
      const bow=P.profile(id).family==='bow';
      for(const action of Object.keys(P.actions)){
        if((bow?['light','heavy']:['aim','shot']).includes(action))continue;
        if(id!==kit&&!['light','heavy','shot','aim'].includes(action))continue;
        if(id===kit&&i===0)stats.actions.push(action);
        cycle(id===kit?'kit':'alternatives',action);
      }
    }
  }
}
console.log(JSON.stringify({civil,gestures,families:[...weapons.keys()],full,stationary,summary},null,2));
