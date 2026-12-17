(() => {
  'use strict';
  // Os índices das direções pertencem ao chamador (cache de arestas do mundo).
  function buscar(largura, altura, cells, a, b, direcoes, diagonalLivre, aceita) {
    const prev = new Int32Array(cells.length).fill(-1);
    const list = [a];
    prev[a] = a;
    for (let i = 0; i < list.length && (b === null || prev[b] < 0); i++) {
      const u = list[i], x = u % largura, y = Math.floor(u / largura);
      for (const [dir, [dx, dy]] of direcoes.entries()) {
        const v = u + dx + dy * largura;
        if (x + dx < 0 || x + dx >= largura || y + dy < 0 || y + dy >= altura ||
            !cells[v] || prev[v] >= 0) continue;
        if (!diagonalLivre && dx && dy && (!cells[u + dx] || !cells[u + dy * largura])) continue;
        if (aceita && !aceita(u, v, dir)) continue;
        prev[v] = u;
        list.push(v);
      }
    }
    return {prev, list};
  }
  const api = {buscar};
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.VaalaraGrade = api;
})();

