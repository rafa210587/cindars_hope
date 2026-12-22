const {flow,route,ui,panel,opts,choose,close,log,press,key,label,snapshot,stored,click,evaluate,capture}=g;
const s=await stored(),a=s.adv,p=await panel(),now=Date.now();
if(now-g.start>=1585000||flow.finalizou){
 if(!flow.finalizou){await close();await click('#settings');await choose(/^Salvar agora$/);await close();log({encerramento:await snapshot()});await capture('playtest-integral/partida-final');flow.finalizou=true;}
 await g.sleep(350);return;
}
if(a.dead||(p==='corpse'&&(await opts()).includes('Despertar na Fonte'))){log({ko:a.floor,options:await opts()});await choose(/Despertar na Fonte/);await close();flow.next=0;return;}
// Percurso na superfície após a primeira derrota, com o saque recuperado.
if(a.run>=2&&!flow.valeFeito){
 const way=async(dest,id)=>{await route(dest);await ui(id);};
 const step=flow.vale||0;
 flow.vale=step+1;
 log({percursoVale:step,day:s.day});
 if(step===0){if(s.scene!=='farm')await route('Fazenda');}
 if(step===1){await way('Bosque','forest');await choose(/Derrubar árvore/);await choose(/Quebrar rocha/);await choose(/Forragear/);await choose(/Colher uvas/);}
 if(step===2){await way('Pesca','water');await choose(/Encher o regador/);await choose(/Lançar a linha/);await g.sleep(2300);await choose(/Recolher a linha/);log(await snapshot());}
 if(step===3){await way('Caixa de remessas','shipping');for(let i=0;i<10;i++){if(!await choose(/Despachar.*Chitin|Despachar.*Leather|Despachar.*Couro|Despachar.*Quitina/i))break;}log(await opts());}
 if(step===4){await way('Canteiros','plots');await choose(/Adubar/);await choose(/Regar/);}
 if(step===5){await way('Descanso','bed');await choose(/Dormir/);log(await snapshot());}
 if(step===6){await way('Canteiros','plots');await choose(/Regar/);}
 if(step===7){await way('Descanso','bed');await choose(/Dormir/);}
 if(step===8){await way('Canteiros','plots');await choose(/Regar/);}
 if(step===9){await way('Descanso','bed');await choose(/Dormir/);}
 if(step===10){await way('Canteiros','plots');await choose(/Colher/);await capture('playtest-integral/colheita');}
 if(step===11){await way('Construções','buildings');log(await opts());await choose(/Galinheiro/);}
 if(step===12){await route('Cindar’s Hope');await key('j');log((await opts()).slice(0,20));await choose(/Entregar · Suprimentos/);await close();}
 if(step===13){await way('Mercado','market');await choose(/Aguardar 1 hora/);if((await opts()).includes('Vender da mochila'))await choose(/Vender da mochila/);for(let i=0;i<12;i++){if(!await choose(/Vender.*(?:gland|spore|leather|couro|ore|carapa|quitina|chitin|garr|trigo)/i))break;}log(await snapshot());}
 if(step===14){await route('Fazenda');await way('Oficina','workshop');log((await opts()).slice(0,16));await choose(/Produzir ·|Fabricar ·|Criar ·/);await close();}
 if(step>=15){flow.valeFeito=true;flow.next=0;await close();if(s.scene==='farm')await route('Caverna');log(await snapshot());}
 return;
}
if((!a.right&&a.corpse&&s.gold+(a.corpse.gold||0)<50||flow.resgate)&&!a.dead){
 const stage=flow.resgate||1;flow.resgate=stage+1;log({resgate:stage,ouro:s.gold,piso:a.floor});
 if(stage===1){if(s.scene!=='farm')await route('Fazenda');await route('Bosque');await ui('forest');for(let i=0;i<6;i++)await choose(/Colher uvas/);}
 if(stage===2){await route('Caixa de remessas');await ui('shipping');for(let i=0;i<12;i++){if(!await choose(/Despachar.*(grape|uva)/i))break;}}
 if(stage===3){await route('Descanso');await ui('bed');await choose(/Dormir/);await close();await route('Cindar’s Hope');}
 if(stage===4){await route('Fonte de Anya');await ui('shrine');await choose(/Pedir recuperação/);await close();log(await snapshot());}
 if(stage===5){await route('Mercado');await ui('market');await choose(/Aguardar 1 hora/);await choose(/Ver mercadorias/);for(let i=0;i<5;i++){if(!await choose(/Comprar · Poção de vida/))break;}await close();}
 if(stage===6){
 await route('Mercado');await ui('market');await choose(/Escolher comerciante/);await choose(/Banca de armas e armaduras/);
 for(let i=0;i<8;i++){const found=(await opts()).find(v=>/Blackstone Axe|Machado.*(Blackstone|Pedra Negra)|Blackstone.*Machado/i.test(v));if(found){const before=(await stored()).gold;await label(found);log({compraArma:found,antes:before,depois:(await stored()).gold});break;}if(!await choose(/Outras armas/))break;}
 const own=(await stored()).adv.durability;
 if(!Object.keys(own).some(v=>v.includes('blackstone'))){log(await opts());await choose(/^Iron Sword|^Espada de ferro|^Copper Axe/i);}
 await close();await key('i');await choose(/^Equipamento e reparo$/);
 const cmd=await evaluate("[...document.querySelectorAll('.equipment-compare select option')].find(o=>/^av:right:.*(blackstone|iron)/.test(o.value)&&!o.disabled)?.value");
 if(cmd){await evaluate("(()=>{const e=document.querySelector('.equipment-compare select');e.value="+JSON.stringify(cmd)+";e.onchange()})()");const lbl=await evaluate("document.querySelector('.equipment-compare select').selectedOptions[0].text");await label(lbl);log({equipou:(await stored()).adv.right});}
 await close();
 }
 if(stage>=7){flow.resgate=0;await route('Fazenda');await route('Caverna');flow.next=0;flow.markAt=0;}
 return;
}
if(!flow.preparoConcluido&&s.gold>=200&&a.floor<=10){
 flow.preparoConcluido=true;await close();if(s.scene==='cave')await route('Fazenda');
 if((await stored()).scene==='farm'){await route('Descanso');await ui('bed');await choose(/Dormir/);await close();await route('Cindar’s Hope');}
 await route('Mercado');await ui('market');await choose(/Escolher comerciante/);await choose(/^Banca de mantimentos$/);await choose(/Aguardar 1 hora/);for(let i=0;i<5;i++)if(!await choose(/Comprar · Poção de vida/))break;
 await close();await key('i');await choose(/^Equipamento e reparo$/);
 const cmd=await evaluate("[...document.querySelectorAll('.equipment-compare select option')].find(o=>o.value==='av:right:weapon_axe_blackstone'&&!o.disabled)?.value");if(cmd){await evaluate("(()=>{const e=document.querySelector('.equipment-compare select');e.value="+JSON.stringify(cmd)+";e.onchange()})()");await label(await evaluate("document.querySelector('.equipment-compare select').selectedOptions[0].text"));}
 await close();log({preparoFinal:await snapshot()});await route('Fazenda');await route('Caverna');flow.markAt=0;flow.next=0;return;
}
if(s.scene!=='cave'){
 if(s.scene==='town'&&a.corpse&&s.gold+(a.corpse.gold||0)>=50&&flow.lastRecovery!==a.run){
   flow.lastRecovery=a.run;await route('Fonte de Anya');await ui('shrine');await choose(/Pedir recuperação/);await close();log(await snapshot());
 }
 if(s.scene==='town')await route('Fazenda');
 await route('Caverna');flow.next=0;return;
}
if(a.floor<Math.max(...a.checkpoints)&&!p&&(!flow.markAt||now-flow.markAt>45000)){
 flow.markAt=now;await route('Subir um andar');await ui('ascent');await choose(new RegExp('^Marco · andar '+Math.max(...a.checkpoints)+'$'));await close();flow.next=0;return;
}
if(!flow.observer){
 await evaluate("(()=>{const original=Aventura.tick;Aventura.tick=function(s,dt){const r=original(s,dt);window.fichaDoObservador=s;return r;}})()");
 flow.observer=true;
}
const bossRead=await evaluate(`(()=>{const s=window.fichaDoObservador;if(!s||s.scene!=='cave')return null;const a=s.adv,f=a.visited[a.run+'-'+a.floor],e=f?.enemies.find(e=>e.boss&&e.hp>0&&!e.sealed);if(!e)return null;
 const dx=(e.x-s.x)*3072,dy=(e.y-s.y)*2048,d=Math.hypot(dx,dy),sight=Aventura.sight(s,s,e);
 if(window.navObs?.nodes!==f.nodes)window.navObs={nodes:f.nodes};
 const pt=d<135&&sight?e:Mundo.path(window.navObs,s,e).find(p=>Math.hypot((p.x-s.x)*3072,(p.y-s.y)*2048)>12)||e;
 return {dx:(pt.x-s.x)*3072,dy:(pt.y-s.y)*2048,d,hp:e.hp,player:s.hp,mana:s.mana,energy:s.energy,visible:sight,en:e.type,floor:a.floor};})()`);
