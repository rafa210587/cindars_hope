'use strict';
(()=>{
 const exigir=(cond,msg)=>{if(!cond)throw Error('Planta · '+msg)};
 const faixa=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max;
 function validar(m){
   const a=m.planta53;
   exigir(a&&faixa(a.passo,4,96)&&faixa(a.altura,8,100)&&faixa(a.largura,100,2000)&&faixa(a.foco,.1,.9)&&typeof a.camada==='boolean','Confira projeção, escala e câmera.');
 }
 function aplicar(p,m,config,solo,lista,limpar){
   const linhas=solo.trim().split(/\r?\n/),w=linhas[0].length,h=linhas.length;
   exigir(w>=5&&h>=5&&w<=160&&h<=160&&linhas.every(l=>l.length===w&&/^[.pf=#~]+$/.test(l)),'Use linhas iguais de 5 a 160 células.');
   const pos=new Map(),ocupadas=new Set();
   for(const linha of lista.trim().split(/\r?\n/)){
     if(!linha)continue;
     const [id,x,y]=linha.split('\t'),c=Math.round(Number(x)/config.passo),r=Math.round(Number(y)/config.passo),i=c+w*r;
     exigir(x&&y&&c>=0&&c<w&&r>=0&&r<h&&!pos.has(id)&&!ocupadas.has(i)&&!'~#'.includes(linhas[r][c]),'Posição inválida ou repetida · '+id);
     pos.set(id,i);ocupadas.add(i);
   }
   const inicio=p.inicio.mapa===m.id;
   exigir(pos.size===m.objetos.length+Number(inicio)&&(!inicio||pos.has('player'))&&m.objetos.every(o=>pos.has(o.id)),'Preencha uma linha por peça e uma para player no mapa inicial.');
   const fisica=p.fisica30?.[m.id];
   if(w!==m.w||h!==m.h){
     exigir(!fisica||limpar||(!Object.keys(fisica.piso).length&&!Object.keys(fisica.areas).length&&!fisica.elementos.length),'Confirme a substituição da física ao redimensionar.');
     exigir(!m.objetos.some(o=>p.rotinas50?.[o.id]),'Retire as rotinas antes de redimensionar.');
     if(fisica&&limpar)Object.assign(fisica,{piso:{},areas:{},elementos:[]});
   }
   Object.assign(m,{w,h,frontal51:true,planta53:config,piso:linhas.join('')});
   validar(m);
   if(inicio)p.inicio.i=pos.get('player');
   for(const o of m.objetos)o.i=pos.get(o.id);
 }
 function camera(m,w,h,foco,zoom){
   const a=m.planta53,W=m.w*a.passo,H=m.h*a.passo;
   if(!foco){const k=Math.min(w/W,h/H);return {x:(w-W*k)/2,y:(h-H*k)/2,k,sy:1}}
   const k=Math.max(w/W,h/H,Math.round(Math.max(1.12,Math.min(w/a.largura,h/(a.largura*.58)))*2.048*zoom));
   return {k,sy:1,x:Math.round(Math.min(0,Math.max(w-k*W,w/2-k*foco[0]))),y:Math.round(Math.min(0,Math.max(h-k*H,h*a.foco-k*foco[1])))};
 }
 function editar({p,mapa,raiz,el,btn,mudar}){
   const m=mapa(),a=m.planta53||{passo:16,largura:740,altura:28,foco:.54,camada:false};
   el(raiz,'h2','Planta em escala');
   el(raiz,'p','Escolha o tamanho de cada célula na arte. No mapa, use a ferramenta de terreno para pintar paredes e a de mover para reposicionar acessos. A câmera acompanha os pés.');
   function campo(id,nome,tipo,v){
     const e=el(el(raiz,'label',nome),tipo==='textarea'?tipo:'input','');e.id=id+'53';
     if(tipo!=='textarea')e.type=tipo;else{e.rows=6;e.wrap='off';e.spellcheck=false}
     if(tipo==='checkbox')e.checked=v;else e.value=v;return e;
   }
   const passo=campo('passo','Pixels por célula','number',a.passo),largura=campo('largura','Largura de referência','number',a.largura),altura=campo('altura','Altura do herói','number',a.altura),foco=campo('foco','Altura dos pés na tela (%)','number',a.foco*100),camada=campo('camada','Desenhar apenas a arte das camadas e os personagens','checkbox',a.camada);
   const solo=campo('solo','Colisões · ponto para chão, # para barreira','textarea',m.piso.match(new RegExp('.{'+m.w+'}','g')).join('\n'));
   const objetos=(p.inicio.mapa===m.id?[{id:'player',i:p.inicio.i}]:[]).concat(m.objetos);
   const lista=campo('apoios','Acessos · código, X e Y em pixels separados por tabulação','textarea',objetos.map(o=>[o.id,o.i%m.w*a.passo,Math.floor(o.i/m.w)*a.passo].join('\t')).join('\n'));
   const limpar=campo('limpar','Substituir piso, áreas e elementos físicos se mudar o tamanho','checkbox',false);
   btn(raiz,'Aplicar planta em escala',()=>mudar(()=>aplicar(p,m,{passo:+passo.value,largura:+largura.value,altura:+altura.value,foco:+foco.value/100,camada:camada.checked},solo.value,lista.value,limpar.checked))).id='planta53';
 }
 const api={aplicar,validar,camera,editar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Planta53=api;
})();
