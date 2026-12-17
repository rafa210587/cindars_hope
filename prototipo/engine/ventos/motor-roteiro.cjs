'use strict';
// Produz comandos de interação para o navegador e percorre cada caminho real antes de sugerir o próximo.
const M=require('./motor');
function roteiro(p,final='rede',escolha=final==='casa'?1:0) {
  const s=M.iniciar(p),lista=[];
  while (!s.final) {
    if (lista.length>5000) throw Error('O roteiro não conseguiu avançar em '+s.mapa);
    const objeto=M.alvo(p,s),m=p.mapas.find(m=>m.id===s.mapa),o=m.objetos.find(o=>o.id===objeto);
    for (const i of M.caminho(p,s,o.i)) M.agir(p,s,{tipo:'passo',i});
    const op=M.opcoes(p,s,objeto).filter(a=>!a.bloqueio);
    let id=op[0]?.id;
    if (o.tipo==='pessoa') id=o.respostas[escolha]?.id || id;
    if (o.tipo==='farol') id=final;
    if (o.tipo==='moinho') id=(s.ventos[o.id]+3)%4===o.meta?'anti':'horario';
    if (o.tipo==='mercado') {
      const material=['fibra','cristal'].find(k=>s[k]<m.custo[k]);
      const sobra=['fibra','cristal'].find(k=>s[k]>m.custo[k]);
      if (material) id=s.moedas>=m.custo.moedas+p.precos.compra[material]?'comprar_'+material:'dormir';
      else id=sobra?'vender_'+sobra:'dormir';
    }
    M.agir(p,s,{tipo:'acao',objeto,id});
    lista.push({objeto,id});
  }
  return lista;
}
module.exports={roteiro};