if(bossRead&&bossRead.floor===a.floor){
 const b=bossRead;await close();
 if(now>(flow.logBoss||0)){log({guardiao:b});flow.logBoss=now+3500;}
 if(b.d>90||!b.visible){
 const keys=[];if(Math.abs(b.dx)>8)keys.push(b.dx>0?'d':'a');if(Math.abs(b.dy)>8)keys.push(b.dy>0?'s':'w');
 for(const k of keys)await g.c('Input.dispatchKeyEvent',{type:'keyDown',key:k,code:'Key'+k.toUpperCase()});
 await g.sleep(Math.min(280,Math.max(75,Math.hypot(b.dx,b.dy)*5)));
 for(const k of keys)await g.c('Input.dispatchKeyEvent',{type:'keyUp',key:k,code:'Key'+k.toUpperCase()});
 }
 if(b.player<58&&s.bag.item_consumable_potion_hp_small&&now>(flow.chefePocao||0)){
  flow.chefePocao=now+2200;await key('i');await choose(/^Mochila$/);
  const slot=s.pack.findIndex(v=>v?.id==='item_consumable_potion_hp_small'),sel='.pack button[data-slot="'+slot+'"]';
  for(let i=0;i<7&&!(await evaluate('!!document.querySelector('+JSON.stringify(sel)+')'));i++){if(!await choose(/^Próxima$/))break;}
  if(await evaluate('!!document.querySelector('+JSON.stringify(sel)+')')){await click(sel);await choose(/^Consumir$/);}await close();
 }
 if(b.player<80&&b.mana>=18)await key('f');
 if(b.energy<14&&now>(flow.breathed||0)){await click('#touchActions [data-panel=battle]');await choose(/Recuperar o fôlego/);await close();flow.breathed=now+5000;}
 if(b.d<150){if(b.energy>=15)await key('q');else await key('x');if(b.player<50&&b.energy>=5)await g.press('Shift','ShiftLeft');}
 return;
}
if(p==='descent'){
 if(await choose(/Descer ao andar/)){log(await snapshot());flow.next=0;return;}
 log({impasse:await opts(),floor:a.floor});await close();await route('Combate');flow.next=now+30000;return;
}
if(p==='battle'){await choose(/Recuperar o fôlego/);await close();}
else if(p==='corpse'){await choose(/Recolher/);await close();flow.next=0;}else if(p){log({panel:p,op:await opts()});await close();}
if(a.points>0&&now>(flow.trainAt||0)){await key('u');await click('#tree-melee');await click(a.ranks.melee_iron_grip>=2?'[id="skill-melee.avanco_aco"]':'#skill-melee_iron_grip');await choose(/Treinar|Aprender|Investir/);log({treino:await opts()});await close();flow.trainAt=now+7000;flow.next=0;}
if((a.floor===5||a.floor===10||a.floor===11)&&!flow['foto'+a.floor]){
  flow['foto'+a.floor]=true;await capture('playtest-integral/andar-'+a.floor);
 }
 if(a.floor!==flow.lastFloor){flow.next=0;flow.lastFloor=a.floor;log({entrou:a.floor,xp:s.xp,level:s.level});}
