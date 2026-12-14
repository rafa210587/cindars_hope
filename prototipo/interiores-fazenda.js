/* Plantas dos anexos do vale, em pixels locais do chão. */
(()=>{
  'use strict';
  if(typeof module!=='undefined'){
    for(const id of ['coop','barn','cheese','wine'])require('./interiores-fazenda/'+id+'.js');
  }
  const planos=globalThis.PlantasDaFazenda;
  const W=1536,H=1024;
  function ponto(p,x,y){
    return {x:(W/2-p.largura/2+x)/W,y:(H/2-p.profundidade/2+y)/H};
  }
  const dentro=s=>s?.scene==='farm'&&Object.hasOwn(planos,s.village?.anexo)?planos[s.village.anexo]:null;
  function livre(p,x,y){
    x=(x-.5)*W+p.largura/2;y=(y-.5)*H+p.profundidade/2;
    const escala=(globalThis.FazendaVisual||require('./fazenda-visual.js')).escala;
    const rx=8/escala,ry=4/escala;
    if(x<rx||x>p.largura-rx||y<ry+2||y>p.profundidade-ry-1)return false;
    if(y+ry>p.profundidade-2&&Math.abs(x-p.largura/2)+rx>21)return false;
    return !p.objetos.some(o=>{
      if(!o.base)return false;
      const dx=Math.max(0,Math.abs(x-o.x)-o.base[0]/2);
      const dy=Math.max(0,y-o.y,o.y-o.base[1]-y);
      return (dx/rx)**2+(dy/ry)**2<1;
    });
  }
  function pontos(p){
    const lista=p.objetos.filter(o=>o.acao).map(o=>({
      ...ponto(p,o.interacao?.[0]??o.x,o.interacao?.[1]??o.y+10),area:o.acao,label:o.nome,
      estacao:p.id
    }));
    return [...lista,{...ponto(p,p.largura/2,p.profundidade-7),area:'sair-anexo',label:'Sair · '+p.nome}];
  }
  function trilhaDeProducao(ctx,p){
    const rotas={
      coop:[[27,113],[60,122],[64,39]],
      barn:[[44,180],[70,114],[311,155]],
      cheese:[[45,55],[207,119],[231,55]],
      wine:[[47,137],[59,80],[232,49],[269,137]]
    };
    const rota=rotas[p.id];if(!rota)return;
    // Marcas discretas ligam insumo, estação e saída sem criar volumes ou colisores.
    ctx.save();ctx.lineCap='square';ctx.lineJoin='miter';
    ctx.strokeStyle=p.id==='wine'?'#c4945c58':p.id==='barn'?'#b68c4c62':p.id==='coop'?'#c4a15362':'#9ab9a96b';ctx.lineWidth=2;
    ctx.beginPath();ctx.moveTo(rota[0][0],rota[0][1]);
    for(const [x,y] of rota.slice(1))ctx.lineTo(x,y);
    ctx.stroke();
    for(let i=0;i<rota.length;i++){
      const [x,y]=rota[i],final=i===rota.length-1;
      ctx.fillStyle=final?'#dfc995a8':p.id==='wine'?'#b98751a0':p.id==='barn'?'#b68c4c91':p.id==='coop'?'#c4a15391':'#a7c6b5a0';
      ctx.fillRect(x-4,y-4,8,8);ctx.fillStyle='#453a2d';ctx.fillRect(x-2,y-2,4,4);
      if(i>0){
        const [px,py]=rota[i-1],dx=Math.sign(x-px),dy=Math.sign(y-py);
        const mx=Math.round((x+px)/2),my=Math.round((y+py)/2);
        ctx.fillStyle='#e2d4b274';ctx.fillRect(mx-dy*3-1,my+dx*3-1,2,2);ctx.fillRect(mx+dy*3-1,my-dx*3-1,2,2);
      }
    }
    ctx.restore();
  }
  function chao(ctx,p,draw){
    const adega=p.id==='wine',laticinio=p.id==='cheese',galinheiro=p.id==='coop';
    ctx.fillStyle=adega?'#211d20':laticinio?'#232928':'#25241d';ctx.fillRect(0,0,W,H);
    ctx.save();ctx.translate((W-p.largura)/2,(H-p.profundidade)/2);
    const w=p.largura,h=p.profundidade;
    ctx.fillStyle='#171711';ctx.fillRect(-6,-39,w+14,h+50);
    ctx.fillStyle='#433b30';ctx.fillRect(-6,-38,w+12,h+44);
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    if(p.piso==='madeira'){
      for(let y=0;y<h+32;y+=32)for(let x=-32;x<w+32;x+=40)draw(ctx,'ground_deck',x+((y/32)%2)*19,y,32,0,40);
      // Veios curtos e pregos alternados dão escala às tábuas sem competir com os móveis.
      for(let y=15,row=0;y<h;y+=32,row++)for(let x=18+(row%2)*19;x<w-12;x+=40){
        ctx.fillStyle='#d2b78428';ctx.fillRect(x,y,7,1);
        ctx.fillStyle='#3a302532';ctx.fillRect(x+13,y+8,2,1);
      }
    }else{
      const cores=adega?['#69615c','#736b60','#665d5b','#756d63']:['#989d8d','#929989','#a0a594','#929b92'];
      const altura=adega?14:12,largura=adega?31:18;
      for(let y=0;y<h;y+=altura)for(let col=-1;col*largura<w;col++){
        const linha=y/altura,sx=col*largura+(linha%2)*Math.floor(largura/2);
        const variacao=Math.abs(col*13+linha*7)%4;
        ctx.fillStyle=cores[variacao];ctx.fillRect(sx,y,largura-1,altura-1);
        ctx.fillStyle=adega?'#898073':'#b6baaa';ctx.fillRect(sx+1,y,largura-4,1);
        ctx.fillStyle=adega?'#534e49':'#737d72';ctx.fillRect(sx+3,y+altura-2,largura-5,1);
        if(adega&&variacao===2){
          ctx.fillRect(sx+8,y+5,5,1);ctx.fillRect(sx+12,y+6,4,1);
        }
      }
    }
    ctx.restore();
    trilhaDeProducao(ctx,p);
    ctx.save();ctx.beginPath();ctx.rect(0,-38,w,41);ctx.clip();
    for(let x=0;x<w;x+=24)draw(ctx,p.piso==='madeira'?'wall_plank':'wall_stone',x+12,2,39,0,24);
    if(laticinio){ctx.fillStyle='#d7dfc594';ctx.fillRect(0,-37,w,37);}
    if(adega){ctx.fillStyle='#62526440';ctx.fillRect(0,-37,w,37);}
    ctx.fillStyle='#433426';ctx.fillRect(0,-37,w,5);
    ctx.fillStyle=adega?'#807360':'#ab895e';ctx.fillRect(0,-37,w,2);
    ctx.fillStyle='#302c2570';ctx.fillRect(0,-1,w,4);
    if(galinheiro){
      for(const x of [24,192]){draw(ctx,'window_wood',x,-5,18,0,27);}
    }
    ctx.restore();
    ctx.fillStyle=p.parede||'#735139';ctx.fillRect(-5,-36,5,h+40);ctx.fillRect(w,-36,5,h+40);
    // Friso contínuo na base da parede e pequenos montantes tornam o cômodo mais acabado.
    ctx.fillStyle=adega?'#44383a':'#524331';ctx.fillRect(0,1,w,4);
    ctx.fillStyle=adega?'#a08062':'#b58b59';ctx.fillRect(0,1,w,1);
    for(let x=16;x<w;x+=64){
      ctx.fillStyle=adega?'#3a3030':'#62452f';ctx.fillRect(x,-35,2,34);
      ctx.fillStyle=adega?'#9b7657':'#b18a5b';ctx.fillRect(x+2,-34,1,31);
    }
    ctx.fillRect(0,h-1,w/2-21,5);ctx.fillRect(w/2+21,h-1,w/2-21,5);
    ctx.fillStyle=adega?'#938573':'#b6a282';
    ctx.fillRect(-5,-37,2,h+38);ctx.fillRect(w+3,-37,2,h+38);
    ctx.fillRect(0,h-2,w/2-21,1);ctx.fillRect(w/2+21,h-2,w/2-21,1);
    ctx.fillStyle='#bb9b69';ctx.fillRect(w/2-21,h-2,42,4);
    if(p.decorar)p.decorar(ctx,draw);
    // Luz baixa de lamparinas nas laterais. Mantém as áreas de circulação desimpedidas.
    ctx.save();ctx.globalAlpha=.42;
    for(const x of [14,w-15]){
      ctx.fillStyle=adega?'#d99e6b':'#e8c77f';ctx.fillRect(x-2,-26,4,7);
      ctx.fillStyle='#f4d79a';ctx.fillRect(x-1,-25,2,3);
      ctx.fillStyle=adega?'#d69d7020':'#e9cc8520';
      ctx.beginPath();ctx.moveTo(x-3,-20);ctx.lineTo(x+3,-20);ctx.lineTo(x+20,15);ctx.lineTo(x-20,15);ctx.closePath();ctx.fill();
    }
    ctx.restore();
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    const sombra=ctx.createLinearGradient(0,0,0,22);
    sombra.addColorStop(0,'#211b1b55');sombra.addColorStop(1,'#211b1b00');
    ctx.fillStyle=sombra;ctx.fillRect(0,0,w,22);
    const janelas=laticinio?[91]:adega?[121]:galinheiro?[24,192]:[72,298];
    for(const x of janelas){
      ctx.fillStyle=laticinio?'#fff4c523':adega?'#f2bd8121':'#ffd89120';
      for(const dx of [-8,2]){
        ctx.beginPath();ctx.moveTo(x+dx,1);ctx.lineTo(x+dx+6,1);
        ctx.lineTo(x+dx+20,33);ctx.lineTo(x+dx+12,33);ctx.closePath();ctx.fill();
      }
    }
    ctx.restore();
    ctx.restore();
  }
  function atores(p,draw,get){
    const materiais=get?.('arte/fazenda/mobiliario.png');
    return p.objetos.map(o=>{
      const pos=ponto(p,o.x,o.y);
      return {x:pos.x*W,y:pos.y*H,height:o.h,draw(ctx){
        ctx.save();ctx.translate((W-p.largura)/2,(H-p.profundidade)/2);
        if(o.base){
          const [w,d]=o.base;
          ctx.fillStyle='#29231d45';ctx.beginPath();ctx.ellipse(o.x+2,o.y-d*.23+1,w*.51,d*.47+1,0,0,Math.PI*2);ctx.fill();
        }
        if(materiais&&Number.isInteger(o.material)){
          const col=o.material%4,row=Math.floor(o.material/4);
          ctx.drawImage(materiais,col*112,row*88,112,88,o.x-56,o.y-84,112,88);
        }else if(o.desenhar)o.desenhar(ctx,o.x,o.y);
        else draw(ctx,o.sprite,o.x,o.y,o.h,0,o.w);
        ctx.restore();
      }};
    });
  }
  const api={planos,dentro,livre,ponto,pontos,chao,atores,trilhaDeProducao};
  globalThis.AnexosFazenda=api;if(typeof module!=='undefined')module.exports=api;
})();
