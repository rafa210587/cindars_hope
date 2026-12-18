'use strict';
// Quadros WebP do próprio Canvas, sem ferramenta externa ou aceleração do jogo.
function animacao(frames,w,h,ms){
 const le=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b};
 const u24=n=>le(n).subarray(0,3);
 const chunk=(name,b)=>Buffer.concat([Buffer.from(name),le(b.length),b,Buffer.alloc(b.length%2)]);
 const content=Buffer.concat([Buffer.from('WEBP'),
   chunk('VP8X',Buffer.concat([le(2),u24(w-1),u24(h-1)])),
   chunk('ANIM',Buffer.alloc(6)),
   ...frames.map(data=>{
     const b=Buffer.from(data,'base64');
     let offset=12;
     while(offset<b.length&&!['VP8 ','VP8L'].includes(b.toString('ascii',offset,offset+4))){
       const n=b.readUInt32LE(offset+4);
       offset+=8+n+n%2;
     }
     if(offset>=b.length)throw Error('Quadro WebP ausente');
     return chunk('ANMF',Buffer.concat([Buffer.alloc(6),u24(w-1),u24(h-1),u24(ms),Buffer.from([2]),b.subarray(offset)]));
   })]);
 return chunk('RIFF',content);
}
module.exports=animacao;
