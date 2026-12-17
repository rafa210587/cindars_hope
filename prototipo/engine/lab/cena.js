(()=>{
  'use strict';
  const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d');
  const artes={}, limites=[];
  const objetos={H:['town_house_red_gable_keyart',154],T:['tree_pine',97],'*':['bush_berry',35],
    M:['rock_ore_2',38],A:['table',45],B:['bed',53],C:['chair',58],X:['gen_slime_blue',45]};
  const urls={heroi:'../../arte/personagem.png'};
  for(const id of ['tree_pine','ground_water','ground_sand','ground_grass_a','bush_berry','rock_ore_2'])
    urls[id]='../arte/'+id+'.png';
  for(const id of ['town_house_red_gable_keyart','ground_deck','ground_soil','gen_slime_blue','table','bed','chair','chicken','npc_alaric'])
    urls[id]='arte/'+id+'.png';
  for(const [id,path] of Object.entries(urls)){
    const img=artes[id]=new Image();
    img.src=globalThis.ArtePortatil?.[id]||path;
  }
  function centro(z,i){
    const a=i%9,b=Math.floor(i/9);
    return z===1?[450+72*(a-4),134+48*b]:[450+46*(a-b),130+24*(a+b)];
  }
  function localizar(e,z,teste){
    const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*900/r.width,y=(e.clientY-r.top)*590/r.height;
    if(teste){
      const hit=limites.findLast(([a,b,w,h])=>Math.abs(x-a)<w/2&&y>b-h&&y<=b+5);
      if(hit)return hit[4];
    }
    const a=Math.round(z===1?(x-450)/72+4:(y-130)/48+(x-450)/92);
    const b=Math.round(z===1?(y-134)/48:(y-130)/48-(x-450)/92);
    return a>=0&&b>=0&&a<9&&b<9?b*9+a:-1;
  }
  function legenda(t,x,y,cor='#ffe5a3'){
    ctx.font='bold 13px system-ui';ctx.textAlign='center';
    const w=ctx.measureText(t).width+20;
    ctx.fillStyle='#102123ef';ctx.beginPath();ctx.roundRect(x-w/2,y-16,w,23,7);ctx.fill();
    ctx.fillStyle=cor;ctx.fillText(t,x,y);
  }
  function piso(z,c,x,y,areia,grade,foco){
    const sala=z===1,w=sala?36:46;
    ctx.save();ctx.translate(x,y);ctx.beginPath();
    if(sala)ctx.rect(-36,-24,72,48);
    else{ctx.moveTo(0,-24);ctx.lineTo(w,0);ctx.lineTo(0,24);ctx.lineTo(-w,0);ctx.closePath();}
    ctx.save();ctx.clip();
    const img=artes[sala?'ground_deck':c==='~'?'ground_water':c==='F'?'ground_soil':areia?'ground_sand':'ground_grass_a'];
    ctx.drawImage(img,-w-1,-25,2*w+2,50);
    if(foco){ctx.fillStyle='#ffd28270';ctx.fill();}
    ctx.restore();
    ctx.strokeStyle=foco?'#ffe3a3':grade?'#e9ffc344':'#1123172b';
    ctx.lineWidth=foco?3:1;ctx.stroke();ctx.restore();
  }
  function desenhar(p,z,s,mov,foco,grade,ms){
    ctx.clearRect(0,0,900,590);ctx.imageSmoothingEnabled=false;limites.length=0;
    const m=s?MundoLab.mapa(p,s):[...p.mapas[z].join('')];
    let [hx,hy]=centro(z,s?s.pos:m.indexOf('@'));
    let pose='idle/down';
    if(mov){
      const [tx,ty]=centro(z,mov.i);
      pose='walk/'+(z===1?(tx!==hx?(tx<hx?'left':'right'):(ty<hy?'up':'down')):(ty<hy?'up':'down')+(tx<hx?'left':'right'));
      hx+=(tx-hx)*mov.t;hy+=(ty-hy)*mov.t;
    }
    if(z===1){
      ctx.fillStyle='#4e3426';ctx.fillRect(115,40,670,72);
      for(let x=120;x<780;x+=60)ctx.drawImage(artes.ground_deck,x,48,60,60);
      ctx.fillStyle='#3a281e';ctx.fillRect(114,32,672,12);ctx.fillRect(120,99,660,11);
      for(const x of [114,774])ctx.fillRect(x,40,12,502);
    }
    const piezas=[{x:hx,y:hy,c:'@'}];
    m.forEach((c,i)=>{
      const [x,y]=centro(z,i);
      piso(z,c,x,y,z===p.areia,grade,i===foco);
      if(!'.@~'.includes(c))piezas.push({x,y,c,i});
    });
    if(z===1){
      ctx.fillStyle='#301d1388';ctx.fillRect(126,110,648,9);
      ctx.fillStyle='#39251a';ctx.fillRect(126,97,648,13);
    }
    const textos=[];
    for(const {x,y,c,i} of piezas.sort((a,b)=>a.y-b.y)){
      ctx.save();ctx.translate(x,y);
      if(c!=='@'&&Math.abs(x-hx)<45&&y>hy&&y-hy<82)ctx.globalAlpha=.52;
      if(!'PnDF'.includes(c)){
        ctx.fillStyle='#0e171773';ctx.beginPath();ctx.ellipse(0,3,c==='H'?39:17,7,0,0,Math.PI*2);ctx.fill();
      }
      if(objetos[c]){
        const [id,h]=objetos[c],img=artes[id],w=h*img.naturalWidth/img.naturalHeight;
        ctx.drawImage(img,-w/2-(c==='H'?6:0),-h+(c==='H'?22:4),w,h);
        if(c!=='T')limites.push([x,y,w*.8,c==='H'?h-48:h,i]);
      }else if(c==='@'){
        const frames=QuadrosPersonagem[pose].frames;
        const [sx,sy,w,h,px,py]=frames[Efeitos.quadro(p.efeitos,ms,frames.length)],k=59/h;
        ctx.drawImage(artes.heroi,sx,sy,w,h,-px*k,-py*k,w*k,59);
      }else if(c==='N'){
        ctx.drawImage(artes.npc_alaric,Math.floor(ms/320)%5*96,0,96,96,-34,-64,68,68);
        textos.push([p.narrativa.nome,x,y-72]);limites.push([x,y,52,90,i]);
      }else if(c==='G'){
        ctx.drawImage(artes.chicken,Math.floor(ms/260)%3*32,0,32,32,-25,-46,50,50);
        limites.push([x,y,30,34,i]);
      }else if(c==='F'){
        if(s?.plantado)ctx.drawImage(artes.bush_berry,-15,-26,30,30);
        textos.push([s?.pronto?'Colher':'Horta',x,y-3]);
      }else{
        const nome=c==='P'?'↗ '+p.locais[z===0?2:0]:c==='D'?'↓ Sair':'Rota 2';
        textos.push([nome,Math.max(95,Math.min(805,x)),y,'#a8f3cd']);
        limites.push([x,y,Math.min(180,nome.length*8+25),20,i]);
      }
      ctx.restore();
    }
    Efeitos.desenhar(ctx,p.efeitos,ms,hx,hy,z===1?'':s?.clima);
    for(const args of textos)legenda(...args);
  }
  globalThis.CenaLab={desenhar,localizar,artes,objetos,pronto:Promise.all(Object.values(artes).map(i=>i.decode()))};
})();
