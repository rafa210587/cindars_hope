'use strict';
function analisar(c){
  const trechos=[];
  let anterior={andar:1,dia:1,recuos:0,segundosCombate:0};
  for(const m of c.marcos){
    trechos.push({de:anterior.andar,ate:m.andar,dias:m.dia-anterior.dia,
      recuos:m.recuos-anterior.recuos,segundos:+(m.segundosCombate-anterior.segundosCombate).toFixed(2),
      pendente:m.proxima});
    anterior=m;
  }
  const entregas=c.persistencia?.entregas||[];
  const intervalos=entregas.map((e,i)=>({missao:e.nome,dias:e.dia-(entregas[i-1]?.dia??1)}));
  const maior=(lista,k)=>lista.reduce((a,b)=>!a||a[k]<b[k]?b:a,null);
  return {trechos,maisDemorado:maior(trechos,'dias'),maisRecuos:maior(trechos,'recuos'),
    maisCombate:maior(trechos,'segundos'),maiorIntervalo:maior(intervalos,'dias'),
    bloqueio:c.vitoria?null:{andar:c.andar,missao:c.pendencia,motivo:c.fim}};
}
function html(c,esc,tabela){
  const j=c.jornada||analisar(c);
  const trecho=t=>t?t.de+'–'+t.ate:'—';
  const linhas=j.trechos.map(t=>[trecho(t),t.dias,t.recuos,t.segundos,esc(t.pendente||'—')]);
  return (c.comportamento?'<p>Comportamento · '+esc(c.comportamento.nome)+'</p>'+tabela(['Decisão','Ocorrências'],Object.entries(c.comportamento.decisoes).map(([k,n])=>[esc(k),n])):'')+
    (c.experimento?'<p>Parâmetros (%) · '+esc(JSON.stringify(c.experimento.parametros))+'</p>':'')+
    '<details><summary>Jornada · mais dias entre '+trecho(j.maisDemorado)+' · mais recuos entre '+trecho(j.maisRecuos)+'</summary>'+
    (j.maiorIntervalo?'<p>Maior intervalo até uma entrega · '+esc(j.maiorIntervalo.missao)+' · '+j.maiorIntervalo.dias+' dias</p>':'')+
    '<p>O primeiro trecho inclui o preparo na superfície. Os intervalos incluem outras atividades até a entrega.</p>'+
    tabela(['Andares','Dias','Recuos','Combate (s)','Missão seguinte'],linhas)+'</details>';
}
module.exports={analisar,html};
