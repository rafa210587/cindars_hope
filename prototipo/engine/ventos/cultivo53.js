'use strict';
(()=>{
 const ok=(a,t)=>{if(!a)throw Error('Canteiros · '+t)};
 const pagina=(p,id)=>p.atlas50?.paginas?.[id];
 const atlas=()=>typeof module==='undefined'?Atlas50:require('./atlas50');
 const inteiro=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
 function validar(p){
   const a=p.cultivo53;
   ok(a&&p.mapas.some(m=>m.id===a.mapa),'escolha o mapa.');
   ok(Array.isArray(a.pontos)&&a.pontos.length<=200&&a.pontos.every(v=>Array.isArray(v)&&v.length===2&&inteiro(v[0],1499)&&inteiro(v[1],999)),'posição dos canteiros fora da planta.');
   ok(new Set(a.pontos.map(v=>v.join(','))).size===a.pontos.length,'pontos repetidos.');
   ok(inteiro(a.iniciais,a.pontos.length),'quantidade inicial maior que a grade.');
   ok(typeof a.folha==='string'&&Object.hasOwn(p.atlas50?.paginas||{},a.folha),'escolha uma página do atlas.');
   const {w,h}=atlas().imagem(pagina(p,a.folha));
   ok(w%5===0&&inteiro(a.altura,256)&&a.altura>0&&h%a.altura===0,'a folha deve ter cinco colunas e linhas completas.');
   ok(Array.isArray(a.linhas)&&a.linhas.length<=h/a.altura&&a.linhas.every(v=>Array.isArray(v)&&v.length===2&&typeof v[0]==='string'&&(!v[0]||p.vida50?.cultivos.some(c=>c.id===v[0]))&&inteiro(v[1],a.altura)),'confira a lista de sementes e o ajuste de altura.');
   ok(Array.isArray(a.vinculos)&&a.vinculos.length<=256&&a.vinculos.every(v=>inteiro(v,a.linhas.length)),'vínculo do RPG fora da folha.');
 }
 const estagio=(idade,dias)=>idade<=0?0:idade>=dias?4:Math.min(3,Math.ceil(3*idade/dias));
 function ler(p,m,s){
   const a=p.cultivo53;if(!a||m.id!==a.mapa)return [];
   const v=s?.vida50,r=s?.rpg50,d=s?.dia||1;
   const lista=a.pontos.map(([x,y],i)=>({x,y,placa:i===0,linha:-1,etapa:0,ativa:i<a.iniciais,rega:false,arada:false}));
   function planta(i,linha,idade,dias,rega){
     if(!lista[i])return;
     Object.assign(lista[i],{linha,ativa:true,arada:true,rega,etapa:estagio(idade,dias)});
   }
   const originais=v?.canteiros52||[];
   for(const [i,b] of originais.entries()){
     if(!lista[i]||b.zone==='glass'||b.zone==='free')continue;
     const rega=!!b.watered&&b.ultimoDia>=d;
     Object.assign(lista[i],{ativa:true,arada:!!b.tilled,rega,fert:b.fert});
     const c=p.vida50.cultivos.find(c=>c.id===b.seed);if(!c)continue;
     const idade=b.age+(b.watered&&b.ultimoDia<d?1:0)+(b.progress||0)/100;
     planta(i,a.linhas.findIndex(l=>l[0]===c.id),idade,c.dias,rega);
   }
   let j=0;
   function proximo(){
     while(lista[j]&&(originais[j]?.seed||lista[j].linha!==-1))j++;
     return j++;
   }
   for(const b of r?.plantas||[]){
     const c=p.rpg50.cultivos[b.id-1];if(!c)continue;
     const delta=Math.max(0,d-b.dia),idade=b.progresso+(r.irrigado?delta:delta?b.agua:0);
     planta(proximo(),(a.vinculos[b.id-1]||0)-1,idade,c.dias,!!r.irrigado||(!delta&&!!b.agua));
   }
   for(const [id,b] of Object.entries(v?.plantas||{})){
     if(!m.objetos.some(o=>o.id===id))continue;
     const c=p.vida50.cultivos.find(c=>c.fruto===b.fruto);if(!c)continue;
     planta(proximo(),a.linhas.findIndex(l=>l[0]===c.id),d-b.dia+c.dias,c.dias,false);
   }
   return lista.filter(b=>b.ativa);
 }
 const cores=[['#392216','#4c2c19','#60351b','#713f20','#804922','#915427','#9f602d','#af7036','#c18142','#d79751','#eab372'],
   ['#251c1a','#30211e','#39251d','#47291e','#53321f','#603c26','#70492d','#805739','#927050','#a6815f','#bc9f7e']];
 const telas=new Map(),cache=new WeakMap();
 function sulco(b){
   const variacao=(Math.floor(b.x/32)+Math.floor(b.y/24))&3;
   const chave=variacao+(b.arada?4:0)+(b.rega?8:0);
   if(telas.has(chave))return telas.get(chave);
   const cv=document.createElement('canvas');cv.width=34;cv.height=24;
   const g=cv.getContext('2d'),paleta=cores[b.rega?1:0];
   let seed=63+variacao;
   const proximo=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const ponto=(x,y,n,w=1)=>{g.fillStyle=paleta[Math.max(0,Math.min(10,Math.round(n)))];g.fillRect(17+x,12+y,w,1)};
   for(let y=-10;y<=10;y++)for(let x=-16;x<=15;x++){
     const a=Math.abs(x+.5),h=Math.abs(y),z=Math.max(a-15,h-9,a*.6+h-16)+proximo()*1.4;
     if(z>1)continue;
     const onda=Math.round(.65*Math.sin(x*.21+variacao));
     let n=4.7-y*.13+(proximo()-.5)*1.8+Math.sin(.62*x+y)*.41;
     n+=b.arada?[1,2,1,-1,-3,-1][(y+onda+15)%6]:Math.sin(x*.31+y*.47)*.45-.9;
     if(z>-.5)n-=y<0?1:b.arada?2.8:1.5;else if(!b.arada&&y< -6)n++;
     ponto(x,y,n);
     if(z< -2&&proximo()<.045){
       const w=1+Math.floor(proximo()*3);ponto(x,y,n-2.5,w+1);ponto(x,y-1,n+.5,w);if(w>1)ponto(x,y-1,n+2.5);
     }
   }
   telas.set(chave,cv);return cv;
 }
 function textura(p,a){
   const src=pagina(p,a.folha);
   let img=cache.get(a);
   if(!img||img.src!==src){img=new Image();img.src=src;cache.set(a,img)}
   return img;
 }
 function desenhar(ctx,p,m,s,t=0){
   const lista=ler(p,m,s);if(!lista.length)return;
   const a=p.cultivo53,img=textura(p,a);
   ctx.save();ctx.imageSmoothingEnabled=false;
   for(const b of lista){
     const {x,y}=b;
     ctx.drawImage(sulco(b),x-17,y-12);
     const ponto=(u,v,cor,w=1,h=1)=>{ctx.fillStyle=cor;ctx.fillRect(x+u,y+v,w,h)};
     if(!b.arada&&b.placa){
       ponto(-18,-10,'#432818',4,12);ponto(-17,-10,'#d89042',2,10);ponto(-21,-16,'#452917',11,8);
       ponto(-20,-15,'#e4ad62',9,6);ponto(-19,-14,'#52721b',3,2);ponto(-16,-13,'#406121',1,3);ponto(-15,-14,'#719424',3,2);
     }
     if(b.fert)for(const [u,v] of [[-10,-4],[10,2],[5,-6],[-7,5],[3,6]])ponto(u,v,'#cea568',2);
     if(b.linha>=0&&!b.etapa)for(const [u,v] of [[-6,-2],[1,1],[6,-2]]){
       ponto(u-1,v,'#341a12',4,2);ponto(u,v-1,'#d28c3c',2,2);ponto(u,v-1,'#ffe596');
     }
     if(b.rega)for(let i=0;i<3;i++){
       const brilho=Math.sin(t*3+x+y+i),u=i*8-10,v=i===1?-5:5;
       ponto(u,v,'#445151',5);ponto(u+1,v,brilho>.7?'#fee8be':'#809493',brilho>.3?3:1);
     }
   }
   if(img.complete&&img.naturalWidth){
     const w=img.naturalWidth/5,h=a.altura;
     for(const b of lista)if(b.linha>=0){
       const ajustar=b.etapa===2?a.linhas[b.linha][1]:0;
       ctx.drawImage(img,b.etapa*w,b.linha*h,w,h,b.x-Math.floor(w/2),b.y-h+4+ajustar,w,h);
     }
   }
   ctx.restore();
 }
 function editar({p,raiz,mudar,el,btn,aviso}){
   const d=el(raiz,'details','');el(d,'summary','Canteiros e crescimento');
   const a=p.cultivo53||{},mapas=p.mapas;
   const controle=(tag,t,id)=>{const e=el(el(d,'label',t),tag,'');e.id='canteiros53-'+id;return e};
   const mapa=controle('select','Terreno','mapa'),folha=controle('select','Folha do atlas · cinco colunas','folha');
   for(const m of mapas)mapa.add(new Option(m.nome,m.id));
   if(a.mapa)mapa.value=a.mapa;
   for(const k of Object.keys(p.atlas50?.paginas||{}))folha.add(new Option(k,k));
   if(a.folha)folha.value=a.folha;
   const altura=controle('input','Altura de cada quadro','altura');altura.type='number';altura.value=a.altura||36;
   const ini=controle('input','Canteiros iniciais','iniciais');ini.type='number';ini.value=a.iniciais??0;
   const pontos=controle('textarea','Um canteiro por linha · X e Y','pontos');
   pontos.value=(a.pontos||[]).map(v=>v.join(' ')).join('\n');
   const cv=el(d,'canvas','');cv.width=750;cv.height=500;cv.style.cssText='width:100%;image-rendering:pixelated;cursor:crosshair';
   el(d,'p','Clique na planta para adicionar um canteiro. Clique outra vez no ponto para remover. A ordem segue o plantio. Os pontos após o limite inicial aparecem quando ocupados.');
   const lerPontos=()=>pontos.value.split(/\r?\n/).filter(v=>v.trim()).map(l=>l.trim().split(/\s+/).map(Number));
   function previa(){
     const g=cv.getContext('2d');g.fillStyle='#54793b';g.fillRect(0,0,750,500);
     g.save();g.scale(.5,.5);
     const m=mapas.find(m=>m.id===mapa.value);
     if(p.chao53?.[mapa.value]&&globalThis.Chao53)Chao53.desenhar(g,p,m,0);
     for(const [i,[x,y]] of lerPontos().entries()){
       g.fillStyle=i<+ini.value?'#5d351f':'#baa467';g.fillRect(x-16,y-11,32,22);g.strokeStyle='#ffdea4';g.lineWidth=2;g.strokeRect(x-16,y-11,32,22);
     }
     g.restore();
   }
   cv.onclick=e=>{
     const r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)*1500/r.width),y=Math.floor((e.clientY-r.top)*1000/r.height);
     const t=lerPontos(),i=t.findIndex(([u,v])=>Math.abs(x-u)<=16&&Math.abs(y-v)<=11);
     if(i<0){if(+ini.value===t.length)ini.value=t.length+1;t.push([x,y])}
     else{t.splice(i,1);if(i<+ini.value)ini.value=+ini.value-1}
     pontos.value=t.map(p=>p.join(' ')).join('\n');previa();
   };
   d.ontoggle=()=>{if(d.open)previa()};mapa.onchange=pontos.oninput=ini.oninput=previa;
   const lista=el(d,'div',''),vinculos=el(d,'div','');
   const linhas=[],ids=[];
   function atualizar(){
     lista.replaceChildren();vinculos.replaceChildren();linhas.length=ids.length=0;
     if(!folha.value||+altura.value<=0)return;
     const {h}=atlas().imagem(pagina(p,folha.value));
     const n=h/+altura.value;if(!Number.isInteger(n)||n>256)return;
     for(let i=0;i<n;i++){
       const linha=el(lista,'div','');linha.className='pares';
       const sel=el(el(linha,'label','Linha '+(i+1)),'select','');sel.id='semente53-'+i;sel.add(new Option('Sem vínculo',''));
       for(const c of p.vida50?.cultivos||[])sel.add(new Option(c.nome,c.id));
       const ajustar=el(el(linha,'label','Ajuste vertical do 3º quadro'),'input','');ajustar.id='ajuste53-'+i;ajustar.type='number';ajustar.min=0;
       sel.value=a.linhas?.[i]?.[0]||'';ajustar.value=a.linhas?.[i]?.[1]||0;
       linhas.push([sel,ajustar]);
     }
     for(const [i,c] of (p.rpg50?.cultivos||[]).entries()){
       const sel=el(el(vinculos,'label','RPG · '+c.nome),'select','');sel.id='rpg-cultivo53-'+i;sel.add(new Option('Sem vínculo','0'));
       for(let j=1;j<=n;j++)sel.add(new Option('Linha '+j,j));
       sel.value=a.vinculos?.[i]||0;ids.push(sel);
     }
   }
   folha.onchange=altura.onchange=atualizar;atualizar();
   btn(d,'Aplicar plantação',()=>{
     if(!folha.value){aviso('Importe a folha em Atlas.',true);return}
     mudar(()=>{p.cultivo53={mapa:mapa.value,folha:folha.value,altura:+altura.value,iniciais:+ini.value,pontos:lerPontos(),linhas:linhas.map(([s,n])=>[s.value,+n.value]),vinculos:ids.map(s=>+s.value)};validar(p)});
   }).id='canteiros53-aplicar';
   if(a.mapa)btn(d,'Retirar plantação',()=>mudar(()=>{delete p.cultivo53}));
 }
 const api={validar,editar,desenhar,ler,estagio};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Cultivo53=api;
})();
