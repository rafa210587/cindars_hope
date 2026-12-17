'use strict';
(()=>{
 const juntas={cabeca:'Cabeça',peito:'Peito',cintura:'Quadril'};
 const membros={shoulder:'ombro',elbow:'cotovelo',hand:'mao',thigh:'coxa',knee:'joelho',foot:'pe'};
 for(const lado of ['E','D'])for(const nome of ['Ombro','Cotovelo','Mão','Coxa','Joelho','Pé']){
   juntas[nome.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()+lado]=nome+' '+lado;
 }
 const gatilhos={idle:'Repouso',walk:'Caminhada',perto:'Ao se aproximar',foco:'Ao apontar'};
 for(let i=1;i<=9;i++)gatilhos['tecla'+i]='Tecla '+i;
 const camadas={costas:'Atrás',roupa:'Sobre o traje',maos:'Mãos',frente:'Na frente'};
 const lista=(a,n)=>Array.isArray(a)&&a.length<=n;
 const int=(v,n)=>Number.isInteger(v)&&Math.abs(v)<=n;
 const nome=s=>typeof s==='string'&&s.trim()&&s.length<=50&&!/[<>\x00-\x1f]/.test(s);
 const obj=a=>!!a&&typeof a==='object'&&!Array.isArray(a);
 const campos=(a,keys)=>obj(a)&&Object.keys(a).length===keys.length&&keys.every(k=>Object.hasOwn(a,k));
 const pose=a=>obj(a)&&Object.entries(a).every(([k,v])=>Object.hasOwn(juntas,k)&&lista(v,2)&&v.length===2&&v.every(n=>int(n,24)));
 const chave=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
 function validar(p){
   const a=p.poses20;
   if(a===undefined)return;
   if(!obj(a)||Object.keys(a).length>300)throw Error('Confira a lista de esqueletos.');
   for(const [id,r] of Object.entries(a)){
     if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,69}$/.test(id)||id in Object.prototype||id==='prototype'||
        !campos(r,['base','clipes','pecas'])||!pose(r.base)||!lista(r.clipes,13)||!lista(r.pecas,12))
       throw Error('Esqueleto inválido em '+id+'.');
     const usados=new Set();
     for(const c of r.clipes){
       if(!campos(c,['nome','gatilho','duracao','quadros'])||!nome(c.nome)||!chave(gatilhos,c.gatilho)||usados.has(c.gatilho)||
          !Number.isFinite(c.duracao)||c.duracao<.15||c.duracao>30||!lista(c.quadros,32)||!c.quadros.length||!c.quadros.every(pose))
         throw Error('Confira o movimento. Cada gatilho pode ter apenas um clipe. Use 1 a 32 quadros e 0,15 a 30 segundos.');
       usados.add(c.gatilho);
     }
     for(const v of r.pecas){
       if(!campos(v,['nome','encaixe','camada','x','y','pixels'])||!nome(v.nome)||!chave(juntas,v.encaixe)||!chave(camadas,v.camada)||
          !int(v.x,32)||!int(v.y,32)||!obj(v.pixels)||Object.entries(v.pixels).some(([i,cor])=>!/^([0-9]|[1-9]\d{1,2})$/.test(i)||+i>=256||typeof cor!=='string'||!/^#[a-f0-9]{6}$/i.test(cor)))
         throw Error('Confira peça, encaixe e pixels.');
     }
   }
 }
 function amostra(r,c,fase){
   const q=c?.quadros||[{}],t=(fase%1)*q.length,i=Math.floor(t),a=q[i],b=q[(i+1)%q.length],u=t-i;
   const offsets={};
   for(const k of new Set([...Object.keys(r.base),...Object.keys(a),...Object.keys(b)])){
     offsets[k]=[0,1].map(d=>(r.base[k]?.[d]||0)+Math.round((a[k]?.[d]||0)*(1-u)+(b[k]?.[d]||0)*u));
   }
   return offsets;
 }
 function pontos(p){
   const pts={cabeca:p.head,peito:p.chest,cintura:p.hip};
   p.limbs.forEach((l,i)=>{for(const [k,n] of Object.entries(membros))pts[n+(i?'D':'E')]=l[k]});
   return pts;
 }
 function modificar(p,offsets){
   const pts=pontos(p);
   for(const [k,[x,y]] of Object.entries(offsets)){
     const pt=pts[k];pt[0]+=x;pt[1]+=y;
   }
   return p;
 }
 let motor,projeto;
 const disparos=new Map();
 function aplicar(p){
   if(p!==projeto)disparos.clear();
   projeto=p;
 }
 function acionar(tecla){
   if(/^[1-9]$/.test(tecla))disparos.set('tecla'+tecla,performance.now()/1000);
 }
 function movimento(r,t,mov,evento){
   for(const c of r.clipes){
     const tempo=t-disparos.get(c.gatilho);
     if(tempo>=0&&tempo<c.duracao)return [c,tempo/c.duracao];
   }
   const c=r.clipes.find(v=>v.gatilho===evento)||r.clipes.find(v=>v.gatilho===(mov?'walk':'idle'));
   return [c,c?(t/c.duracao)%1:0];
 }
 function pintar(ctx,camada,m){
   const pts=pontos(m.pose);
   for(const v of m.opt.pecas20){
     if(v.camada!==camada)continue;
     const [x,y]=pts[v.encaixe];
     for(const [i,cor] of Object.entries(v.pixels)){
       ctx.fillStyle=cor;ctx.fillRect(Math.round(x)+v.x-8+i%16,Math.round(y)+v.y-8+Math.floor(i/16),1,1);
     }
   }
 }
 function desenhar(ctx,op,t,visual,ator,previa){
   const id=ator?.id||Object.keys(projeto?.poses20||{}).find(k=>projeto.elenco?.[k]===visual);
   const r=projeto?.poses20?.[id];
   if(!r)return ManequimEngine.desenhar(ctx,op);
   motor??=ManequimEngine.criar({Piloto:{...Piloto,pose(opt,i){
     return modificar(Piloto.pose(opt,i),opt.deslocamento20);
   }}});
   const [c,fase]=previa||movimento(r,t,op.acao==='walk',ator?.evento);
   if(c)op.fase=fase;
   // O adaptador é local ao Estúdio. A profundidade e os contatos do Piloto são preservados.
   op.opcoes={deslocamento20:amostra(r,c,fase),pecas20:r.pecas};
   op.desenharCamada=pintar;
   const resultado=motor.desenhar(ctx,op);
   if(previa){
     const m=motor.pose(op),k=op.altura/66;
     for(const [nome,[x,y]] of Object.entries(pontos(m.pose))){
       resultado.pontos[nome]=[op.x+(m.passo[0]+x)*k,op.y+(m.passo[1]+y-3)*k];
     }
   }
   return resultado;
 }

 let id='player',indice=-1,frame=0,art='maoD',dir='down',peca=0,tinta='#ffcd67',tocando=false,ossos=true;
 function editar({p,raiz,el,btn,campo,mudar,render,aviso}){
   const opcoes=Object.fromEntries(Object.entries(p.elenco||{}).map(([k,v])=>[k,v.nome]));
   if(!Object.hasOwn(opcoes,id))id='player';
   function escolha(t,lista,v,fn){
     const s=el(el(raiz,'label',t),'select','');
     for(const [k,n] of Object.entries(lista))s.add(new Option(n,k));
     s.value=v;s.onchange=()=>{fn(s.value);render()};
     return s;
   }
   el(raiz,'h2','Pose e movimento');
   escolha('Personagem',opcoes,id,v=>{id=v;indice=-1;frame=0;peca=0;tocando=false}).id='ator-pose';
   const r=p.poses20?.[id];
   const arq=el(raiz,'input','');
   arq.type='file';arq.accept='.json';arq.style.display='none';arq.id='importar-pose';
   btn(raiz,'Importar esqueleto',()=>arq.click());
   arq.onchange=async()=>{
     const arquivo=arq.files[0];arq.value='';if(!arquivo)return;
     const alvo=id;
     try{
       if(arquivo.size>131072)throw Error('Limite de 128 KiB por esqueleto.');
       const pacote=JSON.parse(await arquivo.text());
       if(pacote?.tipo!=='esqueleto'||pacote.versao!==1)throw Error('Escolha um esqueleto da versão 1.');
       validar({poses20:{[alvo]:pacote.rig}});
       if(!raiz.contains(arq)||alvo!==id)throw Error('Selecione o personagem novamente.');
       mudar(()=>{p.poses20??={};p.poses20[id]=pacote.rig;indice=-1;frame=0;peca=0;tocando=false});
     }catch(e){aviso(e.message,true)}
   };
   if(!r){
     el(raiz,'p','Personalize as juntas e a animação deste personagem. A caminhada original continua como base.');
     btn(raiz,'Criar esqueleto',()=>mudar(()=>{p.poses20??={};p.poses20[id]={base:{},clipes:[],pecas:[]}})).id='criar-esqueleto';
     return;
   }
   btn(raiz,'Exportar esqueleto',()=>{
     const a=document.createElement('a');
     a.download='esqueleto-'+id+'.json';
     a.href=URL.createObjectURL(new Blob([JSON.stringify({tipo:'esqueleto',versao:1,rig:r},null,2)],{type:'application/json'}));
     a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
   });
   if(!r.clipes[indice])indice=-1;
   const c=r.clipes[indice];
   frame=c?Math.min(frame,c.quadros.length-1):0;
   const q=c?c.quadros[frame]:r.base;
   const cv=el(raiz,'canvas','');cv.id='tela-pose';cv.width=388;cv.height=314;
   cv.style.cssText='background:#11212f;border-radius:8px;touch-action:none;max-width:430px;position:sticky;top:0;z-index:1';
   const g=cv.getContext('2d');
   const player=btn(raiz,tocando?'Pausar':'Reproduzir',()=>{tocando=!tocando;player.textContent=tocando?'Pausar':'Reproduzir'});
   const os=btn(raiz,ossos?'Ocultar juntas':'Mostrar juntas',()=>{ossos=!ossos;os.textContent=ossos?'Ocultar juntas':'Mostrar juntas'});
   escolha('Vista',{down:'Frente',downright:'Frente direita',right:'Direita',upright:'Costas direita',up:'Costas',upleft:'Costas esquerda',left:'Esquerda',downleft:'Frente esquerda'},dir,v=>dir=v);
   const movimentos={'-1':'Esqueleto base'};
   r.clipes.forEach((a,i)=>movimentos[i]=a.nome);
   escolha('Movimento',movimentos,indice,v=>{indice=+v;frame=0;tocando=false}).id='clipe';
   const livres=Object.keys(gatilhos).filter(k=>!r.clipes.some(a=>a.gatilho===k));
   if(livres.length)btn(raiz,'Novo movimento',()=>mudar(()=>{
     const k=livres[0];indice=r.clipes.length;frame=0;tocando=false;
     r.clipes.push({nome:gatilhos[k],gatilho:k,duracao:k==='walk'?.58:1.6,quadros:[{},{}]});
   })).id='novo-clipe';
   let cHighlight;
   if(c){
     btn(raiz,'Remover movimento',()=>mudar(()=>{r.clipes.splice(indice,1);indice=-1}));
     campo(raiz,'Nome',c,'nome');
     campo(raiz,'Gatilho',c,'gatilho',Object.fromEntries(Object.entries(gatilhos).filter(([k])=>livres.includes(k)||c.gatilho===k)));
     const dur=campo(raiz,'Duração total em segundos',c,'duracao');dur.step='.05';dur.min='.15';dur.max='30';
     el(raiz,'p','O gesto por tecla toca uma vez. Foco e proximidade repetem enquanto a condição durar. A proximidade vale para NPCs.');
     el(raiz,'h3','Quadros');
     const passos=c.quadros.map((a,i)=>{
       const b=btn(raiz,String(i+1),()=>{frame=i;tocando=false;render()});
       b.classList.toggle('ativo',frame===i);return b;
     });
     if(c.quadros.length<32)btn(raiz,'Duplicar quadro',()=>mudar(()=>{c.quadros.splice(++frame,0,structuredClone(q));tocando=false}));
     if(c.quadros.length>1)btn(raiz,'Apagar quadro',()=>mudar(()=>{c.quadros.splice(frame,1);tocando=false}));
     cHighlight=i=>passos.forEach((b,j)=>b.classList.toggle('ativo',j===i));
   }

   el(raiz,'p','Arraste as juntas na prévia ou use os deslocamentos em pixels. A base vale para todos os quadros.');
   const sel=escolha('Articulação',juntas,art,v=>art=v);sel.id='junta';
   const controles=['Horizontal','Vertical'].map((n,d)=>{
     const a=el(el(raiz,'label',n),'input','');
     Object.assign(a,{type:'number',min:-24,max:24,value:q[art]?.[d]||0});
     a.onchange=()=>mudar(()=>{tocando=false;(q[art]??=[0,0])[d]=a.valueAsNumber},false);
     return a;
   });
   btn(raiz,'Zerar junta',()=>mudar(()=>{delete q[art]}));
   let pts,arrasto;
   const xy=(ev,canvas=cv)=>{
     const b=canvas.getBoundingClientRect();
     return [(ev.clientX-b.left)*canvas.width/b.width,(ev.clientY-b.top)*canvas.height/b.height];
   };
   cv.onpointerdown=e=>{
     if(!pts||!ossos)return;
     if(tocando){tocando=false;player.textContent='Reproduzir';aviso('Pausado no quadro escolhido. Arraste a junta para ajustar.');return}
     const [x,y]=xy(e),dist=k=>Math.hypot(pts[k][0]-x,pts[k][1]-y);
     const k=Object.keys(juntas).sort((a,b)=>dist(a)-dist(b))[0];
     if(dist(k)>14)return;
     art=sel.value=k;cv.setPointerCapture(e.pointerId);
     arrasto={origem:[x,y],base:q[k]||[0,0]};
     controles.forEach((a,d)=>a.value=arrasto.base[d]);
   };
   cv.onpointermove=e=>{
     if(!arrasto)return;
     arrasto.delta=xy(e).map((n,d)=>Math.max(-24,Math.min(24,arrasto.base[d]+Math.round((n-arrasto.origem[d])/3))));
     controles.forEach((a,d)=>a.value=arrasto.delta[d]);
   };
   cv.onpointerup=()=>{
     const novo=arrasto?.delta;arrasto=null;
     if(novo)mudar(()=>{q[art]=novo},false);
   };
   cv.onpointercancel=()=>{arrasto=null;render()};
   el(raiz,'h3','Peças em pixel art');
   if(r.pecas.length<12)btn(raiz,'Desenhar peça',()=>mudar(()=>{
     peca=r.pecas.length;
     r.pecas.push({nome:'Peça '+(peca+1),encaixe:art,camada:'frente',x:0,y:0,pixels:{}});
   })).id='nova-peca-pose';
   peca=Math.max(0,Math.min(peca,r.pecas.length-1));
   const v=r.pecas[peca];
   if(v){
     escolha('Peça',r.pecas.map(v=>v.nome),peca,i=>peca=+i);
     campo(raiz,'Nome',v,'nome');campo(raiz,'Prender em',v,'encaixe',juntas);campo(raiz,'Camada',v,'camada',camadas);
     campo(raiz,'Deslocamento X',v,'x');campo(raiz,'Deslocamento Y',v,'y');
     const a=el(raiz,'input','');a.type='color';a.value=tinta;a.oninput=()=>tinta=a.value;
     let apagar=false,pincel;
     const borracha=btn(raiz,'Borracha',()=>{apagar=!apagar;borracha.classList.toggle('ativo',apagar)});
     const b=el(raiz,'canvas','');b.width=b.height=256;b.style.maxWidth='280px';b.id='pixels-peca';
     const h=b.getContext('2d');
     function grade(){
       for(let i=0;i<256;i++){
         const x=i%16,y=i>>4;
         h.fillStyle=(pincel||v.pixels)[i]||((x+y)%2?'#39505b':'#243846');
         h.fillRect(x*16,y*16,16,16);
       }
     }
     grade();
     b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);pincel={...v.pixels};b.onpointermove(e)};
     b.onpointermove=e=>{
       if(!pincel)return;
       const [x,y]=xy(e,b).map(n=>Math.floor(n/16));
       if(x<0||y<0||x>=16||y>=16)return;
       if(apagar)delete pincel[x+y*16];else pincel[x+y*16]=tinta;
       grade();
     };
     b.onpointerup=()=>{if(pincel)mudar(()=>v.pixels=pincel,false);pincel=null};
     b.onpointercancel=()=>{pincel=null;grade()};
     btn(raiz,'Remover peça',()=>mudar(()=>r.pecas.splice(peca,1)));
   }
   btn(raiz,'Restaurar esqueleto original',()=>mudar(()=>{delete p.poses20[id]}));
   return t=>{
     g.clearRect(0,0,388,314);
     const fase=tocando?(t/(c?.duracao||3.4))%1:frame/(c?.quadros.length||1);
     if(c)cHighlight(Math.floor(fase*c.quadros.length));
     const vis=arrasto?.delta?{...q,[art]:arrasto.delta}:q;
     const clipe=arrasto?.delta?{quadros:[vis]}:c;
     const previo=arrasto?.delta&&!c?{quadros:[Object.fromEntries(Object.entries(vis).map(([k,v])=>[k,v.map((n,d)=>n-(q[k]?.[d]||0))]))]}:clipe;
     pts=VistaRotas.pessoa(g,194,260,0,t,c?.gatilho==='walk',dir,198,null,p.medidas?.[id],p.elenco[id],{id},[previo,fase]).pontos;
     if(!ossos)return;
     g.strokeStyle='#75e3d5';g.lineWidth=1.5;
     for(const linha of [['cabeca','peito','cintura'],...['E','D'].flatMap(l=>[['peito','ombro'+l,'cotovelo'+l,'mao'+l],['cintura','coxa'+l,'joelho'+l,'pe'+l]])]){
       g.beginPath();for(const k of linha)g.lineTo(...pts[k]);g.stroke();
     }
     for(const k of Object.keys(juntas)){
       g.fillStyle=k===art?'#ffca58':'#e9ffff';g.beginPath();g.arc(...pts[k],k===art?6:4,0,Math.PI*2);g.fill();
     }
   };
 }
 const api={editar,validar,aplicar,acionar,desenhar,amostra,modificar,movimento};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Poses20=api;
})();

