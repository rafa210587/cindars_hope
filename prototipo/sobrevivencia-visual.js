/* Os acessórios seguem a mão e os objetos colocados permanecem no chão. */
(() => {
  'use strict';
  const moves={
    skill_survival_campo_seguro:{style:'camp',gesture:'kneel',contact:420,end:980},
    skill_survival_instinto_sobrevivencia:{style:'scout',gesture:'brace',contact:260,end:920},
    skill_survival_isca_improvisada:{style:'lure',gesture:'swing',contact:290,end:990},
    skill_survival_kit_emergencia:{style:'dress',gesture:'kneel',contact:360,end:960},
    skill_survival_last_breath:{style:'breath',gesture:'brace',contact:390,end:940},
    skill_survival_sinal_retirada:{style:'signal',gesture:'invoke',contact:300,end:780}
  };
  const clamp=x=>Math.max(0,Math.min(1,x));
  function body(id,dir,age){
    const m=moves[id];if(!m||age<0||age>=m.end)return null;
    const arriving=clamp(age/m.contact),leaving=clamp((age-m.contact)/(m.end-m.contact));
    const pulse=Math.sin(Math.PI*leaving),side=dir.includes('left')?-1:1;
    let facing=dir;
    if(m.style==='scout'&&leaving>.25&&leaving<.72)facing=dir.includes('up')?'right':dir.includes('down')?'left':'up';
    const face=facing.includes('up')?'up':facing.includes('down')?'down':facing;
    const key='gesture_'+m.gesture+'/'+face,clip=globalThis.QuadrosPersonagem[key];
    const phase=age<m.contact?arriving*.52:.52+leaving*.47;
    let frame=Math.min(clip.frames.length-1,Math.floor(phase*clip.frames.length));
    if(m.style==='dress'&&leaving<.67&&age>=m.contact)frame=2+Math.floor(leaving*9)%2;
    const flip=facing==='upleft'||facing==='downleft',g=clip.grips[frame];
    const chest=m.style==='breath',throwing=m.style==='lure';
    return {key,frame,dir:facing,flip,side,t:age/m.end,action:'survive',survival:id,age,
      hand:[g[0]*(flip?-1:1),g[1]],turn:0,bend:chest?.16*(1-leaving)*arriving-.06*pulse:0,
      lift:chest?pulse:0,lean:throwing?side*(4*pulse-2*arriving*(1-leaving)):0};
  }
  const sprites={
    sack:['..22..','..12..','.1221.','133331','133321','.1111.'],
    kit:['.11111.','1222221','1223221','1233321','1223221','.11111.'],
    cloth:['...22','..232','.232.','232..','22...'],
    whistle:['..22.','23331','.1221','..11.'],
    stake:['..2..','..2..','.232.','.222.','..2..'],
    boot:['..22..','.1221.','.1221.','..11..','..11..'],
    leaf:['...32','..332','.233.','121..']
  };
  const colors={sack:['#443025','#a9824a','#dcc888'],kit:['#493b32','#9c6550','#fff1d8'],cloth:['#78695d','#d9c8a8','#fff2dc'],whistle:['#604333','#b4834f','#ffdb86'],stake:['#4c3a32','#a07849','#e2c082'],boot:['#514436','#c1ab7b','#e2c082'],leaf:['#425043','#65956c','#c3d99b']};
  function item(ctx,id,x,y,scale=1){
    const rows=sprites[id];for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
      const v=Number(rows[j][i]);if(v){ctx.fillStyle=colors[id][v-1];ctx.fillRect(Math.round(x+(i-rows[j].length/2)*scale),Math.round(y+(j-rows.length/2)*scale),Math.ceil(scale),Math.ceil(scale));}
    }
  }
  function held(ctx,p,height){
    const m=moves[p.survival],scale=height/globalThis.QuadrosPersonagem[p.key].height;
    const x=p.hand[0]*scale,y=p.hand[1]*scale;
    if(m.style==='lure'&&p.age<m.contact)item(ctx,'sack',x,y);
    if(m.style==='camp'&&p.age<m.contact)item(ctx,'stake',x,y);
    if(m.style==='dress')item(ctx,'cloth',x,y);
    if(m.style==='signal'&&p.age<590)item(ctx,'whistle',x,y);
  }
  function draw(ctx,ev,age,W,H,tools){
    const m=moves[ev.art];if(!m)return false;if(age<0||age>=m.end)return true;
    const x=ev.x*W,y=ev.y*H,side=ev.casterDir?.includes('left')?-1:1;
    const height=ev.casterHeight||42,head=y-height*.72;
    const t=clamp((age-m.contact)/(m.end-m.contact));
    ctx.save();ctx.globalAlpha*=Math.min(1,(m.end-age)/150);
    const line=(color,width,pts)=>tools.stroke(ctx,color,width,pts.map(([u,v])=>[Math.round(u),Math.round(v)]));
    if(m.style==='dress'){
      item(ctx,'kit',x+side*9,y-1,1.55);
    }else if(age>=m.contact)switch(m.style){
      case 'camp':{
        const u=x+side*15,v=y+1,open=clamp(t/.55);
        item(ctx,'stake',u,v-3,1.5);
        const end=u+side*15*open;
        line('#6b6453',2,[[u,v-6],[end,v]]);
        tools.poly(ctx,'#687456',[[u,v-7],[end,v],[u+side*4,v+2]]);
        line('#bdad7e',2,[[u,v-7],[end,v]]);
        break;
      }
      case 'lure':{
        const dir=globalThis.PersonagemAnimado.heading((ev.tx-ev.x)*W,(ev.ty-ev.y)*H,ev.casterDir||'right');
        const release=body(ev.art,dir,m.contact);
        const k=height/globalThis.QuadrosPersonagem[release.key].height;
        const ox=x+release.hand[0]*k+release.lean,oy=y+release.hand[1]*k;
        const tx=ev.tx*W-(ev.tx-ev.x)*W*.12,ty=ev.ty*H-1,fly=clamp(t/.62);
        item(ctx,'sack',ox+(tx-ox)*fly,oy+(ty-oy)*fly-22*4*fly*(1-fly),1.25);
        if(t>.62&&t<.84)for(const s of [-1,1])line('#b89e7a',1,[[tx+3*s,ty],[tx+(4+8*(t-.62))*s,ty-3]]);
        break;
      }
      case 'scout':{
        for(let i=0;i<3;i++)if(t>i*.16)item(ctx,'boot',x+side*(12+i*7),y-3-i*3+(i%2)*3,.85);
        if(t>.43)item(ctx,'leaf',x+side*33,y-12,1.2);
        break;
      }
      case 'breath':{
        for(let i=0;i<3;i++){const f=clamp(t*1.65-i*.22);if(f>0&&f<1)line('#d9e7da',1.5,[[x+side*(4+12*f),head-i*2-3*f],[x+side*(7+12*f),head-i*2-5*f]]);}
        break;
      }
      case 'signal':{
        for(let i=0;i<2;i++){const f=t*1.7-i*.45;if(f<0||f>=1)continue;
          const r=4+f*10;line('#f6d991',2,[[x+side*r,head-5],[x+side*(r+2),head-2],[x+side*(r+2),head+1]]);
        }break;
      }
    }
    ctx.restore();return true;
  }
  const api={moves,body,held,draw};globalThis.SobrevivenciaVisual=api;
  if(typeof module!=='undefined')module.exports=api;
})();
