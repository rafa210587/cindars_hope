'use strict';
(()=>{
 function ilha(id,w=13,h=13){
   return {id,nome:'Ilha sem nome',tema:'correio',w,h,piso:'.'.repeat(w*h),custo:{fibra:0,cristal:0,moedas:0},objetos:[]};
 }
 function vazio(){
   return {versao:11,id:'projeto_'+Date.now().toString(36),titulo:'Sem título',protagonista:'Viajante',abertura:'A viagem começa.',
     inicio:{mapa:'ilha1',i:0},precos:{compra:{fibra:3,cristal:4},venda:{fibra:1,cristal:2}},mapas:[ilha('ilha1')],
     identidade:{serie:'Expedição',lema:'Uma nova aventura',prologo:'Prólogo',chamada:'Começar',cor:'#be4631'},medidas:{},elenco:{}};
 }
 function gerar(w,h,forma,seed){
   if(![w,h].every(v=>Number.isInteger(v)&&v>=5&&v<=64)||!Number.isInteger(seed))throw Error('Use dimensões inteiras de 5 a 64 e uma semente inteira.');
   let n=seed|0;
   const sorte=()=>((n=Math.imul(1664525,n)+1013904223|0)>>>0)/4294967296;
   const borda=Array.from({length:10},()=>.76+sorte()*.24);
   return Array.from({length:w*h},(_,i)=>{
    const x=((i%w)+.5)/w*2-1,y=(Math.floor(i/w)+.5)/h*2-1;
    const a=(Math.atan2(y,x)+Math.PI)*5/Math.PI;
    const t=a%1,r=borda[Math.floor(a)%10]*(1-t)+borda[Math.ceil(a)%10]*t;
    if(forma==='losango'&&Math.abs(x)+Math.abs(y)>1||forma==='natural'&&Math.hypot(x,y)>r||forma==='oval'&&Math.hypot(x,y)>1)return '~';
    if(forma==='natural')return Math.abs(x)<1.1/w||Math.abs(y)<1.1/h?'p':sorte()<.18?'f':'.';
    return '.';
   }).join('');
 }
 function alterar(p,i,w,h,forma,seed){
   const m=p.mapas[i],piso=Array.from(gerar(w,h,forma,seed));
   const indice=n=>Math.floor(n/m.w)*w+n%m.w;
   if(forma==='manter')for(let y=0;y<Math.min(m.h,h);y++)for(let x=0;x<Math.min(m.w,w);x++)piso[y*w+x]=m.piso[y*m.w+x];
   const pontos=[...m.objetos,...(i===0?[p.inicio]:[])];
   if(pontos.some(o=>o.i%m.w>=w||Math.floor(o.i/m.w)>=h))throw Error('Mova as peças ou o início antes de recortar o mapa.');
   for(const o of pontos){o.i=indice(o.i);if('~#'.includes(piso[o.i]))piso[o.i]='.';}
   Object.assign(m,{w,h,piso:piso.join('')});
 }
 function peca(tipo,id,i){
   const nome={peca:'Peça',arvore:'Árvore',moinho:'Moinho',correio:'Correio',porto:'Porto',farol:'Farol',pessoa:'Destinatário',fibra:'Fibra',cristal:'Cristal',mercado:'Mercado'}[tipo];
   if(!nome)throw Error('Tipo inválido.');
   const o={id,tipo,nome,i,texto:tipo==='arvore'?'':nome};
   if(tipo==='moinho')Object.assign(o,{inicial:0,meta:1,dica:'Gire a vela.',liga:''});
   if(['fibra','cristal'].includes(tipo))o.quantidade=1;
   const escolhas=['a','b'].map((id,i)=>({id,nome:'Opção '+(i+1),texto:'Resultado '+(i+1)}));
   if(tipo==='farol')o.finais=escolhas.map(r=>({id:r.id,nome:r.nome,titulo:r.nome,texto:r.texto}));
   if(tipo==='pessoa')Object.assign(o,{carta:'Carta',respostas:escolhas.map(r=>({...r,efeito:'moedas',quantidade:1,eco:r.texto}))});
   return o;
 }
 function editar({p,raiz,el,btn,mudar,mapa,aviso}){
   const m=mapa(),i=p.mapas.indexOf(m);
   const caixa=el(raiz,'details','');el(caixa,'summary','Dimensões e geração de terreno');
   const linha=el(caixa,'div','');linha.className='pares';
   function numero(t,id,v){
     const a=el(el(linha,'label',t),'input','');Object.assign(a,{id,type:'number',value:v});return a;
   }
   const w=numero('Colunas','colunas',m.w),h=numero('Linhas','linhas',m.h),seed=numero('Semente','semente',1);
   const f=el(el(linha,'label','Forma'),'select','');f.id='forma';
   for(const [k,t] of Object.entries({manter:'Preservar',plano:'Retângulo',oval:'Oval',natural:'Costa natural',losango:'Losango'}))f.add(new Option(t,k));
   btn(caixa,'Aplicar dimensões e forma',()=>mudar(()=>alterar(p,i,w.valueAsNumber,h.valueAsNumber,f.value,seed.valueAsNumber))).id='gerar';
   el(caixa,'p','Preservar mantém a pintura. As outras formas redesenham o terreno e conservam as peças.');
   const a=el(el(caixa,'label','Pintura por linhas · . p f = # ~'),'textarea','');
   a.id='planta';a.spellcheck=false;a.wrap='off';a.value=m.piso.match(new RegExp('.{'+m.w+'}','g')).join('\n');
   btn(caixa,'Pintar planta',()=>{
     const linhas=a.value.trim().split(/\r?\n/);
     if(linhas.length!==m.h||linhas.some(l=>l.length!==m.w||/[^.pf=#~]/.test(l)))return aviso('Confira os símbolos e as dimensões da planta.',true);
     mudar(()=>{m.piso=linhas.join('')});
   }).id='pintar';
 }
 const api={vazio,ilha,gerar,alterar,peca,editar};
 if(typeof module==='undefined')globalThis.Mapas20=api;else module.exports=api;
})();
