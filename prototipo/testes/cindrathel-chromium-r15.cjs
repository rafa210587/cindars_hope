'use strict';
const fs=require('node:fs');
module.exports=async function({evaluate,click,label,press,until,viewport,assert,errors,sleep,capture}){
  const folder='pos-correcoes/campanha-45-r15';
  const base=JSON.parse(fs.readFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r8/partida-final.json'));
  await viewport(412,850);
  await evaluate("("+function prepare(s){
    Aventura.init(s);const a=s.adv;s.scene='cave';a.floor=100;a.gate=true;a.checkpoints.push(101);
    a.fragments=a.fragments.filter(id=>id!=='hope');a.carried=[];a.ending=null;a.kills.boss_vel_karaum=1;
    delete a.kills.boss_cindrathel;delete a.visited[a.run+'-101'];
    Aventura.act(s,'av:check:101');
    const f=a.visited[a.run+'-101'],e=f.enemies.find(v=>v.type==='boss_cindrathel');
    for(const other of f.enemies)if(other!==e)other.sealed=true;
    f.trap=false;s.x=e.x-.002;s.y=e.y;a.target=e.id;a.grace=0;
    s.hp=Aventura.limits(s).hp;s.mana=Aventura.limits(s).mana;s.energy=Aventura.limits(s).energy;
    Estado.salvar(s,'teste');
    const tick=Aventura.tick;Aventura.tick=(s,dt)=>{globalThis.duelista=s;return tick(s,dt);};
  }.toString()+")("+JSON.stringify(base)+")");
  await click('#secondary');await label('Retomar a última cópia de teste');await until('!!globalThis.duelista');
  const read=()=>evaluate("(()=>{const s=duelista,a=s.adv,e=a.visited[a.run+'-101'].enemies.find(x=>x.type==='boss_cindrathel');return {clock:a.clock,player:s.hp,boss:e.hp,max:e.maxHp,phase:e.phase,pending:e.pending?.id,defeated:a.dead};})()");
  const opening=await read(),sample=[opening];assert.equal(opening.max,1150);
  for(let i=0;i<100;i++){
    await press('f','KeyF');await press('x','KeyX');await sleep(430);
    const snap=await read();sample.push(snap);
    if(i===4)await capture(folder+'/cindrathel-em-combate');
    if(!snap.boss||snap.defeated)break;
  }
  const end=sample.at(-1);assert.ok(sample.some(r=>r.boss<opening.boss));assert.ok(sample.some(r=>r.player<opening.player));
  assert.deepEqual(errors,[]);
  fs.writeFileSync('prototipo/evidencia/'+folder+'/cindrathel-chromium.json',JSON.stringify({method:'Controle em Chromium com equipamento da campanha R8. Acesso ao 101 e posição inicial preparados. Ataques pelos controles, sem desviar, bloquear ou curar.',opening,end,sample},null,2));
};
