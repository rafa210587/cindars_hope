/* Pés, largura da frente, desnível e profundidade medidos no mapa 1250 × 833.
   O eixo local da frente vai do poste próximo ao poste distante. */
(() => {
  const layouts={
    azul:[['Azul',281,392,32,12,16,8,24,'mar']],
    verde:[['Verde',372,405,-29,10,15,9,25,'horta']],
    vermelha:[['Vermelha',254,441,-28,10,18,10,30,'frutas']],
    dupla:[['Dupla rubi',408,444,-14,7,13,10,27,'frutas'],
           ['Dupla azul',362,458,20,10,15,10,27,'paes']]
  };
  const ink='#281a13';
  function build(p){
    return layouts[p.id.slice(6)].map(([label,x,y,width,rise,depth,side,height,kind])=>{
      const parts=['Estrutura','Caixas','Mercadoria','Toldo'].map(n=>label+' · '+n);
      return {ids:[p.id],parts,density:4,animated:true,draw({g,pose},disabled,s){
        const on=i=>!disabled.has(parts[i]);
        g.save();g.translate(x,y);g.scale(Math.sign(width),1);
        const W=Math.abs(width),D=depth,H=height;
        const pt=(u,v,z)=>[W*u-D*v,-rise*u-side*v-z];
        function poly(fill,P,edge=ink,l=.7){
          g.beginPath();for(const [x,y] of P)g.lineTo(x,y);g.closePath();
          g.fillStyle=fill;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=l;g.stroke();}
        }
        function oval(c,x,y,a,b){
          g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();
        }
        function line(c,l,...P){
          g.strokeStyle=c;g.lineWidth=l;g.beginPath();for(const q of P)g.lineTo(...q);g.stroke();
        }
        function fade(x,y,u,v,...colors){
          const f=g.createLinearGradient(x,y,u,v);
          colors.forEach((c,i)=>f.addColorStop(i/(colors.length-1),c));return f;
        }
        function post(u,v){
          const [a,b]=pt(u,v,0);
          line(ink,3.1,[a,b],[a,b-H-3]);
          line(fade(a-1,b,a+1,b,'#ae7334','#603817','#382415'),2.1,[a,b-.6],[a,b-H-3]);
          for(const j of [2,3,H-3,H-4])line('#aa7a40',.55,[a-1.3,b-j],[a+1,b-j-.4]);
        }
        function rail(a,b,z,h,dark){
          const [x,y]=pt(...a,z),[u,v]=pt(...b,z);
          const c=dark?['#684120','#362016']:['#ab662b','#653619'];
          poly(fade(x,y,x+(y-v)*h/(u-x),y+h,...c),[[x,y],[u,v],[u,v+h],[x,y+h]]);
          line(dark?'#916035':'#e0a04e',.55,[x,y+.5],[u,v+.5]);
          for(let j=0;j<6;j++){
            const f=(j*.137+z*.059)% .78,k=h*(.35+.09*j);
            const q=t=>[x+(u-x)*t,y+(v-y)*t+k];
            line('#38180780',.36,q(f),q(f+.13));
          }
        }
        if(on(0)){
          oval('#27190554',(W-D)/2,1-(side+rise)/2,(W+D)*.62,(side+rise)*.65);
          for(const u of [0,1])for(const v of [0,1]){
            oval('#24170699',...pt(u,v,0),3,1.5);if(u||v)post(u,v);
          }
          for(const z of [4,7,10]){
            rail([0,0],[1,0],z,3,false);rail([0,0],[0,1],z,3,true);
          }
          poly('#4b301c',[pt(0,0,10),pt(1,0,10),pt(1,1,10),pt(0,1,10)]);
        }
        const goods={
          mar:['#669399','#c87933','#5c8052','#91a59e'],
          horta:['#73953b','#afae31','#da8120','#5b8136'],
          frutas:['#658c38','#a32d19','#daa130','#799636'],
          paes:['#8eac40','#bb6a20','#e7a332','#789b4d']
        }[kind];
        for(let i=0;i<4;i++){
          const a=i/4,b=a+.25;
          if(on(1)){
            poly('#2d2016',[pt(a,0,11),pt(b,0,11),pt(b,.81,12),pt(a,.81,12)]);
            rail([a,.8],[b,.8],14,2,true);
          }
          if(on(2))for(let j=4;j>=0;j--)for(let n=0;n<2;n++){
            const [u,v]=pt(a+.061+n*.115+.016*Math.sin(j*7+i),.12+j*.14,12.3+.55*Math.sin(j+i+n));
            g.save();g.translate(u,v);g.rotate(-.48+.3*Math.sin(i+j*3+n));
            const long=kind==='mar'||kind==='paes'&&i!==0;
            const r=long?2.7:1.87;
            oval('#29180e',0,.3,r+.33,1.85);
            oval(fade(0,-1.5,0,1.5,'#ffda78',goods[i],'#432315'),0,0,r,1.55);
            oval('#ffefacb0',-.5,-.87,.68,.32);
            if(long)line('#ffecb480',.42,[.5,-1],[.93,.36]);
            else if(j%2)oval('#40631f',.8,-1.67,1,.52);
            g.restore();
          }
          if(on(1)){
            rail([a,0],[a,.82],12.8,2,true);
            rail([a,0],[b,0],12,2.3,false);
          }
        }
        if(on(0))post(0,0);
        // Cestos baixos na frente. A vime e o conteúdo podem ser retirados separadamente.
        for(const u of [.19,.77]){
          const [a,b]=pt(u,-.12,0);
          if(on(1)){
            oval('#27140173',a,b,5.5,1.9);
            for(let k=0;k<5;k++){
              oval('#381f0d',a,b-k-1,3.7+k*.21,1.95);
              oval(fade(a-4,b,a+4,b,'#583512','#bd7932','#754019','#431e0a'),a,b-k-1.4,3.5+k*.21,1.68);
            }
            oval('#d79943',a,b-6,4.5,2);
            oval('#361f0c',a,b-6,3.8,1.55);
          }
          if(on(2))for(let j=-2;j<=2;j++){
            const v=b-7+Math.sin(j*4);
            oval(goods[u<.5?1:2],a+j,v,1.43,1.23);
            oval('#ffd166',a+j-.4,v-.6,.55,.36);
          }
        }
        if(on(3)){
          const blue=kind==='mar'||kind==='paes';
          const dye=blue?'#446783':kind==='horta'?'#547630':'#b74925';
          const light=blue?'#87b5cb':kind==='horta'?'#acbd63':'#ee884b';
          const wind=.54*Math.sin(pose.time*2.7+x);
          const cloth=(u,t,hem=0)=>{
            const [a,b]=pt(u,t,H);
            return [a+wind*hem,b-3*t*t+1.5*Math.sin(t*3.14)+hem];
          };
          if(on(0)||on(1)||on(2))poly(fade(0,-13,0,-35,'#21100a00','#281205b0'),
            [pt(0,0,12),pt(1,0,12),pt(1,1,15),pt(0,1,15)],null);
          const count=W>32?9:7;
          for(let i=0;i<count;i++){
            const a=-.075+1.15*i/count,b=a+1.15/count;
            const edge=(u,t)=>cloth(u,t,Math.sin((u-a)/(b-a)*Math.PI)*.68);
            const [X,Y]=cloth(a,0),[U,V]=cloth(a,1);
            const c=i%2?'#f7e4bc':dye,hi=i%2?'#fffada':light;
            const panel=[];
            for(let k=0;k<=8;k++)panel.push(cloth(a,k/8));
            for(let k=4;k>=0;k--)panel.push(edge(a+(b-a)*k/4,1));
            for(let k=8;k>=0;k--)panel.push(cloth(b,k/8));
            for(let k=4;k>=0;k--)panel.push(edge(a+(b-a)*k/4,0));
            poly(fade(X,Y,U,V,c,hi,c,c,hi,c),panel,'#49372560',.45);
            const lip=[];
            for(let k=0;k<=6;k++)lip.push(edge(a+(b-a)*k/6,0));
            for(let k=6;k>=0;k--)lip.push(cloth(a+(b-a)*k/6,0,2.6+1.6*Math.sin(k*Math.PI/6)));
            poly(fade(X,Y,X,Y+4,hi,c,'#493128'),lip,'#37211b90',.48);
            line('#ffefbf73',.49,...lip.slice(0,7));
          }
          line('#362615',1.1,cloth(-.075,1),cloth(1.075,1));
          const district=globalThis.BairrosBrasa;
          if(s&&district?.summer(s)){
            const vine=Array.from({length:13},(_,i)=>cloth(i/12,0,3+3*Math.sin(Math.PI*i/12)));
            line('#394821',1.4,...vine);
            for(const i of [1,3,5,7,9,11]){
              const [a,b]=vine[i];
              oval('#93b638',a-1,b+1,1.7,1);
              if(i%4===1){
                oval('#873a13',a,b,2.4,2.4);oval('#ffce37',a,b-.4,2,2);oval('#743719',a,b-.4,.9,.9);
              }
            }
          }
          if(s&&district?.wet(s)){
            const [a,b]=cloth(.95,0);
            line('#55331b',.8,[a,b+3],[a,b+8]);
            oval('#172f39',a,b+11,3.3,4);
            oval('#218599',a,b+11,2.6,3.4);
            oval('#b5fafa',a-1,b+10,.8,1.4);
            line('#f5bb5b',1.4,[a-1.6,b+7.5],[a+1.6,b+7.5]);
          }
          for(const t of [-.075,1.075])line('#352514',.9,...Array.from({length:9},(_,i)=>cloth(t,i/8)));
        }
        g.restore();
      }};
    });
  }
  globalThis.BancasVaalara={build};
})();
