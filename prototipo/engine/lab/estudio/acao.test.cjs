const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const A = require('./aventura');
const X = require('./acao');

function duelo(id='limo',mudar=()=>{}) {
  const p={aventura:A.padrao(),acao:X.padrao()};
  mudar(p);
  X.validar(p);
  const s=A.iniciar(p.aventura);
  A.encontrar(s,p.aventura,id);
  X.iniciar(p,s);
  const log=[];
  function passo(acao='',x=0,y=0) {
    const arg=[x,y,acao];
    log.push(arg);
    return X.passo(p,s,arg);
  }
  const repetir=(n,...args)=>{
    for (let i=0;i<n && s.combate;i++) passo(...args);
  };
  return {s,p,log,passo,repetir};
}

test('configuração é opcional e recusa referências, controle e visuais inválidos',()=>{
  const p={aventura:A.padrao()};
  assert.equal(X.validar(p),true);
  const s=A.iniciar(p.aventura);
  A.encontrar(s,p.aventura,'limo');
  X.iniciar(p,s);
  assert.equal(X.ativo(p,s),false);
  assert.equal(X.entrada(p,s,0),null);
  assert.equal(X.heroi(null,p,s,0),false);
  for (const extra of [{real:'sim'},{chefe:'outro'},{altura:NaN},{velocidade:0},{corpo:'constructor'},
    {visuais:{espada:'steel'}},{visuais:{colete:'<script>'}},{visuais:{fruta:'mail'}},{script:'nada'}])
    assert.throws(()=>X.validar({...p,acao:{...X.padrao(),...extra}}));
  assert.ok(X.validar({...p,acao:{...X.padrao(),visuais:{espada:'weapon_sword_iron',colete:'mail'}}}));
});

test('cadência de entrada, movimento diagonal e comandos malformados',()=>{
  const {p,s,passo}=duelo();
  assert.deepEqual(X.entrada(p,s,0),[0,0,'']);
  assert.equal(X.entrada(p,s,49),null);
  assert.deepEqual(X.entrada(p,s,50),[0,0,'']);
  const antes=structuredClone(s);
  for (const arg of [[0,0,'magia:nada'],[1,2,''],[0,NaN,''],null,[0,0,{},1],[0,0,'comprar:fruta']])
    assert.throws(()=>X.passo(p,s,arg));
  assert.deepEqual(s,antes);
  passo('',1,-1);
  assert.equal(s.arena.dir,'upright');
  assert.ok(Math.abs(s.arena.distancia-p.acao.velocidade)<1e-6);
  X.limpar();
});

test('projétil só fere no contato, aplica fogo e a vitória paga XP e itens uma vez',()=>{
  const {p,s,passo,repetir,log}=duelo();
  passo('magia:faisca');
  assert.deepEqual([s.mana,s.vidaInimigo,s.arena.tiros.length],[8,16,1]);
  repetir(11,'magia:faisca');
  assert.equal(s.mana,8);
  repetir(3);
  assert.ok(s.arena.fogo && s.vidaInimigo<16);
  repetir(30,'magia:faisca');
  assert.deepEqual([s.vitorias,s.nivel,s.itens.fruta,s.ouro,s.combate],[1,2,1,19,false]);
  assert.throws(()=>X.passo(p,s,[0,0,'atacar']));
  const replay=duelo();
  for (const arg of JSON.parse(JSON.stringify(log))) X.passo(replay.p,replay.s,arg);
  assert.deepEqual(s,replay.s);
});

test('aproximação, golpes em cadeia, atordoamento e fim da janela de combo',()=>{
  const {s,passo,repetir}=duelo('limo',p=>p.aventura.inimigos[0].vida=100);
  repetir(9,'atacar');
  assert.equal(s.vidaInimigo,100);
  repetir(23);
  assert.equal(s.arena.sequencia,0);
  while (s.arena.ex-s.arena.x>60) passo('',1);
  repetir(17); // absorve o golpe antes da sequência, que pode ser interrompida por dano
  repetir(25,'atacar');
  assert.ok(s.arena.atordoado);
  assert.equal(s.arena.combo,3);
  assert.equal(s.vidaInimigo,83);
});

test('esquiva sai do traçado da investida, depois fuga não dá loot',()=>{
  const {s,passo,repetir}=duelo('lobo');
  repetir(26);
  assert.equal(s.arena.plano,'carga');
  passo('esquivar',0,-1);
  repetir(6);
  assert.equal(s.vida,s.vidaMax);
  assert.ok(s.arena.esquiva>0);
  passo('fugir');
  assert.deepEqual([s.vitorias,s.combate,s.ouro,s.arena],[0,false,15,undefined]);
});

test('chefe alterna ataques, aplica lentidão e troca de fase quando ferido',()=>{
  const {s,repetir}=duelo('sentinela',p=>p.aventura.heroi.vida=80);
  repetir(32);
  assert.equal(s.arena.tiros.length,5);
  repetir(23);
  assert.ok(s.arena.lento);
  repetir(40,'magia:faisca');
  assert.equal(s.arena.fase,2);
  assert.ok(s.arena.ciclo>=2);
});

test('derrota permite dormir, recarregar barras e iniciar novo encontro',()=>{
  const {p,s,repetir}=duelo('lobo');
  repetir(300);
  assert.deepEqual([s.vida,s.combate,s.vitorias],[0,false,0]);
  A.acao(s,p.aventura,'recuperar');
  A.encontrar(s,p.aventura,'limo');
  X.iniciar(p,s);
  assert.equal(s.vida,s.vidaMax);
  assert.equal(s.arena.t,0);
});

test('piloto real resolve corpo, armas e armaduras nos oito rumos sem coordenadas inválidas',()=>{
  const contexto=new Proxy({createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}})}, {get:(alvo,k)=>alvo[k] || ((...args)=>{
    for (const n of args) if (typeof n==='number') assert.ok(Number.isFinite(n),k+' com coordenada inválida');
  })});
  const sandbox=vm.createContext({document:{createElement:()=>({getContext:()=>contexto})},Cena:{imgs:{heroi:{naturalWidth:1}}}});
  const raiz=path.resolve(__dirname,'../../..');
  for (const nome of ['personagem-quadros','piloto-catalogo','arcos-visuais','arsenal-visual','piloto-tecnicas','piloto-corpo','piloto-elementos','piloto-arte','engine/lab/estudio/acao']) {
    vm.runInContext(fs.readFileSync(path.join(raiz,nome+'.js'),'utf8'),sandbox,{filename:nome});
  }
  const p={acao:X.padrao()};
  for (const [i,arma] of ['weapon_sword_iron','weapon_dagger_steel','weapon_hammer_iron','weapon_spear_wood','weapon_axe_iron','weapon_staff_oak'].entries()) {
    p.acao.visuais={espada:arma,colete:['robe','mail','steel','leather'][i%4]};
    for (const dir of ['right','downright','down','downleft','left','upleft','up','upright']) {
      for (const acao of ['walk','light','heavy','dodge','idle']) {
        assert.ok(sandbox.Acao.heroi(contexto,p,{arma:'espada',armadura:'colete'},370,acao+'/'+dir));
      }
    }
  }
});
