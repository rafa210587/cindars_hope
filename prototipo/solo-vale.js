// Mesmo enquadramento da referência do vale, 1500 × 1000. O solo contém
// apenas relva, caminhos, leito e água. As silhuetas vivem em peças separadas.
(()=>{
  'use strict';
  const W=1500,H=1000,cache=new Map();
  const trilhas=[
    [[343,137],[374,165],[475,188],[526,219],[561,294],[586,323],[658,315],[746,307],[777,296],[762,245],[729,211],[654,202]],
    [[585,324],[571,375],[566,501],[556,555],[531,578],[476,594],[439,648],[437,728],[465,766],[533,781],[819,778],[856,760],[868,735]],
    [[480,591],[391,556],[300,532],[251,498],[247,442]],
    [[583,454],[859,454],[883,478],[876,555],[847,583],[781,593],[531,582]],
    [[776,295],[838,338],[867,343],[875,315],[876,273]],
    [[864,345],[861,448],[883,423],[1131,424],[1190,451],[1500,451]],
    [[864,344],[1006,345],[1184,341],[1184,313]],[[1006,312],[1006,497]],
    [[879,525],[1009,520],[1151,521],[1180,497],[1184,449]],
    [[955,519],[983,540],[985,593]],[[769,250],[843,211],[880,196],[894,205],[895,241],[877,269]],
    [[514,781],[513,735]],[[624,775],[624,732]],[[734,773],[735,732]],[[849,424],[873,425]]
  ];
  const rio=[[1251,93],[1274,133],[1299,196],[1306,255],[1296,367],[1287,436],[1278,503],[1250,568],[1217,612]];
  const frac=x=>x-Math.floor(x);
  const noise=(x,y)=>{
    const m=Math.imul(x,374761393)+Math.imul(y,668265263);
    const n=Math.imul(m^(m>>>13),1274126177);
    return ((n^(n>>>16))>>>0)/4294967296;
  };
  function bruma(x,y,k){
    const a=Math.floor(x/k),b=Math.floor(y/k),u=frac(x/k),v=frac(y/k);
    return (noise(a,b)*(1-u)+noise(a+1,b)*u)*(1-v)+(noise(a,b+1)*(1-u)+noise(a+1,b+1)*u)*v;
  }
  function campo(linhas,r){
    const d=new Float32Array(W*H).fill(1e6);
    for(const pontos of linhas)for(let i=1;i<pontos.length;i++){
      const [x,y]=pontos[i-1],[u,v]=pontos[i],a=u-x,b=v-y;
      for(let j=Math.max(0,Math.min(y,v)-r);j<=Math.min(H-1,Math.max(y,v)+r);j++)
        for(let k=Math.max(0,Math.min(x,u)-r);k<=Math.min(W-1,Math.max(x,u)+r);k++){
          const f=Math.min(1,Math.max(0,((k-x)*a+(j-y)*b)/(a*a+b*b)));
          const dx=k-x-f*a,dy=j-y-f*b,idx=j*W+k;
          d[idx]=Math.min(d[idx],dx*dx+dy*dy);
        }
    }
    return d;
  }
  const gramas=[
    '172e1e 243e20 334c20 475b20 52691f 647920 748525 81952c 91a538 a4b33e b4bc50 bdc466',
    '203319 384817 48581b 59651c 68751e 768326 858e28 94992d a3a83a b7b546 ccc456 d6d571',
    '3e341d 544320 654d1d 745824 836323 946e2a a07c2a b78d32 c99d3f d2a44a e3b665 e9c772',
    '526888 607c98 7894a9 8fa9bc a3bccd b4ceda c5dbe4 d0e6f0 dcecf4 e3f1f9 ecf8ff f5ffff'
  ];
  const pal=s=>s.split(' ').map(c=>0xff000000|parseInt(c.slice(4),16)<<16|parseInt(c.slice(2,4),16)<<8|parseInt(c.slice(0,2),16));
  const cor=(p,n)=>p[Math.max(0,Math.min(p.length-1,Math.floor(n)))];
  function solo(season=0){
    if(cache.has(season))return cache.get(season);
    const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
    const ctx=canvas.getContext('2d'),map=ctx.createImageData(W,H),data=new Uint32Array(map.data.buffer);
    const caminhos=campo(trilhas,30),leito=campo([rio],54);
    const grass=pal(gramas[season]||gramas[0]),terra=pal(season===3?'5b6571 7a8184 8b9090 a3988a b6aa91 c9bfa7 d4ceb6 ddd9c2':'6d4b23 845923 996828 b47a2f cb8f39 d99f47 e2ac56 efbd6a');
    const agua=pal(season===3?'1b3d5b 234e70 2a5b7f 356f91 4685a3 5c9ab9 80b9d0 96d4ea':'083347 073e53 054660 05536b 075e75 106c77 1a8485 3e9a8c');
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){
      const a=bruma(x,y,35),b=bruma(x,y,7),n=noise(x>>1,y>>1),k=noise(x,y);
      const lago=(Math.sqrt(((x-1160)/204)**2+((y-682)/112)**2)-1)*125;
      const borda=Math.min(lago,Math.sqrt(leito[i])-17-8*a)+(b-.5)*5+(a-.5)*11+(n-.5)*3;
      if(borda<0){
        data[i]=cor(agua,1+1.3*a+2*noise(x>>2,y>>1)+Math.max(0,4+borda*.26)+(k>.97?.9:0));continue;
      }
      const d=Math.sqrt(caminhos[i])+a*7+b*5+n*3;
      if(d<19.5){
        const seixo=noise(Math.floor(x/4),Math.floor(y/3));
        data[i]=cor(terra,2.7+b*1.6+n*1.5+k*.7+a*1.2-Math.max(0,d-14)*.44-(seixo<.057?2.1:0));continue;
      }
      const edge=Math.max(0,Math.min(1,(Math.min(x-75,1420-x,y-119,840-y)+a*60)/92));
      const nivel=1.3+a*3.3+b*2.4+n*1.9+k*.9-4.1*(1-edge)+bruma(x,y,17);
      data[i]=cor(grass,nivel-(borda<4?3.6:0)+(d<21?1:0));
    }
    ctx.putImageData(map,0,0);
    function r(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
    for(let i=0;i<37000;i++){
      const x=Math.floor(noise(i,2)*W),y=Math.floor(noise(i,3)*H),j=x+y*W;
      const lake=((x-1160)/204)**2+((y-682)/112)**2;
      if(leito[j]<900||lake<1.09){
        if(lake<.84||leito[j]<210)r(i%8?'#24425b33':'#74dcd25c',x,y,3+i%6,1);
      }else if(caminhos[j]>230){
        const h=2+i%3;
        r('#292a1638',x,y,3,1);r('#24392242',x+1,y-h,1,h);
        r(season===3?'#ffffffac':'#f4ee864f',x,y-h,1,h-1);
        if(i%2)r('#e5da8054',x+2,y-h+1,1,h-1);
      }else if(!(i%4)){r('#67402269',x,y,3,1);r('#ffe59696',x+1,y-1,3,1);}
    }
    cache.set(season,canvas);return canvas;
  }
  function objeto(g,p,season){
    const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);};
    const oval=(c,x,y,a,b)=>{for(let i=-b;i<=b;i++){const dx=Math.round(a*Math.sqrt(1-(i/(b+.25))**2));r(c,x-dx,y+i,2*dx+1,1);}};
    const caixa=(x,y,w,h,c='#945224',l='#e39a4c')=>{
      r('#301f1a',x,y,w,h);r('#58301e',x+1,y+1,w-2,h-2);r(c,x+1,y+1,w-3,h-3);r(l,x+1,y+1,w-3,1);
    };
    const pedra=(x,y,w,h)=>{
      caixa(x,y,w,h,'#756959','#c4b68d');
      r('#9e9075',x+1,y+2,w-3,h-4);
      r('#887b66',x+w-4,y+2,2,h-5);r('#eed8ac',x+2,y+1,2,1);
      r('#625644',x+3,y+h-3,1,1);
    };
    function tabua(x,y,w,h){
      caixa(x,y,w,h,'#905126','#ce8840');
      r('#63351c',x+2,y+h-3,w-4,1);r('#a9612a',x+2,y+2,w-6,1);
      for(let j=0;j<3;j++){
        const u=noise(x+j,y);
        r(j===1?'#e59b50':'#723b20',x+4+u*(w-12),y+2+j,2+j,1);
      }
      for(const i of [2,w-4]){
        r('#281b13',x+i,y+2,2,2);r('#c39467',x+i,y+2,1,1);
      }
    }
    const tronco=(x,y,h)=>{caixa(x,y,8,h);r('#5f341b',x+2,y+3,2,h-6);oval('#482d19',x+4,y,4,2);oval('#dc9f57',x+4,y,3,1);};
    if(p.tipo==='ponte'){
      const guarda=p.id==='ponte-guarda';
      if(!guarda)for(let i=0;i<11;i++){
        const y=Math.round(4*Math.abs(i-5)/5);
        caixa(8*i,y,9,28,'#9a5528','#de9d52');
        r('#774224',8*i+3,y+7,2,18);r('#db8e3e',8*i+2,y+8,1,16);
        r('#c87a34',8*i+5,y+13,1,10);r('#391e0f',8*i+4,y+21,2,2);
        r('#fbbb68',8*i+4,y+21,1,1);r('#68351f99',8*i+4,y+3,1,17-i%4);r('#d6873e',8*i+6,y+4,1,11);
      }
      for(let i=0;i<4;i++){
        const y=(i===0||i===3)?3:1;
        tabua(2+i*20,y,22,6);caixa(2+i*20,y+7,22,4);
      }
      for(let i=0;i<5;i++)tronco(1+i*19,3,15);
    }else if(p.tipo==='placa'){
      tronco(3,12,34);tronco(34,12,34);caixa(1,10,42,21);caixa(6,13,33,15,'#663418','#b26f2d');
      for(let i=-5;i<=5;i++)r('#f4d48b',28-Math.abs(i),20+i,3,1);r('#f4d48b',11,19,19,3);
      for(const x of [3,34])oval('#ffca50',x+4,9,3,3);
    }else if(p.tipo==='pilar'){
      for(const y of [28,23,16,9,2])pedra(y===28?0:3,y,y===28?18:12,8);
      oval('#c5b17b',9,3,7,3);oval('#857354',9,3,5,2);
    }else if(p.tipo==='fonte'){
      for(const [c,y,a,b] of [['#342c20',83,44,22],['#736952',80,43,21],['#b5af88',74,43,20],['#413e34',74,38,16],['#126774',74,36,14],['#229da3',71,34,12],['#52dad7',69,28,9]])oval(c,46,y,a,b);
      for(let i=0;i<20;i++){
        const t=i*Math.PI/10,x=46+40*Math.cos(t),y=74+18*Math.sin(t);
        if(i<=10)pedra(x-5,y-1,12,10);
        oval('#635744',x,y,6,3);oval('#bda982',x,y-1,5,3);oval('#e4d3ad',x-2,y-2,3,1);
      }
      for(let i=0;i<45;i++){
        const t=i*2.39,d=10+noise(i,10)*20;
        r(i%2?'#4ec9c9':'#1f8593',46+d*Math.cos(t),72+d*.37*Math.sin(t),3+i%4,1);
      }
      for(const x of [24,46,68]){
        const y=x===46?11:34;
        oval('#10526a',x,72,9,4);oval('#78f4ef',x,71,8,3);oval('#186079',x,70,6,2);
        r('#145e82',x-3,y,7,71-y);r('#2bb4cc',x-2,y+2,4,66-y);r('#8bf8ed',x,y,2,68-y);
        for(let j=0;j<7;j++)r('#d4fffd',x-3+(j*5%6),y+3+j*4,1,2);
        oval('#3bc5e133',x,y,10,9);
        oval('#196074',x,y,6,5);oval('#3bcfdf',x,y,5,4);oval('#b1ffff',x-1,y-1,2,2);
      }
    }else if(p.tipo==='poco'){
      oval('#342e1b',27,64,24,13);oval('#716248',27,61,23,12);
      for(let i=0;i<2;i++)for(let j=-2;j<=2;j++)pedra(22+j*9,55+i*8-Math.abs(j)*2,11,9);
      oval('#cfba8d',27,50,24,11);oval('#403322',27,50,19,8);oval('#143a40',27,52,16,5);
      tronco(5,20,40);tronco(41,20,40);caixa(4,31,45,5);r('#f0c483',26,35,2,18);
      r('#402112',2,17,48,8);
      for(let i=0;i<4;i++)for(let j=0;j<6;j++){
        const x=2+j*8,y=i*4+Math.floor(j*.7)+1;
        caixa(x,y,10,8,(i+j)%3?'#8b3e1e':'#a55123','#db7d35');
        r('#ba5720',x+2,y+2,2,2);r('#894223',x+6,y+3,1,1);
      }
      for(let i=0;i<6;i++)tabua(i*8+2,16+Math.floor(i*.7),12,6);
      for(let i=0;i<6;i++)caixa(20+i*2,29,3,9,'#a8763a','#ecb44a');
      caixa(46,31,7,4);caixa(49,33,4,9);oval('#edb758',50,41,3,2);
      for(let i=0;i<11;i++){
        const t=i*Math.PI/5.5,x=27+21*Math.cos(t),y=50+9*Math.sin(t);
        oval('#4b412f',x,y,6,3);oval('#b6a184',x,y-1,5,2);r('#dfca90',x-3,y-2,5,1);
      }
    }else if(p.tipo==='tina'||p.tipo==='barco'){
      const barco=p.tipo==='barco',x=barco?40:19,y=barco?38:17,a=barco?37:18,b=barco?16:9;
      oval('#462819',x,y+7,a,b+1);oval('#935123',x,y+4,a,b);
      oval('#dea052',x,y,a,b);oval('#512b1a',x,y,a-4,b-3);oval(barco?'#82411c':'#316966',x,y+1,a-6,b-5);
      if(barco){
        for(let j=-3;j<=3;j++){
          const w=Math.round(Math.sqrt(1-j*j/16)*30);
          r('#492715',x-w,y+j*3,2*w,1);r('#985525',x-w,y+j*3+1,2*w,1);
        }
        for(const dx of [-15,8]){
          caixa(x+dx,y-b+3,7,26);r('#cc8542',x+dx+1,y-b+4,2,23);r('#613520',x+dx+4,y-b+6,1,13);
        }
        for(let i=0;i<60;i++){
          r('#412314',14+i,26+Math.floor(i*.41),3,4);
          r('#ce8840',14+i,26+Math.floor(i*.41),3,2);
        }
        oval('#502912',70,50,6,4);oval('#b0692b',70,49,5,3);
      }
    }else if(p.tipo==='laje'&&p.id==='pedras-fonte'){
      for(let i=0;i<47;i++){
        const t=i*Math.PI/23.5,x=76+68*Math.cos(t),y=54+42*Math.sin(t);
        oval('#65502e',x,y+1,5,3);oval('#a39164',x,y,5,3);oval('#d6c17f',x-1,y-1,3,1);
      }
    }else if(p.id==='degraus-casa'){
      for(const [x,y,w] of [[15,55,10],[25,47,9],[24,35,8],[34,28,7],[37,19,5]]){
        r('#51371999',x-w,y-1,w*2,5);r('#685635',x-w+2,y-3,w*2-4,8);
        r('#a08b5a',x-w+1,y-2,w*2-2,5);r('#b69d69',x-w+3,y-3,w*2-6,4);
        r('#e1ca89',x-w+3,y-3,w,1);r('#816537',x+w-5,y+1,3,1);
      }
    }else if(p.tipo==='canal'){
      r('#3b432d',1,0,29,126);r('#124652',5,0,21,126);r('#1a656f',7,0,17,126);
      for(let i=0;i<200;i++){
        const x=6+noise(i,8)*15,y=33+noise(i,4)*66;
        r(['#197c7e','#16505f','#1f7673','#114752'][i%4],x,y,1+i%5,1+i%2);
      }
      for(let i=0;i<7;i++)for(const x of [1,25]){caixa(x,i*18,5,19);r('#d1873e',x+1,i*18+2,1,13);r('#5e3920',x+3,i*18+8,1,10);}
      for(const y of [0,8,16,24,99,107,115])tabua(0,y,31,9);
      for(let i=0;i<25;i++)r('#69bbba',7+i*13%15,33+i*17%64,3,1);
    }else if(p.tipo==='cascata'){
      // A nascente estreita-se até a queda, junto ao recorte da escarpa.
      for(let y=0;y<51;y++){
        const w=Math.round(16+Math.sin(y*.16)*2+(1-y/50)*5);
        r('#172e34',24-w,y,2*w+6,1);r('#0c465b',27-w,y,w*2,1);
        r('#10566b',29-w,y,2*w-5,1);
        for(let i=0;i<4;i++)r(y%4?'#166574':'#39838d',27+noise(i,y)*(2*w-5)-w,y,1+i,1);
      }
      for(let j=0;j<5;j++)for(const x of [3,50]){
        const y=j*11+Math.round(3*noise(j,x));
        oval('#182926',x,y,8,10);oval('#4e4b39',x,y-3,7,8);
        oval('#706654',x-1,y-6,6,5);oval('#9b8a6c',x-2,y-7,4,2);
        for(let i=0;i<9;i++)r(i%4?'#456628':'#71912e',x+noise(i,y)*10-5,y+noise(y,i)*9-6,2,2);
      }
      for(let x=12;x<=41;x++){
        const a=noise(x,3);
        r(['#174863','#146283','#3895b4','#67cad5','#8be2ee'][Math.floor(a*5)],x,40,1,57);
        r('#12456499',x,40,1,7+noise(x,12)*15);
        r('#c7f9ff88',x,56+noise(x,13)*21,1,a*13);
        oval('#98e0d9',x,96+Math.round(3*Math.sin(x)),3,2);
      }
    }else if(p.tipo==='orla'||p.tipo==='margem'){
      // Húmus pontilhado, sem emendas retas onde se encontram as bordas.
      for(let i=0;i<p.w*p.h/12;i++){
        const x=noise(i,5)*p.w,y=noise(i,8)*p.h;
        r(i%3?'#101b1722':'#e6ab3822',x,y,2+i%4,2);
      }
    }
  }
  function estufa(g){
    const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    const viga=(x,y,w,h)=>{r('#3b281f',x,y,w,h);r('#ad7133',x+1,y+1,w-2,h-2);r('#f4c077',x+1,y+1,w-2,1);};
    for(const [x,w,y] of [[1190,56,206],[1112,90,180]]){
      const h=306-y,mid=w/2;
      for(let i=0;i<w;i++){
        const top=Math.round(Math.abs(i-mid)*.6);
        r('#372519',x+i,y+top,1,h-top);
        if(i>2&&i<w-3)r(i%14<3?'#559f9f':'#397685',x+i,y+top+4,1,h-top-8);
        for(let j=0;j<3;j++)r('#9f6230',x+i,y+top+j*13,1,4);
        r('#edb258',x+i,y+top,1,1);
      }
      for(let i=1;i<5;i++)viga(x,Math.round(y+mid*.6+12*i),w,4);
      for(let i=0;i<6;i++)viga(x+Math.round(i*(w-4)/5),y+Math.round(mid*.6),4,h-Math.round(mid*.6));
      viga(x,299,w,8);
    }
    viga(1143,263,27,43);r('#4c2a1c',1149,269,15,36);r('#774b26',1151,270,11,33);r('#ffe291',1158,284,3,3);
    viga(1138,305,38,6);viga(1134,310,46,6);
  }
  const api={solo,objeto,estufa};
  globalThis.SoloVale=api;if(typeof module!=='undefined')module.exports=api;
})();
