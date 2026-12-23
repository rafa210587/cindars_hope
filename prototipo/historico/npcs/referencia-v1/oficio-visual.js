/* Gestos de ofício. Tempos em milissegundos, posições relativas ao pé do personagem. */
(() => {
  'use strict';
  const actions={
    skill_crafting_bomba_improvisada:{kind:'bomb',clip:'swing',release:225,contact:530,end:900},
    skill_crafting_field_patch:{kind:'patch',clip:'kneel',release:265,contact:470,end:930},
    skill_crafting_quick_repair:{kind:'hammer',clip:'swing',release:210,contact:335,end:920},
    skill_crafting_irrigador_portatil:{kind:'water',clip:'brace',release:260,contact:475,end:1040},
    skill_crafting_marca_eficiencia:{kind:'stamp',clip:'kneel',release:265,contact:390,end:865}
  };
  const clamp=t=>Math.max(0,Math.min(1,t));
  function pose(id,dir,age){
    const a=actions[id];if(!a||age<0||age>=a.end)return null;
    const face=dir.includes('up')?'up':dir.includes('down')?'down':dir;
    const key='gesture_'+a.clip+'/'+face,clip=globalThis.QuadrosPersonagem[key];
    const side=dir.includes('left')?-1:1,flip=dir==='upleft'||dir==='downleft';
    const hammer=a.kind==='hammer',strikeAge=hammer&&age>=450?age-260:age;
    const frame=strikeAge<a.release?Math.floor(strikeAge/a.release*3):strikeAge<a.contact?3:strikeAge<a.contact+165?4:5;
    const grip=clip.grips[frame];
    return {key,frame,side,dir,flip,hand:[grip[0]*(flip?-1:1),grip[1]],action:'oficio',oficio:id,age,
      t:age/a.end,lean:0,lift:0,turn:0,bend:0};
  }
  function bomb(ctx,x,y,palette){
    ctx.fillStyle='#382f32';ctx.fillRect(x-4,y-3,8,6);ctx.fillRect(x-3,y-4,6,8);
    ctx.fillStyle=palette;ctx.fillRect(x-2,y-3,4,5);ctx.fillStyle='#f3d29b';ctx.fillRect(x-2,y-3,2,2);
    ctx.fillStyle='#bd9e79';ctx.fillRect(x,y-6,2,3);ctx.fillStyle='#f6bd47';ctx.fillRect(x+2,y-7,2,2);
  }
  function tool(ctx,p,height){
    const a=actions[p.oficio],unit=height/globalThis.QuadrosPersonagem[p.key].height;
    const scale=height/42;
    ctx.save();ctx.translate(Math.round(p.hand[0]*unit),Math.round(p.hand[1]*unit));ctx.scale(scale*p.side,scale);
    const block=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h);};
    if(a.kind==='bomb'&&p.age<a.release)bomb(ctx,0,-1,'#ac6753');
    if(a.kind==='water'){
      block(-5,-4,9,8,'#385860');block(-4,-3,6,5,'#77a4a5');block(-7,-5,2,5,'#b0c8ae');
      block(3,-2,5,3,'#5c8e93');block(7,-3,3,2,'#c4d8cb');
    }
    if(a.kind==='patch'){
      block(-3,0,15,3,'#545b57');block(3,-1,8,2,'#c1cfb5');
      for(let i=0;i<3;i++)block(-3+i*3,Math.round(1-i%2),2,4,'#dec9a1');
    }
    if(a.kind==='hammer'){
      const hit=p.age>=450?a.contact+260:a.contact;
      const angle=-1.25*(1-clamp((p.age-hit+130)/130))+.7*clamp((p.age-hit+70)/70);
      ctx.rotate(p.hammerArc?p.hammerArc(angle):angle);
      block(-1,-12,3,14,'#ae7c4c');block(-5,-15,11,5,'#59646d');block(-4,-15,9,2,'#c3d2ce');
    }
    if(a.kind==='stamp'){
      const press=clamp((p.age-a.release)/(a.contact-a.release));
      block(-2,-5+press*3,4,7,'#a67b4e');block(-5,1+press*3,10,3,'#d0a655');
    }
    ctx.restore();
  }
  function draw(ctx,e,age,W,H,brush){
    const a=actions[e.art];if(!a||age<0||age>=a.end)return !!a;
    const x=e.x*W,y=e.y*H,tx=e.tx*W,ty=e.ty*H-15;
    const dir=e.casterDir||globalThis.PersonagemAnimado?.heading(tx-x,e.ty*H-y,'down')||'down';
    const height=e.actorHeight||42,side=dir.includes('left')?-1:1;
    const p=pose(e.art,dir,a.release),s=height/globalThis.QuadrosPersonagem[p.key].height;
    const ox=x+p.hand[0]*s,oy=y+p.hand[1]*s,after=age-a.contact;
    const dot=(u,v,size,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(u),Math.round(v),size,size);};
    ctx.save();
    if(a.kind==='bomb'){
      const c=brush.palette[e.payloadFamily]||brush.palette.earth;
      if(age>=a.release&&after<0){
        const t=(age-a.release)/(a.contact-a.release);
        bomb(ctx,Math.round(ox+(tx-ox)*t),Math.round(oy+(ty-oy)*t-80*t*(1-t)),c[1]);
      }else if(after>=0){
        const t=clamp(after/320);ctx.globalAlpha*=1-t;
        brush.burst(ctx,tx,ty,t,c,31,8);
        for(let i=0;i<7;i++){const angle=i*2.4;dot(tx+Math.cos(angle)*24*t,ty+Math.sin(angle)*15*t-13*t*(1-t),3,c[i%3]);}
      }
    }else if(a.kind==='water'&&age>=a.release){
      (e.waterTargets||[]).forEach((bed,i)=>{
        const endX=bed.x*W,endY=bed.y*H;
        for(let n=0;n<7;n++){
          const t=(age-a.release-i*65-n*42)/215;if(t<0||t>1)continue;
          dot(ox+side*9+(endX-ox-side*9)*t,oy+(endY-oy)*t-36*t*(1-t),2,n%2?'#9fdfec':'#50b4d2');
        }
        const t=clamp((age-a.contact-i*65)/260);if(t>0&&t<1)brush.oval(ctx,endX,endY,2+t*8,1+t*3,'#99d0d5',1);
      });
    }else if(a.kind==='hammer'){
      const t=clamp((after-(after>=260?260:0))/150);
      if(t>0&&t<1)for(let i=0;i<4;i++)dot(ox+side*(4+Math.cos(i*1.7)*9*t),oy+4-(6+i)*Math.sin(t*Math.PI),2,'#f4c880');
    }else if(a.kind==='stamp'&&after>=0){
      ctx.globalAlpha*=1-clamp(after/(a.end-a.contact));
      brush.stroke(ctx,'#ecc477',2,[[ox-4,oy+7],[ox,oy+3],[ox+4,oy+7],[ox,oy+10],[ox-4,oy+7]]);
    }
    ctx.restore();return true;
  }
  const api={actions,pose,tool,draw};globalThis.OficioVisual=api;
  if(typeof module!=='undefined')module.exports=api;
})();
