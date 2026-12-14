'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async function({load,evaluate,click,label,press,sleep,capture,until,assert,errors}){
  const folder='pos-correcoes',dir=path.join('prototipo','evidencia',folder);
  fs.mkdirSync(dir,{recursive:true});
  const rows=[];
  for(const style of ['espada','arco','magia']){
    await load();
    await evaluate(`(()=>{
      const s=Estado.novo();s.adv.world=713;Aventura.preview(s,'enemies','enemy_goblin_scrounger');
      s.intro=-1;s.tutorial=false;s.level=1;s.adv.points=0;s.adv.awarded=0;
      const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0];
      s.facing={x:1,y:0};e.hp=e.maxHp=100;
      if(${JSON.stringify(style)}==='arco'){
        s.bag.item_weapon_bow_wood=1;s.bag.item_ammo_arrow_basic=20;Mochila.sync(s);
        Estado.dispatch(s,'av:equipRight:item_weapon_bow_wood');Estado.dispatch(s,'av:wear:item_ammo_arrow_basic');
      }
      if(${JSON.stringify(style)}==='magia'){
        s.bag.item_weapon_staff_oak=1;Mochila.sync(s);Estado.dispatch(s,'av:equipRight:item_weapon_staff_oak');
      }
      Estado.salvar(s,'teste');
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden');
    const snap=()=>evaluate(`(()=>{const s=Estado.carregar('teste'),a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0];
      return {weapon:a.right,hp:s.hp,targetHp:e?.hp??0,mana:s.mana,energy:s.energy,arrows:s.bag.item_ammo_arrow_basic||0,dead:a.dead,level:s.level,xp:s.xp,feedback:s.history[0]?.msg};})()`);
    const before=await snap(),actions=[];
    for(let i=0;i<30;i++){
      await press(style==='magia'?'f':'x',style==='magia'?'KeyF':'KeyX');await sleep(470);
      const state=await snap();actions.push(state);if(state.dead||state.targetHp<=0)break;
    }
    await capture(folder+'/'+style);
    rows.push({style,before,actions});
  }
  fs.writeFileSync(path.join(dir,'tres-estilos.json'),JSON.stringify(rows,null,2));
  for(const row of rows){
    const last=row.actions.at(-1);
    assert.ok(!last.dead&&last.targetHp<=0,'O confronto não terminou em vitória com '+row.style);
    assert.equal(last.xp-row.before.xp,8,'XP do goblin com '+row.style);
  }
  assert.ok(rows[1].actions.some(a=>a.arrows<rows[1].before.arrows),'Arco não consumiu munição');
  assert.ok(rows[2].actions.some(a=>a.mana<rows[2].before.mana),'Magia não consumiu mana');
  assert.deepEqual(errors,[]);
};
