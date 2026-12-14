'use strict';
// PROTO_LOCAL_HTTP=1 PROTO_RECORTE_MATRIZ=1 node prototipo/testes/navegador.cjs
const fs=require('node:fs'),path=require('node:path');
module.exports=async({base,out,evaluate,assert,errors})=>{
  assert.ok(await evaluate('location.protocol==="http:"'),'A matriz requer o servidor HTTP local');
  const rows=[];
  for(const folder of ['arte/criaturas','arte-hd/arte/criaturas','retratos/feicoes','retratos']){
    const files=fs.readdirSync(path.join(base,folder)).filter(id=>/\.(webp|png)$/i.test(id));
    for(let i=0;i<files.length;i+=10){
      const batch=files.slice(i,i+10).map(id=>folder+'/'+id);
      const result=await evaluate(`(async()=>{
        const report=[],canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
        for(const file of ${JSON.stringify(batch)}){
          const img=new Image();img.src=file;await img.decode();
          const w=canvas.width=img.width,h=canvas.height=img.height;
          ctx.drawImage(img,0,0);const raw=ctx.getImageData(0,0,w,h).data;
          const config=file.startsWith('retratos/')?RetratosFeicoes.perfil:{};
          const {pixels,removed}=CriaturasAnimadas.limparFranjaRGBA(raw,w,h,config);
          let opaque=0,changed=0,edge=0;
          for(let p=3;p<raw.length;p+=4){
            if(raw[p])opaque++;
            if(raw[p]===pixels[p])continue;
            if(!raw[p]||pixels[p])throw Error('Alpha inválido em '+file);
            const pos=p>>2;
            if(pos%w===0||pos%w===w-1||pos<w||pos>=w*(h-1))edge++;
            changed++;
          }
          if(changed!==removed||changed>=opaque)throw Error('Perda de silhueta em '+file);
          report.push({file,w,h,opaque,changed,edge});
        }return report})()`);
      rows.push(...result);
    }
    const group=rows.filter(r=>path.posix.dirname(r.file)===folder);
    console.log(folder,group.length,'com ajustes',group.filter(r=>r.changed).length,'pixels',group.reduce((n,r)=>n+r.changed,0),'máximo',group.sort((a,b)=>b.changed/b.opaque-a.changed/a.opaque)[0]);
  }
  fs.writeFileSync(path.join(out,'refino-recortes.json'),JSON.stringify(rows,null,2));
  const sheet=await evaluate(`(async()=>{
    const canvas=document.createElement('canvas');canvas.width=720;canvas.height=828;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#192525';ctx.fillRect(0,0,720,828);ctx.font='bold 20px Georgia';ctx.fillStyle='#fae2b3';
    for(const [i,t] of ['Original','Recorte','HD original','HD recortado'].entries())ctx.fillText(t,22+180*i,34);
    for(const [row,id] of ['gnome_tinkerer','corrupted_orc_champion','frostshard_wisp','abyssal_hound'].entries()){
      for(const hd of [0,1]){
        const img=new Image();img.src=(hd?'arte-hd/':'')+'arte/criaturas/enemy_'+id+'.webp';await img.decode();
        const result=CriaturasAnimadas.limparImagem(img);
        for(const [i,source] of [img,result].entries())ctx.drawImage(source,0,0,80,80,10+360*hd+i*180,34+195*row,160,160);
      }
      ctx.font='16px sans-serif';ctx.fillText(id.replaceAll('_',' '),24,208+195*row);
    }return canvas.toDataURL('image/png').split(',')[1]})()`);
  fs.writeFileSync(path.join(out,'refino-monstros.png'),Buffer.from(sheet,'base64'));
  assert.ok(rows.some(r=>r.file.includes('renko_tres_sorrisos_neutral')&&r.changed>0));
  assert.deepEqual(errors,[]);
};
