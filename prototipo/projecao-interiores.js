// Planta em coordenadas de circulação. Os vetores da fachada e da lateral
// definem o piso. Paredes mantêm a vertical e personagens ficam de pé.
(()=>{
  'use strict';
  // Inclinação da frente, avanço lateral em profundidade e escala dos eixos.
  const eixos={
    Inn:[-.16,.43,.94,.92], CarvalhoTorto:[-.16,.43,.78,.95], AnimalYard:[.11,-.29,.81,.91], Fishery:[.24,-.59,.93,.89],
    AlchemyLab:[-.17,.42,.93,.93], Dagna:[.13,-.4,.91,.94], Residential_1:[-.19,.48,.94,.94], Residential_4:[-.11,.36,.83,.96],
    Temple:[-.105,.32,.98,.94], Chamber:[-.095,.30,.99,.95], Manor:[.17,-.44,.91,.95], Prison:[.12,-.35,.83,.94],
    MarketHall:[-.22,.56,.93,.91], Residential_2:[.10,-.32,.93,.91], Residential_3:[-.14,.38,.88,.96],
    Archive:[-.095,.31,.91,.93], Registry:[-.075,.26,.9,.95], Pip:[-.13,.37,.92,.93], Tovin:[.11,-.31,.94,.93], GateKeeper:[.12,-.32,.86,.92],
    Blacksmith:[-.135,.38,.96,.91], Workshop:[-.10,.32,.96,.94], Tannery:[-.15,.42,.93,.92],
    Bakery:[-.16,.39,.95,.90],
  };
  const cache=new WeakMap();
  function planta(geo){
    if(!geo)return;
    if(cache.has(geo))return cache.get(geo);
    const e=eixos[geo.house?.replace(/^House_/,'')];
    if(!e)return;
    const [b,c,a,d]=e,det=a*d-b*c,{l,r,t,b:f}=geo.frame;
    const mx=(l+r)/2,my=(t+f)/2;
    const u=mx-a*mx-c*my,v=my-b*mx-d*my;
    const ponto=(x,y)=>({x:a*x+c*y+u,y:b*x+d*y+v});
    const largura=a*(r-l)+Math.abs(c)*(f-t),altura=d*(f-t)+Math.abs(b)*(r-l);
    // O toque usa a área visível da peça e devolve o destino de circulação já validado.
    function alvo(x,y,spots,pecas){
      const click=ponto(x,y);
      let best,depth=-Infinity;
      for(const p of geo.furniture){
        if(!geo.program.actions?.[p.name]||p.y<depth)continue;
        const base=ponto(p.x,p.y);
        const [,w,h]=pecas?.[p.name]||[0,p.sprite==='bed'?71:p.fixture?.width||45,p.height];
        if(Math.abs(click.x-base.x)>w*.45||click.y<base.y-h*.93||click.y>base.y+2)continue;
        const spot=spots.find(s=>s.furniture===p.name);
        if(spot){depth=p.y;best=spot;}
      }
      return best;
    }
    const vista={alvo,lado:Math.sign(c),mx,my,largura,altura,ponto,
      inversa(x,y){return {x:(d*(x-u)-c*(y-v))/det,y:(a*(y-v)-b*(x-u))/det};},
      piso(g){g.transform(a,b,c,d,u,v);},
      // Substitui só o vetor vertical da parede. O rodapé continua sobre o piso.
      parede(g,y){g.transform(1,0,-c/det,a/det,c*y/det,y*(1-a/det));},
      emPe(g,x,y){
        g.translate(x,y);g.transform(d/det,-b/det,-c/det,a/det,0,0);g.translate(-x,-y);
      }
    };
    cache.set(geo,vista);return vista;
  }
  globalThis.ProjecaoInteriores={planta};
  if(typeof module!=='undefined')module.exports={planta};
})();
