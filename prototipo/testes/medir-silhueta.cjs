// Confere os pixels do corpo depois que o cenário inteiro terminou de desenhar.
module.exports=function medirSilhueta(ativo,receber){
  for(const renderer of [globalThis.HeroiEquipado,PersonagemAnimado].filter(Boolean)){
    const draw=renderer.draw;
    renderer.draw=function(ctx,tex,x,y,height,pose){
      if(!tex || ctx.canvas.id!=='world' || !ativo())return draw.apply(this,arguments);
      const matrix=ctx.getTransform(),cx=matrix.a*x+matrix.e,cy=matrix.d*y+matrix.f;
      const h=Math.ceil(height*matrix.d),w=h;
      const rect=[Math.round(cx-w/2),Math.round(cy-h),w,h];
      const ler=()=>ctx.getImageData(...rect).data;
      const fundo=ler(),result=draw.apply(this,arguments);
      if(renderer===globalThis.HeroiEquipado&&!result)return result;
      const corpo=ler();
      queueMicrotask(()=>{
        const fim=ler();let reconheciveis=0,pintados=0,visiveis=0,superiores=0,superioresVisiveis=0;
        const diferenca=(a,b,i)=>Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
        for(let i=0;i<fim.length;i+=4){
          if(diferenca(corpo,fundo,i)<22)continue;
          pintados++;
          // Mesmo sob folhagem translúcida, a cor deve ficar mais perto do herói que do fundo.
          if(diferenca(fim,corpo,i)<diferenca(fim,fundo,i))reconheciveis++;
          const visivel=diferenca(corpo,fim,i)<12;
          if(visivel)visiveis++;
          if(Math.floor(i/4/w)<h*.52){superiores++;if(visivel)superioresVisiveis++;}
        }
        const taxa=pintados?visiveis/pintados:0;
        receber(taxa,superiores?superioresVisiveis/superiores:0,pintados?reconheciveis/pintados:0);
      });
      return result;
    };
  }
};
