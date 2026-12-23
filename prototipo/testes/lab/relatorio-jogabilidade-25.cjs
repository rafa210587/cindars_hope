'use strict';
// Fechamento posterior ao jogo. O piloto não recebe estes dados.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [raiz,saida]=process.argv.slice(2);
const classes={guerreiro:'C01',arqueiro:'D11',mago:'M16'};
const rotas=[],interrupcoes=[];
for(const modo of ['base','mista','reativa','retorno','confirmacao']){
  for(const seed of modo==='base'?[192]:[192,441])for(const [classe,habilidade] of Object.entries(classes)){
    if(['retorno','confirmacao'].includes(modo)&&(classe!=='mago'||seed!==192))continue;
    const dir=path.join(raiz,modo,classe+'-'+seed);
    const json=f=>JSON.parse(fs.readFileSync(path.join(dir,f+'.json'),'utf8'));
    const r=json('resultado'),log=json('trilha');
    if(!r.vitoria){
      assert.ok(modo==='reativa'&&classe==='mago'&&seed===192&&r.andar===95);
      interrupcoes.push({modo,classe,seed,andar:r.andar,dia:r.dia,pendencia:r.descoberta.travas.at(-1)});
      continue;
    }
    const [pos]=json('pos');
    assert.ok(r.vitoria&&r.andar===101&&r.missoes===21&&r.classe===classe&&r.mundo===seed);
    assert.ok(pos.ok&&pos.fim===r.final&&pos.diario);
    const plantio=log.filter(x=>x.tipo==='cultivo'),lutas=log.filter(x=>x.tipo==='combate');
    assert.equal(lutas.length,r.encontros);
    assert.equal(lutas.filter(x=>x.motivo).length,r.recuos);
    if(modo==='confirmacao'){
      const antes=JSON.parse(fs.readFileSync(path.join(raiz,'reativa','mago-192','trilha.json'),'utf8'));
      const inicio=lista=>lista.filter(x=>x.andar<95);
      assert.deepEqual(inicio(log),inicio(antes),'As ações até o 94 devem ser as mesmas');
      assert.ok(lutas.some(x=>x.andar===95&&x.alvo==='enemy_veilkin_voidknight'&&!x.motivo));
    }
    const maiorBloco=Math.max(0,...plantio.map(x=>x.dias));
    const primeiroCombate=lutas[0].dia;
    if(modo!=='base'){
      assert.ok(maiorBloco<=1&&primeiroCombate<29);
      assert.ok(r.habilidades[habilidade]>0,classe+' · '+habilidade);
    }
    const trecho=(a,b)=>{
      const faixa=lutas.filter(x=>x.andar>=a&&x.andar<=b);
      return {lutas:faixa.length,recuos:faixa.filter(x=>x.motivo).length};
    };
    rotas.push({modo,classe,seed,primeiroCombate,maiorBloco,diasComCultivo:plantio.reduce((n,x)=>n+x.dias,0),
      primeiraArmaNoMarco:r.marcos[0].arma,armaFinal:r.arma,habilidade,usos:r.habilidades[habilidade]||0,
      esquivas:r.diagnostico.esquivas,lutas:r.encontros,recuos:r.recuos,motivos:r.diagnostico.motivos,
      trecho70a90:trecho(70,90),trecho84a86:trecho(84,86),derrotas:r.derrotas,
      missoes:r.missoes,andar:r.andar,ouro:r.ouro,dia:r.dia,final:r.final,pos:pos.dia});
  }
}
assert.equal(rotas.filter(r=>['reativa','confirmacao'].includes(r.modo)).length,6);
fs.writeFileSync(saida,JSON.stringify({node:process.version,interrupcoes,rotas},null,2)+'\n',{flag:'wx'});
console.table(rotas.map(({modo,classe,seed,primeiroCombate,dia,pos,usos,recuos,lutas,trecho84a86})=>
  ({modo,classe,seed,primeiroCombate,dia,pos,usos,recuos,lutas,foco:trecho84a86.recuos})));
