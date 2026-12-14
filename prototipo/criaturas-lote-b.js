// Atlas exclusivo dos quatro desenhos B. Cada pose usa o pivô comum (40,67).
(()=>{
  'use strict';
  const ids=['enemy_ninrorin_void_knight','enemy_veilkin_voidknight','enemy_cold_cult_acolyte','enemy_corrupted_orc_champion'];
  const views=['down','downRight','right','upRight','up'];
  const atlas=new Image(),cache=new Map();
  atlas.src=new URL('arte/lote-b.png',document.currentScript.src).href;
  const ready=atlas.decode().then(()=>atlas.naturalWidth===480&&atlas.naturalHeight===1840,()=>false);
  const walk=[0,0,1,1,1,1,1,0,0,0,2,2,2,2,2,0];
  function key(i,row,k){
    if(row===1)return walk[k];
    if(row===2)return k<3?0:k<10?2:0;
    if(row===3)return k<12?1:0;
    if(row<4)return 0;
    const special=i<2?row===5:row===6;
    if(k<2||k>=14)return 0;
    if(k<8)return special&&i===1&&k>=4?5:3;
    if(k<12)return special&&i!==1?5:4;
    return i===2||i===3?0:3;
  }
  function tile(type,pose,dir='right',facing=1){
    const i=ids.indexOf(type),view=views.indexOf(dir);
    if(i<0||view<0||!atlas.complete||!atlas.naturalWidth)return null;
    const [row,k]=pose,cacheKey=[i,row,k,view,facing].join(':');
    if(cache.has(cacheKey))return cache.get(cacheKey);
    const cv=document.createElement('canvas');cv.width=cv.height=80;
    const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
    const col=key(i,row,k),phase=k*Math.PI/8,casting=row>=4;
    const load=casting&&k<8?k/7:0,contact=casting&&k>=8?Math.cos((k-8)*Math.PI/14)**2:0;
    const vertical=view===0||view===4,back=view>=3;
    const ax=vertical?0:view===2?1:.71,ay=view===2?0:(back?-1:1)*(vertical?1:.71);
    const recoil=row===2?Math.sin(k*Math.PI/15):0;
    const slide=(i===2?2:3)*contact-2*load-4*recoil;
    const shift=Math.round(ax*slide+(row===1?Math.sin(phase):0));
    const bob=row===1?-Math.round(2*Math.abs(Math.sin(phase))):0;
    const foot=Math.round(ay*slide)+bob;
    let source=i*5+view,flip=!vertical;
    // O desenho do orc já traz os dois perfis, inclusive a mão distante.
    if(i===3&&!vertical){
      if(facing===1)source=19+view;
      flip=facing===-1;
    }
    // As duas estocadas frontais do Ninrorin foram desenhadas voltadas para a direita.
    if(i===0&&col>=4&&view<3)flip=view===2&&col===4;
    // Nas poses de costas, manter a arma no lado da mão que a empunha.
    if(i===0&&view===4&&col<3)flip=true;
    const rise=row===0?Math.round(Math.sin(phase)):row===3?3:Math.round(2*recoil);
    g.save();g.translate(40+shift,67+foot);if(flip)g.scale(-1,1);
    const x=col*80,y=source*80;
    if(rise){
      g.drawImage(atlas,x,y,80,48,-40,-67+rise,80,48);
      g.drawImage(atlas,x,y+48,80,32,-40,-19+rise,80,32-rise);
    }else g.drawImage(atlas,x,y,80,80,-40,-67,80,80);
    g.restore();
    const dot=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
    const spark=(x,y,s,c)=>{dot(x-s,y,s*2+1,1,c);dot(x,y-s,1,s*2+1,c);dot(x,y,1,1,'#ffffff')};
    const cx=40+shift,cy=40+foot+rise;
    if(i===3&&view<3){
      const light=load||(.2+.12*Math.sin(phase));
      const heart=cx+ax*8,top=cy+(col===5?6:0);
      g.globalAlpha=.55+light*.45;
      spark(heart,top,Math.round(1+light*3),'#61cbff');
      if(load>.4)for(let n=0;n<4;n++){
        const a=n*Math.PI/2+phase,r=12*(1-load)+4;
        dot(heart+Math.cos(a)*r,top+Math.sin(a)*r,2,2,'#aaf6ff');
      }
    }
    if(i===2&&(row===0||casting)){
      for(const s of [-1,1]){
        const a=phase+s;
        spark(cx+s*(15+Math.cos(a)*2),cy-5-6*Math.sin(a)-10*load,1,'#79dcff');
      }
      if(row===5&&contact>.24){
        const dist=14+17*(1-contact);
        spark(cx+ax*dist,cy+ay*dist,3,'#88edff');
      }
      if(row===6&&contact>.12)for(let n=0;n<7;n++){
        const a=n*2*Math.PI/7+phase/4;
        spark(cx+Math.cos(a)*25,cy+Math.sin(a)*16-9*contact,2,'#a5f8ff');
      }
    }
    if(i<2&&casting&&k>=8&&k<=11){
      // O rastro acompanha a ponta da lâmina, inclusive no golpe de retorno.
      const angle=vertical?Math.atan2(ay,ax):back?-.47:i?.42:0;
      const reverse=row===5?-1:1;
      for(let j=0;j<15;j++){
        const a=angle-reverse*j*.048;
        const radius=(vertical?23:i?29:34)-j*.36;
        g.globalAlpha=(1-j/16)*(12-k)/4;
        dot(cx+Math.cos(a)*radius,cy+Math.sin(a)*radius,2,2,j<4?'#fff6ff':i?'#cd76ff':'#cdcbff');
      }
    }
    if(i===3&&row===6&&k>=8&&k<=12){
      const center=cx+ax*13,ground=65+foot;
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const d=4+3*j+3*(k-8);
        dot(center+s*d,ground-j*(12-k),2,2,j?'#9be7ff':'#407cef');
      }
    }
    if(cache.size>=320)cache.delete(cache.keys().next().value);
    cache.set(cacheKey,cv);return cv;
  }
  globalThis.LoteB={ids,tile,ready};
})();
