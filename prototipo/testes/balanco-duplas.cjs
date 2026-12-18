'use strict';
// Arena pareada. O controle usa os mesmos golpes, com o segundo atalho ausente no preparo.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const av=require('../aventura'),g=require('../grimorio'),setup=require('./grimorio-arena.cjs')(av,g);
const seedGame=require('../estado').novo();
seedGame.scene='cave';seedGame.adv.floor=50;seedGame.adv.world=713;av.arrive(seedGame);
const boss=seedGame.adv.visited['1-50'].enemies.find(e=>e.boss);
function fight({from,to},rank,seed,linked,guardian){
 const {s,p,e}=setup(from,rank,0,50),f=p.visited['1-1'];
 p.world=seed;p.grace=0;p.floor=f.depth=50;p.visited['1-50']=f;
 if(p.rites)p.rites.floor=50;
 Object.assign(e,{type:guardian?boss.type:e.type,hp:boss.hp,maxHp:boss.maxHp,level:boss.level,boss:guardian,phase:1,next:120,postureStun:120,x:s.x+(20+seed%6)/3072,y:s.y+(seed%5-2)/2048});
 const pos={x:e.x,y:e.y},start={x:s.x,y:s.y};
 p.attributes={strength:10,intelligence:10,dexterity:10};
 const ids=[from,to];if(from==='N2')ids.push('N1');
 ids.forEach((id,i)=>{const d=g.catalog[id];p.ranks[d.storage]=rank;av.act(s,'av:equipSkill:'+i+':'+d.action);assert.equal(p.slots[i],d.action)});
 av.act(s,'av:target:bat');
 s.bag.item_ammo_arrow_wood=80;
 s.hp=av.limits(s).hp;s.energy=av.limits(s).energy;s.mana=av.limits(s).mana;
 let mp=0,st=0,arrows=0,windows=0,steps=0,first=0;
 const gear=id=>id==='P1'?'weapon_hammer_iron':g.catalog[id]?.k===1?'weapon_bow_basic':g.catalog[id]?.k===2?'weapon_staff_apprentice':'weapon_sword_iron';
 const equip=id=>{p.right=gear(id);p.durability[p.right]??=90};
 for(;steps<600&&e.hp>0&&!p.dead;steps++){
   if(steps%10===0){
     Object.assign(e,pos);Object.assign(s,start);p.heading='right';
     const arrow0=s.bag.item_ammo_arrow_wood||0,mp0=s.mana,st0=s.energy;
     let used=false;
     for(const i of [0,1,2]){
       const id=ids[i];if(!id||i===2&&p.rites?.echoes.hero)continue;
       const d=g.catalog[id];if(p.cooldowns[d.action]>p.clock)continue;
       if(!linked){p.slots[0]=i===0?d.action:null;p.slots[1]=i===1?d.action:null;g.pruneDuos(p)}
       equip(id);
       const ready=g.ready(p,to);
       if(g.withAim(s,d,id==="M20"?{x:pos.x+22/3072,y:pos.y}:pos,()=>av.act(s,'av:slot:'+i))!==d.name)continue;
       if(i===1&&ready)windows++;
       used=true;break;
     }
     if(!used){equip();av.act(s,'av:light')}
     arrows+=arrow0-(s.bag.item_ammo_arrow_wood||0);mp+=mp0-s.mana;st+=st0-s.energy;
   }
   if(steps%30===1)f.shots=[{id:e.id,x:s.x,y:s.y,dx:-1,dy:0,left:80,speed:100,damage:4+seed%3,element:'physical',statuses:[]}];
   av.tick(s,.1);
   if(steps===99)first=boss.hp-Math.max(0,e.hp);
 }
 assert(Number.isFinite(e.hp)&&Number.isFinite(mp)&&Number.isFinite(st));
 assert(linked||windows===0);
 return {win:Number(e.hp<=0&&!p.dead),time:steps/10,dmg:boss.hp-Math.max(0,e.hp),first,mp,st,arrows,hp:p.dead?0:s.hp,windows};
}
const median=xs=>{const a=xs.slice().sort((a,b)=>a-b),i=a.length>>1;return a.length?(a[i]+a[(a.length-1)>>1])/2:null};
const summary=rows=>({wins:rows.filter(x=>x.win).length,time:median(rows.filter(x=>x.win).map(x=>x.time)),...Object.fromEntries(['first','dmg','mp','st','arrows','hp','windows'].map(k=>[k,median(rows.map(x=>x[k]))]))});
assert.equal(g.duos.length,14);
const fmt=n=>n===null?'—':n.toLocaleString('pt-BR',{maximumFractionDigits:1});
const out=['# As 14 duplas do herói','',
 'Execute `node prototipo/testes/balanco-duplas.cjs`. São 3.360 lutas de até 60 s. Cada combinação e patente enfrenta dois alvos em 20 sementes de 713 a 732, com e sem o preparo equipado. O controle equipa uma das duas técnicas por vez. O par usa as duas técnicas normalmente. Cada célula mostra **par / controle**.','',
 'Herói de nível 50, dez pontos de força, destreza e inteligência cada. Uma ação por segundo, primeiro a abertura, depois a resposta, depois um ataque leve de espada. Ossário começa com três ecos e pode repor com Toque do Véu. A arena troca armas básicas automaticamente e repõe as posições a cada segundo. A semente altera a distância inicial, o desvio lateral e a pressão de 4 a 6 de dano físico a cada três segundos. Sem reposição artificial de recursos.','',
 'Ambos os alvos têm '+boss.hp+' PV e nível 50 no andar 50. O guardião usa espécie e vida do mundo 713. O morcego serve para isolar o comportamento sem imunidades de chefe. Postura interrompida e projéteis roteirizados limitam a leitura de movimento, controle, vizinhos e quebra de postura. As vitórias são sobre esses alvos de teste, sem reproduzir a luta completa da campanha.','',
 'Vitórias em 20 tentativas. Segundos até a derrota do alvo somente nas vitórias. As demais medianas incluem derrotas e limite de tempo. Dano final limitado à vida inicial. Consumo bruto de mana, vigor e flechas. PV do herói ao fim. Janelas contam respostas lançadas com preparo disponível, sem garantir benefício extra no alvo.',''];