if(a.right&&a.durability[a.right]<12&&s.gold>=8&&now>(flow.reparo||0)){
 flow.reparo=now+12000;await key('i');await choose(/^Equipamento e reparo$/);
 const rep=await evaluate("[...document.querySelectorAll('.equipment-compare select option')].find(o=>o.value.startsWith('av:repair:')&&!o.disabled)?.value");
 if(rep){await evaluate("(()=>{const x=document.querySelector('.equipment-compare select');x.value="+JSON.stringify(rep)+";x.onchange()})()");await choose(/^Reparar /);log({reparou:rep,antes:a.durability[a.right],depois:(await stored()).adv.durability[a.right],ouroAntes:s.gold,ouroDepois:(await stored()).gold});}
 await close();flow.next=0;
}
if(s.bag.item_acc_amulet_kanthor&&!a.worn?.amulet&&!flow.amuleto){
 flow.amuleto=true;await key('i');await choose(/^Mochila$/);const index=s.pack.findIndex(v=>v?.id==='item_acc_amulet_kanthor'),sel='.pack button[data-slot="'+index+'"]';
 for(let i=0;i<7&&!(await evaluate('!!document.querySelector('+JSON.stringify(sel)+')'));i++){if(!await choose(/^Próxima$/))break;}
 if(await evaluate('!!document.querySelector('+JSON.stringify(sel)+')')){await click(sel);const pr=await evaluate("document.querySelector('.equipment-compare select')?.selectedOptions[0]?.text");if(pr)await label(pr);log({amuleto:(await stored()).adv.worn,antes:a.worn});}
 await close();flow.next=0;
}
if(a.ranks['melee.avanco_aco']&&!a.slots.includes('skill_melee_avanco_aco')){
 await key('k');await evaluate("(()=>{const el=document.querySelector('#prepared-slot-0');el.value='skill_melee_avanco_aco';el.dispatchEvent(new Event('change'));})()");await close();flow.next=0;
}
if(!flow.next||now>flow.next){await route('Descer um andar');flow.next=now+45000;}
const f=a.visited[a.run+'-'+a.floor],dist=e=>Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048);
const es=f?.enemies.filter(e=>!e.dead).map(dist)||[],near=Math.min(...es);
if(a.spell!=='spell_minor_heal'&&near<480&&s.mana>=8)await key('f');if(near<210&&a.slots[0]&&now>(flow.skillAt||0)){await press('1','Digit1');flow.skillAt=now+4500;}
if(near<100&&s.energy>=12)await key('q');else if(near<140&&s.energy>=8)await key('x');
if(near<75&&s.energy>=4&&s.hp<55&&now>(flow.guard||0)){await press('Shift','ShiftLeft');flow.guard=now+2300;}

