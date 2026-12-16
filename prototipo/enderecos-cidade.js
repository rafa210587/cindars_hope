/* Coordenadas em pixels da pintura de Cindar’s Hope (1250 × 833).
   Cada endereço usa a mesma folha para desenho, interação e retorno à rua. */
(() => {
  'use strict';
  const rows = [
    // endereço, nome, folha (x,y,largura,altura), calçada (y), porta de anexo
    ['Temple','Templo',390,174,20,40,227],
    ['Chamber','Câmara',857,187,24,37,236],
    ['Registry','Registro',808,188,14,29,226,true],
    ['Archive','Arquivo',316,180,14,29,218,true],
    ['Inn','Pousada',181,344,17,28,381],
    ['CarvalhoTorto','Carvalho Torto',144,338,15,29,378,true],
    ['Blacksmith','Ferraria',1096,347,18,32,392],
    ['AlchemyLab','Alquimia',839,381,16,30,425],
    ['MarketHall','Mercado',335,301,13,23,336],
    ['Bakery','Padaria',444,344,14,31,383,true],
    ['Pip','Casa de Pip',465,541,13,26,578],
    ['Tovin','Casa de Tovin',569,547,13,24,582],
    ['Manor','Solar',732,524,15,26,570],
    ['Dagna','Casa de Dagna',907,545,13,24,586],
    ['Tannery','Curtume',991,507,14,26,546,true],
    ['AnimalYard','Curral',1104,528,15,26,566,true],
    ['Fishery','Peixaria',229,537,15,23,568],
    ['Workshop','Oficina',984,347,14,31,389,true],
    ['Residential_1','Residência I',721,637,15,26,673],
    ['Residential_2','Residência II',922,650,13,26,691],
    ['Residential_3','Residência III',855,537,14,27,578,true],
    ['Residential_4','Residência IV',697,521,14,27,561,true],
    ['Prison','Prisão',921,188,14,29,226,true],
    ['GateKeeper','Posto da guarda',653,704,18,25,741]
  ];
  // Vão desenhado em cada fachada independente. Inclui os anexos e o nível do piso.
  const vaos={
    'Temple':[387,168,26,47],
    'Chamber':[856,173,30,47],
    'Registry':[807,179,20,41],
    'Archive':[317,186,12,25],
    'Inn':[183,339,13,28],
    'CarvalhoTorto':[145,343,13,30],
    'Blacksmith':[1095,339,21,41],
    'MarketHall':[336,304,11,21],
    'Bakery':[444,346,14,30],
    'Pip':[464,541,15,27],
    'Tovin':[569,549,13,23],
    'Manor':[734,530,14,22],
    'Dagna':[904,539,20,31],
    'Tannery':[991,506,14,28],
    'AnimalYard':[1104,528,15,27],
    'Fishery':[229,530,15,30],
    'Workshop':[984,354,15,29],
    'Residential_2':[922,649,13,28],
    'Residential_3':[856,546,13,24],
    'Residential_4':[698,533,11,19],
    'Prison':[915,179,20,41],
  };
  // O marco fica na calçada original. A folha cresce para cima a partir da soleira.
  const entries = rows.map(([id,label,x,y,w,h,sidewalk,inset])=>{
    const opening=vaos[id]||[x,y+1,w,h];
    const original=id==='Fishery';
    const passageHeight=original?h:Math.max(h,37),passageWidth=original?w:Math.max(w,Math.round(w*passageHeight/h),19);
    return {id,label,opening,x:(x+w/2)/1250,y:sidewalk/833,inset:!!inset,
      leaf:[x+(w-passageWidth)/2,y+h-passageHeight,passageWidth,passageHeight],
      source:inset?[181,344,17,28]:[x,y,w,h]};
  });
  const byId=Object.fromEntries(entries.map(e=>[e.id,e]));
  // Apenas a alvenaria no nível dos pés é sólida. Beirais ficam no passe visual.
  const bases=[
    // A base vai até o pé desenhado da fachada. A margem da sola mantém o
    // personagem à frente da folha fechada, inclusive nas portas de anexo.
    // Templo e peixaria usam o patamar e o cais como planos de desenho próprios.
    [299,163,484,209],[366,209,438,214],
    [790,168,946,223],[946,191,973,218],
    [112,315,212,372],[97,347,112,369],[212,338,224,367],
    // A ala oeste do mercado é recuada e deixa livre a ronda de Yael.
    [301,308,352,326],[327,326,352,331],
    // Paredes das oficinas novas: o forno e a estufa ocupam as alas laterais.
    [398,345,492,377],[795,365,904,416],[904,368,917,405],
    [959,350,970,376],[970,334,1005,387],[1005,339,1050,384],[1050,333,1145,387],
    [443,520,494,567],[544,525,608,572],[682,502,766,551],[842,526,940,570],[940,526,957,559],
    [978,494,1026,541],[1074,511,1134,559],[224,508,273,562],[692,611,756,664],
    [902,625,959,676],
    // Fundos das duas jardineiras de Dagna. O caminho passa diante das bordas.
    [894,578,901,582],[924,578,931,582]
  ];
  // A cerca fecha a horta a oeste. O acesso dos fundos contorna pelo poço a leste.
  const shop=byId.Residential_2;
  const alley=[[shop.x,shop.y],...[[930,690],[950,690],[965,687],[981,682],[994,675],[1009,666],
    [1013,651],[1008,637],[996,621],[987,606],[986,594],[977,588],[960,585],[938,584]]
    .map(([x,y])=>[x/1250,y/833])];
  const pathBehindRenko=[...alley,...alley.slice(1,-1).reverse()];
  const fence=[[850,604],[870,601],[920,602],[958,597],[976,611],[990,632],[1001,653],[996,668],
    [981,675],[949,683],[944,673],[915,673],[914,688],[889,681],[854,668]];
  function insideShopFence(x,y){
    if(x<850||x>1001||y<593||y>688)return false;
    let inside=false;
    for(let i=0,j=fence.length-1;i<fence.length;j=i++){
      const [ax,ay]=fence[i],[bx,by]=fence[j];
      if((ay>y)!==(by>y)&&x<ax+(bx-ax)*(y-ay)/(by-ay))inside=!inside;
    }
    return inside;
  }
  // A posição no chão acompanha os caixotes e os pés dos postes; o toldo se projeta sobre a rua.
  const stallFootprints={
    azul:[[264,374],[305,361],[311,366],[311,380],[281,392],[264,385]],
    verde:[[337,385],[377,374],[388,380],[388,397],[368,406],[349,410],[334,404]],
    vermelha:[[226,419],[248,410],[272,418],[273,435],[249,442],[225,433]],
    paes:[[347,448],[367,438],[382,448],[362,458]],
    rubi:[[394,437],[407,427],[421,434],[408,444]]
  };
  const stalls=Object.values(stallFootprints);
  const flowerBed=[[304,464],[309,451],[322,447],[340,444],[352,448],[363,459],[362,469],[334,471],[315,469]];
  // Mercadoria apoiada no chão, além da borda do balcão vermelho.
  const marketCrate=[[264,435],[271,431],[280,434],[281,440],[274,445],[265,442]];
  const marketBaskets=[[277,425],[283,422],[288,423],[289,427],[287,431],[282,433],[277,431]];
  const blueBarrel=[[305,389],[311,388],[313,389],[312,392],[309,394],[305,393]];
  const displayBases=[...stalls,marketCrate,marketBaskets,blueBarrel,flowerBed];
  const stallBounds=displayBases.map(poly=>[Math.min(...poly.map(p=>p[0])),Math.min(...poly.map(p=>p[1])),
    Math.max(...poly.map(p=>p[0])),Math.max(...poly.map(p=>p[1]))]);
  function soleHitsStall(x,y,rx,ry){
    return displayBases.some((poly,index)=>{
      const [l,t,r,b]=stallBounds[index];
      if(x<l-rx||x>r+rx||y<t-ry||y>b+ry)return false;
      let inside=false;
      for(let i=0,j=poly.length-1;i<poly.length;j=i++){
        const [ax,ay]=poly[j],[bx,by]=poly[i];
        if((ay>y)!==(by>y)&&x<(bx-ax)*(y-ay)/(by-ay)+ax)inside=!inside;
        const dx=(bx-ax)/rx,dy=(by-ay)/ry,vx=(x-ax)/rx,vy=(y-ay)/ry;
        const u=Math.max(0,Math.min(1,(vx*dx+vy*dy)/(dx*dx+dy*dy)));
        if((vx-u*dx)**2+(vy-u*dy)**2<1)return true;
      }
      return inside;
    });
  }
  const marketLanes=[
    [[342,336],[321,348],[319,369],[319,385],[308,399],[309,426],[309,445]],
    [[319,385],[330,395],[333,408],[346,415],[373,415],[397,404]],
    [[308,399],[286,395],[273,394],[251,394],[234,389]],
    [[309,445],[309,426],[331,415],[346,415]],
    [[319,369],[330,361],[352,361],[386,372]],
    [[341,348],[338,367],[337,384],[331,402],[322,422],[313,443]]
  ].map(chain=>chain.map(([x,y])=>[x/1250,y/833]));
  function supportedBy(outline,x,y,rx,ry){
    function inside(px,py){
      let hit=false;
      for(let i=0,j=outline.length-1;i<outline.length;j=i++){
        const [a,b]=outline[i],[c,d]=outline[j];
        if((b>py)!==(d>py)&&px<a+(c-a)*(py-b)/(d-b))hit=!hit;
      }
      return hit;
    }
    return inside(x-rx,y)&&inside(x+rx,y)&&inside(x,y-ry)&&inside(x,y+ry);
  }
  // Degraus na margem norte desembocam no braço superior do cais de trabalho.
  const fishBridge={
    access:[[260,450],[248,452],[235,456],[221,462],[207,469],[193,476],
      [183,483],[175,490],[178,500],[181,511],[186,522],[188,533],[191,547],
      [196,554],[207,560],[216,568],[226,574],[236.5,574],[236.5,568]],
    degraus:[[267,447],[245,448],[231,451],[218,456],[202,464],[188,471],
      [177,478],[167,486],[165,494],[170,503],[172,514],[177,524],[179,534],
      [174,546],[172,553],[189,556],[197,546],[200,536],[198,525],[193,515],
      [189,505],[185,495],[185,490],[190,484],[199,479],[213,472],[225,466],
      [240,460],[256,457],[269,454]],
    // Nesta margem os pés precisam de madeira ou pedra mesmo que uma rota
    // ampla da feira passe perto. A boca da escada se sobrepõe à rua.
    margem:[[110,480],[207,448],[229,441],[246,446],[255,455],[245,483],
      [224,518],[226,535],[279,561],[281,604],[271,639],[116,639]],
    postes:[[132,569],[149,580],[168,591],[188,602],[207,612],[225,622],[241,618],[257,613],
      [149,559],[168,552],[184,546],[200,539]],
    naMargem(x,y){return x>=110&&x<=281&&y>=441&&y<=639&&supportedBy(this.margem,x,y,0,0);},
    obstaculo(x,y,rx,ry){
      const toca=(cx,cy,a,b)=>((x-cx)/(rx+a))**2+((y-cy)/(ry+b))**2<1;
      return this.postes.some(([cx,cy])=>toca(cx,cy,1.8,1.2))||
        toca(215,614,3,1.8)||toca(244,611,3.6,1.4);
    },
    // O piso acompanha a parede da peixaria e a borda elevada sobre o canal da roda.
    dockOutline:[[130,566],[166,550],[198,538],[202,540],[204,547],[219,554],
      [238,562],[246,566],[261,574],[270,568],[270,572],[236,601],[236,604],
      [248,606],[261,608],[261,617],[227,628],[196,612],[169,596],[148,583],[130,575]],
    onDock(x,y,rx,ry){return supportedBy(this.dockOutline,x,y,rx,ry);},
    supports(x,y,rx,ry){
      return x>=164&&x<=269&&y>=447&&y<=556&&supportedBy(this.degraus,x,y,rx,ry);
    }
  };
  // Calçada transversal em frente à alquimia, desembocando na rua das oficinas.
  const workshopSections=[[786,417,435],[800,425,445],[815,431,448],
    [836,433,450],[875,434,450],[904,431,449],[916,429,447],[937,431,449]];
  const workshopStreet=[];
  for(let i=1;i<workshopSections.length;i++){
    const [a,...start]=workshopSections[i-1],[b,...end]=workshopSections[i];
    for(let x=a;x<=b;x++)workshopStreet[x]=start.map((v,k)=>Math.round(v+(end[k]-v)*(x-a)/(b-a)));
  }
  function onWorkshopStreet(x,y,ry){
    const row=workshopStreet[Math.round(x)];
    return !!row&&y>=row[0]+ry&&y<=row[1]-ry;
  }
  function workshopCurb(x,y,ry){
    const row=workshopStreet[Math.round(x)];
    if(!row)return false;
    const [top,bottom]=row;
    if(x>=814&&x<=908&&y>bottom-ry&&y<bottom+8)return true;
    const garden=(x>=815&&x<=831)||(x>=862&&x<=896);
    return garden&&y>top-5&&y<top+ry;
  }
  const feira={x:.278,y:.504};
  const api={shopFence:fence,feira,workshopStreet,onWorkshopStreet,workshopCurb,fishBridge,entries,byId,bases,stalls,soleHitsStall,marketLanes,pathBehindRenko,insideShopFence};
  globalThis.EnderecosCidade=api;
  if(typeof module!=='undefined')module.exports=api;
})();
