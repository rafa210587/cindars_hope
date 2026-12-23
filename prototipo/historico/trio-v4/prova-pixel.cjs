const fs=require('node:fs'),z=require('node:zlib'),render=require('./desenho-pixel.cjs')();
function png(path,w,h,arr){
 const u=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b};
 function chunk(type,b){const a=Buffer.concat([Buffer.from(type),b]);return Buffer.concat([u(b.length),a,u(z.crc32(a))])}
 const bytes=Buffer.from(arr.buffer),raw=Buffer.alloc(h*(4*w+1));
 for(let y=0;y<h;y++)bytes.copy(raw,y*(4*w+1)+1,y*4*w,(y+1)*4*w);
 fs.writeFileSync(path,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u(w),u(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',z.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]));
}
const full=process.argv.includes('--gerar'),dest='prototipo/arte/trio-pixel/';
if(full)fs.mkdirSync(dest,{recursive:true});
const panel=new Uint32Array(1280*480).fill(0xff433f38);
for(let i=0;i<3;i++){
 if(i===1&&process.argv.includes('--dupla'))continue;
 let box=[160,160,0,0];
 for(let r=0;r<(i===2?6:7);r++){
   const sheet=new Uint32Array(2560*1280);
   for(let d=0;d<8;d++)for(let k=0;k<16;k++){
     const ix=[[1,2,2],[1,2,1],[1,2,0],[1,2,5],[4,6,1],[4,8,1],[i===2?5:6,8,1],[i===2?5:6,8,6]].findIndex(v=>v.join()===[r,k,d].join());
     if(!full&&ix<0)continue;
     let im;
     try{im=render(i,r,k,d)}catch(err){console.log(i,r,k,d);throw err}
     for(let y=0;y<160;y++){
       sheet.set(im.subarray(y*160,y*160+160),(d*160+y)*2560+k*160);
       for(let x=0;x<160;x++)if(im[y*160+x]){
         box[0]=Math.min(x,box[0]);box[1]=Math.min(y,box[1]);box[2]=Math.max(x,box[2]);box[3]=Math.max(y,box[3]);
         if(ix>=0)panel[(i*160+y)*1280+ix*160+x]=im[y*160+x];
       }
     }
   }
   if(full)png(dest+i+'-'+r+'.png',2560,1280,sheet);
 }
 console.log(i,box);
}
png('Library/prova-pixel.png',1280,480,panel);
