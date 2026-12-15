'use strict';
// Cópias descartáveis em uma origem local isolada. Nenhuma mudança no perfil do jogador.
module.exports=async function({viewport,evaluate,click,label,until,capture,sleep,c,assert,errors}){
  const {server,load}=await require('./origem-fazenda.cjs')(c,until);
  try{
    await viewport(1152,760);
    async function scene(name,day,hour,x=563,y=389,place='farm',weather='Sol'){
      await load();
      const status=await evaluate(`(()=>{
        const s=Estado.novo(),v=s.village;
        s.day=v.lastDay=${day};s.hour=${hour};s.scene='${place}';s.intro=-1;s.tutorial=false;
        s.x=${x}/(s.scene==='farm'?1500:1250);s.y=${y}/(s.scene==='farm'?1000:833);
        v.weather='${weather}';
        for(const [i,p] of v.plots.entries()){
          p.tilled=true;p.watered=i%2===0;p.seed=['item_seed_wheat','item_seed_brigandini_grape','item_seed_carrot','item_seed_senya_pepper'][i%4];
          p.age=Aldeia.cropDays(p.seed);
          if(CicloLunar.event(s.day)==='senya'&&i<3)p.mutation=i+1;
        }
        if(CicloLunar.event(s.day)==='nyx'){
          for(let i=1;i<2000;i++){
            s.adv.world=i;const plan=NoitesNyx.plan(s,s.day);
            if(plan.kind==='rare'&&plan.targets[0]===0)break;
          }
        }
        return {saved:Estado.salvar(s,'teste'),moon:CicloLunar.event(s.day),actor:NoitesNyx.scene(s)?.kind,period:AtmosferaRural.season(s.day)};
      })()`);
      assert.ok(status.saved,name);
      if(name==='nyx')assert.equal(status.actor,'rare');
      await click('#secondary');await label('Retomar a última cópia de teste');
      await until('document.querySelector("#shade").hidden');
      await sleep(1300);
      assert.equal(await evaluate('document.body.innerText.includes("Dia '+((day-1)%28+1)+' de ")'),true,name);
      await capture('atmosfera-'+name);
      console.log(name,status);
      assert.deepEqual(errors,[]);
    }
    for(const [i,name] of ['semeio','brasa','veu','gelo'].entries())await scene(name,1+28*i,11);
    for(const [i,name] of ['alihana','senya','nyx','convergencia'].entries())await scene(name,35+7*i,21,593,396);
    await scene('mina',84,21,345,164);
    await scene('praca',63,21,634,403,'town');
    await scene('cidade-gelo',87,10,634,403,'town','Neve');
  }finally{server.close();}
};
