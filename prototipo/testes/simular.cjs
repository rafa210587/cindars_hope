'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const {parseArgs} = require('node:util');
const assert = require('node:assert/strict');

const combate = {
  guerreiro: ['C','loja','trilha','humano'],
  mago: ['M','loja','trilha','humano','intercalar'],
  arqueiro: ['D','loja','trilha','humano'],
  explorador: ['C','loja','explorar','humano'],
  iniciante: ['C','loja','trilha','lento'],
  otimizador: ['C','vitalidade','trilha','aparar','forjar']
};
const rural = {
  fazendeiro: ['mista','wheat'],
  comerciante: ['base','crystal_berry'],
  caotico: ['coop','carrot']
};
const todos = [...Object.keys(combate), ...Object.keys(rural)];

function fazenda(perfil, mundo, dias) {
  for (const mod of ['aldeia','mochila','aventura','marcas','estado']) require('../'+mod);
  const [rota,semente] = rural[perfil];
  let rng = mundo, save;
  const loja = {getItem:()=>save, setItem:(_,v)=>{save=v;}};
  const x = require('./temporada-fazenda.cjs')({
    rota, semente, dias, reservarTrato:true,
    antes(s,row,act) {
      if (row.dia === 1) s.adv.world = mundo;
      if (perfil !== 'caotico') return;
      // Variar seleção, água e coleta, sem injetar recursos.
      for (let i=0; i<4; i++) {
        rng = (Math.imul(1664525,rng)+1013904223) >>> 0;
        const id = ['plots:next','forest:wood','water:fill','forest:tree'][rng>>>30];
        if (Aldeia.actions(s,id.split(':')[0]).some(a=>a.id==='v:'+id && !a.disabled)) act(id);
      }
      for (let i=0; s.village.index && i<s.village.plots.length; i++) act('plots:next');
    },
    observar(s,row) {
      assert.ok(s.gold>=0 && Number.isFinite(s.gold), 'Saldo inválido D'+row.dia);
      if (row.dia !== dias && row.dia%28) return;
      assert.ok(Estado.salvar(s,'sim',loja));
      const lido = Estado.carregar('sim',loja);
      const resumo = p=>[p.day,p.gold,p.bag,p.village.homesBuilt,Object.keys(p.village.herd).sort()];
      assert.deepEqual(resumo(lido),resumo(s),'Save divergente D'+row.dia);
    }
  });
  assert.equal(x.ouro,100+x.totais.remessa-x.totais.custos);
  return {dias,ouro:x.ouro,obras:Object.keys(x.obras),animais:x.animais.length,
    custos:x.totais.custos,remessa:x.totais.remessa,porEstacao:x.diario.filter(d=>d.dia%28===0).map(d=>d.fechamento)};
}

function executar(perfil, mundo, dias) {
  const luta = combate[perfil];
  const args = luta ? [path.join(__dirname,'campanha-builds.cjs'),luta[0],mundo,...luta.slice(1)]
                    : [__filename,'--rural',perfil,mundo,dias];
  const r = spawnSync(process.execPath,args,{timeout:120000,encoding:'utf8'});
  if (r.error || r.status !== 0) throw r.error || Error(r.stderr || 'Saída '+r.status);
  const x = JSON.parse(r.stdout);
  if (!luta) return x;
  assert.ok(Number.isInteger(x.floor) && x.floor>=1 && x.floor<=101 && x.reason);
  assert.ok([x.gold,x.lvl,x.ticks,x.kills].every(Number.isFinite));
  return {andar:x.floor,nivel:x.lvl,ouro:x.gold,vitoria:x.reason==='Fonte vencida',
    fim:x.reason,arma:x.weapon,abates:x.kills,passos:x.ticks,reparos:x.repairs,
    pocoes:x.potions,magias:x.casts,marcos:x.stages};
}

