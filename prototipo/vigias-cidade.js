// Coordenadas dos pés e das aproximações no mapa urbano de 1250 × 833.
(()=>{
  const postos=[
    {area:'vigia-norte',label:'Sentinela da mina',x:631,y:76,pe:[631,68],aviso:'A galeria norte está interditada. A entrada segura fica na fazenda.'},
    {area:'vigia-ruinas',label:'Sentinela das ruínas',x:114,y:202,pe:[98,204],aviso:'A ponte está sob guarda. As ruínas da outra margem estão instáveis.'},
    {area:'ponte-partida',label:'Ponte interrompida',x:77,y:421,aviso:'O desabamento partiu a ponte. A correnteza levou o tablado.'},
    {area:'nyx',label:'Tendas de Nyx',x:1153,y:262}
  ];
  const pontos=postos.map(p=>({...p,x:p.x/1250,y:p.y/833}));
  function bloqueio(x,y){
    if(x>=609&&x<=653&&y>=35&&y<=71)return pontos[0];
    if(x>=30&&x<=104&&y>=189&&y<=211)return pontos[1];
    if(x>=0&&x<=65&&y>=407&&y<=447)return pontos[2];
  }
  function alvo(x,y){
    for(const p of pontos)if(p.pe&&Math.abs(x-p.pe[0])<=12&&y>=p.pe[1]-35&&y<=p.pe[1]+3)return p;
    if(x>=1105&&x<=1211&&y>=147&&y<=235)return pontos[3];
    if(x>=14&&x<=65&&y>=401&&y<=450)return pontos[2];
  }
  // Elmo de aço, cota de malha, sobreveste nas cores da guarda e brasão de Cindar.
  const forma=[
    '          kkkk','         kyyook','        kyooook','       kyoookk','      kkookkkkk',
    '     kmhhhsmmmdk','    kmhssshsmmmdk','    khsssshsmmmdk','   kmhsssshsmmmddk',
    '   khssssshsmmmddk','  kkyyyyyyyooooookk','  kdddddddodddddddk',
    '   ksmkfffffffkmsk','   ksmkakffkfammdk','   kmdkaafffaakmdk','    kdmkaaaaakmdk',
    '    kkmdkkkkkmdkk','  kkhssmbbybbmssmkk',' kmhhssmbyyybmssmmdk',' khssmmdbyyybdmmmmdk',
    ' kmmddkbbbybbbkddmdk','  kddkkbbbybbbkkmdk','  khmkkyyyyyyykkhsk',' ksmmdkrooyorrkmmdk',
    ' kdddkbbbgogbbbkddk',' krrrkbbbgogbbbkrrk','  kkkbbbbgygbbbbkk','    kgbbgykygbbgk',
    '    kgggykkkygggk','     kmmmk kmmmk','     kshmk kshmk','     kmmmk kmmmk','     krrrk krrrk',
    '    kraark kraark','   krrrrrk krrrrrk','   kkkkkkk kkkkkkk'
  ];
  const cores={k:'#211722',d:'#374053',m:'#596984',s:'#92a5b5',h:'#d9e1dc',y:'#ffcf60',o:'#ad6928',a:'#9e5631',f:'#e9a75c',r:'#53322b',b:'#254b88',g:'#132e57'};
  function vigia(g,t,i){
    const [x,y]=postos[i].pe;
    g.save();g.scale(1536/1250,1024/833);g.translate(x,y);
    const r=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(a,b,w,h);};
    r('#22152058',-10,-2,20,3);r('#21132177',-7,-1,14,2);
    if(i)g.scale(-1,1);
    const respiro=Math.sin(t*2.4+i)>0.6?1:0;
    for(let j=0;j<forma.length;j++){
      const row=forma[j],v=j-36+(j<22?respiro:0);
      for(let u=0;u<row.length;u++){
        const k=row[u];if(k===' ')continue;
        const c=i&&j<5?(k==='y'?'#78c5cf':k==='o'?'#297984':cores[k]):cores[k];
        r(c,u-10,v,1,j===22?1+respiro:1);
      }
    }
    for(let j=0;j<14;j++){
      const w=j<9?6:14-j;
      r(cores.k,7-w,j-17,2*w,1);
      if(j>0&&w>1)r(j===1?cores.y:cores.o,8-w,j-17,2*w-2,1);
      if(j>1&&w>2)r(j<6?cores.b:cores.g,9-w,j-17,2*w-4,1);
    }
    r(cores.y,6,-13,1,6);r(cores.y,4,-11,5,1);r(cores.h,6,-11,1,1);
    g.restore();
  }
  function atores(cam,t){
    const out=[];
    for(let i=0;i<2;i++){
      const [a,b]=postos[i].pe,x=a*1536/1250,y=b*1024/833;
      if(x+20<cam.left||x-20>cam.right||y+3<cam.top||y-48>cam.bottom)continue;
      out.push({x,y,height:45,draw:g=>vigia(g,t,i)});
    }
    return out;
  }
  const api={pontos,bloqueio,alvo,atores};
  globalThis.VigiasCidade=api;
  if(typeof module!=='undefined')module.exports=api;
})();
