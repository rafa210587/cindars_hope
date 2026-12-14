'use strict';
const fs=require('node:fs'),path=require('node:path');
function monitor(){
  const q=window.stam33={cmd:[],frames:[]},tick=Aventura.tick,act=Aventura.act;
  q.read=s=>{
    const a=s.adv,f=a.visited['147-80'],b=f.enemies.find(e=>e.boss),hud=document.querySelector('#meter-energy b');
    return {t:a.clock,scene:s.scene,floor:a.floor,hp:s.hp,mana:s.mana,v:s.energy,hud:hud?.textContent,boss:b.hp,hero:s.x,y:s.y,dead:a.dead,guard:Aventura.guardActive(s),
      max:Aventura.limits(s).energy,rate:Aventura.stats(s).find(r=>r.id==='vigorRegen').value,cost:Aventura.dodgeCost(s),blocked:Aventura.actions(s,'battle').find(o=>o.id==='av:dodge')?.disabled,
      potions:s.bag.item_consumable_potion_hp_small||0,gold:s.gold,quick:s.quick.indexOf('item_consumable_potion_hp_small'),panel:document.querySelector('#shade').hidden?'':document.querySelector('#shade').dataset.panel};
  };
  Aventura.tick=(s,dt)=>{q.s=s;const before=s.energy,guard=Aventura.guardActive(s),r=tick(s,dt);q.frames.push({t:s.adv.clock,dt,before,v:s.energy,guard,scene:s.scene,hp:s.hp});return r;};
  Aventura.act=(s,id)=>{const before=q.read(s),r=act(s,id);q.cmd.push({id,r,before,after:q.read(s)});return r;};
}
module.exports=async({load,evaluate,c,click,label,press,walk,until,sleep,assert,errors})=>{
  const base=path.join(__dirname,'../evidencia/pos-correcoes'),dir=path.join(base,'campanha-45-r33/vigor');fs.mkdirSync(dir,{recursive:true});
  const mode=process.env.PROTO_VIGOR_R33,stock='cindars-hope.web.v1.campanha';
  const original=path.join(base,'campanha-45-r32/retirada/ponto-comum.json'),low=path.join(dir,'apos-guarda.json');
  await load();await evaluate('localStorage.setItem('+JSON.stringify(stock)+','+JSON.stringify(fs.readFileSync(mode==='preparo'||mode.startsWith('andar')?original:mode==='fazenda'?path.join(dir,'superficie.json'):low,'utf8'))+')');
  await evaluate('('+monitor.toString()+')()');await click('#start');await until('!!stam33.s');
  const state=()=>evaluate('stam33.read(stam33.s)'),rows=[],wall=Date.now();
  async function note(action){const s=await state();rows.push({action,wall:(Date.now()-wall)/1e3,...s});fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify({rows},null,2));console.log(action,s.scene,s.hp,s.v,s.hud,s.boss);}
  const close=async()=>{for(let i=0;i<5&&(await state()).panel;i++)await click('#close');};
  const map=async(t)=>{await close();await press('m','KeyM');const ok=await evaluate('(()=>{const b=[...document.querySelectorAll("#panelBody .linkset button")].find(x=>x.firstChild?.textContent?.trim()==='+JSON.stringify(t)+');if(b)b.click();return !!b;})()');assert.ok(ok,t);};
  await note('Inicial');
  if(mode==='preparo'){
    await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft'});
    await until('stam33.s.energy<2',130);
    await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});
    await note('Após manter e soltar a guarda');
    await click('#settings');await label('Salvar agora');fs.writeFileSync(low,await evaluate('localStorage.getItem('+JSON.stringify(stock)+')'));
  }else if(mode.startsWith('andar')){
    const key=await evaluate(`(()=>{const s=stam33.s,f=s.adv.visited['147-80'];for(const [k,dx,dy] of [['s',0,1],['d',1,0],['a',-1,0],['w',0,-1]])if([8,16,24,32,40,48,56,64].every(length=>PisoCaverna.clear(s.x+dx*length/3072,s.y+dy*length/2048,f.nodes)))return k;})()`);assert.ok(key);
    if(mode==='andar-shift')await c('Input.dispatchKeyEvent',{type:'keyDown',key:'Shift',code:'ShiftLeft'});
    await walk(key,420);await note('Após caminhar');
    if(mode==='andar-shift')await c('Input.dispatchKeyEvent',{type:'keyUp',key:'Shift',code:'ShiftLeft'});
  }else if(mode==='hud-antes'||mode==='hud-depois'){
    await until('stam33.s.energy>5.03&&stam33.s.energy<5.90',100);await note('Abaixo do custo para esquivar');await press(' ','Space');
    await note('Tentativa sem saldo');await until('stam33.s.energy>=6.05',100);await note('Saldo atingido');await press(' ','Space');await note('Após a esquiva');
    if(mode==='hud-depois'){assert.equal(Number(rows[1].hud),5);assert.equal(Number(rows[3].hud),6);assert.ok(rows[3].v-rows[4].v>5.5);}
  }else if(mode==='reposicionar'){
    await map('Subir um andar');await sleep(4300);await note('Recuo de quatro segundos');
    // O comando manual encerra o caminho automático sem mudar de andar.
    await walk('s',120);await note('Posição de defesa');await sleep(4100);await note('Pausa em combate');
    await press(' ','Space');await note('Após esquivar');
  }else if(mode==='corredor'){
    await map('Subir um andar');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='ascent'",700);
    await note('Escada');await close();await sleep(5000);await note('Cinco segundos no corredor');await press(' ','Space');await note('Esquiva desde o corredor');
  }else if(mode==='cidade'||mode==='cidade-depois'||mode==='circuito'){
    await map('Subir um andar');await until("stam33.s.adv.dead||(!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='ascent')",700);
    await note('Escada');if(!(await state()).dead){
      await label('Retornar à superfície');await until("stam33.s.scene==='farm'");await note('Fazenda');
      if(mode==='cidade-depois')fs.writeFileSync(path.join(dir,'superficie.json'),await evaluate('JSON.stringify(stam33.s)'));
      await map('Cindar’s Hope');await until("stam33.s.scene==='town'");await note('Cidade');await sleep(5000);await note('Cinco segundos na cidade');
      if(mode==='circuito'){
        await map('Fazenda');await until("stam33.s.scene==='farm'");await map('Caverna');await until("stam33.s.scene==='cave'");await note('Retorno ao mesmo andar');
      }
    }
  }else if(mode==='fazenda'){
    await map('Canteiros');const panel="!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='plots'";await until(panel,600);
    for(let i=0;i<14&&await evaluate('stam33.s.village.plots[stam33.s.village.index].tilled');i++){
      const index=await evaluate('stam33.s.village.index');await label('Próximo canteiro');await until('stam33.s.village.index!== '+index+'&&'+panel,400);
    }
    await note('Antes de preparar o canteiro');await label('Preparar a terra');await note('Terra preparada');assert.ok(rows.at(-1).v<rows.at(-2).v);
    await sleep(1600);await note('Painel de cultivo aberto');assert.equal(rows.at(-1).v,rows.at(-2).v);
    await close();await click('#settings');await label('Salvar agora');const saved=await evaluate('localStorage.getItem('+JSON.stringify(stock)+')');
    const copy=JSON.parse(saved);fs.writeFileSync(path.join(dir,'apos-canteiro.json'),saved);
    await load();await evaluate('('+monitor.toString()+')()');await click('#start');await until('!!stam33.s');await note('Reabertura');
    await until('stam33.s.adv.clock>='+JSON.stringify(copy.adv.surfaceVigorReady-.22));await note('Atraso após recarga');
    await until('stam33.s.adv.clock>='+JSON.stringify(copy.adv.surfaceVigorReady+.22));await note('Recuperação ativa');
    assert.equal(rows.at(-2).v,copy.energy);assert.ok(rows.at(-1).v>copy.energy);
  }
  const record=await evaluate('({cmd:stam33.cmd,frames:stam33.frames})');fs.writeFileSync(path.join(dir,mode+'-eventos.json'),JSON.stringify(record));assert.deepEqual(errors,[]);
};
