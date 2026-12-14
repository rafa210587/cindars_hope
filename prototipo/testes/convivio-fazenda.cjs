'use strict';
module.exports=async function({c,load,viewport,evaluate,press,click,label,until,stored,assert,errors}){
  await viewport(412,780);
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    document.addEventListener('DOMContentLoaded',()=>{
      const make=CorposMundo.criar,movimento=HabitantesAnimados.farm;
      window.medidas={quadros:0,contatos:0};
      HabitantesAnimados.farm=(s,t)=>movimento(s,t).map(a=>
        window.ocuparVao&&a.key==='goat'?{...a,x:386*1536/1500,y:651*1024/1000}:a);
      CorposMundo.criar=(...args)=>{
        const sim=make(...args),resolver=sim.resolver;
        sim.resolver=(propostas,player,...args)=>{
          const atores=resolver(propostas,player,...args),rebanho=atores.filter(a=>a.kind==='animal');
          if(rebanho.length===4){
            medidas.quadros++;
            for(let i=0;i<atores.length;i++){
              const a=atores[i];if(!CorposMundo.passagem(a,a,[player,...atores.slice(i+1)]))medidas.contatos++;
            }
            window.pe=player;window.renko=atores.find(a=>a.key==='npc_renko');window.cabra=atores.find(a=>a.key==='goat');
          }
          return atores;
        };return sim;
      };
    },{once:true});`});
  async function iniciar(x,y,vao){
    await load();
    await evaluate(`(()=>{
      window.ocuparVao=${vao};const s=Estado.novo();
      Object.assign(s,{scene:'farm',x:${x}/1500,y:${y}/1000,hour:7,intro:-1,tutorial:false});
      Aldeia.init(s);s.village.homesBuilt=['barn','coop'];s.village.visitor='npc_renko';
      for(const id of ['cow','goat','sheep','chicken'])s.village.herd['animal_'+id]={fed:0,days:0,stock:0,neglect:0};
      Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('medidas.quadros>3&&window.renko&&document.querySelector("#shade").hidden');
  }
  async function andar(key,fim){
    const code='Key'+key.toUpperCase();
    await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
    try{await until(fim);}finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
  }
  await iniciar(360,651,true);
  await until('Math.abs(cabra.x*1500/1536-386)<2');
  await andar('d','pe.x*1500/1536>404');
  await andar('a','pe.x*1500/1536<365');
  assert.equal(await evaluate('medidas.contatos'),0,'interpenetração no pasto');
  await iniciar(794,352,false);
  await press('m','KeyM');await label('Visitas na fazenda');
  await until('!document.querySelector("#shade").hidden&&document.querySelector("#shade").dataset.panel==="visitors"');
  const distancia=await evaluate('Math.hypot(renko.x-pe.x,renko.y-pe.y)');
  assert.ok(distancia<=36,'aproximou-se do próprio Renko em '+distancia+' px');
  await label('Conversar com '+await evaluate('AldeiaDados.people.npc_renko.name'));
  assert.ok((await stored('teste')).village.friend.npc_renko>0);
  assert.equal(await evaluate('medidas.contatos'),0);assert.deepEqual(errors,[]);
  console.log('PASS · quatro animais, porteira nos dois sentidos com cabra junto ao vão e conversa com Renko a '+distancia.toFixed(1)+' px');
};
