module.exports=async function(n,prefix='poses'){
 const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:true})};
 const im=new Image();im.src='evidencia/amostra-10/'+prefix+n+'.png';await im.decode();
 const W=im.width,H=im.height,g=make(W,H);g.drawImage(im,0,0);
 const pixels=g.getImageData(0,0,W,H),p=pixels.data;
 // Algumas pranchas vêm com a transparência representada por cinza claro.
 // No empacotamento só o fundo neutro é descartado, sem atingir os tons da pelagem.
 if(prefix==='iso'&&p[3]>111&&Math.min(p[0],p[1],p[2])>155){
   for(let j=0;j<p.length;j+=4){
     const lo=Math.min(p[j],p[j+1],p[j+2]),hi=Math.max(p[j],p[j+1],p[j+2]);
     if(lo>155&&hi-lo<26)p[j+3]=0;
   }
 }
 const parts=[],label=new Uint32Array(W*H),queue=new Int32Array(W*H);
 for(let j=0;j<W*H;j++){
    if(label[j]||p[4*j+3]<112)continue;
    const id=parts.length+1;
    queue[0]=j;label[j]=id;let l=W,r=0,t=H,b=0,len=1;
    for(let m=0;m<len;m++){
      const z=queue[m],x=z%W,y=Math.floor(z/W);
      l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);
      for(let yy=Math.max(0,y-1);yy<=Math.min(H-1,y+1);yy++)for(let xx=Math.max(0,x-1);xx<=Math.min(W-1,x+1);xx++){
        const a=yy*W+xx;
        if(label[a]||p[4*a+3]<112)continue;
        label[a]=id;queue[len++]=a;
      }
    }
    parts.push({id,l,r,t,b,len,x:(l+r)/2,y:(t+b)/2});
 }
 const blobs=parts.filter(a=>a.len>W*H*.002).sort((a,b)=>a.y-b.y);
 const components=blobs.length,rows=[];
 for(const a of blobs){
   const row=rows.at(-1);
   if(!row||a.y-row[0].y>H*.095)rows.push([a]);else row.push(a);
 }
 const counts=rows.map(r=>r.length);
 const poses=rows.flatMap(row=>row.sort((a,b)=>a.x-b.x));
 const atlas=make(960,192*Math.max(1,Math.ceil(poses.length/5))),review=make(450,90*Math.max(1,Math.ceil(poses.length/5)));
 review.fillStyle='#263446';review.fillRect(0,0,450,review.canvas.height);
 const sizes=[];
 for(const [j,a] of poses.entries()){
   const {l,t,id}=a,w=a.r-l+1,h=a.b-t+1,cell=make(w,h),d=cell.createImageData(w,h);
   for(let y=0;y<h;y++)for(let x=0;x<w;x++){
     const z=(t+y)*W+l+x;
     if(label[z]!==id)continue;
     const k=4*(y*w+x);for(let c=0;c<4;c++)d.data[k+c]=p[4*z+c];
   }
   cell.putImageData(d,0,0);
   const scale=Math.min(1,188/Math.max(w,h)),dw=Math.round(w*scale),dh=Math.round(h*scale);
   atlas.imageSmoothingQuality='high';
   atlas.drawImage(cell.canvas,j%5*192,Math.floor(j/5)*192,dw,dh);
   const x=j%5*90,y=Math.floor(j/5)*90,s=84/Math.max(w,h);
   review.drawImage(cell.canvas,x+45-w*s/2,y+86-h*s,w*s,h*s);
   review.fillStyle='#e1c489';review.font='11px Arial';review.fillText(j,x+1,y+12);
   sizes.push([dw,dh,w,h,a.len]);
 }
 const data=ctx=>ctx.canvas.toDataURL().split(',')[1];
 return {atlas:data(atlas),review:data(review),sizes,counts,components:components===1?[components,...g.getImageData(0,0,1,1).data]:components};
}
