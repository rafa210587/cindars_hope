'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const M=require('./motor'),R=require('./rotas'),P=require('./profundezas50'),G=require('./galerias52'),E=require('./expedicao52');
const p=require('./provas51/cindar50.json'),v=require('./evidencia/51-partida-cave.json');
const origem=()=>M.origem51(p,v);
const cmd=acao=>({tipo:'profundezas50',objeto:p.profundezas50.portal,acao});
test('52 · restaura todas as entidades do andar original e preserva alterações após replay',async()=>{
 const db=new Map(),r=R.partida(p,{getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)});
 const imp=await r.converter(v);
 await r.importar(imp);
 const s=r.atual,a=s.profundezas50,q=a.visitas[1],f=v.adv.visited['1-1'];
 assert.equal(a.nivel,1);assert.equal(a.mundo,v.adv.world);assert.equal(a.incursao,v.adv.run);
 assert.deepEqual(q.original,f);assert.equal(q.piso,f.terrain.mine.rows.join(''));
 assert.equal(q.inimigos.length,54);assert.equal(q.recursos.length,6);
 const dist=P.caminhos(q.piso,q.pos,q.w);
 for(const e of [...q.inimigos,...q.recursos])assert.ok(dist.has(e.i));
 r.agir(cmd('minerar'));r.agir(cmd('atacar'));
 const atualizado=structuredClone(q);
 assert.equal(q.original.enemies.filter(e=>e.dead).length,1);
 assert.equal(q.original.nodes.filter(e=>!e.remaining).length,1);
 assert.equal(s.vida50.bolsa.item_material_iron_ore,3);
 for(const acao of ['descer','subir','sair','entrar'])r.agir(cmd(acao));
 assert.deepEqual(a.visitas[1],atualizado);
 await r.salvar();await r.abrir();assert.deepEqual(r.atual,s);
 assert.deepEqual(M.retomar(p,(await r.exportar()).comandos),s);
 assert.deepEqual(imp.comandos[0].dados.adv,v.adv);
});
test('52 · andar compactado, validação de chaves e falha sem substituir a partida',async()=>{
 const f=v.adv.visited['1-1'],dictionary=[];
 const packed=JSON.stringify(f).replace(/"(?:\\.|[^"\\])*"/g,t=>'~'+(dictionary.push(t)-1).toString(36)+';');
 const d={codec:'floor-tokens-1',floors:{'1-1':{dictionary,packed}}};
 const raw=structuredClone(v);raw.adv.visited=d;
 assert.deepEqual(M.retomar(p,[M.origem51(p,raw)]),M.retomar(p,[origem()]));
 const r=R.partida(p,null);r.iniciar();const antes=structuredClone(r.atual);
 dictionary.length=0;await assert.rejects(r.converter(raw));assert.deepEqual(r.atual,antes);
 const outro=structuredClone(v);outro.adv.run++;
 await assert.rejects(r.converter(outro));assert.deepEqual(r.atual,antes);
 assert.throws(()=>E.abrir({codec:'floor-tokens-1',floors:{'1-1':{packed:'~0;',dictionary:['{"a":1}']}}},1));
});
test('52 · planta editável, caminhos, revisão de alvos e andares frontais determinísticos',()=>{
 const a=p.profundezas50,ler=id=>require('fs').readFileSync(__dirname+'/materiais51/'+id+'52.txt','utf8'),g={planta:ler('piso'),dados:ler('alvos')};
 assert.equal(Object.keys(a.livro52).length,101);
 let criaturas=0,chefes=0;
 for(let i=1;i<=101;i++){
   const f=require('./materiais51/Andares/andar-'+String(i).padStart(3,'0')+'.json'),q=G.livro(p,i);
   assert.deepEqual(q.original,f);criaturas+=q.inimigos.length;chefes+=q.inimigos.filter(e=>e.chefe).length;
 }
 assert.equal(criaturas,12328);assert.equal(chefes,15);
 assert.deepEqual(G.revisar(p),[]);
 assert.equal(G.criar(p,1,g.planta,g.dados).piso,v.adv.visited['1-1'].terrain.mine.rows.join(''));
 assert.throws(()=>G.criar(p,1,'.....\n.....\n#####\n.....\n.....','entrada\t1\t1\nsaida\t5\t5'),/caminho/);
 for(let n=2;n<=a.niveis;n++){
   const gerado=P.gerar(p,a.semente,n),q=P.expandir(gerado);
   assert.equal(q.piso.length,96*64);assert.deepEqual(q,P.expandir(gerado));
   const d=P.caminhos(q.piso,q.entrada,q.w);assert.ok(d.has(q.saida));
   for(const o of [...q.inimigos,...q.recursos])assert.ok(d.has(o.i));
 }
});

test('52 · confronto anual respeita datas, retomada e impedimento de vitórias duplicadas',()=>{
 const s=M.iniciar(p),t=p.profundezas50.torneio52,duelar=()=>P.agir(p,s,{tipo:'profundezas50',acao:'duelar',objeto:t.sede});
 assert.throws(duelar,/Volte/);
 for(const dia of [56,168]){
   s.dia=dia;
   for(let i=0;i<100&&(s.vida50.duelo52?.dia!==dia||s.vida50.duelo52.etapa<t.ondas.length);i++)duelar();
   assert.throws(duelar,/vencido/);
   for(const id of t.ondas)assert.equal(s.vida50.vitorias52[id],dia===56?1:2);
 }
});
test('52 · comparação direta das plantas com a geração do protótipo web',()=>{
 const web=require('../../aventura'),s=structuredClone(v);
 for(let n=1;n<=101;n++){
   s.adv.floor=n;
   const f=web.previewFloor(s,n)||(web.view(s),s.adv.visited['1-101']);
   assert.deepEqual(p.profundezas50.livro52[n],JSON.parse(JSON.stringify(f)),'andar '+n);
 }
});

test('52 · todas as plantas permitem reaplicação visual, inclusive a sequência do último andar',()=>{
 for(const f of Object.values(p.profundezas50.livro52)){
   const t=G.desmontar(f),q=G.criar(p,f.depth,t.planta,t.dados);
   assert.equal(q.piso,f.terrain.mine.rows.join(''));
   assert.deepEqual(q.inimigos.map(e=>[e.tipo,e.hp,e.selado]),f.enemies.map(e=>[e.type,e.maxHp,!!e.sealed]));
 }
});
test('52 · importar entre guardiões recupera vitórias individuais no mesmo andar',()=>{
 const dados=structuredClone(v),f=structuredClone(p.profundezas50.livro52[101]);
 dados.adv.visited={'1-101':f};dados.adv.floor=101;
 const fila=f.enemies.filter(e=>e.boss);
 for(const [i,e] of fila.entries()){
   Object.assign(e,{hp:0,dead:true,sealed:false});
   if(fila[i+1])fila[i+1].sealed=false;
   const s=M.iniciar(p);E.aplicar(p,s,dados);
   assert.equal(s.profundezas50.chefes,i+1);assert.equal(s.profundezas50.concluida,i===2);
 }
});
