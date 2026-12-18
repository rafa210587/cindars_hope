'use strict';
(()=>{
 const botoes={equipar:'Equipar',retirar:'Retirar',usar:'Beber',consumir:'Consumir',direita52:'Mão direita',esquerda52:'Mão esquerda',guardar52:'Guardar',reparar:'Reparar',vender:'Vender',atalho:'Atribuir atalho'};
 const padrao=pagina=>({pagina,titulo:'Inventário',espacos:40,sementes:99,colunas:5,linhas:3,cor:'#18251f',botoes:{...botoes}});
 const rpg=()=>typeof module==='undefined'?Rpg50:require('./rpg50');
 const vida=()=>typeof module==='undefined'?Vida50:require('./vida50');
 const motor=()=>typeof module==='undefined'?MotorRotas:require('./motor');
 const ok=(a,t)=>{if(!a)throw Error('Inventário · '+t)};
 const int=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const nome=v=>typeof v==='string'&&v.length<=48&&!/[<>\x00-\x1f]/.test(v);
 function validar(p){
   const a=p.mochila53;
   ok(a&&p.telas30&&(p.rpg50||p.vida50)&&int(a.pagina,1,p.telas30.telas.length-1),'selecione uma tela secundária.');
   ok(nome(a.titulo)&&a.titulo.trim()&&/^#[a-f0-9]{6}$/i.test(a.cor),'título ou cor inválidos.');
   ok(int(a.sementes,1,9999)&&int(a.espacos,1,200)&&int(a.colunas,2,8)&&int(a.linhas,1,8),'revise o número de espaços, colunas e linhas.');
   for(const k of Object.keys(botoes))ok(nome(a.botoes?.[k]),'nome de botão inválido.');
 }
 function editar({p,raiz,btn,el,campo,mudar}){
   if(!p.telas30||!(p.rpg50||p.vida50))return;
   const a=p.mochila53;
   if(!a){
     if(p.telas30.telas.length>1)btn(raiz,'Vincular inventário interativo',()=>mudar(()=>{p.mochila53=padrao(1)})).id='ativar-mochila53';
     return;
   }
   const d=el(raiz,'details','');el(d,'summary','Inventário e equipamentos');
   const op=Object.fromEntries(p.telas30.telas.map((t,i)=>[i,t.nome]).slice(1));
   for(const [k,n] of Object.entries({pagina:'Tela de destino substituída',titulo:'Título do inventário',cor:'Fundo',espacos:'Espaços visuais mínimos',sementes:'Sementes por pilha',colunas:'Colunas',linhas:'Linhas por página'})){
     campo(d,n,a,k,k==='pagina'?op:undefined).id='m53-bolsa-'+k;
   }
   el(d,'p','O botão da tela principal que leva ao destino escolhido abrirá o inventário. Personalize cada comando ou deixe o nome vazio para desativá-lo. Reparos e vendas exigem um posto ao alcance.');
   for(const [k,n] of Object.entries(botoes))campo(d,n,a.botoes,k).id='m53-botao-'+k;
   btn(d,'Desvincular inventário',()=>mudar(()=>{delete p.mochila53}));
 }
 const vazio=()=>({ordem:[],atalhos:Array(6).fill(null),selecionado:0});
 function extrair(p,v){
   if(!v.pack&&!v.quick)return {};
   ok(!v.pack||Array.isArray(v.pack)&&v.pack.length<=200,'espaços incompatíveis.');
   ok(!v.quick||Array.isArray(v.quick)&&v.quick.length===6,'seis atalhos esperados.');
   const id=k=>k===null||typeof k==='string'&&k.length<=120&&p.vida50.itens.some(t=>t.id===k);
   const pack=(v.pack||[]).map(b=>{
     if(b===null)return null;
     ok(b&&id(b.id)&&b.id&&int(b.n,1,999999),'pilha inválida.');
     return {id:b.id,n:b.n};
   });
   const quick=(v.quick||vazio().atalhos).map(k=>id(k)?k:null);
   return {pack,quick,selectedItemSlot:int(v.selectedItemSlot,0,pack.length-1)?v.selectedItemSlot:0};
 }
 function aplicar(p,s,v){
   const a=extrair(p,v);
   if(a.pack)s.mochila53={ordem:a.pack,atalhos:a.quick,selecionado:a.selectedItemSlot};
 }
 function catalogo(p,s){
   const r=p.rpg50,z=r?rpg().consultar(r,s):null,h=z?.heranca;
   const itens=new Map();
   for(const t of p.vida50?.itens||[]){
     const n=s.vida50.bolsa[t.id];
     if(n>0)itens.set(t.id,{id:t.id,n,nome:t.nome,tipo:t.alimento||t.energia?'alimento':'item',pilha:p.vida50.cultivos.some(c=>c.id===t.id)?p.mochila53.sementes:t.pilha||99,valor:t.valor,vida:t});
   }
   for(const [j,t] of (r?.itens||[]).entries()){
     const i=j+1,n=z.itens[i];if(!(n>0))continue;
     const id=t.vidaId||'rpg/'+i;
     itens.set(id,{pilha:99,...itens.get(id),id,n,nome:t.nome,tipo:t.tipo,rpg:i,valor:t.valor,forca:t.forca,qualidade:z.qualidade[i],uso:z.uso[i],max:t.duracao,equipado:z.arma===i?'Mão direita':z.armadura===i?'Armadura':''});
   }
   if(h)for(const [j,[id,nome,dano,,,,dupla]] of r.arsenal52.armas.entries()){
     if(!Object.hasOwn(h.uso,id))continue;
     const equipado=h.direita===id?(dupla?'Duas mãos':'Mão direita'):h.esquerda===id?'Mão esquerda':'';
     itens.set('arsenal/'+id,{id:'arsenal/'+id,nome,n:1,tipo:'arma',pilha:1,legado:j+1,forca:dano,uso:h.uso[id],max:h.maximo[id],dupla,equipado});
   }
   return itens;
 }
 function grade(p,s,itens=catalogo(p,s)){
   const a=s.mochila53||vazio(),restantes=new Map(Array.from(itens,([id,t])=>[id,t.n]));
   const lista=Array(Math.max(a.ordem.length,p.mochila53.espacos)).fill(null);
   function colocar(i,t,n){lista[i]={...t,qtd:n};restantes.set(t.id,restantes.get(t.id)-n)}
   for(const [i,b] of a.ordem.entries()){
     const t=itens.get(b?.id);if(!t)continue;
     const n=Math.min(b.n,restantes.get(t.id),t.pilha);if(n>0)colocar(i,t,n);
   }
   let i=0;
   for(const [id,t] of itens){
     while(restantes.get(id)>0){
       while(lista[i])i++;
       // Quantidades grandes são agrupadas na última pilha visível de cada tipo.
       colocar(i,t,i>=199?restantes.get(id):Math.min(restantes.get(id),t.pilha));i++;
     }
   }
   return lista;
 }
 function usos(p,s,t){
   const a=p.mochila53.botoes,z=s.rpg50,h=z?.heranca,r=p.rpg50;
   const op=[];
   const add=k=>{if(a[k])op.push(k)};
   if(t.legado){
     if(t.equipado)add('guardar52');
     if(t.uso>0&&h.direita!==t.id.slice(8))add('direita52');
     if(t.uso>0&&!t.dupla&&!t.equipado&&!r.arsenal52.armas.some(v=>v[0]===h.direita&&v[6]))add('esquerda52');
   }
   if(t.rpg){
     if(t.equipado)add('retirar');
     else if(['arma','armadura'].includes(t.tipo)&&t.uso>0)add('equipar');
     if(t.tipo==='pocao'&&z.vida<r.classes[z.classe-1].vida+4*(z.nivel-1))add('usar');
   }
   if(t.vida&&(t.vida.alimento||t.vida.energia))add('consumir');
   return op;
 }
 function agir(p,s,cmd){
   const a=p.mochila53;
   ok(a&&!s.final&&!s.rpg50?.arena&&!s.profundezas50?.nivel&&cmd?.tipo==='mochila53','painel indisponível.');
   const t=catalogo(p,s).get(cmd.item),k=cmd.acao;
   ok(t&&Object.keys(cmd).length===(k==='atalho'?4:3),'item ausente ou ação inválida.');
   if(k==='atalho'){
     ok(a.botoes.atalho&&int(cmd.indice,0,5),'atalho inválido.');
     const d=s.mochila53??=vazio();
     const novo=d.atalhos[cmd.indice]===t.id?null:t.id;d.atalhos[cmd.indice]=novo;
     return novo?'Atalho '+(cmd.indice+1)+' · '+t.nome:'Atalho liberado.';
   }
   ok(usos(p,s,t).includes(k),'ação indisponível para este item.');
   if(k==='consumir'){
     const m=p.mapas.find(m=>m.id===s.mapa);
     const alvo=m.objetos.find(o=>{const l=[];vida().opcoes(p,s,o,l);return l.length});
     ok(alvo,'a região não oferece ações de Vida.');
     const op=vida().opcoesVida(p,s,alvo).l;
     const matches=op.map((o,i)=>o.rotulo==='Consumir '+t.vida.nome?i:-1).filter(i=>i>=0);
     ok(matches.length===1,'há mais de um alimento com este nome.');
     return vida().agir(p,s,{tipo:'vida50',objeto:alvo.id,indice:matches[0]});
   }
   return rpg().bolsa(p,s,{acao:k,id:t.legado||t.rpg});
 }
 function postos(p,s,t){
   if(!(t.legado||t.rpg))return [];
   const a=p.mochila53.botoes,resultado=[],m=motor().mapa(p,s);
   for(const posto of p.rpg50.postos){
     const o=m.objetos.find(o=>o.id===posto.objeto);if(!o)continue;
     const reparo=a.reparar&&['oficina','tudo'].includes(posto.servico)&&['arma','armadura'].includes(t.tipo)&&t.uso<t.max;
     const venda=a.vender&&['loja','tudo'].includes(posto.servico)&&t.rpg;
     if(!(reparo||venda)||motor().caminho(p,s,o.i)?.length!==0)continue;
     const add=(acao,nome)=>resultado.push({nome,cmd:{tipo:'rpg50',objeto:o.id,acao,id:t.legado||t.rpg}});
     if(reparo)add(t.legado?'restaurar52':'reparar',a.reparar+' · '+p.rpg50.reparo);
     if(venda)add('vender',a.vender+' · '+Math.floor(t.valor/2));
   }
   return resultado;
 }
 const estilo=`
 #mochila53{color:#f7eed8;background:var(--base);border:1px solid #b79655;box-shadow:0 0 0 3px #241912,0 18px 72px #000b;border-radius:12px;width:min(930px,96vw);max-height:94dvh;padding:20px;overflow:auto;font:14px/1.35 system-ui}
 #mochila53::backdrop{background:#050d10a6}
 #mochila53 header,#mochila53 nav{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:12px}
 #mochila53 h2,#mochila53 h3{font:700 24px Georgia;color:#ffdb93;margin:4px 0 10px}
 #mochila53 h2{margin-right:auto}
 #mochila53 h3{font-size:19px}
 #mochila53 button,#mochila53 input{background:#ffffff0a;border:1px solid #b5bba53d;box-shadow:none;color:inherit;font:600 13px system-ui;min-height:36px;padding:7px 11px;border-radius:5px}
 #mochila53 button:enabled:hover,#mochila53 button[aria-pressed=true]{background:#ffd78e21;border-color:#e2bb6a}
 #mochila53 input{width:min(195px,100%);background:#0a1513;margin-right:auto}
 #mochila53 .painel{display:grid;grid-template-columns:minmax(0,2fr) minmax(220px,1fr);gap:18px}
 #mochila53 .itens{display:grid;grid-template-columns:repeat(var(--col),minmax(0,1fr));gap:6px;margin-bottom:14px}
 #mochila53 .itens button{min-height:76px;position:relative;padding:5px 3px;background:#08100f66;overflow-wrap:anywhere;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:4px;justify-content:center}
 #mochila53 .itens span{font-size:20px;color:#e1bd76}
 #mochila53 .itens b{position:absolute;right:5px;top:3px;color:#fff2cf}
 #mochila53 .itens small{position:absolute;left:4px;top:3px}
 #mochila53 aside{background:#050e0b66;padding:16px;border-radius:8px;border:1px solid #f4ce793a}
 #mochila53 aside p{margin:6px 0 12px}
 #mochila53 [role=status]{display:block;color:#ffdb93;min-height:22px;margin:6px 0}
 #mochila53 .vestido{display:flex;gap:6px;flex-wrap:wrap;padding-bottom:12px;border-bottom:1px solid #8f906a66;margin-bottom:14px}
 #mochila53 .vestido button{color:#8dddaf}
 #mochila53 .atalhos{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
 #mochila53 .atalhos button{font-size:12px;overflow-wrap:anywhere;padding:5px}
 @media(max-width:760px){#mochila53{padding:12px}#mochila53 .painel{grid-template-columns:1fr;gap:4px}#mochila53 .atalhos{grid-template-columns:repeat(3,1fr)}#mochila53 .itens{grid-template-columns:repeat(3,minmax(0,1fr))}}
 `;
 function abrir(p,s,enviar,fechar){
   const a=p.mochila53,d=document.createElement('dialog');d.id='mochila53';d.setAttribute('aria-label',a.titulo);
   d.style.setProperty('--base',a.cor);d.style.setProperty('--col',a.colunas);
   const el=(pai,tag,texto='',classe='')=>{const e=document.createElement(tag);e.textContent=texto;e.className=classe;pai.append(e);return e};
   const btn=(pai,nome,fn)=>{const b=el(pai,'button',nome);b.type='button';b.onclick=fn;return b};
   el(d,'style',estilo);
   const header=el(d,'header');el(header,'h2',a.titulo);
   const moedas=el(header,'span');
   btn(header,'Voltar',()=>d.close()).id='fechar-mochila53';
   const busca=el(d,'nav'),texto=el(busca,'input');texto.type='search';texto.placeholder='Procurar item';texto.setAttribute('aria-label',texto.placeholder);
   const contagem=el(busca,'span');
   let mostrar=false,atual=s.mochila53?.selecionado||0,pagina=0,atalhos=false;
   const alternar=btn(busca,'Mostrar vazios',()=>{mostrar=!mostrar;pagina=0;exibir()});
   const corpo=el(d,'div','','painel'),esq=el(corpo,'div'),gradeEl=el(esq,'div','','itens'),nav=el(esq,'nav'),direita=el(corpo,'aside');
   const aviso=el(d,'output');aviso.setAttribute('role','status');
   const atalhosEl=el(d,'div','','atalhos');
   const normalizar=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
   function atuar(cmd){
     try{aviso.textContent=enviar(cmd);atalhos=false}catch(e){aviso.textContent=e.message}
     exibir();
   }
   function exibir(ir=false){
     const registros=catalogo(p,s),lista=grade(p,s,registros),q=normalizar(texto.value.trim());
     const indices=lista.map((t,i)=>t?normalizar(t.nome+' '+t.tipo).includes(q)?i:-1:mostrar&&!q?i:-1).filter(i=>i>=0);
     if(!indices.includes(atual))atual=indices[0]??0;
     const tamanho=matchMedia('(max-width:760px)').matches?12:a.colunas*a.linhas;
     const paginas=Math.max(1,Math.ceil(indices.length/tamanho));
     pagina=Math.max(0,Math.min(paginas-1,ir?Math.floor(indices.indexOf(atual)/tamanho):pagina));
     function escolher(i){atual=i;atalhos=false;aviso.textContent='';texto.value='';exibir(true)}
     moedas.textContent='◈ '+s.moedas;
     contagem.textContent=lista.filter(Boolean).length+' / '+lista.length+' espaços ocupados';
     alternar.textContent=mostrar?'Ocultar vazios':'Mostrar vazios';
     alternar.setAttribute('aria-pressed',String(mostrar));
     for(const e of [gradeEl,nav,direita,atalhosEl])e.replaceChildren();
     for(const i of indices.slice(pagina*tamanho,(pagina+1)*tamanho)){
       const t=lista[i],b=btn(gradeEl,'',()=>escolher(i));b.dataset.slot=i;
       b.setAttribute('aria-pressed',String(i===atual));
       b.setAttribute('aria-label','Espaço '+(i+1)+' · '+(t?t.nome+' × '+t.qtd:'Vazio'));
       el(b,'small',i+1);
       if(!t){el(b,'span','·');continue}
       el(b,'span',({armadura:'♜',arma:'⚔',alimento:'♨',pocao:'⚗',material:'◆'})[t.tipo]||'✦');
       el(b,'b','×'+t.qtd);b.append((t.equipado?'✓ ':'')+t.nome);
     }
     if(!indices.length)el(gradeEl,'p','Nenhum item.');
     const mudar=k=>{pagina+=k;atual=indices[pagina*tamanho];atalhos=false;exibir()};
     btn(nav,'Anterior',()=>mudar(-1)).disabled=!pagina;
     el(nav,'span',pagina+1+' / '+paginas);
     btn(nav,'Próxima',()=>mudar(1)).disabled=pagina+1>=paginas;
     el(direita,'h3','Equipamento');
     const equips=el(direita,'div','','vestido');
     for(const t of registros.values())if(t.equipado)btn(equips,t.equipado+' · '+t.nome,()=>escolher(lista.findIndex(v=>v?.id===t.id)));
     if(!equips.children.length)el(equips,'span','Sem equipamento');
     const t=indices.includes(atual)?lista[atual]:null;
     if(t){
       el(direita,'h3',t.nome);el(direita,'p',t.n+' un. · '+t.tipo+(t.dupla?' · duas mãos':''));
       if(t.tipo==='arma'||t.tipo==='armadura'){
         el(direita,'p',(t.tipo==='arma'?'Ataque':'Defesa')+' +'+t.forca+' · Durabilidade '+t.uso+'/'+t.max+(t.qualidade?' · Qualidade '+t.qualidade:''));
       }
       if(t.vida?.energia||t.vida?.alimento)el(direita,'p','Alimento '+t.vida.alimento+' · Vigor '+t.vida.energia);
       const comandos=el(direita,'nav');
       for(const acao of usos(p,s,t))btn(comandos,a.botoes[acao],()=>atuar({tipo:'mochila53',acao,item:t.id})).dataset.bolsa53=acao;
       for(const {nome,cmd} of postos(p,s,t))btn(comandos,nome,()=>atuar(cmd)).dataset.bolsa53=cmd.acao;
       if(a.botoes.atalho)btn(comandos,a.botoes.atalho,()=>{atalhos=!atalhos;aviso.textContent=atalhos?'Escolha um atalho abaixo. Repita no mesmo espaço para liberar.':'';exibir()}).setAttribute('aria-pressed',String(atalhos));
     }
     if(a.botoes.atalho)for(const [i,id] of (s.mochila53?.atalhos||vazio().atalhos).entries()){
       const alvo=registros.get(id);
       const b=btn(atalhosEl,(i+1)+' · '+(alvo?.nome||'Livre'),()=>{
         if(atalhos&&t)atuar({tipo:'mochila53',acao:'atalho',item:t.id,indice:i});
         else escolher(lista.findIndex(v=>v?.id===id));
       });b.disabled=!(atalhos&&t)&&!alvo;b.dataset.atalho53=i;
     }
   }
   texto.oninput=()=>{pagina=0;atalhos=false;exibir()};
   d.onclose=()=>{d.remove();fechar()};
   d.onkeydown=e=>{if(e.target!==texto&&e.code==='KeyI'&&!e.repeat)d.close()};
   exibir(true);document.body.append(d);d.showModal();
 }
 const api={editar,validar,padrao,extrair,aplicar,catalogo,grade,usos,postos,agir,abrir};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Mochila53=api;
})();
