'use strict';
(()=>{
 const ok=(b,t)=>{if(!b)throw Error('Planta de caverna · '+t)};
 const exp=()=>typeof module==='undefined'?Expedicao52:require('./expedicao52');

 const celula=(x,y,w,h)=>({x:(x+.5)/w,y:(y+.5)/h});
 function criar(p,n,planta,dados){
   ok(typeof planta==='string'&&typeof dados==='string'&&dados.length<120000,'formato inválido.');
   const rows=planta.trim().split(/\r?\n/),w=rows[0].length,h=rows.length;
   ok(w>=5&&w<=192&&h>=5&&h<=128&&rows.every(r=>r.length===w&&/^[.#]+$/.test(r)),'use uma grade retangular de pontos e #.');
   const mine={rows,cell:16,rail:[],lamps:[]},f={depth:n,enemies:[],nodes:[],terrain:{mine}};
   let entrada,saida;
   for(const [i,t] of dados.trim().split(/\r?\n/).entries()){
     if(!t.trim())continue;
     const [k,a,b,tipo,qtd]=t.split('\t'),x=+a-1,y=+b-1;
     ok(Number.isInteger(x)&&Number.isInteger(y)&&rows[y]?.[x]==='.','posição inválida na linha '+(i+1));
     const pos=celula(x,y,w,h),ponto=[x*16+8,y*16+8],id='p'+n+'_'+i;
     if(k==='entrada'){ok(!entrada,'duas entradas.');entrada=ponto}
     else if(k==='saida'){ok(!saida,'duas saídas.');saida=ponto}
     else if(k==='luz')mine.lamps.push(ponto);
     else if(k==='trilho')mine.rail.push(ponto);
     else if(k==='recurso'){
       ok(Number.isInteger(+qtd)&&+qtd>0,'quantidade inválida.');
       f.nodes.push({id,...pos,type:tipo,remaining:+qtd});
     }else{
       const e=p.vida50?.inimigos.find(e=>e.id===tipo);
       ok((k==='inimigo'||k==='chefe'||k==='selado')&&e,'inimigo ou tipo ausente na linha '+(i+1));
       const hp=qtd?Number(qtd):e.hp;ok(Number.isInteger(hp)&&hp>0,'vida inválida.');
       f.enemies.push({id,...pos,type:tipo,boss:k!=='inimigo',sealed:k==='selado',hp,maxHp:hp,dead:false});
     }
   }
   ok(!f.enemies.some(e=>e.sealed)||f.enemies.some(e=>e.boss&&!e.sealed),'inclua um guardião inicial antes dos que estão em espera.');
   ok(entrada&&saida&&(entrada[0]!==saida[0]||entrada[1]!==saida[1]),'marque uma entrada e uma saída diferentes.');
   mine.rail.unshift(entrada);mine.rail.push(saida);
   const q=exp().adaptar(p,f);
   const d=(typeof module==='undefined'?Profundezas50:require('./profundezas50')).caminhos(q.piso,q.entrada,w);
   ok([q.saida,...q.recursos.map(o=>o.i),...q.inimigos.map(o=>o.i)].every(i=>d.has(i)),'há alvos ou saída sem caminho a partir da entrada.');
   return q;
 }
 function desmontar(o){
   const m=o.terrain.mine;
       const w=m.rows[0].length,h=m.rows.length,pos=o=>[1+Math.floor(o.x*w),1+Math.floor(o.y*h)];
       const pontos=(m.rail||[]).map(([x,y],i,r)=>[i===0?'entrada':i===r.length-1?'saida':'trilho',1+Math.floor(x/m.cell),1+Math.floor(y/m.cell)]);
       const luz=(m.lamps||[]).map(([x,y])=>['luz',1+Math.floor(x/m.cell),1+Math.floor(y/m.cell)]);
       const vs=[...pontos,...luz,...o.enemies.map(e=>[e.sealed?'selado':e.boss?'chefe':'inimigo',...pos(e),e.type,e.maxHp]),...o.nodes.map(r=>['recurso',...pos(r),r.type,r.remaining])];
       return {planta:m.rows.join('\n'),dados:vs.map(l=>l.join('\t')).join('\n')};
 }
 function livro(p,n){
   const a=p.profundezas50,t=a.galerias52?.[n],f=a.livro52?.[n];
   return t?criar(p,n,t.planta,t.dados):f?exp().adaptar(p,f):null;
 }
 function conferir(p,k,f){
   ok(objeto(f)&&Number.isInteger(f.depth)&&f.depth>=1&&f.depth<=p.profundezas50.niveis&&String(f.depth)===k,'índice de andar inválido.');
   const q=exp().adaptar(p,f);
   const d=(typeof module==='undefined'?Profundezas50:require('./profundezas50')).caminhos(q.piso,q.entrada,q.w);
   ok([q.saida,...q.inimigos.map(e=>e.i),...q.recursos.map(e=>e.i)].every(i=>d.has(i)),'passagem bloqueada · andar '+k);
 }
 const objeto=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 function revisar(p){
   const lista=p.vida50?.tarefas.filter(t=>t.tipo==='Defeat')||[],a=p.profundezas50;
   const metas=lista.map(t=>({id:t.id,meta:t.quantidade,total:0,alvos:p.vida50.desafios.filter(d=>d.tarefa===t.id).map(d=>({...d,ids:new Set(d.origem.split(','))}))}));
   const gerador=typeof module==='undefined'?Profundezas50:require('./profundezas50');
   for(let n=1;n<=a.niveis&&metas.some(m=>m.total<m.meta);n++){
     const q=livro(p,n)||gerador.gerar(p,a.semente,n);
     for(const e of q.inimigos)for(const t of metas)if(t.alvos.some(d=>d.ids.has(e.tipo)&&(!d.minimo||n>=d.minimo&&n<=d.maximo)))t.total++;
   }
   return metas.filter(m=>m.total<m.meta&&!m.alvos.some(d=>!d.minimo&&a.torneio52?.ondas.some(i=>d.ids.has(i)))).map(m=>m.id+' · '+m.total+' de '+m.meta);
 }
 function validar(p){
   if(p.profundezas50.frente52!==undefined)ok(p.profundezas50.frente52===true,'perspectiva inválida.');
   const t=p.profundezas50.torneio52;
   if(t!==undefined){
     ok(objeto(t)&&t.sede!==p.profundezas50.portal&&p.mapas.some(m=>m.objetos.some(o=>o.id===t.sede)),'sede inválida.');
     ok(Number.isInteger(t.dia)&&t.dia>=1&&t.dia<=112,'dia inválido.');
     ok(Array.isArray(t.ondas)&&t.ondas.length&&t.ondas.length<=50&&t.ondas.every(id=>p.vida50?.inimigos.some(e=>e.id===id)),'oponentes inválidos.');
   }
   if(p.profundezas50.fundos53)(typeof module==='undefined'?Fundos53:require('./fundos53')).validar(p);
   const atlas=p.profundezas50.livro52;
   if(atlas!==undefined){
     ok(objeto(atlas)&&Object.keys(atlas).length<=120,'coleção inválida.');
     for(const [k,f] of Object.entries(atlas))conferir(p,k,f);
   }
   const d=p.profundezas50.galerias52;if(d===undefined)return;
   ok(d&&typeof d==='object'&&!Array.isArray(d),'lista de plantas inválida.');
   for(const [id,t] of Object.entries(d)){
     ok(String(+id)===id&&Number.isInteger(+id)&&+id>=1&&+id<=p.profundezas50.niveis&&t,'andar inválido.');
     criar(p,+id,t.planta,t.dados);
   }
 }
 function editar({p,el,btn,raiz,mudar,aviso},seletor,previa){
   const a=p.profundezas50;
   const f=el(el(raiz,'label','Câmera frontal nas galerias geradas'),'input','');f.type='checkbox';f.id='frente52';f.checked=!!a.frente52;
   f.onchange=()=>mudar(()=>{if(f.checked)a.frente52=true;else delete a.frente52});
   if(p.vida50?.inimigos.length){
     const painel=el(raiz,'details','');el(painel,'summary','Torneio anual');
     const campo=(nome,id,tag='select')=>{const c=el(el(painel,'label',nome),tag,'');c.id=id+'52';return c};
     const sede=campo('Organizador','sede'),dia=campo('Dia do ano','dia-torneio','input'),op=campo('Oponente','oponente'),ondas=campo('Duelo por linha, em ordem','ondas','textarea');
     for(const m of p.mapas)for(const o of m.objetos)if(o.id!==a.portal)el(sede,'option',o.nome+' · '+m.nome).value=o.id;
     for(const i of p.vida50.inimigos)el(op,'option',i.nome).value=i.id;
     const t=a.torneio52;
     dia.type='number';dia.min=1;dia.max=112;dia.value=t?.dia||1;
     if(t){sede.value=t.sede;ondas.value=t.ondas.join('\n')}
     btn(painel,'Adicionar oponente',()=>{ondas.value+=(ondas.value?'\n':'')+op.value});
     btn(painel,'Salvar torneio',()=>mudar(()=>{a.torneio52={sede:sede.value,dia:+dia.value,ondas:ondas.value.trim().split(/\s+/)}})).id='gravar-torneio52';
     if(t)btn(painel,'Remover torneio',()=>mudar(()=>{delete a.torneio52}));
   }
   const carregarArquivos=el(el(raiz,'label','Carregar plantas de andares · JSON individual'),'input','');carregarArquivos.type='file';carregarArquivos.multiple=true;carregarArquivos.accept='.json';carregarArquivos.id='andares52';
   el(raiz,'span','Andares importados · ');el(raiz,'output',String(Object.keys(a.livro52||{}).length)).id='total52';
   el(raiz,'p','Cada arquivo contém uma planta com terreno, criaturas e recursos. Os números presentes substituem as plantas correspondentes. Andares desenhados à mão ficam no lugar das importações até voltar ao modelo.');
   carregarArquivos.onchange=async()=>{
     const files=Array.from(carregarArquivos.files);carregarArquivos.disabled=true;carregarArquivos.value='';
     try{
       ok(files.length>0&&files.length<=a.niveis&&files.reduce((n,f)=>n+f.size,0)<=6*1024*1024,'selecione plantas distintas até 6 MiB.');
       const lote={};
       for(const f of files){
         const andar=JSON.parse(await f.text());FormatoVaalara.seguro(andar);
         const k=String(andar.depth);
         ok(!Object.hasOwn(lote,k),'número repetido · '+f.name);
         conferir(p,k,andar);lote[k]=andar;
       }
       if(!raiz.contains(carregarArquivos))return;
       const atual={...a.livro52,...lote};
       ok(new Blob([JSON.stringify({...p,profundezas50:{...a,livro52:atual}},null,2)]).size<=64*1024*1024,'projeto ultrapassa 64 MiB.');
       mudar(()=>{a.livro52=atual;for(const k in lote)if(a.galerias52)delete a.galerias52[k]});
     }catch(e){aviso(e.message,true)}
     finally{carregarArquivos.disabled=false}
   };
   Fundos53.editar({p,raiz,el,btn,mudar,aviso},seletor);
   const nota=el(raiz,'p','');nota.id='analise52';
   btn(raiz,'Conferir inimigos das missões nesta semente',()=>{
     try{const erros=revisar(p);nota.textContent=erros.length?'Faltam alvos · '+erros.join(', '):'Há fontes para todas as missões. O torneio, se configurado, se repete a cada ano.'}catch(e){aviso(e.message,true)}
   }).id='revisar52';
   const d=el(raiz,'details','');el(d,'summary','Desenhar andar e encontros');
   el(d,'p','Escolha o andar acima. Pinte no quadro e aplique. Use Guardião e depois Guardião em espera para uma sequência. Os guardiões em espera entram na ordem de inclusão. O projeto usa geração automática nos andares sem planta.');
   const ferramenta=el(d,'select','');ferramenta.id='pincel52';
   for(const [k,v] of Object.entries({abrir:'Abrir chão',parede:'Parede',entrada:'Entrada',saida:'Saída',inimigo:'Criatura',chefe:'Guardião',selado:'Guardião em espera',recurso:'Minério',luz:'Lampião',trilho:'Via férrea',apagar:'Retirar marcações'}))ferramenta.add(new Option(v,k));
   const inimigo=el(d,'select','');for(const v of p.vida50?.inimigos||[])inimigo.add(new Option(v.nome,v.id));
   const recurso=el(d,'select','');for(const v of p.vida50?.itens||[])recurso.add(new Option(v.nome,v.id));
   const qtd=el(el(d,'label','Unidades por veio'),'input','');qtd.type='number';qtd.value=1;qtd.min=1;
   const cv=el(d,'canvas','');cv.id='planta-caverna52';cv.style.cssText='width:100%;image-rendering:pixelated;touch-action:none;cursor:crosshair';
   const plan=el(d,'details','');el(plan,'summary','Planta e lista de posições');
   el(plan,'p','Cada ponto é piso e # é parede. Em seguida, uma linha por objeto com colunas de tipo, coluna e linha (contadas de 1), código e quantidade opcional, separadas por tabulação.');
   const t=el(plan,'textarea',''),b=el(plan,'textarea','');t.id='grade52';b.id='encontros52';t.wrap=b.wrap='off';t.rows=9;b.rows=5;
   const info=el(d,'output','');
   const linhas=()=>t.value.trim().split('\n'),itens=()=>b.value.split('\n').filter(Boolean).map(r=>r.split('\t'));
   const paleta={entrada:'#77f3bb',saida:'#ffd34c',inimigo:'#ff7470',chefe:'#ff4be8',selado:'#bb99ff',recurso:'#77ddfa',luz:'#ffee9c',trilho:'#a9adb5'};
   function pintar(){
     const r=linhas();if(!r[0]||r[0].length>192||r.length>128)return;
     cv.width=r[0].length*6;cv.height=r.length*6;const g=cv.getContext('2d');
     for(const [j,l] of r.entries())for(let i=0;i<Math.min(l.length,192);i++){g.fillStyle=l[i]==='.'?'#775a46':'#211c26';g.fillRect(i*6,j*6,6,6)}
     for(const [k,x,y] of itens()){g.fillStyle=paleta[k]||'white';g.fillRect((x-1)*6+1,(y-1)*6+1,5,5)}
     info.textContent=r[0].length+' × '+r.length+' · '+itens().length+' marcações';
   }
   t.oninput=b.oninput=pintar;
   let ultimo=-1;
   function tocar(e){
     const rect=cv.getBoundingClientRect(),r=linhas(),x=Math.floor((e.clientX-rect.left)/rect.width*r[0].length),y=Math.floor((e.clientY-rect.top)/rect.height*r.length);
     if(!r[y]?.[x]||ultimo===y*192+x)return;
     ultimo=y*192+x;const k=ferramenta.value;
     if(k!=='apagar')r[y]=r[y].slice(0,x)+(k==='parede'?'#':'.')+r[y].slice(x+1);
     const a=itens().filter(([tipo,i,j])=>!(+i===x+1&&+j===y+1&&['parede','apagar'].includes(k))&&!(['entrada','saida'].includes(k)&&tipo===k));
     if(Object.hasOwn(paleta,k)){
       const item=[k,x+1,y+1];
       if(k==='recurso')item.push(recurso.value,qtd.value);
       if(k==='inimigo'||k==='chefe'||k==='selado')item.push(inimigo.value);
       a.push(item);
     }
     t.value=r.join('\n');b.value=a.map(v=>v.join('\t')).join('\n');pintar();
   }
   cv.onpointerdown=e=>{ultimo=-1;cv.setPointerCapture(e.pointerId);tocar(e)};
   cv.onpointermove=e=>{if(cv.hasPointerCapture(e.pointerId))tocar(e)};
   function carregar(){
     const k=seletor.value,o=a.livro52?.[k],m=o?.terrain?.mine;
     let v=a.galerias52?.[k];
     if(!v&&m){
       v=desmontar(o);
     }
     t.value=v?.planta||Array(16).fill('.'.repeat(24)).join('\n');
     b.value=v?.dados||'entrada\t2\t2\nsaida\t23\t15';pintar();previa();
   }
   seletor.onchange=carregar;carregar();
   btn(d,'Aplicar andar',()=>mudar(()=>{const n=seletor.value;criar(p,+n,t.value,b.value);(a.galerias52??={})[n]={planta:t.value,dados:b.value};selecionado=+n})).id='aplicar-andar52';
   btn(d,'Restaurar planta importada ou geração',()=>mudar(()=>{if(a.galerias52)delete a.galerias52[seletor.value];selecionado=+seletor.value}));
 }
 let selecionado=1;
 const api={criar,desmontar,livro,revisar,validar,editar,atual:()=>selecionado};
 if(typeof module==='undefined')globalThis.Galerias52=api;else module.exports=api;
})();
