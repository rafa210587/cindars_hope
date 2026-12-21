'use strict';
const assert=require('node:assert/strict');
const chave=c=>[c.mundo,c.final,c.classe,c.perfil,c.comportamento?.nome||'padrao',
  c.municao?.variante||'normal',JSON.stringify(require('./experimento.cjs').validar(c.experimento?.parametros??{}))].join('/');
function comparar(base,atual,esperadas){
  const alertas=[],pares=[];
  function indice(lista){
    const map=new Map();
    for(const c of lista){
      const id=chave(c);
      assert.ok(!map.has(id),'Amostra duplicada '+id);
      map.set(id,c);
    }
    return map;
  }
  const antes=indice(base),depois=indice(atual);
  const ids=esperadas?esperadas.map(chave):[...new Set([...antes.keys(),...depois.keys()])];
  assert.ok(ids.length&&new Set(ids).size===ids.length,'Seleção vazia ou duplicada');
  for(const id of ids){
    const a=antes.get(id),b=depois.get(id);
    if(!a||!b){alertas.push((!a?'Sem referência ':'Sem execução ')+id);continue;}
    const integro=r=>r.vitoria&&r.andar===101&&r.missoes===21&&r.persistencia?.andares===101&&
      r.persistencia.entregas?.length===21&&r.persistencia.guardioes?.length===3;
    if(!integro(a)||!integro(b)){alertas.push('Campanha incompleta '+id+' · '+b.fim);continue;}
    const delta={};
    for(const k of ['dia','diasCultivo','segundosCombate','derrotas','recuos','ouro','pocoes','flechas']){
      assert.ok(Number.isFinite(a[k])&&Number.isFinite(b[k]),'Medida ausente '+k);
      delta[k]=+(b[k]-a[k]).toFixed(2);
      if(k==='derrotas'?delta[k]>0:['dia','segundosCombate','recuos'].includes(k)&&b[k]>a[k]*1.10)
        alertas.push(id+' · '+k+' aumentou de '+a[k]+' para '+b[k]);
    }
    pares.push({id,delta});
  }
  return {pares,alertas};
}
module.exports=comparar;
if(require.main===module){
  const ler=p=>JSON.parse(require('node:fs').readFileSync(p)).campanhas;
  const r=comparar(ler(process.argv[2]),ler(process.argv[3]));
  console.log(JSON.stringify(r,null,2));
  if(r.alertas.length)process.exitCode=1;
}
