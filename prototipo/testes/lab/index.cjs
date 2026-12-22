'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {parseArgs}=require('node:util');
const {spawnSync}=require('node:child_process');
const {metas,jogar,original}=require('./agente.cjs');
const painel=require('./painel.cjs');
const catalogo=require('./classes.cjs');
const options=Object.fromEntries(['sementes','dias','preco','saida','replay','perfis','visual'].map(k=>[k,{type:'string'}]));
options.campanhas={type:'boolean'};
options.autonomo={type:'boolean'};
options.classes={type:'string'};
options.flechas={type:'string'};
options.comportamento={type:'string'};
options.ajustes={type:'string'};
options.referencia={type:'string'};
options.personalidades={type:'string'};
options.final={type:'string'};
const {values:v}=parseArgs({options});
const ler=p=>JSON.parse(fs.readFileSync(p,'utf8'));
function numero(n,max=2147483647) {
  assert.ok(Number.isInteger(n)&&n>=1&&n<=max,'Parâmetro fora do intervalo: '+n);
  return n;
}
function validar(c) {
  assert.ok(Object.hasOwn(metas,c.perfil),'Perfil inválido');
  numero(c.mundo);numero(c.limite,1120);numero(c.preco,999);
  assert.ok(['base','experimento'].includes(c.variante));
  return c;
}
function executar(script,args) {
  const r=spawnSync(process.execPath,[path.join(__dirname,script),...args],{stdio:'inherit',timeout:3600000});
  if (r.error) throw r.error;
  if (r.status!==0) throw Error(script+' falhou ('+r.status+')');
}
function main() {
  function selecionar(valor,opcoes,padrao){
    const lista=valor==='todas'?Object.keys(opcoes):(valor??padrao).split(',');
    assert.ok(lista.every(k=>Object.hasOwn(opcoes,k))&&lista.length===new Set(lista).size,
      'Selecione valores distintos entre '+Object.keys(opcoes));
    return lista;
  }
  const classes=selecionar(v.classes,catalogo.classes,'guerreiro');
  if(v.referencia!==undefined)assert.ok(v.classes!==undefined&&!v.campanhas,'A comparação requer --classes e jornadas autônomas');
  if(v.comportamento!==undefined||v.ajustes!==undefined){
    assert.ok(v.classes!==undefined,'Informe --classes');
    if(v.comportamento!==undefined)assert.ok(['iniciante','explorador','colecionador','improvisador'].includes(v.comportamento));
    if(v.ajustes!==undefined)require('./experimento.cjs').validar(JSON.parse(v.ajustes));
  }
  if(v.flechas!==undefined){
    assert.deepEqual(classes,['arqueiro'],'Use --classes arqueiro com --flechas');
    assert.ok(['controle','preco15','preco10','recuperar','soltura','soltura-preco15','soltura-recuperar'].includes(v.flechas),'Variante de flechas inválida');
  }
  const personalidades=selecionar(v.personalidades,catalogo.personalidades,'equilibrado');
  if(v.classes!==undefined||v.personalidades!==undefined){
    assert.ok(v.replay===undefined,'Replay rural não aceita classes ou personalidades');
    v.autonomo=true;
  }
  if (v.replay!==undefined) {
    const r=ler(v.replay);
    assert.equal(r.versao,1);
    const p=jogar(validar(r.config),{passos:[]},r);
    console.log('Replay conferido',p.perfil,p.mundo,p.acoes,'ações',p.dias,'dias');
    return;
  }
  const sementes=(v.sementes??'192').split(',').map(k=>numero(Number(k)));
  const perfis=(v.perfis??'granjeiro,construtor,poupador').split(',');
  const limite=numero(Number(v.dias??28),1120), preco=numero(Number(v.preco??9),999);
  assert.ok(preco!==original,'Use um preço diferente da referência');
  assert.ok(new Set(sementes).size===sementes.length && new Set(perfis).size===perfis.length,'Amostras duplicadas');
  const casos=[];
  if(v.autonomo) assert.ok(v.dias===undefined&&v.preco===undefined&&v.perfis===undefined,
    'Os parâmetros --dias, --preco e --perfis são exclusivos da simulação rural');
  if(v.final!==undefined) assert.ok(v.autonomo&&['protect','seal','use'].includes(v.final),'Use --autonomo --final protect, seal ou use');
  if(!v.autonomo) for (const mundo of sementes) for (const perfil of perfis)
    for (const variante of ['base','experimento'])
      casos.push(validar({perfil,mundo,variante,limite,preco:variante==='base'?original:preco}));
  const dir=path.resolve(v.saida??path.join('Library','game-lab',String(Date.now())));
  fs.mkdirSync(path.dirname(dir),{recursive:true});
  fs.mkdirSync(dir);
  const gravar=(nome,dados)=>fs.writeFileSync(path.join(dir,nome),JSON.stringify(dados)+'\n');
  const rel={partidas:[],campanhas:[],alertas:[],replays:0};
  if(v.autonomo) for(const mundo of sementes) for(const perfil of personalidades) for(const classe of classes){
    const id=[mundo,perfil,classe].join('-');
    const pasta=path.join(dir,'jornada-'+(v.classes||v.personalidades?id:mundo));
    try {
      executar('campanha.cjs',[String(mundo),v.final??'protect',pasta,'',classe,perfil,v.flechas??'',v.comportamento??'',v.ajustes??'']);
    } catch(e) {rel.alertas.push(id+' · '+e.message);}
    const arquivo=path.join(pasta,'resultado.json');
    if(fs.existsSync(arquivo)){
      const jornada=ler(arquivo);
      const diario=path.join(pasta,'diario.txt');
      if(fs.existsSync(diario))require('./balanco.cjs').resumir(jornada,fs.readFileSync(diario,'utf8'));
      rel.campanhas.push(jornada);
      if(!jornada.vitoria)rel.alertas.push(jornada.fim);
    } else {
      rel.alertas.push('Sem resultado de '+id);
      rel.campanhas.push({classe,perfil,mundo,final:v.final??'protect',vitoria:false,fim:'Falha técnica'});
    }
  }
  for (const config of casos) {
    const {perfil,mundo,variante}=config;
    const nome=[perfil,mundo,variante].join('-')+'.json';
    const r={versao:1,config,passos:[]};
    try {
      const p=jogar(config,r);
      rel.partidas.push({...p,replay:nome});
      if (!p.sucesso) rel.alertas.push(nome+' · meta pendente');
      jogar(config,{passos:[]},r);
      rel.replays++;
      console.log(nome,p.sucesso?'OK':'PENDENTE',p.dias,'dias',p.ouro,'ouro',p.compras);
    } catch(e) {
      r.erro=e.message;
      rel.alertas.push(nome+' · '+e.message);
    } finally {gravar(nome,r);}
  }
  if (v.campanhas) {
    const saida=path.join(dir,'campanhas.json');
    try {
      executar('../simular.cjs',['--perfis','guerreiro,mago,arqueiro,explorador,iniciante,otimizador',
        '--sementes',sementes.join(','),'--saida',saida]);
    } catch(e) {rel.alertas.push(e.message);}
    if (fs.existsSync(saida)) rel.campanhas.push(...ler(saida).resultados);
  }
  if (v.visual!==undefined) {
    const pasta=path.join(dir,'visual');
    try {
      executar('visual.cjs',[pasta,path.resolve(v.visual)]);
      rel.visual=ler(path.join(pasta,'visual.json'));
      assert.equal(rel.visual.status,'PASS');
    } catch(e) {rel.alertas.push('Visual · '+e.message);}
  }
  if(v.referencia!==undefined){
    const esperadas=[];
    for(const mundo of sementes)for(const perfil of personalidades)for(const classe of classes)
      esperadas.push({mundo,perfil,classe,final:v.final??'protect',comportamento:{nome:v.comportamento},
        municao:{variante:v.flechas},experimento:{parametros:v.ajustes?JSON.parse(v.ajustes):{}}});
    rel.regressao=require('./regressao.cjs')(ler(v.referencia).campanhas,rel.campanhas,esperadas);
    rel.alertas.push(...rel.regressao.alertas);
    gravar('regressao.json',rel.regressao);
  }
  gravar('relatorio.json',rel);
  fs.writeFileSync(path.join(dir,'index.html'),painel(rel));
  console.log('Painel',path.join(dir,'index.html'));
  if(casos.length) console.log('Replays',rel.replays,'/',casos.length);
  if(v.autonomo) console.table(rel.campanhas.filter(c=>c.classe),['mundo','classe','perfil','andar','missoes','nivel','dia','segundosCombate','fim','vitoria']);
  if (rel.alertas.length) {console.error(rel.alertas);process.exitCode=1;}
}
main();
