// Acabamento das juntas no trabalho em pé. A pose e a ordem de oclusão
// continuam nas mãos de Piloto e Oficina. Cada recorte pertence à célula
// frontal neutra do próprio morador, em pixels do atlas de 96 px.
globalThis.refinarCamadasOficio=(()=>{
  'use strict';
  // Manga, punho e mão [x,y,largura,altura]. Usar apenas a face interna
  // de cada material. O contorno vem do volume articulado, inclusive
  // quando o braço se projeta em direção à câmera.
  const tecidos={
    corvus:    {mao:[29,59,5,5]},
    mella:     {mao:[63,53,4,4]},
    orlan:     {mao:[67,60,5,4]},
    alaric:    {manga:[60,46,7,10],punho:[64,60,8,7],mao:[65,69,5,4],fio:'#d7ae58',placa:1.2},
    dagna:     {manga:[63,43,6,9],punho:[67,55,6,8],mao:[68,65,4,3],fio:'#b88b62',placa:.7},
    eiran:     {manga:[60,52,4,6],punho:[60,57,5,3],mao:[60,62,5,5],fio:'#cb9a4f'},
    gruta:     {manga:[27,47,5,8],punho:[23,54,7,5],mao:[23,65,5,5],fio:'#9e5332',folga:.6},
    // Escamas e tiras de couro acima da cauda, sem a picareta do outro braço.
    hess:      {manga:[54,37,8,12],punho:[57,52,9,8],mao:[55,62,6,5],fio:'#c68142',placa:.6},
    hund:      {manga:[64,44,7,7],punho:[64,53,8,6],mao:[64,60,7,6],placa:.7},
    liora:     {manga:[58,46,4,7],punho:[60,54,5,4],mao:[55,55,4,4],fio:'#edbd6c'},
    maelor:    {manga:[61,46,4,10],punho:[62,59,6,3],mao:[62,63,6,5],fio:'#8292af'},
    mara:      {manga:[60,51,4,8],punho:[62,58,4,4],mao:[63,63,4,4],fio:'#efc685'},
    mirela:    {manga:[31,54,4,6],punho:[28,59,6,4],mao:[29,64,4,5],fio:'#fac257'},
    nimble:    {manga:[62,51,4,7],punho:[64,58,6,5],mao:[64,66,5,6],fio:'#afbc61'},
    nymiriano: {manga:[35,49,5,8],punho:[33,57,5,5],mao:[33,63,4,5],fio:'#90e3e8'},
    ozzra:     {manga:[60,52,4,6],punho:[62,58,5,5],mao:[61,63,3,4],fio:'#4da8ac'},
    pip:       {manga:[60,56,4,5],punho:[62,62,4,5],mao:[56,63,5,5],fio:'#f6cb74'},
    renko:     {manga:[60,51,6,5],punho:[60,56,6,3],mao:[57,61,6,5],fio:'#cf8f41'},
    savra:     {manga:[58,47,5,10],punho:[63,59,5,5],mao:[63,66,4,4],fio:'#edb240'},
    sylveth:   {manga:[58,54,3,6],punho:[59,60,5,4],mao:[61,65,3,2],fio:'#c4dd76'},
    thalindra: {manga:[60,49,4,7],punho:[61,56,6,5],mao:[62,62,4,4],fio:'#deaf65'},
    tibbet:    {manga:[63,53,6,9],punho:[63,62,9,5],mao:[62,69,6,5],fio:'#b38242',folga:.8},
    tovin:     {manga:[63,48,5,8],punho:[65,56,6,5],mao:[56,59,6,5],fio:'#dfb456',folga:.6},
    // A capa do viajante é reconstruída em elenco-articulado. A manga
    // segue essa paleta porque o atlas não fornece tecido contínuo.
    vaalara_wanderer_01:{mao:[66,65,5,4],folga:1},
    velorin:   {manga:[31,46,5,6],punho:[28,52,6,5],mao:[29,59,5,5],fio:'#c4d2d4'},
    yael:      {manga:[58,46,3,8],punho:[59,60,5,4],mao:[59,65,5,3],fio:'#9cc4ef'},
    // A mão livre de Zrix fica entre a borda do manto e a cauda.
    zrix:      {manga:[62,54,7,6],punho:[65,60,6,5],mao:[65,66,5,5],fio:'#c19259'}
  };
  const vinho=['#301318','#471821','#64242a','#923537','#b55448'];
  const couro=['#241617','#40271e','#65412b','#935c37','#bc8652'];
  const creme=['#645043','#9d815e','#c9ae86','#f2d6ae','#fff5d5'];

  // Gira só o tecido ao redor da costura. Limitar o eixo visível ao
  // segmento deixa a junta livre na flexão e evita esticar uma dobra.
  function tecido(ctx,sheet,uv,inicio,fim,raio,espelho){
    if(!uv)return;
    const dx=fim[0]-inicio[0],dy=fim[1]-inicio[1];
    const comprimento=Math.hypot(dx,dy);
    const largura=2*raio,altura=Math.min(comprimento+largura,uv[3]*1.6);
    ctx.save();
    ctx.translate((inicio[0]+fim[0])/2,(inicio[1]+fim[1])/2);
    if(comprimento>1)ctx.rotate(Math.atan2(-dx,dy));
    if(espelho)ctx.scale(-1,1);
    ctx.beginPath();
    ctx.roundRect(-raio,-altura/2,largura,altura,Math.min(raio,altura/2));
    ctx.clip();
    ctx.drawImage(sheet,...uv,-raio,-altura/2,largura,altura);
    ctx.restore();
  }

  return (opt,a,work,sheet)=>{
    if(!work||!sheet||a.previewRig?.armor||a.activity==='sleep')return;
    const c=opt.costume,id=c.id;
    // Mella e Orlan conservam as dobras de fitCivilian. Corvus tem
    // insígnia e punhos próprios sobre a túnica em clothes.
    const t=tecidos[id];
    if(!t)return;
    if(!t.manga&&!t.folga){
      const original=c.armArt;
      c.armArt=(ctx,braco,p,d)=>{
        original(ctx,braco,p,d);
        const esquerda=braco.shoulder[0]<p.chest[0];
        tecido(ctx,sheet,t.mao,braco.hand,braco.hand,2,esquerda!==(t.mao[0]<48));
      };
      return;
    }
    const manga=id==='renko'?vinho:id==='pip'?creme:c.sleeve;
    const pulseira=['hess','hund','savra','yael','vaalara_wanderer_01'].includes(id)?couro:manga;
    const fio=t.fio||c.trim;
    c.armArt=(ctx,{shoulder,elbow,hand,s},p,{part,between})=>{
      const espelho=Math.abs(p.dx)>.95?p.dx<0:p.back?s<0:s>0;
      const inverter=t.manga?.[0]<48?!espelho:espelho;
      const raio=c.arm+(t.folga||0),dobra=raio-.7;
      const palma=Math.max(3,Math.min(4,c.arm*.66));
      const alcance=Math.hypot(hand[0]-elbow[0],hand[1]-elbow[1]);
      const punho=between(elbow,hand,1-Math.min(.52,(palma+1)/Math.max(1,alcance)));
      part(shoulder,elbow,raio+(t.placa||0),dobra,manga);
      tecido(ctx,sheet,t.manga,shoulder,between(shoulder,elbow,.84),raio-1.3,inverter);
      if(t.placa){
        const borda=between(shoulder,elbow,.24);
        part(shoulder,borda,raio+t.placa,raio,manga);
        tecido(ctx,sheet,t.manga,shoulder,borda,raio-.65,inverter);
      }
      // O punho termina sob a mão. A faixa roda com o antebraço e
      // desaparece quando a projeção encurta demais a distância.
      part(elbow,punho,dobra,dobra-.35,manga);
      part(punho,hand,palma,palma-.4,c.skin);
      if(alcance>palma+1){
        const inicio=between(elbow,punho,.58);
        part(inicio,punho,dobra,dobra,pulseira);
        tecido(ctx,sheet,t.punho,inicio,punho,dobra-1,inverter);
        if(fio){
          ctx.fillStyle=fio;
          const r=Math.floor(dobra-1);
          for(let i=-r;i<=r;i++){
            ctx.fillRect(Math.round(punho[0]+i*(hand[1]-elbow[1])/alcance),
              Math.round(punho[1]-i*(hand[0]-elbow[0])/alcance),1,1);
          }
        }
      }
      part(hand,hand,palma,palma,c.skin);
      tecido(ctx,sheet,t.mao,hand,hand,palma-1,inverter);
    };
  };
})();
