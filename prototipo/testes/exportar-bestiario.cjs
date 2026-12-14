// Monta uma cópia portátil somente com as criaturas já integradas.
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'..'),read=file=>fs.readFileSync(path.join(base,file),'utf8');
const lots=require('../criaturas-lotes-iso'),iso=require('../criaturas-isometricas');
const {enemies,enemyActions}=require('../aventura-dados'),ids=[...iso.ids,...lots.ids];
function uri(file){return 'data:image/webp;base64,'+fs.readFileSync(path.join(base,file)).toString('base64')}
const sheets=Object.fromEntries(lots.ids.map(id=>[id,uri('arte/lotes-iso/'+lots.catalog[id][0]+'.webp')]));
const fixes=Object.fromEntries([...Object.keys(iso.fixGestures),...Object.keys(lots.fixGestures)].map(id=>[id,uri('arte/lotes-iso/fix-'+id+'.webp')]));
const html=read('bestiario-iso.html').replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 let js=read(file);
 if(file==='criaturas-isometricas.js'||file==='criaturas-lotes-iso.js'){
   js=js.replace('document.currentScript?.src','document.baseURI').replace(/image\.src=new URL\('arte\/lotes-iso\/fix-[^;]+;/,'image.src=fixLocal[id];');
   if(file==='criaturas-lotes-iso.js')js='const fixLocal='+JSON.stringify(fixes)+';\n'+js;
 }
 if(file==='aventura-dados.js')js='globalThis.AventuraDados='+JSON.stringify({enemies:Object.fromEntries(ids.map(id=>[id,enemies[id]])),enemyActions});
 if(file==='criaturas-lotes-iso.js')js='const atlasLocal='+JSON.stringify(sheets)+';\n'+js.replace('document.currentScript.src','document.baseURI').replace(/image\.src=new URL\([^;]+;/,'image.src=atlasLocal[id];');
 if(file==='criaturas-isometricas.js')js=js.replace(/atlas\.src=new URL\([^;]+;/,'atlas.src="'+uri('arte/isometricas.webp')+'";');
 if(file==='criaturas-isometricas.js')js=js.replace(/archer\.src=new URL\([^;]+;/,'archer.src="'+uri('arte/lotes-iso/archer.webp')+'";');
 return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
fs.writeFileSync(path.join(base,'evidencia/lotes-iso/Bestiario.html'),html);
console.log(ids.length,'criaturas,',Buffer.byteLength(html),'bytes');
