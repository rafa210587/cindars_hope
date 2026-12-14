/* Enfeites da barraca azul da feira, em pixels da pintura original da cidade. */
(() => {
  const decorations={
    festival_plantio:['#315940','#9fb961',['...1...','1.121.1','.12121.','...2...','...2...']],
    festival_caravana:['#84442f','#e0ab69',['.11111.','12.2.21','1.222.1','12.2.21','.11111.']],
    festival_luas:['#413a69','#afa4ec',['.11..1.','11..11.','11..121','11..11.','.11..1.']],
    festival_torneio:['#833a39','#e6b580',['1.....1','.1...1.','..121..','..121..','.2...2.']],
    festival_colheita:['#86552b','#f0c85e',['.1.1.1.','.21212.','..212..','...2...','..121..']],
    festival_veus:['#55405e','#c799b4',['1111111','12.1.21','.11111.','..121..','...1...']],
    festival_vigilia:['#414f5d','#e4b971',['...1...','..121..','...2...','..111..','..111..']],
    festival_ano_novo:['#793d51','#f6c16b',['...1...','..121..','1122211','..121..','...1...']]
  };
  const spot={area:'festival',x:308/1250,y:399/833};
  function draw(ctx,id,time){
    const style=decorations[id];if(!style)return;
    const [cloth,trim,pattern]=style;
    ctx.save();ctx.scale(1536/1250,1024/833);ctx.translate(279,368);
    // Os galhardetes seguem a inclinação da lona e deixam o balcão visível.
    for(let i=0;i<5;i++){
      const x=i*7,y=-Math.round(i*2.3),offset=Math.round(Math.sin(time*2.6+i)*.8);
      ctx.fillStyle='#58412c';ctx.fillRect(x,y-1,7,2);
      ctx.fillStyle=i%2?trim:cloth;ctx.fillRect(x,y+1,5,3);
      ctx.fillRect(x+1,y+4,3,2);ctx.fillRect(x+2+offset,y+6,1,1);
    }
    // Estandarte suspenso do poste da frente, com o emblema de cada festa.
    ctx.fillStyle='#573b2b';ctx.fillRect(-1,0,13,2);
    ctx.fillStyle=cloth;ctx.fillRect(0,2,11,14);ctx.fillRect(1,16,9,2);ctx.fillRect(3,18,5,1);
    ctx.fillStyle=trim;ctx.fillRect(0,2,1,14);ctx.fillRect(10,2,1,14);
    pattern.forEach((row,y)=>[...row].forEach((v,x)=>{
      if(v!=='.'){ctx.fillStyle=v==='1'?trim:'#fff0bf';ctx.fillRect(2+x,6+y,1,1);}
    }));
    ctx.restore();
  }
  const api={spot,draw};globalThis.BarracaFestival=api;
  if(typeof module!=='undefined')module.exports=api;
})();
