'use strict';
// Execute node prototipo/evidencia/playtest-integral/criaturas-reproduzir.cjs
const fs=require('node:fs'),path=require('node:path');
const D=require('../../aventura-dados.js'),A=require('../../aventura.js'),Estado=require('../../estado.js');
const out=__dirname,seeds=[713,1901,4621,7717,9901],records={},floors=[];
const csv=(name,rows)=>{
  const cols=Object.keys(rows[0]);
  const cell=v=>'"'+(Array.isArray(v)?v.join(' | '):String(v??'')).replaceAll('"','""')+'"';
  fs.writeFileSync(path.join(out,name),'\ufeff'+[cols,...rows.map(r=>cols.map(k=>r[k]))].map(row=>row.map(cell).join(';')).join('\r\n')+'\r\n');
};
for(const [id,e] of Object.entries(D.enemies)){
  records[id]={id,nome:e.name,classe:e.boss?'chefe':e.mini?'minichefe':e.elite?'elite':'comum',faixaCadastro:[e.min||'',e.max||''],banda:e.band,
    movimento:e.move,faccao:e.faction,hpCatalogo:e.hp,xpBase:e.xp,conjunto:e.actionset||'',acoesEquipadas:D.sets[e.actionset]?.actions||[],
    perfilBestiario:Object.hasOwn(D.bestiary,id),tabelaLoot:e.loot||'',dropBase:e.drop||'',individuosNaAmostra:0,andaresNaAmostra:new Set(),sementesNaAmostra:new Set()};
}
for(const seed of seeds){
  const s=Estado.novo();s.scene='cave';s.adv.world=seed;
  for(let n=1;n<=101;n++){
    s.adv.floor=n;A.view(s);const f=s.adv.visited['1-'+n],names=new Set();
    for(const e of f.enemies){
      records[e.type].individuosNaAmostra++;records[e.type].andaresNaAmostra.add(n);records[e.type].sementesNaAmostra.add(seed);names.add(e.type);
    }
    floors.push({semente:seed,andar:n,bioma:A.biomeName(n),total:f.enemies.length,especies:names.size,
      minichefes:[...names].filter(id=>D.enemies[id].mini),chefes:f.enemies.filter(e=>e.boss).map(e=>e.type+(e.sealed?' (selado)':''))});
    delete s.adv.visited['1-'+n];
  }
}
function diffs(a,b){return Object.entries(b).filter(([id,n])=>n>(a[id]||0)).map(([id,n])=>id+' ×'+(n-(a[id]||0)));}
for(const [id,r] of Object.entries(records)){
  r.andaresNaAmostra=[...r.andaresNaAmostra].sort((a,b)=>a-b);r.sementesNaAmostra=[...r.sementesNaAmostra];
  const s=Estado.novo(),random=Math.random;try{Math.random=()=>713/2147483647;A.preview(s,'enemies',id);}finally{Math.random=random;}
  const a=s.adv,f=a.visited['1-'+a.floor],e=f.enemies[0],startHP=e.hp,expected=Math.max(1,r.acoesEquipadas.length),events=[];
  // A bancada padroniza contato, remove bloqueadores e oferece PV para observar um ciclo completo.
  // Nenhuma dessas intervenções conta como progresso da campanha.
  f.terrain={formations:[]};f.nodes=[];f.trap=false;a.grace=0;s.hp=2000;
  for(let i=0;i<2000&&events.length<expected;i++){
    e.x=.5;e.y=.5;s.x=.505;s.y=.5;
    const before=e.uses||0,pending=e.pending,hp=s.hp;
    A.tick(s,.125);
    if((e.uses||0)>before)events.push({acao:pending?.id||'genérico',preparo:pending?.duration,perdaHP:hp-s.hp});
  }
  r.andarBancada=a.floor;r.pvEncontro=startHP;r.ataquesDisparados=events.map(v=>v.acao);
  r.preparosSegundos=events.map(v=>v.preparo?.toFixed(2));r.perdaPVNoTickDeImpacto=events.map(v=>v.perdaHP);r.invocados=f.enemies.slice(1).map(e=>e.type);
  const before={...s.bag},xp=s.xp,level=s.level,phases=new Set([e.phase]);let hits=0;
  while(!e.dead&&hits++<100){
    e.x=.5;e.y=.5;s.x=.505;s.y=.5;a.target=e.id;s.energy=100;a.clock+=1;
    A.act(s,'av:light');phases.add(e.phase);
  }
  r.derrotadaNaBancada=!!e.dead;r.golpesLevesAteMorrer=hits;r.fasesObservadas=[...phases];r.xpDiferencaSemSubida=s.level===level?s.xp-xp:'subiu de nível';r.saqueObservado=diffs(before,s.bag);r.fragmentoBancada=a.carried;
}
const rows=Object.values(records);
const direcao=fs.readFileSync(path.resolve(__dirname,'../../../docs/design/gameplay/cave/CAVE_BESTIARY_CATALOG_DIRECTION_v1.0.md'),'utf8').split(/\r?\n/);
const references=new Map();let ref=null,field='';
for(let i=0;i<direcao.length;i++){
  const line=direcao[i];
  if(/^#/.test(line)){
    const id=line.match(/^### .*?`((?:enemy|boss)_[a-z0-9_]+)`/)?.[1];
    ref=id?{linha:i+1}:null;field='';if(id)references.set(id,ref);
  }else if(ref){
    const tag=line.match(/^\*\*([^*]+?):\*\*\s*(.*)/);
    if(tag){field=tag[1];ref[field]=tag[2];}
    else if(field&&line.trim())ref[field]+=' '+line.trim();
    else field='';
  }
}
for(const r of rows){
  const ref=references.get(r.id);
  r.linhaDirecaoDeDesign=ref?.linha||'';
  r.ataquesOuMecanicaDoDesign=ref?.Ataques||ref?.['Mec�nica']||'';
  r.defesasOuJanelaDoDesign=ref?.Defesas||ref?.Janela||'';
  r.recompensaDoDesign=ref?.Drops||ref?.['Drops (first-kill)']||'';
  r.especiaisRapidos=r.acoesEquipadas.filter((id,i)=>/special/.test(id)&&+r.preparosSegundos[i]<.60);
  r.conjuntoProprioDisponivel=!!D.sets['actionset_'+r.id];
  r.revisar=[];
  if(r.classe==='minichefe')r.revisar.push('Habilitar encontro errante na faixa e comparar loot da campanha com o da bancada');
  if(!r.conjunto)r.revisar.push('Especificar ataques e contrajogo por fase para o chefe final');
  if(r.conjuntoProprioDisponivel&&r.conjunto!=='actionset_'+r.id)r.revisar.push('Conferir conjunto próprio atualmente sem uso por esta espécie');
  if(!r.perfilBestiario)r.revisar.push('Preencher ficha de conhecimento e demonstrar fraqueza real');
  const attacks=r.acoesEquipadas.map(k=>D.enemyActions[k]);
  if(attacks.some(x=>x?.kind===10&&x.extra>1))r.revisar.push('Respeitar quantidade de criaturas invocadas');
  if(attacks.some(x=>x?.projectiles>1))r.revisar.push('Validar trajetória e contato independentes de cada projétil');
  if(attacks.some(x=>[8,11].includes(x?.kind)&&x.combo>1))r.revisar.push('Resolver contatos do combo separadamente');
  if(attacks.some(x=>/corruption|fear|confusion|durability_stress/.test(x?.debuff||x?.statuses?.[0])))r.revisar.push('Implementar efeito de estado equipado ou corrigir descrição');
  if(!r.revisar.length)r.revisar.push('Validar janela de recuperação e leitura em combate coletivo');
}
csv('criaturas-catalogo.csv',rows);csv('chefes-encontros-por-andar.csv',floors);
const used=new Map();
for(const r of rows)for(const id of r.acoesEquipadas){if(!used.has(id))used.set(id,[]);used.get(id).push(r.id);}
const actionRows=Object.entries(D.enemyActions).map(([id,k])=>({id,nome:k.name,tipo:k.kind,elemento:k.element,preparoCatalogo:k.windup,recuperacaoCatalogo:k.recovery,
  intervaloCatalogo:k.cd,danoCatalogo:k.damage,alcanceCatalogo:k.range,status:k.statuses,projeteis:k.projectiles,quantidadeExtra:k.extra,invocacao:k.summon,
  raio:k.aoe,cura:k.heal,perigo:k.hazard,numeroDeEspeciesEquipadas:used.get(id)?.length||0,especiesEquipadas:used.get(id)||[]}));
csv('criaturas-ataques.csv',actionRows);
const summary={seeds,floors:floors.length,individuals:floors.reduce((n,r)=>n+r.total,0),distinct:rows.filter(r=>r.individuosNaAmostra).length,
  notSpawned:rows.filter(r=>!r.individuosNaAmostra).map(r=>r.id),killCount:rows.filter(r=>r.derrotadaNaBancada).length,
  missingActions:rows.filter(r=>r.ataquesDisparados.length!==Math.max(1,r.acoesEquipadas.length)).map(r=>r.id),
  active:used.size,unused:actionRows.length-used.size,elites:rows.filter(r=>r.classe==='elite').length,rankedCount:floors.filter(r=>r.chefes.length).length};
console.log(JSON.stringify(summary,null,2));

