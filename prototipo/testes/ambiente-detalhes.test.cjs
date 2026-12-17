const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
require('../ambiente-animado.js');
const env=globalThis.AmbienteAnimado,img={naturalWidth:1250,naturalHeight:833};
const full={left:0,top:0,right:1536,bottom:1024};
function context(){
 const events=[],grad={addColorStop(){}};
 return new Proxy({events,createRadialGradient:()=>grad,createLinearGradient:()=>grad},{
   get(target,id){return id in target?target[id]:(...args)=>events.push([id,...args]);}
 });
}
test('a fazenda usa componentes sem carregar a ilustração para máscaras antigas',()=>{
  const imagens=[];
  const masks=env.masks({scene:'farm',village:{}},full,key=>{imagens.push(key);return img;},0);
  assert.deepEqual(imagens,[]);
  assert.deepEqual(masks,[]);
});
test('máscaras urbanas recortam a ilustração e expõem pivôs ordenáveis',()=>{
  const s={scene:'town',village:{}},list=env.masks(s,full,()=>img,0);
  assert.ok(list.length>=5);
  assert.ok(list.every(m=>m.x>0&&m.y>m.height&&m.height>20));
  for(const m of list){
    const g=context();m.draw(g);
    assert.ok(g.events.findIndex(e=>e[0]==='clip')<g.events.findIndex(e=>e[0]==='drawImage'));
    assert.ok(g.events.some(([id,tex])=>id==='drawImage'&&tex===img));
  }
  assert.equal(env.masks(s,{left:2000,top:2000,right:3000,bottom:3000},()=>img,1).length,0);
});
test('a folha mantém camadas, cinco tags e 40 cels nativos do Aseprite',()=>{
 const art=name=>fs.readFileSync(path.join(__dirname,'../arte/ambiente-detalhes.'+name));
 const src=art('aseprite'),png=art('png');assert.equal(src.readUInt16LE(4),0xa5e0);
 assert.deepEqual([6,8,10].map(i=>src.readUInt16LE(i)),[40,40,36]);
 assert.deepEqual([16,20].map(i=>png.readUInt32BE(i)),[320,180]);
 for(const name of ['Brasa','Cortina','Infiltração','Folha','Espuma','Volume e tecido','Dobras e luz','Partículas e espuma'])assert.ok(src.includes(Buffer.from(name)));
});
test('a máscara da peixaria conserva a rotação e as bicas ficam no tanque da fonte',()=>{
  const scene={scene:'town',village:{}},masks=env.masks(scene,full,()=>img,1);
  const wheel=masks.find(m=>Math.abs(m.y-568*1024/833)<.01),g=context();
  wheel.draw(g);assert.ok(g.events.some(e=>e[0]==='rotate'&&Math.abs(e[1]-.64)<.001));
  const fountain=masks.find(m=>Math.abs(m.y-381*1024/833)<.01),water=context();
  fountain.draw(water);
  for(const x of [623,634,645])assert.ok(water.events.some(e=>e[0]==='fillRect'&&Math.abs(e[1]-x)<=2&&e[2]>=329&&e[2]<=346));
});
test('o relógio da Câmara mostra os minutos da campanha sem o mostrador antigo',()=>{
    require('../monumentos-cidade.js');
    for(const [hour,y] of [[8,-9.4],[8.5,9.4]]){
      const s={scene:'town',hour,village:{}},g=context();
      const chamber=env.masks(s,full,()=>img,0).find(m=>Math.abs(m.y-223*1024/833)<.01);
      chamber.draw(g);
      assert.ok(!g.events.some(([k,asset])=>k==='drawImage'&&asset.src==='arte/relogio-camara.png'));
      assert.ok(g.events.some(([k,x,y])=>k==='translate'&&x===871.5&&y===124.5));
      assert.equal(g.events.filter(([k,a])=>k==='rotate'&&a===Math.PI/30).length,60);
      assert.ok(g.events.some(([k,x,tipY])=>k==='lineTo'&&Math.abs(x)<.001&&Math.abs(tipY-y)<.001));
    }
});
test('fechar uma porta reverte a folha aberta e a última pose devolve a fachada intacta',()=>{
 const s={scene:'town',village:{door:'House_Temple'}};const view={left:0,top:0,right:0,bottom:0};
 function width(t){const g=context();env.background(g,s,view,img,t);
   return g.events.find(([k,tex,x,y,w,h])=>k==='drawImage'&&tex===img&&x===390&&y===174&&w===20&&h===40)?.[8];}
 assert.equal(width(0),20);assert.ok(width(.5)<5);
 s.village.door=null;assert.ok(width(.55)<5);assert.ok(width(.8)>10);assert.equal(width(1.11),undefined);
});

