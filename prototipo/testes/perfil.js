function(tag){
 const canvas=document.createElement('canvas');canvas.width=480*6;canvas.height=500*6;
 const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
 const dirs=tag==='sul'?['downleft','downright']:tag==='perfil'?['right','left']:tag==='norte'?['up','up']:['upleft','upright'];
 const a={right:'weapon_sword_iron',clock:0,durability:{weapon_sword_iron:100}};
 if(tag!=='perfil')GestosEquipados.attack(a);
 dirs.forEach((dir,row)=>{
   const action=tag==='perfil'?'':tag==='pesado'||tag==='norte'&&row?'heavy':'sword';
   for(let j=0;j<36;j++){
     const t=j*.04;
     a.clock=t;
     const input={dir,age:t,time:t,action,recovery:action==='heavy'?1.2:.68,walking:!action&&j>=9,distance:Math.max(0,j-9)*3.5};
     for(const [i,engine] of [HeroiV8,HeroiEquipado].entries()){
       c.save();c.translate(j%6*480+i*240,Math.floor(j/6)*500+250*row);
       c.fillStyle=i?'#223838':'#222c30';c.fillRect(0,0,239,249);
       c.textAlign='center';c.font='bold 17px Georgia';c.fillStyle=i?'#ffd488':'#f0dfc3';
       c.fillText((i?'Agora':'Antes')+' · '+(tag==='norte'?row?'pesado':'leve':dir.includes('left')?'esquerda':'direita'),120,23);
       c.fillStyle='#0004';c.beginPath();c.ellipse(120,218,mode(),9,0,0,Math.PI*2);c.fill();
       function mode(){return action?31:40}
       engine.draw(c,texture,120,218,action?132:165,a,input);
       c.restore();
     }
   }
 });
 return canvas.toDataURL();
}
