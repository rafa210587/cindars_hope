'use strict';
const assert=require('node:assert/strict');
const palco=require('./palco-elenco.cjs');
const between=(a,b,t)=>[0,1].map(i=>Math.round(a[i]+(b[i]-a[i])*t));

// A manga de Mella acompanha os dois segmentos do braço. O painel civil
// com a tábua e o pão não pode reaparecer na frente da arma.
function mangas(env,costume,p,label){
  for(const limb of p.limbs){
    const parts=[];
    env.draws.length=0;
    costume.armArt(env.paint,limb,p,{between,part:(...args)=>parts.push(args)});
    const {shoulder,elbow,hand}=limb;
    for(const [from,to] of [[shoulder,elbow],[elbow,hand],[hand,hand]]){
      assert.ok(parts.some(([a,b])=>a===from&&b===to),label);
    }
    assert.deepEqual(env.draws.map(([sheet,x,y,w,h])=>[sheet,x,y,w,h]),
      [['sheet',38,237,10,11],['sheet',38,241,8,8]],label);
  }
}

function simulate(){
  const env=palco({grupo:true}),{Piloto:P,GrupoCampanha:G,ElencoArticulado:E}=env;
  const ids=Object.keys(env.RotinasCidade.profiles);
  assert.equal(ids.length,30);
  assert.equal(new Set(P.dirs).size,8);
  let frames=0,changes=0;
  for(const key of ids){
    const actor=G.create(key);
    actor.views=P.dirs.map(dir=>E.companion(key,dir,'sheet'));
    for(const [i,dir] of P.dirs.entries()){
      const {native,opt}=actor.views[i],label=key+' '+dir;
      assert.ok(opt.stance.equipped,label);
      assert.deepEqual(Array.from(opt.stance.hands),[null,null],label);
      assert.equal(opt.costume.panel,null,label);
      assert.equal(opt.costume.armArt,null,label);
      assert.equal(native.skin,opt.costume.skin,label);
      for(let n=0;n<20;n++){
        const p=P.pose({...opt,dir,id:'weapon_sword_iron',action:'walk',carry:'hand',inHand:true},n);
        assert.ok(Math.hypot(p.blade[0],p.blade[1])>=.71,label+' '+n);
        frames++;
      }
      if(key!=='npc_mella'&&key!=='npc_gruta')continue;
      const village={companions:{[key]:true}};
      const change=armor=>{
        assert.ok(G.equip(village,key,{...actor.defaults,armor}),label);
        actor.gear=village.outfits[key];
        const look=G.equipped(null,actor,dir,'walk');
        assert.deepEqual(Array.from(look.stance.hands),[null,null],label);
        return look;
      };
      const other=actor.defaults.armor==='item_armor_light_leather'?'item_armor_heavy_steel':'item_armor_light_leather';
      assert.equal(change(other).costume,opt.costume,label);
      const restored=change(actor.defaults.armor);
      assert.equal(restored.costume,native,label);
      changes++;
      if(key==='npc_gruta'){
        assert.equal(native.panel,null,label);
        assert.equal(native.armArt,null,label);
      }else{
        if(!dir.startsWith('up'))assert.equal(native.panel,null,label);
        assert.equal(typeof native.armArt,'function',label);
        for(let n=0;n<20;n++)mangas(env,native,P.pose(restored,n),label+' '+n);
      }
    }
  }
  return {moradores:ids.length,poses:frames,trocasComRetorno:changes};
}
module.exports=simulate;
if(require.main===module)console.log(simulate());
