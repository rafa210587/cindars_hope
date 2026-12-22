// Estudo em pixels nativos. O eixo do rosto acompanha a direção da pose.
globalThis.HeroiDetalhe=(()=>{
  const ink='#201920',brass='#d49742',shine='#ffe29a';
  const linen=['#584139','#886748','#b39970','#dfc499','#fff0c4'];
  const skin=['#77392a','#b35b35','#e69450','#ffbf71','#ffdb93'];
  const leather=['#321d21','#512b25','#773923','#a1552b','#d98840'];
  const suede=['#312029','#573327','#7a462b','#9e6032','#c88644'];
  const steel=['#26202a','#464048','#746965','#a79c83','#e1d5af'];
  const colors={x:ink,a:'#411d18',b:'#702919',c:'#a73d15',d:'#d8621a',e:'#ff9e38',f:'#ffd277',
    j:skin[0],k:skin[1],l:skin[2],m:skin[3],n:skin[4],w:'#fff3cf',g:'#406449'};
  const crown=[
    '........xx...xx......',
    '.....xxxdcxxxcx......',
    '....xabccdedcccbxxx..',
    '..xxxbcdeedcddedcbx..',
    '...xbcdefdcdeedccbbx.',
    '..xbcdeddcdedcddcbbx.',
    '.xxcdedbcdeccbcddcbax',
    '.xbcdcbcdedbbcbcdbbax',
    'xaccbbcdedbbcdbccbbx.',
  ];
  const bang=[
    'xxbcbacdcbacdbabccbx.',
    '.xabajcbbjabcjkabax..',
    '.xabkjabkljakllkbbx..',
    '..xbklaklmmkmmmlbax..',
  ];
  const face=[
    '..xakjxxjlmmjxxjkax..',
    '.xklklmmllmmllmlklkx.',
    '.xlkkwxgnlmmnxgwlklx.',
    '.xjklnxxmmnmmxxnlkjx.',
    '..xjklmmmknlmmmlkjx..',
    '...xklllmmlmmlllkx...',
    '....xklmmmjjmmllx....',
    '.....xkllmmnmllx.....',
    '......xxkllllxx......',
    '........xxxxx........',
  ];
  const diagonal=[
    '.xaccbacdcbbdcabcbax.',
    '.xabbabcbajcbjkabax..',
    '.xabbkabakjalllkbax..',
    '..xablkalmmkmmmlkx...',
    '..xabklmjxxxjmmjxx...',
    '..xkkblmmmlmmmmlkx...',
    '..xlkkllnwxgmnmwxgx..',
    '...xkjkmmnxxmnmmxxx..',
    '....xakllmmmmmnmlkx..',
    '.....xjkllmmmlkjkx...',
    '......xjklmmmjjmx....',
    '.......xxkllmmmlx....',
    '.........xxklllx.....',
    '...........xxxx......',
  ];
  const profile=[
    'xabcbacccbaccbdcbabx.',
    '.xabcbbcbabcbbcbabx..',
    '.xabbabcbabcbjbakx...',
    '.xaabbbabkbaklalmx...',
    '..xabbabklakljxxxx...',
    '..xabaaklkkllmmlkx...',
    '...xabbkjlklmnwxgx...',
    '...xabaakjklmmnxxlx..',
    '....xabajkllmmmmnmlx.',
    '....xaxjkkllmmlmljx..',
    '......xjkkllmmmjjx...',
    '.......xjjkllmmmlx...',
    '.........xxjklllx....',
    '...........xxxxx.....',
  ];
  const nape=[
    'xabcbacccbacdbccbbax.',
    '.xabcbcdcbacbcbbabax.',
    '.xabbcbcbacbbcbcbax..',
    '..xabbabcbcbabbbabx..',
    '..xababbbbabbbabax...',
    '...xaabbabbbabbax....',
    '...xaxababaabbaax....',
    '.....xaaaabaxabax....',
    '.....xajxaxajjaxx....',
    '......xjjajjjjax.....',
  ];
  const views=[[...crown,...bang,...face],[...crown,...diagonal],[...crown,...profile],
    [...crown,...nape],[...crown,...nape]];
  function portrait(ctx,{head:[x,y],dx,dy}){
    const view=dy<-.1?(Math.abs(dx)>.1?3:4):Math.abs(dx)>.95?2:Math.abs(dx)>.1?1:0;
    const sign=dx<-.1?-1:1;
    views[view].forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(colors[row[i]]){
        ctx.fillStyle=colors[row[i]];
        ctx.fillRect(x+sign*(i-10),y+j-10,1,1);
      }
    });
    if(view===3){
      ctx.fillStyle=ink;ctx.fillRect(x+sign*8-1,y+3,3,5);
      ctx.fillStyle=skin[2];ctx.fillRect(x+sign*8,y+4,1,3);
    }
  }

  function pen(ctx){
    return (color,x,y,w=1,h=1)=>{
      ctx.fillStyle=color;
      ctx.fillRect(Math.round(x),Math.round(y),w,h);
    };
  }
  function panel(ctx,{chest,hip,head,dx,back},{part,dot,between}){
    const pix=pen(ctx),side=Math.abs(dx)>.95;
    const [x,y]=hip,r=side?7:9;
    part(dot(hip,0,2),dot(hip,0,4),r-1,r-2,suede);
    part(chest,hip,side?8:10,r,linen);
    const neck=dot(head,-dx*2,8);
    part(neck,dot(chest,0,-2),4,5,skin);
    const span=Math.max(1,y-chest[1]);
    for(let j=-4;j<span;j++){
      const [cx,cy]=between(chest,hip,Math.max(0,j)/span);
      const h=cy+Math.min(j,0),mid=cx+Math.round(dx*6);
      if(!back&&j>=0&&!side){
        pix(linen[1],mid-1,h,1);
        pix(j%4===1?leather[1]:linen[4],mid,h);
      }
      for(const s of [-1,1]){
        const d=j<1?3-j:j<6?j-1:Math.floor((j-6)/2);
        if(j>=1&&j<6)pix(linen[1],cx+s*d-1,h,3);
        if(j>=7)pix(j%3?linen[2]:linen[4],cx+s*(5-d)-1,h,3);
        if(j<1&&!back&&!side&&j>=-4){
          pix(linen[0],mid+s*d,h);
          pix(linen[4],mid+s*(d-1),h);
        }
        if(side&&s===Math.sign(dx))continue;
        const offset=back?Math.abs(7-(j+4)*.65):7-(j+4)*.16;
        const u=cx+Math.round(s*offset*(side?.64:1)+dx*(back?-2:2));
        pix(ink,u-2,h,5);pix(leather[2],u-1,h,3);
        pix(j%4===0?leather[4]:leather[3],u-1,h);
        if(j===3||j===6)pix(brass,u-2,h,5);
        if(j===4||j===5){pix(shine,u-2,h);pix(brass,u+2,h)}
        if(j===9)pix(brass,u,h);
      }
    }
    pix(ink,x-r,y-1,r*2+1,7);
    pix(leather[2],x-r+1,y,r*2-1,5);
    pix(leather[4],x-r+1,y,r*2-2);
    pix(leather[1],x-r+1,y+4,r*2-2);
    for(let u=-6;u<=6;u+=3)pix(ink,x+u,y+2);
    if(!back&&!side){
      const u=x+Math.round(dx*6);
      pix(ink,u-3,y-1,7,7);pix(brass,u-2,y,5,5);pix(shine,u-2,y,4);
      pix(leather[1],u-1,y+1,3,3);pix(shine,u,y+2,3);
    }
    const bag=x+(back?1:-1)*(r-2)+Math.round(dx*2);
    pix(ink,bag-3,y+1,7,7);pix(leather[2],bag-2,y+2,5,5);
    pix(leather[4],bag-2,y+2,5);pix(leather[0],bag-2,y+4,5);pix(brass,bag,y+4);
  }
  function leg(ctx,{foot,knee,thigh,roll},{dx,dy},{part,dot,between}){
    const pix=pen(ctx),toe=dot(foot,dx*5,dy*2-1+roll);
    part(thigh,knee,6,5,suede);
    const [a,b]=between(thigh,knee,.73);
    pix(suede[1],a-3,b-1,3);pix(suede[2],a,b-2,3);
    pix(suede[4],a-2,b,3);pix(suede[1],a+1,b+1,3);
    const boot=between(knee,foot,.32);
    part(boot,dot(foot,0,-2),5,4,leather);
    const [x,y]=boot;
    pix(ink,x-4,y-2,9,4);pix(leather[3],x-4,y-1,9);
    pix(leather[2],x-4,y,9);pix(leather[4],x-3,y-1,4);
    pix(brass,x+2,y-1,1,2);
    part(dot(foot,0,-2),toe,4,4,leather);
    const [u,v]=toe;
    pix(leather[4],u-2,v-2,3);pix(leather[3],u+1,v-1,2);
    pix(ink,u-3,v+2,7,2);pix(leather[1],u-2,v+2,5);
  }
  function armArt(ctx,{shoulder,elbow,hand},p,{part,between}){
    const pix=pen(ctx);
    part(shoulder,elbow,5,4,linen);
    const [x,y]=between(shoulder,elbow,.36);
    pix(linen[2],x-3,y+1,3);pix(linen[1],x,y,3);
    pix(linen[4],x-2,y+2,3);
    part(elbow,hand,4,3,skin);
    const cuff=between(elbow,hand,.65);
    part(elbow,cuff,5,4,steel);
    const [a,b]=between(elbow,cuff,.32);
    pix(steel[4],a-3,b-1,2);pix(steel[3],a-1,b,2);
    pix(steel[1],a+1,b+1,2);
    part(cuff,cuff,4,4,leather);
    pix(brass,cuff[0]-2,cuff[1]-1,2);
    part(hand,hand,3,3,skin);
    pix(skin[1],hand[0],hand[1]+1,1,2);
  }
  return (opt,base,p)=>{
    opt.costume={equipped:true,skin,panel,leg,armArt};
    opt.portrait=portrait;
  };
})();
