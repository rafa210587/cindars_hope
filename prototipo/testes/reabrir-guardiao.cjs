'use strict';
const fs=require('node:fs');
const path=require('node:path');
const os=require('node:os');
const {createHash}=require('node:crypto');
const {spawnSync}=require('node:child_process');
const assert=require('node:assert/strict');
const round2=process.env.PROTO_REABRIR_RODADA==='2',guardianFloor=round2?30:15;
const base=path.resolve(__dirname,'../evidencia/pos-correcoes',round2?'campanha-45-r2':'campanha-45');
const source=path.join(base,'partida-final.json');
const report=path.join(base,'persistencia-processos-guardiao.json');
const digest=value=>createHash('sha256').update(value).digest('hex');
const key='cindars-hope.web.v1.campanha';

function evidence(state){
 const a=state.adv,target=a.visited[a.run+'-'+guardianFloor];
 const guardian=target.enemies.find(e=>e.boss);
 assert.ok(guardian&&guardian.hp===0);
 return {world:a.world,run:a.run,floor:a.floor,level:state.level,xp:state.xp,gold:state.gold,
  bag:state.bag,packHash:digest(JSON.stringify(state.pack)),deliveries:state.deliveries||{},durability:a.durability,
  right:a.right,left:a.left,worn:a.worn,points:a.points,ranks:a.ranks,killCounts:a.kills,integrated:a.fragments,carried:a.carried,
  boss:{type:guardian.type,id:guardian.id,hp:guardian.hp,kills:a.kills[guardian.type]},
  guardianFloorHash:digest(JSON.stringify(target)),visited:Object.keys(a.visited).sort()};
}
async function run({load,evaluate,label,errors,chromePid,profile}){
 const phase=process.env.PROTO_REABRIR_GUARDIAO,imported=fs.readFileSync(source,'utf8');
 const getRaw=()=>evaluate('localStorage.getItem('+JSON.stringify(key)+')');
 const receipt={process:chromePid,profile:path.basename(profile),openedAt:new Date().toISOString()};
 if(phase==='gravar'){
  assert.equal(await getRaw(),null);
  await evaluate('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(imported)+')');
  assert.equal(digest(await getRaw()),digest(imported));
  await load();
 }else assert.equal(phase,'retomar');
 const records=phase==='gravar'?{sourceHash:digest(imported)}:JSON.parse(fs.readFileSync(report));
 receipt.diskHash=digest(await getRaw());
 if(phase==='retomar'){assert.equal(receipt.diskHash,records.first.savedHash);assert.notEqual(chromePid,records.first.process);}
 await evaluate("(()=>{const original=Estado.salvar;Estado.salvar=function(state,...args){globalThis.partidaReaberta=state;return original.call(this,state,...args);};document.querySelector('#start').click();document.querySelector('#settings').click();})()");
 assert.equal(await evaluate("document.querySelector('#shade').dataset.panel"),'menu');
 const live=()=>evaluate('globalThis.partidaReaberta');
 receipt.before=evidence(await live());
 if(phase==='gravar'){
  await label('Salvar agora');receipt.savedHash=digest(await getRaw());
  records.first=receipt;
 }else{
  assert.deepEqual(receipt.before,records.first.before);
  if((await live()).scene==='farm'){
   await evaluate("(()=>{const button=name=>[...document.querySelectorAll('#panelBody button')].find(b=>b.firstChild?.textContent.trim()===name);button('Retomar jogo').click();window.dispatchEvent(new KeyboardEvent('keydown',{key:'m',code:'KeyM',bubbles:true}));button('Caverna').click();document.querySelector('#settings').click();})()");
   assert.equal((await live()).scene,'cave');
   assert.deepEqual(evidence(await live()),receipt.before);
   receipt.startRoute='Fazenda → Caverna pelo mapa de viagem';
  }
  const legs=[];
  for(const [id,floor] of [['av:check:'+guardianFloor,guardianFloor],['av:down',guardianFloor+1],['av:up',guardianFloor]]){
   const result=await evaluate('Estado.dispatch(globalThis.partidaReaberta,'+JSON.stringify(id)+')');
   const current=evidence(await live());assert.equal(current.floor,floor);
   assert.deepEqual({...current,floor:receipt.before.floor},receipt.before);
   legs.push({action:id,result,floor,boss:current.boss,bagHash:digest(JSON.stringify(current.bag)),gold:current.gold,level:current.level,xp:current.xp,carried:current.carried,integrated:current.integrated,guardianFloorHash:current.guardianFloorHash});
  }
  await label('Salvar agora');
  const final=evidence(await evaluate("Estado.carregar('campanha')"));
  assert.deepEqual({...final,floor:receipt.before.floor},receipt.before);
  records.second={...receipt,fixture:'Navegação com a simulação pausada pelo dispatcher de produção da cópia. Os comandos de marco, descida e subida substituem apenas a caminhada.',legs,final};
 }
 assert.deepEqual(errors,[]);
 fs.writeFileSync(report,JSON.stringify(records,null,2));
}
module.exports={run};
if(require.main===module){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'cindar-playtest-')),original=digest(fs.readFileSync(source));
 for(const phase of ['gravar','retomar']){
  const child=spawnSync(process.execPath,[path.join(__dirname,'navegador.cjs')],{env:{...process.env,PROTO_REABRIR_GUARDIAO:phase,PROTO_PERFIL_DE_TESTE:path.basename(profile)},stdio:'inherit',timeout:90000});
  if(child.error)throw child.error;assert.equal(child.status,0);
  const records=JSON.parse(fs.readFileSync(report)),item=phase==='gravar'?records.first:records.second;
  assert.throws(()=>process.kill(item.process,0),e=>e.code==='ESRCH');
  item.confirmedExitedAt=new Date().toISOString();
  fs.writeFileSync(report,JSON.stringify(records,null,2));
 }
 assert.equal(digest(fs.readFileSync(source)),original);
 console.log('PASS · dois processos encerrados, mesmo perfil, guardião e recompensas preservados.');
}
