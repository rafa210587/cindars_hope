'use strict';
// Seed e composição fixas durante a expedição. Cada primeira visita grava dados simples no comando.
(()=>{
 const w=15,h=11,total=w*h,entrada=1+w,saida=total-2-w;
 const padrao=portal=>({portal,niveis:20,semente:217,intervaloChefe:5,ataque:18,vitalidade:120,recurso:'Minério'});
 const int=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
 function exigir(ok,msg='Comando de caverna inválido.'){if(!ok)throw Error(msg)}
 const batalha=()=>typeof module==='undefined'?Batalha53:require('./batalha53');
 const galerias=()=>typeof module==='undefined'?Galerias52:require('./galerias52');
 function validar(p){
   const a=p.profundezas50;
   exigir(a&&p.mapas.some(m=>m.objetos.some(o=>o.id===a.portal&&o.tipo!=='arvore')),'Selecione uma entrada válida para a caverna.');
   if(a.janela53!==undefined)(typeof module==='undefined'?Janela53:require('./janela53')).validar(p);
   if(a.batalha53!==undefined)batalha().validar(p);
   if(a.torneio52!==undefined||a.livro52||a.galerias52||a.frente52!==undefined)galerias().validar(p);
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
 function caminhos(piso,i,largura=w){
   const d=new Map([[i,0]]);
   for(const j of d.keys())for(const k of (largura===w&&piso.length===total?vizinhos(j):[j-largura,j+largura,...(j%largura?[j-1]:[]),...(j%largura===largura-1?[]:[j+1])]))if(piso[k]==='.'&&!d.has(k))d.set(k,d.get(j)+1);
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
 function expandir(q){
   const W=96,H=64,piso=Array(W*H).fill('#'),mine={cell:16,lamps:[],rail:[]};
   const centro=i=>(i%w)*6+6+(5*Math.floor(i/w)+7)*W;
   let seed=q.seed;
   const sortear=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)%n);
   function sala(c,rx,ry){
     for(let y=-ry;y<=ry;y++)for(let x=-rx;x<=rx;x++)if(x*x*ry*ry+y*y*rx*rx<=(rx*ry)**2)piso[c+x+y*W]='.';
   }
   for(let i=0;i<total;i++)if(q.piso[i]==='.'){
     const c=centro(i);
     sala(c,2+sortear(4),2+sortear(3));
     for(const [j,passo,t] of [[i+1,1,6],[i+w,W,5]])if(q.piso[j]==='.')for(let k=1;k<t;k++)sala(c+k*passo,2,2);
     if(sortear(9)===0)mine.lamps.push([(c%W+.5)*16,(Math.floor(c/W)+.5)*16]);
   }
   const ponto=i=>[(i%W+.5)*16,(Math.floor(i/W)+.5)*16];
   const d=caminhos(q.piso,q.saida);
   let i=q.entrada;
   while(i!==q.saida){mine.rail.push(ponto(centro(i)));i=vizinhos(i).find(j=>d.get(j)===d.get(i)-1)}
   mine.rail.push(ponto(centro(q.saida)));
   return {...q,w:W,h:H,piso:piso.join(''),entrada:centro(q.entrada),saida:centro(q.saida),pos:centro(q.entrada),mine,
     inimigos:q.inimigos.map((e,j)=>({...e,chefe:!j&&q.chefe,i:centro(e.i)})),recursos:q.recursos.map(o=>({...o,i:centro(o.i)}))};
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
 function rodada(p,s){
   const a=p.profundezas50,t=a.torneio52,v=s.vida50;
   const r=v.duelo52?.dia===s.dia?v.duelo52:{dia:s.dia,etapa:0,vida:a.vitalidade};
   const inimigo=p.vida50.inimigos.find(i=>i.id===t.ondas[r.etapa]);
   const bloqueio=(s.dia-1)%112+1!==t.dia?'Volte no dia '+t.dia+' do ano.':!r.vida?'Eliminado.':!inimigo?'Torneio vencido!':'';
   return {r,inimigo,bloqueio};
 }
 function opcoes(p,s,o,lista){
   if(!s.final&&p.profundezas50.torneio52?.sede===o.id)lista.push({id:'profundezas50',nome:'Torneio anual',detalhe:'',bloqueio:rodada(p,s).bloqueio});
   if(!s.final&&o.id===p.profundezas50.portal)lista.push({id:'profundezas50',nome:'Explorar',detalhe:'',bloqueio:''});
 }
 function agir(p,s,cmd){
   const a=p.profundezas50,r=s.profundezas50;
   if(a.torneio52&&cmd.objeto===a.torneio52.sede){
     const {r:j,inimigo:f,bloqueio}=rodada(p,s);
     exigir(cmd.tipo==='profundezas50'&&cmd.acao==='duelar'&&!cmd.quadro&&!s.final&&!r.nivel&&!bloqueio,bloqueio||'Duelo indisponível.');
     const v=s.vida50;v.duelo52=j;
     j.hp=Math.max(0,(j.hp??f.hp)-Math.max(1,a.ataque-f.defesa));
     if(j.hp){
       j.vida=Math.max(0,j.vida-f.dano);
       return f.nome+' contra-atacou · −'+f.dano+' PV.';
     }
     const placar=v.vitorias52??={};placar[f.id]=(placar[f.id]||0)+1;
     j.etapa++;delete j.hp;v.xp+=f.xp;
     return f.nome+' derrotado · +'+f.xp+' XP.';
   }
   exigir(cmd.tipo==='profundezas50'&&cmd.objeto===a.portal&&!s.final);
   function visitar(n){
     const nova=!r.visitas[n];
     const planta=nova&&(!r.derrotas||a.galerias52?.[n])&&galerias().livro(p,n);
     if(nova&&planta){
       exigir(!cmd.quadro);r.visitas[n]=planta;
     }else if(nova){
       const esperado=gerar(p,r.semente,n),q=cmd.quadro??esperado;
       if(cmd.quadro)exigir(JSON.stringify(esperado)===JSON.stringify(q),'Snapshot divergente da expedição.');
       conferir(p,q,r.semente,n);
       if(!cmd.quadro)cmd.quadro=q;
       const copia={...structuredClone(q),chefe:faixa(p,n),pos:entrada};r.visitas[n]=a.frente52?expandir(copia):copia;
     }else exigir(cmd.quadro===undefined);
     if(a.batalha53)batalha().limpar(s);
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
     exigir(!guardiao(q),'Vença o guardião para descer.');
     return visitar(r.nivel+1);
   }
   exigir(cmd.quadro===undefined);
   if(cmd.acao==='subir'){exigir(r.nivel>1,'Use a saída para retornar.');return visitar(r.nivel-1)}
   if(cmd.acao==='sair'){if(a.batalha53)batalha().limpar(s);r.nivel=0;r.vida=a.vitalidade;return 'Descansou à entrada da caverna.'}
   const tempo=a.batalha53&&q.original;
   if(tempo&&['ritmo','guarda','esquiva'].includes(cmd.acao)){
     const msg=batalha().movimento(p,s,q,cmd,caminhos);
     if(r.vida<=0)return derrota();
     return msg;
   }
   const dist=caminhos(q.piso,q.pos,q.w);
   function escolher(lista){
     const alvo=cmd.i===undefined?lista.filter(a=>dist.has(a.i)).sort((a,b)=>dist.get(a.i)-dist.get(b.i))[0]:lista.find(o=>o.i===cmd.i);
     exigir(alvo&&dist.has(alvo.i),'Alvo indisponível.');
     if(!tempo||cmd.acao==='minerar')q.pos=alvo.i;return alvo;
   }
   if(cmd.acao==='andar'){
     exigir(dist.has(cmd.i));q.pos=cmd.i;return 'Galeria explorada.';
   }
   if(cmd.acao==='minerar'){
     const o=escolher(q.recursos.filter(v=>v.quantidade>0)),qtd=o.quantidade;
     const item=o.item||a.recurso;
     if(s.vida50&&p.vida50?.itens?.some(i=>i.id===item))s.vida50.bolsa[item]=(s.vida50.bolsa[item]||0)+qtd;
     if(q.original)q.original.nodes.find(n=>n.id===o.id).remaining=0;
     r.minerado+=qtd;o.quantidade=0;return item+' +'+qtd+'.';
   }
   exigir(cmd.acao==='atacar'||tempo&&['leve','projetil'].includes(cmd.acao));
   const e=escolher(q.inimigos.filter(v=>v.hp>0&&!v.selado)),chefe=q.original?e.chefe:e===q.inimigos[0]&&q.chefe,f=(q.original?p.vida50.inimigos:catalogo(p,r.nivel,chefe)).find(i=>i.id===e.tipo);
   const dano=tempo?batalha().ataque(p,s,q,e,f,cmd,dist):Math.max(1,a.ataque-f.defesa);
   e.hp=Math.max(0,e.hp-dano);
   if(q.original)Object.assign(q.original.enemies.find(n=>n.id===e.id),{hp:e.hp,dead:!e.hp});
   if(!e.hp){
     if(tempo)delete r.luta.alvo;
     r.abates++;r.xp+=f.xp;if(s.vida50)s.vida50.xp+=f.xp;
     if(chefe){
       r.chefes++;
       const proximo=guardiao(q);
       if(proximo?.selado){
         proximo.selado=false;
         q.original.enemies.find(e=>e.id===proximo.id).sealed=false;
       }
       if(!proximo&&r.nivel===a.niveis)r.concluida=true;
     }
     return (r.concluida&&chefe?'Expedição concluída! ':'')+f.nome+' derrotado · +'+f.xp+' XP.';
   }
   if(tempo)return f.nome+' · '+e.hp+' PV. Golpe −'+dano+'.';
   r.vida-=f.dano;
   if(r.vida<=0)return derrota();
   function derrota(){
     if(a.batalha53)batalha().limpar(s);
     const prox=r.semente%2147483646+1;
     r.semente=prox;r.visitas={};r.nivel=0;r.vida=a.vitalidade;r.derrotas++;s.dia++;
     return 'Derrota. Novo dia e nova expedição.';
   }
   return f.nome+' · '+e.hp+' PV. Contra-ataque −'+f.dano+' PV.';
 }
 const guardiao=q=>q.original?q.inimigos.find(e=>e.chefe&&e.hp&&!e.selado)||q.inimigos.find(e=>e.chefe&&e.hp):q.chefe&&q.inimigos[0].hp?q.inimigos[0]:null;
 function desenhar(g,r,n,p){
   if(r.visitas[n].w)return MapaMina52.desenhar(g,r.visitas[n],n,p,performance.now()/1000);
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
 function editar(api){
   const {p,raiz,el,btn,campo,mudar,mapa}=api;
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
     const planta=galerias().livro(p,n);
     const andar=planta||{...q,chefe:faixa(p,n),pos:entrada};
     const r={visitas:{[n]:!planta&&a.frente52?expandir(andar):andar}};
     const atualizar=()=>desenhar(cv.getContext('2d'),r,n,p);
     atualizar();
     if(r.visitas[n].w)setTimeout(()=>{if(cv.isConnected&&Number(d.value)===n)atualizar()},350);
   }
   for(const [k,t,min,max] of [['niveis','Andares',1,120],['intervaloChefe','Chefe a cada',1,120],['semente','Semente',1,2147483646],['ataque','Poder de ataque',1,9999],['vitalidade','Vida',1,99999]]){
     const f=campo(linha,t,a,k);f.min=min;f.max=max;f.onchange=()=>mudar(()=>a[k]=f.valueAsNumber);
   }
   batalha().editar(api);Janela53.editar(api);
   campo(raiz,'Recurso · nome ou ID de item',a,'recurso');
   for(let i=1;i<=a.niveis;i++){
     const chefes=a.galerias52?.[i]?a.galerias52[i].dados.split(/\r?\n/).filter(l=>/^(chefe|selado)\t/.test(l)).length:
       a.livro52?.[i]?.enemies.filter(e=>e.boss).length??Number(faixa(p,i));
     d.add(new Option('Andar '+i+(chefes>1?' · '+chefes+' guardiões':chefes?' · guardião':''),i));
   }
   d.value=Math.min(galerias().atual(),a.niveis);galerias().editar(api,d,previa);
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
   let timer,desmontar;function sair(){desmontar?.();clearInterval(timer);document.removeEventListener('keydown',tecla,true);d.close();d.remove();fechar()}
   function acao(acao,i){
     const cmd={tipo:'profundezas50',objeto:o.id,acao};if(i!==undefined)cmd.i=i;
     try{texto.textContent=enviar(cmd)}catch(e){texto.textContent=e.message;return}
     if(acao==='sair'||s.final){sair();return}
     render();
   }
   function botao(id,label,fn){const b=add('button',linha);b.textContent=label;b.id=id+'50';b.onclick=fn;return b}
   const estado=add('div');
   function relogio(){
     const r=s.profundezas50,b=r.luta;
     if(!b){estado.textContent='';return}
     const e=r.visitas[r.nivel]?.inimigos.find(e=>e.id===b.alvo);
     estado.textContent='Vida '+r.vida+' · Vigor '+Math.floor(b.vigor)+' · Mana '+Math.floor(b.mana)+(b.pronto>b.agora?' · Recarga '+((b.pronto-b.agora)/1000).toFixed(1)+'s':'')+(e?' · '+e.hp+' PV · Ataque em '+((b.proximo-b.agora)/1000).toFixed(1)+'s':'');
     estado.style.color=e&&b.proximo-b.agora<=a.batalha53.janela?'#ffad74':'#a4efda';
   }
   function render(){
     relogio();
     const r=s.profundezas50,n=r.nivel,q=r.visitas[n];linha.replaceChildren();
     if(a.torneio52?.sede===o.id){
       const {r:j,inimigo:f,bloqueio}=rodada(p,s);
       cv.style.display='none';titulo.textContent='Torneio anual · '+j.etapa+' / '+a.torneio52.ondas.length+' vitórias';
       info.textContent=bloqueio||'Vida '+j.vida+' · '+f.nome+' · '+(j.hp??f.hp)+' PV';
       if(!bloqueio)botao('duelo','Atacar',()=>acao('duelar'));
       botao('sair','Voltar',sair);return;
     }
     if(!q){if(desmontar){desmontar();desmontar=null;d.className=''}titulo.textContent='Fim da expedição';cv.hidden=true;cv.style.display='none';info.textContent='';botao('sair','Voltar ao mapa',sair);return}
     d.style.width=q.w?'min(1170px,96vw)':'min(670px,96vw)';
     cv.style.maxHeight='68dvh';cv.style.objectFit='fill';
     titulo.textContent=o.nome+' · '+n+' / '+a.niveis+' · Vida '+r.vida+' · XP '+r.xp;
     if(a.janela53&&q.w){
       if(!desmontar)desmontar=Janela53.montar(d,cv,titulo,info,texto,linha,estado);
       const nomes=a.janela53.nomes;
       titulo.textContent=(nomes[q.original?.biomeBand]||nomes[0])+' · '+n;
       if(!r.luta)estado.textContent='Vida '+r.vida+' · XP '+r.xp;
     }
     info.textContent=(q.w?q.w+' × '+q.h+' · '+q.inimigos.filter(e=>e.hp>0).length+' criaturas · '+q.recursos.filter(o=>o.quantidade).length+' jazidas · ':'')+'Abates '+r.abates+' · Extraídos '+r.minerado+' · Guardiões '+r.chefes;
     desenhar(cv.getContext('2d'),r,n,p);
     for(const [id,t] of [['minerar','Extrair'],['atacar','Atacar'],['subir','Subir'],['descer','Descer'],['sair','Sair']]){
       const b=botao(id,t,()=>acao(id));
       b.disabled=(id==='subir'&&n===1)||(id==='descer'&&n===a.niveis)||(id==='minerar'&&!q.recursos.some(v=>v.quantidade))||(id==='atacar'&&!q.inimigos.some(e=>e.hp));
     }
     if(q.original&&a.batalha53){
       for(const [id,nome] of [['leve','Leve · F'],['guarda','Guarda · Q'],['esquiva','Esquiva · Shift'],['projetil','Projétil · R']])botao(id,nome,()=>acao(id));
     }
     if(desmontar)botao('mini',cv.dataset.mini==='sim'?'Fechar mapa':'Mapa',()=>{cv.dataset.mini=cv.dataset.mini==='sim'?'nao':'sim';render()});
     const chefe=guardiao(q);if(chefe)botao('guardiao','Enfrentar guardião',()=>acao('atacar',chefe.i));
   }
   cv.onclick=e=>{
     const b=cv.getBoundingClientRect(),x=((e.clientX-b.left)*550/b.width-240)/18,y=((e.clientY-b.top)*290/b.height-34)/9;
     const r=s.profundezas50,q=r.visitas[r.nivel];
     const c=Math.round((x+y)/2),l=Math.round((y-x)/2);
     if(!q?.w&&(!int(c,0,w-1)||!int(l,0,h-1)))return;
     const i=q?.w?MapaMina52.celula(q,(e.clientX-b.left)*cv.width/b.width,(e.clientY-b.top)*cv.height/b.height,cv):c+w*l;
     if(!q||q.piso[i]!=='.')return;
     acao(q.inimigos.some(e=>e.i===i&&e.hp)?'atacar':q.recursos.some(v=>v.i===i&&v.quantidade)?'minerar':'andar',i);
   };
   function tecla(e){
     e.stopPropagation();
     const r=s.profundezas50,q=r.visitas[r.nivel];
     if(q?.w){
       const k=e.key.toLowerCase(),dir={arrowup:-q.w,w:-q.w,arrowdown:q.w,s:q.w,arrowleft:-1,a:-1,arrowright:1,d:1}[k];
       if(dir){
         e.preventDefault();const i=q.pos+dir;
         if(q.piso[i]==='.'&&Math.abs(i%q.w-q.pos%q.w)<2)acao('andar',i);
         return;
       }
       if(a.batalha53&&q.original&&['f','q','shift','r'].includes(k)){e.preventDefault();if(!e.repeat)acao({f:'leve',q:'guarda',shift:'esquiva',r:'projetil'}[k]);return}
       if(k==='e'||k===' '){e.preventDefault();if(!e.repeat)acao(k==='e'?'minerar':'atacar');return}
     }
     if(e.key==='Escape'){e.preventDefault();if(s.profundezas50.nivel)acao('sair');else sair()}}
   d.oncancel=e=>{e.preventDefault();if(s.profundezas50.nivel)acao('sair');else sair()};
   let ultima=performance.now();
   timer=setInterval(()=>{
     if(!d.isConnected){clearInterval(timer);return}
     const r=s.profundezas50,n=r.nivel;
     const agora=performance.now(),dt=Math.min(500,Math.max(1,Math.round(agora-ultima)));ultima=agora;
     if(document.hidden)return;
     if(r.luta&&(r.luta.alvo||r.luta.vigor<a.batalha53.vigor||r.luta.pronto>r.luta.agora)){
       try{
         const msg=enviar({tipo:'profundezas50',objeto:o.id,acao:'ritmo',i:dt});
         if(msg){texto.textContent=msg;render()}else relogio();
       }catch(e){clearInterval(timer);texto.textContent=e.message}
     }
     if(r.visitas[n]?.w)desenhar(cv.getContext('2d'),r,n,p);
   },83);
   document.body.append(d);d.showModal();document.addEventListener('keydown',tecla,true);if(s.profundezas50.nivel||o.id===a.torneio52?.sede)render();else acao('entrar');
 }
 const api={expandir,padrao,validar,editar,iniciar,agir,opcoes,abrir,gerar,densidade,caminhos};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Profundezas50=api;
})();
