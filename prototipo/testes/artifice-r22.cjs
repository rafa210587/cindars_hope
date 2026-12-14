'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {prepare}=require('./duelos-r22.cjs');
const source=fs.readFileSync(path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r22/apos-guardiao-122-60.json'),'utf8');
const boss='enemy_gravedelver_artificer_lord';
function revisit(raw,E,A){
  E??=Estado;A??=Aventura;
  const s=E.carregar('teste',{getItem:()=>raw}),a=s.adv;
  // O registro disponível é o pós-duelo. A cópia reconstrói a população inicial pela mesma semente.
  delete a.visited[a.run+'-60'];Object.assign(s,{x:.5,y:.6,hp:100,energy:100});a.target=null;
  A.view(s);return s;
}
function track(){
  const q=window.artifice={events:[],rows:[]},seen=new WeakSet(),tick=Aventura.tick;
  Aventura.tick=function(s,dt){
    const value=tick(s,dt),a=s.adv,f=a.visited[a.run+'-60'],e=f.enemies.find(o=>o.boss);
    if(q.done)return value;
    const read={t:a.clock,hp:s.hp,energy:s.energy,phase:e.phase,foe:e.hp,action:e.pending?.id||'',adds:f.enemies.filter(o=>o.id.startsWith(e.id+'-add')).length,
      exposed:Math.max(0,(e.coreExposed||0)-a.clock),pending:e.pending||null,ammo:s.bag.item_ammo_arrow_wood,dx:(e.x-s.x)*3072,dy:(e.y-s.y)*2048};
    q.first??=read;q.last=read;
    if(!q.rows.length||['hp','foe','phase','action','adds'].some(k=>q.rows.at(-1)[k]!==read[k]))q.rows.push(read);
    for(const ev of Aventura.effects(s)){
      if(seen.has(ev))continue;seen.add(ev);
      if(ev.actor===e.id||ev.target===e.id)q.events.push({t:a.clock,kind:ev.kind,target:ev.target,actor:ev.actor,art:ev.art,amount:ev.amount,lanes:ev.lanes?.length||0});
    }
    q.done=!e.hp||a.dead||a.clock-q.first.t>20;return value;
  };
}
module.exports=async({load,evaluate,click,press,walk,until,sleep,capture,dir,errors})=>{
  for(const mode of ['arco','parado','passo']){
    await load();
    const setup=await evaluate('(()=>{const restored=('+revisit.toString()+')('+JSON.stringify(source)+');let s=restored,key=null;'+(mode==='arco'?'':('const raw=JSON.stringify(restored);const q=('+prepare.toString()+')(raw,60,"'+boss+'",0,"parado",Estado,Aventura,PisoCaverna,80);s=q.s;q.e.hp=138;q.e.phase=3;key=q.key;'))+'Estado.salvar(s,"campanha");return {key,run:s.adv.run,gear:s.adv.right};})()');
    await load();await evaluate('('+track.toString()+')()');await click('#start');await until('!!artifice.first');
    if(mode==='arco'){
      const arsenal=require('./arsenal-magico-campanha.cjs')([]);
      for(let i=0;i<120;i++){
        const row=await evaluate('({done:artifice.done,...artifice.last})');if(row.done)break;
        await arsenal.locateGuardian({evaluate,event:()=>{},s:{panel:null},close:()=>{}});
        const target=await evaluate('!!window.recentVisibleBoss');
        if(!target)await walk('d',100);
        else await press('x','KeyX');
        await sleep(140);
      }
    }else{
      await until('artifice.last.action==="artificerOverload"');
      if(mode==='parado')await capture('pos-correcoes/campanha-45-r22/duelos/artifice-faixas');
      if(mode==='passo')await walk(setup.key,185);
      await until('artifice.last.exposed>0');await sleep(130);
    }
    const data=await evaluate('({first:artifice.first,last:artifice.last,rows:artifice.rows,events:artifice.events})');
    const hash=crypto.createHash('sha256').update(source).digest('hex');
    fs.writeFileSync(path.join(dir,'artifice-'+mode+'.json'),JSON.stringify({setup,mode,sourceHash:hash,...data},null,2));
    console.log(mode,data.last.foe,data.last.hp,data.last.adds,data.last.exposed,data.events.filter(e=>e.kind==='release'||e.kind==='impact'&&e.target==='player').map(e=>[e.art,e.kind,e.amount]));
  }
  if(errors.length)throw Error(errors.join('\n'));
};
module.exports.revisit=revisit;module.exports.source=source;
