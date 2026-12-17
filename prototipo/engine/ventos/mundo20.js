// Autoria de ambientes e fachadas. Os IDs das peças conservam sua função de jogo.
;(()=>{
  'use strict';
  const P=typeof module==='undefined'?globalThis.Paisagem:require('./paisagem');
  const nomes=['Zênite','Céu','Horizonte','Amanhecer','Luz','Nuvens','Serra distante','Serra próxima','Relva escura','Relva','Relva clara','Brotos','Pólen','Sombra','Caminho','Areia'];
  const cor='cor';
  const ambiente={
    astro:['Astro',{auto:'Do tema',dia:'Sol',noite:'Lua',nenhum:'Ocultar'}],
    solX:['Posição horizontal (%)',[0,100]],solY:['Altura a partir do topo (%)',[0,100]],
    serras:['Camadas de montanhas',[0,2]],nuvens:['Nuvens',[0,30]],
    fundo:['Vida no céu',{sim:'Planadores e aves',nao:'Sem planadores e aves'}],
    vento:['Velocidade do vento (%)',[0,300]],clima:['Clima',{limpo:'Céu limpo',chuva:'Chuva',neve:'Neve',nevoa:'Névoa'}],
    particula:['Partículas',{nenhuma:'Sem partículas',petalas:'Pétalas',luzes:'Vaga-lumes',cinza:'Cinzas'}],
    tinta:['Cor das partículas',cor],densidade:['Quantidade de partículas',[0,200]],
    luz:['Filtro de luz',cor],intensidade:['Intensidade do filtro (%)',[0,85]],
    ...Object.fromEntries(nomes.map((n,i)=>['tom'+i,[n,cor]]))
  };
  const estilo={
    forma:['Estrutura',{original:'Da peça',correio:'Casa',moinho:'Moinho',farol:'Torre de luz',mercado:'Barraca',porto:'Cais',arvore:'Árvore',caixas:'Caixotes',lampiao:'Lampião'}],
    escala:['Escala (%)',[60,140]],ritmo:['Velocidade da animação (%)',[0,300]],
    parede:['Fachada e madeira',cor],telha:['Telhado e tecido',cor],
    cobertura:['Cobertura',{telhas:'Telhas',metal:'Metal',plana:'Terraço'}],
    janela:['Janelas',{acesa:'Com luz',escura:'Sem luz',redonda:'Vigia',nenhuma:'Sem janelas'}],
    porta:['Porta',{arco:'Arco',reta:'Retangular',dupla:'Dupla',nenhuma:'Parede fechada'}],
    madeira:['Porta e tronco',cor],sinal:['Placa da casa',{carta:'Carta',estrela:'Estrela',nenhum:'Nenhuma'}],
    especie:['Copa',{natural:'Do terreno',redonda:'Arredondada',pinheiro:'Pinheiro',chorona:'Salgueiro'}],
    folha:['Folhagem',cor],efeito:['Efeito',{nenhum:'Nenhum',brilho:'Brilho',faiscas:'Faíscas',fogo:'Fumaça'}],
    luz:['Cor do efeito',cor]
  };
  function bioma(m){
    return {astro:'auto',solX:77,solY:m.tema==='sineta'?48:23,serras:2,nuvens:10,fundo:'sim',vento:100,
      clima:'limpo',particula:'nenhuma',tinta:'#fff19a',densidade:70,luz:'#17203e',intensidade:0,
      ...Object.fromEntries(P.cores(m).map((c,i)=>['tom'+i,c]))};
  }
  function modelo(){
    return {forma:'original',escala:100,ritmo:100,parede:'#ffe3a2',telha:'#d44532',cobertura:'telhas',janela:'acesa',
      porta:'arco',madeira:'#83513a',sinal:'carta',especie:'natural',folha:'#58a855',efeito:'nenhum',luz:'#ffdf97'};
  }
  const objeto=v=>v&&typeof v==='object'&&!Array.isArray(v);
  function validar(p){
    const d=p.mundo20;
    if(d===undefined)return;
    if(!objeto(d)||Object.keys(d).length!==2)throw Error('Ambientes e peças inválidos.');
    for(const [chave,campos,max] of [['ambientes',ambiente,100],['pecas',estilo,4096]]){
      const t=d[chave];
      if(!objeto(t)||Object.keys(t).length>max)throw Error('Verifique o catálogo de '+chave+'.');
      for(const [id,registro] of Object.entries(t)){
        if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,69}$/.test(id)||id in Object.prototype||id==='prototype'||!objeto(registro)||Object.keys(registro).length!==Object.keys(campos).length)
          throw Error('Registro inválido de ambiente ou peça.');
        for(const [k,[nome,op]] of Object.entries(campos)){
          const v=registro[k];
          if(!(op===cor?typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v):Array.isArray(op)?
            Number.isInteger(v)&&v>=op[0]&&v<=op[1]:typeof v==='string'&&Object.hasOwn(op,v)))
            throw Error(id+' · Confira '+nome+'.');
        }
      }
    }
  }
  let escolhido='',aba='ambientes';
  function editar({p,raiz,el,btn,campo,mudar,mapa,render}){
    const m=mapa(),lista=m.objetos.filter(o=>o.tipo!=='pessoa');
    el(raiz,'h2',m.nome);
    for(const [k,nome] of [['ambientes','Ambiente'],['pecas','Construções e objetos']]){
      const b=btn(raiz,nome,()=>{aba=k;render()});b.dataset.mundo=k;b.classList.toggle('ativo',k===aba);
    }
    const ar=aba==='ambientes';
    if(!ar){
      if(!lista.length){el(raiz,'p','Insira uma peça no mapa para personalizar.');return}
      if(!lista.some(o=>o.id===escolhido))escolhido=lista[0].id;
      const s=el(raiz,'select','');s.id='peca-mundo';
      for(const o of lista)s.add(new Option(o.nome+' · '+o.id, o.id));
      s.value=escolhido;s.onchange=()=>{escolhido=s.value;render()};
      el(raiz,'p','A estrutura troca apenas o visual. Para criar uma decoração sem ação, insira uma árvore e escolha outra estrutura.');
    }
    const id=ar?m.id:escolhido,registro=p.mundo20?.[aba][id];
    const gravar=d=>mudar(()=>{p.mundo20??={ambientes:{},pecas:{}};p.mundo20[aba][id]=d});
    if(!registro)btn(raiz,ar?'Personalizar ambiente':'Personalizar peça',()=>gravar(ar?bioma(m):modelo())).id='personalizar-mundo';
    else btn(raiz,'Restaurar padrão',()=>mudar(()=>delete p.mundo20[aba][id]));
    const modelos=Object.keys(p.mundo20?.[aba]||{}).filter(k=>k!==id);
    if(modelos.length){
      const sel=el(raiz,'select','');
      for(const k of modelos)sel.add(new Option('Copiar de '+k,k));
      btn(raiz,'Copiar visual',()=>gravar({...p.mundo20[aba][sel.value]}));
    }
    if(!registro)return;
    const forma=registro.forma==='original'?lista.find(o=>o.id===id)?.tipo:registro.forma;
    const blocos=ar?[
      ['Luz e clima','astro solX solY clima luz intensidade'],
      ['Horizonte e vento','serras nuvens fundo vento'],
      ['Partículas','particula tinta densidade'],
      ['Paleta do bioma',nomes.map((_,i)=>'tom'+i).join(' ')]
    ]:[
      ['Estrutura','forma escala ritmo'],
      ...(['moinho','farol','correio'].includes(forma)?[['Arquitetura','parede telha cobertura janela porta madeira'+(forma==='correio'?' sinal':'')]]:[]),
      ...(forma==='arvore'?[['Vegetação','especie folha madeira']]:[]),
      ...(['caixas','lampiao','mercado','porto'].includes(forma)?[['Materiais','parede telha']]:[]),
      ['Efeito local','efeito luz']
    ];
    for(const [titulo,grupo] of blocos){
      el(raiz,'h3',titulo);
      for(const k of grupo.split(' ')){
        const [nome,op]=(ar?ambiente:estilo)[k];
        const a=campo(raiz,nome,registro,k,typeof op==='object'&&!Array.isArray(op)?op:undefined);
        if(op===cor){a.type='color';a.value=registro[k]}
        if(Array.isArray(op)){a.min=op[0];a.max=op[1];a.step=1}
        if(k==='forma')a.onchange=()=>mudar(()=>registro.forma=a.value);
      }
    }
  }
  function aplicar(p){P.configurar(p?.mundo20)}
  const api={editar,validar,aplicar,modelo,bioma};
  if(typeof module!=='undefined')module.exports=api;else globalThis.Mundo20=api;
})();
