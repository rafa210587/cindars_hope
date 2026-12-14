module.exports=async function empacotar(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2560;
  const g=canvas.getContext('2d');
  window.poses=[];
  for(let i=0;i<16;i++){
    const base='/evidencia/amostra-10/mapa'+i;
    await new Promise((resolve,reject)=>{
      const s=document.createElement('script');
      s.onload=resolve;s.onerror=reject;s.src=base+'.js';document.head.append(s);
    });
    const img=new Image();img.src=base+'.png';await img.decode();
    if(poses[i].length!==25||img.width!==960)throw Error('Folha '+i);
    for(let j=0;j<25;j++){
      const n=i<10?i:i<12?i-2:i%2*5+Math.floor(j/5);
      const [sw,sh,w,h,area]=poses[i][j],ref=poses[n][5];
      const scale=i<12?68/ref[3]*(ref[4]/area)**.37:68/poses[i][j-j%5][3]*(poses[i][j-j%5][4]/area)**.37;
      const factor=Math.min(scale,120/w,102/h),width=Math.round(w*factor),height=Math.round(h*factor);
      const index=i*25+j;
      g.save();g.translate(index%20*128+64,Math.floor(index/20)*128+106);g.scale(-1,1);
      g.drawImage(img,j%5*192,Math.floor(j/5)*192,sw,sh,-Math.round(width/2),-height,width,height);
      g.restore();
    }
  }
  return canvas.toDataURL('image/webp',.96).split(',')[1];
};
