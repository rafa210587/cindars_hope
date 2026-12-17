(() => {
  'use strict';
  // Os mesmos limites dirigem o formulário e a validação de alterações esparsas.
  const inteiro=(min=0,max=99999)=>({min,max,passo:1});
  const real=(min=0,max=9999)=>({min,max,passo:'any'});
  const n=inteiro(), qtd=inteiro(1,999), taxa=real(0,1), tempo=real(.01,3600);
  const nome='nome', fala='fala', item='@items', chance=taxa;
  const campos={
    items:['Itens',{name:nome,value:n,stack:qtd,food:n,energy:n}],
    recipes:['Receitas',{name:nome,output:item,qty:qtd,station:inteiro(0,6),tier:inteiro(1,5),cost:n,duration:n,ingredients:'itens'}],
    shops:['Lojas',{name:nome,buy:real(.01,100),sell:real(.01,100),stock:'estoque'}],
    people:['Moradores',{name:nome,hello:fala,bye:fala}],
    dialogues:['Diálogos',{text:fala,choices:'escolhas'}],
    story:['Campanha',{name:nome,desc:fala,gold:n,cost:'itens',depth:inteiro(1,101),kills:qtd}],
    chains:['Pedidos',{level:inteiro(1,100),qty:qtd,gold:n,xp:n,friend:n,targetLabel:nome,hint:fala}],
    festivals:['Festivais',{name:nome,dish:'prato',gift:'presente'}],
    crops:['Culturas',{days:inteiro(1,112),yield:qtd,seasons:'estacoes',regrow:inteiro(2,112)}],
    animals:['Animais',{name:nome,feed:item,product:item,interval:qtd,qty:qtd,neglect:qtd,growingDays:qtd}],
    fish:['Pesca',{id:item,weight:qtd,night:'booleano',seasons:'pesca'}],
    ores:['Mineração',{name:nome,hits:qtd,item,count:qtd,fallback:item,amount:qtd,energy:n}],
    weapons:['Armas',{name:nome,damage:n,energy:n,cd:tempo,durability:qtd,range:real(.01,100)}],
    gear:['Acessórios',{name:nome,defense:n,str:n,heat:n,cold:n}],
    combos:['Combinações',{name:nome,keys:'combo',effect:fala,damage:real(),arc:n,targets:n,crit:taxa,
      recovery:tempo,execute:real(),posture:real(),edge:real(),reach:real(),mana:n,flight:tempo,far:real(),interrupt:real()}],
    grimoire:['Grimório',{name:nome,effect:fala,mana:n,energy:n,cd:tempo,radius:real()}],
    spells:['Feitiços',{name:nome,description:fala,mana:n,damage:n,cd:tempo,hits:qtd,range:real(),duration:real(),
      castTime:real(),speed:tempo,drain:taxa,heal:n,energy:n,restore:n,shield:n,statusChance:taxa,barrierSeconds:real()}],
    skills:['Habilidades',{name:nome,damage:n,perRank:n,mana:n,energy:n,cd:tempo,duration:real(),targets:n,range:real(),
      radius:real(),hits:n,pulses:n,jumps:n,projectiles:inteiro(1,32),pierce:n,dash:real(),leap:real(),maxCharge:n,chargeTime:real()}],
    nodes:['Árvores de perícias',{name:nome,description:fala,level:inteiro(1,100),rank:inteiro(1,10)}],
    enemies:['Inimigos e chefes',{name:nome,hp:inteiro(1,999999),damage:n,defense:n,xp:n,drop:'drop',loot:'@loot',actionset:'@sets'}],
    enemyActions:['Ataques inimigos',{name:nome,damage:n,range:real(),cd:tempo,windup:tempo,recovery:tempo,combo:qtd,
      extra:qtd,heal:taxa,projectiles:inteiro(1,32),aoe:real(),statusChance:taxa}],
    sets:['Repertórios de ataque',{actions:'ataques'}],
    bestiary:['Bestiário',{name:nome,description:fala,behavior:fala,weak:fala,drops:fala,habitat:fala}],
    periodicStatuses:['Efeitos contínuos',{turns:inteiro(1,100),damage:n}],
    loot:['Saque',{essence:'essencia',chance,bonus:taxa,entries:'saque',fixed:'saque'}],
    build:['Combate e progressão',{surfaceSpeed:tempo,finesse:real(),focusPierce:taxa,focusOpening:taxa,
      minDodge:tempo,critCap:taxa,critDamageCap:real(1,100),posture:taxa,heavySaving:taxa,stability:taxa,
      staminaSaving:taxa,staminaRegen:taxa,manaSaving:taxa,manaRegen:taxa,elemental:taxa,duration:real(),
      first:qtd,elder:inteiro(1,999999),finalFactor:tempo,base:taxa,sword:taxa,flat:n,resist:taxa,
      move:real(-.9,.9),regen:real(-.9,.9),distance:real(-.9,.9),dodge:real(-.9,.9),
      recovery:tempo,exposed:tempo,weak:tempo,hp:tempo,extra:tempo,closed:tempo,baseRate:real(),delay:real(),
      fieldDelay:real(),adequateHunger:n,warningHunger:n,warningFactor:taxa,criticalFactor:taxa,emptyRate:real()}]
  };
  const rotulos={
    name:'Nome',value:'Valor base',stack:'Limite por pilha',food:'Alimento',energy:'Energia',output:'Produto',qty:'Quantidade',
    station:'Estação de trabalho',tier:'Categoria',cost:'Custo',duration:'Duração',ingredients:'Ingredientes',buy:'Multiplicador de compra',
    sell:'Multiplicador de venda',stock:'Estoque',hello:'Saudação',bye:'Despedida',text:'Fala',choices:'Respostas',
    desc:'Descrição',gold:'Ouro',depth:'Andar',kills:'Abates',level:'Nível',xp:'Experiência',friend:'Amizade',targetLabel:'Objetivo',
    hint:'Dica',dish:'Prato',gift:'Presente',days:'Dias de cultivo',yield:'Rendimento',seasons:'Estações',regrow:'Dias para rebrotar',
    feed:'Ração',product:'Produção',interval:'Intervalo',neglect:'Dias de descuido',growingDays:'Dias até crescer',id:'Item',
    weight:'Peso',night:'Somente à noite',hits:'Acertos',item:'Item',count:'Quantidade',fallback:'Alternativa',amount:'Quantidade alternativa',
    damage:'Dano',cd:'Recarga',durability:'Durabilidade',range:'Alcance',defense:'Defesa',str:'Força',heat:'Calor',cold:'Frio',
    keys:'Sequência de X e Q',effect:'Efeito',arc:'Arco',targets:'Alvos',crit:'Crítico',recovery:'Recuperação',execute:'Execução',
    posture:'Postura',edge:'Lateral',reach:'Alcance',mana:'Mana',flight:'Voo',far:'Distância',interrupt:'Interrupção',
    radius:'Raio',description:'Descrição',castTime:'Conjuração',speed:'Velocidade',drain:'Dreno',heal:'Cura',restore:'Restauração',
    shield:'Escudo',statusChance:'Chance de efeito',barrierSeconds:'Barreira em segundos',perRank:'Por patente',pulses:'Pulsos',
    jumps:'Saltos',projectiles:'Projéteis',pierce:'Perfuração',dash:'Avanço',leap:'Salto',maxCharge:'Carga máxima',chargeTime:'Tempo de carga',
    rank:'Patente',hp:'Vida',drop:'Item deixado',loot:'Tabela de saque',actionset:'Repertório',windup:'Preparação',extra:'Adicional',
    aoe:'Área de efeito',actions:'Ataques',behavior:'Comportamento',weak:'Fraqueza',drops:'Recompensas',habitat:'Habitat',turns:'Turnos',
    essence:'Essência',chance:'Chance',bonus:'Bônus',entries:'Sorteio',fixed:'Garantido',min:'Mínimo',max:'Máximo',rare:'Raro',
    surfaceSpeed:'Velocidade na superfície',finesse:'Destreza',focusPierce:'Perfuração focada',focusOpening:'Abertura focada',
    minDodge:'Esquiva mínima',critCap:'Limite crítico',critDamageCap:'Teto de dano crítico',heavySaving:'Economia em ataque pesado',
    stability:'Estabilidade',staminaSaving:'Economia de vigor',staminaRegen:'Regeneração de vigor',manaSaving:'Economia de mana',
    manaRegen:'Regeneração de mana',elemental:'Elemental',first:'Primeiro chefe',elder:'Chefe ancião',finalFactor:'Fator final',
    base:'Base',sword:'Espada',flat:'Fixo',resist:'Resistência',move:'Movimento',regen:'Regeneração',distance:'Distância',
    dodge:'Esquiva',exposed:'Exposição',closed:'Proteção',baseRate:'Taxa base',delay:'Espera',fieldDelay:'Espera no campo',
    adequateHunger:'Saciedade adequada',warningHunger:'Alerta de fome',warningFactor:'Fator de alerta',criticalFactor:'Fator crítico',
    emptyRate:'Taxa em jejum'
  };
  const porId=lista=>Object.fromEntries(lista.map(v=>[v.id,v]));
  const expandir=lista=>Object.fromEntries(Object.entries(lista).flatMap(([id,v])=>
    Object.entries(v).map(([k,r])=>[id+':'+k,r])));
  let alias={},saudacoes={};
  const nomeItem=id=>Object.hasOwn(alias,id)?alias[id]:undefined;
  const saudacao=id=>Object.hasOwn(saudacoes,id)?saudacoes[id]:undefined;

  function fontes() {
    let caminho;
    if (typeof module!=='undefined') {
      const path=require('node:path');
      const pasta=require('node:fs').existsSync(path.join(__dirname,'aldeia.js'))?__dirname:path.resolve(__dirname,'../..');
      caminho=path.join(pasta,'aldeia.js');
      for (const nome of ['aldeia-dados','aventura-dados','grimorio','aldeia','aventura']) require(path.join(pasta,nome+'.js'));
    }
    const d=globalThis.AldeiaDados, a=globalThis.AventuraDados;
    const {items,recipes,shops,people,festivals,animals}=d;
    const {weapons,gear,combos,spells,skills,nodes,enemies,enemyActions,sets,bestiary,periodicStatuses,loot,ores}=a;
    let crops=globalThis.CultivosNativos;
    if (!crops && typeof module!=='undefined') {
      // A tabela local não tem export próprio. Leia somente suas linhas literais, sem executar o arquivo.
      const src=require('node:fs').readFileSync(caminho,'utf8');
      const tabela=src.match(/const varieties=(\[[\s\S]*?\]);/);
      if (!tabela) throw Error('Tabela de cultivos ausente.');
      const linhas=JSON.parse(tabela[1].replaceAll("'",'"'));
      crops=Object.fromEntries(linhas.map(([k,,,,days,rendimento,seasons,regrow])=>{
        const id='item_seed_'+k;
        if (globalThis.Aldeia.cropDays(id)!==days) throw Error('Cultivo incompatível '+id);
        return [id,{days,yield:rendimento,seasons,regrow}];
      }));
    }
    const build={heroi:a.build,chefes:a.build.bossHp,drenagem:a.build.leech,...a.build.armor,
      guardioes:a.guardianBalance,chefe:a.guardianBalance.boss,subchefe:a.guardianBalance.mini,vigor:a.surfaceStamina};
    return {items,recipes,shops,people,dialogues:expandir(d.dialogues),story:porId(d.story),chains:porId(d.chains),
      festivals,crops:crops||{},animals,fish:expandir(d.fish),ores,weapons,gear,combos,grimoire:globalThis.Grimorio.catalog,
      spells,skills,nodes,enemies,enemyActions,sets,bestiary,periodicStatuses,loot,build};
  }
  function catalogo() {
    const fontesAtuais=fontes(), base={};
    for (const [grupo,[,formato]] of Object.entries(campos)) {
      base[grupo]={};
      for (const [id,origem] of Object.entries(fontesAtuais[grupo])) {
        const linha={};
        for (const k of Object.keys(formato)) {
          let v=origem[k];
          if (grupo==='animals' && k==='growingDays') v=globalThis.Aldeia.growingDays[id];
          if (grupo==='items' && k==='name') v=globalThis.Aldeia.label(id)||v;
          if (grupo==='items' && k==='stack') v??=99;
          if (grupo==='items' && ['food','energy'].includes(k)) v??=0;
          if (v!==undefined && (typeof v!=='object'||typeof formato[k]==='string')) linha[k]=structuredClone(v);
        }
        base[grupo][id]=linha;
      }
    }
    return base;
  }

  const objeto=v=>!!v && typeof v==='object' && !Array.isArray(v) && Object.getPrototypeOf(v)===Object.prototype;
  const tem=(mapa,id)=>typeof id==='string' && !['__proto__','constructor','prototype'].includes(id) && Object.hasOwn(mapa,id);
  const texto=(v,max)=>typeof v==='string' && v.trim().length>0 && v.length<=max && !/[<>\x00-\x08\x0b-\x1f]/.test(v);
  const limite=(v,t)=>Number.isFinite(v) && (t.passo!==1 || Number.isInteger(v)) && v>=t.min && v<=t.max;
  const pescaveis=['Primavera','Verao','Outono','Inverno'];
  const saque={id:item,min:qtd,max:qtd,weight:qtd,chance,rare:inteiro(0,1)};
  function lista(v,min,max) {
    return Array.isArray(v) && v.length>=min && v.length<=max && Object.keys(v).length===v.length;
  }
  function valorValido(base,t,v,anterior,id) {
    if (typeof t==='object') return limite(v,t);
    if (t.startsWith('@')) return tem(base[t.slice(1)],v);
    if (t==='nome') return texto(v,120);
    if (t==='fala') return texto(v,1800);
    if (t==='combo') return typeof v==='string' && /^[XQ]{2,3}$/.test(v);
    if (t==='booleano') return typeof v==='boolean';
    if (t==='prato'||t==='presente') return Object.values(base.festivals).some(r=>r[t==='prato'?'dish':'gift']===v);
    if (t==='essencia') return v==='' || tem(base.items,v);
    if (t==='drop') return v==='item_nothing'||tem(base.items,v);
    if (t==='estacoes' || t==='pesca') return lista(v,t==='pesca'?0:1,4) && new Set(v).size===v.length &&
      v.every(k=>t==='pesca'?pescaveis.includes(k):Number.isInteger(k)&&k>=0&&k<=3);
    if (t==='ataques') return lista(v,1,16) && new Set(v).size===v.length && v.every(k=>tem(base.enemyActions,k));
    if (t==='escolhas') {
      // Preservar a ordem e cardinalidade mantém os efeitos associados à escolha por índice.
      const npc=id.split(':')[0];
      return lista(v,anterior.length,anterior.length) && v.every((q,i)=>lista(q,2,2) && texto(q[0],500) &&
        typeof q[1]==='string' && (q[1]==='' || q[1]===anterior[i][1] || tem(base.dialogues,npc+':'+q[1])));
    }
    if (t==='itens' || t==='estoque') {
      if (!objeto(v) || !Object.keys(v).length || Object.keys(v).length>Object.keys(base.items).length) return false;
      return Object.entries(v).every(([k,q])=>tem(base.items,k) &&
        (t==='itens'?limite(q,qtd):lista(q,4,4) && limite(q[0],inteiro(1,9999)) && [0,1].includes(q[1]) &&
          limite(q[2],n) && q[3]===(anterior[k]?.[3] || '')));
    }
    if (t==='saque') return lista(v,1,64) && v.every(r=>objeto(r) && Object.keys(r).length===Object.keys(saque).length &&
      Object.entries(saque).every(([chave,tipo])=>tem(r,chave)&&valorValido(base,tipo,r[chave])) && r.min<=r.max);
    return false;
  }
  // Um ID novo deriva sempre de um modelo nativo. Resolver todos os IDs antes
  // dos vínculos torna a validação independente da ordem dos grupos no JSON.
  const prefixos={items:'item_autor_',recipes:'recipe_autor_'};
  function comCopias(base,alteracoes) {
    const acesso={...base};
    for (const [g,prefixo] of Object.entries(prefixos)) {
      acesso[g]={...base[g]};
      const novos=Object.entries(alteracoes[g]||{}).filter(([k])=>!tem(base[g],k));
      if (novos.length>500) throw Error('Limite de 500 duplicatas por catálogo.');
      for (const [k,r] of novos) {
        if (!k.startsWith(prefixo) || !/^[a-z][a-z0-9_]{0,29}$/.test(k.slice(prefixo.length)) ||
            !objeto(r) || !tem(r,'origem') || !tem(base[g],r.origem))
          throw Error('Código ou modelo inválido para a cópia '+k+'.');
        if (!Object.keys(base[g][r.origem]).every(campo=>tem(r,campo)))
          throw Error('Cópia incompleta: '+k);
        acesso[g][k]=base[g][r.origem];
      }
    }
    return acesso;
  }
  function duplicar(base,alteracoes,g,origem,codigo) {
    if (!tem(prefixos,g)||!tem(base[g],origem)||typeof codigo!=='string')
      throw Error('Escolha um item ou receita de referência.');
    const chave=prefixos[g]+codigo;
    if (tem(base[g],chave)||tem(alteracoes[g]||{},chave)) throw Error('Esse código já existe.');
    const nova=structuredClone(alteracoes);
    const grupo=nova[g]??={};
    const modelo={...base[g][origem],...grupo[origem]};
    grupo[chave]={origem,...structuredClone(modelo),name:'Cópia de '+modelo.name.slice(0,110)};
    validar(base,nova);
    return nova;
  }
  function validar(base,alteracoes) {
    if (!objeto(alteracoes)) throw Error('Esperado um objeto de alterações.');
    const nativa=base;
    base=comCopias(base,alteracoes);
    for (const [g,grupo] of Object.entries(alteracoes)) {
      if (!tem(campos,g)||!tem(base,g)||!objeto(grupo)) throw Error('Catálogo inválido: '+g);
      const [nome,formato]=campos[g];
      for (const [id,linha] of Object.entries(grupo)) {
        if (!tem(base[g],id)||!objeto(linha)) throw Error(nome+' · registro inválido: '+id);
        const original=base[g][id];
        for (const [k,v] of Object.entries(linha)) {
          if (k==='origem' && !tem(nativa[g],id)) continue;
          if (!tem(formato,k)||!tem(original,k)||!valorValido(base,formato[k],v,original[k],id))
            throw Error(nome+' · '+id+' · confira '+(rotulos[k]||k)+'.');
        }
        if (g==='build' && id==='vigor') {
          const vigor={...original,...linha};
          if (vigor.warningHunger>vigor.adequateHunger || vigor.criticalFactor>vigor.warningFactor)
            throw Error('Confira os limites de fome e vigor.');
        }
      }
    }
    return true;
  }

  function aplicar(alteracoes) {
    if (objeto(alteracoes) && !Object.keys(alteracoes).length) return;
    validar(catalogo(),alteracoes);
    const tabelas=fontes();
    if (Object.keys(alteracoes.crops||{}).length && !globalThis.CultivosNativos)
      throw Error('O runtime precisa expor os cultivos antes de aplicar as mudanças.');
    // Não substituir o catálogo nem os registros. O jogo guarda referências na inicialização.
    for (const [g,grupo] of Object.entries(structuredClone(alteracoes))) {
      for (const [id,linha] of Object.entries(grupo)) {
        if (tem(linha,'origem')) {
          // O item recebe apenas atributos comuns, sem herdar efeitos especiais
          // de armas, chaves de história ou scripts associados ao ID original.
          const modelo=tabelas[g][linha.origem];
          tabelas[g][id]=g==='items'?
            {name:modelo.name,value:modelo.value,stack:modelo.stack??99,food:modelo.food??0,energy:modelo.energy??0}:
            structuredClone(modelo);
          delete linha.origem;
        }
        const destino=tabelas[g][id];
        if (g==='items') {
          if (linha.name) alias[id]=linha.name;
          const o=globalThis.AventuraDados.items[id];
          for (const k of ['name','value']) if (o && tem(linha,k)) o[k]=linha[k];
        }
        if (g==='animals') {
          if (linha.growingDays) globalThis.Aldeia.growingDays[id]=linha.growingDays;
          delete linha.growingDays;
          if (linha.interval) globalThis.Aldeia.animalCycles[id]=linha.interval;
        }
        if (g==='people' && linha.hello) saudacoes[id]=linha.hello;
        if (g==='grimoire') {
          const no=globalThis.GrimorioDados.trees[destino.k].nodes.find(r=>r.id===destino.i);
          if (linha.name) no.label=destino.label=linha.name;
          if (linha.effect) no.effect=linha.effect;
        }
        Object.assign(destino,linha);
      }
    }
  }
  function montar(el,base,alteracoes,onChange) {
    validar(base,alteracoes);
    const nativa=base;
    let dados=alteracoes;
    base=comCopias(nativa,dados);
    let grupo='items', id=Object.keys(base.items)[0];
    function criar(pai,tag,t='') {
      const nodo=document.createElement(tag);
      nodo.textContent=t;
      pai.append(nodo);
      return nodo;
    }
    function botao(pai,t,fn) {
      const b=criar(pai,'button',t);
      b.type='button';
      b.onclick=fn;
      return b;
    }
    const raiz=document.createElement('div');
    raiz.className='dados-nativos';
    criar(raiz,'style',[
      '.dados-nativos{display:grid;grid-template-columns:minmax(255px,1fr) minmax(0,2fr);align-items:start;gap:18px}',
      '.dados-nativos article{min-width:0}',
      '.dados-nativos article:first-of-type{position:sticky;top:14px}',
      '.dados-nativos h2{font:25px Georgia,serif;margin:8px 0 15px;overflow-wrap:anywhere}',
      '.dados-nativos label{color:#d9e5d9;font-size:14px;margin:8px 0;min-width:0}',
      '.dados-nativos input:not([type=checkbox]),.dados-nativos select,.dados-nativos textarea{display:block;width:100%;margin-top:5px}',
      '.dados-nativos textarea{min-height:92px;resize:vertical}',
      '.dados-nativos legend{color:#efc886;overflow-wrap:anywhere}',
      '.dados-nativos fieldset{margin:12px 0;padding:14px}',
      '.dados-nativos fieldset fieldset{background:#0f2022}',
      '.dados-nativos button{margin:6px 0}',
      '.dados-nativos small{overflow-wrap:anywhere}',
      '.dados-nativos .numeros{display:grid;gap:0 16px;grid-template-columns:repeat(auto-fit,minmax(min(200px,100%),1fr))}',
      '@media(max-width:760px){.dados-nativos{grid-template-columns:1fr}.dados-nativos article:first-of-type{position:static}}'
    ].join(''));
    const filtro=criar(raiz,'article');
    criar(filtro,'small','DADOS DO JOGO');
    criar(filtro,'h2','Catálogos');
    el.replaceChildren(raiz);
    function escolha(pai,t,k,opcoes,v,fn) {
      const select=criar(criar(pai,'label',t),'select');
      select.dataset.dados=k;
      for (const [id,nome] of opcoes) criar(select,'option',nome).value=id;
      select.value=v;
      select.onchange=()=>fn(select.value);
      return select;
    }
    const categorias=Object.entries(campos).map(([g,[n]])=>[g,n+' · '+Object.keys(base[g]).length]);
    escolha(filtro,'Catálogo','grupo',categorias,grupo,g=>{
      grupo=g;
      busca.value='';
      id=Object.keys(base[g])[0];
      listar();
    });
    const busca=criar(criar(filtro,'label','Filtrar por nome ou código'),'input');
    busca.type='search';
    busca.dataset.dados='busca';
    busca.oninput=listar;
    const registros=escolha(filtro,'Registro','registro',[],id,k=>{id=k;desenhar();});
    const aviso=criar(filtro,'p','O losango indica registros alterados. Os códigos de referência permanecem fixos.');
    aviso.setAttribute('role','status');
    const painel=criar(raiz,'article');
    function titulo(g,k) {
      const registro={...base[g][k],...dados[g]?.[k]};
      return registro.name || registro.text?.slice(0,54) ||
        (g==='crops'?titulo('items',k):g==='fish'?titulo('items',registro.id):'');
    }
    function listar() {
      const filtrar=texto=>texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
      const q=filtrar(busca.value);
      registros.replaceChildren();
      for (const k of Object.keys(base[grupo])) {
        const nome=titulo(grupo,k);
        const rotulo=nome?nome+' · '+k:k;
        if (q && !filtrar(rotulo).includes(q)) continue;
        criar(registros,'option',(dados[grupo]?.[k]?'◆ ':'')+rotulo).value=k;
      }
      if (Array.from(registros.options).some(v=>v.value===id)) registros.value=id;
      id=registros.value;
      desenhar();
    }

    function receber(nova) {
      validar(nativa,nova);
      onChange(nova);
      dados=nova;
      base=comCopias(nativa,dados);
      aviso.textContent='Alterações aplicadas ao projeto.';
    }
    function publicar(k,v) {
      const nova=structuredClone(dados);
      const grupoAtual=nova[grupo]??={};
      const registro=grupoAtual[id]??={};
      if (k===null) delete grupoAtual[id];
      else {
        if (!registro.origem && JSON.stringify(v)===JSON.stringify(base[grupo][id][k])) delete registro[k];
        else registro[k]=v;
        if (!Object.keys(registro).length) delete grupoAtual[id];
      }
      if (!Object.keys(grupoAtual).length) delete nova[grupo];
      try {
        receber(nova);
        if (!tem(base[grupo],id)) {listar();return;}
        if (registros.selectedIndex>=0) {
          const nome=titulo(grupo,id);
          registros.selectedOptions[0].textContent=(dados[grupo]?.[id]?'◆ ':'')+(nome?nome+' · ':'')+id;
        }
      } catch (erro) {aviso.textContent=erro.message;}
      if (el.contains(raiz)) desenhar();
    }
    function referencias(t) {
      if (t==='prato'||t==='presente') return Object.values(base.festivals).map(r=>[r[t==='prato'?'dish':'gift'],r.name]);
      const destino=t.startsWith('@')?t.slice(1):'items';
      const opcoes=Object.keys(base[destino]).map(k=>{
        const t=titulo(destino,k);
        return [k,t?t+' · '+k:k];
      });
      if (t==='drop'||t==='essencia') opcoes.unshift([t==='drop'?'item_nothing':'','Nenhum']);
      return opcoes;
    }
    function campo(pai,k,t,v,fn,rotulo=rotulos[k]||k) {
      if (typeof t==='string' && (t.startsWith('@')||['drop','essencia','prato','presente'].includes(t)))
        return escolha(pai,rotulo,k,referencias(t),v,fn);
      const numero=typeof t==='object';
      const input=criar(criar(pai,'label',rotulo),t==='fala'?'textarea':'input');
      input.dataset.dados=k;
      if (numero) Object.assign(input,{type:'number',min:t.min,max:t.max,step:t.passo,required:true});
      if (t==='booleano') {
        input.type='checkbox';
        input.checked=v;
      } else {
        if (!numero) input.maxLength=t==='nome'?120:t==='combo'?3:1800;
        input.value=v;
      }
      input.onchange=()=>{
        if (input.reportValidity()) fn(numero?input.valueAsNumber:t==='booleano'?input.checked:input.value);
        else input.value=v;
      };
    }
    function colecao(k,t,v) {
      const bloco=criar(painel,'fieldset');
      criar(bloco,'legend',rotulos[k]);
      const editar=fn=>{
        const novo=structuredClone(v);
        fn(novo);
        publicar(k,novo);
      };
      if (t==='estacoes'||t==='pesca') {
        if(t==='pesca') criar(bloco,'p','Sem seleção permite pescar o ano inteiro.');
        ['Primavera','Verão','Outono','Inverno'].forEach((nome,i)=>{
          const valor=t==='pesca'?pescaveis[i]:i;
          campo(bloco,k,'booleano',v.includes(valor),ativo=>publicar(k,ativo?[...v,valor]:v.filter(e=>e!==valor)),nome);
        });
        return;
      }
      if (t==='estoque'||t==='itens') {
        const opcoes=referencias(item).filter(([id])=>!tem(v,id));
        if (opcoes.length) {
          let novo=opcoes[0][0];
          escolha(bloco,'Novo item',k,opcoes,novo,valor=>novo=valor);
          botao(bloco,'Adicionar item',()=>editar(l=>l[novo]=t==='itens'?1:[1,1,0,'']));
        }
        for (const [chave,q] of Object.entries(v)) {
          const linha=criar(bloco,'fieldset');
          criar(linha,'legend',titulo('items',chave));
          if (t==='itens') campo(linha,'qty',qtd,q,n=>editar(l=>l[chave]=n));
          else {
            campo(linha,'qty',inteiro(1,9999),q[0],n=>editar(l=>l[chave][0]=n));
            campo(linha,'finito','booleano',!!q[1],b=>editar(l=>l[chave][1]=Number(b)),'Estoque finito');
            campo(linha,'preco',n,q[2],n=>editar(l=>l[chave][2]=n),'Preço fixo · zero usa a tabela');
            if (q[3]) criar(linha,'small','Exigência preservada · '+q[3]);
          }
          if (Object.keys(v).length>1) botao(linha,'Remover item',()=>editar(l=>delete l[chave]));
        }
        return;
      }
      if (t==='escolhas') {
        const prefixo=id.split(':')[0]+':';
        const destinos=Object.keys(base.dialogues).filter(k=>k.startsWith(prefixo)).map(k=>[k.slice(prefixo.length),titulo('dialogues',k)]);
        destinos.unshift(['','Encerrar']);
        v.forEach(([texto,alvo],i)=>{
          campo(bloco,'resposta','fala',texto,n=>editar(l=>l[i][0]=n),'Resposta '+(i+1));
          const opcoes=destinos.some(([k])=>k===alvo)?destinos:[...destinos,[alvo,alvo]];
          escolha(bloco,'Destino','destino',opcoes,alvo,n=>editar(l=>l[i][1]=n));
        });
        return;
      }
      const ataques=t==='ataques';
      v.forEach((r,i)=>{
        const linha=criar(bloco,'fieldset');
        criar(linha,'legend',(ataques?'Ataque ':'Recompensa ')+(i+1));
        if (ataques) campo(linha,k,'@enemyActions',r,n=>editar(l=>l[i]=n),'Técnica');
        else for(const [campoId,tipo] of Object.entries(saque))
          campo(linha,campoId,tipo,r[campoId],n=>editar(l=>l[i][campoId]=n));
        if (v.length>1) botao(linha,'Remover',()=>editar(l=>l.splice(i,1)));
      });
      if (ataques) {
        const livre=Object.keys(base.enemyActions).find(id=>!v.includes(id));
        if (livre && v.length<16) botao(bloco,'Adicionar ataque',()=>editar(l=>l.push(livre)));
      } else if (v.length<64) botao(bloco,'Adicionar recompensa',()=>editar(l=>l.push({
        id:Object.keys(base.items)[0],min:1,max:1,weight:1,chance:1,rare:0
      })));
    }
    function desenhar() {
      painel.replaceChildren();
      if (!id) {criar(painel,'p','Nenhum registro encontrado.');return;}
      criar(painel,'small',id);
      criar(painel,'h2',titulo(grupo,id)||campos[grupo][0]);
      const copia=dados[grupo]?.[id]?.origem;
      if (dados[grupo]?.[id]) botao(painel,copia?'Excluir cópia':'Restaurar registro',()=>publicar(null));
      if (copia) criar(painel,'p','Modelo · '+copia);
      if (tem(prefixos,grupo) && !copia) {
        const detalhes=criar(painel,'details');
        criar(detalhes,'summary',grupo==='items'?'Duplicar como item comum':'Duplicar receita');
        criar(detalhes,'p','Código fixo com letras minúsculas, números e sublinhado. Use uma letra no início.');
        const codigo=criar(criar(detalhes,'label',prefixos[grupo]),'input');
        codigo.dataset.dados='codigo';
        codigo.placeholder=grupo==='items'?'cedro':'tabua_de_cedro';
        codigo.maxLength=30;
        botao(detalhes,'Criar cópia',()=>{
          const slug=codigo.value.trim();
          try {
            receber(duplicar(nativa,dados,grupo,id,slug));
            busca.value='';
            id=prefixos[grupo]+slug;
            listar();
          } catch (e) {aviso.textContent=e.message;}
        }).dataset.dados='duplicar';
      }
      const valores={...base[grupo][id],...dados[grupo]?.[id]};
      let grade;
      for (const [k,v] of Object.entries(valores)) {
        if (k==='origem') continue;
        const t=campos[grupo][1][k];
        if (typeof v==='number') {
          grade??=criar(painel,'div');
          grade.className='numeros';
          campo(grade,k,t,v,n=>publicar(k,n));
          continue;
        }
        grade=null;
        if (typeof v==='object') colecao(k,t,v);
        else campo(painel,k,t,v,n=>publicar(k,n));
      }
    }
    listar();
  }
  const api={catalogo,validar,aplicar,montar,nomeItem,saudacao,duplicar};
  if (typeof module!=='undefined') module.exports=api;
  else globalThis.DadosNativos=api;
})();
