// Deuses de Vaalara §5. O monumento ocupa a mesma base da fonte-central.
// Malha local de meio pixel da pintura urbana. Água e reflexos ficam independentes.
(()=>{
  'use strict';
  const ink='#251f23',deep='#393941',steel='#60616a',mid='#898a89',light='#c4c2ae',pearl='#eee4c6';
  const bronze='#805023',gold='#daa142',shine='#ffdf86',dark='#29232a';
  let relief,cutaway;
  const motion=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const inlays=[[-46,290,'senya','#e17b57'],[0,301,'alihana','#dadfdd'],[46,290,'nyx','#a58bc8']];
  function lunarInlay(p){
    for(const [x,y,id,c] of inlays){
      p.oval(x,y+2,13,11,ink);p.oval(x,y,12,10,bronze);
      p.oval(x,y,11,9,gold);p.oval(x,y,9,8,'#273145');
      p.oval(x,y,7,6,c);
      if(x)p.oval(x+Math.sign(x)*3,y-1,5,5,'#273145');
      p.dot(x-1,y+8,shine,3,2);
    }
    // Votos escarlates de Senya amarrados nas duas laterais da bacia.
    // Ficam aquém do fluxo das bicas e deixam o brasão de Kanthor intacto.
    for(const s of [-1,1]){
      const x=s*76;
      p.poly('#29192d',x-13,250,x+13,250,x+10,291,x,300,x-10,291);
      p.poly('#872839',x-11,250,x+11,250,x+9,289,x,297,x-9,289);
      p.poly('#b24b41',x-10,250,x,250,x-2,290,x-8,286);
      p.line(x-10,255,x-8,287,gold);
      p.line(x+10,255,x+8,287,bronze,2);
      p.line(x-8,287,x,294,gold);p.line(x,294,x+8,287,gold);
      p.oval(x,272,7,8,shine);p.oval(x+s*3,270,5,6,'#872839');
      p.dot(x-1,284,shine,3,3);
      p.dot(x-14,249,ink,29,7);p.dot(x-13,250,bronze,27,4);
      p.dot(x-13,250,shine,26,1);
      p.oval(x,251,5,5,ink);p.oval(x,251,4,4,gold);p.oval(x,251,3,3,'#b02a35');
      p.dot(x-2,249,'#ffcec2',2,2);
    }
  }
  function tools(g){
    function dot(x,y,c,w=1,h=1){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h);}
    function line(x,y,u,v,c,w=1){
      const n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
      for(let i=0;i<=n;i++)dot(x+(u-x)*i/n,y+(v-y)*i/n,c,w,w);
    }
    function oval(x,y,w,h,c){
      for(let j=-h;j<=h;j++){
        const r=Math.round(w*Math.sqrt(1-j*j/(h*h)));
        dot(x-r,y+j,c,r*2+1);
      }
    }
    function poly(c,...p){
      const ys=p.filter((_,i)=>i%2);
      for(let y=Math.min(...ys);y<Math.max(...ys);y++){
        const cut=[];
        for(let i=0;i<p.length;i+=2){
          const j=(i+2)%p.length,a=p[i+1],b=p[j+1];
          if((a>y)!==(b>y))cut.push(Math.round(p[i]+(y-a)*(p[j]-p[i])/(b-a)));
        }
        cut.sort((a,b)=>a-b);
        for(let i=0;i<cut.length;i+=2)dot(cut[i],y,c,cut[i+1]-cut[i]+1);
      }
    }
    return {dot,line,oval,poly};
  }
  function basin(p,y,w,h,n){
    const {dot,line,oval}=p;
    oval(0,y+11,w+1,h+1,ink);oval(0,y+9,w,h,deep);
    oval(0,y+6,w,h,steel);oval(0,y+3,w,h,mid);oval(0,y,w,h,light);
    for(let i=0;i<=n;i++){
      const t=Math.PI*i/n,x=w*Math.cos(t),v=h*Math.sin(t);
      line(x,y+v+1,x,y+v+9,deep,2);
      line(x+2,y+v+2,x+2,y+v+6,light);
      line(x*.87,y+v*.87,x,y+v,steel);
    }
    oval(0,y,w-7,h-4,ink);oval(0,y+1,w-9,h-6,'#12516a');
    oval(-1,y+3,w-11,h-9,'#167d93');oval(-3,y+4,w-15,h-12,'#219fa6');
    for(let i=0;i<38;i++){
      const x=Math.sin(i*41)*.76,v=Math.cos(i*17)*.57;
      dot(x*(w-11)-3,y+4+v*(h-8),i%2?'#50c3be':'#17728b',3+i%6,1);
    }
  }
  function scales({dot,line,oval},x,y){
    line(x,y-2,x,y+22,ink,4);line(x+1,y-2,x+1,y+21,gold,2);
    line(x-13,y+2,x+15,y+2,ink,4);line(x-13,y+2,x+15,y+2,shine,2);
    for(const s of [-1,1]){
      const u=x+1+s*12;
      for(const d of [-1,1])line(u,y+4,u+d*5,y+13,bronze,2);
      oval(u,y+14,7,3,bronze);dot(u-6,y+12,shine,13,2);dot(u-4,y+14,gold,9,2);
    }
    oval(x+1,y,3,3,bronze);oval(x+1,y-1,2,2,shine);
    dot(x-5,y+20,bronze,14,4);dot(x-3,y+20,shine,10,2);
  }
  function guardian(p){
    const {dot,line,oval,poly}=p;
    // Manto de pedra e botas sobre o pedestal.
    poly(ink,-30,59,30,56,43,160,5,155,-37,162);
    poly(deep,-26,70,17,97,35,155,-30,155);
    for(const d of [-1,1]){
      const x=d*16;
      oval(x,166,14,5,ink);oval(x,163,12,5,steel);
      dot(x-8,161,light,12,2);
      dot(x-9,123,ink,19,40);dot(x-7,124,steel,14,39);dot(x-5,132,mid,6,28);
      line(x-5,133,x-4,156,light,2);
      oval(x,131,9,7,deep);oval(x-1,129,7,5,mid);dot(x-5,126,light,7,2);
    }
    poly(ink,-20,85,22,85,33,122,0,136,-34,123);
    for(let i=-3;i<=3;i++){
      const u=i*7;poly(i%2?steel:mid,i*5-3,88,i*5+3,88,u+5,130-Math.abs(i)*3,u-6,130-Math.abs(i)*3);
      line(i*5-3,95,u-5,126-Math.abs(i)*3,deep,2);
      line(u-4,127-Math.abs(i)*3,u+4,127-Math.abs(i)*3,gold,2);
    }
    // Placas chanfradas com filetes dourados.
    poly(ink,-34,49,-9,37,12,37,32,49,22,97,-23,97);
    poly(steel,-30,50,0,42,28,49,19,92,-19,92);
    poly(mid,-27,51,-5,47,1,74,-20,82);
    poly(light,-28,52,-16,49,-5,53,-23,59);
    for(let i=0;i<3;i++){
      const y=70+i*7;
      line(-20,y,0,y+7,deep,3);line(0,y+7,19,y,deep,3);
      line(-19,y-1,-1,y+5,light,2);line(0,y+5,18,y-1,mid,2);
    }
    dot(-21,90,ink,43,8);dot(-20,91,bronze,41,4);oval(0,93,6,6,ink);oval(0,92,4,4,gold);dot(-2,89,shine,3,3);
    for(const d of [-1,1]){
      const u=27*d;
      oval(u,58,16,15,ink);oval(u,56,14,13,steel);oval(u-2,53,12,10,mid);
      oval(u-5,50,7,5,light);line(u-6,47,u+1,46,pearl,2);
      line(u-13,60,u,66,deep,3);line(u,66,u+12,60,deep,3);
      line(u-12,60,u,64,gold,2);line(u,64,u+12,59,bronze,2);
    }
    // Espada apoiada na laje.
    poly(ink,-42,101,-30,101,-31,155,-36,168,-42,156);
    poly(light,-40,104,-33,104,-34,156,-36,164,-40,155);
    line(-36,105,-36,157,steel,2);line(-40,108,-39,148,pearl);
    dot(-52,99,ink,32,6);dot(-51,100,gold,30,3);dot(-50,100,shine,18,1);
    dot(-40,81,ink,8,19);dot(-38,82,bronze,4,17);
    oval(-36,102,5,5,bronze);oval(-37,101,3,3,shine);
    for(let i=0;i<4;i++){
      const x=-34-i,y=71+6*i;
      oval(x,y,9,6,ink);oval(x,y-1,8,5,steel);oval(x-2,y-2,5,3,mid);dot(x-6,y-4,light,5,2);
    }
    // Escudo de prata, balança em baixo-relevo.
    for(let j=0;j<61;j++){
      const w=Math.min(23,7+j*2,Math.ceil((61-j)*.9)),x=33,y=70+j;
      for(const [pad,c] of [[0,ink],[2,light],[4,bronze],[6,mid],[8,steel]]){
        if(w>pad)dot(x-w+pad,y,c,(w-pad)*2+1);
      }
      if(w>15)dot(x-w+2,y,pearl,2,1);
    }
    scales(p,32,85);
    // Rosto severo, mechas esculpidas e olhos com incrustação de ouro.
    oval(0,31,17,20,ink);oval(0,29,14,17,steel);oval(-3,29,11,15,mid);
    poly(light,-11,20,1,19,-2,30,-11,32);
    for(const d of [-1,1]){
      line(d*3,29,d*11,26,ink,3);dot(d*7-1,30,gold,5,3);dot(d*7,30,shine,3,2);
      line(d*12,32,d*6,41,deep,3);
    }
    line(-1,30,-3,36,light,2);line(-4,38,5,38,ink,2);
    poly(dark,-17,34,-19,18,-12,10,2,6,15,12,19,24,16,42,11,28,9,20,-4,23,-11,22,-13,35);
    for(let i=0;i<5;i++)line(-15+i*5,18+Math.sin(i)*3,-8+i*5,10+i,steel,2);
    line(-14,24,-10,14,pearl,2);line(-10,14,-4,11,light,2);line(9,15,14,25,light,2);
    line(-9,42,0,48,deep,3);line(0,48,10,40,deep,3);
    for(const d of [-1,1])line(d*16,46,0,61,gold,2);
    oval(0,61,4,5,bronze);oval(-1,60,2,3,shine);
  }
  function build(){
    const cv=document.createElement('canvas');cv.width=204;cv.height=320;
    const g=cv.getContext('2d');g.translate(104,0);
    const p=tools(g),{oval,dot}=p;
    oval(0,252,98,62,'#281c1866');
    oval(0,253,95,60,'#544134');
    oval(0,251,94,59,'#91765b');
    oval(0,249,94,58,'#bf9f79');
    for(let i=0;i<=21;i++){
      const a=Math.PI*i/21,x=Math.cos(a),y=Math.sin(a);
      p.line(85*x,247+51*y,94*x,249+58*y,'#765c47',2);
      p.line(94*x,249+58*y,94*x,252+60*y,'#483632');
    }
    basin(p,242,90,50,17);basin(p,224,64,35,13);
    oval(0,218,32,14,deep);dot(-29,171,steel,59,49);
    for(let i=-2;i<=2;i++)dot(i*11-4,179,i%2?mid:light,7,39);
    oval(0,176,37,12,ink);oval(0,174,36,11,mid);oval(-1,171,35,10,light);
    for(const x of [-22,0,22]){oval(x,x?205:195,7,6,deep);oval(x,x?206:196,5,4,'#1393ad');}
    guardian(p);
    lunarInlay(p);
    // Pátina irregular e luz sobre as arestas voltadas para cima e à esquerda.
    const pixels=g.getImageData(0,0,cv.width,cv.height),data=pixels.data,raw=data.slice();
    for(let i=0;i<data.length;i+=4){
      if(data[i+3]!==255)continue;
      const x=i/4%cv.width,y=Math.floor(i/4/cv.width);
      const grain=((Math.imul(x+Math.imul(y,127),0x962858b7)>>>16)%17)-8;
      const shade=grain+Math.min(20,Math.max(-21,(raw[i]-raw[i-4-cv.width*4])*.22))+(104-x)*.13;
      for(let c=0;c<3;c++)data[i+c]+=shade;
    }
    g.putImageData(pixels,0,0);
    return cv;
  }
  function draw(g,p,t,hero){
    relief??=build();
    g.save();g.scale(1536/1250,1024/833);g.translate(p.x,p.y);g.scale(.5,.5);
    g.imageSmoothingEnabled=true;
    // Recorte suave só na camada da estátua, na altura do herói atrás dela.
    const x=hero&&(hero.x*1250-p.x)*2,y=hero&&(hero.y*833-p.y)*2;
    if(hero&&x>12&&x<192&&y>0&&y<232){
      cutaway??=relief.cloneNode(false);
      const c=cutaway.getContext('2d');
      c.clearRect(0,0,204,320);c.drawImage(relief,0,0);
      c.save();c.beginPath();c.rect(0,0,204,206);c.clip();
      c.translate(x,y-33);c.scale(.7,1);
      const mask=c.createRadialGradient(0,0,34,0,0,57);
      mask.addColorStop(0,'rgba(0,0,0,1)');mask.addColorStop(1,'transparent');
      c.globalCompositeOperation='destination-out';c.fillStyle=mask;c.fillRect(-58,-58,116,116);c.restore();
      g.drawImage(cutaway,0,0);
    }else g.drawImage(relief,0,0);
    g.translate(104,0);
    if(hero&&(hero.hour>=18||hero.hour<6)){
      const moon=globalThis.CicloLunar?.phase(hero.day).moon;
      const sparkle=motion?.matches?0:Math.round(Math.sin(t*2)*2);
      for(const [u,v,id,color] of inlays){
        if(moon!==id&&moon!=='convergencia')continue;
        g.fillStyle=color;
        g.fillRect(u-7,v+9,15,2);
        g.fillStyle=pearl;
        g.fillRect(u-3+sparkle,v-9,7,2);
        g.fillRect(u+sparkle,v-11,2,7);
      }
    }
    for(const [x,y,h,w] of [[0,195,32,5],[-22,206,18,3],[22,206,18,3],[-47,256,19,3],[47,256,19,3]]){
      for(let i=0;i<h;i++){
        const u=x+Math.round(Math.sin(i*.34-t*6)),k=(i-Math.floor(t*42))%11;
        g.fillStyle='#1683a9';g.fillRect(u-w,y+i,2*w+1,1);
        g.fillStyle='#48dae2';g.fillRect(u-w+1,y+i,w+1,1);
        if(k===0||k===-1){g.fillStyle='#baffff';g.fillRect(u-2,y+i,4,1);}
      }
      for(let i=0;i<7;i++){
        const k=(t*1.7+i/7)%1;
        g.fillStyle=i%2?'#e0ffff':'#5be6ed';
        g.fillRect(x+Math.round((i-3)*4*k),y+h-Math.round(Math.sin(k*3.14)*6),2,2);
      }
    }
    g.restore();
  }
  globalThis.FonteKanthor={draw};
})();
