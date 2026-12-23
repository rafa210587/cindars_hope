// Coleção para avaliação. Cada colete tem cinco vistas, as diagonais opostas são espelhadas.
// Peito, guarnição, faixa, fecho, corte. A barra mantém o tecido e o movimento da folha original.
globalThis.atlasElenco=(()=>{
 const perfis={
  alaric:'304969 99bbd0 253447 f7b545 malha',
  corvus:'34549b e3bc65 f0e2c0 71cded estola',
  dagna:'794432 a78b68 512d27 fda545 forja',
  eiran:'42623a 91a64e 744125 e6b755 folhas',
  gruta:'933231 f8e4b9 c08250 ffd673 avental',
  hess:'874722 d18a49 5b301f ecb462 escamas',
  hund:'323843 697580 492b25 c1b48e malha',
  liora:'f3e2b3 9c5aa5 74317b feca57 estola',
  maelor:'252437 56567d 242333 86aadb casaca',
  mara:'206067 4e9784 663d2d f2ce82 casaca',
  mella:'bd642e f7d49a 945027 ffc05a avental',
  mirela:'ad4463 58a292 276259 ffce46 estola',
  nimble:'77522a 9eaa5b 4c3022 e8b64e forja',
  orlan:'915737 eac592 67321e d9a456 avental',
  ozzra:'725232 4b999e 51312a e8b738 forja',
  pip:'9a612d f8bf5b 674129 fcd154 mochila',
  renko:'3e552f 769043 73342b e4b454 mochila',
  savra:'48631d 8fa53d 62462b fcbb43 escamas',
  sylveth:'35702f a0bc4c 7b4721 ffe081 folhas',
  thalindra:'284780 dce6fa 325195 eeb852 estola',
  tibbet:'edd69d b67938 894c2b ffb85b casaca',
  tovin:'563665 d2b281 693c2b eda842 forja',
  vaalara_wanderer_01:'30354b 666b84 553428 c99b4d capuz',
  nymiriano:'2b6579 a4cfe4 326699 f7d87e estola',
  velorin:'484754 a7bdc6 333541 e1bf7c casaca',
  yael:'255586 5898bf 5a342c f0c057 malha',
  zrix:'673a26 a76035 502b20 df9b46 capuz'
 };
 const cache=new Map();
 function ramp(hex){
   const rgb=hex.match(/../g).map(v=>parseInt(v,16));
   return [.31,.56,.8,1,1.17,1.36].map((k,i)=>'rgb('+rgb.map(v=>Math.min(255,Math.round(v*k+(i>3?(i-3)*10:3)))).join(',')+')');
 }
 function criar(id,c){
   const [base,trim,leather,metal,kind]=perfis[id].split(' ');
   const A=ramp(base),B=ramp(trim),C=ramp(leather),D=ramp(metal);
   const atlas=document.createElement('canvas');atlas.width=200;atlas.height=32;
   const g=atlas.getContext('2d');
   for(let v=0;v<5;v++){
     const back=v>=3,side=v===2,turn=[0,.52,.91,.52,0][v];
     const chest=side?c.depth:c.chest,waist=side?Math.min(c.depth,c.waist):c.waist;
     for(let y=0;y<32;y++){
       const t=Math.min(1,y/26);
       const r=Math.round(chest+(waist-chest)*t-(y<5?5-y:0)-Math.max(0,1.7-Math.abs(y-22)*.33));
       for(let x=-r;x<=r;x++){
         const a=Math.abs(x),u=x-Math.round(turn*r),w=Math.abs(u),f=x/r;
         const j=y+Math.round(2*f*f),edge=r-a;
         let shade=edge<=1?1:edge<4?2:x<-1&&j<18?4:3;
         let color=A[shade];
         if(j<7||w<2)color=A[2];
         if(back&&j>9&&j<24){
           const crease=j+Math.round((x/r)**2*4+x*.26);
           if(crease===18||crease===23)color=A[1];
           if(crease===17||crease===22)color=A[4];
         }
         if(kind==='malha'||kind==='escamas'){
           const scale=kind==='malha'?6:4;
           const k=(j+Math.round(Math.abs((x+24)%6-3)*.45))%scale;
           color=A[k===0?1:k===1?Math.min(5,shade+1):shade];
           if(!back&&Math.abs(j-w*.55-10)<1.5)color=B[shade];
         }else if(kind==='estola'||kind==='casaca'){
           const seam=kind==='estola'?Math.round(6-2*t):Math.round(7*Math.max(0,1-y/16));
           if(!back&&Math.abs(w-seam)<=2)color=B[w===seam?4:2];
           if(!back&&w===0&&j%5<2)color=D[4];
         }else if(kind==='avental'){
           if(!back&&w<5+t*3&&y>10){
             color=B[w===5?2:shade];
             if(y===11||y===21&&w<4)color=B[1];
             if(y===12||y===22&&w<4)color=B[4];
           }
           if(Math.abs(w-6)<=1)color=C[shade];
         }else if(kind==='folhas'||kind==='capuz'){
           const line=(j-Math.round(w*.58)+16)%8;
           if(line<2)color=B[line===0?1:shade];
           if(kind==='folhas'&&w<=1)color=D[3];
         }else{
           const strap=kind==='mochila'?w-6:(back?-u:u)+Math.round(t*17)-8;
           if(Math.abs(strap)<=2)color=C[strap===-2?5:strap===2?1:3];
           if(Math.abs(strap)<=1&&j===13)color=D[4];
           if(kind==='forja'&&Math.abs(w-7)<2)color=B[shade];
         }
         if(j>=24){
           color=C[j===24||j>30?0:j===25?4:2];
           if(!back&&w<=3&&j<31)color=w===3||j===25||j===30?D[4]:w<2&&j===28?D[3]:C[1];
           if(w>4&&w%5===1&&j===27)color=D[3];
         }
         g.fillStyle=edge===0?'#201922':color;
         g.fillRect(v*40+20+x,y,1,1);
       }
     }
   }
   return atlas;
 }
 return (opt,sheet)=>{
   const id=opt.rigKey.slice(4);
   if(!perfis[id])return;
   const c=opt.costume={...opt.costume};
   if(!cache.has(id))cache.set(id,criar(id,c));
   const atlas=cache.get(id),original=c.panel;
   // Uma capa ou um laço dorsal já ocupa este plano da roupa, inclusive
   // quando o pintor nativo deixa o avental para a camada de acessórios.
   const dorsal=opt.dir.startsWith('up')&&['savra','mella','orlan','gruta','zrix','mara','tibbet','vaalara_wanderer_01','nymiriano'].includes(id);
   if(!dorsal)c.panel=(ctx,p,art)=>{
     original?.(ctx,p,art);
     const v=Math.abs(p.dx)>.95?2:Math.abs(p.dx)<.1?(p.back?4:0):(p.back?3:1);
     const top=Math.round(p.chest[1]-5),bottom=Math.round(p.hip[1]+3);
     ctx.save();ctx.imageSmoothingEnabled=false;
     const sign=p.dx<0?-1:1;ctx.scale(sign,1);
     for(let y=top;y<bottom;y++){
       const t=(y-top)/(bottom-top),x=Math.round(p.chest[0]+(p.hip[0]-p.chest[0])*t);
       ctx.drawImage(atlas,v*40,Math.floor(32*t),40,1,sign*x-20,y,40,1);
     }
     ctx.restore();
   };
   atlasBracos(opt,id,sheet);atlasPernas(opt,id,sheet);
   opt.atlasIndividual=id;
 };
})();
