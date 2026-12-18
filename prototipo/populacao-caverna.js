/* Orçamento de criaturas calibrado nas medianas de 24 expedições por andar. */
(() => {
  'use strict';
  // Chefes ocupam vagas do elenco. A geometria só limita posições fisicamente disponíveis.
  function orcamento(andar,chefes=0){
    const base=Math.round((32+(andar-1)*.36)*1.70);
    const comuns=Math.round(base*1.25)-chefes;
    return chefes+Math.round(comuns*1.15);
  }
  // A mesma malha serve para medir o chão e encontrar um percurso entre patamares.
  function medir(mine,escala,inicio,fim,livre){
    const cols=mine.rows[0].length,rows=mine.rows.length,total=cols*rows,cell=mine.cell*escala;
    const aberta=new Uint8Array(total);
    let primeiro=-1,ultimo=-1,dInicio=Infinity,dFim=Infinity;
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const x=(i+.5)/cols,y=(j+.5)/rows;
      if(mine.rows[j][i]!=='.'||!livre(x,y))continue;
      const k=j*cols+i;
      aberta[k]=1;
      const da=((x-inicio.x)*cols)**2+((y-inicio.y)*rows)**2;
      const db=((x-fim.x)*cols)**2+((y-fim.y)*rows)**2;
      if(da<dInicio){dInicio=da;primeiro=k;}
      if(db<dFim){dFim=db;ultimo=k;}
    }
    if(primeiro<0)return {area:0,percurso:0};
    const fila=new Int32Array(total),dist=new Float64Array(total);
    dist.fill(-1);fila[0]=primeiro;dist[primeiro]=0;
    let n=1;
    const dirs=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]];
    for(let i=0;i<n;i++){
      const a=fila[i],x=a%cols,y=Math.floor(a/cols);
      for(const [dx,dy] of dirs){
        const k=a+dx+dy*cols;
        if(x+dx<0||x+dx>=cols||y+dy<0||y+dy>=rows||!aberta[k]||dist[k]>=0)continue;
        if(dx&&dy&&(!aberta[a+dx]||!aberta[a+dy*cols]))continue;
        dist[k]=dist[a]+(dx&&dy?Math.SQRT2:1);
        fila[n++]=k;
      }
    }
    return {area:n*cell*cell,percurso:dist[ultimo]<0?0:(Math.sqrt(dInicio)+dist[ultimo]+Math.sqrt(dFim))*cell};
  }
  const api={orcamento,medir};globalThis.PopulacaoCaverna=api;
  if(typeof module!=='undefined')module.exports=api;
})();
