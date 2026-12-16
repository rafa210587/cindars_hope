// Alvenaria e madeira das lojas e casas. Cada painel termina no pé do edifício.
// As portas animadas pertencem ao endereço, inclusive quando o painel está oculto.
(()=>{
  'use strict';
  const estilos={
    'predio-padaria':{x:451,y:376,r:33,h:47,altura:39,prof:31,desvio:-15,telha:['#5c2711','#9c4015','#c55d16','#e78222','#ffc24c']},
    'predio-alquimia':{x:847,y:412,r:37,h:56,altura:36,prof:32,desvio:23,telha:['#101626','#152e4d','#194370','#275891','#608dbe']},
    'predio-pip':{x:471,y:568,r:32,h:40,altura:27,prof:18,desvio:-12,telha:['#431516','#6c2417','#9a341e','#b84b29','#f28b49']}
  };
  const cache=new Map(),tinta='#251719',ouro='#e2a256';
  function painel(p,est){
    const cv=document.createElement('canvas'),g=cv.getContext('2d');
    cv.width=3*(p.w+14);cv.height=3*(p.h+16);
    const {x,y,r,h,altura,prof,desvio,telha}=est;
    const forno=p.id==='predio-padaria',erva=p.id==='predio-alquimia';
    g.scale(3,3);g.translate(x-p.x+7,y-p.y+9);
    let seed=x*7;
    const rnd=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
    const rect=(c,a,b,w,d)=>{g.fillStyle=c;g.fillRect(a,b,w,d);};
    function risco(c,k,...pts){
      g.beginPath();g.lineWidth=k;g.strokeStyle=c;g.lineJoin='round';
      for(const [u,v] of pts)g.lineTo(u,v);
      g.stroke();
    }
    function pol(c,...pts){
      g.beginPath();for(const [u,v] of pts)g.lineTo(u,v);
      g.closePath();g.fillStyle=c;g.fill();
    }
    function oval(c,u,v,a,b){
      g.beginPath();g.ellipse(u,v,a,b,0,0,Math.PI*2);g.fillStyle=c;g.fill();
    }
    function viga(a,b,u,v,w=4){
      for(const [cor,k] of [[tinta,w+1.4],['#5e321c',w],['#9f5828',w*.58],['#e6ab61',.58]]){
        const d=k===.58?-.7:0;
        risco(cor,k,[a+d,b+d],[u+d,v+d]);
      }
      for(const z of [.08,.92])oval('#371d13',a+(u-a)*z,b+(v-b)*z,.62,.62);
    }
    function bloco(a,b,w,d){
      rect('#2c201e',a,b,w,d);
      rect(['#896e55','#9c8467','#766255','#ab9271'][rnd(4)],a+.35,b+.3,w-.75,d-1);
      rect('#e7c693',a+.7,b+.35,w-1.8,.65);rect('#49392d88',a+1,b+d-1.6,w-2,.7);
    }
    function flor(a,b,n){
      for(let i=0;i<n;i++){
        const u=a+rnd(5)-2,v=b-rnd(4);
        oval('#182417',u,v,2.1,2.4);oval('#527526',u-.3,v-1,1.7,1.7);
        rect('#b3b643',u-1,v-2,1.3,1.2);
        if(i%3===0)oval(erva?'#cd8eff':i%2?'#fff2c4':'#f18531',u+.4,v-1.4,1,.94);
      }
    }
    function janela(a,b,w,d,roxa=false){
      const pal=roxa?['#552782','#b341f9','#ffc3ff']:['#a43b08','#ff9619','#ffdf69'];
      const l=a-w/2;
      for(const [c,k] of [[tinta,3],['#b67c3e',2.1],['#573018',1.4],['#1f1019',.7]]){
        oval(c,a,b-d+3,w/2+k,w*.31+k);rect(c,l-k,b-d+3,w+k*2,d-2);
      }
      oval(pal[0],a,b-d+3,w*.49,w*.29);
      for(let i=0;i<d-2;i++)rect(pal[i<4?0:i<8?1:2],l,b-d+3+i,w,1);
      rect(tinta,l,b-d*.5,w,1.3);rect('#391b10',a-.7,b-d,1.4,d);
      rect('#fff5b2',l+1,b-d+6,1.2,2);
      viga(l-3,b+2,l+w+3,b+2,2.8);
    }
    function cheminee(a,b){
      for(let i=0;i<7;i++){
        const d=i%2?5:7;
        bloco(a,b+i*4,d,4.1);bloco(a+d,b+i*4,12-d,4.1);
      }
      bloco(a-1,b,14,5);oval(tinta,a+6,b,7,2.4);oval('#573326',a+6,b,5,1.4);
    }
    const lado=Math.sign(desvio),base=-h-altura;
    g.save();g.transform(lado,0,0,1,0,0);
    pol('#613d29',[r,0],[r+Math.abs(desvio),-prof],[r+Math.abs(desvio),-prof-h],[r,-h]);
    for(let i=0;i<Math.abs(desvio);i+=3){
      const v=-i*prof/Math.abs(desvio);
      rect('#2b17159c',r+i,v-h,1,h);
      rect('#ac6431',r+i+1,v-h,1,h);
    }
    g.restore();
    rect(erva?'#805037':'#e0b879',-r,-h,r*2,h);
    pol('#eac98b',[-r,-h],[0,base],[r,-h]);
    for(let i=0;i<r*2;i+=8)for(let j=0;j<2;j++)
      bloco(i-r,-9+j*4.5,Math.min(8,r*2-i),4.6);
    for(const u of [-r,-10,10,r])viga(u,-h,u,-4,3.8);
    for(const v of [-h,-h+5,-10])viga(-r,v,r,v,3.6);
    for(const s of [-1,1]){
      viga(s*11,-h,s*(r-5),-h-10,3);
      viga(s*12,-h+5,s*(r-3),-17,2.4);
      janela(s*(r+10)/2,-18,10,16,erva);
      for(let i=-6;i<8;i+=4)flor(s*(r+10)/2+i,-12,4);
    }
    rect('#341c14',-9,-h+3,18,h-3);
    for(const s of [-1,1])viga(s*9,-h+4,s*9,0,2.8);
    for(let i=0;i<3;i++)bloco(-11+i*7.5,0,7.5,3);
    for(const s of [-lado,lado]){
      const a=r+5,d=altura+3;
      // Fiadas em perspectiva. O plano distante é pintado primeiro.
      const dir=s*lado;
      g.save();g.transform(s,d/a,desvio/prof,-1,0,base-2);
      rect(telha[0],0,0,a,prof);
      const n=Math.round(a/4.8),m=Math.round(prof/4.4),w=a/n,l=prof/m;
      for(let i=n-1;i>=0;i--)for(let j=0;j<m;j++){
        const u=i*w,v=j*l;
        rect(telha[0],u,v,w+.4,l+.3);
        rect(telha[dir===1?1:2],u,v,w-.55,l-.38);
        rect(telha[dir===1?2:3],u+.68,v+.55,w-1.6,l-1.3);
        rect(telha[4],u+w-1.45,v+.45,.48,l-1.4);
        rect('#341d1a77',u,v,.9,l);
        if(rnd(5)===0)rect('#fce8ad6b',u+1,v+1,1.6,.85);
      }
      g.restore();
      viga(s*a,base+d-2,s*a+desvio,base+d-2-prof,3.1);
      viga(0,base-2,s*a,base+d-2,3.8);
      viga(0,base+3,s*(a-3),base+d,1.6);
    }
    viga(0,base-2,desvio,base-2-prof,3.3);
    janela(0,-h-5,10,erva?15:12,erva);
    for(const s of [-1,1]){
      viga(s*10,-h,s*10,-h-altura*.48,1.6);
      viga(s*9,-h+4,s*14,-h+10,2);
      for(const v of [-h+9,-13])bloco(s*r-2.6,v,5.2,4);
    }
    if(forno){
      rect('#38241a',-47,-78,13,52);
      for(let j=0;j<8;j++)bloco(-46,-68+j*4,12,4.1);
      cheminee(-46,-91);
      for(let j=0;j<10;j++)bloco(-48,-50+j*5,15,5.2);
      oval('#392017',-40,-14,11,14);
      for(let j=0;j<9;j++){
        g.save();g.translate(-40,-14);g.rotate((j-4)*Math.PI/9);
        bloco(-2,-13,4,6);g.restore();
      }
      rect('#471710',-47,-14,14,7);
      for(let j=-6;j<=6;j++){
        const z=2+rnd(5)+6*(1-Math.abs(j)/6);
        rect('#d8470b',-40+j,-8-z,1,z);rect('#ff9910',-40+j,-8-z*.65,1,z*.65);
        rect('#fff58d',-40+j,-8-z*.37,1,z*.37);
      }
      for(let j=0;j<3;j++)bloco(-51+j*7,-8,7,4);
      for(let j=0;j<4;j++)bloco(-51+j*5.5,-4,5.5,4);
      viga(-11,-36,11,-36,3);
      for(const s of [-1,1])viga(s*10,-36,s*10,-4,2);
      viga(19,-57,48,-57,2.8);
      for(const a of [27,44])risco('#37231c',1,[a,-58],[a,-49]);
      rect(tinta,22,-52,27,19);rect('#a4672e',23,-51,25,17);rect('#482611',24,-50,23,15);
      g.save();g.translate(35,-43);g.rotate(-.48);
      oval('#c25b19',0,0,10,4.6);oval('#ffb94c',0,-1,9,3.6);
      for(const a of [-4,0,4])risco('#fff0a1',1.6,[a-1,-3],[a+1,0]);
      g.restore();
      for(let i=0;i<3;i++)oval('#efac42',18+i*4,-10,2.6,3.4);
      for(let i=0;i<3;i++)viga(14,-8+i*2,29,-8+i*2,1.4);
    }else if(erva){
      for(let i=0;i<6;i++){
        const u=-15+i*5;
        rect('#31142d',u,-43,5,12);rect('#71378d',u+.3,-42,4.6,9);
        oval('#974bb0',u+2.5,-34,2.5,2.7);rect('#dfad68',u,-34,5,1);
      }
      viga(-17,-44,17,-44,2.5);
      for(const u of [-34,39]){
        viga(u,-48,u+9,-48,2);risco('#422315',1,[u+5,-48],[u+5,-37]);
        oval('#281633',u+5,-34,4,6);oval('#d060ff',u+5,-34,2.4,4);
        rect('#ffdaff',u+4,-36,1.4,2);
      }
      for(let i=0;i<5;i++)viga(41+i*3,-44-i*4,41+i*3,-9-i*4,1.8);
      rect('#23172a',40,-56,16,33);rect('#552064',41,-55,14,31);
      viga(38,-56,57,-56,1.8);viga(39,-23,57,-23,1.8);
      oval('#b466db',48,-34,4.5,5);rect('#f0b8ff',46,-48,4,12);rect('#f5d576',45,-49,6,2);
      for(let i=0;i<12;i++)flor(36+rnd(7),-8-i*3,5);
      for(const s of [-1,1])for(let j=0;j<5;j++){
        const a=s*(15+j*4);
        rect('#321923',a-1.5,-16,3.5,5);
        rect(['#eb9d49','#cd75ea','#73c9cb'][rnd(3)],a-1,-15,2,3.5);
        rect(ouro,a-1,-17,2,1);
      }
    }else{
      viga(-10,-28,10,-28,2.5);
      for(let i=-2;i<=2;i++){
        rect('#54221c',i*5-2,-34,5,6);rect('#bb5527',i*5-2,-34,4,4);
      }
    }
    for(const s of [-1,1])for(let i=0;i<6;i++)flor(s*(r-2)+rnd(4),-3-i*2,6);
    return SoloCidade.relevo(cv);
  }
  function desenhar(ctx,p){
    if(!cache.has(p.id))cache.set(p.id,painel(p,estilos[p.id]));
    ctx.drawImage(cache.get(p.id),(p.x-7)*1536/1250,(p.y-9)*1024/833,(p.w+14)*1536/1250,(p.h+16)*1024/833);
  }
  globalThis.FachadasVila={desenhar};
})();
