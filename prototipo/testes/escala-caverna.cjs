'use strict';
module.exports=async function({load,c,viewport,evaluate,click,label,until,assert,errors,sleep,record,fs,path,out}){
  await viewport(412,780);
  const reference=process.env.PROTO_REFERENCIA_CAVERNA==='1',scale=reference?1:2;
  const folder=path.join(out,'biomas');
  fs.mkdirSync(folder,{recursive:true});
  for(const [depth,theme] of [[1,'mina'],[26,'gelo']]){
    await load();
    const chamber=await evaluate(`(()=>{
      const s=Estado.novo();s.scene='cave';s.tutorial=false;s.intro=-1;
      Object.assign(s.adv,{world:713,floor:${depth},grace:10000});
      const v=Aventura.view(s),mine=v.terrain.mine;
      // O patamar de chegada comum a antigas e novas cópias permite comparar a mesma geometria.
      [s.x,s.y]=[309/1536,798/1024];Estado.salvar(s,'teste');
      window.amostrasDaCaverna=[];
      const draw=PersonagemAnimado.draw;
      PersonagemAnimado.draw=(ctx,img,x,y,h,...args)=>{
        const t=ctx.getTransform(),cv=ctx.canvas;
        amostrasDaCaverna.push({x,y,h,k:t.a,css:cv.clientWidth/cv.width,t:document.timeline.currentTime});
        return draw(ctx,img,x,y,h,...args);
      };
      const col=Math.floor(s.x*1536/mine.cell),row=Math.floor(s.y*1024/mine.cell);
      const open=(i,j)=>mine.rows[j]?.[i]==='.';
      let l=col,r=col,top=row,bottom=row;
      while(open(l-1,row))l--;while(open(r+1,row))r++;
      while(open(col,top-1))top--;while(open(col,bottom+1))bottom++;
      return [(r-l+1)*mine.cell,(bottom-top+1)*mine.cell];
    })()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('amostrasDaCaverna.length>8 && document.querySelector("#shade").hidden');
    const clip=await evaluate(`(()=>{
      const stage=document.querySelector('#stage'),r=stage.getBoundingClientRect();
      for(const child of [...stage.children,document.querySelector('#toast')])if(child.id!=='world')child.style.visibility='hidden';
      return {x:r.x,y:r.y,width:r.width,height:r.height,scale:1};
    })()`);
    const snap=await c('Page.captureScreenshot',{clip,format:'webp',quality:94});
    fs.writeFileSync(path.join(folder,'escala-'+theme+(reference?'-antes':'-depois')+'.webp'),Buffer.from(snap.data,'base64'));
    const held=async(key,action)=>{
      const code='Key'+key.toUpperCase();
      await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
      try{await action();}finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
    };
    for(const [key,axis] of [['d','x'],['s','y']]){
      await evaluate('amostrasDaCaverna.length=0');
      await held(key,()=>until('amostrasDaCaverna.length>=9'));
      const samples=await evaluate('amostrasDaCaverna');
      const f=samples.at(-1);
      assert.ok(Math.abs(f.h*scale-42)<.01,'proporção física do protagonista');
      assert.ok(Math.abs(f.h*f.k*f.css-42*.98)<1,'altura no celular '+[theme,f.h,f.k,f.css]);
      let valid=0;
      for(let i=1;i<samples.length;i++){
        const delta=samples[i][axis]-samples[i-1][axis];
        if(delta<=0)continue;
        const dt=Math.min(.045,(samples[i].t-samples[i-1].t)/1000);
        assert.ok(Math.abs(delta*scale/dt-121)<3,'velocidade física '+[theme,axis,delta,dt]);
        valid++;
      }
      assert.ok(valid>=4,'passagem percorrida '+[theme,axis,valid]);
      console.log('PASS · '+theme+', eixo '+axis+', '+valid+' passos medidos, seção de piso '+chamber.map(n=>n*42/f.h).join(' × ')+' px físicos, personagem '+(f.h*f.k*f.css).toFixed(1)+' pixels na tela.');
    }
    if(!reference&&depth===1)await record('biomas/escala-mina-caminhada',()=>held('d',()=>sleep(1050)),28,clip);
  }
  assert.deepEqual(errors,[]);
};

