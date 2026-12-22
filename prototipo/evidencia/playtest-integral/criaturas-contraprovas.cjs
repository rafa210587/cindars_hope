'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const A=require('../../aventura'),D=require('../../aventura-dados'),E=require('../../estado');
function trial(id){
 const s=E.novo(),random=Math.random;try{Math.random=()=>713/2147483647;A.preview(s,'enemies',id);}finally{Math.random=random;}
 const a=s.adv,f=a.visited['1-'+a.floor],e=f.enemies[0];
 Object.assign(f,{terrain:{formations:[]},nodes:[],trap:false});a.clock=5;a.grace=0;s.level=1;
 e.x=.5;e.y=.50;s.x=.505;s.y=.50;
 return {s,a,f,e};
}
const results={};
{
 const {s,a,e}=trial('enemy_undead_shambler');a.slots[0]='skill_ranged_bleeding_arrow';
 const before=e.hp,message=A.act(s,'av:slot:0'),direct=before-e.hp;
 const tagged=e.dotStatus;A.tick(s,.125);
 results.sangramentoNoMortoVivo={message,direct,status:tagged,periodico:e.hp-(before-direct)};
 assert.equal(tagged,'status_bleed');assert.ok(e.hp<before-direct);
}
{
 const {s,a,e}=trial('enemy_undead_shambler');a.slots[0]='skill_magic_toxic_cloud';const before=e.hp;
 const message=A.act(s,'av:slot:0'),direct=before-e.hp,tagged=e.dotStatus;A.tick(s,.125);
 results.venenoNoMortoVivo={message,direct,status:tagged,periodico:e.hp-(before-direct)};
 assert.equal(tagged,'status_poison');assert.ok(e.hp<before-direct);
}
{
 const run=after=>{const {s,a,e}=trial('enemy_rot_beetle');e.uses=0;
  if(after){while(!e.uses){e.x=.5;s.x=.505;s.y=e.y;A.tick(s,.125);} }
  const before=e.hp;A.act(s,'av:light');return before-e.hp;};
 results.recuperacaoDoBesouro={antes:run(false),imediatamenteDepois:run(true)};
 assert.equal(results.recuperacaoDoBesouro.antes,results.recuperacaoDoBesouro.imediatamenteDepois);
}
{
 const {s,a,e,f}=trial('enemy_rimelock_colossus');
 const spec=D.enemyActions.action_rimelock_colossus_special;
 e.uses=1;let ticks=0;while(e.uses<2&&ticks++<250){e.x=.5;s.x=.505;s.y=e.y;A.tick(s,.125);}
 results.invocacaoDoColosso={catalogo:spec.extra,observados:f.enemies.filter(x=>x!==e).map(x=>x.type)};
 assert.equal(results.invocacaoDoColosso.observados.length,1);
}
{
 const {s,a,e}=trial('enemy_veilkin_voidknight');a.clock=10;e.uses=1;s.hp=1000;
 let ticks=0;while(e.uses<2&&ticks++<250){e.x=.5;s.x=.505;s.y=e.y;A.tick(s,.125);}
 results.rajadaDoCavaleiro={contatos:A.effects(s).filter(x=>x.kind==='impact'&&x.actor===e.id).length,
  comboCatalogo:D.enemyActions.action_veilkin_voidknight_special.combo,perdaPV:1000-s.hp};
}
fs.writeFileSync(path.join(__dirname,'criaturas-contraprovas.json'),JSON.stringify(results,null,2)+'\n');
console.log(results);
