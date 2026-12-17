(() => {
  'use strict';

  const tipos = {material:'Material', arma:'Arma', armadura:'Armadura', cura:'Alimento ou poção de vida', mana:'Poção de mana'};
  const efeitos = {dano:'Dano', cura:'Cura'};
  const taticas = {furia:'Fúria ao perder metade da vida', investida:'Preparar e investir', cautela:'Defender a cada três turnos'};
  const obrigatorios = ['fruta','minerio','semente','ovo','leite','trigo','madeira','peixe','espada'];
  const grupos = {itens:'Itens e loja', receitas:'Oficina', magias:'Magias', inimigos:'Inimigos'};
  const captar = (lista,id) => lista.find(v => v.id === id);
  const item = (id,nome,compra,venda,inicial=0,tipo='material',poder=0) =>
    ({id,nome,compra,venda,inicial,tipo,poder});

  function padrao() {
    return {
      heroi:{vida:24,mana:12,ataque:4,ouro:15,xpPorNivel:10},
      itens:[
        item('fruta','Fruta',4,2,0,'cura',3), item('minerio','Minério',8,3),
        item('semente','Semente',3,1,3), item('ovo','Ovo',0,4),
        item('leite','Leite',0,5,0,'mana',4), item('trigo','Trigo',3,2),
        item('madeira','Madeira',5,2,1), item('peixe','Peixe',0,5,0,'cura',6),
        item('espada','Espada',0,8,0,'arma',4), item('colete','Colete',0,7,0,'armadura',2),
        item('pocao','Poção',7,3,0,'cura',12), item('elixir','Elixir',8,3,0,'mana',8)
      ],
      receitas:[
        {id:'espada',nome:'Espada',ingredientes:[{item:'minerio',qtd:1},{item:'madeira',qtd:1}],produto:'espada',qtd:1},
        {id:'colete',nome:'Colete',ingredientes:[{item:'madeira',qtd:2},{item:'minerio',qtd:1}],produto:'colete',qtd:1},
        {id:'pocao',nome:'Poção',ingredientes:[{item:'fruta',qtd:2}],produto:'pocao',qtd:1}
      ],
      magias:[
        {id:'faisca',nome:'Faísca',efeito:'dano',custo:4,poder:9},
        {id:'cura',nome:'Cura',efeito:'cura',custo:3,poder:10}
      ],
      inimigos:[
        {id:'limo',nome:'Limo',vida:16,ataque:3,ia:'furia',ouro:4,xp:10,loot:[{item:'fruta',qtd:1}]},
        {id:'lobo',nome:'Lobo',vida:26,ataque:5,ia:'investida',ouro:8,xp:14,loot:[{item:'madeira',qtd:2}]},
        {id:'sentinela',nome:'Sentinela',vida:42,ataque:7,ia:'cautela',ouro:15,xp:25,loot:[{item:'minerio',qtd:2},{item:'elixir',qtd:1}]}
      ]
    };
  }

  function registro(obj,chaves) {
    if (!obj || typeof obj !== 'object' || Array.isArray(obj) ||
        Object.keys(obj).length !== chaves.length || !chaves.every(k => Object.hasOwn(obj,k)))
      throw Error('Campos ausentes ou desconhecidos na aventura.');
  }
  function inteiro(valor,min=0) {
    if (!Number.isInteger(valor) || valor < min || valor > 9999)
      throw Error('Use um número inteiro de ' + min + ' a 9999.');
  }
  function validar(c) {
    registro(c,['heroi',...Object.keys(grupos)]);
    registro(c.heroi,['vida','mana','ataque','ouro','xpPorNivel']);
    for (const [k,v] of Object.entries(c.heroi)) inteiro(v,k === 'ouro' ? 0 : 1);
    const formatos = {
      itens:['tipo','compra','venda','inicial','poder'],
      receitas:['ingredientes','produto','qtd'],
      magias:['efeito','custo','poder'],
      inimigos:['vida','ataque','ia','ouro','xp','loot']
    };
    for (const [grupo,campos] of Object.entries(formatos)) {
      const lista = c[grupo];
      if (!Array.isArray(lista) || lista.length > 512)
        throw Error(grupos[grupo] + ' aceita uma lista de até 512 registros.');
      const ids = new Set();
      for (const v of lista) {
        registro(v,['id','nome',...campos]);
        if (typeof v.id !== 'string' || !/^[a-z][a-z0-9_]{0,95}$/.test(v.id) ||
            Object.hasOwn(Object.prototype,v.id) || ids.has(v.id))
          throw Error('Identificador inválido ou repetido em ' + grupos[grupo] + '.');
        ids.add(v.id);
        if (typeof v.nome !== 'string' || !v.nome.trim() || v.nome.length > 48 || /[<>]/.test(v.nome))
          throw Error('Use um nome de até 48 caracteres sem marcação HTML.');
      }
    }
    const existe = id => !!captar(c.itens,id);
    if (!obrigatorios.every(existe) || captar(c.itens,'espada').tipo !== 'arma')
      throw Error('Mantenha os itens básicos e a espada como arma.');
    function validarLote(lista,min) {
      if (!Array.isArray(lista) || lista.length < min || lista.length > c.itens.length)
        throw Error('Confira a quantidade de itens na lista.');
      const usados = new Set();
      for (const v of lista) {
        registro(v,['item','qtd']);
        if (!existe(v.item) || usados.has(v.item)) throw Error('Item ausente ou duplicado na lista.');
        inteiro(v.qtd,1);
        usados.add(v.item);
      }
    }
    for (const v of c.itens) {
      if (typeof v.tipo !== 'string' || !Object.hasOwn(tipos,v.tipo)) throw Error('Tipo de item desconhecido.');
      inteiro(v.inicial);
      inteiro(v.compra);
      inteiro(v.venda);
      inteiro(v.poder,v.tipo === 'material' ? 0 : 1);
    }
    for (const v of c.receitas) {
      validarLote(v.ingredientes,1);
      if (!existe(v.produto)) throw Error('Produto da receita ausente.');
      inteiro(v.qtd,1);
    }
    for (const v of c.magias) {
      if (typeof v.efeito !== 'string' || !Object.hasOwn(efeitos,v.efeito)) throw Error('Efeito de magia desconhecido.');
      inteiro(v.custo,1);
      inteiro(v.poder,1);
      if (v.custo > c.heroi.mana) throw Error('A magia custa mais que a mana inicial.');
    }
    for (const v of c.inimigos) {
      if (typeof v.ia !== 'string' || !Object.hasOwn(taticas,v.ia)) throw Error('Tática desconhecida.');
      inteiro(v.vida,1);
      inteiro(v.ataque,1);
      inteiro(v.xp);
      inteiro(v.ouro);
      validarLote(v.loot,0);
    }
    return structuredClone(c);
  }

  function iniciar(c) {
    validar(c);
    const {vida,mana,ouro} = c.heroi;
    return {
      ouro, vida, mana, vidaMax:vida, manaMax:mana, nivel:1, xp:0, vitorias:0,
      itens:Object.fromEntries(c.itens.map(v => [v.id,v.inicial])),
      arma:'', armadura:'', equipado:false, combate:false,
      inimigo:'', vidaInimigo:0, intencao:'', turno:0
    };
  }

  // Reserva uma unidade por peça em uso. Nenhum saldo muda antes da validação do lote.
  function disponivel(s,id) {
    return s.itens[id] - Number(id === s.arma || id === s.armadura);
  }
  function transacao(s,retirar,entregar,ouro) {
    if (s.ouro + ouro < 0 || retirar.some(v => disponivel(s,v.item) < v.qtd)) return false;
    for (const v of retirar) s.itens[v.item] -= v.qtd;
    for (const v of entregar) s.itens[v.item] += v.qtd;
    s.ouro += ouro;
    return true;
  }
  const lote = (c,lista) => lista.map(v => v.qtd + ' × ' + captar(c.itens,v.item).nome).join(', ');
  const poder = (c,id) => captar(c.itens,id)?.poder || 0;

  function intencao(s,v) {
    if (v.ia === 'furia' && s.vidaInimigo * 2 <= v.vida) return 'Fúria';
    if (v.ia === 'investida') return ['Preparar','Investir','Atacar'][s.turno % 3];
    if (v.ia === 'cautela' && s.turno % 3 === 1) return 'Defender';
    return 'Atacar';
  }
  function encontrar(s,c,id) {
    if (s.combate) return 'Termine a luta atual.';
    if (s.vida <= 0) return 'Durma para recuperar a vida.';
    const v = captar(c.inimigos,id);
    if (!v) return 'Inimigo desconhecido.';
    s.combate = true;
    s.inimigo = id;
    s.vidaInimigo = v.vida;
    s.turno = 0;
    s.intencao = intencao(s,v);
    return v.nome + ' apareceu!';
  }
  function encerrar(s) {
    s.combate = false;
    s.inimigo = '';
    s.vidaInimigo = 0;
    s.turno = 0;
    s.intencao = '';
  }
  function vencer(s,c,v) {
    encerrar(s);
    s.vitorias++;
    transacao(s,[],v.loot,v.ouro);
    s.xp += v.xp;
    const niveis = Math.floor(s.xp / c.heroi.xpPorNivel);
    s.xp %= c.heroi.xpPorNivel;
    s.nivel += niveis;
    s.vidaMax += 3 * niveis;
    s.vida += 3 * niveis;
    s.manaMax += niveis;
    s.mana += niveis;
    return 'Vitória! ' + v.xp + ' XP, ' + v.ouro + ' de ouro' +
      (v.loot.length ? ', ' + lote(c,v.loot) : '') + (niveis ? '. Nível ' + s.nivel + '!' : '.');
  }
  function turno(s,c,dano,mensagem) {
    const v = captar(c.inimigos,s.inimigo);
    const defesa = s.intencao === 'Defender';
    const causado = defesa ? Math.ceil(dano / 2) : dano;
    s.vidaInimigo -= causado;
    if (s.vidaInimigo <= 0) return vencer(s,c,v);
    const multiplicador = {Atacar:1,Preparar:0,Investir:2,Defender:0,Fúria:1.5}[s.intencao];
    const recebido = multiplicador ? Math.max(1,Math.ceil(v.ataque * multiplicador) - poder(c,s.armadura)) : 0;
    s.vida = Math.max(0,s.vida - recebido);
    if (!s.vida) {
      encerrar(s);
      return 'Derrota. Durma para recuperar a vida e a mana.';
    }
    const resposta = recebido ? v.nome + ' causou ' + recebido + ' de dano.' :
      v.nome + (defesa ? ' se defendeu.' : ' preparou a investida.');
    s.turno++;
    s.intencao = intencao(s,v);
    return (causado ? 'Você causou ' + causado + ' de dano.' : mensagem) + ' ' + resposta;
  }

  function acao(s,c,id) {
    if (id === 'recuperar' && !s.combate) {
      s.vida = s.vidaMax;
      s.mana = s.manaMax;
      return 'Vida e mana restauradas.';
    }
    if (s.vida <= 0) return 'Durma para recuperar a vida.';
    if (id === 'fugir' && s.combate) {
      encerrar(s);
      return 'Você escapou.';
    }
    if (id === 'atacar' && s.combate)
      return turno(s,c,c.heroi.ataque + s.nivel - 1 + poder(c,s.arma));
    const invalido = 'Ação indisponível.';
    if (typeof id !== 'string') return invalido;
    const partes = id.split(':');
    if (partes.length !== 2) return invalido;
    const [tipo,chave] = partes;
    if (tipo === 'magia' && s.combate) {
      const magia = captar(c.magias,chave);
      if (!magia) return invalido;
      if (s.mana < magia.custo) return 'Mana insuficiente.';
      if (magia.efeito === 'cura' && s.vida >= s.vidaMax) return 'Vida cheia.';
      s.mana -= magia.custo;
      if (magia.efeito === 'dano') return turno(s,c,magia.poder + s.nivel - 1);
      s.vida = Math.min(s.vidaMax,s.vida + magia.poder);
      return turno(s,c,0,'Você se curou.');
    }
    const v = captar(c.itens,chave);
    if (tipo === 'usar' && v && ['cura','mana'].includes(v.tipo)) {
      const barra = v.tipo === 'cura' ? 'vida' : 'mana';
      if (!s.itens[chave]) return 'Item ausente.';
      if (s[barra] >= s[barra+'Max']) return 'Já está no máximo.';
      s.itens[chave]--;
      s[barra] = Math.min(s[barra+'Max'],s[barra] + v.poder);
      const msg = 'Usou ' + v.nome + '.';
      return s.combate ? turno(s,c,0,msg) : msg;
    }
    if (s.combate) return 'Termine a luta atual.';
    if (tipo === 'forjar') {
      const r = captar(c.receitas,chave);
      if (!r) return invalido;
      if (!transacao(s,r.ingredientes,[{item:r.produto,qtd:r.qtd}],0))
        return 'Separe na mochila ' + lote(c,r.ingredientes) + '.';
      return 'Produziu ' + r.qtd + ' × ' + captar(c.itens,r.produto).nome + '.';
    }
    if (!v) return invalido;
    const unidade = [{item:chave,qtd:1}];
    if (tipo === 'comprar' && v.compra)
      return transacao(s,[],unidade,-v.compra) ? 'Comprou ' + v.nome + '.' : 'Ouro insuficiente.';
    if (tipo === 'vender' && v.venda)
      return transacao(s,unidade,[],v.venda) ? 'Vendeu ' + v.nome + '.' : 'Item ausente ou equipado.';
    if (['arma','armadura'].includes(v.tipo) && s.itens[chave] > 0) {
      if (tipo === 'equipar') s[v.tipo] = chave;
      else if (tipo === 'guardar' && s[v.tipo] === chave) s[v.tipo] = '';
      else return invalido;
      s.equipado = !!s.arma;
      return (tipo === 'equipar' ? 'Equipou ' : 'Guardou ') + v.nome + '.';
    }
    return invalido;
  }

  function opcoes(s,c) {
    const lista = [];
    const incluir = (grupo,id,nome) => lista.push({grupo,id,nome});
    if (s.vida <= 0) return lista;
    if (s.combate) {
      incluir('Combate','atacar','Atacar');
      for (const m of c.magias) incluir('Combate','magia:'+m.id,m.nome+' · '+m.custo+' mana');
      incluir('Combate','fugir','Fugir');
    }
    for (const v of c.itens) {
      const qtd = s.itens[v.id];
      if (qtd && ['cura','mana'].includes(v.tipo))
        incluir(s.combate ? 'Combate' : 'Mochila','usar:'+v.id,'Usar '+v.nome+' × '+qtd);
      if (s.combate) continue;
      if (qtd && ['arma','armadura'].includes(v.tipo)) {
        const equipado = s[v.tipo] === v.id;
        incluir('Mochila',(equipado?'guardar:':'equipar:')+v.id,(equipado?'Guardar ':'Equipar ')+v.nome+' +'+v.poder);
      }
      if (v.compra) incluir('Loja','comprar:'+v.id,'Comprar '+v.nome+' · '+v.compra+' ouro');
      if (v.venda && disponivel(s,v.id)>0) incluir('Loja','vender:'+v.id,'Vender '+v.nome+' · '+v.venda+' ouro');
    }
    if (!s.combate) for (const r of c.receitas)
      incluir('Oficina','forjar:'+r.id,r.nome+' · '+lote(c,r.ingredientes));
    return lista;
  }

  function resumo(s,c) {
    const heroi = 'Nv. '+s.nivel+' · XP '+s.xp+'/'+c.heroi.xpPorNivel+' · Vida '+s.vida+'/'+s.vidaMax+
      ' · Mana '+s.mana+'/'+s.manaMax+' · Ouro '+s.ouro;
    if (s.combate) return heroi+' · '+captar(c.inimigos,s.inimigo).nome+' '+s.vidaInimigo+' · '+s.intencao;
    if (!s.vida) return heroi+' · Durma para se recuperar';
    return [heroi,...c.itens.filter(v=>s.itens[v.id]).map(v=>v.nome+' × '+s.itens[v.id]+
      (s[v.tipo] === v.id ? ' em uso' : ''))].join(' · ');
  }

  // Apenas esta função depende de DOM. O editor publica snapshots validados.
  function montar(el,config,onChange) {
    let c = validar(config);
    const selecao = {};
    el.replaceChildren();
    function criar(pai,tag,texto='') {
      const filho = document.createElement(tag);
      filho.textContent = texto;
      pai.append(filho);
      return filho;
    }
    const aviso = criar(el,'p');
    aviso.setAttribute('role','alert');
    const corpo = criar(el,'div');
    function alterar(aplicar) {
      const nova = structuredClone(c);
      try {
        aplicar(nova);
        validar(nova);
        onChange(nova);
        c = nova;
        aviso.textContent = '';
      } catch (erro) {
        aviso.textContent = erro.message;
      }
      if (el.contains(corpo)) desenhar();
    }
    function botao(pai,texto,acao) {
      const b = criar(pai,'button',texto);
      b.type = 'button';
      b.onclick = acao;
    }
    function campo(pai,nome,valor,editar,opcoes,min=0) {
      const label = criar(pai,'label',nome);
      const input = criar(label,opcoes ? 'select':'input');
      if (opcoes) {
        for (const [id,titulo] of Object.entries(opcoes)) criar(input,'option',titulo).value = id;
      } else if (typeof valor === 'number') {
        Object.assign(input,{type:'number',min,max:9999,required:true});
      } else Object.assign(input,{type:'text',maxLength:48,required:true});
      input.value = valor;
      input.onchange = () => {
        if (input.reportValidity()) editar(input.type === 'number' ? input.valueAsNumber : input.value);
      };
    }
    function desenhar() {
      corpo.replaceChildren();
      const heroi = criar(corpo,'fieldset');
      criar(heroi,'legend','Herói');
      const rotulos = {vida:'Vida',mana:'Mana',ataque:'Ataque',ouro:'Ouro inicial',xpPorNivel:'XP por nível'};
      for (const [k,nome] of Object.entries(rotulos))
        campo(heroi,nome,c.heroi[k],valor => alterar(n => n.heroi[k] = valor),null,k==='ouro'?0:1);
      const itens = Object.fromEntries(c.itens.map(v => [v.id,v.nome]));
      for (const [grupo,titulo] of Object.entries(grupos)) {
        const lista = c[grupo];
        const bloco = criar(corpo,'fieldset');
        criar(bloco,'legend',titulo+' ('+lista.length+')');
        const v = captar(lista,selecao[grupo]) || lista[0];
        if (v) {
          selecao[grupo] = v.id;
          campo(bloco,'Editar',v.id,id => {
            selecao[grupo] = id;
            desenhar();
          },Object.fromEntries(lista.map(w => [w.id,w.nome+' · '+w.id])));
        }
        const singular = {itens:'item',receitas:'receita',magias:'magia',inimigos:'inimigo'}[grupo];
        botao(bloco,'Adicionar '+singular,() => alterar(n => {
          let i = 1;
          while (captar(lista,singular+i)) i++;
          const id = singular+i;
          const novo = {
            itens:item(id,'Item '+i,0,0),
            receitas:{id,nome:'Receita '+i,produto:'semente',qtd:1,ingredientes:[{item:'fruta',qtd:1}]},
            magias:{id,nome:'Magia '+i,efeito:'dano',custo:1,poder:4},
            inimigos:{id,nome:'Inimigo '+i,vida:10,ataque:2,ia:'furia',xp:5,ouro:1,loot:[]}
          };
          n[grupo].push(novo[grupo]);
          selecao[grupo] = id;
        }));
        if (!v) continue;
        const editar = fn => alterar(n => fn(captar(n[grupo],v.id)));
        function atributo(k,nome,opcoes,min=0) {
          campo(bloco,nome,v[k],valor => editar(w => {
            w[k] = valor;
            if (k === 'tipo' && valor !== 'material' && !w.poder) w.poder = 1;
          }),opcoes,min);
        }
        atributo('nome','Nome');
        function quantidades(k,titulo,min) {
          criar(bloco,'strong',titulo);
          v[k].forEach((linha,i) => {
            const div = criar(bloco,'div');
            campo(div,'Item',linha.item,id => editar(w => w[k][i].item = id),itens);
            campo(div,'Quantidade',linha.qtd,qtd => editar(w => w[k][i].qtd = qtd),null,1);
            if (v[k].length > min) botao(div,'Retirar item',() => editar(w => w[k].splice(i,1)));
          });
          const livre = c.itens.find(o => !v[k].some(r => r.item === o.id));
          if (livre) botao(bloco,k === 'loot' ? 'Adicionar recompensa' : 'Adicionar ingrediente',
            () => editar(w => w[k].push({item:livre.id,qtd:1})));
        }
        if (grupo === 'itens') {
          if (v.id !== 'espada') atributo('tipo','Tipo',tipos);
          if (v.tipo !== 'material') atributo('poder',v.tipo === 'armadura' ? 'Defesa' : 'Poder',null,1);
          atributo('inicial','Na mochila ao começar');
          atributo('compra','Preço de compra');
          atributo('venda','Preço de venda');
          criar(bloco,'small','Preço zero desativa a operação na loja.');
        } else if (grupo === 'receitas') {
          atributo('produto','Produto',itens);
          atributo('qtd','Quantidade produzida',null,1);
          quantidades('ingredientes','Ingredientes',1);
        } else if (grupo === 'magias') {
          atributo('efeito','Efeito',efeitos);
          atributo('custo','Custo de mana',null,1);
          atributo('poder','Poder',null,1);
        } else {
          atributo('ia','Tática',taticas);
          atributo('vida','Vida',null,1);
          atributo('ataque','Ataque',null,1);
          atributo('xp','XP ao vencer');
          atributo('ouro','Ouro ao vencer');
          quantidades('loot','Itens ao vencer',0);
        }
        if (grupo !== 'itens' || !obrigatorios.includes(v.id))
          botao(bloco,'Excluir '+singular,() => alterar(n => n[grupo] = n[grupo].filter(o => o.id !== v.id)));
      }
    }
    desenhar();
  }

  const api = {vencer, encerrar, padrao, validar, iniciar, montar, acao, encontrar, opcoes, resumo};
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.Aventura = api;
})();
