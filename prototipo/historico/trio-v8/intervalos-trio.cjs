// Executado apenas na oficina. Trabalha com as poses finais do catálogo,
// inclusive as correções de frente e costas selecionadas pelo jogo.
module.exports=async function prepare(trio,articulate){
  const api=IsoCriaturas;
  api.usarArquivoAnterior=true;
  await Promise.all([api.ready,api.fixReady,...trio.flatMap(id=>[LotesIso.load(id)?.decode(),LotesIso.loadFix(id)?.decode()])]);
  const pixels=new WeakMap(),fields=new WeakMap();
  function read(im){
    if(!pixels.has(im))pixels.set(im,im.getContext('2d').getImageData(0,0,160,160).data);
    return pixels.get(im);
  }
  // Procura a mesma região do desenho na pose vizinha. Penaliza saltos,
  // principalmente em zonas ocluídas e nas partículas do especial.
  function track(a,b){
    if(!fields.has(a))fields.set(a,new Map());
    const map=fields.get(a);
    if(map.has(b))return map.get(b);
    const A=read(a),B=read(b),grid=[];
    for(let y=0;y<=160;y+=8)for(let x=0;x<=160;x+=8){
      const patch=[];
      for(let j=-6;j<=6;j+=2)for(let i=-6;i<=6;i+=2){
        const p=4*((y+j)*160+x+i);
        if(A[p+3]>100)patch.push(p);
      }
      let dx=0,dy=0,best=Infinity;
      if(patch.length>=5){
        function search(u,v,r,s){
          for(let j=v-r;j<=v+r;j+=s)for(let i=u-r;i<=u+r;i+=s){
            let cost=(i*i+j*j)*.52*patch.length;
            for(const p of patch){
              const q=p+4*(j*160+i);
              cost+=B[q+3]>100?Math.min(180,Math.abs(A[p]-B[q])+Math.abs(A[p+1]-B[q+1])+Math.abs(A[p+2]-B[q+2])):190;
              if(cost>=best)break;
            }
            if(cost<best){best=cost;dx=i;dy=j}
          }
        }
        search(0,0,12,3);search(dx,dy,2,1);
      }
      grid.push([dx,dy]);
    }
    map.set(b,grid);return grid;
  }
  function between(a,b,t){
    const grid=track(a,b),src=new Uint32Array(read(a).buffer);
    const c=document.createElement('canvas');c.width=c.height=160;
    const ctx=c.getContext('2d'),im=ctx.createImageData(160,160),out=new Uint32Array(im.data.buffer);
    for(let y=0;y<160;y++)for(let x=0;x<160;x++){
      const n=(y>>3)*21+(x>>3),u=(x%8)/8,v=(y%8)/8;
      const delta=i=>Math.round(t*((1-v)*((1-u)*grid[n][i]+u*grid[n+1][i])+v*((1-u)*grid[n+21][i]+u*grid[n+22][i])));
      const sx=x-delta(0),sy=y-delta(1);
      if(sx>=0&&sx<160&&sy>=0&&sy<160)out[y*160+x]=src[sy*160+sx];
    }
    ctx.putImageData(im,0,0);return c;
  }
  window.exportRow=(id,row)=>{
    const c=document.createElement('canvas');c.width=2560;c.height=articulate&&row===1?2560:1280;
    const g=c.getContext('2d'),map=FichasCriaturas[id][2];
    const action=Object.keys(map).find(a=>map[a]===row)||'';
    for(let d=0;d<8;d++){
      const angle=d*Math.PI/4,{dir,facing}=CriaturasAnimadas.direction(Math.cos(angle),Math.sin(angle));
      const poses=Array.from({length:16},(_,k)=>api.tile(id,[row,k],dir,action,{facing}));
      if(articulate&&row===1){
        // Base com os dois apoios visíveis. O mesmo recorte percorre o ciclo
        // inteiro para não trocar rosto, mãos ou comprimento das pernas.
        const body=id===trio[1]?poses[0]:api.tile(id,[0,0],dir,'',{facing});
        for(let h=0;h<32;h++){
          const im=articulate(body,trio.indexOf(id),row,h/2,dir);
          g.save();g.translate(160*(h>>1)+80,160*(d+8*(h%2)));
          g.scale(body.authoredSides?1:facing,1);g.drawImage(im,-80,0);g.restore();
        }
        continue;
      }
      for(let k=0;k<16;k++){
        const a=poses[k];
        if(!a)throw Error([id,row,d,k].join('/'));
        let end=k+1;
        while(end<16&&poses[end]===a)end++;
        let start=k;
        while(start>0&&poses[start-1]===a)start--;
        const b=poses[end]||(row<=1?poses[0]:null);
        // Preserva cada pose-chave e a liberação. Nenhum efeito de impacto
        // pode entrar antes da fase 8, mesmo durante a antecipação.
        const t=(k-start)/(end-start);
        const base=(!articulate||row<4)&&b&&a!==b&&t&&!(row>=4&&k===8)?between(a,b,t*(row===1?.72:.50)):a;
        const im=articulate?articulate(base,trio.indexOf(id),row,k,dir):base;
        g.save();g.translate(160*k+80,160*d);
        g.scale(a.authoredSides?1:facing,1);g.drawImage(im,-80,0);g.restore();
      }
    }
    return c.toDataURL().split(',')[1];
  };
};
