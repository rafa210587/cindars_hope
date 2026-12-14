'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
function usePotion(){
  const s=provisoes.live,id='item_consumable_potion_hp_small',before=s.hp,stock=s.bag[id];
  if(s.adv.dead||before>85||!stock)return {spent:0};
  document.querySelector('#quickHud button[title="Atalho 1"]').click();
  return {t:s.adv.clock,before,after:s.hp,spent:stock-(s.bag[id]||0)};
}
function observe(){
  const tick=Aventura.tick,observed=window.provisoes={uses:[],casts:[]};
  const act=Aventura.act;
  Aventura.act=function(s,cmd){
    const mana=s.mana,msg=act(s,cmd);
    if((cmd==='av:magic'||cmd.startsWith('av:slot:'))&&mana>s.mana)observed.casts.push({cmd,time:s.adv.clock,mana:mana-s.mana});
    return msg;
  };
  Aventura.tick=function(s,dt){
    const result=tick(s,dt),a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f.enemies.find(o=>o.boss);
    const stats={t:a.clock,hp:s.hp,mana:s.mana,stock:s.bag.item_consumable_potion_hp_small||0,boss:e.hp,
      dead:a.dead,casting:!!a.pendingSpell};
    observed.first??=stats;observed.last=stats;
    observed.live=s;
    return result;
  };
}
module.exports=async({load,evaluate,click,press,sleep,until,assert,errors})=>{
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),out=path.join(base,'campanha-45-r26/provisoes');
  fs.mkdirSync(out,{recursive:true});
  const source=fs.readFileSync(path.join(base,'campanha-45-r25/antes-da-radial-spell_ice_nova.json'),'utf8');
  const rows=[];
  const extended=process.env.PROTO_PROVISOES_R26==='ate-fim',duration=extended?90:40;
  for(const limit of extended?[12,12]:[0,2,12,12,2,0]){
    await load();await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(source)+')');
    await evaluate('('+observe.toString()+')()');await click('#start');await until('!!provisoes.first');
    let used=0,first=await evaluate('provisoes.first'),v;
    for(let i=0;i<duration*12;i++){
      v=await evaluate('provisoes.last');
      if(v.dead||!v.boss||v.t-first.t>=duration)break;
      if(v.hp<=85&&used<limit&&v.stock>0){
        const effect=await evaluate('('+usePotion.toString()+')()');
        if(effect.spent){assert.equal(effect.spent,1);assert.ok(effect.after>effect.before);await evaluate('provisoes.uses.push('+JSON.stringify(effect)+')');used++;}
      }
      if(!v.casting){
        const keys=['f','1','2','4'];
        const i=await evaluate("(()=>{const available=Aventura.actions(provisoes.live,'battle').filter(a=>!a.disabled);return ['av:magic','av:slot:0','av:slot:1','av:slot:3'].findIndex(id=>available.some(a=>a.id===id));})()");
        if(i>=0){const key=keys[i];await press(key,key==='f'?'KeyF':'Digit'+key);}
        else await press('x','KeyX');
      }
      await sleep(110);
    }
    const run=await evaluate('({first:provisoes.first,last:provisoes.last,uses:provisoes.uses,casts:provisoes.casts})');
    assert.ok(run.last.dead||!run.last.boss||run.last.t-run.first.t>=duration);
    assert.ok(used<=limit);assert.deepEqual(errors,[]);
    rows.push({limit,...run});fs.writeFileSync(path.join(out,extended?'ate-o-fim.json':'comparacao.json'),JSON.stringify({sourceHash:crypto.createHash('sha256').update(source).digest('hex'),duration,rows},null,2));
    console.log(limit,used,run.last.dead,run.last.boss,(run.last.t-run.first.t).toFixed(2));
  }
};
