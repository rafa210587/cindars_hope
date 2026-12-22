// Estudo isolado. Cada célula da cabeça ocupa 2 × 2 unidades da grade da Oficina.
(() => {
  'use strict';
  const ink='#241922', skin=['#233331','#325139','#538044','#7ca64d','#a8c762'];
  const leather=['#3c2024','#613126','#884428','#ae6234','#d68e4c'];
  const trouser=['#31202a','#4c302e','#684234','#845638','#a16d46'];
  const red=['#421f29','#762531','#9b3234','#c94938','#ed7143'];
  const palette={
    '#':ink,d:skin[0],s:skin[1],g:skin[2],l:skin[3],h:skin[4],
    a:'#322b34',b:'#49404a',c:'#716268',
    y:'#ffbc4a',w:'#fff2c4',t:'#c39865',r:'#92442d'
  };
  // Frentes e perfis voltados à direita. A diagonal de costas expõe a orelha próxima.
  const heads=[
    [
      '.......##.#',
      '.....##bc#a#',
      '....#abbbaa##',
      '...#gl#aa##lg#',
      '...glhl##lllg#',
      '..#glhhllllggs#',
      '#.#ggllllllggs#.#',
      '#l####glllg####g#',
      '.#gsy##glg##ysgs#',
      '.#rsw#sglgs#wsr#',
      '..#glgllhlgggg#',
      '...#gwg#s#ggws#',
      '...#lw#####twg#',
      '...#gthlllgtgs#',
      '....#gllggggs#',
      '.....#sssss##',
      '......#####'
    ],
    [
      '........#..#',
      '......##bc#a#',
      '.....#abbbaa##',
      '....#ggbabaaa#',
      '...#glllg###lg#',
      '..#glllhhllllgg#',
      '#.#glgglllhllgg#',
      '#lgsg####gllg###',
      '.#lgsgry##glg#y#',
      '.#rrsgw##sglg#w#',
      '..#tsgllgllhhgg#',
      '...#sggwgg#s#gw#',
      '....#glw######t#',
      '....#ggthlllgsg#',
      '.....#ggllgggs#',
      '......##ssss##',
      '........####'
    ],
    [
      '.......##..#',
      '.....##bb##a##',
      '....#abbcbbba#',
      '...#baaaaaaaa##',
      '..#a#gllg####g#',
      '..##glhhlllllg#',
      '..#gllggggllgg#',
      '.#glggggs#####g#',
      '..#lggsggsry###',
      '..#srrrsglw#sgg#',
      '..#sgtsggghllggg#',
      '...#ssgggggwgs##',
      '....#sgggglw####',
      '.....#sgglltglg#',
      '......#ssggggs#',
      '........######'
    ],
    [
      '......##.##',
      '.....#ab#ba#',
      '....#gbccbbg#',
      '...#g#bbbaa#g#',
      '..#gl#aaba#llg#',
      '..#lhg#abb#glg#',
      '#.#llg#aaa#ggs#.#',
      '#lgllgg#a#gggglg#',
      '.#gllgg#a#ggggg#',
      '.#sgggg###ggggs#',
      '..#tgggs#sgggt#',
      '...#sgggsgggs#',
      '....#ssgggss#',
      '.....#sssss#',
      '......#####'
    ],
    [
      '......#..##',
      '....##b##ba#',
      '...#abbccbbb#',
      '..#aabbbbaaag#',
      '..#aba##gglllg#',
      '..#aa#glhhlllg#',
      '.##aa#gllgllgg#',
      '.#ga#g#gggggsg#',
      '.#g##g#llggggsg#',
      '.#g#ggg#gllsggs#',
      '..#gggg#sgrsggs#',
      '..#ggggg#tsggs#',
      '...#ssgggssgs#',
      '....##ssssss#',
      '......######'
    ]
  ];
  function box(ctx,[x,y],color,u,v,w=1,h=1){
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x+u),Math.round(y+v),w,h);
  }
  globalThis.GurdHeroi=(opt,actor,sheet,hybrid=false)=>{
    const c=opt.costume,row=[2,1,0,1,2,4,3,4][actor.sector];
    c.armArt=(ctx,{shoulder,elbow,hand},p,{part,between,dot})=>{
      const r=Math.round(c.arm),cap=between(shoulder,elbow,.15);
      part(shoulder,elbow,r,r-2,skin);
      part(elbow,hand,r-2,r-3,skin);
      // A luz do deltoide e o vinco do bíceps acompanham o úmero.
      box(ctx,cap,skin[4],-4,-4,5,2);
      box(ctx,cap,skin[3],-5,-2,2,2);
      const biceps=between(shoulder,elbow,.64);
      part(cap,biceps,r-1,r-2,skin);
      box(ctx,cap,skin[4],-3,-3,4,1);
      box(ctx,biceps,skin[2],-4,-1,3,1);
      box(ctx,biceps,skin[2],-1,-2,2,1);
      box(ctx,biceps,skin[1],1,1,3,1);
      box(ctx,biceps,skin[1],3,0,1,1);
      const cuff=between(elbow,hand,.36),wrist=between(elbow,hand,.79);
      part(cuff,wrist,r-1,r-2,leather);
      const vx=hand[0]-elbow[0],vy=hand[1]-elbow[1],scale=(r-3)/Math.max(1,Math.hypot(vx,vy));
      const edge=t=>dot(cuff,vy*t*scale,-vx*t*scale);
      part(edge(-1),edge(1),2,2,trouser);
      box(ctx,cuff,palette.t,-2,-1,4,2);
      box(ctx,cuff,palette.w,-2,-1,2,1);
      part(hand,hand,r-2,r-2,skin);
      box(ctx,hand,skin[4],-3,-2,3,2);
      box(ctx,hand,skin[1],-1,1,1,2);
      box(ctx,hand,skin[1],2,1,1,2);
    };
    c.leg=(ctx,{thigh,knee,foot,roll},p,{part,dot,between})=>{
      const r=Math.round(c.thigh),ankle=dot(foot,0,-4);
      const heel=dot(foot,-p.dx*2,-1-Math.max(0,roll)),toe=dot(foot,p.dx*4,roll-1);
      part(thigh,knee,r,r-1,trouser);
      part(knee,ankle,r-1,4,leather);
      const cuff=between(knee,ankle,.35);
      part(dot(cuff,-3,0),dot(cuff,3,0),3,3,leather);
      box(ctx,cuff,palette.t,-2,-1,4,2);
      part(ankle,heel,4,4,leather);
      part(heel,toe,4,4,leather);
      box(ctx,toe,leather[4],-2,-2,4,1);
      box(ctx,toe,trouser[0],-3,2,7,1);
    };
    if(hybrid)return;
    opt.portrait=(ctx,p)=>{
      const flip=p.dx<0;
      heads[row].forEach((line,y)=>{
        for(let x=0;x<line.length;x++){
          const at=(i,j)=>palette[heads[row][j]?.[i]];
          const color=at(x,y);
          // Arredonda os degraus das diagonais na grade nativa, preservando os olhos.
          if(!color)continue;
          const l=at(x-1,y),r=at(x+1,y),t=at(x,y-1),b=at(x,y+1);
          for(let u=0;u<2;u++)for(let v=0;v<2;v++){
            const a=u?r:l,c=v?b:t;
            const tone=l!==r&&t!==b&&a&&a===c&&color!==palette.w&&color!==palette.y?a:color;
            box(ctx,p.head,tone,(flip?-1:1)*(2*x+u-16),2*y+v-18);
          }
          
        }
      });
    };
    c.panel=(ctx,p,{part,dot,between})=>{
      const side=row===2,back=row>=3;
      const r=side?11:15,w=side?9:11,center=Math.round(p.dx*8);
      const top=dot(p.chest,0,-1),waist=dot(p.hip,0,-4);
      part(top,p.hip,r,w,skin); if(!side&&!back)for(const sign of [-1,1])part(dot(top,sign*5,2),dot(top,sign*7,2),6,5,skin);
      if(!back&&!side){
        const middle=dot(p.chest,center,2);
        box(ctx,middle,skin[1],0,-1,1,6);
        box(ctx,middle,skin[1],-6,4,6,1);
        box(ctx,middle,skin[1],1,4,5,1);
        box(ctx,middle,skin[3],-6,2,5,2);
      }
      for(const sign of [-1,1]){
        const x=center+sign*10;
        if(Math.abs(x)>r+1)continue;
        const from=dot(top,x,-6);
        const to=dot(waist,back?center+sign*2:Math.round(x*.77),1);
        part(from,to,3,3,leather);
        const buckle=between(from,to,.6);
        box(ctx,buckle,ink,-3,-2,6,5);
        box(ctx,buckle,palette.t,-2,-1,4,3);
        box(ctx,buckle,leather[0],-1,0,2,1);
      }
      const belt=(y,r,col)=>part(dot(p.hip,-w+1,y),dot(p.hip,w-1,y),r,r,col);
      belt(3,4,red);
      belt(-1,3,leather);
      if(!back){
        box(ctx,p.hip,ink,center-4,-5,8,8);
        box(ctx,p.hip,palette.y,center-3,-4,6,6);
        box(ctx,p.hip,leather[0],center-2,-3,4,4);
        box(ctx,p.hip,palette.w,center-3,-4,3,1);
      }
    };
  };
})();

