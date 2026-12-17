'use strict';
// Seed e composição fixas durante a expedição. Cada primeira visita grava dados simples no comando.
(()=>{
 const w=15,h=11,total=w*h,entrada=1+w,saida=total-2-w;
 const padrao=portal=>({portal,niveis:20,semente:217,intervaloChefe:5,ataque:18,vitalidade:120,recurso:'Minério'});
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 function exigir(ok,msg='Comando de caverna inválido.'){if(!ok)throw Error(msg)}
 function validar(p){
   const a=p.profundezas50;
   exigir(a&&p.mapas.some(m=>m.objetos.some(o=>o.id===a.portal&&o.tipo!=='arvore')),'Selecione uma entrada válida para a caverna.');
   for(const e of p.vida50?.inimigos||[])exigir(e.hp>0&&e.dano>=0&&e.defesa>=0&&e.xp>=0&&[0,1].includes(e.chefe),'Confira os atributos de '+e.nome+'.');
   exigir(int(a.niveis,1,120)&&int(a.semente,1,2147483646)&&int(a.intervaloChefe,1,120)&&int(a.ataque,1,9999)&&int(a.vitalidade,1,99999)&&typeof a.recurso==='string'&&a.recurso.trim()&&a.recurso.length<=60&&!/[<>]/.test(a.recurso),'Confira os níveis, combate e recurso da caverna.');
 }
 function iniciar(p,s){
   const a=p.profundezas50;
   s.profundezas50={semente:a.semente,visitas:{},nivel:0,maximo:0,abates:0,vida:a.vitalidade,minerado:0,xp:0,chefes:0,derrotas:0,concluida:false};
 }
 function hash(v){
   const str=JSON.stringify(v);let r=2166136261;
   for(let i=0;i<str.length;i++)r=Math.imul(r^str.charCodeAt(i),16777619);
   return (r>>>0).toString(16).padStart(8,'0');
 }
 function densidade(n,seed){
   const min=Math.min(44,16+Math.floor(n/12)),max=Math.min(44,32+Math.floor(n/8));
   return min+seed%(max-min+1);
 }
 function vizinhos(i){return [i-w,i+w,...(i%w?[i-1]:[]),...(i%w===w-1?[]:[i+1])].filter(j=>j>=0&&j<total)}
 function caminhos(piso,i){
   const d=new Map([[i,0]]);
   for(const j of d.keys())for(const k of vizinhos(j))if(piso[k]==='.'&&!d.has(k))d.set(k,d.get(j)+1);
   return d;
 }
 function faixa(p,n){
   const a=p.profundezas50;
   return n%a.intervaloChefe===0||n===a.niveis;
 }
 function catalogo(p,n,chefe){
   const lista=(p.vida50?.inimigos||[]).filter(i=>!!i.chefe===chefe);
   const f=1+Math.floor((n-1)/p.profundezas50.intervaloChefe);
   const proximos=lista.filter(i=>i.faixa===f);
   return proximos.length?proximos:lista.length?lista:[{id:chefe?'guardiao':'vigia',nome:chefe?'Guardião':'Vigia',hp:(chefe?45:10)+n,dano:chefe?6:2,defesa:Math.floor(n/8),xp:chefe?25:3,chefe:chefe?1:0}];
 }
 const seedNivel=(seed,n)=>(Math.imul(seed,2654435761)^Math.imul(n,2246822519))>>>0;
 function gerar(p,semente,n){
   const seed=seedNivel(semente,n);let estado=seed;
   function tirar(l){estado=(Math.imul(estado,1664525)+1013904223)>>>0;return Math.floor(estado/4294967296*l)}
   const piso=Array.from({length:total},(_,i)=>i<w||i>=total-w||i%w===0||i%w===w-1?'#':'.');
   let livres=(w-2)*(h-2);
   for(let k=0;k<38;k++){
     const i=tirar(total);
     if(i===entrada||i===saida||piso[i]==='#')continue;
     piso[i]='#';
     if(caminhos(piso,entrada).size!==livres-1)piso[i]='.';else livres--;
   }
   const ids=[...caminhos(piso,entrada).keys()].filter(i=>i!==entrada&&i!==saida);
   const celula=()=>ids.splice(tirar(ids.length),1)[0];
   const chefe=faixa(p,n),comuns=catalogo(p,n,false),chefes=catalogo(p,n,true);
   const inimigos=Array.from({length:densidade(n,seed)},(_,j)=>{
     const tabela=chefe&&!j?chefes:comuns,f=tabela[tirar(tabela.length)];
     return {id:'e'+n+'_'+j,tipo:f.id,i:celula(),hp:f.hp};
   });
   const recursos=Array.from({length:4+tirar(7)},(_,j)=>({id:'r'+n+'_'+j,i:celula(),tipo:p.profundezas50.recurso,quantidade:1+tirar(3)}));
   const layout=piso.join('');
   return {seed,piso:layout,entrada,saida,inimigos,recursos,layoutHash:hash(layout),contentHash:hash([seed,inimigos,recursos])};
 }
 function conferir(p,q,semente,n){
   const seed=seedNivel(semente,n);
   exigir(q&&q.seed===seed&&typeof q.piso==='string'&&q.piso.length===total&&/^[.#]+$/.test(q.piso)&&q.entrada===entrada&&q.saida===saida&&q.piso[entrada]==='.'&&Array.isArray(q.inimigos)&&q.inimigos.length===densidade(n,seed)&&Array.isArray(q.recursos)&&int(q.recursos.length,4,10),'Andar incompatível.');
   const d=caminhos(q.piso,entrada),ocupados=new Set([entrada,saida]);
   exigir(d.has(saida)&&d.size===q.piso.split('.').length-1&&q.layoutHash===hash(q.piso)&&q.contentHash===hash([seed,q.inimigos,q.recursos]),'Snapshot da caverna danificado.');
   for(const o of [...q.inimigos,...q.recursos]){
     exigir(o&&d.has(o.i)&&!ocupados.has(o.i),'Posição de caverna inválida.');ocupados.add(o.i);
   }
   q.inimigos.forEach((e,j)=>exigir(e.id==='e'+n+'_'+j&&catalogo(p,n,j===0&&faixa(p,n)).some(i=>i.id===e.tipo&&i.hp===e.hp)));
   q.recursos.forEach((o,j)=>exigir(o.id==='r'+n+'_'+j&&o.tipo===p.profundezas50.recurso&&int(o.quantidade,1,3)));
 }
 function opcoes(p,s,o,lista){
   if(!s.final&&o.id===p.profundezas50.portal)lista.push({id:'profundezas50',nome:'Explorar',detalhe:'',bloqueio:''});
 }
 function agir(p,s,cmd){
   const a=p.profundezas50,r=s.profundezas50;
   exigir(cmd.tipo==='profundezas50'&&cmd.objeto===a.portal&&!s.final);
   function visitar(n){
     const nova=!r.visitas[n];
     if(nova){
       const esperado=gerar(p,r.semente,n),q=cmd.quadro??esperado;
       if(cmd.quadro)exigir(JSON.stringify(esperado)===JSON.stringify(q),'Snapshot divergente da expedição.');
       conferir(p,q,r.semente,n);
       if(!cmd.quadro)cmd.quadro=q;
       r.visitas[n]={...structuredClone(q),chefe:faixa(p,n),pos:entrada};
     }else exigir(cmd.quadro===undefined);
     r.nivel=n;r.maximo=Math.max(n,r.maximo);
     return (nova?'Descoberta':'Retorno')+' · andar '+n+'.';
   }
   if(cmd.acao==='entrar'){
     if(r.nivel){exigir(cmd.quadro===undefined);return 'Retomada · andar '+r.nivel+'.'}
     return visitar(1);
   }
   const q=r.visitas[r.nivel];
   exigir(q);
   if(cmd.acao==='descer'){
     exigir(r.nivel<a.niveis,'Último andar.');
     exigir(!faixa(p,r.nivel)||q.inimigos[0].hp<=0,'Vença o guardião para descer.');
     return visitar(r.nivel+1);
   }
   exigir(cmd.quadro===undefined);
   if(cmd.acao==='subir'){exigir(r.nivel>1,'Use a saída para retornar.');return visitar(r.nivel-1)}
   if(cmd.acao==='sair'){r.nivel=0;r.vida=a.vitalidade;return 'Descansou à entrada da caverna.'}
   const dist=caminhos(q.piso,q.pos);
   function escolher(lista){
     const alvo=cmd.i===undefined?lista.sort((a,b)=>dist.get(a.i)-dist.get(b.i))[0]:lista.find(o=>o.i===cmd.i);
     exigir(alvo&&dist.has(alvo.i),'Alvo indisponível.');
     q.pos=alvo.i;return alvo;
   }
   if(cmd.acao==='andar'){
     exigir(dist.has(cmd.i));q.pos=cmd.i;return 'Galeria explorada.';
   }
   if(cmd.acao==='minerar'){
     const o=escolher(q.recursos.filter(v=>v.quantidade>0)),qtd=o.quantidade;
     if(s.vida50&&p.vida50?.itens?.some(i=>i.id===a.recurso))s.vida50.bolsa[a.recurso]=(s.vida50.bolsa[a.recurso]||0)+qtd;
     r.minerado+=qtd;o.quantidade=0;return a.recurso+' +'+qtd+'.';
   }
   exigir(cmd.acao==='atacar');
   const e=escolher(q.inimigos.filter(v=>v.hp>0)),chefe=e===q.inimigos[0]&&faixa(p,r.nivel),f=catalogo(p,r.nivel,chefe).find(i=>i.id===e.tipo);
   e.hp=Math.max(0,e.hp-Math.max(1,a.ataque-f.defesa));
   if(!e.hp){
     r.abates++;r.xp+=f.xp;if(s.vida50)s.vida50.xp+=f.xp;
     if(chefe){r.chefes++;if(r.nivel===a.niveis)r.concluida=true}
     return (r.concluida&&chefe?'Expedição concluída! ':'')+f.nome+' derrotado · +'+f.xp+' XP.';
   }
   r.vida-=f.dano;
   if(r.vida<=0){
     const prox=r.semente%2147483646+1;
     r.semente=prox;r.visitas={};r.nivel=0;r.vida=a.vitalidade;r.derrotas++;s.dia++;
     return 'Derrota. Novo dia e nova expedição.';
   }
   return f.nome+' · '+e.hp+' PV. Contra-ataque −'+f.dano+' PV.';
 }
 function desenhar(g,r,n){
   const q=r.visitas[n],x=i=>240+(i%w-Math.floor(i/w))*18,y=i=>34+(i%w+Math.floor(i/w))*9;
   g.fillStyle='#130f1e';g.fillRect(0,0,550,290);
   const linha=(x,y,c)=>{g.fillStyle=c;g.beginPath();g.moveTo(x-18,y);g.lineTo(x,y-9);g.lineTo(x+18,y);g.lineTo(x,y+9);g.closePath();g.fill()};
   const bioma=['#655067','#35685c','#49768b','#893e34','#755e4c','#463a69'][Math.floor((n-1)/5)%6];
   for(let i=0;i<total;i++){
     const X=x(i),Y=y(i);
     linha(X,Y+5,'#241e34');linha(X,Y,'#352d42');
     if(q.piso[i]==='#'){
       for(let z=1;z<=10;z++)linha(X,Y-z,'#201a32');
       linha(X,Y-11,'#43384d');
     }else{
       linha(X,Y-1,bioma);
       g.fillStyle='#c7ae9c55';g.fillRect(X-9+i%11,Y-3,3,2);
     }
   }
   for(const o of q.recursos)if(o.quantidade){
     const X=x(o.i),Y=y(o.i);g.fillStyle='#3fc4bd';g.fillRect(X-4,Y-9,8,10);g.fillStyle='#aef6ff';g.fillRect(X-2,Y-13,4,8);
   }
   q.inimigos.forEach((e,j)=>{
     if(!e.hp)return;
     const X=x(e.i),Y=y(e.i);
     g.fillStyle='#552942';g.fillRect(X-6,Y-10,12,12);g.fillStyle='#ef7963';g.fillRect(X-6,Y-10,12,8);
     g.fillStyle='#190f28';g.fillRect(X-3,Y-7,2,3);g.fillRect(X+2,Y-7,2,3);
     if(!j&&q.chefe){g.fillStyle='#ffce64';g.fillRect(X-7,Y-13,14,3);for(let k=-6;k<=6;k+=6)g.fillRect(X+k,Y-17,2,5)}
   });
   for(const k of [entrada,saida]){
     g.fillStyle=k===entrada?'#89ca96':'#ffce64';for(let i=0;i<3;i++)g.fillRect(x(k)-6+i*3,y(k)-2-4*i,12-i*3,3);
   }
   g.fillStyle='#fffae1';g.fillRect(x(q.pos)-4,y(q.pos)-13,8,13);g.fillStyle='#3594d3';g.fillRect(x(q.pos)-5,y(q.pos)-8,10,6);
 }
 function editar({p,raiz,el,btn,campo,mudar,mapa}){
   el(raiz,'h2','Expedições');
   const a=p.profundezas50;
   const locais=p.mapas.flatMap(m=>m.objetos.filter(o=>o.tipo!=='arvore').map(o=>[o.id,m.nome+' · '+o.nome]));
   if(!a){
     if(!locais.length){el(raiz,'p','Crie uma peça para a entrada da caverna.');return}
     const portal=el(raiz,'select','');portal.id='portal50';
     for(const [k,t] of locais)portal.add(new Option(t,k));
     portal.value=mapa().objetos.find(o=>o.tipo!=='arvore')?.id||locais[0][0];
     btn(raiz,'Criar caverna',()=>mudar(()=>p.profundezas50=padrao(portal.value))).id='ativar-caverna50';return;
   }
   campo(raiz,'Entrada',a,'portal',Object.fromEntries(locais));
   const linha=el(raiz,'div','');linha.className='pares';
   const d=el(raiz,'select','');d.id='andar50';
   const cv=el(raiz,'canvas','');cv.width=550;cv.height=290;cv.style.cssText='width:100%;image-rendering:pixelated';
   function previa(){
     const n=Number(d.value),q=gerar(p,a.semente,n);
     desenhar(cv.getContext('2d'),{visitas:{[n]:{...q,chefe:faixa(p,n),pos:entrada}}},n);
   }
   for(const [k,t,min,max] of [['niveis','Andares',1,120],['intervaloChefe','Chefe a cada',1,120],['semente','Semente',1,2147483646],['ataque','Poder de ataque',1,9999],['vitalidade','Vida',1,99999]]){
     const f=campo(linha,t,a,k);f.min=min;f.max=max;f.onchange=()=>mudar(()=>a[k]=f.valueAsNumber);
   }
   campo(raiz,'Recurso · nome ou ID de item',a,'recurso');
   for(let i=1;i<=a.niveis;i++)d.add(new Option('Andar '+i+(faixa(p,i)?' · guardião':''),i));
   d.onchange=previa;previa();
   el(raiz,'p','O terreno e os encontros permanecem durante a expedição. Na derrota, uma nova semente abre galerias diferentes.');
   btn(raiz,'Remover caverna',()=>mudar(()=>delete p.profundezas50));
 }
 function abrir(p,s,o,enviar,fechar){
   if(document.getElementById('profundezas50'))return;
   const d=document.createElement('dialog');d.id='profundezas50';
   d.style.cssText='padding:14px;border:1px solid #987642;background:#171325;color:#fff4d2;border-radius:12px;width:min(670px,96vw);height:fit-content;max-height:97dvh;overflow:auto;margin:auto';
   const add=(tag,pai=d)=>{const a=document.createElement(tag);pai.append(a);return a};
   const titulo=add('strong'),cv=add('canvas'),info=add('div'),texto=add('p'),linha=add('div');
   cv.width=550;cv.height=290;cv.style.cssText='display:block;width:100%;cursor:pointer;image-rendering:pixelated';
   linha.style.cssText='display:flex;gap:6px;flex-wrap:wrap';
   texto.setAttribute('role','status');
   const a=p.profundezas50;
   function sair(){document.removeEventListener('keydown',tecla,true);d.close();d.remove();fechar()}
   function acao(acao,i){
     const cmd={tipo:'profundezas50',objeto:o.id,acao};if(i!==undefined)cmd.i=i;
     try{texto.textContent=enviar(cmd)}catch(e){texto.textContent=e.message;return}
     if(acao==='sair'||s.final){sair();return}
     render();
   }
   function botao(id,label,fn){const b=add('button',linha);b.textContent=label;b.id=id+'50';b.onclick=fn;return b}
   function render(){
     const r=s.profundezas50,n=r.nivel,q=r.visitas[n];linha.replaceChildren();
     if(!q){titulo.textContent='Fim da expedição';cv.hidden=true;cv.style.display='none';info.textContent='';botao('sair','Voltar ao mapa',sair);return}
     titulo.textContent=o.nome+' · '+n+' / '+a.niveis+' · Vida '+r.vida+' · XP '+r.xp;
     info.textContent='Abates '+r.abates+' · '+a.recurso+' '+r.minerado+' · Guardiões '+r.chefes;
     desenhar(cv.getContext('2d'),r,n);
     for(const [id,t] of [['minerar','Extrair'],['atacar','Atacar'],['subir','Subir'],['descer','Descer'],['sair','Sair']]){
       const b=botao(id,t,()=>acao(id));
       b.disabled=(id==='subir'&&n===1)||(id==='descer'&&n===a.niveis)||(id==='minerar'&&!q.recursos.some(v=>v.quantidade))||(id==='atacar'&&!q.inimigos.some(e=>e.hp));
     }
     if(faixa(p,n)&&q.inimigos[0].hp)botao('guardiao','Enfrentar guardião',()=>acao('atacar',q.inimigos[0].i));
   }
   cv.onclick=e=>{
     const b=cv.getBoundingClientRect(),x=((e.clientX-b.left)*550/b.width-240)/18,y=((e.clientY-b.top)*290/b.height-34)/9;
     const c=Math.round((x+y)/2),l=Math.round((y-x)/2),i=c+w*l;
     if(!int(c,0,w-1)||!int(l,0,h-1))return;
     const r=s.profundezas50,q=r.visitas[r.nivel];
     if(!q||q.piso[i]!=='.')return;
     acao(q.inimigos.some(e=>e.i===i&&e.hp)?'atacar':q.recursos.some(v=>v.i===i&&v.quantidade)?'minerar':'andar',i);
   };
   function tecla(e){e.stopPropagation();if(e.key==='Escape'){e.preventDefault();if(s.profundezas50.nivel)acao('sair');else sair()}}
   d.oncancel=e=>{e.preventDefault();if(s.profundezas50.nivel)acao('sair');else sair()};
   document.body.append(d);d.showModal();document.addEventListener('keydown',tecla,true);acao('entrar');
 }
 const api={padrao,validar,editar,iniciar,agir,opcoes,abrir,gerar,densidade,caminhos};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Profundezas50=api;
})();
