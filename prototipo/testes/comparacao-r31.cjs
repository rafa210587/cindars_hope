'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function prepare(raw,kit){
  const s=Estado.carregar('teste',{getItem:()=>raw}),a=s.adv;
  Aventura.act(s,'av:right:weapon_bow_meteoric'); // Mesma armadura e mão secundária livre nas três cópias.
  const weapon={espada:'weapon_sword_steel',arco:'weapon_bow_meteoric',magia:'weapon_staff_meteoric'}[kit];
  Aventura.act(s,'av:right:'+weapon);
  if(a.right!==weapon||a.worn.shield)throw Error('Equipamento divergente');
  if(kit==='arco')for(const [index,node] of ['ranged_bleeding_arrow','ranged_line_piercer'].entries()){
    if(!a.ranks[node])throw Error('Habilidade desconhecida');a.selected=node;Aventura.act(s,'av:bind:'+index);
  }
  const f=a.visited[a.run+'-'+a.floor],near=f.enemies.filter(e=>e.hp>0&&Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)<250).map(e=>[e.id,e.type,e.hp,e.x,e.y]);
  if(!Estado.salvar(s,'campanha'))throw Error('Falha ao gravar cópia');
  return {near,pos:[s.x,s.y],floor:a.floor,run:a.run,world:a.world,attrs:a.attributes,ranks:a.ranks,armor:a.worn,kit:a.right,skills:a.slots,stats:Object.fromEntries(Aventura.stats(s).map(r=>[r.id,r.value]))};
}
function observe(ids){
  const q=window.match31={cmd:[],hits:[],steps:[]},tick=Aventura.tick,act=Aventura.act,seen=new WeakSet();
  const read=s=>{
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],group=f.enemies.filter(e=>ids.includes(e.id)),nearest=group.filter(e=>e.hp>0&&Aventura.sight(s,s,e)).sort((l,r)=>Math.hypot((s.x-l.x)*3072,(s.y-l.y)*2048)-Math.hypot((s.x-r.x)*3072,(s.y-r.y)*2048))[0];
    const x=nearest?(nearest.x-s.x)*3072:0,y=nearest?(nearest.y-s.y)*2048:0;
    const threats=group.filter(e=>e.hp>0&&e.pending&&Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048)<180).map(e=>e.pending.at-a.clock);
    return {t:a.clock,hp:s.hp,vigor:s.energy,mana:s.mana,ammo:s.bag.item_ammo_arrow_wood||0,foes:group.map(e=>e.hp),x:s.x,y:s.y,near:nearest?.id,dx:x,dy:y,d:Math.hypot(x,y),contact:!!nearest&&Aventura.weaponTargetInReach(s,nearest.id),threat:threats.length?Math.min(...threats):null,ready:(a.cooldowns.weapon||0)<=a.clock,skillReady:a.slots.map(id=>(a.cooldowns[id]||0)<=a.clock),casting:!!a.pendingSpell,spellReady:(a.cooldowns[a.spell]||0)<=a.clock,dodge:(a.cooldowns.dodge||0)<=a.clock,dead:a.dead};
  };
  const collect=s=>{for(const e of Aventura.effects(s))if(!seen.has(e)){seen.add(e);q.hits.push({t:s.adv.clock,k:e.kind,id:e.art,actor:e.actor,target:e.target,n:e.amount});}};
  Aventura.tick=(s,dt)=>{const r=tick(s,dt);if(!q.done){const v=read(s);q.first??=v;q.last=v;q.steps.push(v);collect(s);q.done=v.dead||v.foes.every(h=>h<=0)||v.t-q.first.t>=12;}return r;};
  Aventura.act=(s,id)=>{if(q.done)return act(s,id);const b=read(s),r=act(s,id),v=read(s);q.cmd.push({id,r,b,v});collect(s);return r;};
}
module.exports=async({load,evaluate,c,click,press,walk,until,sleep,assert,errors})=>{
  const root=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(root,'campanha-45-r31/comparacao');fs.mkdirSync(dir,{recursive:true});
  const raw=fs.readFileSync(path.join(root,'campanha-45-r30/checkpoint-nivel-72.json'),'utf8'),rows=[];
  for(const policy of ['basico','habilidades','alinhar-e-recuar'])for(const kit of policy==='alinhar-e-recuar'?['arco']:['espada','arco','magia']){
    await load();const cfg=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+','+JSON.stringify(kit)+')');
    await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.near.map(e=>e[0]))+')');await click('#start');await until('!!match31.first');
    let lastGuard=-1e6;
    for(let i=0;i<400;i++){
      const {v,done}=await evaluate('({v:match31.last,done:match31.done})');if(done)break;
      const move=Math.abs(v.dx)>Math.abs(v.dy)?v.dx>0?'d':'a':v.dy>0?'s':'w',away={a:'d',d:'a',w:'s',s:'w'}[move];
      if(v.threat!==null&&v.threat<.34&&v.threat>=0&&v.vigor>=8&&v.dodge){await c('Input.dispatchKeyEvent',{type:'keyDown',key:away,code:'Key'+away.toUpperCase()});await press(' ','Space');await c('Input.dispatchKeyEvent',{type:'keyUp',key:away,code:'Key'+away.toUpperCase()});}
      else if(v.threat!==null&&v.threat<.34&&v.threat>=0&&v.t-lastGuard>.6){lastGuard=v.t;await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft'});await sleep(v.threat*1000+85);await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});}
      else if(policy==='alinhar-e-recuar'&&v.near){
        const cross=Math.abs(v.dx)>Math.abs(v.dy)?v.dy:v.dx;
        const alongX=Math.abs(v.dx)>Math.abs(v.dy);
        if(v.d<64)await walk(away,110);
        else if(v.vigor>=18&&(v.skillReady[0]||v.skillReady[1])&&Math.abs(cross)>8){
          await walk(alongX?(cross>0?'s':'w'):(cross>0?'d':'a'),Math.min(105,Math.abs(cross)*7));
        }else if(v.vigor>=18&&(v.skillReady[0]||v.skillReady[1])){
          await walk(move,38);const digit=v.skillReady[0]?'1':'2';await press(digit,'Digit'+digit);
        }else if(!v.contact)await walk(move,95);
        else if(v.ready&&v.vigor>=7)await press('x','KeyX');
      }
      else if(kit==='magia'&&v.casting)await sleep(65);
      else if(policy==='habilidades'&&kit!=='espada'&&v.near&&v.skillReady[0]&&v.mana>=10&&v.vigor>=12)await press('1','Digit1');
      else if(policy==='habilidades'&&kit!=='espada'&&v.near&&v.skillReady[1]&&v.mana>=10&&v.vigor>=12)await press('2','Digit2');
      else if(kit==='magia'&&v.spellReady&&v.d<98&&v.mana>=13)await press('f','KeyF');
      else if(v.near&&!v.contact)await walk(move,95);
      else if(v.contact&&v.ready&&v.vigor>=7)await press('x','KeyX');
      await sleep(70);
    }
    const r=await evaluate('match31');assert.ok(r.done);rows.push({policy,kit,cfg,...r});console.log(policy,kit,r.last.hp,r.last.foes);
    fs.writeFileSync(path.join(dir,'duelos.json'),JSON.stringify({hash:crypto.createHash('sha256').update(raw).digest('hex'),rows}));
  }
  assert.deepEqual(errors,[]);
};
