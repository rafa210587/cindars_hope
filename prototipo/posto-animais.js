// Balcão de trato ao lado da trilha. O ponto de atendimento fica diante do balcão.
globalThis.PostoAnimais={
  draw(c,s,t,posto=globalThis.FazendaVisual.posto){
    c.save();
    c.translate(posto.x,posto.y);
    const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    const ink='#482c23',wood='#955133',light='#e6a95a',cream='#fff0bc';
    rect(-21,-9,45,10,'#33231755');
    for(const x of [-17,13]){
      rect(x,-40,5,37,ink);rect(x+1,-38,3,33,wood);rect(x+1,-35,1,29,light);
    }
    // Toldo listrado com barras recortadas e emblema de ovo.
    rect(-18,-48,36,4,ink);
    for(let row=0;row<4;row++){
      const y=-46+row*3;
      rect(-18-row,y,36+2*row,4,ink);
      for(let i=-3;i<=3;i++)rect(i*5-2,y,5,3,i%2?cream:['#85b398','#539589','#34746c','#285851'][row]);
    }
    for(let i=-3;i<=3;i++){rect(i*5-2,-34,5,3,ink);rect(i*5-2,-34,5,2,i%2?'#e8bb7c':'#34746c');}
    rect(-17,-15,34,11,ink);
    for(let i=-15;i<16;i+=4){rect(i,-13,3,8,wood);rect(i,-12,1,6,'#b96e39');}
    rect(-20,-18,40,5,ink);rect(-19,-17,38,2,light);
    rect(-6,-15,13,12,ink);rect(-5,-14,11,10,'#346258');
    rect(-1,-13,3,7,cream);rect(-2,-11,5,5,cream);rect(1,-10,2,3,'#ebb465');
    // Livro de registro e sino de cobre.
    rect(-12,-22,14,5,ink);rect(-11,-22,12,4,cream);rect(-6,-22,1,4,wood);
    for(const x of [-10,-4])rect(x,-21,3,1,light);
    rect(6,-29,2,6,ink);rect(4,-26,6,6,ink);rect(3,-22,8,3,ink);
    rect(5,-25,4,5,'#df862b');rect(4,-21,6,1,'#ffd363');rect(6,-25,1,3,cream);
    if(Math.sin(t*0.003)>.93){rect(9,-28,1,5,cream);rect(7,-26,5,1,cream);}
    c.restore();
  }
};
