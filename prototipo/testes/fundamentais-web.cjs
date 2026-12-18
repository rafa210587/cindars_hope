'use strict';
module.exports=async({load,evaluate,click,label,press,until,sleep,assert,errors,capture,viewport})=>{
  await viewport(1140,760);await load();
  await evaluate(`(()=>{
    const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
    const a=s.adv;
    a.grimPractice={arcane_projectile:100,spell_minor_heal:100};
    const f=a.visited[a.run+'-'+a.floor];f.enemies=[];
    a.grace=2000;s.hp=25;
    Estado.salvar(s,'teste');
    const resume=Estado.carregar;
    Estado.carregar=(...args)=>{const s=resume(...args);if(args[0]==='teste')window.demo=s;return s};
  })()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('window.demo&&!document.querySelector(".ro-bar").hidden');
  await click('.ro-bar .ro-cell:not(.ro-spell)');
  await until('document.querySelector(".base-spell .action")');
  await click('.base-spell .action');
  await until('demo.adv.evolutions?.arcane_projectile==="triple"');
  await evaluate('document.querySelector(".base-spell").scrollIntoView({block:"center"})');
  await sleep(2400);
  await capture('fundamentais-escolha');
  await evaluate(`(()=>{const el=document.getElementById('prepared-spell');el.value='spell_minor_heal';el.dispatchEvent(new Event('change'))})()`);
  await until('demo.adv.spell==="spell_minor_heal"');
  await click('.base-spell .action:last-child');
  await click('#close');
  await press('f','KeyF');
  await until('demo.adv.spellBarrier?.points===10');
  await capture('fundamentais-escudo');
  assert.ok(await evaluate('Estado.carregar("teste").adv.evolutions?.spell_minor_heal==="shield"'));
  await viewport(960,480);
  await evaluate(`(()=>{
    const sheet=document.createElement('canvas');sheet.width=960;sheet.height=480;
    sheet.style='position:fixed;left:0;top:0;z-index:9999';document.body.append(sheet);
    const g=sheet.getContext('2d');g.imageSmoothingEnabled=false;
    const labels=['I','II','III · Tríade Astral','III · Lança do Éter','I','II','III · Seiva Vital','III · Cristal da Guarda'];
    for(let i=0;i<8;i++){
      const heal=i>=4,rank=[1,2,3,3][i%4],evolution=[null,null,'triple','pierce',null,null,'regen','shield'][i];
      g.save();g.translate(i%4*240,Math.floor(i/4)*240);
      g.fillStyle='#1b1724';g.fillRect(0,0,240,240);
      g.fillStyle='#30283b';g.fillRect(3,3,234,234);
      g.textAlign='center';g.fillStyle='#ffe5b1';g.font='bold 16px Georgia';g.fillText(labels[i],120,33);
      g.scale(1.6,1.6);
      const ev={kind:'magic',art:heal?'spell_minor_heal':'arcane_projectile',rank,evolution,x:heal?75:21,y:104,tx:130,ty:98,casterDir:'right',contacts:[{x:130,y:98}]};
      if(evolution==='pierce')ev.contacts=[{x:55,y:98},{x:97,y:98},{x:130,y:98}];
      const age=heal?(rank===1?1200:900)+160:evolution==='pierce'?404:286;
      CombateAnimado.castArt(g,ev,age,1,1);g.restore();
    }
  })()`);
  await capture('fundamentais-patentes','png');assert.deepEqual(errors,[]);
};