function preparar() {
  const options = Object.fromEntries(['perfis','sementes','dias','saida','comparar'].map(k=>[k,{type:'string'}]));
  const {values:v} = parseArgs({options});
  const perfis = v.perfis?.split(',') ?? todos;
  const sementes = (v.sementes ?? '192').split(',').map(Number);
  const dias = Number(v.dias ?? 28);
  assert.ok(perfis.every(p=>todos.includes(p)) && new Set(perfis).size===perfis.length,'Perfis únicos entre '+todos);
  assert.ok(sementes.every(n=>Number.isInteger(n)&&n>0&&n<=2147483647) &&
    new Set(sementes).size===sementes.length,'Sementes positivas, distintas, de até 31 bits');
  assert.ok(Number.isInteger(dias)&&dias>=1&&dias<=224,'Dias entre 1 e 224');
  const config = {versao:1,perfis:[...perfis].sort(),sementes:[...sementes].sort((a,b)=>a-b),dias};
  const saida = v.saida ?? path.join('Library','simulacoes',Date.now()+'.json');
  const base = new Map();
  if (v.comparar !== undefined) {
    const ref = JSON.parse(fs.readFileSync(v.comparar,'utf8'));
    assert.deepEqual(ref.config,config,'Amostras incompatíveis');
    for (const r of ref.resultados) {
      assert.ok(!r.erro && Number.isFinite(r.ouro) && (combate[r.perfil] ?
        Number.isInteger(r.andar) && typeof r.vitoria==='boolean' : r.dias===dias),'Referência inválida');
      base.set(r.perfil+'/'+r.mundo,r);
    }
    assert.equal(base.size,ref.resultados.length);
    assert.equal(base.size,perfis.length*sementes.length);
    for (const p of perfis) for (const n of sementes) assert.ok(base.has(p+'/'+n),'Par ausente');
  }
  fs.mkdirSync(path.dirname(saida),{recursive:true});
  assert.ok(!fs.existsSync(saida),'Escolha um arquivo novo com --saida');
  return {config,saida,base};
}

function rodar({config,saida,base}) {
  const resultados=[], perdas=[], resumo=[];
  for (const perfil of config.perfis) {
    const casos=[];
    for (const mundo of config.sementes) {
      const chave = perfil+'/'+mundo;
      const r = {perfil,mundo};
      try {
        Object.assign(r,executar(perfil,mundo,config.dias));
        const b = base.get(chave);
        if (b) {
          r.delta = {};
          for (const k of Object.keys(r)) {
            if (k!=='mundo' && typeof r[k]==='number' && r[k]!==b[k]) r.delta[k]=r[k]-b[k];
          }
          if (r.andar<b.andar || (b.vitoria && !r.vitoria) || (r.dias && r.ouro<b.ouro)) perdas.push(chave);
        }
        casos.push(r);
        console.log(chave,r.fim ?? r.dias+' dias',r.andar ?? '',r.ouro+' ouro',r.delta ?? '');
      } catch (e) {
        r.erro=e.message;
        console.error(chave,r.erro);
      }
      resultados.push(r);
    }
    const media = k=>casos.length ? Math.round(100*casos.reduce((s,r)=>s+r[k],0)/casos.length)/100 : null;
    resumo.push({perfil,validos:casos.length,erros:config.sementes.length-casos.length,ouroMedio:media('ouro'),
      ...(combate[perfil] && {andarMedio:media('andar'),vitorias:casos.filter(r=>r.vitoria).length,
        derrotasKO:casos.filter(r=>r.fim==='KO').length})});
  }
  console.table(resumo);
  if (perdas.length) console.error('Queda em relação à referência',perdas);
  fs.writeFileSync(saida,JSON.stringify({config,resumo,perdas,resultados},null,2)+'\n',{flag:'wx'});
  console.log('Relatório',saida);
  if (perdas.length || resultados.some(r=>r.erro)) process.exitCode=1;
}

if (process.argv[2]==='--rural') {
  console.log(JSON.stringify(fazenda(process.argv[3],Number(process.argv[4]),Number(process.argv[5]))));
} else {
  let plano;
  try {
    plano=preparar();
  } catch(e) { console.error(e.message); process.exitCode=2; }
  if (plano) rodar(plano);
}
