// Empacota as poses aprovadas sem carregar as pranchas de revisão no jogo.
module.exports=async function atlas(back){
 const out=document.createElement('canvas');out.width=144*14;out.height=112*13;
 const g=out.getContext('2d');g.imageSmoothingQuality='high';
 const sizes=[],issues=[];
 for(let n=-1;n<=10;n++){
   const image=new Image();image.src='evidencia/refino-13/previas/'+(back?'norte-':'')+(n<0?'lote-03':'art-'+n)+'.png';
   await image.decode();
   const w=image.width,h=image.height,cols=n<0?2:n===10?3:4,rows=cols===3?2:cols;
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   const ctx=cv.getContext('2d');ctx.drawImage(image,0,0);
   const data=ctx.getImageData(0,0,w,h),p=data.data;
   for(let j=3;j<p.length;j+=4)if(p[j]<98)p[j]=0;
   // Busca um intervalo transparente entre sprites, ajustando pequenas variações da grade.
   function cut(x,y,axis){
     const length=axis?w:h,num=axis?cols:rows,pos=axis?x:y;
     if(!pos||pos===num)return pos?length:0;
     const mid=Math.round(length*pos/num),radius=Math.round(.09*length/num);
     let best=1e9,result=mid;
     for(let t=mid-radius;t<=mid+radius;t++){
       let cost=Math.abs(t-mid)*.45;
       const a=axis?Math.floor(y*h/rows):Math.floor(x*w/cols),b=axis?Math.floor((y+1)*h/rows):Math.floor((x+1)*w/cols);
       for(let j=a;j<b;j++)if(p[4*(axis?j*w+t:t*w+j)+3])cost++;
       if(cost<best){result=t;best=cost}
     }
     return result;
   }
   for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
     const L=cut(x,y,true),R=cut(x+1,y,true),T=cut(x,y,false),B=cut(x,y+1,false);
     let l=R,t=B,r=L,b=T,count=0;
     const seen=new Set(),groups=[];
     for(let v=T;v<B;v++)for(let u=L;u<R;u++){
       const seed=v*w+u;if(!p[seed*4+3]||seen.has(seed))continue;
       const group=[seed];seen.add(seed);
       for(let j=0;j<group.length;j++){
         const z=group[j];
         for(const a of [z+1,z-1,z+w,z-w]){
           if(a<T*w||a>=B*w||a%w<L||a%w>=R||!p[a*4+3]||seen.has(a))continue;
           seen.add(a);group.push(a);
         }
       }
       groups.push(group);
     }
     groups.sort((a,b)=>b.length-a.length);
     for(const group of groups){
       const omit=group.length<40||group.length<groups[0].length*.09&&group.some(z=>z%w===L||z%w===R-1||z<T*w+w||z>=B*w-w);
       for(const z of group){
         if(omit){p[z*4+3]=0;continue}
         const u=z%w,v=Math.floor(z/w);count++;
         l=Math.min(l,u);r=Math.max(r,u);t=Math.min(t,v);b=Math.max(b,v);
       }
     }
     const j=sizes.length;
     if(count<2500||count>(R-L)*(B-T)*.87)issues.push([j,count]);
     ctx.putImageData(data,0,0,L,T,R-L,B-T);
     const ratio=(r-l+1)/(b-t+1),W=Math.min(124,Math.round(96*ratio)),H=Math.min(96,Math.round(124/ratio));
     sizes.push([W,H]);g.drawImage(cv,l,t,r-l+1,b-t+1,(j%14)*144,Math.floor(j/14)*112,W,H);
   }
 }
 return {sizes,issues,png:out.toDataURL().split(',')[1]};
}
