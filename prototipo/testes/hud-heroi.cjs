'use strict';
module.exports=async({c,sleep,load,viewport,evaluate,click,press,capture,assert,errors})=>{
  for(const [place,w,h] of [['fazenda',1280,800],['mina',1280,800],['fazenda',360,800],['mina',800,390],['limite',360,800],['hibrido',1280,800]]){
    await c('Emulation.setTouchEmulationEnabled',{enabled:w<1000,maxTouchPoints:5});
    await viewport(w,h);
    const data=await evaluate(`(()=>{
      const s=Estado.novo();
      Estado.salvarExtra('layout','${place}'==='hibrido'?'lateral':'campo');
      if('${place}'==='mina')Aventura.preset(s,'av-magic');
      s.intro=-1;s.tutorial=false;s.level='${place}'==='limite'?100:30;s.xp=4521;
      s.hp=76;s.mana=49;s.energy=81;
      s.adv.ranks={magic_fire_spark:2,magic_arcane_edge:2,magic_ice_bind:2,melee_iron_grip:2};
      if('${place}'==='hibrido')Object.assign(s.adv.ranks,{melee_iron_grip:2,grim_C03:2,grim_C07:1});
      s.adv.grace=1000;Estado.salvar(s,'campanha');
      return [s.level,Aventura.nextXp(s.level)-s.xp];
    })()`);
    await load();await click('#start');await sleep(800);
    const result=await evaluate(`(()=>{
      const el=document.querySelector('.vitals'),b=el.getBoundingClientRect();
      const overlap=[...document.querySelectorAll('#interact,.calendar,#quest-hud,.rural,.cinto,#quickHud,#touchDeck')].filter(p=>{
        const r=p.getBoundingClientRect();return r.width&&r.height&&r.left<b.right&&r.top<b.bottom&&r.right>b.left&&r.bottom>b.top;
      }).map(p=>p.id||p.className);
      return [el.innerText,document.querySelector('#xp-left').innerText,el.scrollWidth-el.clientWidth,overlap,document.querySelector('#hero-class').innerText,b.x,b.y];
    })()`);
    console.log(place,w,result.slice(1));
    await capture('hud-'+place+'-'+w,'png');
    assert.deepEqual(result[3],[]);assert.equal(result[4],place==='hibrido'?'Tecelão de Lâmina':'Tecelão');assert.ok(result[2]<=1);
    assert.equal(result[1],data[0]===100?'Nível máximo':'Faltam '+data[1]+' XP');
    if(place==='fazenda'&&w===1280){await press('k','KeyK');await click('.class-identity summary');await capture('hud-classe-1280','png')}
  }
  assert.deepEqual(errors,[]);
};