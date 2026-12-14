'use strict';
const fs=require('node:fs'),path=require('node:path');
const E=require('../estado'),A=require('../aventura'),P=require('../piso-caverna');
require('../aldeia');require('../mochila');
const {source}=require('./minis-r23.cjs'),dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r25/duelos');
const round=n=>Math.round(n*1000)/1000;
function summarize(row){
  const steps=row.steps,first=steps[0],last=steps.at(-1),timeline=steps.map(s=>({...s,order:0}));
  const hits=row.commands.filter(c=>c.cmd==='av:light'&&c.after.foe<c.before.foe);
  for(const c of row.commands)timeline.push({...c.before,order:1},{...c.after,order:2});
  timeline.sort((a,b)=>a.t-b.t||a.order-b.order);
  let uptime=0,readyInRange=0;
  for(let i=1;i<timeline.length;i++){
    const previous=timeline[i-1],dt=timeline[i].t-previous.t;
    if(previous.contact){uptime+=dt;if(previous.remaining<=0)readyInRange+=dt;}
  }
  return {formacao:row.ranks,arma:row.kit,alcancePx:row.cfg.stats.reach,recargaFicha:row.cfg.stats.attackCooldown,
    segundos:round(last.t-first.t),emAlcance:round(uptime),percentualEmAlcance:round(100*uptime/(last.t-first.t)),prontoEmAlcance:round(readyInRange),
    primeiroAcerto:hits.length?round(hits[0].before.t-first.t):null,acertos:hits.length,dano:hits.reduce((n,c)=>n+c.before.foe-c.after.foe,0),
    recuperacaoReal:hits.length>1?round((hits.at(-1).before.t-hits[0].before.t)/(hits.length-1)):null,
    comandoDuranteRecarga:row.commands.filter(c=>c.ret?.startsWith('Recarga')&&c.cmd==='av:light').length,
    hpFim:last.hp,foeFim:last.foe,esquivas:row.commands.filter(c=>c.cmd==='av:dodge'&&c.ret.startsWith('Esquiva.')).map(c=>{
      const regained=timeline.find(s=>s.t>c.after.t&&s.contact),nextHit=hits.find(h=>h.before.t>c.after.t);
      return {quando:round(c.before.t-first.t),antes:round(c.before.dist),depois:round(c.after.dist),deslocamento:round(Math.hypot((c.after.x-c.before.x)*3072,(c.after.y-c.before.y)*2048)),
        voltaAoAlcance:c.after.contact?0:regained?round(regained.t-c.after.t):null,proximoAcerto:nextHit?round(nextHit.before.t-c.after.t):null};
    })};
}
function compareAttributes(kit,attr){
  const s=E.carregar('teste',{getItem:()=>source});s.scene='cave';s.adv.floor=70;A.view(s);
  const a=s.adv,f=a.visited[a.run+'-70'],e=f.enemies.find(o=>o.type==='enemy_draconic_guardian');a.target=e.id;
  a.right=kit==='arco'?'weapon_bow_meteoric':'weapon_sword_steel';
  for(let i=0;attr&&i<32;i++)A.act(s,'av:attribute:'+attr);
  // Posição comum de contato. Cada prova parte da mesma sequência de crítico da cópia.
  const pos=Array.from({length:16},(_,i)=>({x:e.x+Math.cos(i*Math.PI/8)*32/3072,y:e.y+Math.sin(i*Math.PI/8)*32/2048}))
    .find(p=>P.clear(p.x,p.y,f.nodes)&&A.sight(s,p,e)&&f.enemies.every(o=>!o.hp||P.separado(p,o)));
  Object.assign(s,pos);const stat=Object.fromEntries(A.stats(s).map(r=>[r.id,r.value])),hp=e.hp;
  return {kit,investido:attr||'nenhum',pontos:attr?32:0,alcance:stat.reach,recarga:stat.attackCooldown,danoFicha:stat.lightDamage,retorno:A.act(s,'av:light'),danoNoGuardiao:hp-e.hp};
}
const phases=process.argv.slice(2);if(!phases.length)phases.push('matriz');
for(const phase of phases){
  const rows=JSON.parse(fs.readFileSync(path.join(dir,phase+'.json'),'utf8')),summary=rows.map(summarize);
  const sameFloor=rows.every(r=>JSON.stringify(r.cfg.roster)===JSON.stringify(rows[0].cfg.roster)&&JSON.stringify(r.cfg.pos)===JSON.stringify(rows[0].cfg.pos));
  if(!sameFloor)throw Error('Layout ou posição inicial diferente');
  fs.writeFileSync(path.join(dir,phase+'-medidas.json'),JSON.stringify(summary,null,2));
  console.table(summary.map(({formacao,arma,segundos,emAlcance,acertos,dano,recuperacaoReal,esquivas})=>({formacao,arma,segundos,emAlcance,acertos,dano,recuperacaoReal,retorno:esquivas.map(d=>d.voltaAoAlcance).join('/')})));
}
const attr=['espada','arco'].flatMap(k=>[null,'strength','dexterity','breath'].map(a=>compareAttributes(k,a)));
fs.writeFileSync(path.join(dir,'atributos-isolados.json'),JSON.stringify(attr,null,2));console.table(attr);
