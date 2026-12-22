'use strict';
if(process.argv[8]?.startsWith('soltura'))require('./soltura.cjs')();
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const preparo=require('./preparo.cjs');
const {financiar,treinar}=preparo;
const historia=require('./historia.cjs'),lutar=require('./luta.cjs');
const P=require('../../piso-caverna'),ritmo=require('../../ritmo-campanha');
const A=Aventura,V=Aldeia,E=Estado;
const [seed='192',fim='protect',dir,retomar,classe='guerreiro',perfil='equilibrado']=process.argv.slice(2);
const build=require('./classes.cjs').estrategia(classe,perfil);
const preparar=(s,log)=>preparo.preparar(s,log,build);
assert.ok(dir&&['protect','use','seal'].includes(fim)&&Number.isInteger(+seed)&&+seed>0&&+seed<=2147483647);
fs.mkdirSync(dir,{recursive:true});
const arquivo=nome=>path.join(dir,nome);
let rng=+seed;
Math.random=()=>((rng=(Math.imul(1664525,rng)+1013904223)>>>0)/4294967296);
let bruto,rel={perfil,classe,mundo:+seed,final: fim,derrotas:0,recuos:0,marcos:[],vitoria:false,
  segundosCombate:0,flechas:0,pocoes:0,habilidades:{},encontros:0};
const store={getItem:()=>bruto,setItem:(_,x)=>{bruto=x;}};
if(retomar){
  const dados=JSON.parse(fs.readFileSync(retomar));
  assert.equal(dados.rel.mundo,+seed);
  assert.equal(dados.rel.classe??'guerreiro',classe);
  assert.equal(dados.rel.classe?dados.rel.perfil:'equilibrado',perfil);
  dados.rel={...rel,...dados.rel,classe,perfil};
  ({bruto,rng,rel}=dados);
  rel.final=fim;
}
const comportamento=process.argv[9],ajustes=process.argv[10];
assert.ok(!retomar||!(comportamento||ajustes||rel.experimento||rel.comportamento||rel.municao),
  'Execute experimentos e comportamentos desde o início');
