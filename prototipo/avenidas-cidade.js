/* As coordenadas normalizadas dos saves e as âncoras da arte continuam válidas
   em toda a área ampliada. A unidade física é o pixel de deslocamento do herói. */
(() => {
  'use strict';
  const scale=1.75;
  const beds=[[587,173,606,181],[652,173,672,181],
    [586,213,605,246],[573,242,604,253],[652,213,670,246],[653,242,685,253]];
  function blocked(x,y){
    if(y<169||y>257||x<568||x>691)return false;
    return beds.some(([l,t,r,b])=>{
      const dx=Math.max(l-x,0,x-r),dy=Math.max(t-y,0,y-b);
      return (dx/(6.51/scale))**2+(dy/(3.26/scale))**2<1;
    });
  }
  // Linhas ao pé dos muros e cercas. As interrupções correspondem às escadas,
  // porteiras e alpendres; a copa de uma árvore não fecha uma passagem.
  const fences={
    'solar':[[[667,566],[689,568]],[[717,566],[727,566]],[[754,564],[762,561]]],
    'horta-norte':[[[421,603],[466,605],[504,614],[534,616],[561,610]]],
    'horta-oeste':[[[409,642],[463,674],[531,673],[551,663]]],
    'solar-horta':[[[685,670],[709,678]],[[743,680],[779,669],[799,652]]],
    'oficinas':[[[977,441],[992,443],[1025,440]]],
    'curtume':[[[1025,440],[1043,432]]],
    'curral-interna':[[[1002,558],[1042,558],[1050,561],[1050,566]],[[1190,552],[1198,554]],[[1007,585],[1050,586],[1090,586],[1131,586]]],
    'curral-sul':[[[1007,620],[1035,629],[1072,628],[1109,632],[1154,627],[1199,614]]],
    'curral-norte':[[[1084,486],[1110,492],[1163,492],[1198,479]]],
    'curral-lateral':[[[1095,431],[1095,461],[1102,484]]],
    'acesso-sul-oeste':[[[522,762],[545,771],[578,785]]],
    'acesso-sul-leste':[[[691,790],[717,776],[741,763]]]
  };
  const walls={'muralha-sul-oeste':[[0,663],[45,672],[97,697],[142,710],[198,705],[249,685],[299,679],[351,669],[399,670],[448,690],[513,704],[557,703]],'muralha-sul-leste':[[685,707],[731,705],[781,686],[826,686],[863,703],[907,708],[932,710],[956,708],[981,697],[1003,680],[1041,669],[1094,653],[1150,643],[1199,618],[1249,609]]};
  const barriers=[
    [[149,400],[171,399],[194,399]], // mesa e bancos diante da pousada
    [[94,198],[108,194]], // parapeito ao norte da ponte do santuário
    [[957,284],[973,275],[988,266]], // cerca da lenha
    [[248,211],[286,217],[307,229]],[[340,242],[365,246]], // passagem do Arquivo
    [[440,244],[477,247],[491,252],[526,238],[539,228]],
    [[665,116],[679,102],[694,104]], // parapeito leste da escada
    [[955,114],[989,125],[1022,123],[1055,144]], // muro das câmaras
    ...Object.values(fences).flat(),
    walls['muralha-sul-oeste'],
    walls['muralha-sul-leste']
  ];
  // O mesmo varrimento elíptico mede o apoio dos pés nas linhas e a largura
  // das vielas. O índice espacial limita a consulta ao quarteirão atual.
  function faixas(tracos){
    const celulas=new Map();
    for(const [rx,ry,pontos] of tracos)for(let i=1;i<pontos.length;i++){
      const [ax,ay]=pontos[i-1],[bx,by]=pontos[i],vx=(bx-ax)/rx,vy=(by-ay)/ry;
      const trecho={ax,ay,rx,ry,vx,vy,length:vx*vx+vy*vy};
      for(let j=Math.floor((Math.min(ay,by)-ry)/32);j<=Math.floor((Math.max(ay,by)+ry)/32);j++)
        for(let k=Math.floor((Math.min(ax,bx)-rx)/32);k<=Math.floor((Math.max(ax,bx)+rx)/32);k++){
          const key=j*40+k;
          if(!celulas.has(key))celulas.set(key,[]);
          celulas.get(key).push(trecho);
        }
    }
    return (x,y)=>celulas.get(Math.floor(y/32)*40+Math.floor(x/32))?.some(trecho=>{
      const {ax,ay,rx,ry,vx,vy,length}=trecho,dx=(x-ax)/rx,dy=(y-ay)/ry;
      const t=Math.max(0,Math.min(1,(dx*vx+dy*vy)/length));
      return (dx-t*vx)**2+(dy-t*vy)**2<1;
    })??false;
  }
  const streetBarrier=faixas(barriers.map(chain=>[5,3,chain]));
  // Faixas de apoio dentro da muralha. A alameda das residências desemboca
  // entre os dois jardins e passa pela frente das casas até o poço.
  const southAlleys=[
    [12,[[821,592],[825,605],[827,626],[828,648],[824,666],[818,673]]],
    [8,[[728,673],[730,682],[745,689],[764,685],[786,679]]],
    // A saída do varal já começa a abrir antes da curva da horta.
    // O apoio das cercas e da muralha tem precedência sobre a faixa.
    [12,[[786,679],[807,674],[819,673],[835,678],[853,685],[874,690]]],
    [10,[[874,690],[900,692],[917,691]]]
  ];
  const onSouthAlley=faixas(southAlleys.map(([width,chain])=>[width,width,chain]));
  // A soleira de Sylveth se abre em leque entre o poste da horta e o canteiro.
  // A viela retoma sua largura normal ao contornar a copa do lado da muralha.
  const onSylvethLanding=faixas([[15,6,[[729,671],[732,675],[735,678]]]]);
  // O gramado passa atrás da torre leste e contorna o primeiro mourão
  // da estufa por baixo. A torre termina em x=684 e começa em y=680.
  // Os apoios da cerca, da fachada e da muralha têm precedência em mundo.js.
  const onGateLawn=faixas([
    [12,13,[[644,660],[644,671],[675,672],[684,678]]],
    [10,9,[[684,678],[696,685],[713,690],[727,685]]]
  ]);
  function southStreet(x,y){
    if((y<=680||x>684)&&onGateLawn(x,y))return true;
    if(y>653&&x>=558&&x<=684){
      // As duas torres enquadram a passagem do portão. Ele separa o acesso
      // da fazenda do caminho dentro da muralha.
      if(y>680&&y<739)return x>=611&&x<=645;
      if(y>=739)return null;
      return Math.abs(x-(630+(680-y)*.09))<19;
    }
    if(x<=684||x>1019||y<603)return null;
    if(x>=915&&y<705)return null; // viela e postes da casa de Renko
    return onSouthAlley(x,y)||onSylvethLanding(x,y);
  }
  // Passagens desenhadas nas bordas da pintura que não chegam a uma porta.
  // A largura útil diminui nos parapeitos e na escada do monumento.
  const promenades=[
    [7,[[45,201],[58,198],[77,198],[94,201],[109,201],[132,201],[155,204],[177,206],[194,207],[215,208]]],
    [6,[[215,208],[215,192],[216,175],[216,160],[226,153]]],
    [9,[[18,434],[39,427],[59,423],[79,421],[101,421],[124,425],[141,420],[151,416]]],
    [8,[[1106,395],[1131,389],[1159,384],[1167,372],[1167,354],[1161,334],[1150,316]]],
    [9,[[1106,395],[1111,403],[1093,412],[1075,425],[1069,445],[1071,461],[1072,473],[1075,487],[1084,495],[1099,499],[1130,502],[1163,502],[1191,508],[1213,514]]]
  ];
  const onPromenade=faixas(promenades.map(([width,chain])=>[width,width,chain]));
  // O assento acompanha a diagonal entre as duas pernas, inclusive após edição.
  function benchFeet(p){
    const north=p.id.includes('norte'),west=p.id.includes('oeste');
    const x=p.x+3,y=p.y+p.h-3,dy=(west!==north?1:-1)*(north?12:5);
    const span=p.w-7,a=y-Math.max(0,dy);
    return {north,x,span,a,b:a+dy};
  }
  const api={benchFeet,walls,fences,scale,width:1536*scale,height:1024*scale,blocked,streetBarrier,southStreet,southAlleys,onPromenade};
  globalThis.AvenidasCidade=api;if(typeof module!=='undefined')module.exports=api;
})();
