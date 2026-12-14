// Coordenadas medidas das folhas de produção. Cada linha guarda base, cortes e eixo dos pés.
module.exports=async function pack(){
  const specs=[
    [207,[
      [212,[0,253,470,675,894,1121,1374],[141,366,582,796,1016,1234]],
      [435,[0,240,452,662,871,1122,1374],[120,350,561,785,994,1220]],
      [652,[0,224,448,645,831,1088,1374],[114,337,547,748,981,1216]],
      [872,[0,224,448,645,842,1088,1374],[115,336,549,747,983,1211]],
      [1111,[0,224,448,648,857,1091,1374],[117,335,552,750,989,1210]]
    ]],
    [207,[
      [220,[0,248,482,704,912,1171,1374],[157,382,596,818,1051,1271]],
      [447,[0,245,482,705,907,1182,1374],[152,380,601,819,1057,1272]],
      [669,[0,245,482,697,892,1172,1374],[148,370,593,810,1035,1260]],
      [890,[0,241,484,693,888,1155,1374],[145,367,593,808,1027,1249]],
      [1132,[0,245,482,701,892,1160,1374],[152,375,594,808,1032,1257]]
    ]],
    [196,[
      [212,[0,253,474,697,915,1139,1373],[135,364,592,809,1034,1257]],
      [435,[0,247,467,681,893,1140,1373],[133,358,583,800,1037,1254]],
      [653,[0,236,462,683,866,1141,1373],[136,354,576,798,1010,1252]],
      [874,[0,236,470,681,864,1141,1373],[136,353,576,797,1010,1251]],
      [1114,[0,236,467,681,892,1141,1373],[135,352,579,801,1035,1254]]
    ]],
    [213,[
      [226,[0,241,470,695,930,1150,1374],[135,356,587,817,1043,1263]],
      [465,[0,239,466,685,903,1150,1374],[126,353,579,804,1045,1263]],
      [690,[0,236,466,680,887,1159,1374],[123,352,580,805,1045,1262]],
      [903,[0,232,461,681,878,1150,1374],[124,350,579,804,1042,1259]],
      [1136,[0,232,461,680,887,1147,1374],[124,351,581,805,1042,1264]]
    ]],
    [263,[
      [284,[0,280,589,865,1168,1477,1774],[140,438,738,1030,1303,1615]],
      [577,[0,281,591,860,1138,1467,1774],[135,439,739,1007,1290,1604]],
      [885,[0,292,594,872,1140,1460,1774],[131,431,732,1005,1290,1605]]
    ]]
  ];
  const atlas=document.createElement('canvas');atlas.width=480;atlas.height=23*80;
  const g=atlas.getContext('2d');g.imageSmoothingQuality='high';
  let line=0;
  for(const [i,[base,rows]] of specs.entries()){
    const im=new Image();im.src='evidencia/refino-13/poses-b/'+i+'.png';await im.decode();
    const src=document.createElement('canvas');src.width=im.width;src.height=im.height;
    const ctx=src.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,0,0);
    let start=0;
    for(const [end,xs,pivots] of rows){
      for(let j=0;j<6;j++){
        const x=xs[j],w=xs[j+1]-x,h=end-start;
        const rgba=ctx.getImageData(x,start,w,h).data;
        let foot=h-1;
        while(foot>0){
          let n=0;
          for(let u=0;u<w;u++)if(rgba[4*(foot*w+u)+3]>165)n++;
          if(n>Math.round(w*.055))break;
          foot--;
        }
        const scale=48/base,dx=j*80+40+(x-pivots[j])*scale,dy=line*80+67-foot*scale;
        g.drawImage(im,x,start,w,h,dx,dy,w*scale,h*scale);
      }
      start=end;line++;
    }
  }
  // Guardar efeitos próximos e descartar pontos isolados vindos da célula vizinha.
  for(let j=0;j<23;j++)for(let col=0;col<6;col++){
    const image=g.getImageData(col*80,j*80,80,80),a=new Uint32Array(image.data.buffer);
    const seen=new Set(),pixels=image.data,src=pixels.slice();
    // Reforçar contrastes locais perdidos no tamanho nativo, sem halo nas transparências.
    for(let p=0;p<6400;p++){
      const b=p*4;
      if(src[b+3]<58){a[p]=0;continue;}
      for(let c=0;c<3;c++){
        let sum=0,n=0;
        for(const offset of [-320,320,-4,4])if(src[b+offset+3]>120){sum+=src[b+offset+c];n++;}
        if(n>=3)pixels[b+c]=src[b+c]+.62*(src[b+c]-sum/n);
      }
      pixels[b+3]=src[b+3]*1.25;
    }
    for(let p=0;p<a.length;p++){
      if(!a[p]||seen.has(p))continue;
      const component=[p];seen.add(p);
      for(const pos of component)for(const delta of [-81,-80,-79,-1,1,79,80,81]){
        const next=pos+delta;
        if(a[next]&&!seen.has(next)){component.push(next);seen.add(next);}
      }
      if(component.length<12)for(const pos of component)a[pos]=0;
    }
    g.putImageData(image,col*80,j*80);
  }
  return atlas.toDataURL().split(',')[1];
}
