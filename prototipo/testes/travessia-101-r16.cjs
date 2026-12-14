'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),{performance}=require('node:perf_hooks');
module.exports=async function({load,evaluate,click,label,press,walk,until,assert,errors,sleep,capture}){
 const variant=process.env.PROTO_GUARDIOES_R16,archive=variant.startsWith('arquivista-'),interrupt=['arquivista-interromper','arquivista-legibilidade'].includes(variant),repair=archive||variant==='reparo-r17',followup=repair||variant==='foco-r17',duelist=followup||variant==='guardiao',supplied=duelist||variant==='abastecida',expedition=supplied||variant==='expedicao',physical=expedition||['escada','barreira'].includes(variant),cautious=physical||variant==='retomada';
 const legacyDir=followup?'prototipo/evidencia/pos-correcoes/campanha-45-r17/'+(archive?variant:repair?'duelo-reparado':'travessia'):('prototipo/evidencia/pos-correcoes/campanha-45-r16'+(expedition?'/travessia-'+variant:variant==='barreira'?'/travessia-barreira':physical?'/travessia-escada':cautious?'/travessia-preparada':'')),legacySrc=archive?'prototipo/evidencia/pos-correcoes/campanha-45-r17/travessia/travessia-101-checkpoint.json':repair?'prototipo/evidencia/pos-correcoes/campanha-45-r17/travessia/chegada-101.json':followup?'prototipo/evidencia/pos-correcoes/campanha-45-r16/travessia-guardiao/chegada-100.json':'prototipo/evidencia/pos-correcoes/campanha-45-r11/partida-final.json';
 const replayR18=process.env.PROTO_TRAVESSIA_CHEFES_R18;
 if(replayR18&&!['liturgia-legado','novo-andar','novo-andar-reserva','novo-arquivo','novo-arquivo-preparado'].includes(replayR18))throw Error('Rota R18 desconhecida');
 const counterR18=replayR18==='novo-arquivo-preparado';
 const src=(counterR18||replayR18==='novo-arquivo')?'prototipo/evidencia/pos-correcoes/campanha-45-r18/chefes/novo-andar/chegada-101.json':legacySrc;
 const dir=replayR18?'prototipo/evidencia/pos-correcoes/campanha-45-r18/chefes/'+replayR18:legacyDir;
 fs.mkdirSync(dir,{recursive:true});
 const raw=fs.readFileSync(src,'utf8'),key='cindars-hope.web.v1.campanha',started=performance.now();
 const digest=v=>crypto.createHash('sha256').update(v).digest('hex');
 const log=(action,obj)=>fs.appendFileSync(dir+'/travessia-101-eventos.jsonl',JSON.stringify({t:+((performance.now()-started)/1000).toFixed(2),action,...obj})+'\n');
 await evaluate('localStorage.setItem('+JSON.stringify(key)+','+JSON.stringify(raw)+')');
 await load();
 await evaluate(`(()=>{const original=Aventura.tick,act=Aventura.act;window.registroR16={};
   Aventura.tick=function(s,dt){window.observadoR16=s;return original.call(this,s,dt);};
   Aventura.act=function(s,id){const hp=s.hp,energy=s.energy,mana=s.mana,spell=s.adv?.spell;
     const result=act.apply(this,arguments);
     if(['av:magic','av:light','av:block'].includes(id)){
       const k=id==='av:magic'?id+' '+spell:id;
       const row=window.registroR16[k]||=( {inputs:0,withManaDebit:0,withEnergyDebit:0,manaSpent:0,energySpent:0,insufficient:0,onCooldown:0} );
       row.inputs++;if(mana>s.mana){row.withManaDebit++;row.manaSpent+=mana-s.mana;}
       if(energy>s.energy){row.withEnergyDebit++;row.energySpent+=energy-s.energy;}
       if(/insuficiente/i.test(result))row.insufficient++;if(/recarga/i.test(result))row.onCooldown++;
     }return result;};})()`);
 await click('#start');await until('!!window.observadoR16');
 if(archive)await evaluate(`(()=>{const original=Aventura.tick, seen=new WeakSet();window.litanies=[];let signal='';
   Aventura.tick=function(s,dt){const value=original(s,dt),a=s.adv,f=a.visited[a.run+'-'+a.floor],e=s.scene==='cave'&&f?.enemies.find(x=>x.type==='boss_archivist_of_silence');if(!e)return value;
     const state=[e.hp,e.phase,e.pending?.id||'',e.pending?.at||0,e.postureStun||0].join('/');
     if(state!==signal){litanies.push({kind:'state',clock:a.clock,hp:e.hp,phase:e.phase,hidden:Aventura.view(s).hiddenHUD,windup:e.pending?.id,release:e.pending?.at,pose:e.pending?.duration,stun:e.postureStun,recovery:e.recoverUntil,playerHP:s.hp});signal=state;}
     for(const v of Aventura.effects(s)){if(seen.has(v))continue;seen.add(v);if(v.actor===e.id||v.target===e.id)litanies.push({kind:v.kind,clock:a.clock,art:v.art,from:v.actor,to:v.target,amount:v.amount,down:v.down});}return value;};})()`);
 const close=async()=>{if(await evaluate("!document.querySelector('#shade').hidden"))await click('#close');};
 const options=()=>evaluate("[...document.querySelectorAll('#panelBody button:not(:disabled)')].filter(b=>!b.classList.contains('blocked')).map(b=>b.firstChild?.textContent.trim())");
 async function map(text){await close();await press('m','KeyM');if((await options()).includes(text))await label(text);}
 async function equip(pattern){await close();await press('i','KeyI');if((await options()).includes('Equipamento e reparo'))await label('Equipamento e reparo');const name=(await options()).find(x=>pattern.test(x));if(name)await label(name);await close();return name;}
 async function prepared(id){await close();await press('k','KeyK');const ok=await evaluate(`(()=>{const el=document.querySelector('#prepared-spell');if(!el||![...el.options].some(o=>o.value===${JSON.stringify(id)}))return false;el.value=${JSON.stringify(id)};el.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);await close();return ok;}
 async function potion(){
   await close();await press('i','KeyI');
   if((await options()).includes('Mochila'))await label('Mochila');
   for(let i=0;i<20&&await evaluate("!!document.querySelector('#bag-prev:enabled')");i++)await click('#bag-prev');
   for(let i=0;i<20;i++){
     const ok=await evaluate("[...document.querySelectorAll('button[data-slot]')].some(b=>{if(!/^Poção (pequena )?de vida$/i.test(b.firstChild?.textContent.trim()))return false;b.click();return true;})");
     if(ok){await label('Consumir');await close();return true;}
     if(!await evaluate("!!document.querySelector('#bag-next:enabled')"))break;await click('#bag-next');
   }
   await close();return false;
 }
 const read=()=>evaluate(`(()=>{const s=window.observadoR16,a=s.adv,f=a.visited[a.run+'-'+a.floor];const active=s.scene==='cave'?f?.enemies.filter(e=>e.hp>0&&!e.sealed)||[]:[],seen=active.filter(e=>Aventura.sight(s,s,e)),dist=e=>Math.hypot((e.x-s.x)*3072,(e.y-s.y)*2048);seen.sort((l,r)=>dist(l)-dist(r));const p=seen.filter(e=>e.pending).map(e=>({id:e.type,remaining:e.pending.at-a.clock,d:dist(e)})).sort((l,r)=>l.remaining-r.remaining);const shade=document.querySelector('#shade');return{scene:s.scene,floor:a.floor,run:a.run,clock:+a.clock.toFixed(2),hp:s.hp,mana:+s.mana.toFixed(1),energy:+s.energy.toFixed(1),weapon:a.right,integrity:a.durability[a.right],spell:a.spell,clockSpell:a.cooldowns[a.spell]||0,guard:a.guard,barrier:a.barrier||0,potions:s.bag.item_consumable_potion_hp_small||0,kills:Object.values(a.kills).reduce((a,b)=>a+b,0),dead:a.dead,level:s.level,x:+s.x.toFixed(4),y:+s.y.toFixed(4),panel:shade.hidden?'':shade.dataset.panel,foes:active.length,near:seen[0]?Math.round(dist(seen[0])):null,threat:p[0]||null,visibleBoss:seen.find(e=>e.boss)?.type||null,bosses:f?.enemies.filter(e=>e.boss).map(e=>({id:e.type,hp:e.hp,max:e.maxHp,phase:e.phase,sealed:!!e.sealed}))||[],message:s.history[0]?.msg};})()`);
 const initial=await read();assert.equal(initial.floor,repair?101:followup?100:98);log('checkpoint de origem',{hash:digest(raw),runtimeSha256:digest(fs.readFileSync('prototipo/aventura.js')),interfaceSha256:digest(fs.readFileSync('prototipo/app.js')),initial});
 let lastNav=-1e6,lastAction=-1e6,lastReport=-1e6,lastPhoto='',lastBoss='',requestRest=true,rested=false,lastPotion=-1e6;
 const counts={attacks:0,casts:0,guards:0,sleeps:0,potions:0};let endReason='limite de observação',s=initial;
 let shieldCast=false,previousFloor=null,shopped=false,lastBreath=-1e6,lastSkill=-1e6,financed=false,lastKite=-1e6,atGate=0;
 if(followup){financed=true;previousFloor=initial.floor;}
 let depictedLitany=false,duelWon=false,integrated=false,choiceOptions=[];
 if(archive&&variant!=='arquivista-provisoes'){requestRest=false;rested=true;shopped=true;const gear=await equip(/^Principal · Espada de mithril/i);log('arma do duelo',{gear});}
 for(;performance.now()-started<(expedition?20:25)*60e3;){
   s=await read();const now=performance.now();
   if(expedition)Object.assign(s,await evaluate("(()=>{const s=window.observadoR16,a=s.adv;return {gold:s.gold,shop:s.village.shop,arrows:s.bag.item_ammo_arrow_wood||0,weaponReady:(a.cooldowns.weapon||0)<=a.clock}})()"));
   if(s.scene==='farm'||s.floor!==previousFloor)shieldCast=false;
   if(duelist&&s.floor!==previousFloor&&s.floor>=99){await close();await click('#settings');await label('Salvar agora');const cp=await evaluate('localStorage.getItem('+JSON.stringify(key)+')');assert.equal(JSON.parse(cp).adv.floor,s.floor);fs.writeFileSync(dir+'/chegada-'+s.floor+'.json',cp);await label('Retomar jogo');}
   previousFloor=s.floor;
   if(s.dead){endReason='KO';break;}
   if(archive&&variant==='arquivista-legibilidade'&&!fs.existsSync(dir+'/impacto-na-litania.webp')){
     const joint=await evaluate("(()=>{const s=observadoR16,a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(e=>e.type==='boss_archivist_of_silence');return e?.pending?.id==='litany'&&e.phase<3&&Aventura.effects(s).some(v=>v.kind==='impact'&&v.target===e.id&&Date.now()-v.at>60&&Date.now()-v.at<350);})()");
     if(joint)await capture(dir.replace('prototipo/evidencia/','')+'/impacto-na-litania');
   }
   if(followup&&!archive&&s.floor===101&&s.bosses.some(b=>b.id==='boss_vel_karaum'&&b.hp===0)){endReason='primeiro duelo do 101 vencido';break;}
   if(s.floor===101&&s.bosses.some(b=>b.id==='boss_archivist_of_silence'&&b.hp===0)){
     if(!archive){endReason='três guardiões vencidos';break;}
     if(!duelWon){duelWon=true;requestRest=true;rested=false;lastNav=-1e6;log('vitória do Arquivista',s);await close();await click('#settings');await label('Salvar agora');fs.writeFileSync(dir+'/apos-arquivista.json',await evaluate('localStorage.getItem('+JSON.stringify(key)+')'));await label('Retomar jogo');}
   }
   if(archive&&duelWon&&s.scene==='farm'){await map('Cindar’s Hope');lastNav=-1e6;await sleep(150);continue;}
   if(archive&&duelWon&&s.scene==='town'){const opts=await options();if(s.panel==='shrine'){if(!integrated&&opts.includes('Integrar Fragmento da Esperança')){await label('Integrar Fragmento da Esperança');integrated=true;continue;}choiceOptions=opts.filter(x=>x.endsWith(' a Fonte'));if(choiceOptions.length===3){endReason='Esperança integrada; três escolhas acessíveis';break;}}if(now-lastNav>7500){await map('Fonte de Anya');lastNav=now;}await sleep(140);continue;}
   if(archive&&!duelWon&&s.scene==='cave'){const windup=await evaluate("(()=>{const s=observadoR16,a=s.adv,e=a.visited[a.run+'-'+a.floor]?.enemies.find(e=>e.type==='boss_archivist_of_silence');return e?.pending?.id==='litany'&&Aventura.sight(s,s,e)})()");if(windup&&!depictedLitany){depictedLitany=true;await capture(dir.replace('prototipo/evidencia/','')+'/preparo-da-litania');}if(windup&&interrupt&&s.energy>=12){await press('q','KeyQ');log('tentativa de interrupção',{clock:s.clock,energy:s.energy});}if(windup&&!interrupt){
       if(counterR18&&s.threat?.id==='boss_archivist_of_silence'&&s.threat.remaining<.3&&s.energy>=3&&s.guard<s.clock){
         await press('Shift','ShiftLeft');counts.guards++;log('guarda no fim da Litania',{clock:s.clock,restante:s.threat.remaining});
       }
       await sleep(85);continue;
     }
     if(counterR18&&s.visibleBoss==='boss_archivist_of_silence'&&s.weaponReady&&s.energy>=20&&now-lastAction>400){
       const opening=await evaluate("(()=>{const s=observadoR16,a=s.adv,e=a.visited[a.run+'-'+a.floor]?.enemies.find(e=>e.type==='boss_archivist_of_silence');return e?.hp>0&&e.recoverUntil>a.clock&&a.target===e.id;})()");
       if(opening){await press('q','KeyQ');counts.attacks++;lastAction=now;log('contragolpe na Litania',{clock:s.clock,weapon:s.weapon});}
     }}
   const bosssig=s.floor+'|'+s.bosses.map(b=>b.id+','+b.hp+','+b.phase+','+b.sealed).join('/');
   if(bosssig!==lastBoss){log('estado do confronto',s);lastBoss=bosssig;}
   if(now-lastReport>6500){log('percurso',s);lastReport=now;}
   const photo=s.visibleBoss===null?'':s.visibleBoss;
   if(photo&&photo!==lastPhoto){await capture(dir.replace('prototipo/evidencia/','')+'/travessia-'+photo);lastPhoto=photo;}
   if(!archive&&cautious&&s.scene==='cave'&&rested&&(expedition?s.hp<60&&!s.potions:s.hp<62||s.barrier<8&&s.energy<35&&s.mana<45)){
     requestRest=true;rested=false;log('recuo voluntário',s);
   }
   if(requestRest&&s.scene==='cave'){
     if(physical){
       if(s.panel==='ascent'){await label('Retornar à superfície');requestRest=false;lastNav=-1e6;await close();continue;}
       if(now-lastNav>7000){await map('Fazenda');lastNav=now;}
       if(!shieldCast&&s.spell!=='spell_arcane_barrier'){await prepared('spell_arcane_barrier');}
       else if(!shieldCast&&!s.barrier&&s.mana>=20&&s.clock>=s.clockSpell){await press('f','KeyF');counts.casts++;shieldCast=true;}
       if(s.threat&&s.threat.remaining<.23&&s.guard<s.clock&&s.energy>=3){await press('Shift','ShiftLeft');counts.guards++;}
       if(s.hp<52&&s.potions&&now-lastPotion>1800){lastPotion=now;if(await potion())counts.potions++;}
       await sleep(130);continue;
     }
     await map('Fazenda');requestRest=false;lastNav=-1e6;continue;
   }
   if(s.scene==='farm'){
     if(!rested){
       if(s.panel==='bed'){await label('Dormir até amanhã');counts.sleeps++;log('descanso',await read());await close();rested=true;}
       else if(now-lastNav>8000){await map('Descanso');lastNav=now;}
     }else{await map(expedition&&!shopped?'Cindar’s Hope':'Caverna');lastNav=-1e6;}
     await sleep(200);continue;
   }
   if(expedition&&s.scene==='town'){
     const opts=await options();
     if(shopped){await map('Fazenda');lastNav=-1e6;}
     else if(repair&&s.potions>=70&&s.integrity===0&&s.shop==='shop_weapons_armor'&&opts.some(x=>x.startsWith('Comprar ·'))){
       await press('Escape','Escape');await close();await press('i','KeyI');if((await options()).includes('Equipamento e reparo'))await label('Equipamento e reparo');
       const option=(await options()).find(x=>/^Reparar Arco básico/i.test(x));if(option){await label(option);log('reparo pago do arco',{goldBefore:s.gold,...await read()});}
       await close();await map('Mercado');lastNav=now;
     }
     else if(followup&&s.potions<70&&s.shop!=='shop_general_store'&&opts.includes('Banca de mantimentos'))await label('Banca de mantimentos');
     else if(followup&&s.potions<70&&s.shop!=='shop_general_store'&&opts.includes('Escolher comerciante'))await label('Escolher comerciante');
     else if(supplied&&!financed&&opts.includes('Aguardar 1 hora')&&!opts.some(n=>n.startsWith('Comprar ·')||n.startsWith('Vender ·')))await label('Aguardar 1 hora');
     else if(supplied&&!financed&&opts.some(n=>n.startsWith('Vender ·'))){
       const quote=await evaluate("(()=>{const candidates=[...document.querySelectorAll('.sale-row input')].filter(i=>Number(i.max)>=40).sort((a,b)=>Number(b.max)-Number(a.max));const i=candidates[0];if(!i)return null;i.value=String(Math.min(200,Number(i.max)));i.dispatchEvent(new Event('input',{bubbles:true}));return {name:i.getAttribute('aria-label').slice('Quantidade · '.length),quote:i.closest('.sale-row').querySelector('small').textContent};})()");
       if(quote){await label(quote.name);log('venda de materiais para provisões',quote);}
       financed=true;if((await options()).includes('Ver mercadorias'))await label('Ver mercadorias');
     }
     else if(supplied&&!financed&&opts.includes('Vender da mochila'))await label('Vender da mochila');
     else if(supplied&&!financed&&opts.includes('Ver mercadorias')){log('estoque sem oferta elegível',{opts});financed=true;await label('Ver mercadorias');}
     else if(duelist&&s.potions>=(followup?70:36)&&(s.arrows<(followup?220:145)||repair&&s.integrity===0)&&s.gold>=80){
       if(opts.includes('Comprar · Flecha de madeira ×10'))await label('Comprar · Flecha de madeira ×10');
       else if(opts.includes('Banca de armas e armaduras'))await label('Banca de armas e armaduras');
       else if(s.shop==='shop_weapons_armor'&&opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');
       else if(opts.includes('Escolher comerciante'))await label('Escolher comerciante');
     }
     else if(s.potions>=(followup?70:duelist?36:supplied?40:6)||s.gold<(supplied?40:100)){shopped=true;const gear=await equip(/^Principal · Arco básico/i);log('preparação para incursão',{gear,...s});}
     else if(opts.some(x=>/^Comprar · Poção (pequena )?de vida$/i.test(x))){await label(opts.find(x=>/^Comprar · Poção (pequena )?de vida$/i.test(x)));log('compra de poção',{prior:s.potions,gold:s.gold});}
     else if(opts.includes('Banca de mantimentos'))await label('Banca de mantimentos');
     else if(s.shop==='shop_general_store'&&opts.includes('Ver mercadorias'))await label('Ver mercadorias');
     else if(opts.includes('Aguardar 1 hora'))await label('Aguardar 1 hora');
     else if(opts.includes('Escolher comerciante'))await label('Escolher comerciante');
     else if(now-lastNav>7500){log('rota ao mercado',{panel:s.panel,opts:opts.slice(0,8)});await map('Mercado');lastNav=now;}
     await sleep(150);continue;
   }
   if(s.panel==='descent'){
     const next=(await options()).find(n=>n.startsWith('Descer ao andar'));
     if(next){await label(next);log('escada',await read());lastNav=-1e6;}
     else if(duelist)atGate=s.floor;
     await close();continue;
   }
   if(s.panel)await close();
   if(s.hp<=(supplied?67:expedition?86:45)&&s.potions&&now-lastPotion>(supplied?800:1600)){lastPotion=now;if(await potion()){counts.potions++;log('poção',await read());}continue;}
   if(expedition){
     if(s.weapon==='weapon_bow_basic'&&(!s.arrows||s.integrity===0)){const gear=await equip(/^Principal · Espada de mithril/i);log('troca de arma',{gear});}
     if(s.near!==null&&s.near<350&&s.mana>32&&now-lastSkill>3500){await press('1','Digit1');lastSkill=now;}
     if((duelist||s.near===null||s.near>150)&&(s.mana<95||s.energy<68)&&now-lastBreath>(duelist?5100:5600)){await map('Preparar combate');if((await options()).includes('Recuperar o fôlego'))await label('Recuperar o fôlego');await close();lastBreath=now;lastNav=-1e6;}
     if(s.weapon==='weapon_bow_basic'&&s.near!==null&&s.near<510&&s.weaponReady&&s.energy>=23&&now-lastAction>320){await press('x','KeyX');counts.attacks++;lastAction=now;}
     if(supplied&&(!duelist||s.floor<100)&&s.near!==null&&s.near<76&&s.energy<32&&now-lastKite>1700){
       const key=await evaluate("(()=>{const s=window.observadoR16,a=s.adv,f=a.visited[a.run+'-'+a.floor],foes=f.enemies.filter(e=>e.hp>0&&!e.sealed&&Aventura.sight(s,s,e)),radius=(x,y,e)=>Math.hypot((x-e.x)*3072,(y-e.y)*2048),dirs=[['w',0,-1],['s',0,1],['d',1,0],['a',-1,0]].map(([k,x,y])=>[k,s.x+65*x/3072,s.y+65*y/2048]).filter(([,x,y])=>PisoCaverna.clear(x,y,f.nodes)&&Aventura.sight(s,s,{x,y}));dirs.sort((l,r)=>Math.min(...foes.map(e=>radius(r[1],r[2],e)))-Math.min(...foes.map(e=>radius(l[1],l[2],e))));return dirs[0]?.[0]||null;})()");
       if(key){await walk(key,360);lastNav=-1e6;}lastKite=now;
     }
   }
   let spell=s.hp<=48&&s.mana>=14?'spell_minor_heal':!shieldCast&&!s.barrier&&s.mana>=34?'spell_arcane_barrier':cautious?'spell_ice_nova':'spell_fireball';
   if(spell!==s.spell){if(await prepared(spell))log('troca de magia',{spell});continue;}
   if(s.clock>=s.clockSpell&&(s.spell==='spell_minor_heal'&&s.hp<=70&&s.mana>=14||s.spell==='spell_arcane_barrier'&&!s.barrier&&s.mana>=20||s.spell==='spell_fireball'&&s.near!==null&&s.near<=490&&s.mana>=25||s.spell==='spell_ice_nova'&&s.near!==null&&s.near<=146&&s.mana>=25)){
     await press('f','KeyF');counts.casts++;lastAction=now;if(s.spell==='spell_arcane_barrier')shieldCast=true;
   }
   if(s.threat&&s.threat.remaining>=0&&s.threat.remaining<.28&&s.threat.d<180&&s.guard<s.clock&&s.energy>=(duelist?16:5)){await press('Shift','ShiftLeft');counts.guards++;}
   if(s.near!==null&&s.near<124&&s.energy>=(duelist?10:expedition?22:7)&&now-lastAction>165){await press('x','KeyX');counts.attacks++;lastAction=now;}
   if(now-lastNav>6000){
     const chasing=s.floor>=100&&s.bosses.some(b=>!b.sealed&&b.hp>0);
     const targeted=duelist&&chasing&&s.visibleBoss&&await evaluate("(()=>{const s=window.observadoR16,a=s.adv,f=a.visited[a.run+'-'+a.floor],canvas=document.querySelector('#world'),rect=canvas.getBoundingClientRect(),m=canvas.getContext('2d').getTransform();for(const e of f.enemies.filter(e=>e.boss&&!e.sealed&&e.hp>0&&Aventura.sight(s,s,e))){const x=(e.x*1536*m.a+m.e)/canvas.width,y=(e.y*1024*m.d+m.f)/canvas.height;if(x<=0||y<=0||x>=1||y>=1)continue;canvas.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,button:0,clientX:rect.left+x*rect.width,clientY:rect.top+y*rect.height}));return e.type;}return null;})()");
     if(targeted)log('alvo na tela',{targeted,floor:s.floor});
     else await map(chasing&&(archive||!duelist||atGate===s.floor||s.floor===101&&!repair)?'Combate':'Descer um andar');
     lastNav=now;
   }
   await sleep(130);
 }
 const final=await read();log(endReason,final);
 await click('#brand');const saved=await evaluate('localStorage.getItem('+JSON.stringify(key)+')');
 fs.writeFileSync(dir+'/travessia-101-checkpoint.json',saved);
 if(archive)fs.writeFileSync(dir+'/litania.json',JSON.stringify({choiceOptions,trace:await evaluate('window.litanies')},null,2));
 const result={source:src,sourceSha:digest(raw),sourcePreserved:digest(fs.readFileSync(src))===digest(raw),seconds:+((performance.now()-started)/1000).toFixed(2),endReason,initial,final,counts,resourceDebits:await evaluate('window.registroR16'),pageErrors:errors};
 fs.writeFileSync(dir+'/travessia-101-resultado.json',JSON.stringify(result,null,2)+'\n');
 assert.ok(result.sourcePreserved);assert.deepEqual(errors,[]);console.log(endReason,final.floor,counts);
};
