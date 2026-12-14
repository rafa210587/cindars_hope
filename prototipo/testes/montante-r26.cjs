'use strict';
const fs=require('node:fs'),path=require('node:path');
function prepare(raw){
  const s=Estado.carregar('teste',{getItem:()=>raw}),a=s.adv;
  s.scene='cave';const f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(o=>o.type==='enemy_ninrorin_void_knight'&&o.hp);
  // Isola o golpe de retorno no ponto em que este cavaleiro foi gerado.
  for(const o of f.enemies)if(o!==e)o.sealed=true;
  for(const [dx,dy,key] of [[-1,0,'a'],[1,0,'d'],[0,1,'s'],[0,-1,'w']]){
    const pos={x:e.x+dx*30/3072,y:e.y+dy*30/2048};
    if(![24,30,42,56,68].every(d=>PisoCaverna.clear(e.x+dx*d/3072,e.y+dy*d/2048,f.nodes))||!Aventura.sight(s,pos,e))continue;
    Object.assign(s,pos);e.uses=1;e.next=a.clock+1.25;a.target=e.id;Estado.salvar(s,'campanha');
    return {id:e.id,key,floor:a.floor,run:a.run,hp:s.hp};
  }
  throw Error('Sem rota livre para o recuo');
}
function observe(id){
  const tick=Aventura.tick,probe=window.montante={events:[]},seen=new WeakSet();
  Aventura.tick=function(s,dt){
    const result=tick(s,dt),a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies.find(o=>o.id===id);
    probe.state={hp:s.hp,dead:a.dead,pending:e.pending?.id,clock:a.clock};
    for(const ev of Aventura.effects(s))if(ev.actor===id&&!seen.has(ev)){
      seen.add(ev);probe.events.push({kind:ev.kind,art:ev.art,amount:ev.amount,hp:s.hp,clock:a.clock});
    }
    return result;
  };
}
module.exports=async({load,evaluate,click,walk,sleep,until,record,errors,assert})=>{
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),folder='campanha-45-r26/montante';
  const raw=fs.readFileSync(path.join(base,'campanha-45-r25/partida-final.json'),'utf8'),rows=[];
  for(const response of ['parado','recuo']){
    await load();const cfg=await evaluate('('+prepare.toString()+')('+JSON.stringify(raw)+')');
    await load();await evaluate('('+observe.toString()+')('+JSON.stringify(cfg.id)+')');await click('#start');await until('!!montante.state');
    const clip=await evaluate('(()=>{const r=document.querySelector("#world").getBoundingClientRect();return {x:Math.round(r.x+r.width/2-212),y:Math.round(r.y+r.height/2-150),width:424,height:300};})()');
    await record('pos-correcoes/'+folder+'/'+response,async()=>{
      await until('montante.state.pending==="voidGreatsword"');
      if(response==='recuo')await walk(cfg.key,300);
      await until('montante.events.filter(e=>e.art==="voidGreatsword"&&e.kind==="release").length===2');
      await sleep(500);
    },Infinity,clip);
    const data=await evaluate('montante'),hits=data.events.filter(e=>e.art==='voidGreatsword'&&e.kind==='impact');
    assert.equal(hits.length,response==='parado'?2:0);
    rows.push({response,cfg,...data});fs.writeFileSync(path.join(base,folder,'navegador.json'),JSON.stringify(rows,null,2));assert.deepEqual(errors,[]);
  }
};
