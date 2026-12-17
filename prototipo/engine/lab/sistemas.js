(() => {
  'use strict';
  // Rótulo, valor inicial e mínimo. O editor e a importação usam os mesmos limites.
  const campos = {
    vida: ['Vida máxima', 20, 1],
    mana: ['Mana máxima', 8, 1],
    ouro: ['Ouro inicial', 6, 0],
    sementes: ['Sementes iniciais', 1, 0],
    precoSemente: ['Compra de semente', 3, 1],
    precoFruta: ['Venda de fruta', 2, 1],
    precoOvo: ['Venda automática do ovo', 4, 1],
    diasCultivo: ['Dias de rega', 1, 1],
    rendimento: ['Frutas por colheita', 2, 1],
    custoForja: ['Minério por espada', 1, 1],
    bonusEspada: ['Bônus da espada', 4, 1],
    ataque: ['Ataque básico', 4, 1],
    custoMagia: ['Mana por magia', 4, 1],
    danoMagia: ['Dano mágico', 9, 1],
    vidaInimigo: ['Vida do inimigo', 16, 1],
    danoInimigo: ['Ataque do inimigo', 3, 1],
    premio: ['Ouro por vitória', 5, 0]
  };
  const chaves = Object.keys(campos);
  const maximo = 999;

  function padrao() {
    return Object.fromEntries(chaves.map(k => [k, campos[k][1]]));
  }

  function validar(c) {
    if (!c || typeof c !== 'object' || Array.isArray(c) ||
        Object.keys(c).some(k => !Object.hasOwn(campos, k)))
      throw Error('Configuração de sistemas inválida.');
    for (const k of chaves) {
      const [nome, , min] = campos[k];
      if (!Object.hasOwn(c, k) || !Number.isInteger(c[k]) || c[k] < min || c[k] > maximo)
        throw Error(`${nome} exige um inteiro entre ${min} e ${maximo}.`);
    }
    if (c.custoMagia > c.mana) throw Error('A magia custa mais que a mana máxima.');
    return {...c};
  }

  function iniciar(c = padrao()) {
    const {vida, mana, ouro, sementes} = validar(c);
    return {
      dia: 1, clima: 'Sol', vida, mana, ouro, sementes, frutas: 0, minerio: 0,
      espada: false, equipado: false, plantado: false, regado: false, pronto: false,
      crescimento: 0, colheitas: 0, alimentado: false, ovos: 0, vitorias: 0,
      combate: false, vidaInimigo: 0, intencao: '', turno: 0
    };
  }

  function amanhecer(s, c) {
    if (s.plantado && s.regado && !s.pronto)
      s.pronto = ++s.crescimento >= c.diasCultivo;
    s.dia++;
    s.clima = s.dia % 3 === 0 ? 'Chuva' : 'Sol';
    s.regado = s.plantado && !s.pronto && s.clima === 'Chuva';
    s.vida = c.vida;
    s.mana = c.mana;
    let aviso = `Dia ${s.dia} · ${s.clima}. Vida e mana restauradas.`;
    if (s.alimentado) {
      s.alimentado = false;
      s.ovos++;
      s.ouro += c.precoOvo;
      aviso += ` Ovo vendido por ${c.precoOvo} de ouro.`;
    }
    return aviso;
  }

  function encerrar(s) {
    s.combate = false;
    s.vidaInimigo = 0;
    s.intencao = '';
    s.turno = 0;
  }

  function lutar(s, tipo, c) {
    if (tipo === 'fugir') {
      encerrar(s);
      return 'Você escapou.';
    }
    if (tipo !== 'atacar' && tipo !== 'magia') return 'Ataque, use magia ou fuja.';
    const magia = tipo === 'magia';
    if (magia && s.mana < c.custoMagia) return 'Mana insuficiente. Ataque ou fuja.';
    if (magia) s.mana -= c.custoMagia;
    const dano = magia ? c.danoMagia : c.ataque + (s.equipado ? c.bonusEspada : 0);
    s.vidaInimigo -= dano;
    if (s.vidaInimigo <= 0) {
      encerrar(s);
      s.vitorias++;
      s.ouro += c.premio;
      return `Vitória! +${c.premio} de ouro.`;
    }
    const recebido = c.danoInimigo * (s.intencao === 'Golpe duplo' ? 2 : 1);
    s.vida = Math.max(0, s.vida - recebido);
    if (!s.vida) {
      encerrar(s);
      return 'Derrota. Durma para recuperar a vida e a mana.';
    }
    // Ferido, o adversário antecipa o próximo golpe forte. Nunca o repete em sequência.
    s.turno++;
    const forte = s.intencao !== 'Golpe duplo' &&
      (s.vidaInimigo <= c.vidaInimigo / 2 || s.turno % 3 === 2);
    s.intencao = forte ? 'Golpe duplo' : 'Ataque';
    return `Você causou ${dano} de dano e recebeu ${recebido}.`;
  }

  function acao(s, tipo, c = padrao()) {
    if (s.combate) return lutar(s, tipo, c);
    if (tipo === 'dormir') return amanhecer(s, c);
    if (s.vida <= 0) return 'Durma para se recuperar.';
    switch (tipo) {
      case 'fruta':
        s.frutas++;
        return '+1 fruta.';
      case 'minerio':
        s.minerio++;
        return '+1 minério.';
      case 'comprar':
        if (s.ouro < c.precoSemente) return `Precisa de ${c.precoSemente} de ouro.`;
        s.ouro -= c.precoSemente;
        s.sementes++;
        return `Semente comprada por ${c.precoSemente} de ouro.`;
      case 'vender':
        if (!s.frutas) return 'Faltam frutas para vender.';
        s.frutas--;
        s.ouro += c.precoFruta;
        return `Fruta vendida por ${c.precoFruta} de ouro.`;
      case 'forjar':
        if (s.espada) return 'Você já tem uma espada.';
        if (s.minerio < c.custoForja) return `Precisa de ${c.custoForja} de minério.`;
        s.minerio -= c.custoForja;
        s.espada = true;
        return 'Espada forjada. Equipe para aumentar o ataque.';
      case 'equipar':
        if (!s.espada) return 'Forje uma espada primeiro.';
        s.equipado = true;
        return `Espada equipada. +${c.bonusEspada} de ataque.`;
      case 'plantar':
        if (s.plantado) return 'O canteiro está ocupado.';
        if (!s.sementes) return 'Compre uma semente.';
        s.sementes--;
        s.plantado = true;
        s.regado = s.clima === 'Chuva';
        return s.regado ? 'A chuva regou a muda.' : 'Muda plantada. Regue antes de dormir.';
      case 'regar':
        if (!s.plantado || s.pronto) return 'Nenhuma muda precisa de água.';
        if (s.regado) return 'Já está regado.';
        s.regado = true;
        return 'Muda regada. Ela crescerá durante a noite.';
      case 'colher':
        if (!s.pronto) return 'Sem frutas maduras.';
        s.plantado = s.regado = s.pronto = false;
        s.crescimento = 0;
        s.colheitas++;
        s.frutas += c.rendimento;
        return `Colheita de ${c.rendimento} fruta(s).`;
      case 'alimentar':
        if (s.alimentado) return 'A galinha já comeu hoje.';
        if (!s.frutas) return 'A galinha precisa de uma fruta.';
        s.frutas--;
        s.alimentado = true;
        return 'A galinha comeu. O ovo será vendido amanhã.';
      case 'encontrar':
        s.combate = true;
        s.vidaInimigo = c.vidaInimigo;
        s.intencao = 'Ataque';
        return 'Inimigo à vista! Ataque, use magia ou fuja.';
      default:
        return 'Ação indisponível.';
    }
  }

  function resumo(s) {
    const cultivo = s.pronto ? 'Colheita pronta' : !s.plantado ? 'Canteiro livre' :
      `Muda ${s.regado ? 'regada' : 'seca'} · ${s.crescimento} dia(s) de crescimento`;
    const itens = [
      `Dia ${s.dia} · ${s.clima}`, `Vida ${s.vida}`, `Mana ${s.mana}`, `Ouro ${s.ouro}`,
      `Frutas ${s.frutas}`, `Minério ${s.minerio}`, `Sementes ${s.sementes}`,
      cultivo, s.alimentado ? 'Galinha alimentada' : 'Galinha com fome'
    ];
    if (s.espada) itens.push(s.equipado ? 'Espada equipada' : 'Espada na mochila');
    if (s.combate) itens.push(`Inimigo · Vida ${s.vidaInimigo} · Próximo golpe: ${s.intencao}`);
    if (!s.vida) itens.push('Durma para recuperar a vida');
    return itens.join(' · ');
  }

  function montar(elemento, config, onChange) {
    let atual = validar(config);
    elemento.replaceChildren();
    for (const k of chaves) {
      const [nome, , min] = campos[k];
      const label = document.createElement('label');
      const input = document.createElement('input');
      label.textContent = nome;
      Object.assign(input, {type: 'number', name: k, min, max: maximo, step: 1, required: true, value: atual[k]});
      input.addEventListener('input', () => input.setCustomValidity(''));
      input.addEventListener('change', () => {
        try {
          const nova = validar({...atual, [k]: input.valueAsNumber});
          onChange(nova);
          atual = nova;
        } catch (erro) {
          input.value = atual[k];
          input.setCustomValidity(erro.message);
          input.reportValidity();
          input.setCustomValidity('');
        }
      });
      label.append(input);
      elemento.append(label);
    }
  }

  const api = {padrao, validar, iniciar, acao, resumo, montar};
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.Sistemas = api;
})();
