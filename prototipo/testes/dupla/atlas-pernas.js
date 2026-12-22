// Pivôs em pixels de Oficina. O quadril, a dobra do joelho e a rolagem do
// pé vêm da pose. Cada faixa do atlas contém uma vista do mesmo calçado.
globalThis.atlasPernas=(()=>{
  'use strict';
  // Largura, acabamento do cano, vivo, couro ou pele (sombra até luz).
  const perfis={
    alaric:[12,'placa','#efb752','192033 303f57 536e90 90b2cd e2eef4'],
    corvus:[10,'fivela','#e1b967','201824 3b241e 62412b 986534 c89551'],
    dagna:[13,'tiras','#d79952','211517 45261c 734120 995f33 c18850'],
    eiran:[10,'dobra','#8eaa53','22180e 382711 59401d 916633 ba884e'],
    gruta:[13,'dobra','#df9846','29161a 492720 723c27 9e5934 c88449'],
    hess:[13,'garra','#f2d695','201509 3c260e 62401d 966633 d2a150'],
    hund:[13,'placa','#b58852','16111a 2b2226 493531 705147 9b7865'],
    liora:[9,'fivela','#f4c05b','32171b 612f1a 9e5028 c8753f f4ac67'],
    maelor:[10,'tiras','#9291af','11111a 22212c 363642 51515e 79798c'],
    mara:[10,'dobra','#489488','21161a 39231d 603a27 83512e b77748'],
    mella:[12,'dobra','#ecc290','281819 50301f 804524 ab6836 d28a4c'],
    mirela:[11,'fivela','#ffcc6c','31151c 611d22 8e312a b7462f e87845'],
    nimble:[11,'nu','#bb8439','633117 95461a c86e25 f09f40 ffc86a'],
    nymiriano:[10,'fivela','#eeb764','1d1721 382122 5a3728 8d5438 b1784e'],
    orlan:[13,'tiras','#bb894b','231512 3c2417 613819 8e542b b87940'],
    ozzra:[9,'tiras','#55acbb','231616 452b1b 674421 945f2b bc884c'],
    pip:[10,'nu','#c3924b','713915 a95718 d97b27 f5a345 ffce75'],
    renko:[11,'tiras','#ca9954','221615 46241a 743e22 9c5c32 d2904c'],
    savra:[12,'garra','#e7c849','192006 314009 526710 829d1e b3c636'],
    sylveth:[9,'dobra','#91b644','2b161c 452026 6f342b 9b563a c8824d'],
    thalindra:[10,'fivela','#c8e8ff','221924 422521 6a3925 92592e c58d4e'],
    tibbet:[10,'dobra','#e8d0a5','281915 452416 6f3b1b a05f2b cc8c42'],
    tovin:[11,'fivela','#e1a646','24151b 43231a 6a391e 945526 bf7b40'],
    vaalara_wanderer_01:[10,'nu','#be9732','242506 3d420b 636914 8f9421 bfb735'],
    velorin:[11,'placa','#a4a9b8','151421 2b2730 494046 655962 93828a'],
    yael:[10,'tiras','#72bbda','1f1421 41221d 693824 985731 c97c46'],
    zrix:[14,'tiras','#c78658','231414 42211a 663623 915033 bd784e']
  };
  // Sul, sudeste, leste, nordeste, norte. As vistas de oeste espelham
  // o recorte. A última linha é o contato da sola ou dos dedos.
  const vistas=[
    ['..0111110..','.023332210.','01211111210','02344332210','03333222210','01222221110','00111111100','.000000000.'],
    ['.0111110...','023332210..','0121111220.','01223443210','01233332210','01122221110','.0011111100','...0000000.'],
    ['0111110....','0233210....','01211120...','012223330..','01223344320','01122222210','00111111110','0000..00000'],
    ['.01111100..','0122333320.','01112222320','01211222210','01222111110','0112211100.','00111100...','.00000.....'],
    ['..0111110..','.023332210.','.011111110.','.023212210.','.023212210.','.012211110.','.001111100.','..0000000..']
  ];
  // O figurino de campanha pode omitir a paleta de calças da cidade.
  const tecidos={};
  for(const [nomes,cores] of [
    ['alaric velorin yael','0d1927 1d2e41 344963 637c90 a6b6be'],
    ['corvus thalindra nymiriano','0d1b34 162f58 23467e 4064a0 7197d2'],
    ['dagna hund maelor tovin','101015 1e1d23 323039 454650 787883'],
    ['eiran mara mella nimble','281a13 412a1a 644024 955e2f c38c56'],
    ['gruta mirela','381216 601b25 8a2930 b1433b dd7057'],
    ['hess orlan ozzra pip renko zrix','211b13 382813 584327 896a3a b89158'],
    ['liora tibbet','645043 9d815e c9ae86 f2d6ae fff5d5'],
    ['savra','132313 263e17 445c1b 709124 b6c858'],
    ['sylveth','604026 996d41 c99e65 e7c690 ffe9bc'],
    ['vaalara_wanderer_01','262630 343644 495365 677785 91a1ac']
  ]){
    const tons=cores.split(' ').map(c=>'#'+c);
    for(const nome of nomes.split(' '))tecidos[nome]=tons;
  }
  const atlas=new Map();
  const ajustes={savra:[2,1,0,0,-1],hess:[1,1,0,-1,-2],zrix:[0,0,0,-2,0]};
  function montar(id,perfil){
    const [largura,tipo,vivo,tons]=perfil;
    const pal=tons.split(' ').map(c=>'#'+c);
    const cv=document.createElement('canvas');
    cv.width=largura;cv.height=8*vistas.length;
    const g=cv.getContext('2d'),livre=tipo==='nu'||tipo==='garra';
    for(let v=0;v<vistas.length;v++){
      const linhas=vistas[v].slice();
      if(livre&&v<3){
        linhas[5]=['03403403420','01234034030','01222234030'][v];
        linhas[6]=['02302302310','00123023020','00111123020'][v];
        linhas[7]=['.00.00.00..','..000.00.0.','.0000000.0.'][v];
      }
      for(let y=0;y<8;y++)for(let x=0;x<largura;x++){
        const i=linhas[y][Math.floor((x+.5)*11/largura)];
        if(i==='.')continue;
        g.fillStyle=tipo==='garra'&&y>=5&&i==='4'?vivo:pal[+i];
        g.fillRect(x,v*8+y,1,1);
      }
    }
    const arte={cv,pal};
    atlas.set(id,arte);
    return arte;
  }
  return (opt,key,sheet)=>{
    const id=key.replace(/^npc_/,''),perfil=perfis[id];
    if(!perfil)return;
    const [w,tipo,vivo]=perfil,{cv,pal}=atlas.get(id)||montar(id,perfil);
    const c=opt.costume,r=c.thigh,tecido=c.pants||tecidos[id];
    const livre=tipo==='nu'||tipo==='garra';
    c.leg=(ctx,{thigh,knee,foot,roll},p,{part,dot,between})=>{
      const v=Math.abs(p.dx)>.95?2:p.dy>0?(Math.abs(p.dx)<.1?0:1):(Math.abs(p.dx)<.1?4:3);
      const espelho=p.dx<-.1||Math.abs(p.dx)<.1&&foot[0]<p.hip[0];
      const salto=ajustes[id]?.[v]??0;
      const ponta=dot(foot,p.dx*(livre?2:3),p.dy-1+roll+salto);
      const tornozelo=dot(foot,0,-3),barra=between(knee,tornozelo,livre?.53:.22);
      part(thigh,knee,r+1,r,tecido);
      part(knee,barra,r,r-1,tecido);
      part(barra,tornozelo,r-1,Math.min(4,r-1),pal);
      part(tornozelo,ponta,3,3,pal);
      const [x,y]=barra,b=Math.round(r)-1;
      const faixa=(cor,left,top,len,h=1)=>{ctx.fillStyle=cor;ctx.fillRect(x+left,y+top,len,h)};
      const pano=livre?tecido:pal;
      faixa(pano[0],-b,-2,2*b+1,4);
      faixa(pano[2],1-b,-2,2*b-1,2);
      faixa(pano[3],1-b,-2,b);
      faixa(pano[1],2-b,0,2*b-3);
      if(tipo==='placa'&&v<3){
        faixa(pal[3],2-b,-4,2*b-3,3);
        faixa(pal[4],2-b,-4,b-1);
        faixa(pal[2],-1,-2,b-1,2);
        faixa(vivo,0,-3,1,2);
      }else if(tipo==='fivela'&&v<3){
        faixa(vivo,-1,-2,3,3);
        faixa(pal[0],0,-1,1);
      }else if(tipo==='tiras'){
        faixa(pal[3],2-b,2,b);
        faixa(pal[2],1,1,b-1);
        faixa(vivo,espelho?2-b:b-2,-2,1);
      }else if(tipo==='dobra'){
        faixa(vivo,1-b,-2,b-1);
        faixa(pano[2],0,-1,b);
      }
      ctx.save();
      ctx.translate(...ponta);
      if(espelho)ctx.scale(-1,1);
      ctx.drawImage(cv,0,v*8,w,8,-Math.floor(w/2),-4,w,8);
      ctx.restore();
    };
  };
})();
