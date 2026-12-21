'use strict';
// Reunir lotes separados em um relatório sem misturar tentativas repetidas.
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
require('./agente.cjs');
const conferir=require('./conclusao.cjs'), {estrategia}=require('./classes.cjs');
const {resumir}=require('./balanco.cjs'), painel=require('./painel.cjs');
const [saida,...lotes]=process.argv.slice(2);
assert.ok(saida&&lotes.length,'Informe destino novo e pastas de lotes.');
const ler=p=>JSON.parse(fs.readFileSync(p,'utf8'));
const rel={campanhas:[],alertas:[]}, pares=new Set();
for(const lote of lotes){
  const pastas=fs.existsSync(path.join(lote,'resultado.json'))?[lote]:
    fs.readdirSync(lote,{withFileTypes:true}).filter(p=>p.isDirectory()).map(p=>path.join(lote,p.name));
  for(const pasta of pastas){
    const arquivo=nome=>path.join(pasta,nome);
    if(!fs.existsSync(arquivo('resultado.json'))){
      if(path.basename(pasta).startsWith('jornada-'))throw Error('Jornada incompleta '+pasta);
      continue;
    }
    const r=ler(arquivo('resultado.json'));
    if(rel.campanhas.length){
      const primeira=rel.campanhas[0];
      assert.deepEqual(r.experimento?.parametros,primeira.experimento?.parametros,'Experimentos misturados');
    }
    if(rel.campanhas.length)assert.equal(r.municao?.variante,rel.campanhas[0].municao?.variante,
      'Consolide cada variante de flechas separadamente');
    const {arma,ramo}=estrategia(r.classe,r.perfil);
    const chave=[r.mundo,r.final,r.perfil,r.classe,r.comportamento?.nome||'padrao'].join('/');
    assert.ok(!pares.has(chave),'Tentativa duplicada '+chave);
    pares.add(chave);
    if(r.vitoria){
      const {bruto}=ler(arquivo('final.json'));
      const s=Estado.carregar('teste',{getItem:()=>bruto});
      assert.deepEqual(conferir(s,r.final),r.persistencia);
      assert.equal(s.adv.world,r.mundo);
      assert.equal(s.adv.right,arma);
      assert.ok(r.marcos.every(m=>m.arma===arma));
      assert.ok(Object.keys(r.habilidades).some(id=>id.startsWith(ramo)));
      assert.deepEqual([s.day,s.level,s.gold],[r.dia,r.nivel,r.ouro]);
      if(r.municao){
        const m=r.municao;
        assert.equal(m.compradas+m.nativas+m.recolhidas-m.disparadas,s.bag.item_ammo_arrow_wood||0,
          'Saldo de flechas divergente em '+chave);
      }
    }else rel.alertas.push(chave+' · '+r.fim);
    const diario=arquivo('diario.txt');
    if(fs.existsSync(diario))resumir(r,fs.readFileSync(diario,'utf8'));
    rel.campanhas.push(r);
  }
}
assert.ok(pares.size,'Nenhuma campanha encontrada.');
rel.campanhas.sort((a,b)=>a.perfil.localeCompare(b.perfil)||a.mundo-b.mundo||a.classe.localeCompare(b.classe));
fs.mkdirSync(path.dirname(saida),{recursive:true});
fs.mkdirSync(saida);
fs.writeFileSync(path.join(saida,'relatorio.json'),JSON.stringify(rel,null,2)+'\n');
fs.writeFileSync(path.join(saida,'index.html'),painel(rel));
console.table(rel.campanhas,['mundo','perfil','classe','vitoria','dia','diasCultivo','segundosCombate','recuos','derrotas','flechas','ouro']);
if(rel.alertas.length)process.exitCode=1;
