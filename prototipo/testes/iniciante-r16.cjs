'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,assert,errors,sleep,capture}){
  const dir='pos-correcoes/campanha-45-r16/iniciante',out='prototipo/evidencia/'+dir;fs.mkdirSync(out,{recursive:true});
  const start=Date.now(),rows=[],keys={},notes={};let firstPack=null;
  await evaluate('(()=>{const tick=Aventura.tick;Aventura.tick=function(s,dt){globalThis.novice=s;return tick.call(this,s,dt)}})()');
  const snapshot=function(s){
    const a=s.adv,f=a.visited[a.run+'-'+a.floor],foes=f?.enemies||[];
    const threat=foes.filter(e=>e.hp>0&&!e.sealed).map(e=>({id:e.id,type:e.type,pack:e.pack,hp:e.hp,
      d:Math.round(Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048))})).sort((a,b)=>a.d-b.d);
    return {scene:s.scene,day:s.day,hour:s.hour,world:a.world,run:a.run,floor:a.floor,clock:a.clock,
      hp:s.hp,energy:s.energy,mana:s.mana,gold:s.gold,weapon:a.right,durability:a.durability[a.right],level:s.level,xp:s.xp,
      points:a.points,potions:s.bag.item_consumable_potion_hp_small||0,dead:a.dead,corpse:a.corpse&&{gold:a.corpse.gold,slots:Object.keys(a.corpse.items||{}).length},
      kills:Object.values(a.kills).reduce((n,x)=>n+x,0),living:threat.length,near:threat[0],nearby:threat.filter(e=>e.d<190).length,
      nearbyKinds:threat.filter(e=>e.d<190).map(e=>e.type),spell:a.spell,nearestPack:foes.filter(e=>threat[0]?.pack&&e.pack===threat[0].pack).map(e=>e.type)};
  };
  const read=()=>evaluate('('+snapshot.toString()+')(globalThis.novice||Estado.carregar("campanha"))');
  function log(action,s){rows.push({action,seconds:(Date.now()-start)/1000,...s});console.log(action,s.floor,s.hp,s.kills,s.gold);
    fs.writeFileSync(out+'/relato.json',JSON.stringify({setup:'Perfil Chromium vazio; primeira campanha. Espada inicial e uma poção comprada na banca.',keys,notes,firstPack,rows},null,2));}
  const visible=n=>'[...document.querySelectorAll("#panelBody button:not(.blocked)")].some(b=>b.firstChild?.textContent.trim()==='+JSON.stringify(n)+')';
  const panel=()=>evaluate('document.querySelector("#shade").hidden?"":document.querySelector("#shade").dataset.panel');
  async function close(){if(await panel())await click('#close');}
  async function nav(n){await close();await press('m','KeyM');await label(n);}
  async function op(n,max=650){await until(visible(n),max);await label(n);}
  async function key(k,code){keys[k]=(keys[k]||0)+1;await press(k,code);}
  async function heal(){await close();await press('i','KeyI');if(await evaluate(visible('Mochila')))await label('Mochila');
    while(await evaluate('!!document.querySelector("#bag-prev:enabled")'))await click('#bag-prev');
    for(let i=0;i<10;i++){if(await evaluate('[...document.querySelectorAll("button[data-slot]")].some(b=>{if(b.firstChild?.textContent.trim()!=="Poção de vida")return false;b.click();return true})'))break;
      if(!await evaluate('!!document.querySelector("#bag-next:enabled")'))break;await click('#bag-next');}await op('Consumir');await close();}
  await click('#start');await label('Continuar');await label('Pular introdução');await click('#dismiss');let s=await read();log('Começo na fazenda',s);
  await nav('Cindar’s Hope');await nav('Mercado');await until('('+visible('Banca de mantimentos')+'||'+visible('Comprar · Poção de vida')+'||'+visible('Aguardar 1 hora')+')',700);
  if(await evaluate(visible('Banca de mantimentos')))await label('Banca de mantimentos');
  for(let i=0;i<5&&!await evaluate(visible('Comprar · Poção de vida'));i++)await op('Aguardar 1 hora');
  await op('Comprar · Poção de vida');s=await read();assert.equal(s.gold,60);log('Poção comprada por 40',s);
  await nav('Fazenda');await nav('Caverna');s=await read();log('Entrada no andar 1',s);await nav('Combate');
  let lastRoute=Date.now(),lastSpell=0,lastSwing=0,lastKills=0,lastFloor=1,routedDown=false,hadRisk=false,lastNote=start;
  while(Date.now()-start<460000){
    s=await read();const menu=await panel();
    if(s.dead){log('KO',s);break;}
    if(!firstPack&&s.near?.d<170){firstPack={time:(Date.now()-start)/1000,near:s.near,members:s.nearestPack};log('Primeiro contato',s);}
    if(!hadRisk&&s.hp<100){hadRisk=true;log('Primeiro dano sofrido',s);}
    if(s.kills>lastKills){lastKills=s.kills;log('Abate',s);}
    if(s.floor!==lastFloor){lastFloor=s.floor;routedDown=false;log('Mudança de andar',s);if(s.floor>=3)break;}
    if(s.hp<=62&&s.potions){log('Antes da poção',s);await heal();log('Poção consumida',await read());continue;}
    if(menu==='descent'){await op('Descer ao andar '+(s.floor+1));await close();await nav('Combate');lastRoute=Date.now();continue;}
    if(menu)await close();
    if(s.near?.d<=140&&s.energy>=6&&Date.now()-lastSwing>450){lastSwing=Date.now();await key('x','KeyX');}
    if(s.near?.d<=210&&s.mana>=8&&Date.now()-lastSpell>3000){lastSpell=Date.now();await key('f','KeyF');}
    if(!routedDown&&(s.living===0||s.kills>=(s.floor===1?4:8))){await nav('Descer um andar');routedDown=true;lastRoute=Date.now();}
    if(!routedDown&&Date.now()-lastRoute>4000){await nav('Combate');lastRoute=Date.now();}
    if(Date.now()-lastNote>20000){log('Amostra do andar',s);lastNote=Date.now();}
    await sleep(180);
  }
  s=await read();log('Fim do combate observado',s);
  if(s.dead){await op('Despertar na Fonte');log('Despertou após KO',await read());await nav('Fonte de Anya');await op('Pedir recuperação a Anya');log('Resgate pago',await read());}
  await close();await press('Escape','Escape');await op('Salvar agora');await capture(dir+'/fim');await load();await click('#start');
  s=await evaluate('('+snapshot.toString()+')(Estado.carregar("campanha"))');log('Recarga final',s);
  assert.deepEqual(errors,[]);
};
