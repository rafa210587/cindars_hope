(() => {
  'use strict';
  const G=typeof module==='undefined'?globalThis.VaalaraGrade:require('../grade.js');
  const regras=()=>typeof module==='undefined'?globalThis.Regras20:require('./regras20');
  const api30=k=>typeof module==='undefined'?globalThis[k]:require('./'+k.toLowerCase());
  const blocos=()=>api30('Blocos30');
  function especial(p,m){
    return new Set([...(p.rotinas50?api30('Rotinas50').ocupadas(p,m):[]),...(p.casas30?api30('Casas30').ocupadas(p,m):[]),...(p.fisica30?api30('Fisica30').ocupadas(p,m):[])]);
  }
  function alcance(p,m,o,i){
    if(p.casas30?.[o.id])return i===o.i+m.w;
    return vizinhos(m,o.i,i)||p.fisica30?.[m.id]?.areas[i]===o.id;
  }
  const direcoes=Object.freeze(['Norte','Leste','Sul','Oeste']);
  const movimentos=[[0,-1],[1,0],[0,1],[-1,0]];
  const materiais=['fibra','cristal'];
  const recursos=[...materiais,'moedas'];
  const tipos={
    peca:[],correio:[],moinho:['dica','inicial','meta','liga'],porto:[],mercado:[],arvore:[],
    fibra:['quantidade'],cristal:['quantidade'],pessoa:['carta','respostas'],farol:['finais']
  };
  const inteiro=(x,a,b)=>Number.isInteger(x) && x>=a && x<=b;
  const texto=(s,n)=>typeof s==='string' && s.length<=n && !!s.trim() && !/[<>\x00-\x08\x0b-\x1f]/.test(s);
  const chave=id=>typeof id==='string' && /^[a-zA-Z][a-zA-Z0-9_-]{0,69}$/.test(id) && !(id in Object.prototype) && id!=='prototype';
  const formato=(v,campos)=>!!v && typeof v==='object' && !Array.isArray(v) &&
    Object.keys(v).length===campos.length && campos.every(k=>Object.hasOwn(v,k));
  const mapa=(p,s)=>{const m=p.mapas.find(m=>m.id===s.mapa);return p.rotinas50?api30('Rotinas50').adaptar(p,s,m):m};
  const obter=(m,id)=>m.objetos.find(o=>o.id===id);
  const tipo=(m,t)=>m.objetos.find(o=>o.tipo===t);
  const vizinhos=(m,i,j)=>Math.abs(i%m.w-j%m.w)+Math.abs(Math.floor(i/m.w)-Math.floor(j/m.w))===1;
  const terreno=(m,i)=>inteiro(i,0,m.w*m.h-1) && !'~#'.includes(m.piso[i]);
  const livre=(m,i)=>terreno(m,i) && !m.objetos.some(o=>o.i===i);
  function exigir(ok,msg) {if (!ok) throw Error(msg);}
  function buscar(p,m,inicio,destino=null) {
    const cells=Array.from(m.piso,(_,i)=>terreno(m,i));
    for (const o of m.objetos) cells[o.i]=false;
    for(const i of especial(p,m))cells[i]=false;
    return {...G.buscar(m.w,m.h,cells,inicio,destino,movimentos),cells};
  }
  function caminho(p,s,i) {
    const m=mapa(p,s);
    if (s.final || !terreno(m,i)) return null;
    const {prev,list,cells}=buscar(p,m,s.pos,livre(m,i)?i:null);
    const o=m.objetos.find(o=>o.i===i);
    const fim=cells[i]?i:o?list.find(j=>alcance(p,m,o,j)):null;
    if (fim==null || prev[fim]===-1) return null;
    const passos=[];
    for (let j=fim;j!==s.pos;j=prev[j]) passos.push(j);
    return passos.reverse();
  }
  function entrada(p,m,porta){
    const o=porta||m.objetos.find(o=>p.regioes50?.some(par=>par.includes(o.id)));
    if(!o)throw Error('Região sem passagem · '+m.nome);
    const bloqueio=especial(p,m);
    const i=[o.i+m.w,o.i+1,o.i-1,o.i-m.w].find(i=>livre(m,i)&&!bloqueio.has(i)&&alcance(p,m,o,i));
    exigir(i!=null,'Desobstrua a chegada em '+o.nome);return i;
  }
  function pouso(p,m) {
    const i=tipo(m,'porto').i;
    return [i-1,i+m.w,i+1,i-m.w].find(j=>vizinhos(m,i,j) && livre(m,j)&&!especial(p,m).has(j));
  }
  function validarEscolhas(lista,final) {
    exigir(Array.isArray(lista) && inteiro(lista.length,2,6),'Cada decisão precisa de duas a seis opções.');
    const ids=new Set();
    for (const r of lista) {
      exigir(formato(r,final?['id','nome','titulo','texto']:['id','nome','texto','efeito','quantidade','eco']) &&
        chave(r.id) && !ids.has(r.id) && texto(r.nome,90) && texto(r.texto,1200),'Opção inválida ou repetida.');
      ids.add(r.id);
      if (final) exigir(texto(r.titulo,96),'Dê um título ao final.');
      else exigir(recursos.includes(r.efeito) && inteiro(r.quantidade,1,99) && texto(r.eco,400),'Confira o efeito e a memória da resposta.');
    }
  }
  function validar(p,rascunho=false) {
    const extra=p?.identidade===undefined?[]:['identidade'];
    if(extra.length){
      const a=p.identidade;
      exigir(formato(a,['serie','lema','prologo','chamada','cor'])&&['serie','lema','prologo','chamada'].every(k=>texto(a[k],110))&&/^#[0-9a-f]{6}$/i.test(a.cor),'Confira a identidade da campanha.');
    }
    if(p?.elenco!==undefined){
      extra.push('elenco');
      (typeof module==='undefined'?globalThis.Personagens:require('./personagens')).tabela(p.elenco);
    }
    if(p?.medidas!==undefined){
      extra.push('medidas');
      const api=typeof module==='undefined'?globalThis.ManequimEngine:require('../manequim');
      api.medidas(p.medidas,'player');
    }
    if(p?.gravacao50!==undefined){
      exigir(formato(p.gravacao50,['espacos','modo',...(p.gravacao50?.legado51===true?['legado51']:[])])&&inteiro(p.gravacao50.espacos,1,6)&&['auto','manual'].includes(p.gravacao50.modo),'Configure de um a seis espaços de gravação.');
      extra.push('gravacao50');
    }
    const livre30=p?.modo30==='livre';
    if(p?.modo30!==undefined){exigir(livre30,'Modo de campanha inválido.');extra.push('modo30')}
    const modulos={mochila53:'Mochila53',cultivo53:'Cultivo53',chao53:'Chao53',pecas53:'Pecas53',moldura53:'Moldura53',atlas50:'Atlas50',imagens50:'Imagens50',rotinas50:'Rotinas50',efeitos50:'Efeitos50',regioes50:'Regioes50',ambiente50:'Ambiente50',rpg50:'Rpg50',vida50:'Vida50',profundezas50:'Profundezas50',artes30:'Artes30',casas30:'Casas30',blocos30:'Blocos30',telas30:'Telas30',fisica30:'Fisica30',biblioteca30:'Biblioteca30',mundo20:'Mundo20',poses20:'Poses20',voo20:'Voo20',painel20:'Painel20',regras20:'Regras20'};
    for(const chave of Object.keys(modulos))if(p?.[chave]!==undefined)extra.push(chave);
    exigir(formato(p,[...extra,'versao','id','titulo','protagonista','abertura','inicio','precos','mapas']) &&
      p.versao===11 && chave(p.id) && texto(p.titulo,80) && texto(p.protagonista,40) && texto(p.abertura,1200),
      'Confira versão, identificador, título, protagonista e abertura.');
    exigir(formato(p.precos,['compra','venda']) && formato(p.precos.compra,materiais) && formato(p.precos.venda,materiais)
      && materiais.every(k=>inteiro(p.precos.venda[k],1,99) && inteiro(p.precos.compra[k],p.precos.venda[k]+1,999)),
      'O preço de venda precisa ser positivo e menor que o de compra.');
    exigir(Array.isArray(p.mapas) && inteiro(p.mapas.length,rascunho||livre30?1:2,livre30?64:12) && formato(p.inicio,['mapa','i'])
      && p.inicio.mapa===p.mapas[0]?.id,'Posicione o início na primeira de 2 a 12 ilhas.');
    const ids=new Set();
    for (const [indice,m] of p.mapas.entries()) {
      const ultima=indice===p.mapas.length-1;
      exigir(formato(m,['id','nome','tema','w','h','piso','custo','objetos',...(m?.planta53?['planta53']:[]),...(m?.frontal51===true?['frontal51']:[])]) &&
        chave(m.id) && !ids.has(m.id) && texto(m.nome,72) && ['correio','sal','sineta','bruma','aurora'].includes(m.tema) &&
        inteiro(m.w,5,m.planta53?160:64) && inteiro(m.h,5,m.planta53?160:64) && typeof m.piso==='string' && m.piso.length===m.w*m.h &&
        /^[.p~=f#]+$/.test(m.piso) && Array.isArray(m.objetos) && m.objetos.length<=m.piso.length,
        'Confira a geometria, o identificador e o tema da ilha '+(indice+1)+'.');
      if(m.planta53)api30('Planta53').validar(m);
      ids.add(m.id);
      exigir(formato(m.custo,recursos) && recursos.every(k=>inteiro(m.custo[k],0,ultima&&!rascunho&&!livre30?0:99)),
        'Confira os custos da rota de '+m.nome+'.');
      const ocupados=new Set();
      for (const o of m.objetos) {
        exigir(typeof o?.tipo==='string' && Object.hasOwn(tipos,o.tipo) &&
          formato(o,['id','tipo','nome','i','texto',...tipos[o.tipo]]) && chave(o.id) && o.id!=='player' && !ids.has(o.id) && texto(o.nome,72) &&
          (o.tipo==='arvore' && o.texto==='' || texto(o.texto,1200)) && terreno(m,o.i) && !ocupados.has(o.i),
          'Peça inválida, repetida ou fora do piso em '+m.nome+' · '+o?.id);
        ocupados.add(o.i);ids.add(o.id);
        if (o.tipo==='moinho') exigir(inteiro(o.inicial,0,3) && inteiro(o.meta,0,3) && texto(o.dica,400) &&
          (o.liga==='' || chave(o.liga)),'Confira o moinho '+o.nome+'.');
        if (materiais.includes(o.tipo)) exigir(inteiro(o.quantidade,1,99),'Quantidade de coleta inválida.');
        if (o.tipo==='pessoa') {
          exigir(texto(o.carta,1200),'Escreva a carta para '+o.nome+'.');
          validarEscolhas(o.respostas,false);
        }
        if (o.tipo==='farol') validarEscolhas(o.finais,true);
      }
      if(rascunho){
        if(!indice)exigir(inteiro(p.inicio.i,0,m.w*m.h-1),'Início fora do mapa.');
        continue;
      }
      const conta=t=>m.objetos.filter(o=>o.tipo===t).length;
      if(!livre30)exigir(conta('porto')===1 && conta('correio')===(indice===0?1:0) && conta('farol')===(ultima?1:0),
        'Use um porto por ilha, correio na primeira e farol na última.');
      if (!ultima&&!livre30) exigir(conta('mercado') && materiais.every(conta) && conta('moinho'),
        'Inclua mercado, fibra, cristal e moinho para manter a rota de '+m.nome+' viável.');
      // Sem ciclos nas correias, sempre é possível regular primeiro os moinhos que movem os outros.
      for (const o of m.objetos.filter(o=>o.tipo==='moinho')) {
        const corrente=new Set();
        let atual=o;
        while (atual.liga) {
          exigir(!corrente.has(atual),'Correias em ciclo em '+m.nome+'.');
          corrente.add(atual);
          atual=obter(m,atual.liga);
          exigir(atual?.tipo==='moinho','Correia sem moinho em '+m.nome+'.');
        }
      }
      const inicio=livre30?(indice?entrada(p,m):p.inicio.i):pouso(p,m);
      exigir(inicio!=null,'Porto sem desembarque em '+m.nome+'.');
      const bloqueio=especial(p,m);
      exigir(!bloqueio.has(inicio)&&(!p.fisica30||!m.objetos.some(o=>api30('Fisica30').ocupadas(p,m).includes(o.i))),'A entrada ou uma peça está bloqueada.');
      const {prev,list}=buscar(p,m,inicio);
      exigir(prev[inicio]>=0,'Início bloqueado.');
      for(const o of m.objetos)if(p.regioes50?.some(par=>par.includes(o.id)))exigir(prev[entrada(p,m,o)]>=0,'Chegada sem acesso em '+m.nome);
      if (!indice) exigir(livre(m,p.inicio.i)&&!bloqueio.has(p.inicio.i) && prev[p.inicio.i]>=0,'O início não tem acesso ao porto.');
      for (const o of m.objetos)
        exigir(o.tipo==='arvore' || list.some(j=>alcance(p,m,o,j)),o.nome+' está sem acesso em '+m.nome+'.');
    }
    for(const [k,nome] of Object.entries(modulos)){
      if(p[k]!==undefined)(typeof module==='undefined'?globalThis[nome]:require('./'+k)).validar(p,!rascunho);
    }
    return p;
  }
  function iniciar(p) {
    validar(p);
    const ventos={};
    for (const m of p.mapas) for (const o of m.objetos) if (o.tipo==='moinho') ventos[o.id]=o.inicial;
    const s={...(p.moldura53?.ritmo&&p.moldura53.ritmo!=='passos'?{passos50:0}:{}),mapa:p.inicio.mapa,pos:p.inicio.i,mala:false,ventos,dia:1,moedas:2,fibra:0,cristal:0,
      selos:{},cartas:[],respostas:{},rotas:[p.inicio.mapa],colhidos:[],final:null,desfecho:'',mensagem:p.abertura};
    for(const k of ['Rpg50','Vida50','Profundezas50','Rotinas50'])if(p[k.toLowerCase()])api30(k).iniciar(p,s);
    if(p.regras20)regras().iniciar(p,s);
    if(p.blocos30){blocos().iniciar(p,s);const t=blocos().evento(p,s,'iniciar');if(t)s.mensagem=t;}
    return s;
  }
  const proxima=(p,s)=>p.mapas[s.rotas.length];
  const atual=(p,s)=>p.mapas[s.rotas.length-1];
  const pendente=(m,s)=>m.objetos.find(o=>o.tipo==='pessoa' && !s.cartas.includes(o.id));
  const coletavel=(m,s,k)=>m.objetos.find(o=>o.tipo===k && !s.colhidos.includes(o.id));
  const falta=(m,s)=>materiais.find(k=>s[k]<m.custo[k]);
  const sobra=(m,s)=>materiais.find(k=>s[k]>m.custo[k]);
  const unidade=(k,n)=>n+' '+(k==='moedas'?(n===1?'moeda':'moedas'):k==='fibra'?(n===1?'fibra':'fibras'):(n===1?'cristal':'cristais'));
  const custo=m=>recursos.map(k=>unidade(k,m.custo[k])).join(' · ');
  function desajustado(m,s) {
    const erros=m.objetos.filter(o=>o.tipo==='moinho' && s.ventos[o.id]!==o.meta);
    return erros.find(o=>!erros.some(v=>v.liga===o.id));
  }
  function guia(p,s) {
    if (s.final) return [null,s.final];
    if(p.modo30)return [null,p.identidade?.lema||p.titulo];
    const m=mapa(p,s),porto=tipo(m,'porto'),mercado=tipo(m,'mercado');
    if (m.id!==atual(p,s).id) return [porto,'Embarque para '+atual(p,s).nome+'.'];
    if (!s.mala) return [tipo(m,'correio'),'Abra a mala no correio.'];
    const etapa=p.regras20?.etapas.find(e=>e.id===m.id);
    const pessoa=etapa?.entregas!=='nao'&&pendente(m,s);
    const erro=etapa?.moinhos!=='nao'&&(proxima(p,s)||etapa)&&desajustado(m,s);
    const missao=etapa?.acao&&!s.feitas[etapa.acao]&&p.regras20.acoes.find(a=>a.id===etapa.acao);
    const passos={
      entrega:pessoa&&[pessoa,'Entregue a carta a '+pessoa.nome+'.'],
      puzzle:erro&&[erro,'Ajuste a vela · '+erro.nome+'.'],
      missao:missao&&[obter(m,missao.objeto),missao.nome]
    };
    const proximo=passos[etapa?.ordem]||passos.entrega||passos.puzzle||passos.missao;
    if(proximo)return proximo;
    if (!proxima(p,s)) return [tipo(m,'farol'),'Entre no farol com as respostas.','final'];
    const material=falta(m,s);
    if (material) {
      const fonte=coletavel(m,s,material);
      if (fonte) return [fonte,'Recolha '+unidade(material,m.custo[material]-s[material])+' para a rota.'];
      const comprar=s.moedas>=m.custo.moedas+p.precos.compra[material];
      return [mercado,comprar?'Compre '+unidade(material,1)+' na banca.':'Durma na banca para renovar a coleta.'];
    }
    if (s.moedas<m.custo.moedas) {
      const venda=sobra(m,s);
      if (venda) return [mercado,'Venda '+unidade(venda,1)+' na banca.'];
      const fonte=coletavel(m,s,'cristal') || coletavel(m,s,'fibra');
      return fonte?[fonte,'Recolha materiais para vender na banca.']:[mercado,'Durma na banca para renovar a coleta.'];
    }
    return [porto,'Abra a rota para '+proxima(p,s).nome+'.','rota'];
  }
  const objetivo=(p,s)=>guia(p,s)[1];
  const alvo=(p,s)=>guia(p,s)[0]?.id ?? null;
  function descricao(p,s,objId) {
    const m=mapa(p,s),o=obter(m,objId);
    if (!o) return '';
    if(p.modo30)return o.texto||'';
    if (o.tipo==='pessoa') {
      const r=o.respostas.find(r=>r.id===s.respostas[o.id]);
      return [o.texto,o.carta,r?.texto].filter(Boolean).join('\n\n');
    }
    if (o.tipo==='moinho') {
      const liga=o.liga?' A correia gira também '+obter(m,o.liga).nome+' no mesmo sentido.':'';
      return 'Vela · '+direcoes[s.ventos[o.id]]+'. '+o.dica+liga+'\n\n'+o.texto;
    }
    if (o.tipo==='porto' && m.id===atual(p,s).id && proxima(p,s))
      return o.texto+'\n\nAté '+proxima(p,s).nome+' · '+custo(m)+'.';
    if (materiais.includes(o.tipo) && s.colhidos.includes(o.id)) return 'Volte após dormir ou viajar.';
    return o.texto;
  }
  function opcoes(p,s,objId) {
    const m=mapa(p,s),o=obter(m,objId);
    if (!o || s.final) return [];
    const lista=[];
    const add=(id,nome,detalhe='',bloqueio='')=>lista.push({id,nome,detalhe,bloqueio});
    if(!p.modo30)switch (o.tipo) {
      case 'correio':
        if (!s.mala) add('abrir','Pegar a mala de cartas');
        break;
      case 'pessoa':
        if (!s.cartas.includes(o.id))
          for (const r of o.respostas) add(r.id,r.nome,'Receba '+unidade(r.efeito,r.quantidade),s.mala?'':'Busque a mala de cartas.');
        break;
      case 'moinho': {
        const aberto=atual(p,s).id!==m.id&&p.regras20?.etapas.find(e=>e.id===m.id)?.moinhos!=='nao';
        const orientacao=s.ventos[o.id];
        const motivo=aberto?'A vela sustenta uma rota aberta.':'';
        add('horario','Girar à direita','Para '+direcoes[(orientacao+1)%4],motivo);
        add('anti','Girar à esquerda','Para '+direcoes[(orientacao+3)%4],motivo);
        break;
      }
      case 'fibra': case 'cristal':
        if (!s.colhidos.includes(objId)) add('colher','Recolher '+unidade(o.tipo,o.quantidade));
        break;
      case 'mercado':
        for (const k of materiais) {
          const preco=p.precos.compra[k];
          add('comprar_'+k,'Comprar '+unidade(k,1),unidade('moedas',preco),s.moedas<preco?'Moedas insuficientes.':'');
          add('vender_'+k,'Vender '+unidade(k,1),unidade('moedas',p.precos.venda[k]),s[k]===0?'Sem estoque na mala.':'');
        }
        add('dormir','Dormir na banca',p.regras20?'Descansar por '+p.regras20.sono+' dia(s) · coleta a cada '+p.regras20.renovar+' dia(s)':'Amanhecer e renovar coletas · grátis');
        break;
      case 'porto':
        if (m.id===atual(p,s).id && proxima(p,s))
          add('construir','Esticar o cabo para '+proxima(p,s).nome,custo(m),guia(p,s)[2]==='rota'?'':objetivo(p,s));
        for (const destino of [...s.rotas].reverse()) if (destino!==m.id)
          add('voar_'+destino,'Voar para '+p.mapas.find(a=>a.id===destino).nome,p.regras20?'Duração em dias · '+p.regras20.viagem+' · grátis':'Pouso no próximo amanhecer · grátis');
        break;
      case 'farol':
        for (const fim of o.finais) add(fim.id,fim.nome,'Decisão final',guia(p,s)[2]==='final'?'':objetivo(p,s));
        break;
    }
    if(p.regras20)regras().opcoes(p,s,o,lista);
    if(p.blocos30)blocos().opcoes(p,s,o,lista);
    const saida=api30('Regioes50').porta(p,o.id);
    if(saida)add('atravessar50','Viajar para '+saida.m.nome);
    if(p.rpg50)api30('Rpg50').opcoes(p,s,o,lista);
    if(p.vida50)api30('Vida50').opcoes(p,s,o,lista);
    if(p.profundezas50)api30('Profundezas50').opcoes(p,s,o,lista);
    return lista;
  }
  function amanhecer(p,s,motivo) {
    const dias=p.regras20?.[motivo]??1;
    const ciclo=p.regras20?.renovar??1;
    if(Math.floor((s.dia-1+dias)/ciclo)>Math.floor((s.dia-1)/ciclo))s.colhidos=[];
    s.dia+=dias;
  }
  function decidir(p,s,m,o,id) {
    switch (o.tipo) {
      case 'correio':
        s.mala=true;
        return 'A mala cabe no ombro. '+objetivo(p,s);
      case 'pessoa': {
        const r=o.respostas.find(r=>r.id===id);
        s.respostas[o.id]=id;
        s.cartas.push(o.id);
        s[r.efeito]+=r.quantidade;
        return r.texto+' (+'+unidade(r.efeito,r.quantidade)+')';
      }
      case 'moinho': {
        const delta=id==='horario'?1:3;
        for (const k of [o.id,o.liga]) if (k) s.ventos[k]=(s.ventos[k]+delta)%4;
        return o.nome+' · '+direcoes[s.ventos[o.id]]+(s.ventos[o.id]===o.meta?' · Vela alinhada.':' · Ainda falta ajustar.');
      }
      case 'fibra': case 'cristal':
        s[o.tipo]+=o.quantidade;
        s.colhidos.push(o.id);
        return '+'+unidade(o.tipo,o.quantidade);
      case 'mercado': {
        if (id==='dormir') {
          amanhecer(p,s,'sono');
          return 'Dia '+s.dia+(s.colhidos.length?' · Descanso concluído.':' · O vento trouxe novos materiais.');
        }
        const [operacao,k]=id.split('_');
        if (operacao==='comprar') {
          s.moedas-=p.precos.compra[k];
          s[k]++;
          return '+'+unidade(k,1);
        }
        s[k]--;
        s.moedas+=p.precos.venda[k];
        return '+'+unidade('moedas',p.precos.venda[k]);
      }
      case 'porto': {
        if (id==='construir') {
          const destino=proxima(p,s);
          for (const k of recursos) s[k]-=m.custo[k];
          s.rotas.push(destino.id);
          return 'Cabo preso! Embarque para '+destino.nome+'.';
        }
        const destino=p.mapas.find(a=>a.id===id.slice(5));
        s.mapa=destino.id;
        s.pos=pouso(p,destino);
        amanhecer(p,s,'viagem');
        return 'Dia '+s.dia+' · Chegada a '+destino.nome+'.';
      }
      case 'farol': {
        const fim=o.finais.find(f=>f.id===id);
        const ecos=s.cartas.map(id=>{
          const remetente=p.mapas.flatMap(m=>m.objetos).find(o=>o.id===id);
          return remetente.respostas.find(r=>r.id===s.respostas[id]).eco;
        });
        s.final=fim.titulo;
        s.desfecho=[fim.texto,...ecos].join('\n\n');
        return fim.titulo;
      }
    }
  }
  function agir(p,s,cmd){
    if(!p.blocos30&&!p.rpg50&&!p.vida50&&!p.profundezas50)return processar(p,s,cmd);
    // Só o andar ativo pode sofrer mutação. Os demais snapshots continuam compartilhados até a visita.
    const {profundezas50:exp,...estado}=s;
    const antes=structuredClone(estado);
    if(exp){
      const visitas={...exp.visitas};
      if(cmd?.tipo==='profundezas50'&&exp.nivel)visitas[exp.nivel]=structuredClone(visitas[exp.nivel]);
      antes.profundezas50={...exp,visitas};
    }
    try{return processar(p,s,cmd)}catch(e){for(const k of Object.keys(s))delete s[k];Object.assign(s,antes);throw e}
  }
  function processar(p,s,cmd) {
    const dia=s.dia,real=p.moldura53?.ritmo&&p.moldura53.ritmo!=='passos';
    if(real&&cmd?.tipo==='tempo53'){
      exigir(!s.final&&formato(cmd,['tipo','minutos'])&&[5,60].includes(cmd.minutos),'Intervalo de tempo inválido.');
      const antes=s.passos50;
      s.passos50=(antes+cmd.minutos/5)%288;
      if(antes<192&&antes+cmd.minutos/5>=192){
        s.dia++;s.colhidos=[];
        if(s.vida50)s.vida50.estoque={};
        if(p.blocos30){s.sinais30=[];blocos().evento(p,s,'amanhecer')}
        return s.mensagem='Dia '+s.dia;
      }
      return '';
    }
    const mapaInicial=s.mapa,posInicial=s.pos;
    const resultado=executar(p,s,cmd,real);
    if(s.apoio53&&(mapaInicial!==s.mapa||posInicial!==s.pos))delete s.apoio53;
    if(real&&dia!==s.dia)s.passos50=0;
    return resultado;
  }
  function executar(p,s,cmd,real) {
    exigir(!s.final,'A viagem já terminou.');
    const m=mapa(p,s);
    if (cmd?.tipo==='passo') {
      exigir(formato(cmd,['tipo','i']) && livre(m,cmd.i)&&!especial(p,m).has(cmd.i) && vizinhos(m,s.pos,cmd.i),'Passo bloqueado.');
      s.pos=cmd.i;
      if(!real&&(p.ambiente50||p.vida50||p.rotinas50))s.passos50=(s.passos50||0)+1;
      if(p.rotinas50)api30('Rotinas50').passo(p,s,p.mapas.find(x=>x.id===s.mapa));
      if(!p.blocos30)return '';
      s.sinais30=[];
      const zona=p.fisica30?.[m.id]?.areas[s.pos];
      return [blocos().evento(p,s,'passo'),zona&&blocos().evento(p,s,'toque',zona)].filter(Boolean).join('\n');
    }
    if(cmd?.tipo==='mochila53'&&p.mochila53){
      if(p.blocos30)s.sinais30=[];
      return s.mensagem=api30('Mochila53').agir(p,s,cmd);
    }
    if(['rpg50','vida50','profundezas50'].includes(cmd?.tipo)){
      const o=obter(m,cmd.objeto),k={rpg50:'Rpg50',vida50:'Vida50',profundezas50:'Profundezas50'}[cmd.tipo];
      exigir(p[cmd.tipo]&&o&&alcance(p,m,o,s.pos),'Fora de alcance.');
      const dia=s.dia;
      if(p.blocos30)s.sinais30=[];
      const resultado=api30(k).agir(p,s,cmd);
      if(dia!==s.dia&&p.blocos30)blocos().evento(p,s,'amanhecer');
      if(cmd.acao==='ritmo'&&!resultado)return '';
      return s.mensagem=resultado||o.nome;
    }
    if(cmd?.tipo==='fisica'||cmd?.tipo==='interior'){
      const o=obter(m,cmd.objeto);
      exigir(o&&alcance(p,m,o,s.pos),'Fora de alcance.');
      let gatilho;
      if(cmd.tipo==='fisica'){
        const a=p.fisica30?.[m.id];
        exigir(formato(cmd,['tipo','objeto','angulo','forca'])&&a?.alvo===o.id&&api30('Fisica30').lancar(a,cmd.angulo,cmd.forca).acerto,'Trajetória inválida.');
        gatilho='impacto';
      }else{
        const casa=p.casas30?.[o.id];
        exigir(formato(cmd,['tipo','objeto','evento'])&&casa&&['entrar','sair','cama','fogao'].includes(cmd.evento),'Interior inválido.');
        gatilho=cmd.evento;
        const k={cama:'C',fogao:'F'}[gatilho];
        if(k)exigir(casa.salas.some(l=>l.join('').includes(k)),'Móvel inexistente.');
      }
      if(p.blocos30)s.sinais30=[];
      return s.mensagem=(p.blocos30&&blocos().evento(p,s,gatilho,o.id))||(gatilho==='impacto'?'Alvo atingido!':'');
    }
    const voo=cmd?.tipo==='acao'&&typeof cmd.id==='string'&&cmd.id.startsWith('voar_')&&cmd.selos!==undefined;
    if(voo)exigir(inteiro(cmd.selos,0,p.voo20?.eventos.filter(e=>e.tipo==='selo').length??3),'Pontuação de voo inválida.');
    exigir(formato(cmd,voo?['tipo','objeto','id','selos']:['tipo','objeto','id']) && cmd.tipo==='acao','Comando inválido.');
    const o=obter(m,cmd.objeto);
    exigir(o && alcance(p,m,o,s.pos),'Aproxime-se antes de interagir.');
    const opcao=opcoes(p,s,o.id).find(a=>a.id===cmd.id);
    exigir(opcao && !opcao.bloqueio,opcao?.bloqueio || 'Ação indisponível.');
    if(cmd.id==='atravessar50'){
      const d=api30('Regioes50').porta(p,o.id);
      s.pos=entrada(p,d.m,d.o);s.mapa=d.m.id;
      if(!s.rotas.includes(s.mapa))s.rotas.push(s.mapa);
      return s.mensagem=d.m.nome;
    }
    exigir(!['rpg50','vida50','profundezas50'].includes(cmd.id),'Escolha uma ação do painel.');
    if(p.blocos30)s.sinais30=[];
    const antes=s.dia;
    s.mensagem=cmd.id.startsWith('!')?blocos().agir(p,s,o,cmd.id):cmd.id.startsWith('@')?regras().agir(p,s,o,cmd.id):decidir(p,s,m,o,cmd.id);
    if(p.regras20)regras().eventos(p,s,o,cmd.id);
    if(p.blocos30&&!s.final){
      const evento=cmd.id.startsWith('!')?'interagir':voo?'voar':o.tipo==='pessoa'?'carta':o.tipo==='moinho'?'girar':cmd.id;
      const msgs=[s.mensagem,blocos().evento(p,s,evento,o.id)];
      if(antes!==s.dia&&!cmd.id.startsWith('!'))msgs.push(blocos().evento(p,s,'amanhecer'));
      s.mensagem=msgs.filter(Boolean).join('\n');
    }
    if(voo)s.selos[s.mapa]=Math.max(s.selos[s.mapa]||0,cmd.selos);
    return s.mensagem;
  }
  function origem51(p,v){
    exigir(p.gravacao50?.legado51&&p.modo30&&p.rpg50&&p.vida50&&v?.version===2,'Ative a migração web com Vida e RPG.');
    const m=p.mapas.find(m=>m.id===v.scene);
    exigir(m&&[v.x,v.y].every(x=>Number.isFinite(x)&&x>=0&&x<=1),'Confira a região e a posição salvas.');
    exigir(inteiro(v.day,1,99999)&&inteiro(v.gold,0,999999999)&&inteiro(v.level,1,999)&&inteiro(v.xp,0,99999999)&&inteiro(v.hp,1,999999)&&inteiro(v.mana,0,999999),'Atributos de origem inválidos.');
    exigir(v.bag&&typeof v.bag==='object'&&!Array.isArray(v.bag),'Mochila inválida.');
    const ids=new Set(p.vida50.itens.map(i=>i.id));
    for(const [id,n] of Object.entries(v.bag))exigir(ids.has(id)&&inteiro(n,0,999999),'Item ausente ou inválido · '+id);
    (typeof module==='undefined'?FormatoVaalara:require('../formato')).seguro(v);
    if(v.hour!==undefined)exigir(Number.isFinite(v.hour)&&v.hour>=0&&v.hour<24,'Hora de origem inválida.');
    const {version,scene,x,y,day,gold,level,xp,hp,mana,bag}=v;
    return {tipo:'origem51',dados:{version,scene,x,y,day,...(v.hour!==undefined?{hour:v.hour}:{}),gold,level,xp,hp,mana,bag:{...bag},...(v.adv?{adv:structuredClone(v.adv)}:{}),...(p.mochila53?api30('Mochila53').extrair(p,v):{}),...api30('LegadoVida52').extrair(p,v),...api30('LegadoRpg52').extrair(p,v)}};
  }
  function migrar51(p,s,origem){
    const v=origem51(p,origem).dados,m=p.mapas.find(m=>m.id===v.scene),z=s.rpg50,cl=p.rpg50.classes[0];
    if(v.hour!==undefined)s.passos50=(Math.floor(v.hour*12+1e-8)+192)%288;
    s.dia=v.day;s.moedas=v.gold;s.mapa=v.scene;if(!s.rotas.includes(v.scene))s.rotas.push(v.scene);
    z.nivel=v.level;z.vida=Math.min(cl.vida+4*(z.nivel-1),v.hp);z.mana=Math.min(cl.mana+2*(z.nivel-1),v.mana);
    s.vida50.xp=v.xp;s.vida50.bolsa=v.bag;
    api30('LegadoVida52').aplicar(p,s,v);
    api30('LegadoRpg52').aplicar(p,s,v);
    if(p.mochila53)api30('Mochila53').aplicar(p,s,v);
    api30('Expedicao52').aplicar(p,s,v);
    const base=m.id===p.inicio.mapa?p.inicio.i:entrada(p,m);
    // A planta mede o mapa inteiro em pixels. A última célula começa antes da borda direita.
    const x=(m.w-(m.planta53?0:1))*v.x,y=(m.h-(m.planta53?0:1))*v.y;
    const dist=i=>(i%m.w-x)**2+(Math.floor(i/m.w)-y)**2;
    if(s.profundezas50?.nivel){
      const porta=m.objetos.find(o=>o.id===p.profundezas50.portal);
      const passos=caminho(p,{...s,pos:base},porta.i);
      exigir(passos,'Caverna sem passagem no mapa.');
      s.pos=passos.at(-1)??base;return;
    }
    s.pos=buscar(p,m,base).list.reduce((a,b)=>dist(a)<=dist(b)?a:b,base);
    if(m.planta53&&Math.round(x)===s.pos%m.w&&Math.round(y)===Math.floor(s.pos/m.w))
      s.apoio53={x:x*m.planta53.passo,y:y*m.planta53.passo};
  }
  function retomar(p,log) {
    exigir(Array.isArray(log),'Diário de viagem inválido.');
    const s=iniciar(p);
    for (const [i,cmd] of log.entries()){
        if(i===0&&cmd?.tipo==='origem51')migrar51(p,s,cmd.dados);
        // O estado de replay ainda é privado. Qualquer falha descarta a reconstrução inteira.
        else processar(p,s,cmd);
      }
    return s;
  }
  const api={origem51,mapa,validar,iniciar,agir,opcoes,objetivo,alvo,descricao,caminho,retomar,direcoes};
  if (typeof module!=='undefined') module.exports=api;
  else globalThis.MotorRotas=api;
})();
