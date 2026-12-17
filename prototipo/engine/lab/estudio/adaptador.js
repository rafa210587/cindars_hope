(()=>{
 'use strict';
 const [D,M,T,A,P]=typeof module==='undefined'?[AldeiaDados,Mundo,Modelos,Atlas,Producao]:
   ['../../../aldeia-dados','./mundo','./modelos','./atlas','./producao'].map(n=>require(n));
 if(typeof module!=='undefined')require('../../../mundo-dados');
 const txt=(s,max=48)=>(s||'—').replace(/[<>]/g,'').trim().slice(0,max)||'—';
 function cindar(){
   let p=T.criar();
   p.nome="Cindar’s Hope · Cartas da cidade";
   const vila=T.mapa('cidade','Cindar’s Hope',39,32,'bosque');
   p.mapas=[vila];p.inicio={mapa:vila.id,i:16*vila.w+19};
   const terreno=[...vila.piso];
   for(let i=0;i<terreno.length;i++)if(i%vila.w%6===1||Math.floor(i/vila.w)%7===2)terreno[i]='p';
   vila.piso=terreno.join('');
   const ids=new Set(p.aventura.itens.map(a=>a.id));
   for(const [id,d] of Object.entries(D.items)){
     if(ids.has(id))continue;
     const tipo=id.includes('_weapon_')?'arma':id.includes('_armor_')?'armadura':d.food>0?'cura':d.energy>0?'mana':'material';
     p.aventura.itens.push({id,nome:txt(d.name),tipo,inicial:0,compra:Math.max(1,d.value),venda:Math.floor(d.value*.6),
       poder:tipo==='material'?0:Math.max(1,d.food||d.energy||Math.round(Math.sqrt(d.value)))});
     ids.add(id);
   }
   for(const [id,d] of Object.entries(D.recipes)){
     const ingredientes=Object.entries(d.ingredients).map(([item,qtd])=>({item,qtd}));
     if(ids.has(d.output)&&ingredientes.every(o=>ids.has(o.item)))
       p.aventura.receitas.push({id,nome:txt(d.name),produto:d.output,qtd:d.qty,ingredientes});
   }
   const pessoas={...D.people};
   for(const etapa of D.story)if(etapa.talk&&!pessoas[etapa.talk]){
     const t=etapa.talk.slice(4);
     pessoas[etapa.talk]={name:t.charAt(0).toUpperCase()+t.slice(1),hello:etapa.desc,bye:'Até breve.'};
   }
   p.historia.npcs=Object.entries(pessoas).map(([id,d])=>{
     const dialogo=D.dialogues[id]||{},falas=[];
     for(const [rotulo,chave] of dialogo.node_greeting?.choices||[]){
       if(!dialogo[chave]?.text)continue;
       falas.push({id:'resposta'+falas.length,nome:txt(rotulo,40),resposta:txt(dialogo[chave].text,150),origem:'',amizade:1});
     }
     return {id,nome:txt(d.name,38),saudacao:txt(d.hello,150),despedida:txt(d.bye,150),rotina:[0,0],falas};
   });
   p.historia.missoes=D.story.map((q,i)=>({id:'ato'+i,npc:q.talk||'npc_corvus',titulo:txt(q.name,90)+(q.depth?' · '+q.depth:''),
     campo:q.kills?'guardiao:'+q.depth:q.depth?'profundidade':'amizade:'+q.talk,meta:q.kills?1:q.depth||1,
     ouro:q.gold||0,item:'',quantidade:0}));
   p.historia.eventos=[];
   let num=0;
   const colocar=(m,i,tipo,ref='')=>{
     const o={id:'cidade'+num++,tipo,ref,i,b:null,arte:''};m.objetos.push(o);return o;
   };
   const moradores=new Set(),lojas=[];
   const pontos=new Map();
   for(const [j,[id,h]] of Object.entries(D.homes).entries()){
     const def=globalThis.InterioresMundo[id],w=Math.round(def.size[0]),alt=Math.round(def.size[1]);
     const nome=txt(id.slice(6).replace(/([a-z])([A-Z])/g,'$1 $2').replaceAll('_',' '));
     const m=T.mapa(id,nome,w,alt,'sala');p.mapas.push(m);
     const i=(3+Math.floor(j/6)*7)*vila.w+3+6*(j%6);
     colocar(vila,i,'porta','casa'+j).arte=j%2?'verde':'';
     colocar(m,(alt-1)*w+Math.floor(w/2),'porta','casa'+j);
     for(const npc of h.residents)if(pessoas[npc]&&!moradores.has(npc)){
       pontos.set(npc,m);moradores.add(npc);
     }
     for(const [tipo,x,y] of def.props){
       const col=Math.min(w-2,Math.max(1,Math.round(x+w/2))),linha=Math.min(alt-3,Math.max(0,Math.round(alt/2-y)));
       const pos=linha*w+col;
       if(linha<3||linha===alt-3||col===Math.floor(w/2)||m.objetos.some(o=>Math.abs(o.i-pos)<=1))continue;
       const classe=/bed/.test(tipo)?'cama':/table/.test(tipo)?'mesa':/shelf|cabinet/.test(tipo)?'armario':/chair/.test(tipo)?'cadeira':'caixa';
       colocar(m,pos,classe);
     }
     if(/Blacksmith|Workshop/.test(id))colocar(m,1,'forja');
   }
   const livre=m=>{
     for(let i=2;i<m.w*2;i+=2)if(i%m.w>0&&i%m.w<m.w-1&&!m.objetos.some(o=>o.i===i))return i;
     throw Error('Sem espaço em '+m.nome);
   };
   for(const n of p.historia.npcs){
     const m=pontos.get(n.id)||vila;
     colocar(m,livre(m),'npc',n.id);
   }
   for(const [chave,d] of Object.entries(D.shops)){
     const m=pontos.get(d.npc)||p.mapas.find(m=>m.id==='House_MarketHall');
     const b=colocar(m,livre(m),'balcao');
     lojas.push({balcao:b.id,nome:txt(d.name||chave),intervalo:2,margem:100,oscilacao:20,
       produtos:Object.entries(d.stock).filter(([id])=>ids.has(id)).map(([item,[q]])=>({
         item,estoque:Math.max(1,q),capacidade:Math.max(10,q),reposicao:2}))});
   }
   p.producao={...P.padrao(p),comerciantes:lojas};
   for(let j=0;j<4;j++)colocar(vila,28*vila.w+4+j,'horta');
   for(const [j,animal] of Object.values(D.animals).entries()){
     const id='rebanho'+j;
     p.campo.animais.push({id,nome:animal.name,racao:animal.feed,produto:animal.product,dias:animal.interval,rendimento:animal.qty});
     colocar(vila,28*vila.w+12+j,'animal',id);
   }
   colocar(vila,28*vila.w+19,'pesca');
   p=A.andares(p,'cidade',vila.w*27+29,100,'Cartas de Vaalara');
   return M.validar(p);
 }
 const api={cindar};
 if(typeof module!=='undefined')module.exports=api;else globalThis.Adaptador=api;
})();
