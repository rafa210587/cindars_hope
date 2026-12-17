'use strict';
(()=>{
 const casa=()=>typeof module==='undefined'?Casas30:require('./casas30');
 const chave=v=>typeof v==='string'&&/^[a-zA-Z][a-zA-Z0-9_-]{0,69}$/.test(v)&&!(v in Object.prototype)&&v!=='prototype';
 function indice(p,id){return p.mapas.find(m=>m.objetos.some(o=>o.id===id))}
 function validar(p,final=false){
   const r=p.regioes50;
   if(!p.modo30||!Array.isArray(r)||r.length>800)throw Error('Passagens disponíveis no jogo livre.');
   const ids=new Set(),vistos=new Set([p.inicio.mapa]);
   for(const par of r){
     if(!Array.isArray(par)||par.length!==2)throw Error('Use duas portas.');
     for(const id of par){
       if(!chave(id)||ids.has(id)||!indice(p,id)?.objetos.some(o=>o.id===id&&o.tipo==='peca'))throw Error('Passagem inválida ou já conectada · '+id);
       ids.add(id);
     }
   }
   if(final){
     for(let n=0;n<p.mapas.length;n++)for(const par of r){
       const a=indice(p,par[0]).id,b=indice(p,par[1]).id;
       if(vistos.has(a)||vistos.has(b)){vistos.add(a);vistos.add(b)}
     }
     if(vistos.size!==p.mapas.length)throw Error('Conecte todas as regiões ao mapa inicial.');
   }
 }
 function porta(p,id){
   const outro=p.regioes50?.find(a=>a.includes(id))?.find(k=>k!==id);
   if(!outro)return;
   const m=indice(p,outro);
   return {m,o:m.objetos.find(o=>o.id===outro)};
 }
 function editar({raiz:F,p,mapa,el,btn,mudar}){
   const m=mapa();
   el(F,'h2','Regiões e passagens');
   if(!p.modo30){el(F,'p','Use Jogo livre para ligar mapas por portas.');return}
   el(F,'p','Adicione mapas em Ilhas. Coloque uma peça comum em cada ponta do caminho.');
   function escolha(id,maps){
     const s=el(F,'select','');s.id=id;
     for(const a of maps)for(const o of a.objetos)if(o.tipo==='peca')s.add(new Option(a.nome+' · '+o.nome,o.id));
     return s;
   }
   const a=escolha('origem50',[m]),b=escolha('destino50',p.mapas.filter(x=>x!==m));
   btn(F,'Ligar ida e volta',()=>mudar(()=>{(p.regioes50??=[]).push([a.value,b.value])})).id='ligar50';
   for(const [i,par] of (p.regioes50||[]).entries())btn(F,'Desligar '+par.join(' ↔ '),()=>mudar(()=>p.regioes50.splice(i,1)));
   el(F,'h3','Posicionar lote de peças');
   el(F,'p','Cole colunas de uma planilha separadas por tabulação. Use uma linha por peça. Coluna e linha começam em 1.');
   const t=el(F,'textarea','');t.id='lote50';t.rows=7;t.placeholder='Código    Tipo    Nome    Coluna    Linha    Descrição';
   el(F,'p','Tipos disponíveis · peca, pessoa, arvore, mercado, cristal, fibra, porto, correio e moinho.');
   btn(F,'Inserir peças',()=>mudar(()=>{
     for(const linha of t.value.trim().split(/\r?\n/)){
       const [id,tipo,nome,x,y,texto]=linha.split('\t');
       if(!chave(id)||!nome||![x,y].every(v=>Number.isInteger(+v)&&+v>=1)||+x>m.w||+y>m.h)throw Error('Confira as colunas de '+id);
       const o=Mapas20.peca(tipo,id,(+y-1)*m.w+(+x-1));o.nome=nome;if(tipo!=='arvore')o.texto=texto||nome;
       m.objetos.push(o);
     }
     Personagens.completar(p);
     m.objetos.filter(o=>o.tipo==='pessoa').forEach((o,i)=>{if(t.value.split('\n').some(l=>l.startsWith(o.id+'\t')))p.elenco[o.id]=Personagens.criar(o.nome,i)});
     MotorRotas.validar(p,true);
   })).id='inserir-lote50';
   el(F,'h3','Construir pelas plantas');
   el(F,'p','Uma linha por casa. Separe por tabulação o código da peça, largura, profundidade, porta, cor do telhado e planta. Use / para mudar de fileira.');
   const plantas=el(F,'textarea','');plantas.id='plantas50';plantas.placeholder='casa1   3   2   2   #a54a30   C..F/..../....';
   btn(F,'Erguer edifícios',()=>mudar(()=>{
     for(const linha of plantas.value.trim().split(/\r?\n/)){
       const [id,w,h,porta,telha,sala]=linha.split('\t');
       if(!chave(id)||!m.objetos.some(o=>o.id===id)||!sala)throw Error('Confira a planta de '+id);
       (p.casas30??={})[id]={...casa().criar(),largura:+w,profundidade:+h,porta:+porta,telha,salas:[sala.split('/')]};
     }
   })).id='erguer50';
 }
 const api={editar,validar,porta};
 if(typeof module==='undefined')globalThis.Regioes50=api;else module.exports=api;
})();
