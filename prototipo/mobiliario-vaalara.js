// Coordenadas de apoio na cidade de 1250 × 833. Vãos interrompem a sequência de ripas.
(() => {
  const fences={
    'solar':[[[674,567],[698,568],[721,567]]],
    'solar-horta':[[[686,668],[704,676],[716,677]],[[746,677],[771,677],[789,672],[805,657],[811,639]]],
    'curral-interna':[[[1013,564],[1055,566]],[[1147,561],[1193,554]]],
    'curral-sul':[[[1011,618],[1035,627],[1108,631],[1158,626],[1197,615]]],
    'curral-norte':[[[1120,474],[1138,484],[1160,484],[1178,484]]],
    'curral-lateral':[[[1117,414],[1097,431],[1099,478]]],
    'oficinas':[[[952,423],[975,435],[994,445]]],
    'curtume':[[[994,445],[1018,446],[1037,437]]],
    'horta-norte':[[[452,607],[477,610]],[[495,613],[535,616]]],
    'horta-oeste':[[[451,669],[502,673],[526,670]]],
    'acesso-sul-oeste':[[[522,762],[545,771],[578,785]]],
    'acesso-sul-leste':[[[691,790],[717,776],[741,763]]]
  };
  function fence({g,shade},paths,key='galinheiro'){
    const aged=key.includes('horta')||key.startsWith('acesso');
    const yard=key.startsWith('curral')||key==='galinheiro';
    const step=key==='solar'?12:aged?24:yard?22:20;
    const edge='#302014',lit=aged?'#977a4c':yard?'#b38848':'#a97d47';
    const wood=aged?'#685236':yard?'#805022':'#6c4224';
    g.save();g.lineCap='round';
    function stroke(c,w,a,b){
      g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();
    }
    function oval(c,x,y,rx,ry){
      g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill();
    }
    for(const path of paths){
      const posts=[];
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,v]=path[i],n=Math.max(1,Math.round(Math.hypot(u-x,v-y)/step));
        for(let j=0;j<n;j++)posts.push([Math.round(x+(u-x)*j/n),Math.round(y+(v-y)*j/n)]);
      }
      posts.push(path.at(-1));
      for(let i=1;i<posts.length;i++){
        const [x,y]=posts[i-1],[u,v]=posts[i];
        for(const h of [4.4,9.1]){
          const start=y-h+.55*Math.sin(x+h),end=v-h+.55*Math.sin(u+h);
          const point=(t,j=0)=>[x+(u-x)*t,start+(end-start)*t+j];
          stroke(edge,3.15,point(0),point(1));
          stroke(wood,2.25,point(0,-.16),point(1,-.16));
          stroke(lit,.65,point(.04,-1),point(.96,-1));
          const knot=.32+.18*Math.sin(x*h);
          stroke('#341d128f',.47,point(knot,.35),point(knot+.32,.12));
          stroke('#e0b56477',.5,point(knot+.13,-.44),point(knot+.38,-.3));
          stroke('#2a170f80',2.1,point(0),point(.14));
        }
      }
      for(const [x,y] of posts){
        const seed=Math.abs(17*x+31*y),top=y-12.6-seed%3;
        const tip=x+Math.sin(seed)*(aged?1.1:.5);
        const r=1.85+(seed%4)*.15;
        shade(x+1,y-1,8,3);
        stroke(edge,2*r+1,[x,y-1],[tip,top]);
        stroke(wood,2*r-.35,[x,y-1.35],[tip,top]);
        stroke('#412315bd',1.2,[x+r-.9,y-1],[tip+r-.9,top]);
        stroke(lit,.75,[x-r+.86,y-3],[tip-r+.86,top]);
        stroke('#392314ad',.46,[x-.35,y-2],[tip+.16,top+2+seed%4]);
        oval(edge,tip,top,r+.46,1.43);
        oval(lit,tip,top-.14,r-.15,1);
        oval('#764a29',tip,top-.16,r*.55,.45);
        oval('#ffdb90',tip-.52,top-.6,.55,.23);
        if(aged||yard){
          for(const k of [0,1])stroke(k?'#805427':'#ce9f54',.71,[tip-r,top+3+k],[tip+r,top+2.35+k]);
        }else{
          oval('#231914',tip,top+3.8,.66,.7);
          oval('#bea983',tip-.2,top+3.5,.3,.24);
        }
        if(aged)stroke('#545023aa',1.8,[x-.5,y-1],[x-.9,y-2-seed%3]);
      }
    }
    g.restore();
  }
  function laundry({wood,box,line,shade,pose},x,y,w,count){
    for(const a of [x,x+w]){shade(a,y,9,3);wood(a-2,y-28,5,29,a);box('#cb9953',a-1,y-28,3,1);}
    const height=i=>y-24+Math.round(4*Math.sin(i*Math.PI/w));
    for(let i=0;i<w;i++)line('#3a2521',x+i,height(i),x+i+1,height(i+1));
    const span=Math.floor(w/(count+1));
    for(let i=0;i<count;i++){
      const u=Math.floor(span*(.55+i)),v=height(u);
      for(let j=0;j<13;j++){
        const dx=Math.round(Math.sin(pose.time*2+i+j*.17)*j*.16);
        box('#45282a',x+u+dx,v+j,span-2,2);
        box(['#b68e86','#b6b1a6','#f6e9cf','#bda9b8'][i],x+u+1+dx,v+j,span-4,1);
        box('#44233035',x+u+Math.floor(span*.45)+dx,v+j,1,1);
        box('#fff4c944',x+u+2+dx,v+j,2,1);box('#32162e44',x+u+span-5+dx,v+j,2,1);
      }
      for(const k of [1,span-5])box('#c78a36',x+u+k,v-2,2,4);
    }
  }
  function well({box,wood,shade,line}){
    const cx=1055,cy=639;
    shade(cx,649,44,9);
    // Três fiadas com juntas alternadas ao longo da borda elíptica.
    for(let i=-18;i<=18;i++){
      const arc=Math.round(6*Math.sqrt(1-(i/18)**2));
      for(let row=0;row<3;row++){
        const u=(i+20+row%2*5)%10,y=cy+arc+row*4;
        box('#30241d',cx+i,y,1,5);
        if(u&&Math.abs(i)<18){
          box(Math.abs(i)>14?'#59483a':u<4?'#9b896a':'#85765e',cx+i,y,1,3);
          box('#cab68d',cx+i,y,1,1);
        }
      }
      box('#312a22',cx+i,cy-arc,1,2*arc+1);
      if(arc>1)box('#ad9970',cx+i,cy-arc+1,1,2*arc-1);
      if(arc>3)box('#163d4a',cx+i,cy-arc+2,1,2*arc-5);
      if(arc>4)box(i%7?'#26647a':'#6eaaae',cx+i,cy,1,1);
    }
    for(const x of [1039,1066]){
      wood(x,622,5,21);box('#e3b667',x+1,622,3,1);
    }
    wood(1037,624,36,5);
    for(let i=0;i<7;i++)box(i%2?'#966832':'#dfbd75',1051+i,624,1,5);
    line('#bc9153',1054,629,1054,641);
    line('#402614',1073,626,1075,631,2);wood(1073,631,5,3);
  }
  function bench({line,shade,box},p){
    const north=p.id.includes('norte'),west=p.id.includes('oeste');
    const x=p.x+3,y=p.y+p.h-3,dy=(west!==north?1:-1)*(north?12:5);
    const span=p.w-7,a=y-Math.max(0,dy),b=a+dy;
    for(const [u,v] of [[x,a],[x+span,b]]){
      shade(u,v-1,8,3);box('#35281e',u-1,v-8,4,9);
      box('#877059',u,v-6,2,6);box('#ba9b6e',u,v-6,1,5);
      const end=u+(north?-2:2);
      line('#38271b',u,v-5,end,v-13,2);
      line('#b48b57',u,v-5,end,v-13);
    }
    for(const z of [5,8,13]){
      const back=z===13,offset=back?(north?-2:2):0;
      const rail=(c,k,w)=>line(c,x-1+offset,a-z+k,x+span+offset,b-z+k,w);
      rail('#30241b',0,4);rail('#825635',0,3);
      rail(back?'#cca16a':'#b99465',0,2);rail('#ecd09b',0,1);
      for(const [u,v] of [[x,a],[x+span,b]])box('#422a19',u+offset,v-z+1,1,1);
    }
  }
  function cart({g,shade},disabled){
    // Duas direções de fuga no chão, eixo comum às rodas.
    function stroke(c,w,...points){
      g.beginPath();for(const p of points)g.lineTo(...p);
      g.lineWidth=w;g.strokeStyle=c;g.stroke();
    }
    function beam(a,b,tone='#975828'){
      stroke('#261911',3.4,a,b);stroke(tone,2.2,a,b);
      stroke('#d49a50',.56,[a[0],a[1]-.8],[b[0],b[1]-.8]);
    }
    function wheel(x,y){
      g.save();g.translate(x,y);g.scale(.74,1);
      for(let i=0;i<5;i++){
        const u=Math.cos(i*Math.PI/5)*7,v=Math.sin(i*Math.PI/5)*7;
        stroke('#382315',1.6,[-u,-v],[u,v]);stroke('#ad773d',.75,[-u,-v],[u,v]);
      }
      for(const [radius,c,w] of [[7.6,'#201914',3.6],[7.3,'#936236',2],[8.1,'#948573',.64],[2,'#271713',2],[1.5,'#b98c56',1.5]]){
        g.beginPath();g.arc(0,0,radius,0,Math.PI*2);g.strokeStyle=c;g.lineWidth=w;g.stroke();
      }
      g.restore();
    }
    const wheels=!disabled.has('Carroça · rodas'),body=!disabled.has('Carroça · caixa');
    if(body||wheels)shade(965,409,38,9);
    if(wheels)wheel(956,404);
    if(body){
      for(const [x,y] of [[946,404],[959,411]])beam([x-7,y+10],[x+13,y-4],'#623516');
      for(let i=0;i<6;i++)beam([947+i*2.8,401+i*1.3],[968+i*2.8,389+i*1.3],'#603717');
      for(let i=0;i<3;i++){
        beam([947,400-i*3],[968,388-i*3]);
        beam([968,388-i*3],[983,395-i*3],'#70411b');
      }
    }
    if(!disabled.has('Carroça · lenha')){
      for(const [x,y] of [[951,397],[955,399],[959,401],[953,394],[957,396]]){
        beam([x,y],[x+19,y-11],'#663a19');
        g.fillStyle='#dea35a';g.beginPath();g.arc(x,y,1.35,0,Math.PI*2);g.fill();
        g.fillStyle='#774820';g.fillRect(x-.5,y-.5,1,1);
      }
    }
    if(body){
      for(let i=0;i<3;i++){
        beam([947,401-i*3],[962,408-i*3],'#76401d');
        beam([962,408-i*3],[983,396-i*3]);
      }
      for(const [x,y] of [[947,401],[962,408],[983,396]])beam([x,y+1],[x,y-8],'#583319');
    }
    if(wheels)wheel(972,410);
  }
  function street(){
    const out=[];
    const add=(name,ids,draw,animated=false)=>out.push({name,ids,draw,animated});
    for(const [key,paths] of Object.entries(fences))out.push({
      name:'Cerca · '+key.replaceAll('-',' '),ids:['cerca-'+key],density:3,
      // A ponta da cerca sobe até o canteiro, além da área do antigo sprite.
      padding:key==='solar-horta'?20:10,draw:b=>fence(b,paths,key)
    });
    add('Varal do solar',['varal-do-solar'],b=>laundry(b,781,586,50,3),true);
    add('Varal da viela',CidadeComponentes.catalogo.filter(p=>p.id.startsWith('varal-viela-')).map(p=>p.id),b=>laundry(b,792,620,34,2),true);
    add('Poço',['poco-do-curral'],well);
    out.push({ids:['carroca-da-forja'],parts:['Carroça · caixa','Carroça · rodas','Carroça · lenha'],density:3,draw:cart});
    for(const p of CidadeComponentes.catalogo){
      if(p.tipo==='banca')out.push(...BancasVaalara.build(p));
      if(p.tipo==='poste')add(p.id.replace('poste-','Lampião · '),[p.id],null);
      if(p.tipo==='banco')add('Banco · '+p.id.slice(9,-6),[p.id],b=>bench(b,p));
    }
    return out;
  }
  globalThis.MobiliarioVaalara={street,fence};
})();
