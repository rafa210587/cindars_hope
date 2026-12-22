/* Estudos de figurino. Mantém os pontos de articulação de Piloto. */
globalThis.GurdAtlas=function(opt,actor,atlas,hybrid){
  const d=actor.sector,row=[2,1,0,1,2,4,3,4][d],flip=[1,4,7].includes(d);
  const c=opt.costume;
  const heads=[
    [50,11,49,54],[38,15,48,50],[66,20,45,49],[53,15,43,39],[43,18,45,39]
  ];
  const torsos=[[48,46,54,61],[45,45,49,62],[53,49,40,59],[47,43,56,62],[53,46,48,62]];
  const patch=(ctx,rect,x,y,w,h,poly)=>{
    ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(flip?-1:1,1);
    ctx.beginPath();for(const [u,v] of poly)ctx.lineTo((u-.5)*w,v*h);
    ctx.closePath();ctx.clip();
    ctx.drawImage(atlas,300+rect[0],row*150+rect[1],rect[2],rect[3],-w/2,0,w,h);
    ctx.restore();
  };
  opt.portrait=(ctx,p)=>{
    const h=(row>=3?24:32)*(hybrid?1.14:1);
    patch(ctx,heads[row],p.head[0]+p.dx*2,p.head[1]-17,hybrid?33:29,h,
      [[0,0],[1,0],[1,.7],[.82,1],[.18,1],[0,.7]]);
  };
  c.panel=(ctx,p,{part})=>{
    const w=row===2?24:row===0||row===3?32:29;
    part(p.chest,p.hip,w/2-2,10,['#162322','#25462c','#427033','#608b44','#9db850']);
    patch(ctx,torsos[row],(p.hip[0]+p.chest[0])/2,p.chest[1]-8,w,p.hip[1]-p.chest[1]+16,
      [[0,0],[1,0],[.91,.62],[.96,1],[.04,1],[.09,.62]]);
  };
};
