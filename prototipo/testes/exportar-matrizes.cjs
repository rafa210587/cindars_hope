'use strict';
const fs=require('node:fs'),path=require('node:path'),data=require('../aventura-dados');
const root=path.resolve(__dirname,'../../Assets/_Game/Data/Enemies');
function read(dir){
 return fs.readdirSync(path.join(root,dir)).filter(file=>file.endsWith('.asset')).sort()
   .map(file=>fs.readFileSync(path.join(root,dir,file),'utf8'));
}
function build(){
 const types=['physical','fire','ice','poison','shock','arcane','true'];
 const profiles={},species={};
 for(const src of read('VulnerabilityProfiles')){
   const key=src.match(/VulnerabilityProfileId: vulnmatrix_(\w+)/)?.[1];if(!key)continue;
   const values={};
   for(const [,type,v] of src.matchAll(/DamageType: (\d+)\s+Multiplier: ([\d.]+)/g))values[types[type]]=Number(v);
   for(const [,status,v] of src.matchAll(/StatusId: (\w+)\s+DurationMultiplier: ([\d.]+)/g))values[status]=Number(v);
   profiles[key]=values;
 }
 for(const src of [...read('Canonical'),...read('Roster')]){
   const id=src.match(/enemyId: (\w+)/)?.[1],key=src.match(/VulnerabilityMatrixProfileId: vulnmatrix_(\w+)/)?.[1];
   if(!data.enemies[id]||!key)continue;
   if(!profiles[key])throw Error(key);
   species[id]=key;
 }
 return {profiles,species};
}
if(require.main===module){
 const out=build();
 fs.writeFileSync(path.join(__dirname,'../matrizes-inimigos.js'),'// Gerado por testes/exportar-matrizes.cjs\nglobalThis.MatrizesInimigos='+JSON.stringify(out,null,2)+';\nif(typeof module!=="undefined")module.exports=globalThis.MatrizesInimigos;\n');
 console.log(Object.keys(out.species).length,Object.keys(data.enemies).filter(id=>!out.species[id]));
}
module.exports=build;
