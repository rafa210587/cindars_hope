'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const M=require('./motor'),Rotas=require('./rotas'),B=require('./blocos30'),P=require('./publicar.cjs');
const orla=()=>structuredClone(require('./provas50/orla50.json'));
const cindar=()=>require('./provas50/cindar50.json');
const botao={tipo:'acao',objeto:'ampola',id:'!b3'};
function chegar(p,s,id){
 const alvo=M.mapa(p,s).objetos.find(x=>x.id===id);
 for(const i of M.caminho(p,s,alvo.i))M.agir(p,s,{tipo:'passo',i});
}
test('46 · estados, fila, função e temporizador só avançam nos passos aceitos',()=>{
 const p=orla(),s=M.iniciar(p);chegar(p,s,'ampola');M.agir(p,s,botao);
 assert.deepEqual(s.vm46.listas.ecos,[7]);assert.equal(s.vm46.estados.luz,'viajando');
 const antes=structuredClone(s);assert.throws(()=>M.agir(p,s,{tipo:'passo',i:-4}));assert.deepEqual(s,antes);
 const rota=M.caminho(p,s,61);
 for(const i of rota.slice(0,2))M.agir(p,s,{tipo:'passo',i});
 assert.equal(s.vars.tom,0);M.agir(p,s,{tipo:'passo',i:rota[2]});
 assert.equal(s.vars.tom,7);assert.deepEqual(s.vm46.listas.ecos,[]);assert.equal(s.vm46.estados.luz,'acesa');
});
test('46 · impede recursão e rejeita eventos inexistentes ao publicar',()=>{
 const p=orla(),f=p.blocos30.fluxos[0];f.nos[2].chave='inexistente';assert.throws(()=>P.html(p),/Destino/);
 f.nos[2]={id:'n3',op:'chamar',chave:f.nome,prox:''};assert.throws(()=>M.validar(p),/circular/);
});
test('46 · eventos imediatos e contagem de lista',()=>{
 const p=orla(),s=M.iniciar(p),n=p.blocos30.fluxos[0].nos;
 n[2]={id:'n3',op:'quantos',variavel:'moedas',chave:'ecos',prox:'n4'};
 n.push({id:'n4',op:'emitir',chave:'Ressoar',prox:''});B.validar(p,true);
 chegar(p,s,'ampola');M.agir(p,s,botao);assert.equal(s.moedas,1);assert.equal(s.vars.tom,7);
});
test('46 · uma fila esgotada reverte a ação inteira',()=>{
 const p=orla(),s=M.iniciar(p);chegar(p,s,'ampola');
 for(let i=0;i<256;i++)M.agir(p,s,botao);
 const antes=structuredClone(s);assert.throws(()=>M.agir(p,s,botao),/Fila/);assert.deepEqual(s,antes);
});
test('31 · valida o grafo, partida de ida e volta e rejeição fora do alcance',()=>{
 const p=cindar(),s=M.iniciar(p);
 assert.throws(()=>M.agir(p,s,{tipo:'acao',id:'atravessar50',objeto:'cidade'}));
 for(const objeto of ['cidade','portao','gruta','superficie','volta']){
   chegar(p,s,objeto);M.agir(p,s,{tipo:'acao',id:'atravessar50',objeto});
 }
 assert.equal(s.mapa,'farm');assert.equal(s.rotas.length,4);
 assert.throws(()=>M.validar({...p,regioes50:p.regioes50.slice(0,-1)}));
});
test('49 · espaços isolados, importação íntegra e recuperação independente',async()=>{
 const p=orla(),m=new Map(),storage={setItem:(k,v)=>m.set(k,v),getItem:k=>m.get(k)};
 const a=Rotas.partida(p,storage),b=Rotas.partida(p,storage,null,2);
 const s=a.iniciar();for(const i of M.caminho(p,s,69))a.agir({tipo:'passo',i});
 await a.salvar();a.agir(botao);await a.salvar();await assert.rejects(b.abrir());
 const salvo=await a.exportar();await b.importar(salvo);assert.deepEqual(a.atual,b.atual);
 salvo.comandos.length=0;await assert.rejects(b.importar(salvo));
 await a.abrir(true);assert.equal(a.atual.vm46.fila.length,0);assert.equal(b.atual.vm46.fila.length,1);
 assert.throws(()=>Rotas.partida(p,storage,null,7));
});
test('50 · publicação sem rede nem módulos externos ao diretório da engine',()=>{
 const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
 for(const id of ['cindar50','orla50']){
   const p=require('./provas51/'+id+'.json'),a=require('./provas51/'+id+'-autoria.json'),html=P.html(p);
   assert.equal(a.operacoes[0][0],'#livre30');assert.ok(!a.operacoes.some(([k])=>k==='#abrir'||k==='#base'));
   assert.doesNotMatch(html,/<script[^>]+src=|<link[^>]+href="https?:|AldeiaDados|AventuraDados|Estado\.novo\(/);
   assert.equal(crypto.createHash('sha256').update(html).digest('hex'),a.resumo.sha256);
 }
 const texto=fs.readFileSync(path.join(__dirname,'publicar.cjs'),'utf8');
 assert.doesNotMatch(texto,/['"]\.\.\/\.\.\//);
});

test('31 · câmera acompanha o ator na mesma escala em mapas de tamanhos diferentes',()=>{
 const contexto={Paisagem:require('./paisagem')};
 require('node:vm').runInNewContext(require('node:fs').readFileSync(require.resolve('./vista'),'utf8'),contexto);
 const V=contexto.VistaRotas,p=cindar(),[a,b]=p.mapas;
 const camera=(m,modo)=>V.camera(m,1360,900,1.21,[0,450],{seguir:modo});
 assert.notEqual(camera(a,'sim').k,camera(b,'sim').k);
 assert.equal(camera(a,'escala').k,camera(b,'escala').k);
 const i=Math.floor(b.w*b.h/2),[x,y]=contexto.Paisagem.pos(b,i),c=camera(b,'escala');
 assert.equal(V.celula(b,c,x*c.k+c.x,y*c.k+c.y),i);
});
