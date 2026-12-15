'use strict';
// Um encontro por vez, no mundo do jogo, em perfil descartável. Sem progressão de combate.
module.exports=async({c,viewport,evaluate,click,label,until,assert,errors,fs,path,out})=>{
  const dir=path.join(out,'atlas-fauna');fs.mkdirSync(dir,{recursive:true});
  const {enemies,enemyActions}=require('../aventura-dados');
  const all=Object.keys(enemies);
  assert.deepEqual(all.slice().sort(),Object.keys(require('../criaturas-fichas')).sort());
  for(const a of Object.values(enemyActions))if(a.summon)assert.ok(enemies[a.summon],a.summon);
  const rows=all.map(id=>({id,kind:enemies[id].boss?'Chefe':enemies[id].mini?'Minichefe':'Regular',depth:id==='enemy_meteor_ooze_king'?15:enemies[id].min||[1,11,26,41,56,71,86][(enemies[id].band||1)-1]}));
  rows.push({id:'enemy_glacier_maw',kind:'Chefe',depth:40},{id:'enemy_meteor_ooze_king',kind:'Chefe',depth:75});
  rows.sort((a,b)=>a.kind.localeCompare(b.kind)||a.depth-b.depth||a.id.localeCompare(b.id));
  const {load,server}=await require('./origem-fazenda.cjs')(c,until);
  try{
    await viewport(1200,780);
    await c('Page.addScriptToEvaluateOnNewDocument',{source:`
      let engine;Object.defineProperty(window,'Mundo',{get:()=>engine,set(value){
        engine=value;const mount=value.mount;
        value.mount=(cv,api)=>{window.here=api.state;return mount(cv,api)};
      }});`});
    await load();
    await evaluate(`(()=>{
      const s=Estado.novo();s.intro=-1;s.tutorial=false;Estado.salvar(s,'teste');
      const draw=CriaturasAnimadas.draw,hero=HeroiEquipado.draw;
      let obs;
      HeroiEquipado.draw=function(ctx,base,x,y,h,...args){
        if(obs&&ctx.canvas.id==='world')obs.hero=ctx.getTransform().transformPoint({x,y});
        return hero.call(this,ctx,base,x,y,h,...args);
      };
      CriaturasAnimadas.draw=function(ctx,tex,id,frame,facing,height){
        if(obs&&id===obs.id&&ctx.canvas.id==='world'){
          const m=ctx.getTransform();
          Object.assign(obs,{x:m.e,y:m.f,alpha:ctx.globalAlpha,soft:ctx.imageSmoothingEnabled,
            h:Math.round(height*Math.hypot(m.c,m.d)),filter:ctx.filter,width:tex.width,ratio:height*Math.hypot(m.c,m.d)/(tex.bodyHeight||FichasCriaturas[id][1])/2,frame});
          obs.n++;
        }
        return draw.apply(this,arguments);
      };
      Aventura.tick=()=>{};
      window.captureFoe=async({id,depth,kind})=>{
        // A folha alternativa pode chegar antes do lote isométrico.
        await IsoCriaturas.ready;
        await LotesIso.load(id)?.decode();
        const s=here(),d=AventuraDados.enemies[id],min=d.min,random=Math.random;
        try{
          d.min=depth;Math.random=()=>713/2147483647;
          Aventura.preview(s,'enemies',id);
        }finally{Math.random=random;if(min==null)delete d.min;else d.min=min;}
        const a=s.adv,e=a.visited[a.run+'-'+a.floor].enemies[0];
        if(a.floor!==depth||e.type!==id)throw Error(id+' andar '+a.floor);
        if(id==='enemy_deep_angler')e.lureRevealedUntil=a.clock+3;
        e.boss=kind==='Chefe';e.x=s.x+(EscalaCriaturas.altura(id)>65?.09:.059)/PisoCaverna.escala;e.y=s.y;
        obs={id,n:0};
        for(let i=0;i<100&&obs.n<6;i++)await new Promise(requestAnimationFrame);
        if(!obs.hero||!obs.n)return {error:'sem desenho',id};
        const cv=document.querySelector('#world'),cut=document.createElement('canvas');
        const w=cut.width=obs.h>=75?420:260,h=cut.height=obs.h>=75?290:200;
        const x=Math.round((obs.x+obs.hero.x)/2-w/2+30),y=Math.round(obs.y-h+40);
        cut.getContext('2d').drawImage(cv,-x,-y);
        return {alpha:obs.alpha,soft:obs.soft,filter:obs.filter,height:obs.h,ratio:obs.ratio,width:obs.width,frame:obs.frame,
          gap:Math.round(obs.x-obs.hero.x),image:cut.toDataURL().split(',')[1]};
      };
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('window.here&&!!here()&&document.querySelector("#shade").hidden');
    const subset=process.env.PROTO_ATLAS_IDS?.split(',').map(Number);
    for(const [index,r] of rows.entries()){
      r.number=index+1;
      if(subset&&!subset.includes(r.number))continue;
      const {image,...data}=await evaluate('captureFoe('+JSON.stringify(r)+')');
      if(!image){console.log(data);continue;}
      Object.assign(r,data);
      fs.writeFileSync(path.join(dir,r.number+'.png'),Buffer.from(image,'base64'));
      if(index%20===0)console.log(r.number,r.id,r.height,r.gap);
    }

    assert.deepEqual(rows.filter(r=>(!subset||subset.includes(r.number))&&(!r.soft||r.alpha!==1||!r.height||r.gap<1||Math.abs(r.height/r.ratio-68)>2)),[]);
    assert.deepEqual(errors,[]);
    const catalog=path.join(dir,'catalogo.json');
    const report=subset?JSON.parse(fs.readFileSync(catalog,'utf8')).map((old,i)=>subset.includes(i+1)?rows[i]:old):rows;
    fs.writeFileSync(catalog,JSON.stringify(report,null,2));
    require('./galeria-fauna.cjs');
    const page=await evaluate("new URL('evidencia/atlas-fauna/index.html',location.href).href");
    await c('Page.navigate',{url:page});
    await until('document.querySelectorAll("article").length==='+rows.length);
    assert.equal(await evaluate(`(()=>{const sel=document.querySelector('select');sel.value='Chefe';sel.dispatchEvent(new Event('input',{bubbles:true}));return document.querySelectorAll('article:not([hidden])').length})()`),rows.filter(r=>r.kind==='Chefe').length);
    assert.deepEqual(errors,[]);
    console.log('PASS',subset?.length||rows.length);
  }finally{server.close();}
};
