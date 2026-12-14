'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const minis=require('./minis-r23.cjs'),mage=require('./maga-r23.cjs');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r24/combate');
const previous=path.join(dir,'../../campanha-45-r23/duelos');
module.exports=async tools=>{
  const {load,evaluate,click,press,until,errors}=tools;
  fs.mkdirSync(dir,{recursive:true});
  const key='cindars-hope.web.v1.campanha';
  const get=()=>evaluate('localStorage.getItem('+JSON.stringify(key)+')');
  const start=async raw=>{
    await load();await evaluate('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(raw)+')');
    await load();await click('#start');await press('k','KeyK');await until('!!document.querySelector("#attribute-strength")');
  };
  const sheet=()=>evaluate('(()=>{const s=Estado.carregar("campanha");return {attributes:s.adv.attributes||{},level:s.level,ranks:s.adv.ranks,saldo:Aventura.actions(s,"character").find(a=>a.id==="av:attribute:strength").detail,stats:Object.fromEntries(Aventura.stats(s).map(r=>[r.id,r.value]))}})()');
  async function prepare(raw,plan,name){
    await start(raw);const before=await sheet();
    for(const [attr,amount] of Object.entries(plan)){
      const clicks=await evaluate('(()=>{let n=0;for(;n<'+amount+';n++){const b=document.querySelector("#attribute-'+attr+'");if(!b||b.disabled)break;b.click()}return n})()');
      assert.equal(clicks,amount);
    }
    const after=await sheet(),result=await get();assert.deepEqual(after.attributes,plan);
    await start(result);const restored=await sheet();assert.deepEqual(restored,after);assert.match(after.saldo,/0 pontos/);
    fs.writeFileSync(path.join(dir,'ficha-'+name+'.json'),JSON.stringify({before,after,restored},null,2));return result;
  }
  const mode=process.env.PROTO_COMBATE_R24;
  if(mode.startsWith('espada')){
    const destination=path.join(dir,'espada');fs.mkdirSync(destination,{recursive:true});
    return require('./espadachim-r24.cjs')({...tools,dir:destination,prepare,mode});
  }else if(mode==='ficha'){
    await tools.viewport(412,850);await start(minis.source);
    assert.equal(await evaluate('document.querySelector(".char-attributes").open'),true);
    await evaluate('document.querySelector(".char-attributes").scrollIntoView({block:"center"})');
    await tools.capture('pos-correcoes/campanha-45-r24/combate/ficha-celular');
    const mana=(await sheet()).stats.mana;
    await click('#attribute-willpower');assert.equal((await sheet()).stats.mana,mana+4);
  }else if(mode==='fisico'||mode==='fisico-controle'){
    // Mesma distribuição física para as duas armas e os dois andares.
    const controle=mode==='fisico-controle';
    const raw=controle?minis.source:await prepare(minis.source,{strength:31,dexterity:32},'fisica');
    await minis({...tools,dir,mode:controle?'tatica-controle':'tatica-investida',trialSource:raw,kits:['espada','arco']});
  }else if(mode==='magia'||mode==='controle'){
    const destination=mode==='controle'?path.join(dir,'controle'):dir;
    fs.mkdirSync(destination,{recursive:true});
    for(const rotation of ['barreira','ruptura','fogo']){
      const name='maga-'+rotation+'-preparada.json';
      const original=fs.readFileSync(path.join(previous,name),'utf8');
      const raw=mode==='controle'?original:await prepare(original,{intelligence:63},rotation);
      fs.writeFileSync(path.join(destination,name),raw);
    }
    await mage({...tools,dir:destination,mode:'formacao-estendida'});
  }else throw Error('Modo desconhecido');
  assert.deepEqual(errors,[]);
};
