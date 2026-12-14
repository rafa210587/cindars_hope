/* Medidas em pixels para o personagem de 42 px. A origem é a mão que segura o arco. */
(() => {
  'use strict';
  const models={
    basic:   {span:35,bend:5,tip:2,limb:'#bf642c',edge:'#ffc781',wrap:'#5a4238',binding:'#f4dfa2'},
    wood:    {span:39,bend:7,tip:1,limb:'#a96937',edge:'#edc88c',wrap:'#245e53',binding:'#9dd5a7'},
    steel:   {span:37,bend:6,tip:3,limb:'#46768c',edge:'#c3e7df',wrap:'#343d52',binding:'#e6ba75'},
    meteoric:{span:41,bend:8,tip:4,limb:'#81699b',edge:'#dfb8e5',wrap:'#483346',binding:'#ffb46d'}
  };
  function stroke(c,color,width,points){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(...points[0]);
    for(let i=1;i<points.length;i++)c.lineTo(...points[i]);
    c.stroke();
  }
  function arrow(c,x,y,dx,dy,length,head){
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    stroke(c,'#433529',2.5,[[0,0],[length-2,0]]);
    stroke(c,'#edcf9d',1,[[2,0],[length,0]]);
    stroke(c,'#faf0d8',1.4,[[0,-2],[3,0],[0,2]]);
    c.fillStyle=head;c.beginPath();c.moveTo(length+2,0);c.lineTo(length-3,-2);c.lineTo(length-2,2);c.closePath();c.fill();
    c.restore();
  }
  function paint(c,model,tension=0,nock=null,attached=false,vibration=0){
    const h=model.span*.5, flex=Math.min(1,Math.max(0,tension)),reach=h*(1-.10*flex);
    const tips=[],limbs=[];
    for(const sign of [-1,1]){
      const points=[[0,sign*2],[-1,sign*h*.34],[-(model.bend*.47+flex*2),sign*h*.65],
        [-(model.bend+flex*3)+vibration*.20,sign*reach*.88],[-(model.bend+flex*3-model.tip)+vibration*.40,sign*reach]];
      limbs.push(points);tips.push(points[4]);
    }
    const string=nock||[(tips[0][0]+tips[1][0])/2+vibration,0];
    c.lineCap='round';c.lineJoin='round';
    stroke(c,'#483e42',2,[tips[0],string,tips[1]]);
    stroke(c,'#efe3c3',1,[tips[0],string,tips[1]]);
    for(const points of limbs){
      stroke(c,'#332935',4,points);
      stroke(c,model.limb,2.7,points);
      stroke(c,model.edge,1,points.map(([x,y])=>[x+1,y]));
      stroke(c,model.binding,2,[points[3],points[4]]);
    }
    stroke(c,model.wrap,4.6,[[0,-3],[0,3]]);
    for(const y of [-2,1])stroke(c,model.binding,1,[[-1.5,y],[1.5,y+1]]);
    if(attached){
      const distance=Math.hypot(...string)||1;
      const dx=-string[0]/distance,dy=-string[1]/distance;
      arrow(c,...string,dx,dy,Math.max(20,distance+4),model.edge);
    }
  }
  const api={models,paint,arrow};globalThis.ArcosVisuais=api;
  if(typeof module!=='undefined')module.exports=api;
})();
