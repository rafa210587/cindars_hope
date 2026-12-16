/* Tempo em segundos. O mesmo contato governa a pose, o efeito e a reação do alvo. */
(() => {
  'use strict';
  const moves={
    skill_melee_avanco_aco:{style:'thrust',prep:.15,contact:.29,end:.54,travel:true},
    skill_melee_battle_dash:{style:'dash',prep:.10,contact:.24,end:.47,travel:true},
    skill_melee_grito_desafio:{style:'shout',prep:.19,contact:.25,end:.65},
    skill_melee_investida_quebra_guarda:{style:'bash',prep:.24,contact:.40,end:.73,travel:true},
    skill_melee_leap_attack:{style:'leap',prep:.15,contact:.52,end:.82,travel:true},
    skill_melee_offhand_cut:{style:'offhand',prep:.09,contact:.19,end:.39},
    skill_melee_whirl_cut:{style:'spin',prep:.15,contact:.35,end:.65}
  };
  const dirs=['right','downright','down','downleft','left','upleft','up','upright'];
  function clamp(v){return Math.max(0,Math.min(1,v));}
  function smooth(v){v=clamp(v);return v*v*(3-2*v);}
  // Apoio, impulso e contato do pé da frente nos mesmos tempos do corpo.
  const impulso=t=>smooth((t-.08)/.65);
  function sample(id,age){
    const m=moves[id];if(!m||age<0||age>=m.end)return null;
    const prep=smooth(age/m.prep),travel=smooth((age-m.prep)/(m.contact-m.prep));
    const recover=smooth((age-m.contact)/(m.end-m.contact)),load=prep*(1-travel),push=travel*(1-recover);
    return {m,travel,load,push,recover,air:m.style==='leap'?Math.sin(Math.PI*travel):0};
  }
  function pose(input,basePose){
    const {skill,age,dir}=input,k=sample(skill,age);
    if(!k || input.deadTime!=null || input.charge || input.action==='hurt')return null;
    const {m,travel,load,push,recover,air}=k,style=m.style;
    const spin=smooth((age-m.prep)/(m.end-m.prep-.09));
    const facing=style==='spin'?dirs[(dirs.indexOf(dir)+Math.round(spin*8))%8]:dir;
    const side=dir.includes('left')?-1:1,dx= Math.cos(dirs.indexOf(dir)*Math.PI/4);
    let p;
    if(style==='shout'){
      p=basePose({...input,skill:null,dir:facing,action:'guard',age:.22+.74*load+.3*push});
      p.action='challenge';p.bend+=.14*load-.06*push;p.lean+=side*(push*2-load);
    }else{
      const weapon=input.weapon||'unarmed',heavy=style==='bash'||style==='leap';
      const w=globalThis.ArsenalVisual.weapon(weapon);
      const phase=age<m.prep?w.wind*smooth(age/m.prep):age<m.contact?w.wind+(w.contact-w.wind)*travel:w.contact+(1-w.contact)*recover;
      p=basePose({...input,skill:null,dir:facing,weapon,action:heavy?'heavy':'sword',age:phase*w.recover*(heavy?1.70:1)});
      if(p.strike){
        if(style==='thrust'||style==='dash')p.strike.rotation=-.62*load+.05*push-.38*recover;
        if(style==='spin')p.strike.rotation=-.6*load+.15*push;
        if(style==='offhand')p.strike.rotation=.87*load-.52*push;
      }
      const drive=style==='dash'?7:style==='bash'?5:style==='offhand'?3:2;
      p.lean+=dx*(push*drive-load*2);p.bend+=load*(style==='leap'?.20:.09);
      p.lift+=air*25;
      if(style==='leap'&&age>=m.contact)p.bend+=.19*(1-smooth((age-m.contact)/.16));
    }
    p.travel=travel;return p;
  }
  function draw(ctx,ev,age,W,H,{stroke,oval}){
    const id=ev.art,k=sample(id,age/1000);if(!k)return;
    const {m,travel}=k,style=m.style,x=ev.x*W,y=ev.y*H,land=ev.landing||ev;
    const ax=x+((land.x*W)-x)*travel,ay=y+((land.y*H)-y)*travel;
    const dx=(ev.tx-ev.x)*W,dy=(ev.ty-ev.y)*H,angle=Math.atan2(dy,dx);
    const since=age/1000-m.contact;
    ctx.save();
    if(style==='shout'&&since>=0){
      ctx.translate(x,y-28);ctx.rotate(angle);
      for(let i=0;i<2;i++){
        const t=(since-i*.065)/.24;if(t<0||t>=1)continue;
        ctx.globalAlpha=1-t;const r=5+t*26;
        stroke(ctx,'#e3c58f',2,[[r*.74,-r*.48],[r,-r*.14],[r,r*.14],[r*.74,r*.48]]);
      }
    }else if(style==='spin'&&age/1000>=m.prep&&age/1000<m.end-.09){
      const t=smooth((age/1000-m.prep)/(m.end-.09-m.prep)),trail=[];
      for(let i=0;i<8;i++){const a=angle+t*Math.PI*2-(7-i)*.065;trail.push([ax+Math.cos(a)*28,ay-16+Math.sin(a)*19]);}
      stroke(ctx,'#c0cdca',2,trail);
    }else if((style==='dash'||style==='bash')&&travel>0&&travel<1){
      for(let i=1;i<=3;i++)oval(ctx,ax-Math.cos(angle)*(5+i*3),ay-Math.sin(angle)*(5+i*3)+i%2,2,1,'#b79b74');
    }
    if(since>=0&&since<.15&&style!=='shout'){
      const t=since/.15,ground=style==='leap',u=ground?ax:ev.tx*W,v=ground?ay:ev.ty*H-18;
      ctx.globalAlpha=1-t;
      for(let i=0;i<(ground?7:4);i++){
        const a=ground?i*Math.PI*2/7:angle+(i-1.5)*.67,r=5+t*(ground?16:9);
        stroke(ctx,ground?'#c4a780':style==='bash'?'#edc47f':'#e2e6d8',2,
          [[u+Math.cos(a)*r,v+Math.sin(a)*r*(ground?.5:1)],[u+Math.cos(a)*(r+3),v+Math.sin(a)*(r+3)*(ground?.5:1)]]);
      }
    }
    ctx.restore();
  }
  const api={moves,sample,pose,draw,impulso,travel:id=>!!moves[id]?.travel};
  globalThis.CorpoGolpes=api;if(typeof module!=='undefined')module.exports=api;
})();
