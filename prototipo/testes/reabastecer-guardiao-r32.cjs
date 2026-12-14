'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const hpId='item_consumable_potion_hp_small';
function observe(){
  const q=window.ret32={inputs:[],damage:[],hp:[],last:null},tick=Aventura.tick,act=Aventura.act;
  q.read=s=>{
    const a=s.adv,f=a.visited['147-80'],b=f?.enemies.find(e=>e.boss)||{},panel=document.querySelector('#shade');
    return {scene:s.scene,floor:a.floor,run:a.run,world:a.world,hp:s.hp,mana:s.mana,energy:s.energy,t:a.clock,clock:s.hour,day:s.day,gold:s.gold,
      xp:s.xp,potions:s.bag.item_consumable_potion_hp_small||0,weapon:a.right,x:s.x,y:s.y,boss:b.id,bossHP:b.hp,maxBossHP:b.maxHp,bx:b.x,by:b.y,phase:b.phase,
      stockIds:f?.enemies.map(e=>e.id)||[],floorPlan:f?.terrain.mine.rows.join('/')||'',dead:a.dead,distance:Math.hypot((b.x-s.x)*3072,(b.y-s.y)*2048),corpse:a.corpse?{floor:a.corpse.floor,gold:a.corpse.gold,potions:a.corpse.items?.item_consumable_potion_hp_small||0,xp:a.corpse.lostXp}:null,
      spell:a.spell,barrier:a.barrier,casting:a.pendingSpell?.id,available:s.scene==='cave'?Aventura.actions(s,'battle').filter(k=>!k.disabled).map(k=>k.id):[],
      panel:panel?.hidden?'':panel?.dataset.panel,shop:s.village.shop,quick:s.quick.indexOf('item_consumable_potion_hp_small')};
  };
  function capture(s){
    q.s=s;const now=q.read(s);if(q.prev&&q.prev.bossHP!==now.bossHP)q.damage.push({t:now.t,before:q.prev.bossHP,after:now.bossHP,scene:now.scene});
    if(q.prev&&q.prev.hp!==now.hp)q.hp.push({t:now.t,prev:q.prev.hp,cur:now.hp});q.prev=now;
  }
  Aventura.tick=(s,dt)=>{const r=tick(s,dt);capture(s);return r;};
  Aventura.act=(s,id)=>{const r=act(s,id);q.inputs.push({t:s.adv.clock,id,r});capture(s);return r;};
}
module.exports=async({load,evaluate,c,click,label,press,walk,until,sleep,assert,errors})=>{
  const root=path.join(__dirname,'../evidencia/pos-correcoes'),out=path.join(root,'campanha-45-r32/retirada');fs.mkdirSync(out,{recursive:true});
  const original=fs.readFileSync(path.join(root,'campanha-45-r25/antes-da-radial-spell_ice_nova.json'),'utf8'),slot='cindars-hope.web.v1.campanha';
  const mode=process.env.PROTO_RECUO_R32,rows=[],start=Date.now();
  const state=()=>evaluate('ret32.read(ret32.s)');
  const opts=()=>evaluate("[...document.querySelectorAll('#panelBody button:enabled:not(.blocked)')].map(b=>b.firstChild?.textContent?.trim())");
  const close=async()=>{for(let i=0;i<7&&await evaluate("!document.querySelector('#shade').hidden");i++)await click('#close');};
  const map=async(t)=>{await close();await press('m','KeyM');const ok=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent?.trim()==='+JSON.stringify(t)+');if(b)b.click();return !!b;})()');if(!ok)throw Error('Destino indisponível '+t+' '+(await opts()).join('|'));};
  async function note(action,extra={}){const s=await state();const floorSha=crypto.createHash('sha256').update(s.floorPlan).digest('hex');delete s.floorPlan;rows.push({action,wallSec:(Date.now()-start)/1e3,...s,floorSha,...extra});fs.writeFileSync(path.join(out,mode+'.json'),JSON.stringify({sourceSha:crypto.createHash('sha256').update(original).digest('hex'),rows},null,2));console.log(action,s.scene,s.floor,s.hp,s.bossHP,s.potions,s.gold);}
  async function open(raw){await load();if(raw)await evaluate('localStorage.setItem('+JSON.stringify(slot)+','+JSON.stringify(raw)+')');await evaluate('('+observe.toString()+')()');await click('#start');await until('!!ret32.s');}
  async function persisted(file){await close();await click('#settings');await label('Salvar agora');const raw=await evaluate('localStorage.getItem('+JSON.stringify(slot)+')');fs.writeFileSync(path.join(out,file),raw);await close();return raw;}
  async function heal(s){if(s.hp<95&&s.potions&&s.quick>=0)await click('#quickHud button[title="Atalho '+(s.quick+1)+'"]');}
  async function fight(sec,untilHit=false){
    const begin=await state();
    for(let i=0;i<sec*14;i++){
      const s=await state();if(s.bossHP<=0||s.dead||s.t-begin.t>=sec||untilHit&&s.bossHP<begin.bossHP)break;
      await heal(s);
      if(!s.casting){const keys=[['av:magic','f','KeyF'],['av:slot:0','1','Digit1'],['av:slot:1','2','Digit2'],['av:slot:3','4','Digit4'],['av:light','x','KeyX']];
        const choice=keys.find(([cmd])=>s.available.includes(cmd));if(choice)await press(choice[1],choice[2]);}
      await sleep(150);
    }
  }
  const commonFile=path.join(out,'ponto-comum.json');
  if(mode==='preparo'){
    await open(original);await note('Checkpoint natural');await fight(12,true);await note('Após acertar o guardião');await persisted('ponto-comum.json');
    assert.ok(rows.at(-1).bossHP<rows[0].bossHP);return;
  }
  const resumeFile=path.join(out,'superficie.json'),resume=mode==='retorno',returnFight=mode.startsWith('reencontro');
  await open(fs.readFileSync(resume?resumeFile:returnFight?path.join(out,'de-volta.json'):commonFile,'utf8'));await note(resume?'Superfície após recarregar':returnFight?'Partida da escada':'Início pareado');
  if(mode.startsWith('sustentar')){await fight(75);await note('Fim do combate contínuo');}
  else if(mode==='retirada'){
    await map('Subir um andar');
    for(let i=0;i<400;i++){
      const s=await state();if(s.dead||s.panel==='ascent')break;await heal(s);
      if(i%40===39)await note('Percurso até a escada');await sleep(180);
    }
    const edge=await state();await note('Fim da tentativa de retirada');
    if(edge.panel==='ascent'&&!edge.dead){
      await label('Retornar à superfície');await until("ret32.s.scene==='farm'");await note('Na fazenda');await persisted('superficie.json');
    }
  }else if(resume){
    await map('Cindar’s Hope');await until("ret32.s.scene==='town'");await map('Mercado');await until("document.querySelector('#shade').dataset.panel==='market'&&!document.querySelector('#shade').hidden",650);
    for(let i=0;i<18;i++){
      const buttons=await opts(),s=await state();const shelf='[data-pair-source=shop][data-pair-item=item_consumable_potion_hp_small]';
      if(s.shop==='shop_general_store'&&await evaluate('!!document.querySelector('+JSON.stringify(shelf)+')')&&s.clock>=9&&s.clock<17){
        await click(shelf);const buy=(await opts()).find(x=>/^Comprar · Poção (pequena )?de vida$/i.test(x));if(buy){await label(buy);await note('Poção comprada');break;}
      }
      const action=s.shop!=='shop_general_store'&&buttons.includes('Banca de mantimentos')?'Banca de mantimentos':buttons.includes('Escolher comerciante')&&s.shop!=='shop_general_store'?'Escolher comerciante':buttons.includes('Aguardar 1 hora')&&(s.clock<9||s.clock>=17)?'Aguardar 1 hora':buttons.includes('Ver mercadorias')?'Ver mercadorias':null;
      if(!action)throw Error('Mercado '+buttons.join('|'));await label(action);
    }
    assert.ok(rows.some(r=>r.action==='Poção comprada'));
    await map('Fazenda');await until("ret32.s.scene==='farm'");await map('Caverna');await until("ret32.s.scene==='cave'");await note('Reentrada na caverna');
    if((await state()).floor!==80){await map('Subir um andar');await until("document.querySelector('#shade').dataset.panel==='ascent'&&!document.querySelector('#shade').hidden",500);await label('Marco · andar 80');await close();}
    await note('Mesmo andar após compra');
    const returned=await persisted('de-volta.json');await open(returned);await note('Reabertura no andar');
  }else if(returnFight){
    const initial=await state();let stuck=0,previous=initial;
    for(let i=0;i<290;i++){
      const s=await state();if(s.dead||s.bossHP<=0||s.t-initial.t>75||s.distance<=95)break;
      await heal(s);
      const next=await evaluate(`(()=>{const s=ret32.s,a=s.adv,f=a.visited['147-80'],b=f.enemies.find(e=>e.boss),route=Mundo.path({nodes:f.nodes},s,b,null,true);return route.find(p=>Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>10)||b;})()`);
      const dx=(next.x-s.x)*3072,dy=(next.y-s.y)*2048;
      const keys=[];if(Math.abs(dx)>6)keys.push(dx>0?'d':'a');if(Math.abs(dy)>6)keys.push(dy>0?'s':'w');
      for(const key of keys)await c('Input.dispatchKeyEvent',{type:'keyDown',key,code:'Key'+key.toUpperCase()});
      if(stuck>4&&s.available.includes('av:dodge'))await press(' ','Space');
      if(stuck>2&&s.available.includes('av:magic'))await press('f','KeyF');
      await sleep(Math.max(55,Math.min(145,Math.hypot(dx,dy)*6)));
      for(const key of keys)await c('Input.dispatchKeyEvent',{type:'keyUp',key,code:'Key'+key.toUpperCase()});
      stuck=Math.hypot((s.x-previous.x)*3072,(s.y-previous.y)*2048)<4?stuck+1:0;previous=s;
      if(i%45===44)await note('Travessia de volta ao chefe');
    }
    await note('Fim da travessia de volta');const at=await state();if(!at.dead&&at.distance<=95&&at.bossHP>0){await fight(75);await note('Fim do combate após reabastecer');}
  }else throw Error('Modo inválido');
  if((await state()).dead&&mode.endsWith('2')){
    if(!(await opts()).includes('Despertar na Fonte'))await map('Preparar combate');
    await label('Despertar na Fonte');await until("ret32.s.scene==='town'");await note('Despertou na Fonte');
    await map('Fonte de Anya');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='shrine'",500);
    await label('Pedir recuperação a Anya');await note('Pertences recuperados mediante pagamento');
  }
  const events=await evaluate('({inputs:ret32.inputs,damage:ret32.damage,hp:ret32.hp})');fs.writeFileSync(path.join(out,mode+'-eventos.json'),JSON.stringify(events));assert.deepEqual(errors,[]);
};
