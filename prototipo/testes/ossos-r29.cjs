'use strict';
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'../evidencia/pos-correcoes');
const raw=()=>fs.readFileSync(path.join(base,'campanha-45-r28/checkpoint-andar-100.json'),'utf8');
function prepare(s,A,P){
  A.view(s);
  const a=s.adv,f=a.visited[a.run+'-'+a.floor];
  const e=f.enemies.find(o=>o.type==='enemy_corrupted_lich_shard'&&o.hp>0&&!o.pending);
  const start=[-1,1].map(sign=>({x:e.x+sign*55/3072,y:e.y})).find(p=>A.sight(s,e,p)&&P.clear(p.x,p.y,f.nodes));
  if(!start)throw Error('Sem posição de teste livre');
  for(const other of f.enemies)if(other!==e)other.sealed=true;
  Object.assign(s,start);e.next=a.clock+.9;e.uses=2;a.target=e.id;
  return e.id;
}
function actors(s,id){
  const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(o=>o.id===id);
  return {clock:a.clock,pending:e.pending,adds:f.enemies.filter(o=>o.id.startsWith(id+'-add')).map(o=>({id:o.id,type:o.type,x:o.x,y:o.y}))};
}
function sample({occupy=false,reopen=false,available}={}){
  const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');require('../aldeia');
  let s=E.carregar('teste',{getItem:raw});const id=prepare(s,A,P);
  if(available!==undefined){
    const f=s.adv.visited[s.adv.run+'-'+s.adv.floor];
    while(f.enemies.length<f.population.total+4-available){
      f.enemies.push({id:'ocupado-'+f.enemies.length,type:'enemy_cracked_bone',hp:1,sealed:true});
    }
  }
  for(let i=0;i<80&&!actors(s,id).pending;i++)A.tick(s,.05);
  const signal=actors(s,id).pending;
  if(occupy&&signal?.bonePads?.length)Object.assign(s,signal.bonePads[0]);
  if(reopen){
    const store={raw:raw(),getItem(){return this.raw},setItem(k,v){this.raw=v}};
    if(!E.salvar(s,'teste',store))throw Error('Falha ao salvar');s=E.carregar('teste',store);
  }
  for(let i=0;i<80&&actors(s,id).pending;i++)A.tick(s,.05);
  return {id,signal,adds:actors(s,id).adds};
}
async function browser({load,evaluate,click,until,record,sleep,assert,errors}){
  const dir=path.join(base,'campanha-45-r29/ossos');fs.mkdirSync(dir,{recursive:true});
  await load();
  const id=await evaluate('(()=>{const s=Estado.carregar("teste",{getItem:()=>'+JSON.stringify(raw())+'});const id=('+prepare.toString()+')(s,Aventura,PisoCaverna);Estado.salvar(s,"campanha");return id})()');
  await load();await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=(s,dt)=>{const r=tick(s,dt),v=('+actors.toString()+')(s,'+JSON.stringify(id)+');window.ossos=v;if(v.pending?.bonePads)window.aviso=v.pending;return r}})()');
  await click('#start');
  const clip=await evaluate('(()=>{const r=document.querySelector("#world").getBoundingClientRect();return {x:Math.round(r.x+r.width/2-212),y:Math.round(r.y+r.height/2-150),width:424,height:300};})()');
  await record('pos-correcoes/campanha-45-r29/ossos/chamado',async()=>{await until('window.ossos?.adds.length>0');await sleep(380)},Infinity,clip);
  const result=await evaluate('({signal:window.aviso,after:window.ossos})');
  assert.deepEqual(result.after.adds.map(o=>o.type),['enemy_cracked_bone','enemy_cracked_bone']);
  assert.equal(result.signal.bonePads.length,2);assert.deepEqual(errors,[]);
  fs.writeFileSync(path.join(dir,'navegador.json'),JSON.stringify(result,null,2));
}
module.exports={sample,browser};