if(ajustes)rel.experimento=require('./experimento.cjs').aplicar(JSON.parse(ajustes));
if(comportamento)build.comportamento=require('./comportamento.cjs')(comportamento,+seed,rel);
const s=retomar?E.carregar('teste',store):E.novo();
if(!retomar)s.adv.world=s.village.treeSeed=+seed;
const a=s.adv,v=s.village;
const variante=process.argv[8];
if(variante){
  assert.ok(classe==='arqueiro'&&!retomar,'Experimento requer arqueiro e partida nova');
  build.municao=require('./flechas.cjs')(variante,rel);
}
const log=t=>fs.appendFileSync(arquivo('diario.txt'),s.day+' · '+a.floor+' · '+t+'\n');
const viradas=process.env.PROTO_VIRADAS==='1'?require('./viradas.cjs')(s,arquivo,()=>rng,n=>{rng=n;}):null;
const agir=k=>viradas&&(/^(integrate:|confirmEnding)/.test(k))?viradas(k,q=>A.act(q,'av:'+k)):A.act(s,'av:'+k);
const piso=()=>a.visited[a.run+'-'+a.floor];
const pos=p=>{s.x=p.x;s.y=p.y;};
const ativas=()=>AldeiaDados.story.filter(q=>!v.quests[q.id]?.done);
function salvar(nome){
  assert.ok(E.salvar(s,'teste',store),'Falha ao salvar');
  fs.writeFileSync(arquivo(nome+'.json'),JSON.stringify({rng,bruto,rel}));
}
function superficie(){
  if(a.dead){
    rel.derrotas++;
    log(agir('respawn'));log(agir('recoverPaid'));
    assert.ok(a.right,'Sem equipamento após resgate');
  }
  if(s.scene==='cave'){
    pos(P.patamar('ascent'));agir('surface');
    assert.equal(s.scene,'farm');
  }
  if(a.carried.length){
    s.scene='town';
    for(const id of [...a.carried])log(agir('integrate:'+id));
  }
  s.scene='farm';s.house=null;
}
function dormir(){
  const d=s.day;
  V.act(s,'v:bed:sleep');
  assert.equal(s.day,d+1,'Descanso bloqueado');
}
function visitar(){
  if(s.hour>=18)dormir();
  if(s.hour<11)E.tempo(s,11-s.hour);
  const q=historia(s,log,viradas);
  if(q.id==='mq_act1_02_registros_perdidos'&&!v.quests[q.id]?.spoken){
    V.advanceHours(s,20-s.hour);historia(s,log,viradas);dormir();
  }
}
function entrar(){
  s.scene='cave';A.arrive(s,P.patamar('ascent'));
}
function recuperar(){
  const destino=a.floor;
  // O sono restaura a fase atual do Ancião. Recupere vigor na superfície
  // e conjure Cura Menor ali, pois o andar 100 bloqueia a cura.
  if(destino===100&&!a.dead&&piso().enemies.some(e=>e.elderPhase&&e.hp>0)){
    superficie();
    if(a.durability[a.right]<10||build.ramo==='D'&&!(s.bag.item_ammo_arrow_wood>=12))preparar(s,log);
    for(let n=0;n<10;n++){
      for(let i=0;i<800&&(s.energy<A.limits(s).energy-1||s.mana<30||a.cooldowns.spell_minor_heal>a.clock);i++)A.tick(s,.1);
      if(s.hp>=A.limits(s).hp*.85&&a.durability[a.right]>=3&&(build.ramo!=='D'||s.bag.item_ammo_arrow_wood>=12)){entrar();return;}
      agir('spell:spell_minor_heal');
      for(let i=0;i<4;i++)A.tick(s,.1);
      agir('cast');
      for(let i=0;i<18;i++)A.tick(s,.1);
      if(a.dead)break;
    }
  }
  superficie();dormir();
  if(s.gold<200)financiar(s,1200,log);
  preparar(s,log);entrar();
  if(a.floor!==destino){
    const marco=Math.max(...a.checkpoints.filter(n=>n<=destino));
    if(marco>1)log(agir('check:'+marco));
  }
}
function interagir(){
  const q=ativas()[0];
  if(!q||!v.quests[q.id])return;
  pos(P.patamar('ascent'));
  const ouvir=V.actions(s,'ascent').find(x=>x.id.includes(':audience:')&&!x.disabled);
  if(ouvir)log(V.act(s,ouvir.id));
  if(q.id==='mq_act4_01_litany_complete'&&(s.bag.item_quest_litany_verse||0)<3){
    const bau=piso().sites?.find(p=>p.kind==='treasure');
    if(bau){
      pos(bau);
      if(V.actions(s,'caveChest').some(x=>x.id==='v:caveChest:verse'&&!x.disabled))
        log(V.act(s,'v:caveChest:verse'));
    }
  }
}
function audiencias(){
  const q=ativas()[0];
  if(!q||!['npc_vaelrion','npc_nymirian'].includes(q.talk)||v.quests[q.id]?.spoken||
      !a.checkpoints.includes(q.depth)||a.floor<q.depth)return;
  const volta=a.floor;
  entrar();
  if(volta!==q.depth)log(agir('check:'+q.depth));
  interagir();
  if(a.floor!==volta){
    const marco=Math.max(...a.checkpoints.filter(n=>n<=volta));
    if(a.floor!==marco)log(agir('check:'+marco));
    while(a.floor<volta){
      const anterior=a.floor;
      log(agir('down'));
      if(anterior===a.floor)break;
    }
  }
  superficie();visitar();
}
// Se o portão travar por falta de cristais, volte a um marco conhecido
// com objetos intactos e use a mesma coleta da primeira expedição.
function buscarCristais(){
  const item='item_material_arcane_crystal',volta=a.floor;
  if(ativas()[0]?.id!=='mq_act2_03_song_below'||(s.bag[item]||0)>=6)return;
  const marco=a.checkpoints.find(n=>{
    const f=a.visited[a.run+'-'+n];
    return n<volta&&[2,6].includes(f?.biomeBand)&&f.sites.some(p=>p.kind==='breakable'&&p.hp>0);
  });
  if(!marco)return;
  log(agir('check:'+marco));
  if(a.floor!==marco)return;
  for(let i=0;i<18&&!a.dead&&(s.bag[item]||0)<6;i++){
    for(let j=0;j<30&&!a.dead;j++)A.tick(s,.1);
    if(!a.dead)require('./minerais.cjs')(s,log,build);
  }
  if(a.dead){recuperar();return;}
  log(agir('check:'+Math.max(...a.checkpoints.filter(n=>n<=volta))));
  while(a.floor<volta){
    const anterior=a.floor;
    log(agir('down'));
    if(anterior===a.floor)break;
  }
}
function explorar(){
  const tentativas=new Map();
  for(let n=0;n<180;n++){
    const inimigos=piso().enemies.filter(e=>e.hp>0&&!e.sealed&&!e.hidden&&!e.neutral);
    const servo=e=>e.type.endsWith('_thrall');
    const salvarServo=ativas()[0]?.id==='mq_act3_02_thrall_mercy'&&(v.quests.mq_act3_02_thrall_mercy?.freed||0)<3;
    const pedra='item_material_stabilized_blackstone';
    const precisaPedra=a.floor>=90&&!v.quests.mq_act4_03_vel_karaum?.done&&(s.bag[pedra]||0)<2;
    const alvo=(salvarServo&&inimigos.find(servo))||
      (precisaPedra&&inimigos.find(e=>AventuraDados.enemies[e.type]?.drop===pedra&&(tentativas.get(e)||0)<3))||
      inimigos.find(e=>!e.boss&&!servo(e)&&(tentativas.get(e)||0)<2 &&
        s.level<Math.max(4,A.recommendedLevel(a.floor)-1) && (n<25||a.floor===100))||
      inimigos.find(e=>e.boss);
    if(!alvo)return;
    treinar(s,build);
    if(s.hp<A.limits(s).hp*build.iniciar||s.energy<18||a.durability[a.right]<3||
      build.ramo==='D'&&!(s.bag.item_ammo_arrow_wood>=8)){
      recuperar();continue;
    }
    assert.equal(a.right,build.arma);
    const antes=alvo.hp, inicio=a.clock, flechas=s.bag.item_ammo_arrow_wood||0;
    const combate=()=>lutar(s,alvo,log,build,rel);
    const ganhou=build.municao?build.municao.medir(s,combate):combate();
    rel.encontros++;
    rel.segundosCombate=+(rel.segundosCombate+a.clock-inicio).toFixed(2);
    rel.flechas+=Math.max(0,flechas-((a.dead?a.corpse.items:s.bag).item_ammo_arrow_wood||0));
    if(!ganhou||a.dead){
      const falhas=alvo.hp<antes?0:(tentativas.get(alvo)||0)+1;
      tentativas.set(alvo,falhas);
      log('Recuo '+alvo.type+' '+antes+' -> '+alvo.hp+' PV '+s.hp+' vigor '+s.energy);
      if(falhas>=5)throw Error('Sem progresso contra '+alvo.type);
      rel.recuos++;recuperar();
    }else if(alvo.boss)log('Vitória '+alvo.type);
  }
  throw Error('Limite de encontros');
}
function jornada(){
  if(!retomar){
    financiar(s,3600,log);
    visitar();preparar(s,log);
    salvar('inicio');
  }
  if(s.scene!=='cave')entrar();
  let travado=0;
  for(let turno=0;turno<350;turno++){
    const andar=a.floor;
    if(travado)buscarCristais();
    interagir();explorar();
    if(a.floor!==andar)continue;
    interagir();
    require('./minerais.cjs')(s,log,build);
    if(a.carried.length||andar%5===0||travado||[19,49,74,79,94,101].includes(andar)){
      superficie();
      if(andar===101&&a.fragments.includes('hope')&&!a.ending){
        s.scene='town';log(agir('ending:'+fim));log(agir('confirmEnding'));s.scene='farm';
      }
      visitar();
      audiencias();
      const etapa=ritmo.stages.findIndex(row=>row[0]===andar+1);
      if(etapa>=0)while(ritmo.wait(s,etapa))dormir();
      if(s.gold<500)financiar(s,1800,log);
      require('./minerais.cjs')(s,log,build);
      preparar(s,log);
      const marco={andar,dia:s.day,nivel:s.level,ouro:s.gold,proxima:ativas()[0]?.id,segundosCombate:rel.segundosCombate,recuos:rel.recuos,arma:a.right};
      console.log(Object.values(marco).join(' '));rel.marcos.push(marco);
      if(!travado)salvar('marco');
      if(andar===95&&!travado)salvar('antes-do-dragao');
      if(andar===101&&a.ending===fim&&!ativas().length){
        salvar('final');
        const salvo=E.carregar('teste',store);
        rel.persistencia=require('./conclusao.cjs')(salvo,fim);
        assert.equal(salvo.adv.right,build.arma);
        assert.deepEqual(salvo.village.friend,v.friend);
        return;
      }
      entrar();
    }
    pos(P.patamar('descent'));
    const motivo=agir('down');
    if(a.floor===andar){
      log(motivo);
      if(++travado>4)throw Error(motivo+' · '+ativas()[0]?.id);
      superficie();dormir();entrar();
    }else travado=0;
  }
  throw Error('Excedeu o limite da jornada');
}
try{jornada();rel.vitoria=true;rel.fim='Fonte · '+fim;}
catch(e){rel.fim=e.message;console.error(e.stack);process.exitCode=1;}
finally{
  Object.assign(rel,{andar:a.floor,dia:s.day,ouro:s.gold,nivel:s.level,arma:a.right,
    abates:Object.values(a.kills).reduce((n,k)=>n+k,0),fragmentos:a.fragments,
    missoes:AldeiaDados.story.length-ativas().length,amizades:v.friend,pendencia:ativas()[0]?.id});
  fs.writeFileSync(arquivo('resultado.json'),JSON.stringify(rel,null,2));
}
