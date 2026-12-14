'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,press,until,sleep,assert,errors}){
  const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r39/ataques'),out=path.join(dir,'controles.json');fs.mkdirSync(dir,{recursive:true});
  const weapons=await evaluate("Object.keys(AventuraDados.weapons).filter((id,i,a)=>a.findIndex(other=>ArsenalVisual.weapon(other).family===ArsenalVisual.weapon(id).family)===i)"),trials=[];
  for(const id of weapons){
    await load();const raw=await evaluate(`(()=>{const s=Estado.novo();s.tutorial=false;s.intro=-1;s.scene='cave';Aventura.preview(s,'weapons',${JSON.stringify(id)});s.adv.spell='arcane_projectile';s.adv.grimoire=['arcane_projectile'];const f=s.adv.visited[s.adv.run+'-'+s.adv.floor];for(const e of f.enemies)e.sealed=true;f.trap=false;let raw;const disk={getItem:()=>null,setItem:(_,value)=>raw=value};if(!Estado.salvar(s,'teste',disk))throw Error('O cenário de controle não pôde ser salvo');return raw;})()`);
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
    await evaluate(`(()=>{const draw=PersonagemAnimado.draw,tick=Aventura.tick;window.proof={frames:[]};Aventura.tick=(s,dt)=>{proof.s=s;return tick(s,dt);};PersonagemAnimado.draw=(ctx,tex,x,y,h,p,...rest)=>{if(p?.strike||p?.action==='arcana')proof.frames.push({family:p.strike?.w.family||'magia',frame:p.frame,pose:p.key,stance:!!p.stance});return draw(ctx,tex,x,y,h,p,...rest);};})()`);
    await click('#start');await until('!!proof.s');await sleep(250);
    const keys=[['x','KeyX','light'],['q','KeyQ','heavy']];if(id===weapons[0])keys.push(['f','KeyF','magic']);
    for(const [key,code,kind] of keys){
      await evaluate('proof.frames=[]');await press(key,code);
      await until('proof.frames.length>0&&Aventura.effects(proof.s).some(e=>e.kind==='+JSON.stringify(kind)+')',45);
      await sleep(260);const data=await evaluate(`(()=>{const effects=Aventura.effects(proof.s);return {frames:proof.frames.filter(p=>p.stance).length,poses:[...new Set(proof.frames.map(p=>p.pose))],event:effects.filter(e=>e.kind===${JSON.stringify(kind)}).at(-1)?.art};})()`);
      assert.ok(data.frames>0,id+' '+kind);assert.equal(data.event,kind==='magic'?'arcane_projectile':id);trials.push({id,kind,...data});fs.writeFileSync(out,JSON.stringify(trials,null,2));await sleep(1800);
    }
  }
  assert.equal(trials.length,weapons.length*2+1);assert.deepEqual(errors,[]);console.log(trials.length+' ações de teclado chegaram ao render do jogo');
};
