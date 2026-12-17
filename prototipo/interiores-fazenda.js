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
  function dentro(s){
    if(s?.scene!=='farm'||!s.village?.anexo)return null;
    const id=s.village.anexo;
    if(id===s.village.home?.roomId){
      const p=globalThis.CasaAmpliada?.plan(s);
      if(p)planos[id]=p;
      return p||null;
    }
    return Object.hasOwn(planos,id)&&!planos[id].home?planos[id]:null;
  }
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
      estacao:p.id,posto:o.posto
    }));
    return [...lista,{...ponto(p,p.largura/2,p.profundidade-7),area:p.home?'homeDoor:'+(p.id==='hall'?'ground':'hall'):'sair-anexo',label:'Sair · '+p.nome}];
  }
  function faixa(g,cor,x,y,w,h){g.fillStyle=cor;g.fillRect(x,y,w,h);}
  function trilhaDeProducao(g,p){
    // A trama da passadeira marca também o ponto de uso de cada ferramenta.
    const centro=p.largura/2,base=p.profundidade;
    const cor={coop:'#875139',barn:'#68523b',cheese:'#396661',wine:'#723d47'}[p.id]||'#80363b';
    for(const o of p.objetos){
      if(!o.posto)continue;
      const [x,y]=o.interacao||[o.x,o.y+10];
      faixa(g,'#271b1866',x-18,y-6,37,14);
      faixa(g,cor,x-18,y-7,36,13);
      for(const dy of [-6,3])faixa(g,'#d5b97c',x-18,y+dy,36,1);
      for(let i=-16;i<18;i+=4)faixa(g,'#f3dda94a',x+i,y-5,1,8);
    }
    faixa(g,'#372419',centro-25,base-23,50,22);
    faixa(g,cor,centro-24,base-22,48,20);
    for(const dx of [-22,20])faixa(g,'#e9c787',centro+dx,base-22,2,20);
    // A tapeçaria da entrada reproduz a figura da placa externa. Duas
    // espigas de Thandra em ponto cruz ladeiam a figura de cada ofício.
    for(const dx of [-14,14]){
      faixa(g,'#e2bd75',centro+dx,base-18,1,13);
      for(let i=0;i<3;i++)for(const dir of [-1,1]){
        const u=centro+dx+dir*2,v=base-18+i*3;
        faixa(g,'#aa7230',u-1,v+1,3,2);
        faixa(g,'#ffe3a0',u-1,v,3,1);
        faixa(g,'#e2bd75',u-dir,v+1,1,1);
      }
    }
    const obra=globalThis.ObrasRurais;
    if(obra?.plans?.[p.id])obra.icon(g,p.id,centro-6,base-18);
  }
  function estrutura(g,p){
    const w=p.largura,h=p.profundidade;
    const escuro='#33221e',madeira=p.parede||'#825033',claro='#ba8050';
    for(const x of [-7,w-2]){
      faixa(g,escuro,x,-39,9,h+45);
      faixa(g,madeira,x+1,-37,6,h+42);
      faixa(g,claro,x+2,-37,1,h+41);
      for(const y of [0,Math.floor(h/2),h-8]){
        faixa(g,escuro,x-1,y,11,8);faixa(g,'#665543',x,y+1,9,4);
        faixa(g,'#ceab69',x+4,y+2,2,2);
      }
    }
    for(const x of [0,w/2+21]){
      const largura=w/2-21;
      faixa(g,escuro,x,h-3,largura,9);
      faixa(g,madeira,x,h-2,largura,5);
      faixa(g,claro,x,h-2,largura,2);
      for(let dx=7;dx<largura-4;dx+=22)faixa(g,escuro,x+dx,h,2,2);
    }
    for(const x of [w/2-27,w/2+20]){
      faixa(g,escuro,x,h-10,8,16);faixa(g,madeira,x+1,h-9,6,12);
      faixa(g,claro,x+1,h-9,6,4);faixa(g,'#e2b86e',x+2,h-9,4,1);
    }
    faixa(g,'#493025',-8,-41,w+16,8);faixa(g,claro,-7,-40,w+14,2);
    for(const x of [8,w-9]){
      for(let i=0;i<12;i++)faixa(g,madeira,x<20?x+i:x-i-4,-22-i,5,4);
      faixa(g,escuro,x-1,-31,2,10);
      faixa(g,escuro,x-5,-22,10,14);
      faixa(g,'#b96a32',x-4,-20,8,9);faixa(g,'#ffcb67',x-3,-19,6,7);
      faixa(g,'#fff6bd',x-2,-18,3,5);faixa(g,'#986139',x-4,-10,8,1);
      for(const r of [16,11,7]){
        g.fillStyle='#ffb74a15';g.beginPath();g.arc(x,-16,r,0,Math.PI*2);g.fill();
      }
    }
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
    // Friso contínuo na base da parede e pequenos montantes tornam o cômodo mais acabado.
    ctx.fillStyle=adega?'#44383a':'#524331';ctx.fillRect(0,1,w,4);
    ctx.fillStyle=adega?'#a08062':'#b58b59';ctx.fillRect(0,1,w,1);
    for(let x=16;x<w;x+=64){
      ctx.fillStyle=adega?'#3a3030':'#62452f';ctx.fillRect(x,-35,2,34);
      ctx.fillStyle=adega?'#9b7657':'#b18a5b';ctx.fillRect(x+2,-34,1,31);
    }
    ctx.fillStyle='#bb9b69';ctx.fillRect(w/2-21,h-2,42,4);
    if(p.decorar)p.decorar(ctx,draw);
    trilhaDeProducao(ctx,p);
    estrutura(ctx,p);
    ctx.save();ctx.beginPath();ctx.rect(0,0,w,h);ctx.clip();
    const sombra=ctx.createLinearGradient(0,0,0,22);
    sombra.addColorStop(0,'#211b1b55');sombra.addColorStop(1,'#211b1b00');
    ctx.fillStyle=sombra;ctx.fillRect(0,0,w,22);
    const janelas=laticinio?[91]:adega?[121]:galinheiro?[24,192]:[72,180,298];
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
  // Os postos adicionais ficam em uma prateleira suspensa e não estreitam
  // os corredores do interior. O sinal de cada posto lê a sua própria fila.
  function equipment(g,p,s,level){
    const stock=p.id==='barn'||p.id==='coop',coop=p.id==='coop';
    const x=coop?130:p.id==='barn'?181:p.id==='wine'?135:140;
    g.save();g.translate(x,-4);
    const rect=(c,x,y,w,h)=>faixa(g,c,x,y,w,h);
    const wood='#905531',dark='#432820',brass='#e4a656',cream='#ffe4a1';
    rect(dark,-32,-3,64,6);rect(wood,-31,-2,62,4);rect(brass,-31,-2,62,1);
    if(globalThis.MoveisVale?.sheet.naturalWidth){
      MoveisVale.sprite(g,'ground_deck',0,2,4,62);
      for(const end of [-30,25]){
        rect(dark,end,-2,5,7);rect('#97613b',end+1,-2,3,6);
        rect(cream,end+2,-1,1,1);rect(brass,end+2,2,1,1);
      }
    }
    if(stock){
      const egg=s.village.husbandry?.breeding?.[p.id];
      const lamp=egg&&Math.sin(performance.now()*.004)>.15?'#fffad6':cream;
      rect(dark,-29,-26,26,24);rect(wood,-28,-25,24,22);rect(brass,-27,-24,22,1);
      if(globalThis.MoveisVale?.sheet.naturalWidth)MoveisVale.sprite(g,'crate',-16,-2,25,26);
      rect(dark,-26,-21,20,16);rect(egg?'#b65428':'#73533b',-25,-20,18,14);
      if(coop){
        for(const q of [-22,-16,-10]){
          rect('#a98951',q-2,-10,5,4);rect(lamp,q-2,-13,5,6);rect('#ffffe1',q-1,-15,3,5);
        }
        rect('#ffca49',-21,-20,11,2);
      }else{
        rect(lamp,-18,-19,5,11);rect(lamp,-22,-16,13,5);
        rect('#f38758',-17,-17,3,7);rect('#f38758',-19,-15,7,3);
      }
      if(level===3){
        rect(dark,4,-27,26,12);rect('#738381',5,-26,24,10);rect('#bdc6a1',6,-25,21,2);
        for(let i=0;i<8;i++)rect(dark,5+i,-16+i,24-i*2,1);
        rect(brass,12,-16,10,15);rect(cream,13,-16,2,15);
        const t=Math.floor(performance.now()/180)%4;
        for(let i=0;i<5;i++)rect(wood,16,-17+i*3+t%3,6,1);
        rect(dark,9,-6,17,4);rect(brass,10,-5,15,2);
      }
    }else{
      const wine=p.id==='wine';
      for(let index=1;index<level;index++){
        const left=index===1?-27:4,job=s.village.stationJobs?.[p.id+':'+index];
        const color=wine?'#93506d':'#d9ae41';
        rect(dark,left,-22,23,20);rect(wood,left+1,-21,21,18);
        for(let j=1;j<5;j++)rect('#b97b43',left+j*4,-21,2,18);
        for(const band of [-20,-8]){
          rect('#3b3b39',left-1,band,25,4);rect('#a99778',left,band+1,23,1);
          for(const end of [left+1,left+20])rect(brass,end,band+2,2,1);
        }
        rect(dark,left+6,-17,11,9);rect(color,left+7,-16,9,7);
        for(let k=0;k<=index;k++)rect(cream,left+9+k*2,-15,1,5);
        if(job){
          rect(dark,left+8,-29,7,7);rect(job.ready<=s.day?'#b8ed82':brass,left+9,-28,5,5);
          rect(cream,left+10,-27,2,2);
        }
      }
    }
    g.restore();
  }
  function atores(p,draw,get,s){
    const materiais=get?.('arte/fazenda/mobiliario.png');
    const objects=p.objetos.map(o=>{
      const pos=ponto(p,o.x,o.y);
      return {x:pos.x*W,y:pos.y*H,height:o.h,draw(ctx){
        ctx.save();ctx.translate((W-p.largura)/2,(H-p.profundidade)/2);
        if(o.base&&!o.sombraPropria){
          const [w,d]=o.base;
          ctx.fillStyle='#29231d45';ctx.beginPath();ctx.ellipse(o.x+2,o.y-d*.23+1,w*.51,d*.47+1,0,0,Math.PI*2);ctx.fill();
        }
        if(materiais&&Number.isInteger(o.material)){
          const col=o.material%4,row=Math.floor(o.material/4);
          ctx.drawImage(materiais,col*112,row*88,112,88,o.x-56,o.y-84,112,88);
        }else if(o.desenhar)o.desenhar(ctx,o.x,o.y,s);
        else draw(ctx,o.sprite,o.x,o.y,o.h,0,o.w);
        if(o.detalhar)o.detalhar(ctx,o.x,o.y,s);
        ctx.restore();
      }};
    });
    const level=s?.village?.buildingLevels?.[p.id]||1;
    if(level>=2&&['coop','barn','cheese','wine'].includes(p.id)){
      const pos=ponto(p,p.largura/2,1);
      objects.push({x:pos.x*W,y:pos.y*H,height:40,draw(g){
        g.save();g.translate((W-p.largura)/2,(H-p.profundidade)/2);equipment(g,p,s,level);g.restore();
      }});
    }
    return objects;
  }
  const api={planos,dentro,livre,ponto,pontos,chao,atores,trilhaDeProducao};
  globalThis.AnexosFazenda=api;if(typeof module!=='undefined')module.exports=api;
})();
