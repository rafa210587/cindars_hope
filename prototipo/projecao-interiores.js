// Vista elevada frontal. Todos os interiores urbanos usam os mesmos eixos
// da circulação. A escala compacta os vãos sem achatar paredes e personagens.
(()=>{
  'use strict';
  const cache=new WeakMap();
  function planta(geo){
    if(!geo?.house?.startsWith('House_'))return;
    if(cache.has(geo))return cache.get(geo);
    const {l,r,t,b}=geo.frame,mx=(l+r)/2,my=(t+b)/2;
    const k=.86,largura=k*(r-l),altura=k*(b-t);
    const ponto=(x,y)=>({x:mx+k*(x-mx),y:my+k*(y-my)});
    // O toque usa a área visível da peça e devolve o destino de circulação já validado.
    function objeto(x,y,pecas){
      const click=ponto(x,y);
      let best,depth=-Infinity;
      for(const p of geo.furniture){
        if(!p.approach||p.y<depth)continue;
        const base=ponto(p.x,p.y);
        // A frente e o perfil têm silhuetas diferentes. O toque acompanha a
        // vista atual mesmo depois de a planta já ter sido projetada.
        const size=globalThis.GiroPecas?.size?.(geo.house,p)??globalThis.MoveisVale?.interiorSize?.(p);
        const art=pecas?.[p.room+'/'+p.name]||pecas?.[p.name];
        const w=size?.[0]??art?.[1]??p.fixture?.width??p.support?.width;
        const h=size?.[1]??art?.[2]??p.height;
        if(!(w>0&&h>0))continue;
        if(Math.abs(click.x-base.x)>w*.45||click.y<base.y-h*.93||click.y>base.y+2)continue;
        depth=p.y;best=p;
      }
      return best;
    }
    const vista={mx,my,largura,altura,ponto,
      alvo(x,y,spots,pecas){
        const p=objeto(x,y,pecas);
        return p&&spots.find(s=>s.furniture===p.name&&(s.action||s.seat));
      },
      aproximar(x,y,pecas){return objeto(x,y,pecas)?.approach;},
      inversa(x,y){return {x:mx+(x-mx)/k,y:my+(y-my)/k};},
      piso(g){g.transform(k,0,0,k,mx*(1-k),my*(1-k));},
      parede(g,y){g.transform(1,0,0,1/k,0,y*(1-1/k));},
      emPe(g,x,y){g.transform(1/k,0,0,1/k,x*(1-1/k),y*(1-1/k));}
    };
    cache.set(geo,vista);return vista;
  }
  globalThis.ProjecaoInteriores={planta};
  if(typeof module!=='undefined')module.exports={planta};
})();
