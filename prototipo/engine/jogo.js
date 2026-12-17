(() => {
  'use strict';
  const grade = globalThis.VaalaraGrade || require('./grade.js');
  const direcoes = [[1,0],[-1,0],[0,1],[0,-1]];
  const tamanho = 9;
  function validar(p) {
    if (p?.versao !== 1 || !['bosque','areia'].includes(p.tema))
      throw Error('Versão ou ambiente desconhecido.');
    if (typeof p.nome !== 'string' || !p.nome.trim() || p.nome.length > 48)
      throw Error('Use um nome de até 48 caracteres.');
    if (!Array.isArray(p.mapa) || p.mapa.length !== tamanho ||
        !p.mapa.every(l => typeof l === 'string' && l.length === tamanho && /^[.@*T~]+$/.test(l)))
      throw Error('Confira as dimensões e os símbolos do mapa.');
    const texto = p.mapa.join('');
    if (texto.split('@').length !== 2) throw Error('Defina um único início.');
    if (!Number.isInteger(p.meta) || p.meta < 1 || p.meta >= tamanho ** 2)
      throw Error('A meta deve ser um inteiro de 1 a 80.');
    const {nome, tema, meta, mapa} = p;
    return {versao:1, nome:nome.trim(), tema, meta, mapa:mapa.slice()};
  }

  function criar(projeto) {
    const {mapa, meta} = validar(projeto);
    const terreno = [...mapa.join('')];
    const livres = terreno.map(t => t !== 'T' && t !== '~');
    let pos = terreno.indexOf('@'), pontos = 0;
    terreno[pos] = '.';
    const busca = destino => grade.buscar(tamanho, tamanho, livres, pos, destino, direcoes);
    // Para validar, percorre a componente inteira, inclusive além do primeiro item.
    const alcance = busca(null);
    if (alcance.list.filter(i => terreno[i] === '*').length < meta)
      throw Error('Coloque mais recursos acessíveis ou reduza a meta.');

    function rota(destino) {
      if (pontos === meta || !Number.isInteger(destino) || !livres[destino]) return [];
      const {prev} = busca(destino);
      if (prev[destino] < 0) return [];
      const passos = [];
      for (let i = destino; i !== pos; i = prev[i]) passos.push(i);
      return passos.reverse();
    }
    function passo(i) {
      if (!Number.isInteger(i) || !livres[i] || pontos === meta) return false;
      const dx = Math.abs(i % tamanho - pos % tamanho);
      const dy = Math.abs(Math.floor(i / tamanho) - Math.floor(pos / tamanho));
      if (dx + dy !== 1) return false;
      pos = i;
      if (terreno[i] === '*') {
        pontos++;
        terreno[i] = '.';
      }
      return true;
    }
    return {rota, passo, tile:i => terreno[i], get pos(){return pos},
      get pontos(){return pontos}, get venceu(){return pontos === meta}};
  }
  const api = {criar, validar, tamanho};
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.Vaalara = api;
})();