if(!flow.healer&&a.spell!=='spell_minor_heal'){
 await key('k');await evaluate("(()=>{const el=document.querySelector('#prepared-spell');if(el){el.value='spell_minor_heal';el.dispatchEvent(new Event('change'));}})()");
 await close();flow.healer=true;flow.next=0;log('Preparada cura menor');return;
}
if(a.spell==='spell_minor_heal'&&s.hp<85&&s.mana>=18)await key('f');
if(s.hp<65&&s.bag.item_consumable_potion_hp_small&&now>(flow.medAt||0)){
 flow.medAt=now+10000;
 await key('i');await choose(/^Mochila$/);const index=s.pack.findIndex(v=>v?.id==='item_consumable_potion_hp_small'),sel='.pack button[data-slot="'+index+'"]';
 for(let i=0;i<7&&!(await evaluate('!!document.querySelector('+JSON.stringify(sel)+')'));i++){if(!await choose(/^Próxima$/))break;}
 if(await evaluate('!!document.querySelector('+JSON.stringify(sel)+')')){await click(sel);log(await opts());await choose(/^Consumir$/);}await close();flow.next=0;
}
if(a.corpse&&a.floor===a.corpse.floor&&flow.body!==a.run){flow.body=a.run;await route('Recuperação');flow.next=now+25000;}
