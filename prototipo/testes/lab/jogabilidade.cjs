'use strict';
// Observação dos roteiros existentes, sem alterar as decisões de cada piloto.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [dir,modo]=process.argv.slice(2);
assert.ok(dir&&['inicio','integrado','prata','virada','resumo'].includes(modo));
const seeds=[192,441],profiles=['misto','explorador','altruista','oportunista'];
const read=f=>JSON.parse(fs.readFileSync(path.join(dir,f),'utf8'));
const write=(f,data)=>fs.writeFileSync(path.join(dir,f),JSON.stringify(data,null,2)+'\n',{flag:'wx'});
if(modo!=='resumo'){
  const week=require('../semana-perfis.cjs');
  fs.mkdirSync(dir,{recursive:true});
  if(modo==='virada'){
    for(const mundo of seeds){
      let removidas=0;
      const ano=require('../temporada-fazenda.cjs')({dias:112,rota:'base',semente:'crystal_berry',reservarTrato:true,
        antes(s,row,act){
          if(row.dia===1)s.adv.world=mundo;
          if(row.dia!==30)return;
          for(let i=0;i<s.village.plots.length;i++){
            assert.ok(Aldeia.dormant(s,i));
            assert.match(Aldeia.info(s,'plots').join(' '),/remova para replantar/);
            act('plots:clear');removidas++;
            assert.ok(!Aldeia.dormant(s,i));
            act('plots:next');
          }
        }
      });
      assert.equal(removidas,10);
      assert.equal(ano.ouro,9425);
    }
    for(const [i,[floor,,,prior]] of RitmoCampanha.stages.entries()){
      const s=Estado.novo(),v=s.village;
      s.day=28*(i+1);s.adv.floor=floor-1;
      for(const q of AldeiaDados.story){
        v.quests[q.id]={done:true,finishedDay:1};
        if(q.id===(floor===75?'mq_act3_04_warden_of_silence':prior))break;
      }
      const aviso=RitmoCampanha.block(s,floor);
      assert.ok(aviso.includes(RitmoCampanha.suggestion(s,i)),aviso);
      s.day++;
      assert.equal(RitmoCampanha.block(s,floor),'');
      console.log(aviso);
    }
    process.exit(0);
  }
  if(modo==='prata'){
    const {save,...run}=week(441,'misto','minerar',56,true);
    assert.deepEqual(run.days.slice(0,42),read('integrado-441-misto-minerar.json').days);
    write('prata.json',run);
    console.log(run.final.main,run.final.peak);
    process.exit(0);
  }
  for(const seed of seeds)for(const perfil of profiles){
    for(const variante of perfil==='misto'?['normal','minerar']:['normal']){
      const {save,...run}=week(seed,perfil,variante,42,modo==='integrado');
      assert.ok(save&&run.days.length===42&&run.final.day===43);
      write([...(modo==='inicio'?[]:[modo]),seed,perfil,variante].join('-')+'.json',run);
      console.log(seed,perfil,variante,run.final.peak,run.final.main,run.final.gold,run.final.ko);
    }
  }
  process.exit(0);
}
const sum=(rows,fn)=>rows.reduce((a,x)=>a+fn(x),0);
const counts=keys=>Object.fromEntries([...new Set(keys)].map(k=>[k,keys.filter(x=>x===k).length]));
function opening(r){
  const {days,final:f}=r,actions=days.flatMap(d=>d.actions);
  const first=fn=>days.find(fn)?.d??null;
  const n=id=>actions.filter(a=>a[1]===id).length;
  return {semente:r.seed,perfil:r.profile,modo:r.mode,ouro:f.gold,nivel:f.level,missoes:f.main,pedidos:f.requests.length,
    diasDeMina:n('entrar'),diasDeRega:days.filter(d=>d.actions.some(a=>a[1]==='plots:water')).length,
    conversas:n('residents:talk'),reparos:n('reparo'),custoReparos:-sum(actions.filter(a=>a[1]==='reparo'),a=>a[3]),
    creditoNoturno:sum(days,d=>d.wake.gold-d.end.gold),recuos:f.retreats,derrotas:f.ko,pico:f.peak,
    agua:first(d=>d.end.water),chegou19:first(d=>d.end.peak>=19),ultimaMissao:first(d=>d.end.main===f.main),
    avisos:counts(actions.filter(a=>a[1]==='descer'&&/Conclua|estação|dias/i.test(a[2])).map(a=>a[2])),
    avisosCalendario:actions.filter(a=>a[1]==='descer'&&/dias restantes/.test(a[2])).length,
    cenas:actions.filter(a=>a[1]==='cena').map(a=>a[2])};
}
const rotinas=[];
for(const seed of seeds)for(const p of profiles)for(const mode of p==='misto'?['normal','minerar']:['normal']){
  const id=[seed,p,mode].join('-')+'.json';
  const before=read(id),after=read('integrado-'+id);
  assert.deepEqual(before.initial,after.initial);
  rotinas.push({controle:opening(before),comCenas:opening(after)});
}
const campanhas=seeds.map(seed=>{
  const pasta='livre/'+seed+'/';
  const r=read(pasta+'resultado.json'),log=read(pasta+'trilha.json');
  const ref=require('../../evidencia/game-lab/descoberta-23c.json').rotas.find(x=>x.mundo===seed);
  const lutas=log.filter(x=>x.tipo==='combate'),recuos=lutas.filter(x=>x.motivo);
  assert.equal(lutas.length,r.encontros);
  assert.equal(recuos.length,r.recuos);
  assert.deepEqual(counts(recuos.map(x=>x.motivo)),r.diagnostico.motivos);
  assert.ok(r.vitoria&&r.missoes===21&&r.andar===101);
  assert.deepEqual([r.dia,r.descoberta.final],[ref.dia,ref.final]);
  const trechos=[[1,19],[20,49],[50,69],[70,83],[84,86],[87,90],[91,99],[100,101]].map(([de,ate])=>{
    const local=log.filter(x=>x.andar>=de&&x.andar<=ate);
    const fights=local.filter(x=>x.tipo==='combate'),back=fights.filter(x=>x.motivo);
    const prep=local.filter(x=>x.tipo==='preparo');
    return {de,ate,lutas:fights.length,recuos:back.length,motivos:counts(back.map(x=>x.motivo)),
      abaixoDeDois:back.filter(x=>x.vigorFim<2).length,chefes:back.filter(x=>x.chefe).length,
      alvos:counts(back.map(x=>x.alvo)),pocoes:sum(fights,x=>x.doses),segundos:Math.round(sum(fights,x=>x.segundos)),
      preparos:prep.length,saldoPreparo:sum(prep,x=>x.saldo)};
  });
  return {semente:seed,classe:r.classe,perfil:r.perfil,dia:r.dia,final:r.descoberta.final,missoes:r.missoes,
    lutas:r.encontros,recuos:r.recuos,motivos:r.diagnostico.motivos,derrotas:r.derrotas,nivel:r.nivel,ouro:r.ouro,
    cultivo:log.filter(x=>x.tipo==='cultivo'),marcos:r.marcos.map(({andar,dia,nivel,ouro,arma})=>({andar,dia,nivel,ouro,arma})),trechos};
});
const rural=read('rural.json');
assert.ok(rural.resultados.length===6&&rural.resultados.every(x=>x.dias===112&&x.ouro===100+x.remessa-x.custos));
const prata=read('prata.json');
assert.deepEqual(prata.days.slice(0,42),read('integrado-441-misto-minerar.json').days);
const descoberta=read('descoberta.json');
for(const c of campanhas){
  const fim=descoberta.rotas.find(x=>x.mundo===c.semente);
  assert.ok(fim.terminou&&fim.pos);
  c.pos=fim.pos.dia;c.registros=fim.lidos.length;c.pip=fim.pip;
}
for(const mod of ['aldeia','mochila','aventura','marcas','estado'])require('../../'+mod);
const rotacao=seeds.map(mundo=>{
  let removidas=0;
  const x=require('../temporada-fazenda.cjs')({rota:'base',semente:'crystal_berry',dias:112,reservarTrato:true,
    antes(s,row,act){
      if(row.dia===1)s.adv.world=mundo;
      if(row.dia!==30)return;
      for(let i=0;i<s.village.plots.length;i++){
        if(Aldeia.actions(s,'plots').some(o=>o.id==='v:plots:clear'&&!o.disabled)){
          act('plots:clear');removidas++;
        }
        act('plots:next');
      }
    }
  });
  const base=rural.resultados.find(r=>r.mundo===mundo&&r.perfil==='comerciante');
  assert.equal(x.diario[27].fechamento,base.porEstacao[0]);
  assert.equal(x.ouro,100+x.totais.remessa-x.totais.custos);
  return {mundo,removidas,antes:x.diario[28].fechamento,porEstacao:x.diario.filter(d=>!(d.dia%28)).map(d=>d.fechamento),ouro:x.ouro};
});
write('auditoria-jogabilidade-24.json',{node:process.version,rotinas,campanhas,rural:rural.resultados,rotacao,extensaoPrata:opening(prata)});
