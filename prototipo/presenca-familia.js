// Pés no piso de 1500 × 1000. Apenas o resolvedor de corpos altera a posição final.
(()=>{
  'use strict';
  const F=globalThis.FamiliaVaalara||require('./familia-vaalara.js');
  const R=globalThis.RotinasCidade||require('./rotinas-cidade.js');
  const H=globalThis.HabitantesAnimados||require('./habitantes-animados.js');
  const scale=1536/1500;
  function positions(s,inside,clear,count){
    const g=globalThis.PlantaCabana.grade(s),spots=[];
    if(!inside){
      for(const x of [1038,974,1060,952,1082,930]){
        const y=354;
        if(clear(x,y))spots.push({x,y});
      }
      return spots;
    }
    for(let r=0;r<g.h;r++)for(let c=0;c<g.w;c++){
      if(g.stove&&c===g.w-1&&r<=2)continue;
      if(g.targets.some(([u,v])=>u===c&&v===r)||r>=g.h-2&&Math.abs(c-g.door[0])<=1)continue;
      const x=g.x+c*16+8,y=g.y+r*16+8;
      if(clear(x,y))spots.push({x,y});
    }
    // Evitar fileiras sobrepostas e dar preferência às laterais da sala.
    const ordered=[];
    while(spots.length&&ordered.length<count){
      const weight=p=>Math.min(...ordered.map(q=>Math.hypot(p.x-q.x,(p.y-q.y)*.72)),48)
        -Math.abs(p.y-g.y-g.h*8)*.35-(p.x===g.x+8||p.x===g.x+g.w*16-8?5:0);
      let best=0,score=-Infinity;
      for(let i=0;i<spots.length;i++){
        const value=weight(spots[i]);
        if(value>score){best=i;score=value;}
      }
      ordered.push(spots.splice(best,1)[0]);
    }
    return ordered;
  }
  function actors(s,t,inside,clear){
    const v=s.village;
    if(!v?.stories||!globalThis.PlantaCabana?.ativa(s)||v.anexo||v.inGreenhouse||v.farmArea==='south')return [];
    const adults=F.household(v).map(id=>[id,R.plan(s,id)]).filter(([,p])=>p?.family&&!p.meeting);
    const yard=adults.some(([,p])=>p.family==='yard');
    const group=adults.filter(([,p])=>inside===(p.family==='cabin'));
    const asleep=s.hour<7||s.hour>=20;
    for(const n of [1,2]){
      if(!F.child(v,n))continue;
      const baby=!F.grown(s,n);
      if(inside===(baby||!yard||asleep))group.push(['family'+n,{n,baby,asleep}]);
    }
    if(!group.length)return [];
    // O berço mantém o mesmo apoio quando os adultos saem para trabalhar.
    const order=p=>p.baby?0:p.asleep?1:2;
    group.sort((a,b)=>order(a[1])-order(b[1]));
    const spots=positions(s,inside,clear,group.length),out=[];
    for(let i=0;i<group.length&&i<spots.length;i++){
      const [key,p]=group[i],{x,y}=spots[i],clock=t+i*1.7;
      const dx=x<1006?1:-1;
      let pose={x:x*scale,y:y*scale,dx,dy:1,moving:false,sinceStop:clock,untilMove:2};
      if(!inside||p.n&&!p.baby&&!asleep&&s.hour>=10&&s.hour<18){
        const end=x+dx*15;
        if([3,6,9,12,15].every(d=>clear(x+dx*d,y))&&!spots.slice(0,group.length).some((q,j)=>j!==i&&Math.abs(end-q.x)<16)){
          const route=H.build([[x*scale,y*scale],[end*scale,y*scale]],p.n?9:7,[2,3]);
          pose=H.travel(route,clock);pose.distance*=2;
        }
      }
      const common={family:true,bodyId:key+(inside?'/cabin':'/yard'),rx:p.n?4:5,ry:3};
      if(p.n){
        out.push({...common,key,x:pose.x,y:pose.y,kind:'child',inhabitant:true,height:p.baby?22:30,
          child:p.n,baby:p.baby,asleep:p.asleep,clock,moving:pose.moving,flip:pose.dx<0});
      }else{
        const actor=H.body(key,'npc',pose,H.porte(key,'farm'),t);
        out.push({...actor,...common,activity:p.activity,asleep:p.activity==='sleep',intent:p.intent,bedside:p.bedside});
      }
    }
    return out;
  }
  // Desenho em meia unidade de mundo. O mesmo rosto acompanha o berço,
  // a marcha e o travesseiro. Os membros se movem pelo deslocamento dos pés.
  const ink='#321f24',gold='#ffc666',linen='#ffedc6',wood='#77402c';
  const palettes=[
    {hair:['#51241e','#943d20','#cb632a','#f09843'],cloth:['#173842','#215759','#378d81','#86c49d'],skin:['#ad5939','#ec975d','#ffd198']},
    {hair:['#271c2a','#492839','#72404a','#ac6357'],cloth:['#662735','#a4393a','#df6938','#ffa750'],skin:['#91422f','#d77c4f','#ffb776']}
  ];
  function draw(g,a,load){
    const adult=!a.child,palette=palettes[a.child===2?1:0];
    const {hair:h,cloth:c,skin:s}=palette;
    const time=a.clock,blink=a.asleep||(time+a.child*.77)%4.1<.14;
    const rect=(color,x,y,w,d)=>{g.fillStyle=color;g.fillRect(x,y,w,d);};
    // Cantos em degraus, com luz no alto à esquerda.
    function box(color,x,y,w,d,r=1){
      rect(color,x+r,y,w-2*r,d);
      for(let i=0;i<r;i++)rect(color,x+i,y+r-i,w-2*i,d-2*(r-i));
    }
    function head(x,y){
      g.save();g.translate(x,y);
      if(a.flip&&!a.moving)g.scale(-1,1);
      if(a.child===2&&!a.baby){
        for(const i of [-1,1]){
          box(ink,i*10-4,-10,8,10,2);box(h[1],i*10-3,-9,6,7,2);
          rect(h[2],i*10-2,-8,4,2);rect(c[3],i*9-2,-3,4,2);
        }
      }
      box(ink,-11,-10,22,21,5);box(h[0],-10,-9,20,18,4);
      box(h[1],-9,-9,18,15,4);box(h[2],-7,-9,14,8,3);
      box(s[0],-8,-3,17,13,4);box(s[1],-7,-3,16,12,3);
      box(s[2],-5,-2,13,9,3);
      rect(h[0],-9,-3,3,7);rect(s[1],-9,2,2,3);
      for(const i of [-3,5]){
        rect(h[0],i-1,-2,3,1);
        if(blink){rect(ink,i-1,3,3,1);rect(s[0],i-1,4,2,1);}
        else{
          rect(linen,i-1,0,3,4);rect(ink,i,0,2,4);rect(ink,i-1,0,3,1);
          rect('#fff6ce',i,1,1,1);rect(h[2],i,3,1,1);
        }
        rect('#e48052',i-1,5,3,1);
      }
      rect(s[0],1,4,1,1);rect(wood,0,7,3,1);
      if(a.child===1){
        for(const [u,v] of [[-10,-6],[-6,-8],[-1,-9],[4,-7]]){
          box(h[0],u,v,7,7,2);box(h[2],u,v,6,5,2);rect(h[3],u+2,v+1,3,1);
        }
        rect(h[1],-3,-11,5,2);rect(h[2],-5,-12,4,2);rect(h[3],-5,-12,2,1);
      }else{
        for(let i=-8;i<8;i+=4){
          const y=-7+Math.abs(i)/4;
          box(h[0],i,y,5,5,1);rect(h[2],i,y,4,2);rect(h[3],i+1,y,2,1);
        }
        rect(gold,-9,-4,4,2);rect(linen,-8,-5,1,4);
      }
      g.restore();
    }
    function standing(){
      if(a.flip&&a.moving)g.scale(-1,1);
      const phase=(a.passada||0)*Math.PI/6;
      const step=a.moving?Math.sin(phase):0;
      const rise=a.moving?Math.round(Math.abs(step)*2):Math.round(Math.sin(time*2.5)*.55);
      function leg(side){
        const x=side*4+Math.round(step*side*1.6),y=-Math.round(Math.max(0,side*Math.cos(phase))*(a.moving?3:0));
        box(ink,x-4,y-13,8,12,2);rect('#664234',x-3,y-10,6,7);
        rect('#b37746',x-2,y-8,5,2);box(ink,x-4,y-5,10,5,1);
        rect('#9c5631',x-3,y-4,7,2);rect('#e6a65c',x+1,y-4,3,1);
      }
      function arm(side){
        const x=side*9-Math.round(step*side*2),y=-16-rise-Math.round(Math.abs(step)*2);
        box(ink,side*8-4,-26-rise,8,10,2);box('#bc8147',side*8-3,-25-rise,6,8,2);
        rect(linen,side*8-2,-24-rise,4,3);
        box(ink,x-3,y-4,7,10,2);rect(wood,x-2,y-3,5,5);
        rect(gold,x-2,y-2,5,1);box(s[1],x-2,y+1,5,4,1);rect(s[2],x-1,y+1,2,2);
      }
      leg(1);leg(-1);arm(1);
      box(ink,-9,-28-rise,19,19,4);box(c[0],-8,-26-rise,17,16,3);
      box(c[1],-7,-26-rise,15,14,2);rect(c[2],-3,-24-rise,10,11);
      rect(c[3],4,-23-rise,2,10);rect(ink,-8,-17-rise,17,4);
      rect(wood,-7,-16-rise,15,2);rect(gold,1,-17-rise,4,4);rect(wood,2,-16-rise,2,2);
      box(ink,-8,-28-rise,17,7,2);box(linen,-7,-27-rise,15,5,2);
      rect('#d19448',-5,-24-rise,10,2);rect(gold,0,-23-rise,3,3);
      arm(-1);head(0,-35-rise);
    }
    function rest(){
      const w=adult?38:a.baby?32:34,top=adult?-53:a.baby?-33:-39,l=-w/2;
      const seam=adult?-21:a.baby?-14:-17;
      box(ink,l,top,w,-top,3);box(wood,l+1,top+1,w-2,-top-3,2);
      rect('#c88242',l+2,top+2,w-4,2);
      box('#bf9261',l+3,top+5,w-6,19,3);box(linen,l+4,top+5,w-8,16,3);
      const breath=Math.round(Math.sin(time*2)*.7);
      if(adult){
        // Silhueta do próprio morador, de perfil ou de costas, sem ferramentas sobre a colcha.
        const sheet=load('arte/habitantes/'+a.key+'.png');
        if(sheet&&a.key==='npc_savra'){
          const y=top+1+breath;
          g.drawImage(sheet,24,196,49,48,-17,y,34,33);
          box('#485715',-10,y+19,9,8,2);
          box('#647821',-9,y+20,7,5,1);
          rect('#25271b',-9,y+24,7,1);rect('#a5a33d',-8,y+21,4,1);
        }else if(sheet)g.drawImage(sheet,22,293,52,46,-17,top+3+breath,34,30);
      }else{
        g.save();g.translate(0,seam-7+breath);
        if(a.baby)g.scale(.75,.75);
        head(0,0);g.restore();
      }
      box(ink,l+2,seam,w-4,-seam-2,2);
      rect(c[0],l+3,seam+1,w-6,-seam-4);rect(c[1],l+5,seam+2,w-10,-seam-6);
      rect(c[2],l+6,seam+3,w-14,-seam-9);rect(c[3],l+7,seam+3,2,-seam-9);
      rect(linen,l+3,seam+1,w-6,3);rect('#c69561',l+4,seam+4,w-8,1);
      for(let x=l+7;x<-l-4;x+=6)rect(gold,x,seam+6,2,2);
      rect(ink,l,-6,w,6);rect(wood,l+1,-5,w-2,4);rect('#d18b48',l+2,-5,w-4,1);
      for(const x of [l,-l-5]){
        box(ink,x,-9,5,10,1);rect(wood,x+1,-7,3,6);rect(gold,x+1,-8,3,2);
      }
      if(a.asleep){g.save();g.translate(0,top);g.scale(.78,.78);H.sono(g,0,0,time,a.key);g.restore();}
    }
    g.save();g.translate(Math.round(a.x),Math.round(a.y));const unit=adult||a.asleep||a.baby ? .5:.44;g.scale(unit,unit);
    if(a.baby||a.asleep)rest();else standing();
    g.restore();
  }
  const api={actors,draw};
  globalThis.PresencaFamilia=api;
  if(typeof module!=='undefined')module.exports=api;
})();
