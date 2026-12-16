// Afloramentos da sede. Coordenadas locais em pixels da pintura de 1500 × 1000,
// com a origem no ponto de apoio. A produção e a renovação ficam na Aldeia.
(()=>{
  'use strict';
  const poses=new Map(),impacts=new Map();
  const stone=['#251f13','#322a1a','#453b27','#564a34','#685b43','#7f7157','#9b8868','#bbaa85','#ebd6a4'];
  const moss={a:'#263219',b:'#42551c',c:'#657726',d:'#9aa535',e:'#d3cb52'};
  const metal=['#44261f','#71391f','#a95128','#d37336','#ec9952','#ffc47a','#ffe4a0'];
  // Linhas discretas evitam que as faces da pedra abram frestas durante o zoom.
  function line(g,c,x,y,u,v){
    const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
    g.fillStyle=c;
    for(let i=0;i<=n;i++)g.fillRect(Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n),1,1);
  }
  function face(g,c,...pts){
    g.fillStyle=c;
    const ys=pts.filter((_,i)=>i%2);
    for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
      let left=Infinity,right=-Infinity;
      for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
        const a=pts[i+1],b=pts[j+1];
        if(y<Math.min(a,b)||y>Math.max(a,b)||a===b)continue;
        const x=pts[i]+(pts[j]-pts[i])*(y-a)/(b-a);
        left=Math.min(left,x);right=Math.max(right,x);
      }
      if(left<=right)g.fillRect(Math.round(left),y,Math.round(right)-Math.round(left)+1,1);
    }
  }
  const flank=[
    '.....22321.....',
    '...247876521...',
    '..25676665531..',
    '.2567556544321.',
    '.4786554335431.',
    '256543344543221',
    '365435633432321',
    '254453224321211',
    '1433213323211a.',
    '.232213321aaba.',
    '.12211aabcbba..',
    '..10abcdcba....',
    '....abaa.......'
  ];
  const chip=['..232..','.47653.','3654321','243321.','.1110..'];
  function pixels(g,rows,x,y,w,h,flip=false){
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const row=rows[Math.floor(j*rows.length/h)];
      const k=row[Math.floor((flip?w-1-i:i)*row.length/w)];
      if(k==='.')continue;
      g.fillStyle=stone[k]||moss[k];
      g.fillRect(x+i,y+j,1,1);
    }
  }
  function shard(g,x,y,r,h){
    pixels(g,h>8?flank:chip,x-r,y-h,2*r+1,h+1,x<0);
  }
  function ore(g,x,y,r){
    face(g,metal[0],x-r,y,x-1,y-r-1,x+r,y-1,x+r-1,y+r,x-1,y+r+1);
    face(g,metal[2],x-r+1,y,x,y-r,x+r-1,y,x,y+r);
    face(g,metal[4],x-r+1,y,x,y-r,x+1,y,x-1,y+1);
    line(g,metal[5],x-r+1,y,x,y-r+1);
    line(g,metal[6],x-1,y-1,x,y-1);
  }
  function boulder(g,x,y,copper,cracked){
    g.save();g.translate(x,y);
    face(g,stone[0],-12,-6,-11,-14,-6,-21,2,-24,9,-20,12,-12,11,-4,6,-1,-4,0,-11,-2);
    face(g,stone[2],-11,-7,-10,-14,-6,-20,2,-23,8,-19,11,-12,10,-5,6,-2,-4,-1,-10,-3);
    face(g,stone[3],-10,-4,-10,-13,-2,-14,-3,-4,-6,-2);
    face(g,stone[4],-10,-8,-10,-14,-5,-19,0,-13,-3,-6);
    face(g,stone[5],-10,-13,-6,-20,2,-22,8,-19,3,-13,-3,-11);
    face(g,stone[6],-6,-19,2,-22,6,-19,2,-15,-3,-15);
    face(g,stone[3],2,-13,8,-18,10,-12,8,-9,5,-8);
    face(g,stone[1],-3,-4,-1,-10,3,-12,6,-5,4,-2,-2,-2);
    face(g,stone[3],-2,-5,-1,-10,2,-11,4,-6,2,-4);
    line(g,stone[7],-6,-19,1,-22);line(g,stone[8],-3,-20,-1,-21);
    line(g,stone[7],-9,-14,-7,-17);line(g,stone[6],-8,-14,-4,-12);
    line(g,stone[6],-3,-12,-4,-8);line(g,stone[5],3,-13,7,-17);
    line(g,stone[1],6,-7,10,-10);line(g,stone[3],8,-6,9,-7);
    for(const [u,v,k] of [[-5,-17,7],[-8,-9,5],[4,-18,7],[-6,-7,2],[1,-9,4],[7,-13,5],[2,-16,5],[-3,-16,5],[-8,-5,5],[0,-20,8]]){
      line(g,stone[k],u,v,u+1,v);
    }
    if(copper){
      line(g,metal[0],-9,-8,6,-18);line(g,metal[3],-9,-9,6,-19);
      line(g,metal[2],1,-14,6,-8);line(g,metal[4],2,-14,5,-10);
      for(const [u,v,r] of [[-7,-10,3],[-3,-13,2],[1,-16,4],[6,-18,2],[6,-8,3],[3,-6,2]])ore(g,u,v,r);
    }else{
      pixels(g,['......dec','....cdcb.','...edcca.','..cdcb.a.','.ccbb....','dbba.....','.ba......'], -10,-20,9,7);
    }
    pixels(g,['....a.b..','..abcbc..','abdcbbaa.','bbbba..a.'],1,-6,9,4);
    line(g,stone[7],2,-14,5,-17);line(g,stone[8],3,-15,4,-16);
    line(g,stone[5],-7,-5,-4,-7);
    if(cracked){
      for(const [u,v,w,h] of [[-3,-22,0,-17],[0,-17,-2,-13],[-2,-13,2,-10],[2,-10,-2,-6],[-2,-6,0,-1],[-2,-13,5,-14],[5,-14,9,-17],[-2,-6,-8,-8]]){
        line(g,stone[6],u+1,v,w+1,h);line(g,stone[0],u,v,w,h);
      }
      face(g,stone[0],-4,-13,-1,-16,1,-13,-1,-10);
    }
    g.restore();
  }
  function paint(g,id,stage){
    const copper=id==='copper',east=id==='east',spent=stage===2;
    g.fillStyle='#1e160f77';g.beginPath();g.ellipse(0,-2,spent?13:18,spent?3:4,0,0,2*Math.PI);g.fill();
    if(spent){
      shard(g,-8,-1,6,6);shard(g,1,-2,5,7);shard(g,10,-1,3,4);
      shard(g,-2,1,3,4);return;
    }
    if(east)shard(g,-9,-5,9,15);
    boulder(g,east?4:-3,east?-1:-2,copper,stage===1);
    if(east)shard(g,-10,-1,5,8);
    else{
      shard(g,11,-2,7,12);shard(g,-14,-1,4,6);
      if(copper)ore(g,11,-9,2);
    }
    shard(g,east?12:6,0,4,5);
    pixels(g,['..b....c...','.cdcbadbba.','dcbababa...','aba........'],-14,-4,11,4);
    if(east){
      pixels(g,['....eddc.', '..edccbcb', '.dccbc.ab', 'cbbba...a', 'ba.a.....','a........'],1,-24,9,6);
    }else if(copper){
      ore(g,2,-20,2);
      line(g,metal[6],-8,-12,-4,-14);
      line(g,metal[4],-4,-14,-1,-15);
    }else{
      pixels(g,['...dedc...', '.edccccc..','dcbbabccb.', 'baa..bbaab','......a...'],-11,-24,10,5);
    }
    if(stage===1){shard(g,-6,1,3,4);shard(g,15,0,2,3);}
  }
  function sprite(id,stage){
    const key=id+'/'+stage;
    if(!poses.has(key)){
      const cv=document.createElement('canvas');cv.width=40;cv.height=32;
      const g=cv.getContext('2d');g.translate(20,28);paint(g,id,stage);
      poses.set(key,cv);
    }
    return poses.get(key);
  }
  // O golpe começa antes do contato. A ação já avançou hits no estado do jogo.
  function hit(id){impacts.set(id,performance.now()/1000+.32);}
  function draw(ctx,p,t){
    const id=p.copper?'copper':p.id,contact=impacts.get(p.id);
    const age=contact===undefined?Infinity:t-contact;
    // Se a rocha já se renovou, descarte até os efeitos pendentes do dia anterior.
    if(contact!==undefined&&(!p.hits||age>=.46))impacts.delete(p.id);
    const active=p.hits>0&&age>=0&&age<.46;
    const stage=age<0&&p.hits>0?p.hits-1:p.hits;
    const shake=active&&age<.13?Math.round(2*Math.sin(age*95)*(1-age/.13)):0;
    ctx.save();
    ctx.imageSmoothingEnabled=false;
    ctx.translate(Math.round(p.x),Math.round(p.y));
    ctx.drawImage(sprite(id,stage),shake-20,-28);
    if(active){
      const u=age/.46;
      if(u<.22){
        const r=Math.round(5*(1-u/.22));
        line(ctx,'#ffcd70',-r,-15,r,-15);line(ctx,'#fff4c4',0,-15-r,0,-15+r);
      }
      ctx.globalAlpha*=Math.min(1,(1-u)*4);
      for(let i=0;i<(stage===2?10:6);i++){
        const x=Math.round((i%2?1:-1)*(5+(i*7)%19)*u);
        const y=Math.round(-15+15*u-(8+i%4*3)*4*u*(1-u));
        ctx.fillStyle=p.copper&&i%3===0?metal[4]:stone[i%2?3:5];
        ctx.fillRect(x,y,2,2);ctx.fillStyle=p.copper&&i%3===0?metal[6]:stone[7];ctx.fillRect(x,y,1,1);
      }
    }
    ctx.restore();
  }
  const api={draw,hit};globalThis.ArteAfloramentos=api;
  if(typeof module!=='undefined')module.exports=api;
})();
