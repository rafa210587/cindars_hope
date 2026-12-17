'use strict';
(()=>{
 const painel=()=>typeof module==='undefined'?Painel20:require('./painel20');
 const gatilhos={inicio:'Início da partida',passo:'Passo',acao:'Ação',rpg50:'RPG',interior:'Interior',fisica:'Impacto',final:'Final',regiao:'Mudança de região'};
 const formas={centelha:'Centelhas',chuva:'Chuva',anel:'Onda circular',nevoa:'Névoa',nenhum:'Sem partículas'};
 const sons={'':'Silêncio',passo:'Passo',giro:'Giro',coleta:'Coleta',viagem:'Viagem',carta:'Carta',fim:'Fim'};
 const ondas={sine:'Seno',triangle:'Triângulo',square:'Quadrada',sawtooth:'Serra'};
 const plano=()=>({forma:'centelha',cor:'#ffc863',x:50,y:45,quantidade:25,duracao:1800,velocidade:60,tamanho:5,som:'coleta',texto:'',sprite:'',destinoX:50,destinoY:45,faixas:'nao'});
 const criar=()=>({sequencias:[{nome:'Cena 1',gatilho:'inicio',alvo:'',mapa:'',planos:[plano()]}]});
 const ok=(cond,msg)=>{if(!cond)throw Error('Efeitos · '+msg)};
 const opc=(l,v)=>typeof v==='string'&&Object.hasOwn(l,v);
 const inteiro=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
 const txt=(v,n)=>typeof v==='string'&&v.length<=n&&!/[<>]/.test(v);
 function validar(p){
   const d=p.efeitos50;
   if(d===undefined)return;
   ok(Array.isArray(d?.sequencias)&&d.sequencias.length<=64,'máximo de 64 cenas.');
   for(const c of d.sequencias){
     ok(c&&txt(c.nome,70)&&c.nome.trim()&&opc(gatilhos,c.gatilho)&&Array.isArray(c.planos)&&inteiro(c.planos.length,1,32),'confira disparo, nome ou planos.');
     ok((c.mapa===''||p.mapas.some(m=>m.id===c.mapa))&&(c.alvo===''||p.mapas.some(m=>m.objetos.some(o=>o.id===c.alvo))),'mapa ou alvo ausente.');
     for(const a of c.planos){
       ok(a&&opc(formas,a.forma)&&opc(sons,a.som)&&txt(a.cor,7)&&/^#[a-f0-9]{6}$/i.test(a.cor)&&txt(a.texto,180)&&['sim','nao'].includes(a.faixas),'cor, fala ou efeito inválido.');
       ok([a.x,a.y,a.destinoX,a.destinoY].every(v=>inteiro(v,0,100))&&inteiro(a.quantidade,1,200)&&inteiro(a.duracao,100,30000)&&inteiro(a.velocidade,0,250)&&inteiro(a.tamanho,1,64),'posição ou duração fora do intervalo.');
       ok(a.sprite===''||p.artes30?.sprites.some(v=>v.id===a.sprite),'sprite ausente.');
       if(a.trilha!==undefined){
         const b={...painel().criar(),...a.trilha};
         ok(a.trilha&&txt(a.trilha.melodia,768)&&opc(ondas,a.trilha.onda)&&Number.isFinite(a.trilha.ritmo)&&Object.keys(a.trilha).length===3,'trilha inválida.');
         painel().validar({painel20:b});
       }
     }
   }
 }
 const vivos=new WeakMap();
 function sinal(p,s,cmd){
   if(!s||!p.efeitos50)return;
   let q=vivos.get(s);
   if(!q||cmd.tipo==='inicio'){
     q={mapa:s.mapa,final:false,ativos:[],mudou:false};vivos.set(s,q);
   }
   const eventos=[cmd.tipo];
   if(q.mapa!==s.mapa)eventos.push('regiao');
   if(s.final&&!q.final)eventos.push('final');
   q.final=!!s.final;q.mapa=s.mapa;
   for(const c of p.efeitos50.sequencias){
     if(!eventos.includes(c.gatilho)||c.mapa&&c.mapa!==s.mapa||c.alvo&&c.alvo!==cmd.objeto||q.ativos.some(v=>v.c===c))continue;
     if(q.ativos.length===8)q.ativos.shift();
     q.ativos.push({c,i:0,inicio:null,som:false});
   }
 }
 function desenhar(g,p,a,u,w,h,t){
   const f=u*u*(3-2*u),x=(a.x+(a.destinoX-a.x)*f)*w/100,y=(a.y+(a.destinoY-a.y)*f)*h/100;
   g.save();g.globalAlpha=Math.min(1,u*7,(1-u)*7);
   if(a.faixas==='sim'){g.fillStyle='#050916ec';g.fillRect(0,0,w,h*.11);g.fillRect(0,h*.87,w,h*.13)}
   g.fillStyle=a.cor;
   if(a.forma!=='nenhum')for(let i=0;i<a.quantidade;i++){
     const ang=2*Math.PI*i/a.quantidade,d=a.velocidade*u,r=a.tamanho;
     let px=x,py=y;
     if(a.forma==='chuva'){px=w*((i*.618)%1);py=h*((i*.347+u*a.velocidade/100)%1)}
     else if(a.forma==='nevoa'){px=x+w*((i*.823)%1-.5)+Math.sin(ang+u*2)*d;py=y+h*((i*.573)%1-.5)-d*.3}
     else{const raio=d*(a.forma==='anel'?1:.4+(i*.8753)%1);px+=Math.cos(ang)*raio;py+=Math.sin(ang)*raio+(a.forma==='anel'?0:u*u*50)}
     g.fillRect(Math.round(px),Math.round(py),r,a.forma==='chuva'?r*3:r);
   }
   if(a.sprite)globalThis.Artes30?.sprite(g,p,a.sprite,x,y,t,3);
   if(a.texto){
     g.font='bold '+Math.min(24,Math.max(13,w/40))+'px system-ui';g.textAlign='center';
     g.shadowColor='#10131c';g.shadowBlur=4;g.fillStyle='#fff5db';
     const linhas=[''];for(const palavra of a.texto.split(/\s+/)){
       const i=linhas.length-1,j=[linhas[i],palavra].filter(Boolean).join(' ');
       if(linhas[i]&&g.measureText(j).width>w*.86)linhas.push(palavra);else linhas[i]=j;
     }
     linhas.forEach((l,i)=>g.fillText(l,w*.5,h*.95-(linhas.length-i-1)*Math.min(28,h*.07),w*.9));
   }
   g.restore();
 }
 function renderizar(g,p,s,t,w,h){
   const q=vivos.get(s);if(!q)return;
   const musica=globalThis.MusicaRotas;
   q.ativos=q.ativos.filter(v=>{
     v.inicio??=t;
     const a=v.c.planos[v.i];
     if(!v.som){
       v.som=true;
       if(a.trilha){musica?.configurar({...p.painel20||painel().criar(),...a.trilha});q.mudou=true}
       if(a.som)musica?.efeito(a.som);
     }
     const u=Math.max(0,(t-v.inicio)*1000/a.duracao);
     if(u<1){desenhar(g,p,a,u,w,h,t);return true}
     v.inicio=null;v.som=false;return ++v.i<v.c.planos.length;
   });
   if(q.mudou&&!q.ativos.length){musica?.configurar(p.painel20);q.mudou=false}
 }
 let cena=0,quadro=0;
 function editar({p,raiz:F,el,btn,campo,mudar,render}){
   el(F,'h2','Efeitos e sequências');
   const d=p.efeitos50;
   if(!d){btn(F,'Criar sequência',()=>mudar(()=>{p.efeitos50=criar();cena=quadro=0})).id='ativar-efeitos50';return}
   btn(F,'Nova sequência',()=>mudar(()=>{
     cena=d.sequencias.length;quadro=0;d.sequencias.push({...criar().sequencias[0],nome:'Cena '+(cena+1)});
   })).id='sequencia50';
   if(!d.sequencias.length)return;
   if(!d.sequencias[cena])cena=quadro=0;
   function sel(id,label,itens,i,fn){
     const k=el(el(F,'label',label),'select','');k.id=id;
     itens.forEach((nome,i)=>k.add(new Option(nome,i)));k.value=i;k.onchange=()=>{fn(+k.value);render()};
   }
   const c=d.sequencias[cena];if(!c.planos[quadro])quadro=0;
   sel('cena50','Sequência',d.sequencias.map(o=>o.nome),cena,v=>{cena=v;quadro=0});
   campo(F,'Nome da cena',c,'nome');campo(F,'Evento',c,'gatilho',gatilhos);
   campo(F,'Região',c,'mapa',{'':'Todas',...Object.fromEntries(p.mapas.map(m=>[m.id,m.nome]))});
   campo(F,'Peça que disparou a ação',c,'alvo',{'':'Qualquer',...Object.fromEntries(p.mapas.flatMap(m=>m.objetos.map(o=>[o.id,o.nome])))});
   const a=c.planos[quadro],cv=el(F,'canvas','');cv.width=480;cv.height=270;cv.style.width='100%';
   sel('editar-plano50','Plano',c.planos.map((o,i)=>(i+1)+' · '+formas[o.forma]),quadro,i=>quadro=i);
   btn(F,'Duplicar plano',()=>mudar(()=>c.planos.splice(++quadro,0,structuredClone(a)))).id='plano50';
   if(c.planos.length>1)btn(F,'Remover plano',()=>mudar(()=>c.planos.splice(quadro,1)));
   campo(F,'Partículas',a,'forma',formas);campo(F,'Cor',a,'cor');
   const g=el(F,'div','');g.className='pares';
   for(const [k,n] of Object.entries({x:'Início X %',y:'Início Y %',destinoX:'Fim X %',destinoY:'Fim Y %',duracao:'Duração em ms',quantidade:'Quantidade',velocidade:'Deslocamento',tamanho:'Tamanho'}))campo(g,n,a,k);
   campo(F,'Sprite animado',a,'sprite',{'':'Nenhum',...Object.fromEntries((p.artes30?.sprites||[]).map(o=>[o.id,o.nome]))});
   campo(F,'Fala ou legenda',a,'texto');campo(F,'Faixas de cinema',a,'faixas',{sim:'Exibir',nao:'Ocultar'});campo(F,'Efeito sonoro',a,'som',sons);
   if(a.trilha){
     campo(F,'Notas em semitons',a.trilha,'melodia');campo(F,'Ritmo em ms',a.trilha,'ritmo');campo(F,'Timbre',a.trilha,'onda',ondas);
     btn(F,'Remover trilha',()=>mudar(()=>delete a.trilha));
   }else btn(F,'Alterar música durante a cena',()=>mudar(()=>a.trilha={melodia:'0 4 7 12 7 4',ritmo:300,onda:'triangle'})).id='musica50';
   btn(F,'Excluir sequência',()=>mudar(()=>d.sequencias.splice(cena,1)));
   return t=>{
     const g=cv.getContext('2d');g.fillStyle='#132839';g.fillRect(0,0,480,270);
     desenhar(g,p,a,(t*1000/a.duracao)%1,480,270,t);
   };
 }
 const api={criar,validar,editar,sinal,renderizar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Efeitos50=api;
})();