test('as quatro bancas recortam teto, pés e mercadoria em partes com a profundidade da base',()=>{
  const fronts=env.masks({scene:'town',village:{}},full,()=>img,1).filter(m=>m.market);
  assert.deepEqual(fronts.map(m=>m.market),['azul','verde','vermelha','dupla']);
  assert.deepEqual(fronts.map(m=>Math.round(m.y*833/1024)),[392,410,442,459]);
  for(const face of fronts){
    const g=context();face.draw(g);
    const index=g.events.findIndex(([op])=>op==='clip');
    assert.ok(g.events.slice(0,index).filter(([op])=>op==='closePath').length>=5);
    assert.equal(g.events[index][1],'nonzero');
  }
});

test('as portas de madeira preservam as dobradiças e o desenho da fachada',()=>{
  const catalog=require('../cidade-componentes.js');
  for(const [name,halves] of [['Temple',2],['Chamber',2],['Manor',2],['Fishery',1]]){
    const part=catalog.porId.get('porta-'+name);
    const state={village:{door:'House_'+name}},ctx=context();
    let paints=0;
    env.townPiece(ctx,state,part,img,5,()=>paints++);
    assert.equal(paints,0); // A pose fechada já foi desenhada pelo ator.
    env.townPiece(ctx,state,part,img,5.3,()=>paints++);
    assert.equal(paints,halves);
    assert.ok(!ctx.events.some(([op,tex])=>op==='drawImage'&&tex===img));
    const swings=ctx.events.filter(([op])=>op==='transform');
    assert.ok(swings.every(([,scale])=>scale>0&&scale<1));
    if(halves===2)assert.equal(swings[0][2],-swings[1][2]);
  }
});
test('o mercado recolhe os dois panos e a portinhola da guarda gira sem fechar a rua',()=>{
  const catalog=require('../cidade-componentes.js');
  for(const name of ['GateKeeper','MarketHall']){
    const part=catalog.porId.get('porta-'+name),state={village:{door:'House_'+name}};
    function sample(t){
      const ctx=context();
      env.townPiece(ctx,state,part,img,t,()=>assert.fail('não reutilizar imagem da rua'));
      if(name==='GateKeeper')return Math.abs(ctx.events.filter(([op])=>op==='transform').at(-1)[1]);
      const strips=ctx.events.filter(([op,x,y,width])=>op==='fillRect'&&y===10&&width>1&&(x===0||x+width===part.w)).slice(-2);
      assert.equal(strips[0][1],0);assert.equal(strips[1][1]+strips[1][3],part.w);
      assert.equal(strips[0][3],strips[1][3]);
      return strips[0][3];
    }
    const closed=sample(0),middle=sample(.24),open=sample(.5);
    assert.ok(closed>middle&&middle>open&&open>0,name);
    state.village.door=null;sample(.6);assert.equal(sample(1.2),closed);
  }
});
test('o casco acompanha a água com pivô próprio e a luz do lampião responde à hora',()=>{
  const db=require('../cidade-componentes.js');
  const boat=db.porId.get('barco-de-pesca'),lamp=db.porId.get('poste-1');
  const poses=[0,2].map(t=>{
    const ctx=context();
    env.townBody(ctx,boat,()=>ctx.events.push(['casco']),t);
    const roll=ctx.events.find(([op])=>op==='rotate')[1];
    assert.ok(Math.abs(roll)<=.022);
    assert.deepEqual(ctx.events.map(e=>e[0]),['save','translate','rotate','translate','casco','restore']);
    return roll;
  });
  assert.notEqual(poses[0],poses[1]);
  const pintar=(hour,t)=>{
    const ctx=context(),cores=[];
    ctx.createRadialGradient=()=>({addColorStop:(offset,rgb)=>cores.push([offset,rgb])});
    env.townPiece(ctx,{hour},lamp,img,t);
    return cores;
  };
  assert.deepEqual(pintar(12,0),[]);
  assert.deepEqual(pintar(21,0).map(c=>c[0]),[0,.36,1]);
  assert.notDeepEqual(pintar(21,0),pintar(21,1));
});

test('a folha continua aberta enquanto um morador atravessa a mesma porta',t=>{
  const original=globalThis.PercursoNoturno;
  t.after(()=>{if(original)globalThis.PercursoNoturno=original;else delete globalThis.PercursoNoturno;});
  const s={scene:'town',village:{door:'House_Manor'}};
  const part=require('../cidade-componentes.js').porId.get('porta-Manor');
  let passage=0;
  globalThis.PercursoNoturno={opening:(owner,id)=>owner===s&&id==='House_Manor'?passage:0};
  function leaf(time){
    const ctx=context();env.townPiece(ctx,s,part,img,time,()=>{});
    return ctx.events.find(([op])=>op==='transform')?.[1];
  }
  leaf(0);const open=leaf(.5);
  s.village.door=null;passage=1;leaf(.55);
  assert.equal(leaf(.89),open);
  assert.equal(leaf(1.1),open);
  passage=0;assert.equal(leaf(1.2),undefined);
});
