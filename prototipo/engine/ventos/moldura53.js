'use strict';
(()=>{
 const padrao=()=>({
   regiao:'Vale',legenda:'Aventura',marca:'',local:'',campo:'',subsolo:'',
   estacoes:'Primavera|Verão|Outono|Inverno',luas:'Crescente|Cheia|Minguante|Nova',
   cor:'#13201b',vigor:100,repouso:22,meta:60,inventario:2,mapa:1,habilidades:3
 });
 const textos=['regiao','legenda','marca','local','campo','subsolo','estacoes','luas'];
 function validar(p){
   const a=p.moldura53;
   const ok=(valor,nome)=>{if(!valor)throw Error('Moldura · confira '+nome)};
   ok(a&&typeof a==='object'&&!Array.isArray(a)&&p.telas30,'a tela principal');
   for(const k of textos)ok(typeof a[k]==='string'&&a[k].length<=90&&!/[<>\x00-\x1f]/.test(a[k]),k);
   for(const k of ['estacoes','luas'])ok(a[k].split('|').length===4&&a[k].split('|').every(v=>v.trim()&&v.length<=22),k);
   if(a.ritmo!==undefined)ok(['passos','normal','relaxado'].includes(a.ritmo),'o ritmo do relógio');
   ok(/^#[a-f0-9]{6}$/i.test(a.cor),'a cor');
   for(const [k,n] of Object.entries({vigor:99999,repouso:24,meta:999999,inventario:100,mapa:100,habilidades:100}))ok(Number.isInteger(a[k])&&a[k]>=1&&a[k]<=n,k);
 }
 function editar({p,raiz,btn,el,mudar,campo}){
   if(!p.telas30)return;
   const a=p.moldura53;
   if(!a){btn(raiz,'Adicionar moldura de aventura',()=>mudar(()=>{p.moldura53=padrao()})).id='ativar-moldura53';return}
   const d=el(raiz,'details','');d.id='moldura53';el(d,'summary','Moldura de aventura');
   const ritmo=el(el(d,'label','Relógio de superfície e subsolo'),'select','');ritmo.id='ritmo53';
   for(const [id,n] of Object.entries({passos:'Por passos',normal:'Normal · 2 e 3 minutos por hora',relaxado:'Relaxado · 4 e 7 minutos por hora'}))ritmo.add(new Option(n,id));
   ritmo.value=a.ritmo||'passos';ritmo.onchange=()=>mudar(()=>a.ritmo=ritmo.value);
   const mapas={'':'Nenhum',...Object.fromEntries(p.mapas.map(m=>[m.id,m.nome]))};
   for(const [k,t,op] of [['regiao','Região'],['legenda','Subtítulo'],['marca','Rodapé da ficha'],['campo','Mapa com calendário lunar',mapas],['local','Nome curto deste mapa'],['subsolo','Mapa de perseguição',mapas],['estacoes','Quatro estações separadas por |'],['luas','Quatro luas separadas por |'],['cor','Fundo'],['vigor','Vigor inicial e máximo'],['repouso','Hora de repouso'],['meta','Meta da barra de experiência']]){
     const c=campo(d,t,a,k,op);c.id='m53-'+k;
   }
   el(d,'p','Ligue os atalhos aos botões da tela principal. Quando um botão não existir, o atalho ficará oculto.');
   const botoes=Object.fromEntries(p.telas30.telas[0].itens.filter(i=>i.tipo==='botao').map((i,n)=>[n+1,i.texto||i.acao]));
   for(const [k,t] of [['inventario','Inventário'],['mapa','Mapa de viagem'],['habilidades','Habilidades']]){
     const sel=el(el(d,'label',t),'select','');
     for(const [v,l] of Object.entries(botoes))sel.add(new Option(l,v));
     sel.value=a[k];sel.id='m53-'+k;sel.onchange=()=>mudar(()=>a[k]=+sel.value);
   }
   btn(d,'Remover moldura',()=>mudar(()=>{delete p.moldura53}));
 }
 function intervalo(p,s){
   const a=p.moldura53;
   if(!a?.ritmo||a.ritmo==='passos')return 0;
   const mina=s.mapa===a.subsolo;
   return 5*(a.ritmo==='normal'?(mina?3:2):(mina?7:4));
 }
 function leitura(p,s){
   const a=p.moldura53,dia=(s.dia-1)%28+1,semana=Math.floor((dia-1)/7);
   const hora=(8+Math.floor((s.passos50||0)/12))%24;
   const nome=p.mapas.find(m=>m.id===s.mapa)?.nome||'';
   const lua=a.luas.split('|')[semana],falta=(7-dia%7)%7;
   const r=s.rpg50,c=p.rpg50?.classes[r?.classe-1],xp=(r?.xp||0)+(s.vida50?.xp||0);
   const horas=Math.max(0,a.repouso-(8+Math.floor((s.passos50||0)/12)));
   return {
     local:a.campo===s.mapa&&a.local?a.local:nome,
     data:'Dia '+dia+' de '+a.estacoes.split('|')[Math.floor((s.dia-1)/28)%4],
     hora:String(hora).padStart(2,'0')+'h'+String(((s.passos50||0)%12)*5).padStart(2,'0'),
     lua:falta?(s.mapa===a.campo?lua+' · '+(falta<=2?2:1)+'/3':''):lua+(s.mapa===a.subsolo?'':hora>=18||hora<6?' · luar ativo':' · luar às 18h'),
     ouro:s.moedas,classe:c?.nome||p.protagonista,nivel:r?.nivel||1,xp,
     barras:[
       ...(r&&c?[['♥','Vida',r.vida,c.vida+4*((r.nivel||1)-1),'#ff6262'],['♦','Mana',r.mana,c.mana+2*((r.nivel||1)-1),'#48b4ff']]:[]),
       ...(s.vida50?[['ϟ','Vigor',s.vida50.energia,a.vigor,'#83d942']]:[]),
       ['☾','Energia',horas,Math.max(1,a.repouso-8),'#cf9df4']
     ]
   };
 }
 const estilo=`
 body:has(#m53) #destinos50{top:12px!important;right:167px!important;width:108px!important;background:#121e19!important;color:#fff6d9!important;border-color:transparent!important;font:13px system-ui!important;cursor:pointer}
 body:has(#m53) #comandos{top:10px;right:30px;gap:3px}
 body:has(#m53) #comandos button{border:0;background:none;box-shadow:none;color:#efe7ce;font-size:17px}
 body:has(#m53) #estado{bottom:55px;left:50%;right:auto}
 body:has(#m53) #rotulo{bottom:100px}
 #m53{position:absolute;inset:0;color:#ede7d4;font:13px system-ui;pointer-events:none}
 #m53 header,#m53 footer{box-sizing:border-box;display:flex;position:absolute;width:100%;background:var(--base);align-items:center;gap:16px;padding:0 28px;pointer-events:auto}
 #m53 header{top:0;height:62px;border-bottom:1px solid #dcb86655;padding-left:44px}
 #m53 header b{font:700 25px Georgia;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:44vw}
 #m53 header i{font:32px Georgia;color:#ffce63}
 #m53 header small{border-left:1px solid #dcb86655;padding-left:19px;font:600 10px system-ui;color:inherit;letter-spacing:2px}
 #m53 header button{position:absolute;right:107px;font-size:12px}
 #m53 footer{height:54px;bottom:0;border-top:1px solid #dcb86666;overflow:auto}
 #m53 button{background:transparent;color:inherit;box-shadow:none;padding:4px 3px;font:13px system-ui;pointer-events:auto;white-space:nowrap;min-height:34px;border:none}
 #m53 button:hover{background:#ffe19624;color:#ffcf67}
 #m53 kbd{border-radius:3px;padding:4px 6px;font:11px monospace;margin-right:6px;color:#ffebcb;background:#ffffff21}
 #m53 aside,#m53 .m53-acao{position:absolute;background:color-mix(in srgb,var(--base) 93%,transparent);border:1px solid #ffdd9129;box-shadow:0 4px 12px #0006;border-radius:5px}
 #m53 aside{top:78px;padding:8px 15px;max-width:31vw}
 #m53 aside strong{display:block;font:24px Georgia}
 #m53 aside small{display:block;letter-spacing:.12em;font-size:10px;color:#ffce63}
 #m53 .m53-tempo{right:20px;text-align:center}
 #m53 #aguardar53{display:block;margin:auto;min-height:0;padding:0 3px}
 #m53 .m53-tempo strong{font:19px Georgia;color:#ffce63}
 #m53 .m53-tempo span{font-size:11px}
 #m53 .m53-acao{padding:9px 13px;min-height:43px;font-weight:600}
 #m53 .m53-acao kbd{background:#eee7d2;color:#11211b}
 #m53 .m53-ferramentas{top:75px;left:50%;transform:translateX(-50%);border:3px double #d7b158;border-radius:11px}
 #m53 .m53-interagir{right:20px;bottom:70px}
 #m53 .m53-ouro{margin-left:auto;color:#ffc657;white-space:nowrap}
 #m53 .m53-ficha{position:absolute;bottom:74px;left:24px;width:258px;box-sizing:border-box;padding:8px 11px 4px;background:#2c1f2bef;border:2px solid #99462a;outline:3px double #ffbd52;box-shadow:0 0 0 5px #361d16,inset 0 0 0 2px #180f18;font:600 11px/19px system-ui}
 #m53 .m53-ficha b{font:700 16px Georgia;color:#ffe6a8}
 #m53 .m53-ficha em{font:800 12px system-ui;background:linear-gradient(#ffdf94,#ffc263);color:#341d21;padding:1px 5px;border-radius:3px;margin-right:6px}
 #m53 .m53-linha{display:grid;grid-template-columns:19px 46px 1fr auto;align-items:center;min-height:19px}
 #m53 .m53-linha i{font:700 17px Georgia}
 #m53 .m53-linha span{min-width:66px;text-align:right}
 #m53 .m53-barra{background:#120e16;height:9px;padding:1px;box-shadow:0 1px #856042}
 #m53 .m53-barra div{height:100%;background-image:linear-gradient(#fff7,transparent 60%,#0005)}
 #m53 .m53-ficha small{font-size:10px;letter-spacing:.07em;color:#ffe09e}
 #m53 .m53-nota{display:flex;justify-content:space-between;font-size:10px;color:#ffdc96}
 #m53 dialog{background:var(--base);color:inherit;border:1px solid #edc365;border-radius:9px;padding:22px;max-height:70vh;pointer-events:auto}
 #m53 dialog::backdrop{background:#04081188}
 #m53 dialog button{display:block;width:100%;text-align:left}
 @media(max-width:980px){#m53 header small,#m53 header button{display:none}#m53 header{padding-left:14px;gap:6px}#m53 header b{font-size:17px}#m53 footer{padding:0 6px;gap:7px}#m53 footer kbd{display:none}body:has(#m53) #destinos50{right:104px!important}body:has(#m53) #comandos{right:4px}}
 @media(max-width:660px),(max-height:530px){#m53 .m53-ficha{transform:scale(.7);transform-origin:left bottom;left:9px;bottom:65px}#m53 aside{padding:4px;top:66px}#m53 aside strong{font-size:15px}#m53 aside:first-of-type{left:6px!important}#m53 .m53-tempo{right:6px}#m53 .m53-ferramentas{top:121px;font-size:11px;min-height:28px;padding:4px}#m53 .m53-interagir{right:5px;bottom:62px;font-size:11px;padding:3px}#m53 header i{display:none}#m53 header b{max-width:36vw}}
 `;
 function tecla(e){
   const painel=document.getElementById('m53');
   if(!painel||e.repeat||e.metaKey||e.ctrlKey||e.altKey||e.target?.matches?.('input,select,textarea'))return false;
   const janela=painel.querySelector('dialog[open]');
   if(janela){if(e.key==='Escape')janela.close();return true}
   const b=Array.from(painel.querySelectorAll('button[data-chave]')).find(el=>el.dataset.chave===e.code);
   if(!b)return false;
   e.preventDefault();b.click();return true;
 }
 function exibir(p,s,agir,palco,pagina){
   if(pagina!==0)return;
   const a=p.moldura53,v=leitura(p,s);
   const botoes=Array.from(palco.querySelectorAll('button.componente30'));
   for(const el of palco.children)el.hidden=true;
   function criar(pai,tag,txt='',classe=''){
     const el=document.createElement(tag);el.textContent=txt;el.className=classe;pai.append(el);return el;
   }
   const raiz=criar(palco,'div');raiz.id='m53';
   raiz.style.setProperty('--base',a.cor);
   criar(raiz,'style',estilo);
   const cab=criar(raiz,'header');
   criar(cab,'i','✥');criar(cab,'b',p.titulo);criar(cab,'small',a.legenda);
   function botao(pai,t,f,k,classe){
     const b=criar(pai,'button','',classe);b.type='button';b.onclick=f;
     if(k){criar(b,'kbd',k);b.dataset.chave='Key'+k}
     b.append(t);return b;
   }
   botao(cab,'Anotações',()=>agir('diario'));
   const lugar=criar(raiz,'aside');lugar.style.left='20px';
   criar(lugar,'small',a.regiao);criar(lugar,'strong',v.local);
   const relogio=criar(raiz,'aside',v.data,'m53-tempo');
   const tempo=intervalo(p,s)?criar(relogio,'button',''):relogio;
   if(tempo!==relogio){tempo.id='aguardar53';tempo.title='Aguardar 1 hora';tempo.onclick=()=>agir('aguardar53')}
   criar(tempo,'strong',v.hora);if(v.lua)criar(relogio,'span',v.lua);
   const ficha=criar(raiz,'section','','m53-ficha');
   criar(ficha,'em','Nv. '+v.nivel);criar(ficha,'b',v.classe);
   function barra(pai,n,max,cor){
     const b=criar(pai,'div','','m53-barra'),valor=Math.max(0,Math.min(max,n));
     b.setAttribute('role','meter');b.setAttribute('aria-valuemin','0');b.setAttribute('aria-valuemax',max);b.setAttribute('aria-valuenow',valor);
     const t=criar(b,'div');t.style.width=100*valor/max+'%';t.style.backgroundColor=cor;
   }
   for(const [icone,nome,n,max,cor] of v.barras){
     const l=criar(ficha,'div','','m53-linha');
     criar(l,'i',icone).style.color=cor;criar(l,'div',nome);
     barra(l,n,max,cor);criar(l,'span',nome==='Energia'?n+'h00 / '+max+'h':n+' / '+max);
   }
   barra(ficha,v.xp,a.meta,'#ffc66e');
   const nota=criar(ficha,'div',v.xp+' / '+a.meta+' XP','m53-nota');
   criar(nota,'span',v.xp>=a.meta?'Meta atingida':'Faltam '+(a.meta-v.xp)+' XP');
   if(a.marca)criar(ficha,'small',a.marca);
   const rodape=criar(raiz,'footer');
   function ligar(k,t,chave){
     const alvo=botoes[a[k]-1];if(alvo)botao(rodape,t,()=>alvo.click(),chave);
   }
   function janela(titulo,preencher){
     const d=criar(raiz,'dialog');d.setAttribute('aria-label',titulo);
     criar(d,'h2',titulo);preencher(d);
     botao(d,'Fechar',()=>d.close());d.onclose=()=>d.remove();
     d.addEventListener('keydown',e=>e.stopPropagation());
     d.showModal();
   }
   function lugares(titulo,filtro){
     janela(titulo,d=>{
       const pontos=p.mapas.find(m=>m.id===s.mapa).objetos.filter(o=>o.tipo!=='arvore'&&filtro(o));
       if(!pontos.length)criar(d,'p','Não há postos nesta região.');
       for(const o of pontos)botao(d,'↗  '+o.nome,()=>{d.close();agir('ir',o.id)});
     });
   }
   ligar('inventario','Inventário','I');
   botao(rodape,'Personagem',()=>janela('Personagem',d=>{
     criar(d,'p',v.classe+' · Nv. '+v.nivel+' · '+v.xp+' XP');
     for(const [,nome,n,max] of v.barras)criar(d,'p',nome+' · '+n+' / '+max);
     for(const k of ['arma','armadura']){
       const item=p.rpg50?.itens[s.rpg50?.[k]-1];if(item)criar(d,'p',item.nome);
     }
   }),'K');
   ligar('habilidades','Habilidades','U');
   botao(rodape,'Missões',()=>agir('diario'),'J');
   if(p.vida50?.locais?.some(l=>l.funcao==='oficina'))botao(rodape,'Produção',()=>lugares('Oficinas',o=>p.vida50.locais.some(l=>l.objeto===o.id&&l.funcao==='oficina')),'C');
   ligar('mapa','Mapa de viagem','M');
   criar(rodape,'span','◈ '+v.ouro,'m53-ouro');
   botao(raiz,'⚒  Ferramentas',()=>lugares('Ferramentas · postos de trabalho',o=>!p.vida50?.locais||p.vida50.locais.some(l=>l.objeto===o.id)),'T','m53-acao m53-ferramentas');
   botao(raiz,'Interagir',()=>agir('interagir'),'E','m53-acao m53-interagir');
 }
 const api={intervalo,padrao,validar,editar,leitura,exibir,tecla};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Moldura53=api;
})();
