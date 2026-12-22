const fs=require('node:fs'),assert=require('node:assert/strict');
require('./validar-trajetorias.cjs');
const root='Library/EstilosGurd/',out='prototipo/evidencia/dupla/';
const rows=['ator,arma,direcao,ataque,amplitudeOriginal,amplitudeAtual'];
for(const [folder,actor,j,len] of [['dupla-luta','Gurd',2,32],['dupla-machado','Gurd',2,38],['estilo-luta','Brumdar',3,32]]){
 const log=JSON.parse(fs.readFileSync(root+folder+'/log.json'));
 for(const dir of ['up','upright','upleft','right','downright','down','downleft','left']){
  for(const action of ['light','heavy']){
   const samples=log.filter(r=>r[3]===dir&&r[4][j][0]===action);
   assert.equal(samples.length,action==='light'?24:44);
   function diameter(col){
    const tips=samples.map(r=>{
      const a=r[4][col];
      return [0,1].map(k=>a[6][1][0][k]+(len+(a[12]||0))*a[9][k]);
    });
    return Math.max(...tips.flatMap(([x,y])=>tips.map(([u,v])=>Math.hypot(x-u,y-v))));
   }
   const original=diameter(5-j),current=diameter(j);
   const id=samples[0][4][j][4];
   rows.push([actor,id,dir,action,original.toFixed(2),current.toFixed(2)].join(','));
   // A referência inclui a guarda invertida. Manter a comparação no CSV,
   // medindo também o curso útil e o lado da arma em cada quadro do filme.
   if(actor==='Brumdar'||dir.startsWith('up')){
     const floor=len*.95;
     assert(current>=floor,[actor,id,dir,action,current,floor].join(' '));
   }
   const side=dir.includes('right')?1:dir.includes('left')?-1:0;
   if(side)for(const r of samples){
     const pose=r[4][j];
     assert(side*pose[9][0]>0,actor+' '+dir+' cabo invertido '+pose[1]);
   }
  }
 }
}
const arms=JSON.parse(fs.readFileSync(root+'estilo-luta/arco.json'));
assert.equal(new Set(arms.map(r=>r.dir+'/'+r.i)).size,544);
for(const r of arms)assert(r.bow>=75&&r.string>=10,JSON.stringify(r));
fs.writeFileSync(out+'amplitude.csv',rows.join('\n')+'\n');
fs.writeFileSync(out+'arco.csv',['dir,i,action,bow,string',...arms.map(r=>Object.values(r).join(','))].join('\n')+'\n');
console.log(rows.length-1,'golpes medidos,',arms.length,'quadros de arco');
