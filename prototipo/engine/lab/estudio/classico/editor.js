(() => {
  'use strict';
  const C=Classico, base=CatalogoClassico.dados;
  const grupos={items:'Itens',recipes:'Receitas',people:'Personagens',shops:'Lojas'};
  const $=id=>document.getElementById(id);
  const criar=(pai,tag,t='')=>{
    const el=document.createElement(tag);
    el.textContent=t;
    pai.append(el);
    return el;
  };
  const botao=(pai,t,fn)=>{
    const b=criar(pai,'button',t);
    b.onclick=fn;
    return b;
  };
  let d=C.mudancas,grupo='items',id=Object.keys(base.items)[0];
  const historico=[];
  const estado=t=>$('estado').textContent=t;
  const nome=(g,k)=>d[g][k]?.name || base[g][k].name;
  function gravar(nova,memorizar=true) {
    try {
      C.validar(nova);
      if (memorizar) {
        historico.push(d);
        if (historico.length>50) historico.shift();
      }
      d=nova;
      try {
        C.armazenar(d);
        estado('Rascunho salvo neste navegador · '+Object.keys(grupos).reduce((n,g)=>n+Object.keys(d[g]).length,0)+' registros alterados');
      } catch {estado('Armazenamento indisponível. Exporte o JSON para manter as alterações.');}
    } catch (e) {estado(e.message);}
    desenhar();
  }
  function mudar(campo,valor) {
    const n=structuredClone(d);
    n[grupo][id]??={};
    n[grupo][id][campo]=valor;
    gravar(n);
  }
  function lista() {
    const q=$('busca').value.trim().toLocaleLowerCase();
    const pos=$('lista').scrollTop;
    $('lista').replaceChildren();
    for(const k of Object.keys(base[grupo])) {
      const t=nome(grupo,k);
      if (!(t+' '+k).toLocaleLowerCase().includes(q)) continue;
      const b=botao($('lista'),(d[grupo][k]?'◆ ':'')+t,()=>{id=k;desenhar();});
      b.setAttribute('aria-pressed',String(k===id));
    }
    if (!$('lista').children.length) criar($('lista'),'p','Nenhum registro encontrado.');
    $('lista').scrollTop=pos;
  }
  function campo(pai,t,v,fn,tipo='text',min=0,max=999) {
    const label=criar(pai,'label',t);
    const inp=criar(label,tipo==='textarea'?tipo:'input');
    if (tipo==='number') Object.assign(inp,{type:tipo,min,max,step:min===.01?.01:1});
    else inp.maxLength=tipo==='textarea'?240:80;
    inp.required=true;
    inp.value=v;
    inp.onchange=()=>{
      if (inp.reportValidity()) fn(tipo==='number'?inp.valueAsNumber:inp.value);
      else inp.value=v;
    };
    return inp;
  }
  function escolha(pai,t,v,opcoes,fn) {
    const select=criar(criar(pai,'label',t),'select');
    for(const [k,n] of Object.entries(opcoes)) criar(select,'option',n).value=k;
    select.value=v;
    select.onchange=()=>fn(select.value);
  }
  function grade(pai) {
    const div=criar(pai,'div');
    div.className='grade';
    return div;
  }
  function composicao(tipo,valores) {
    const loja=tipo==='stock';
    const todos=Object.keys(base.items);
    criar($('campos'),'h3',loja?'Mercadorias':'Ingredientes');
    if (loja) criar($('campos'),'p','Preço zero usa o cálculo da loja. Itens especiais podem ter preços e condições próprios.');
    const opcoes=Object.fromEntries(todos.filter(k=>!Object.hasOwn(valores,k)).map(k=>[k,nome('items',k)]));
    if(Object.keys(opcoes).length) {
      let novo=Object.keys(opcoes)[0];
      escolha($('campos'),'Novo item',novo,opcoes,k=>novo=k);
      botao($('campos'),'Adicionar',()=>mudar(tipo,{...valores,[novo]:loja?[1,1,0]:1}));
    }
    for (const [k,q] of Object.entries(valores)) {
      const bloco=criar($('campos'),'fieldset');
      criar(bloco,'legend',nome('items',k));
      const linha=grade(bloco);
      const editar=(i,n)=>{
        const copia=structuredClone(valores);
        if (loja) copia[k][i]=n;
        else copia[k]=n;
        mudar(tipo,copia);
      };
      campo(linha,'Quantidade',loja?q[0]:q,n=>editar(0,n),'number',1,loja?9999:999);
      if (loja) {
        campo(linha,'Preço fixo',q[2],n=>editar(2,n),'number',0,99999);
        escolha(linha,'Disponibilidade',q[1],{0:'Ilimitada',1:'Estoque finito'},n=>editar(1,+n));
      }
      if (Object.keys(valores).length>1) botao(bloco,'Remover',()=>{
        const copia={...valores};
        delete copia[k];
        mudar(tipo,copia);
      });
    }
  }
  function desenhar() {
    $('titulo').value=d.titulo;
    $('desfazer').disabled=!historico.length;
    $('restaurar').disabled=!d[grupo][id];
    $('grupos').replaceChildren();
    for(const [k,n] of Object.entries(grupos)) {
      const b=botao($('grupos'),n+' · '+Object.keys(base[k]).length,()=>{
        grupo=k;
        id=Object.keys(base[k])[0];
        $('busca').value='';
        $('lista').scrollTop=0;
        desenhar();
      });
      b.setAttribute('aria-pressed',String(k===grupo));
    }
    lista();
    const r={...base[grupo][id],...d[grupo][id]};
    const painel=$('campos');
    painel.replaceChildren();
    $('codigo').textContent=id;
    $('nome').textContent=r.name;
    campo(painel,'Nome',r.name,n=>mudar('name',n)).id='registro';
    const gradeCampos=grade(painel);
    const numero=(k,t,min,max)=>campo(gradeCampos,t,r[k],v=>mudar(k,v),'number',min,max);
    if (grupo==='items') {
      numero('value','Valor de referência',0,99999);
      numero('food','Alimento');
      numero('energy','Energia');
    } else if (grupo==='recipes') {
      numero('qty','Rendimento',1);
      numero('cost','Custo de energia');
      escolha(painel,'Produto',r.output,Object.fromEntries(Object.keys(base.items).map(k=>[k,nome('items',k)])),k=>mudar('output',k));
      composicao('ingredients',r.ingredients);
    } else if (grupo==='people') {
      campo(painel,'Saudação',r.hello,n=>mudar('hello',n),'textarea');
      campo(painel,'Despedida',r.bye,n=>mudar('bye',n),'textarea');
    } else {
      numero('buy','Compra · multiplicador',.01,100);
      numero('sell','Venda · multiplicador',.01,100);
      composicao('stock',r.stock);
    }
  }
  $('busca').oninput=lista;
  $('titulo').onchange=e=>gravar({...d,titulo:e.target.value});
  $('restaurar').onclick=()=>{
    const n=structuredClone(d);
    delete n[grupo][id];
    gravar(n);
  };
  $('desfazer').onclick=()=>{if(historico.length)gravar(historico.pop(),false);};
  $('jogar').onclick=()=>location.assign('index.html#jogar='+encodeURIComponent(JSON.stringify(d)));
  $('abrir').onclick=()=>$('arquivo').click();
  $('arquivo').onchange=async e=>{
    const arquivo=e.target.files[0];
    if(!arquivo)return;
    try {
      if (arquivo.size>4*1024*1024) throw Error('O arquivo supera 4 MB.');
      gravar(JSON.parse(await arquivo.text()));
    } catch (erro) {estado(erro.message);}
    e.target.value='';
  };
  $('exportar').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(d,null,2)],{type:'application/json'}));
    a.download='vaalara-classico.json';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  desenhar();
  estado(C.erro||'Edite um registro e clique em Jogar campanha para experimentar.');
})();
