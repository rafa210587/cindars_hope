module.exports=async function(){
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})};
 const m=make(900,900),a=make(800,3200);
 m.fillStyle='#384962';m.fillRect(0,0,900,900);
 for(let i=0;i<4;i++){
 const im=new Image();im.src='evidencia/refino-13/poses-chefes/'+i+'.png';await im.decode();
 m.drawImage(im,i%2*450,(i>>1)*450,450,450);
 const w=im.width,h=im.height,src=make(w,h);src.drawImage(im,0,0);
 const pixels=src.getImageData(0,0,w,h),p=pixels.data;
 for(let j=3;j<p.length;j+=4)if(p[j]<96)p[j]=0;
 src.putImageData(pixels,0,0);
 a.imageSmoothingQuality='high';
 for(let r=0;r<5;r++)for(let c=0;c<5;c++){
   const x=Math.round(w*c/5),y=Math.round(h*(i===2?[0,90,179,267,345][r]/450:r/5)),right=Math.round(w*(c+1)/5),bottom=Math.round(h*(i===2?[90,179,267,345,450][r]/450:(r+1)/5));
   // Não importar fragmentos das linhas vizinhas nos limites da grade.
   const seen=new Set(),groups=[];
   for(let v=y;v<bottom;v++)for(let u=x;u<right;u++){
     const seed=v*w+u;
     if(!p[4*seed+3]||seen.has(seed))continue;
     const group=[seed];seen.add(seed);
     for(let n=0;n<group.length;n++){
       const point=group[n];
       for(const next of [point+1,point-1,point+w,point-w]){
         if(next%w<x||next%w>=right||next<y*w||next>=bottom*w||seen.has(next)||!p[4*next+3])continue;
         seen.add(next);group.push(next);
       }
     }
     groups.push(group);
   }
   groups.sort((a,b)=>b.length-a.length);
   for(const group of groups.slice(1)){
     if(group.length<35||group.some(j=>j%w===x||j%w===right-1||j<(y+1)*w||j>=(bottom-1)*w))
       for(const j of group)p[4*j+3]=0;
   }
   src.putImageData(pixels,0,0,x,y,right-x,bottom-y);
   let l=right,t=bottom,b=y,q=x;
   for(let v=y;v<bottom;v++)for(let u=x;u<right;u++)if(p[(v*w+u)*4+3]>165){
     l=Math.min(l,u);q=Math.max(q,u);t=Math.min(t,v);b=Math.max(b,v);
   }
   const H=[95,96,96,96][i]+(i===2&&c===3?12:i===2&&c===4?-9:i===3&&c===3?11:0);
   const W=Math.min(141,Math.round(H*(q-l+1)/(b-t+1)));
   const shift=(r>0&&r<4&&c===4&&i>=2?7:0);
   a.drawImage(src.canvas,l,t,q-l+1,b-t+1,160*c+Math.round(80-W/2)-shift,160*(i*5+r)+134-H,W,H);
 }
 }
 return {atlas:a.canvas.toDataURL().split(',')[1],map:m.canvas.toDataURL().split(',')[1]};
}
