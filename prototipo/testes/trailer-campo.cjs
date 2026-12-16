'use strict';
// Sequências de demonstração em perfil descartável. Só as transições avançam o calendário.
module.exports=async({evaluate,press,walk,sleep})=>{
 await evaluate(`(()=>{
  window.marca=id=>logAudio.push([Date.now()-epoch,'scene',id]);
  window.tomar=(nome,dia,x,y,hora=11)=>{
    const s=Estado.novo(),v=s.village,cidade=nome.startsWith('cidade');
    Object.assign(s,{scene:cidade?'town':'farm',intro:-1,tutorial:false,hour:hora,day:dia,x:x/(cidade?1250:1500),y:y/(cidade?833:1000)});
    if(!cidade){
      v.homesBuilt=['barn','coop','cheese','kitchen'];
      for(const key of ['cow','sheep','goat','cow#2','sheep#2','chicken','chicken#2','chicken#3','chicken#4'])
        v.herd['animal_'+key]={fed:1,neglect:0,days:5,stock:1,growing:0,bond:4};
      s.bag.item_seed_carrot=12;s.bag.item_animal_goat_milk=2;
      v.plots.forEach((p,i)=>{
        if(nome==='plantar'&&i<5)return;
        const seed=i<5?'item_seed_carrot':'item_seed_wheat';
        Object.assign(p,{tilled:true,seed,age:Aldeia.cropDays(seed),watered:true});
      });
      if(nome==='plantar'||nome==='colher'){
        const p=FazendaVisual.location(0,s);s.x=p.x;s.y=p.y+.026;
      }
      if(nome==='queijo'){
        const p=AnexosFazenda.planos.cheese;v.anexo='cheese';
        Object.assign(s,AnexosFazenda.ponto(p,p.largura/2,p.profundidade-18));
      }
    }
    if(!Estado.salvar(s,'teste'))throw Error(nome);
    document.getElementById('jump').click();
    const b=[...document.querySelectorAll('#panelBody button')].find(x=>x.textContent.includes('Retomar a última cópia'));
    b.click();marca(nome);
  };
  window.fazer=id=>{
    const resultado=Estado.dispatch(live,'v:'+id);Som.effect('light');
    logAudio.push([Date.now()-epoch,'acao',id,resultado]);return resultado;
  };
 })()`);
 const cena=async(...a)=>{await evaluate('tomar(...'+JSON.stringify(a)+')');await sleep(650)};
 const mover=async(k,n)=>{await walk(k,n);await sleep(180)};
 if(process.env.PROTO_TRAILER_CAMPO==='2'){
  await evaluate("document.querySelector('#start').click()");await sleep(500);await press('Escape','Escape');await sleep(400);
 }else{
 await sleep(3450);await evaluate("document.querySelector('#start').click();marca('intro')");
 await sleep(4200);await press('Escape','Escape');await sleep(580);
 await evaluate("marca('fazenda')");await mover('s',1100);await mover('a',2180);await mover('w',700);
 for(const [i,x,y,k,j] of [[0,634,404,'a','s'],[1,490,398,'d','w'],[2,712,406,'a','w'],[3,635,402,'s','d']]){
  await cena('cidade'+i,3+i*28,x,y,i===2?16:11);
  await mover(k,2040);await mover(j,1230);await sleep(330);
  console.log(i,await evaluate('[live.scene,live.day,live.x,live.y]'));
 }
 }
 for(const nome of ['plantar','colher']){
  await cena(nome,nome==='plantar'?3:10,625,362);
  for(let i=0;i<5;i++){
    await evaluate(`(()=>{const s=live,p=FazendaVisual.location(${i},s);s.village.index=${i};s.x=p.x;s.y=p.y+.026})()`);
    if(nome==='plantar'){
      await evaluate("fazer('plots:till')");await sleep(280);
      await evaluate("fazer('plots:seed:item_seed_carrot')");await sleep(220);
      await evaluate("fazer('plots:water')");
    }else await evaluate("fazer('plots:harvest')");
    await sleep(600);
  }
  console.log(nome,await evaluate('logAudio.filter(x=>x[1]==="acao").slice(-3)'));await sleep(500);
 }
 await cena('pasto',12,280,658);await mover('d',1000);await mover('a',1120);await sleep(1400);
 await cena('galinhas',13,545,748);await mover('a',750);await mover('d',1400);await sleep(1150);
 await cena('queijo',14,600,600);await mover('w',540);
 console.log(await evaluate("fazer('workshop:process:cheese')"));await sleep(2100);
 console.log(await evaluate("live.day++;marca('pronto');fazer('workshop:finish:cheese')"));
 await sleep(2700);
};
