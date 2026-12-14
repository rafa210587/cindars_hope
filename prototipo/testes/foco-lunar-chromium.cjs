'use strict';
const fs=require('node:fs');
module.exports=async function({load,evaluate,click,label,press,until,viewport,assert,errors}){
 const id='ranged_capstone_eagle_focus';
 await viewport(412,850);
 await evaluate(`(()=>{const s=Estado.novo();Aventura.preview(s,'nodes','${id}');const a=s.adv;s.scene='cave';s.x=.5;s.y=.6;a.floor=1;a.slots[0]='skill_ranged_marked_prey';a.right='weapon_bow_basic';a.durability[a.right]=80;
   s.bag.item_ammo_arrow_wood=20;const f=a.visited[a.run+'-1'];
   const spot=f.terrain.mine.rail.find(([x,y])=>PisoCaverna.clear(x/1536,y/1024,f.nodes)&&PisoCaverna.clear(x/1536+.015,y/1024,f.nodes)&&Aventura.sight(s,{x:x/1536,y:y/1024},{x:x/1536+.015,y:y/1024}));
   s.x=spot[0]/1536;s.y=spot[1]/1024;f.enemies=[{id:'presa',type:'enemy_kobold_sentry',hp:2000,maxHp:2000,x:s.x+.015,y:s.y,next:a.clock+1000,phase:1}];f.trap=false;a.target='presa';
   if(!Estado.salvar(s,'teste'))throw Error('fixture não salva');})()`);
 async function resume(){await click('#secondary');await label('Retomar a última cópia de teste');}
 const read=()=>evaluate(`(()=>{const s=Estado.carregar('teste'),a=s.adv;return {rank:a.ranks.${id}||0,points:a.points,variant:a.variants?.ranged||null,reach:Aventura.stats(s).find(v=>v.id==='reach').value,mark:a.lunarEncounter?.target||null}})()`);
 await resume();await press('u','KeyU');await click('#tree-ranged');await click('#skill-'+id);
 const before=await read();for(let i=1;i<=3;i++){await label('Treinar Foco da Águia');if(i===1)await label('Afinidade · alihana');}
 const after=await read();assert.equal(after.rank,3);assert.equal(before.points-after.points,3);assert.equal(after.reach,before.reach);
 await click('#close');await press('1','Digit1');
 await until("Estado.carregar('teste').adv.lunarEncounter?.target==='presa'");const marked=await read();assert.ok(Math.abs(marked.reach-1.16*before.reach)<.02);
 await load();await resume();const restored=await read();assert.equal(restored.rank,3);assert.equal(restored.variant,'alihana');assert.equal(restored.mark,'presa');assert.deepEqual(errors,[]);
 fs.writeFileSync('prototipo/evidencia/pos-correcoes/campanha-45-r14/foco-lunar-chromium.json',JSON.stringify({viewport:[412,850],mode:'Três compras na árvore pelo Chromium, afinidade e atalho da Presa Marcada em encontro isolado.',before,after,marked,restored},null,2)+'\n');
};
