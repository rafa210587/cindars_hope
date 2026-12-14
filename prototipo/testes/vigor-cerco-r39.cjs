'use strict';
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const retreat=require('./momento-retirada-r37.cjs');
const {heading}=require('./provisoes-retirada-r38.cjs');
const relative='campanha-45-r39/vigor';
const base=path.join(__dirname,'../evidencia/pos-correcoes'),out=path.join(base,relative);
const source='../campanha-45-r38/provisoes/esquiva/tres-preparo-3-comum.json';
const max=116;
function prepare(){
 fs.mkdirSync(out,{recursive:true});
 const original=fs.readFileSync(path.join(base,'campanha-45-r38/provisoes/esquiva/tres-preparo-3-comum.json'),'utf8');
 const low=JSON.parse(original),full=structuredClone(low);
 assert.ok(low.energy>=6&&low.energy<7);
 assert.equal(low.hp,90);
 full.energy=max;
 fs.writeFileSync(path.join(out,'vigor-natural.json'),original);
 fs.writeFileSync(path.join(out,'vigor-cheio-experimental.json'),JSON.stringify(full));
 const {energy,...rest}=full;
 assert.deepEqual(rest,(( {energy,...other})=>other)(low));
 fs.writeFileSync(path.join(out,'preparo.json'),JSON.stringify({source,sourceSha:crypto.createHash('sha256').update(original).digest('hex'),changedField:'energy',natural:low.energy,experimental:energy},null,2));
}
module.exports=tools=>{
 const mode=process.env.PROTO_VIGOR_R39;
 if(/^(anuncio|bloqueio)-[1-3]$/.test(mode))return retreat(tools,{mode,limit:3,out:relative+'/anuncio',source:relative+'/vigor-natural.json',startBlocked:true,escape:heading,signal:rend,react:mode.startsWith('anuncio')});
 assert.match(mode,/^(natural|cheio)-[1-3]$/);
 return retreat(tools,{mode,limit:3,out:relative,source:relative+'/'+(mode.startsWith('natural')?'vigor-natural':'vigor-cheio-experimental')+'.json',startBlocked:true,escape:heading});
};
function rend(){
 const s=w36.s,a=s.adv,f=a.visited['188-85'],threats=[];
 for(const e of f.enemies){
  const p=e.pending;
  if(e.hp<=0||p?.id!=='reaverPhaseRend'||!p.chargeWidth||!Aventura.sight(s,e,s))continue;
  const dx=(p.x-e.x)*3072,dy=(p.y-e.y)*2048,len=Math.hypot(dx,dy);
  if(!len)continue;
  const px=(s.x-e.x)*3072,py=(s.y-e.y)*2048;
  const forward=(px*dx+py*dy)/len,lateral=Math.abs(px*dy-py*dx)/len,remaining=p.at-a.clock;
  if(remaining<=.07||remaining>.7||forward<0||forward>len+24||lateral>p.chargeWidth)continue;
  threats.push({actor:e.id,id:p.id,t:a.clock,at:p.at,remaining,duration:p.duration,forward,length:len,lateral,width:p.chargeWidth,hero:[s.x,s.y],source:[e.x,e.y],target:[p.x,p.y]});
 }
 return threats.sort((l,r)=>l.at-r.at)[0]||null;
}
if(require.main===module)prepare();
