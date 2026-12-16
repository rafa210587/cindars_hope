'use strict';
// Varredura independente da câmera do jogador. Nunca escreve no save.
module.exports=async({c,evaluate,load,sleep,assert,errors,fs,path,out,viewport})=>{
 const dir=path.join(out,'varredura');fs.mkdirSync(dir,{recursive:true});
 fs.mkdirSync(path.join(out,'camadas'),{recursive:true});
 await viewport(1500,1000);await load();
 const data=await evaluate(`(()=>{
   const s=Estado.novo();s.hour=12;s.intro=-1;s.tutorial=false;
   s.village.homesBuilt.push('barn','coop','wine','cheese','greenhouse');
   const v=s.village;ValeSul.prepare(s);
   const props=FazendaComponentes.catalogo;
   const pots=props.filter(p=>['barril-varanda','vaso-melissa','vaso-agua','vaso-margaridas','vaso-calendulas'].includes(p.id));
   const el=document.createElement('canvas');el.width=1500;el.height=1000;
   el.style.cssText='position:fixed;inset:0;z-index:99999;display:block;width:1500px;height:1000px;image-rendering:pixelated';
   document.body.append(el);
   window.scan=(mode)=>{
     v.farmArea=mode==='sul'?'south':'farm';s.day=mode==='gelo'?85:1;
     if(mode==='sul')for(const lot of ValeSul.lots(v))v.buildingLevels[lot.id]=1;
     const omit=mode==='solo'?props:mode==='sem-vasos'?pots:[];
     const ids=new Set(omit.map(p=>p.id));
     const original=FazendaComponentes.atores;
     let drawn=[];
     FazendaComponentes.atores=(...args)=>{
       const list=original(...args);
       drawn=list.map(a=>a.componentId);
       return list;
     };
     try{
       if(mode==='fundo')Mundo.localMap(el,s);
       else Mundo.farmMap(el,s,ids);
     }finally{FazendaComponentes.atores=original}
     return {drawn,lots:ValeSul.lots(v).filter(l=>l.built).map(l=>l.name)};
   };
   scan('sede');
   window.checkMovable=()=>{
     // Só no perfil isolado. Guarda a posição inicial e restaura a peça antes da próxima.
     const db=FazendaComponentes,checks=[];
     for(const p of props.filter(p=>db.editavel(p)&&(p.plant||p.tipo==='barril'||p.camada))){
       const {id,x,y,pe}=p;
       const others=p.camada?new Set(props.filter(o=>o!==p).map(o=>o.id)):undefined;
       let dx=p.cx,dy=pe-10-y;
       if(p.rails){dx=p.rails[0][0];dy=p.rails[0][1]-10;}
       if(p.camada&&!p.rails){
         // Procura o interior do contorno, inclusive nas margens côncavas.
         search:for(let j=1;j<p.h;j+=2)for(let i=1;i<p.w;i+=2){
           if([0,-2,2].every(d=>db.pecaNoMapa(x+i+d,y+j,others)?.id===id)){dx=i;dy=j;break search;}
         }
       }
       const test={id,editable:db.editavel(p),picked:db.pecaNoMapa(x+dx,y+dy,others)?.id===id};
       try{
         const targetX=Math.min(711,1500-p.w),targetY=Math.min(491,1000-p.h);
         test.moved=db.editar(id,{x:targetX,y:targetY})&&p.x===targetX&&p.pe===targetY+pe-y
           &&db.pecaNoMapa(targetX+dx,targetY+dy,others)?.id===id;
         test.hidden=db.editar(id,{x,y,removida:true})&&!scan('sede').drawn.includes(id);
       }finally{test.restored=db.editar(id,null)&&p.x===x&&p.y===y&&p.pe===pe;}
       checks.push(test);
     }
     return checks;
   };
   return {props:props.map(({id,x,y,w,h,pe,tipo,plant,fixed})=>({id,x,y,w,h,pe,tipo,plant,fixed})),pots:pots.map(p=>p.id)};
 })()`);
 assert.equal(data.pots.length,5);await sleep(1150);
 const captions={};
 async function view(key,mode,label,x=0,y=0,width=1500,height=1000,scale=1){
   const details=await evaluate('scan('+JSON.stringify(mode)+')');
   await sleep(90);
   const {data:bytes}=await c('Page.captureScreenshot',{format:'webp',quality:95,clip:{x,y,width,height,scale}});
   fs.writeFileSync(path.join(dir,key+'.webp'),Buffer.from(bytes,'base64'));
   if(['sede','fundo','inverno'].includes(key)){
     const pic=await c('Page.captureScreenshot',{format:'png',clip:{x,y,width,height,scale}});
     fs.writeFileSync(path.join(out,'camadas',key+'.png'),Buffer.from(pic.data,'base64'));
   }
   captions[key+'.webp']=label;
   console.log(key,details.drawn.length);
   return details;
 }
 const whole=await view('sede','sede','Sede · mapa completo');
 assert.equal(whole.drawn.length,new Set(whole.drawn).size);
 assert.deepEqual(whole.drawn.slice().sort(),data.props.map(p=>p.id).sort());
 for(const id of data.pots)assert.equal(whole.drawn.filter(k=>k===id).length,1,id);
 const bare=await view('solo','solo','Sede · catálogo de peças oculto');
 assert.equal(bare.drawn.length,0);
 await view('fundo','fundo','Sede · somente o chão composto, sem os atores da cena');
 await view('mina','sede','Norte · portal, barril e quadro da mina',178,20,496,278,2);
 const box=[848,130,428,260,3];
 await view('jardim','sede','Varanda e estufa · jardim completo',...box);
 const hidden=await view('sem-vasos','sem-vasos','Mesmo jardim · sem os quatro vasos da estufa e o barril da frente',...box);
 assert.deepEqual(whole.drawn.filter(id=>!data.pots.includes(id)),hidden.drawn);
 await view('inverno','gelo','Varanda e estufa · Gelo',...box);
 await view('pomar','sede','Pomar, fonte e pasto',115,250,485,530,2);
 await view('oficinas','sede','Correio, banca, mural, remessas e oficinas',850,313,415,214,3);
 await view('abrigos','sede','Abrigos e produção',419,572,558,258,2);
 await view('cais','sede','Cais e lago',915,441,467,474,2);
 const edits=await evaluate('checkMovable()');
 console.log('Peças testadas no editor',edits.length);
 assert.deepEqual(edits.filter(t=>!(t.editable&&t.picked&&t.moved&&t.hidden&&t.restored)),[]);
 await evaluate("scan('sul')");await sleep(300);
 const south=await view('sul','sul','Vale Sul · dez lotes e caminhos',0,0,1024,576,1.5);
 fs.writeFileSync(path.join(dir,'indice.json'),JSON.stringify(captions,null,2));
 fs.writeFileSync(path.join(dir,'componentes.json'),JSON.stringify({...data,edits,drawn:whole.drawn,south:south.lots},null,2));
 assert.deepEqual(errors,[]);
};
