'use strict';
module.exports=async function({c,load,viewport,evaluate,press,click,label,until,stored,sleep,record,fs,path,out,assert,errors}){
  const dest=path.join(out,'biomas');
  fs.mkdirSync(dest,{recursive:true});
  await viewport(412,780);
  async function resume(){
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until("!document.querySelector('#game').hidden");
  }
  async function shot(file){
    const clip=await evaluate(`(()=>{
      const stage=document.querySelector('#stage'),r=stage.getBoundingClientRect();
      for(const e of [...stage.children,document.querySelector('#toast')])if(e.id!=='world')e.style.visibility='hidden';
      return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1};
    })()`);
    try{
      const snap=await c('Page.captureScreenshot',{clip,format:'webp',quality:95});
      fs.writeFileSync(path.join(dest,file+'.webp'),Buffer.from(snap.data,'base64'));
    }finally{
      await evaluate("for(const e of [...document.querySelector('#stage').children,document.querySelector('#toast')])e.style.removeProperty('visibility')");
    }
  }
  async function setup(seed,depth,mode,guardsDefeated=false){
    await load();
    const sample=await evaluate(`(()=>{
      const s=Estado.novo();s.scene='cave';s.intro=-1;s.tutorial=false;
      Object.assign(s.adv,{world:${seed},floor:${depth},grace:${mode==='step'?0:10000}});
      const v=Aventura.view(s),f=s.adv.visited[s.adv.run+'-'+s.adv.floor],encounter=f.terrain.mine.encounter;
      if(${guardsDefeated})for(const e of f.enemies)if(encounter.cacheRisk.guardIds.includes(e.id))e.hp=0;
      const target=${JSON.stringify(mode)}==='lair'?encounter.zones.find(z=>z.role==='lair'):encounter.trap;
      const width=1536*PisoCaverna.escala,height=1024*PisoCaverna.escala;
      let key=null;
      if(${JSON.stringify(mode)}==='map'){
        Aventura.arrive(s,{x:.17,y:.80});
        s.adv.grace=10000;
      }else{
        const directions=[['w',0,1],['s',0,-1],['a',1,0],['d',-1,0]];
        const radius=${JSON.stringify(mode)}==='lair'?70:68;
        for(const [k,dx,dy] of directions){
          const clear=Array.from({length:radius},(_,i)=>i+1).every(i=>PisoCaverna.clear(target.x+i*dx/width,target.y+i*dy/height,f.nodes));
          if(clear){s.x=target.x+dx*radius/width;s.y=target.y+dy*radius/height;key=k;break;}
        }
        if(!key)throw Error('Sem aproximação de teclado ao ponto da prova');
      }
      Estado.salvar(s,'teste');return {key,width,height,x:s.x,y:s.y,target,encounter,stone:s.bag.item_material_stone||0};
    })()`);
    await resume();await sleep(350);return sample;
  }
  const a=await setup(45,1,'map');
  assert.ok(Math.hypot((a.x-a.target.x)*a.width,(a.y-a.target.y)*a.height)>80);
  await press('m','KeyM');await label('Investigar armadilha');
  async function disarmed(){
    for(let i=0;i<150;i++){
      if(!(await stored('teste')).adv.visited['1-1'].trap)return;
      await sleep(200);
    }
    const state=await stored('teste');
    assert.fail('Rota falhou em '+JSON.stringify([state.x,state.y])+' até '+JSON.stringify(a.target));
  }
  await disarmed();
  const saved=await stored('teste');
  assert.equal(saved.bag.item_material_stone,a.stone+2);
  assert.ok(Math.hypot((saved.x-a.target.x)*a.width,(saved.y-a.target.y)*a.height)<=64,'desarmou no local');
  await load();await resume();const restored=await stored('teste');
  assert.deepEqual(restored.adv.visited['1-1'].terrain.mine.encounter,a.encounter);assert.equal(restored.adv.visited['1-1'].trap,false);
  const b=await setup(46,1,'step');
  assert.notDeepEqual(b.target,a.target);
  await shot('encontro-mina-armadilha');
  const code='Key'+b.key.toUpperCase();
  await record('biomas/armadilha-por-contato',async()=>{
    await sleep(310);await c('Input.dispatchKeyEvent',{type:'keyDown',key:b.key,code});
    try{await until('document.querySelector("#toast").textContent.includes("Armadilha acionada")');}
    finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key:b.key,code});}
  },30);
  await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).adv.visited["1-1"].trap===false');
  const sprung=await stored('teste');
  assert.ok(sprung.hp<100,'pisar na armadilha causa dano');assert.equal(sprung.bag.item_material_stone||0,b.stone);
  await setup(46,11,'lair');await shot('encontro-floresta-ninho');
  await setup(45,1,'map',true);
  await press('m','KeyM');
  const chestButton='[...document.querySelectorAll("#panelBody button")].find(b=>b.textContent.startsWith("Baú do andar"))';
  const preview=await evaluate('('+chestButton+').textContent');
  assert.match(preview,/Risco (baixo|médio|alto)/);
  const coins=Number(preview.match(/(\d+) moedas/)[1]);
  const before=await stored('teste');
  await label('Baú do andar');
  await until('JSON.parse(localStorage.getItem("cindars-hope.web.v1.teste")).adv.visited["1-1"].chest',400);
  const claimed=await stored('teste');
  assert.equal(claimed.gold-before.gold,coins);
  await load();await resume();await press('m','KeyM');
  assert.equal(await evaluate('Boolean('+chestButton+')'),false);
  assert.equal((await stored('teste')).gold,claimed.gold);
  assert.deepEqual(errors,[]);console.log('PASS · aproximação pelo mapa, desarme, replay, segunda semente, gatilho pelo teclado e ninho na floresta em 412px.');
};
