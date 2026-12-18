'use strict';
(()=>{
 const tipos={mapa:'Mapa',ficha:'Ficha',grimorio:'Grimório',texto:'Texto',botao:'Botão',barra:'Barra',lista:'Lista',inventario:'Inventário',janela:'Janela',imagem:'Sprite'};
 const eventos={inicio:'Tela inicial',proxima:'Tela seguinte',anterior:'Tela anterior',tela:'Trocar tela',diario:'Diário',menu:'Pausa',ir:'Ir até peça',objetivo:'Objetivo',interagir:'Interagir perto',som:'Áudio',ajuda:'Ajuda'};
 const criar=()=>({ocultar:'nao',telas:[{nome:'Principal',itens:[]}]});
 const txt=(v,n)=>typeof v==='string'&&v.length<=n&&!/[<>]/.test(v);
 const campos=p=>({'':'Sem vínculo',dia:'Dia',moedas:'Moedas',cristal:'Cristais',fibra:'Fibras',objetivo:'Objetivo',local:'Local',relogio50:'Relógio',missao50:'Missão ativa',vida50:'Vida do herói',mana50:'Mana do herói',classe50:'Classe e nível',xp50:'Experiência total',...Object.fromEntries((p.blocos30?.variaveis||[]).map(v=>[v.id,v.nome]))});
 const paineis=['inventario','janela','grimorio','mapa','ficha'];
 const teclas={'':'Sem tecla',...Object.fromEntries(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',c=>['Key'+c,c])),...Object.fromEntries(Array.from('1234567890',c=>['Digit'+c,c]))};
 const gamepad={'-1':'Sem botão',0:'A / ×',1:'B / ○',2:'X / □',3:'Y / △',4:'LB',5:'RB',6:'LT',7:'RT',8:'Selecionar',9:'Iniciar',10:'L3',11:'R3',12:'↑',13:'↓',14:'←',15:'→'};
 const posicoes=new WeakMap(),ordens=new WeakMap();
 let comandos=[],pressionados=[];
 function tecla(e){
   if(e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target?.matches?.('input,select,textarea'))return false;
   const alvo=comandos.find(({a})=>a.tecla&&a.tecla===e.code);
   if(!alvo)return false;
   e.preventDefault();alvo.b.click();return true;
 }
 function controle(pads){
   if(!comandos.some(({a})=>a.pad>=0))return;
   try{pads??=globalThis.navigator?.getGamepads?.()}catch{return}
   const atual=Array.from(pads||[]).find(g=>g?.connected)?.buttons.map(b=>b.pressed)||[];
   const alvo=comandos.find(({a})=>a.pad>=0&&atual[a.pad]&&!pressionados[a.pad]);
   pressionados=atual;if(alvo)alvo.b.click();
 }
 function linhas(tipo,p,s){
   const z=s?.rpg50,r=p.rpg50,v=p.vida50;
   if(tipo==='inventario'){
     const itens=[];
     for(const [i,it] of (r?.itens||[]).entries()){
       const n=z?.itens?.[i+1];if(n)itens.push({id:'r'+i,texto:it.nome+' × '+n+([z.arma,z.armadura].includes(i+1)?' ◆':'')});
     }
     for(const [k,n] of Object.entries(s?.vida50?.bolsa||{}))if(n)itens.push({id:'v'+k,texto:(v?.itens?.find(it=>it.id===k)?.nome||k)+' × '+n+([z?.arma,z?.armadura].some(i=>r?.itens[i-1]?.vidaId===k)?' ◆':'')});
     return itens;
   }
   if(tipo==='grimorio')return [...(v?.habilidades||[]).map(h=>h.nome),...(r?.talentos||[]).map((h,i)=>(z?.aprendidos?.includes(i+1)?'◆ ':'◇ ')+h.nome+' · '+h.custo+' MP')];
   if(tipo==='ficha')return [p.protagonista,'Dia '+(s?.dia??1),...(s?.vida50?['Experiência '+s.vida50.xp,'Energia '+s.vida50.energia+' · Fome '+s.vida50.fome]:[]),...(z?['Nível '+z.nivel+' · XP '+z.xp,'Vida '+z.vida+' · Mana '+z.mana,...[z.arma,z.armadura].filter(Boolean).map(i=>r.itens[i-1].nome)]:[])];
   return [];
 }
 function painel(b,a,p,s,fn){
   b.style.cssText+=';display:block;padding:0 8px 8px;line-height:1.4;';
   const titulo=document.createElement('div');titulo.textContent=(a.movel==='sim'?'✥  ':'')+a.texto;
   titulo.style.cssText='position:sticky;top:0;padding:6px;background:inherit;z-index:1';b.append(titulo);
   function add(texto){
     const l=document.createElement('div');l.textContent=texto;l.style.cssText='border-top:1px solid #ffffff25;padding:4px 2px';b.append(l);return l;
   }
   if(a.tipo==='mapa'){
     const m=p.mapas.find(m=>m.id===s?.mapa)||p.mapas[0];add(m.nome);
     const cv=document.createElement('canvas');cv.width=m.w*8;cv.height=m.h*8;cv.style.cssText='width:100%;image-rendering:pixelated;cursor:pointer';
     const g=cv.getContext('2d'),cel=(i,cor)=>{g.fillStyle=cor;g.fillRect(i%m.w*8,Math.floor(i/m.w)*8,7,7)};
     for(let i=0;i<m.piso.length;i++)cel(i,({agua:'#428bba',terra:'#ad7347',cerca:'#966140'})[p.fisica30?.[m.id]?.piso[i]]||({'~':'#16394a','#':'#586674',p:'#caac69'})[m.piso[i]]||'#478361');
     for(const o of m.objetos)cel(o.i,o.tipo==='arvore'?'#27563e':'#f8c16c');
     if(s)cel(s.pos,'#fff');b.append(cv);
     add('Branco · você   Ouro · destinos');
     if(fn)cv.onclick=e=>{
       const r=cv.getBoundingClientRect(),i=Math.floor(m.w*(e.clientX-r.left)/r.width)+m.w*Math.floor(m.h*(e.clientY-r.top)/r.height);
       const o=m.objetos.find(o=>o.i===i&&o.tipo!=='arvore');if(o)fn({acao:'ir',alvo:o.id});
     };
   }else if(a.tipo==='inventario'){
     const itens=linhas(a.tipo,p,s),ordem=ordens.get(a)||[];
     const chave=x=>ordem.includes(x.id)?ordem.indexOf(x.id):Infinity;
     itens.sort((x,y)=>chave(x)-chave(y));
     let inicio;
     itens.forEach((it,i)=>{
       const l=add('⠿  '+it.texto);l.dataset.indice=i;l.style.cursor='grab';l.style.touchAction='none';l.style.width='90%';
       l.onpointerdown=e=>{inicio=i;l.setPointerCapture(e.pointerId);l.style.opacity='.6'};
       l.onpointercancel=()=>{inicio=null;l.style.opacity='1'};
       l.onpointerup=e=>{
         l.style.opacity='1';const destino=document.elementFromPoint(e.clientX,e.clientY);
         if(inicio==null||!destino?.dataset.indice||destino.parentNode!==b)return;
         const j=Number(destino.dataset.indice),ids=itens.map(t=>t.id);
         ids.splice(j,0,ids.splice(inicio,1)[0]);ordens.set(a,ids);
         const scroll=b.scrollTop;b.replaceChildren();painel(b,a,p,s,fn);b.scrollTop=scroll;
       };
     });
     const extra=s?[(globalThis.Regras20?.resumo(p,s)||''),(p.blocos30?Blocos30.resumo(p,s):'')].filter(Boolean).join('\n'):'';
     if(extra||!itens.length)add(extra||'Bolsa vazia');
   }else for(const texto of linhas(a.tipo,p,s))add(texto);
   if(a.movel==='sim'&&s){
     Object.assign(b.style,posicoes.get(a)||{});
     titulo.style.cursor='move';titulo.style.touchAction='none';
     let ponto;
     titulo.onpointerdown=e=>{ponto=[e.clientX,e.clientY,parseFloat(b.style.left),parseFloat(b.style.top)];titulo.setPointerCapture(e.pointerId)};
     titulo.onpointermove=e=>{
       if(!ponto)return;
       const r=b.parentNode.getBoundingClientRect(),left=Math.max(0,Math.min(100-a.w,ponto[2]+100*(e.clientX-ponto[0])/r.width)),top=Math.max(0,Math.min(100-a.h,ponto[3]+100*(e.clientY-ponto[1])/r.height));
       const pos={left:left+'%',top:top+'%'};Object.assign(b.style,pos);posicoes.set(a,pos);
     };
     titulo.onpointerup=titulo.onpointercancel=()=>ponto=null;
   }
 }
 function validar(p){
   const d=p.telas30;
   if(d?.moldura51!==undefined&&!['classica','lisa'].includes(d.moldura51))throw Error('Moldura inválida.');
   if(!d||!Array.isArray(d.telas)||!d.telas.length||d.telas.length>24||!['sim','nao'].includes(d.ocultar))throw Error('Confira as telas.');
   for(const t of d.telas){
     if(!t||!txt(t.nome,70)||!t.nome.trim()||!Array.isArray(t.itens)||t.itens.length>80)throw Error('Confira nome e componentes da tela.');
     const atalhos=new Set();
     for(const a of t.itens){
       if(a?.movel!==undefined&&(!paineis.includes(a.tipo)||!['sim','nao'].includes(a.movel)))throw Error('Painel móvel inválido.');
       if((a?.tecla!==undefined||a?.pad!==undefined)&&(typeof a.tecla!=='string'||!Object.hasOwn(teclas,a.tecla)||!Object.hasOwn(gamepad,a.pad)||!Number.isInteger(a.pad)||a.tipo!=='botao'))throw Error('Atalho inválido.');
       for(const k of [a?.tecla,a?.pad>=0?'pad'+a.pad:''])if(k){
         if(atalhos.has(k))throw Error('Atalho duplicado na tela.');
         atalhos.add(k);
       }
       if(!a||!Object.hasOwn(tipos,a.tipo)||!txt(a.texto,500)||!Object.hasOwn(eventos,a.acao)||!txt(a.alvo,90)||!txt(a.valor,80)||
        ![a.x,a.y,a.w,a.h,a.tamanho,a.max,a.pagina].every(Number.isInteger)||a.x<0||a.y<0||a.w<3||a.h<2||a.w+a.x>100||a.h+a.y>100||a.max<1||a.max>999999||a.tamanho<9||a.tamanho>52||
        a.pagina<0||a.pagina>=d.telas.length||![a.cor,a.fundo].every(c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c))||
        a.tipo==='botao'&&a.acao==='ir'&&!p.mapas.some(m=>m.objetos.some(o=>o.id===a.alvo)))throw Error('Confira posição, destino e dimensões do componente.');
     }
   }
 }
 function vinculo(k,p,s){
   const z=s?.rpg50;
   if(k==='relogio50')return String((8+Math.floor((s?.passos50||0)/12))%24).padStart(2,'0')+'h00';
   if(k==='missao50')return p.vida50?.historia[s?.vida50?.etapa??0]?.nome||'';
   if(k==='vida50')return z?.vida;
   if(k==='mana50')return z?.mana;
   if(k==='classe50')return (p.rpg50?.classes[z?.classe-1]?.nome||'')+' · Nv. '+(z?.nivel||1);
   if(k==='xp50')return (z?.xp||0)+(s?.vida50?.xp||0);
   return s?.vars?.[k]??s?.[k];
 }
 function conteudo(a,p,s){
   if(a.tipo==='lista')return a.texto.split('|').map(x=>'• '+x.trim()).join('\n');
   const v=a.valor==='local'?p.mapas.find(m=>m.id===s?.mapa)?.nome:a.valor==='objetivo'&&s?MotorRotas.objetivo(p,s):vinculo(a.valor,p,s);
   return a.texto+(a.valor?'  '+(v??'·'):'');
 }
 function componente(div,a,p,s,fn){
   const b=document.createElement(a.tipo==='botao'?'button':'div');
   b.className='componente30';b.style.cssText='position:absolute;display:flex;align-items:center;justify-content:center;overflow:auto;min-height:0;box-sizing:border-box;white-space:pre-wrap;line-height:1.16;font-weight:600;overflow-wrap:anywhere;pointer-events:auto;';
   Object.assign(b.style,{left:a.x+'%',top:a.y+'%',width:a.w+'%',height:a.h+'%',color:a.cor,background:a.tipo==='texto'||a.tipo==='imagem'?'transparent':a.fundo,
     borderRadius:'8px',padding:'3px',fontSize:'clamp(10px,'+(a.tamanho/11)+'cqw,'+a.tamanho+'px)',textShadow:'0 1px 2px #0b213580'});
   if(['lista','inventario'].includes(a.tipo)){b.style.justifyContent='start';b.style.alignItems='start';b.style.padding='10px'}
   if(a.tipo==='barra'){
     const n=s?vinculo(a.valor,p,s)??0:a.max*.65;
     const percent=Math.min(100,Math.max(0,100*Number(n)/a.max))||0;
     b.style.background='linear-gradient(90deg,'+({vida50:'#993d3d',mana50:'#355f89'}[a.valor]||'#22846c')+' '+percent+'%,'+a.fundo+' '+percent+'%)';
   }
   if(p.telas30.moldura51==='classica'){
     const janela=paineis.includes(a.tipo);
     if(janela||a.tipo==='botao')Object.assign(b.style,{
       borderRadius:'3px',border:janela?'2px solid #b69250':'1px solid #8e7340',
       boxShadow:janela?'0 0 0 2px #241f20, inset 0 0 0 2px #473933, 0 4px 10px #15100c50':'inset 0 -3px #0a1412',
       fontFamily:janela?'Georgia,serif':'system-ui'
     });
     if(a.tipo==='barra'){
       const cl=p.rpg50?.classes[(s?.rpg50?.classe??1)-1],extra=(s?.rpg50?.nivel||1)-1;
       const max=(cl&&a.valor==='vida50'?cl.vida+4*extra:cl&&a.valor==='mana50'?cl.mana+2*extra:a.max);
       const v=s?Number(vinculo(a.valor,p,s))||0:Math.round(max*.65);
       const cor={vida50:'#cd4958',mana50:'#4484d6',xp50:'#cc9c42'}[a.valor]||'#58a977';
       Object.assign(b.style,{borderRadius:'0',borderInline:'2px solid #c09555',background:a.fundo,padding:'0 6px',gap:'6px',fontVariantNumeric:'tabular-nums'});
       const l=document.createElement('span'),meter=document.createElement('span'),n=document.createElement('span');
       l.textContent=a.texto;n.textContent=v+' / '+max;
       const pct=Math.max(0,Math.min(100,100*v/max))+'%';
       meter.style.cssText='flex:1;height:40%;box-shadow:inset 0 1px #ffffff50,0 0 0 1px #0b1116;background:linear-gradient(90deg,'+cor+' '+pct+',#55433e '+pct+')';
       b.append(l,meter,n);
     }
   }
   if(a.tipo==='imagem'){
     const cv=document.createElement('canvas');cv.width=128;cv.height=128;
     cv.style.cssText='width:100%;height:100%;object-fit:contain;image-rendering:pixelated';
     if(p.artes30&&Artes30.sprite(cv.getContext('2d'),p,a.texto,64,124,0,3))b.append(cv);else b.textContent='◇';
   }else if(paineis.includes(a.tipo)&&(a.tipo!=='janela'||a.movel==='sim'))painel(b,a,p,s,fn);
   else if(!(a.tipo==='barra'&&p.telas30.moldura51==='classica'))b.textContent=conteudo(a,p,s);
   if(fn){
     if(a.tipo==='botao')b.onclick=()=>fn(a);
     else if(a.tipo!=='lista'&&!paineis.includes(a.tipo))b.style.pointerEvents='none';
   }
   div.append(b);return b;
 }
 let pagina=0;
 function exibir(p,s,agir,reset){
   const d=p.telas30;if(!d)return;
   if(reset||!d.telas[pagina])pagina=0;
   comandos=[];
   let palco=document.getElementById('ui30');
   if(!palco){
     palco=document.createElement('div');palco.id='ui30';
     palco.style.cssText='position:absolute;inset:0;pointer-events:none;container-type:inline-size';
     document.getElementById('hud').append(palco);
   }
   palco.replaceChildren();
   for(const k of ['topo','rodape','missao'])document.getElementById(k).style.display=d.ocultar==='sim'?'none':'';
   for(const a of d.telas[pagina].itens){
     const b=componente(palco,a,p,s,item=>{
       if(p.mochila53&&pagina===0&&item.acao==='tela'&&item.pagina===p.mochila53.pagina){agir('mochila53');return}
       const alvo=({inicio:0,tela:item.pagina,proxima:(pagina+1)%d.telas.length,anterior:(pagina+d.telas.length-1)%d.telas.length})[item.acao];
       if(alvo!==undefined){pagina=alvo;exibir(p,s,agir)}else agir(item.acao,item.alvo);
     });
     if(a.tecla||a.pad>=0){b.title=[teclas[a.tecla],gamepad[a.pad]].filter(Boolean).join(' / ');comandos.push({a,b})}
   }
   if(p.moldura53)Moldura53.exibir(p,s,agir,palco,pagina);
 }
 let tela=0,indice=0;
 function editar({raiz:F,p,el,btn,campo,mudar,render,aviso}){
   el(F,'h2','Interface visual');
   const d=p.telas30;
   if(!d){btn(F,'Criar tela',()=>mudar(()=>{p.telas30=criar();tela=indice=0})).id='criar-ui';return}
   const estilo=el(el(F,'label','Acabamento de janelas e barras'),'select','');estilo.id='moldura51';estilo.add(new Option('Lisa','lisa'));estilo.add(new Option('Clássica · barras com máximo da classe','classica'));estilo.value=d.moldura51||'lisa';estilo.onchange=()=>mudar(()=>d.moldura51=estilo.value);
   if(!d.telas[tela])tela=indice=0;
   const t=d.telas[tela];if(!t.itens[indice])indice=0;
   const paginas=Object.fromEntries(d.telas.map((v,i)=>[i,v.nome]));
   const sel=el(F,'select','');sel.id='tela30';
   for(const [i,n] of Object.entries(paginas))sel.add(new Option(n,i));sel.value=tela;
   sel.onchange=()=>{tela=+sel.value;indice=0;render()};
   btn(F,'Nova tela',()=>mudar(()=>{tela=d.telas.length;indice=0;d.telas.push({nome:'Tela '+(tela+1),itens:[]})})).id='nova-tela30';
   campo(F,'Nome da tela',t,'nome');campo(F,'Ocultar HUD padrão',d,'ocultar',{nao:'Manter',sim:'Substituir'});
   const palco=el(F,'div','');palco.id='layout30';
   palco.style.cssText='position:relative;width:100%;aspect-ratio:16/10;background:linear-gradient(#12334a,#316267);border:1px solid #58938e;container-type:inline-size;touch-action:none';
   const a=t.itens[indice];
   function montar(){
     palco.replaceChildren();
     t.itens.forEach((item,i)=>{
       const b=componente(palco,item,p);b.style.padding='0';b.style.overflow='hidden';b.style.fontSize='clamp(5px,'+(item.tamanho/11)+'cqw,16px)';b.style.margin='0';b.style.cursor='grab';b.style.touchAction='none';
       if(a===item)b.style.outline='2px solid #ffd077';
       let origem;
       b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);origem=[e.clientX,e.clientY]};
       b.onpointermove=e=>{
         if(!origem)return;
         const r=palco.getBoundingClientRect(),x=Math.round(item.x+100*(e.clientX-origem[0])/r.width),y=Math.round(item.y+100*(e.clientY-origem[1])/r.height);
         b.style.left=Math.max(0,Math.min(100-item.w,x))+'%';b.style.top=Math.max(0,Math.min(100-item.h,y))+'%';
       };
       b.onpointerup=()=>{origem=null;indice=i;mudar(()=>{item.x=parseInt(b.style.left);item.y=parseInt(b.style.top)})};
       b.onpointercancel=montar;
     });
   }
   montar();F.onchange=montar;
   el(F,'p','Arraste os componentes na tela. Medidas em porcentagem. Para listas, separe as linhas com |.');
   for(const [tipo,nome] of Object.entries(tipos)){
     btn(F,'+ '+nome,()=>mudar(()=>{
       indice=t.itens.length;
       t.itens.push({tipo,x:4+indice%4*8,y:5+indice%5*12,w:tipo==='janela'?56:paineis.includes(tipo)?38:26,h:tipo==='janela'?40:paineis.includes(tipo)?38:tipo==='lista'?25:8,
         tamanho:16,texto:nome,cor:'#fff1c6',fundo:'#153747',acao:'diario',alvo:'',valor:'',max:100,pagina:0});
     })).dataset.ui30=tipo;
   }
   if(!a)return;
   const l=el(F,'select','');l.id='componente30';
   t.itens.forEach((v,i)=>l.add(new Option((i+1)+' · '+v.texto,i)));l.value=indice;l.onchange=()=>{indice=+l.value;render()};
   campo(F,a.tipo==='imagem'?'Nome ou ID do sprite':'Conteúdo',a,'texto');
   const g=el(F,'div','');g.className='pares';
   for(const [k,n] of Object.entries({x:'Esquerda',y:'Topo',w:'Largura',h:'Altura',tamanho:'Fonte',max:'Máximo',cor:'Texto',fundo:'Fundo'})){
     const f=campo(g,n,a,k);
     if(k==='cor'||k==='fundo'){f.type='color';f.value=a[k]}
   }
   if(paineis.includes(a.tipo)){
     if(a.movel===undefined)btn(F,'Permitir arrastar na partida',()=>mudar(()=>a.movel='sim')).id='movel50';
     else campo(F,'Arrastar pelo título',a,'movel',{nao:'Fixo',sim:'Móvel'});
   }
   if(a.tipo==='botao'){
     if(a.tecla===undefined)btn(F,'Configurar atalhos',()=>mudar(()=>{a.tecla='';a.pad=-1})).id='atalho50';
     else{campo(F,'Tecla física',a,'tecla',teclas);campo(F,'Controle',a,'pad',gamepad)}
     const acao=campo(F,'Ao clicar',a,'acao',eventos);
     acao.onchange=()=>mudar(()=>{a.acao=acao.value;if(a.acao==='ir'&&!a.alvo)a.alvo=p.mapas.flatMap(m=>m.objetos).find(o=>o.tipo!=='arvore')?.id||''});
     campo(F,'Tela de destino',a,'pagina',paginas);
     campo(F,'Peça de destino',a,'alvo',{'':'Selecione',...Object.fromEntries(p.mapas.flatMap(m=>m.objetos.filter(o=>o.tipo!=='arvore').map(o=>[o.id,o.nome])))});
   }
   campo(F,'Vínculo',a,'valor',campos(p));
   btn(F,'Trazer à frente',()=>mudar(()=>{t.itens.push(t.itens.splice(indice,1)[0]);indice=t.itens.length-1}));
   btn(F,'Excluir componente',()=>mudar(()=>t.itens.splice(indice,1)));
 }
 const api={linhas,tecla,controle,validar,editar,exibir,criar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Telas30=api;
})();
