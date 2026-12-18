'use strict';
const {width:caveWidth,height:caveHeight}=require('../piso-caverna');
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r20/duelos');
function castAt(E,A,spell,distances){
  const s=E.novo(),a=s.adv;s.scene='cave';s.x=.5;s.y=.5;s.level=12;s.mana=100;a.world=713;a.clock=10;
  a.floor=1;a.run=1;a.right='weapon_staff_oak';a.durability[a.right]=80;
  const es=distances.map((n,i)=>({id:'alvo'+i,type:'enemy_kobold_sentry',hp:500,maxHp:500,x:s.x+Math.cos(i*Math.PI/2)*n/caveWidth,y:s.y+Math.sin(i*Math.PI/2)*n/caveHeight,next:100,postureStun:100,phase:1}));
  a.visited['1-1']={depth:1,enemies:es,nodes:[],sites:[],trap:false,terrain:{mine:{rows:Array(64).fill('.'.repeat(96)),cell:16,encounter:{}},formations:[]}};
  const grimoire=spell!=='skill_magic_fire_spark';
  a.target=es[0].id;a.spell=grimoire?spell:'spell_ice_nova';a.grimoire.push(a.spell);a.ranks.magic_fire_spark=1;a.slots[0]='skill_magic_fire_spark';
  const feedback=A.act(s,grimoire?'av:magic':'av:slot:0');
  for(let i=0;i<(spell==='senya_rupture'?21:12);i++)A.tick(s,.05);
  const ev=A.effects(s).findLast(ev=>ev.kind==='magic'&&ev.art===spell);
  return {spell,distances,damage:es.map(e=>500-e.hp),affectedByStatus:es.map(e=>!!(e.slow>a.clock||e.periodic?.status_burn)),
    release:!!ev,reach:ev?.reachPx,radius:ev?.radiusPx,feedback};
}
const cases=[['spell_ice_nova',[90,94,110]],['spell_ice_nova',[110]],['skill_magic_fire_spark',[223]],['skill_magic_fire_spark',[225]],['skill_magic_fire_spark',[500]]];
if(require.main===module){
  const E=require('../estado'),A=require('../aventura');require('../mochila');require('../aldeia');
  const rows=cases.map(([id,ns])=>castAt(E,A,id,ns));fs.writeFileSync(path.join(dir,'magia-'+process.argv[2]+'.json'),JSON.stringify(rows,null,2));console.table(rows);
}
module.exports={castAt,cases,dir};