const alerts=[];
for(const guardian of [true,false]){
 out.push('## '+(guardian?'Guardião do andar 50 • '+boss.type:'Morcego de referência'),'','| Combinação | Patente | Vitórias | Tempo (s) | Dano 10 s | Dano final | Mana | Vigor | Flechas | PV | Janelas |','|---|---|---|---|---|---|---|---|---|---|---|');
 for(const d of g.duos)for(const rank of [1,2,3]){
   const [a,b]=[true,false].map(linked=>summary(Array.from({length:20},(_,i)=>fight(d,rank,713+i,linked,guardian))));
   const cells=['wins','time','first','dmg','mp','st','arrows','hp','windows'].map(k=>fmt(a[k])+' / '+fmt(b[k]));
   out.push('| '+d.name+' ('+d.from+' → '+d.to+') | '+['','I','II','III'][rank]+' | '+cells.join(' | ')+' |');
   if(rank===3){
     const label=(guardian?'Guardião':'Morcego')+' • '+d.name;
     if(!a.windows)alerts.push(label+' — mediana sem janela de resposta.');
     if(Math.abs(a.wins-b.wins)>=4||Math.abs(a.dmg-b.dmg)>=b.dmg*.15||a.time&&b.time&&Math.abs(a.time-b.time)>=b.time*.15)
       alerts.push(label+' — '+cells[0]+' vitórias, '+cells[1]+' s e '+cells[3]+' de dano final.');
   }
 }
 out.push('');
}
out.push('## Alertas na patente III','','Destacam-se medianas sem janela, diferença de pelo menos quatro vitórias ou variação de 15% no tempo ou dano final. O tempo considera somente sobreviventes. Uma vitória adicional lenta pode elevar essa mediana.','',...alerts.map(a=>'- '+a),'',
 'O guardião resiste a deslocamento e controle e seus tiros ignoram o Vigia da Maré. Combustão tóxica concentra metade do dano dos pulsos pendentes em uma explosão venenosa. As duplas de área e defesa precisam também de cenários com grupos ou pressão variável.','');
fs.writeFileSync(path.join(__dirname,'../evidencia/balanco-duplas.md'),out.join('\n'));
console.log(alerts);
