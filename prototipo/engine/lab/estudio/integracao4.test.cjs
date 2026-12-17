const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./mundo'),A=require('./atlas'),T=require('./modelos'),F=require('./arquivo'),Adaptador=require('./adaptador');
function simulador(p){
  const s=M.iniciar(p),log=[];
  function cmd(...args){const r=M.executar(p,s,args);log.push(args);return r;}
  const m=()=>M.area(p,s.mapa);
  function usar(o){
    assert.ok(o,'Entidade ausente em '+m().nome);
    const caminho=M.rota(p,s,o.i);
    assert.ok(caminho,'Sem rota em '+m().nome+' até '+o.id);
    for(const i of caminho)cmd('passo',i);
    return cmd('usar',o.id);
  }
  const ir=id=>usar(m().objetos.find(o=>o.tipo==='porta'&&M.par(p,o).m.id===id));
  return {s,cmd,usar,ir,m,log};
}
test('camadas, preenchimento, cópia sem alias, parede física e quatro orientações',()=>{
  let p=T.criar();
  p=A.pintar(p,'lar',10,{tipo:'marca',valor:'r'});
  p=A.pintar(p,'lar',10,{tipo:'mesa'});
  p=A.pintar(p,'lar',11,{tipo:'parede'});
  const original=p.mapas[1].objetos.find(o=>o.i===10);
  const c=A.copiar(p.mapas[1],10,11,'todos');
  p=A.colar(p,'lar',34,c);
  for(let n=1;n<=4;n++){
    p=A.pintar(p,'lar',34,{tipo:'girar'});
    const copia=p.mapas[1].objetos.find(o=>o.i===34);
    assert.equal(copia.giro,n%4);assert.notEqual(copia.id,original.id);
  }
  assert.equal(p.mapas[1].marca[34],'r');
  assert.throws(()=>A.colar(p,'lar',55,c));
  assert.throws(()=>A.copiar(p.mapas[1],52,53,'todos'));
  const {ir,s}=simulador(p);ir('lar');
  assert.notEqual(M.rota(p,s,35)?.at(-1),35);
});
test('migração de projetos e histórico antigo, checksum, reserva e isolamento',async()=>{
  for(const modelo of [...require('../../modelos'),...require('../modelos')]){
    const r=F.migrar(modelo);
    assert.equal(r.nome,modelo.nome);M.iniciar(r);
  }
  const p=T.criar(),tmp=new Map();
  const db=async(k,v)=>v===undefined?tmp.get(JSON.stringify(k)):tmp.set(JSON.stringify(k),v);
  const chave=['teste'];
  await db(chave,[['acao','dormir']]);
  assert.ok((await F.carregar(p,chave,db)).legado);
  await F.gravar(p,chave,db,[['acao','esperar']]);
  assert.equal((await F.carregar(p,chave,db)).s.minuto,540);
  const anterior=await F.carregar(p,chave,db,true);
  assert.equal(anterior.s.dia,2);
  await F.gravar(p,chave,db,[]);
  (await db(chave)).comandos.push(['acao','dormir']);
  const recuperado=await F.carregar(p,chave,db);
  assert.equal(recuperado.s.minuto,540);assert.ok(recuperado.backup);
  await assert.rejects(F.restaurar(T.criar(true),await F.pacote(p,[])));
});
test('andares reproduzíveis e sem regeneração por viagem ou descanso',()=>{
  const criar=seed=>A.andares(T.criar(),'vila',12,3,seed);
  const p=criar('azul'),andares=p.mapas.slice(-3);
  assert.deepEqual(andares,criar('azul').mapas.slice(-3));
  assert.notDeepEqual(andares,criar('verde').mapas.slice(-3));
  const {ir,s,cmd,usar,log}=simulador(p);
  ir(andares[0].id);
  const recurso=andares[0].objetos.find(o=>o.tipo==='recurso');
  usar(recurso);ir(andares[1].id);cmd('acao','dormir');ir(andares[0].id);
  assert.ok(!M.objetos(p,s).some(o=>o.id===recurso.id));
  assert.deepEqual(M.retomar(p,log),s);
});
test('Cartas da cidade · 21 etapas adaptadas, 100 níveis com retorno e replay',()=>{
  const p=Adaptador.cindar(),{s,cmd,ir,usar,m,log}=simulador(p);
  assert.equal(p.mapas.length,125);
  assert.equal(p.producao.comerciantes.length,28);
  assert.equal(p.aventura.receitas.length,65);
  const niveis=p.mapas.filter(m=>m.nivel);
  const cidade=p.inicio.mapa;
  function retornar(){
    while(m().nivel)ir(niveis[m().nivel-2]?.id||cidade);
    if(m().id!==cidade)ir(cidade);
  }
  const vencidos=[];
  for(const q of p.historia.missoes){
    if(['profundidade','guardiao'].includes(q.campo.split(':')[0])){
      const andar=q.campo.startsWith('guardiao')?Number(q.campo.split(':')[1]):q.meta;
      for(let d=0;d<andar;d++){
        ir(niveis[d].id);
        if(d<5||d===andar-1&&q.campo.startsWith('guardiao')){
          const inimigo=M.objetos(p,s).find(o=>o.tipo==='inimigo'&&(d<5?o.ref==='limo':o.chefe));
          if(!inimigo)continue;
          cmd('acao','dormir');usar(inimigo);
          while(s.combate)cmd('acao',s.mana>=4?'a/magia:faisca':'a/atacar');
          assert.ok(s.vida>0);vencidos.push(inimigo.id);
        }
      }
      retornar();
    }
    const local=p.mapas.find(z=>z.objetos.some(o=>o.tipo==='npc'&&o.ref===q.npc));
    if(local.id!==cidade)ir(local.id);
    usar(local.objetos.find(o=>o.tipo==='npc'&&o.ref===q.npc));
    assert.equal(s.missoesFeitas.at(-1),q.id);
    retornar();
  }
  assert.equal(s.profundidade,100);
  assert.ok(s.venceu);assert.equal(s.missoesFeitas.length,21);
  assert.ok(vencidos.every(id=>s.removidos.includes(id)));
  assert.deepEqual(M.retomar(JSON.parse(JSON.stringify(p)),log),s);
});
