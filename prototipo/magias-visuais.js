/* Poses de conjuração, ponto de soltura na mão e contatos das magias. */
(() => {
  'use strict';
  const spells={
    spell_counterspell:['counter','brace',75,75,490],spell_mirror_image:['mirror','invoke',300,300,970],
    spell_haste:['haste','kneel',200,200,730],spell_drain_life:['drain','invoke',165,400,920],
    anya_echo:['echo','invoke',280,280,960],arcane_projectile:['missile','invoke',170,350,690],
    senya_rupture:['rupture','kneel',250,410,900],spell_arcane_barrier:['barrier','brace',190,190,800],
    spell_fireball:['fireball','invoke',220,440,800],spell_flame_cone:['cone','invoke',185,345,730],
    spell_heal:['heal','invoke',245,245,880],spell_ice_nova:['nova','kneel',235,395,890],
    spell_ice_spike:['spike','invoke',185,370,720],spell_minor_heal:['mend','brace',145,145,620],
    skill_magic_chama_breve:['flare','invoke',110,225,510],skill_magic_elemental_ward:['ward','brace',180,180,830],
    skill_magic_fire_spark:['spark','invoke',125,280,530],skill_magic_ice_bind:['bind','kneel',185,355,830],
    skill_magic_lightning_chain:['chain','invoke',185,215,740],skill_magic_rajada_gelida:['volley','invoke',160,340,770],
    skill_magic_slowing_sigils:['sigils','kneel',210,210,900],skill_magic_toxic_cloud:['cloud','invoke',220,390,950]
  };
  const sat=n=>Math.max(0,Math.min(1,n)),tau=Math.PI*2;
  function body(id,dir,age){
    const data=spells[id];if(!data||age<0||age>=data[4])return null;
    const [,gesture,release,,duration]=data,side=dir.includes('left')?-1:1;
    const face=dir.includes('up')?'up':dir.includes('down')?'down':dir;
    const key='gesture_'+gesture+'/'+face,clip=globalThis.QuadrosPersonagem?.[key];
    if(!clip)return null;
    const prep=sat(age/release),recovery=sat((age-release)/(duration-release));
    const frame=age<release?Math.min(2,Math.floor(prep*3)):recovery<.20?3:recovery<.54?4:5;
    const flip=dir==='upleft'||dir==='downleft',grip=clip.grips[frame];
    const reach=gesture==='invoke'?Math.sin(recovery*Math.PI)*1.8:0;
    const pose={key,frame,dir,flip,side,action:'arcana',t:age/duration,turn:0,lift:0,bend:0,
      lean:Math.round(side*(reach-(age<release?Math.sin(prep*Math.PI):0))),hand:[grip[0]*(flip?-1:1),grip[1]]};
    return globalThis.PersonagemAnimado?.spellPosture?.(pose,gesture,prep,recovery)||pose;
  }
  const sprites={
    bud:['..1..','.121.','12321','12221','.121.','..1..'],
    bloom:['...121...','..12321..','121232121','123333321','.2333332.','123333321','121232121','..12321..','...121...'],
    aegis:['.....3.....','...33233...','.332222233.','32221112223','32111311123','32113331123','32111311123','32111311123','.321111123.','.322111223.','..3221223..','...32223...','....323....','.....3.....'],
    jewel:['....1....','...121...','..12321..','.1233221.','123332221','.1232221.','..12221..','...121...','....1....'],
    flame:['....1....','..1.11...','..1121.1.','.1122211.','.1223221.','112333221','122333221','.1223221.','..11111..'],
    shard:['......3','.....23','....232','...232.','..232..','.122...','11.....'],
    leaf:['....2','..232','.232.','121..','1....'],
    mote:['..2..','.232.','22322','.232.','..2..'],
    smoke:['...111..','..12221.','.1222221','12233221','12222211','.111111.']
  };
  function glyph(ctx,key,x,y,size,c,flip=false){
    const rows=sprites[key],w=rows[0].length,left=Math.round(x-w*size/2),top=Math.round(y-rows.length*size/2);
    rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.'){
      ctx.fillStyle=c[Number(row[i])-1];ctx.fillRect(left+(flip?w-1-i:i)*size,top+j*size,size,size);
    }});
  }
  function healing(ctx,ev,x,y,height,c,prep,fade,charged){
    const lush=ev.rank>=2,shield=ev.evolution==='shield',regen=ev.evolution==='regen';
    const gold=['#a96332','#ffc75a','#fffbd2'];
    const top=y-height*.55-prep*height*.53-fade*12;
    // O broto sobe durante o preparo e abre no instante em que a vida volta.
    for(const side of [-1,1]){
      for(let i=0;i<(lush?4:2);i++){
        const q=sat(prep*1.4-i*.15);
        if(!q)continue;
        const reach=9+Math.sin(q*Math.PI)*11+fade*7;
        glyph(ctx,'leaf',x+side*reach,y-(height-i*7)*q-15*fade,1,c,side<0);
      }
      if(lush)glyph(ctx,'leaf',x+side*8,top+6,2,c,side<0);
      if(charged&&lush){
        const shape=ev.rank===2?'leaf':shield?'plate':'lotus';
        globalThis.Assinaturas?.stamp(ctx,shape,shield?'brass':'mint',x+side*(12+8*fade),top+10+6*fade,ev.rank===3?1.25:1,side<0);
      }
      if(regen){
        const t=charged?fade:prep*.45;
        glyph(ctx,charged?'bloom':'bud',x+side*19,y-height*(.38+t*.56),1,gold);
      }
    }
    if(shield&&charged)glyph(ctx,'aegis',x,top,2,['#254c65','#61dbc4','#fff2a4']);
    else glyph(ctx,charged?'bloom':'bud',x,top,lush?2:1,lush?gold:c);
    if(charged)for(let i=0;i<(regen?12:6);i++){
      const a=i*2.4,r=(10+i%3*6)*Math.sin(fade*Math.PI);
      glyph(ctx,regen?'leaf':'mote',x+Math.cos(a)*r,y-5-height*fade+Math.sin(a)*r*.5,1,i%2?gold:c,i%2);
    }
  }
  function arcane(ctx,ev,age,W,H,c,ox,oy,release,impact){
    const triple=ev.evolution==='triple',pierce=ev.evolution==='pierce';
    const hits=ev.contacts?.length?ev.contacts:[{x:ev.tx,y:ev.ty}];
    const ice=['#315899','#68ddff','#f0ffff'];
    let sx=ox,sy=oy;
    for(let i=0;i<(triple?3:pierce?hits.length:1);i++){
      const hit=hits[i]||hits[0],ex=hit.x*W,ey=hit.y*H-18;
      const arrival=impact+(pierce?90*i:0),start=pierce&&i?arrival-90:release;
      if(age<start)break;
      const dx=ex-sx,dy=ey-sy,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
      const color=triple&&i!==0?ice:c;
      if(age<arrival){
        const t=(age-start)/(arrival-start);
        const bend=triple?[0,-22,22][i]:0;
        for(let j=pierce?9:ev.rank>=2?5:3;j>=0;j--){
          const k=t-j*3/len;
          if(k<0&&(!pierce||!i))continue;
          const lateral=bend*Math.sin(Math.PI*Math.max(0,k));
          const u=sx+dx*k-uy*lateral,v=sy+dy*k+ux*lateral;
          if(pierce){
            const half=[0,1,2,3,4,5,3,2,1,0][j];
            for(let h=-half;h<=half;h++){
              ctx.fillStyle=h===0?ice[2]:Math.abs(h)===half?c[0]:h<0?ice[1]:c[1];
              ctx.fillRect(Math.round(u-uy*h*1.5),Math.round(v+ux*h*1.5),3,3);
            }
          }else if(!j){
            glyph(ctx,'jewel',u,v,ev.rank>=2&&(!triple||!i)?2:1,color);
          }else if(triple){
            const drift=Math.sin(j*2.3+i)*2;
            glyph(ctx,'mote',u-uy*drift,v+ux*drift,1,j%2?color:c);
          }else for(const side of [-1,1]){
            const offset=side*j*(ev.rank>=2?1.6:.8);
            glyph(ctx,'mote',u-uy*offset,v+ux*offset,1,ev.rank>=2&&side>0?ice:color);
          }
        }
      }else if(age<arrival+310){
        const q=(age-arrival)/310;
        if(ev.rank>=2&&i===0){
          const shape=ev.rank===2?'shard':pierce?'comet':'star';
          for(const side of [-1,1])globalThis.Assinaturas?.stamp(ctx,shape,pierce?'frost':'arcane',
            ex-side*uy*(6+14*q),ey+side*ux*(6+14*q),1.4-q,side<0);
        }
        if(q<.32)glyph(ctx,'jewel',ex,ey,2,ice);
        for(let j=0;j<(triple?4:8);j++){
          const a=j*2.4+i*2,r=(14+j%3*6)*Math.sqrt(q);
          glyph(ctx,'shard',ex+Math.cos(a)*r,ey+Math.sin(a)*r*.7+12*q*q,1,j%2?ice:c,Math.cos(a)<0);
        }
      }
      if(pierce){sx=ex;sy=ey;}
    }
  }
  function draw(ctx,ev,age,W,H,c,brush){
    const data=spells[ev.art];
    if(!data)return false;
    let [motion,,release,impact,end]=data;
    if(motion==='mend'&&ev.rank){
      release=impact=ev.delaySeconds*1000||(ev.rank>=2?900:1200);
      end=impact+475;
    }
    if(ev.evolution==='pierce')end+=90*Math.max(0,(ev.contacts?.length||1)-1);
    if(age<0||age>=end)return true;
    const x=ev.x*W,y=ev.y*H,tx=ev.tx*W,ty=ev.ty*H-18;
    const heading=globalThis.PersonagemAnimado?.heading;
    const dir=ev.casterDir||heading?.(tx-x,ev.ty*H-y,'down')||'right';
    const height=ev.casterHeight||42;
    function hand(t){
      const joint=globalThis.GestosEquipados?.origin(ev.art,dir,t);
      if(joint)return [x+joint[0]*height/66,y+joint[1]*height/66];
      const pose=body(ev.art,dir,t);
      const scale=height/(globalThis.QuadrosPersonagem?.[pose?.key]?.height||67);
      return pose?[x+pose.hand[0]*scale+pose.lean,y+pose.hand[1]*scale]:[x,y-height*.5];
    }
    const book=globalThis.Grimorio,skill=book?.actions[book.aliases[ev.art]];
    if(skill?.k===2&&globalThis.GrimorioEfeitos?.campaignMagic&&age>=release){
      const seconds=age<impact?.52*(age-impact)/(impact-release):(age-impact)/(end-impact)*1.14;
      GrimorioEfeitos.campaignMagic(ctx,skill,ev,seconds,W,H,hand(release));
      return true;
    }
    const prep=sat(age/release),flight=sat((age-release)/Math.max(1,impact-release)),fade=sat((age-impact)/(end-impact));
    const [ox,oy]=hand(release),a=Math.atan2(ty-oy,tx-ox),nx=Math.cos(a),ny=Math.sin(a);
    const point=(u,v,r,color)=>{ctx.fillStyle=color;ctx.fillRect(Math.round(u-r),Math.round(v-r),2*r,2*r);};
    const line=(pts,color,width=2)=>brush.stroke(ctx,color,width,pts);
    const ring=(cx,cy,rx,ry,color,start=0,span=tau)=>{const pts=[];
      for(let i=0;i<=20;i++){const theta=start+i*span/20;pts.push([Math.round(cx+Math.cos(theta)*rx),Math.round(cy+Math.sin(theta)*ry)]);}line(pts,color);};
    function chips(u,v,t,n,size=1){
      for(let i=0;i<n;i++){
        const angle=i*2.39996,spread=(6+i%4*4)*t;
        point(u+Math.cos(angle)*spread,v+Math.sin(angle)*spread*.6-8*Math.sin(t*Math.PI)+8*t*t,size,c[i%3]);
      }
    }
    ctx.save();if(age>end-130)ctx.globalAlpha*=sat((end-age)/130);
    if(motion==='mend'&&ev.rank){
      healing(ctx,ev,x,y,height,c,prep,fade,age>=impact);
      ctx.restore();return true;
    }
    if(motion==='missile'&&ev.rank&&age>=release){
      arcane(ctx,ev,age,W,H,c,ox,oy,release,impact);
      ctx.restore();return true;
    }
    if(age<release){
      const [u,v]=hand(age),r=12*(1-prep)+2;
      for(let i=0;i<3;i++){const t=i*tau/3+prep*2;point(u+Math.cos(t)*r,v+Math.sin(t)*r*.65,1,c[1]);}
      if(motion==='missile'&&ev.rank>=2){
        glyph(ctx,'jewel',u,v,1,c);
        if(ev.evolution==='triple')for(const side of [-1,1])glyph(ctx,'jewel',u+side*r,v-8,1,c);
        if(ev.evolution==='pierce')glyph(ctx,'shard',u+nx*7,v+ny*7,2,c,nx*ny>0);
      }else if(prep>.26)glyph(ctx,'mote',u,v,1,c);
      ctx.restore();return true;
    }
    function missile(endX,endY,t,shape,index=0){
      const dx=endX-ox,dy=endY-oy,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len;
      const u=ox+dx*t,v=oy+dy*t;
      if(shape==='spike'||shape==='volley'){
        const l=shape==='spike'?15:10;
        brush.poly(ctx,c[0],[[u+ux*l,v+uy*l],[u-uy*4,v+ux*4],[u-ux*l,v-uy*l],[u+uy*4,v-ux*4]]);
        line([[u-ux*l,v-uy*l],[u+ux*l,v+uy*l]],c[2],2);
      }else{
        const large=shape==='fireball',tail=Math.min(len*t,large?24:14);
        for(let i=3;i>=1;i--){const off=tail*i/3,wobble=Math.sin(t*13+i+index)*i;
          point(u-ux*off-uy*wobble,v-uy*off+ux*wobble,large?4-i:1,c[i===1?1:0]);}
        glyph(ctx,large?'flame':shape==='cloud'?'smoke':'mote',u,v,large?2:1,c);
      }
    }
    function crack(u,v,theta,r,t,color){
      const pts=[[u,v]];
      for(let i=1;i<=5;i++){const ahead=i/5*r*t,w=Math.sin(i*2.7+theta)*r*.058*t;
        pts.push([u+Math.cos(theta)*ahead-Math.sin(theta)*w,v+Math.sin(theta)*ahead*.68+Math.cos(theta)*w]);}
      line(pts,color,2);return pts[pts.length-1];
    }
    if(motion==='drain'){
      if(age<impact)missile(tx,ty,flight,'missile');
      else if(ev.contacts?.length){
        for(let i=0;i<5;i++){
          const t=sat(fade*1.5-i*.12);
          glyph(ctx,'mote',tx+(ox-tx)*t,ty+(oy-ty)*t-Math.sin(t*Math.PI)*(6+i*3),1,c);
        }
      }
    }else if(motion==='counter'){
      for(let i=0;i<4;i++)ring(x,y-height*.48,18+fade*10,21+fade*9,c[2],i*tau/4+fade*2,1.18);
      chips(x,y-height*.48,fade,8);
    }else if(motion==='mirror'){
      for(const side of [-1,1]){
        const u=x+side*(8+18*Math.sin(fade*Math.PI));
        ring(u,y-height*.72,5,6,c[2]);
        ring(u,y-height*.32,9,height*.26,c[1]);
        chips(u,y-height*.5,fade,4);
      }
    }else if(motion==='haste'){
      for(let i=0;i<3;i++)ring(x,y-height*((fade+i/3)%1),13,5,c[i],fade*6+i,4.8);
    }else if(['missile','fireball','spark','spike','bind','volley','cloud'].includes(motion)){
      const count=motion==='volley'?3:1;
      for(let i=0;i<count;i++){
        const offset=i===1?-10:i===2?10:0,contact=ev.contacts?.[i];
        const ex=contact?contact.x*W:tx-ny*offset,ey=contact?contact.y*H-18:ty+nx*offset;
        const t=(age-release-i*36)/(impact-release);
        if(t>=0&&t<1)missile(ex,ey,t,motion,i);
        if(t<1)continue;
        const after=sat((age-impact-i*36)/(end-impact));
        if(ev.blastPx&&contact){
          const reach=ev.blastPx*W/(1536*PisoCaverna.escala),wave=1-(1-after)**3;
          ctx.save();ctx.globalAlpha*=1-after*after;
          for(let k=0;k<12;k++){
            const theta=k*tau/12,r=reach*(.66+.09*(k%4))*wave;
            const px=ex+r*Math.cos(theta),py=ey+18+r*Math.sin(theta)-12*Math.sin(after*Math.PI);
            if(motion==='spike')line([[px,py],[px-8*Math.cos(theta),py-8*Math.sin(theta)]],c[2],2);
            else glyph(ctx,'flame',px,py,after<.5?2:1,c,k%2);
          }
          ctx.restore();
        }
        if(motion==='bind'){
          for(const side of [-1,1]){const hi=22*Math.min(1,after*4),bx=ex+side*7,by=ey+16;
            brush.poly(ctx,c[0],[[bx-5,by],[bx+5,by],[bx+side*10,by-hi],[bx+side*3,by-hi*.7]]);
            line([[bx,by-1],[bx+side*9,by-hi]],c[2]);}
        }else if(motion==='cloud'){
          for(let k=0;k<7;k++){const angle=k*2.4,rad=6+18*after;
            ctx.globalAlpha=.78*(1-after*.8);glyph(ctx,'smoke',ex+Math.cos(angle)*rad,ey+8-Math.sin(after*Math.PI)*8+Math.sin(angle)*rad*.38,k%3?2:3,c,k%2);}
        }else{
          if(motion==='fireball'&&globalThis.GrimorioEfeitos){
            GrimorioEfeitos.ignition(ctx,ex,ey,after*.65,36);
            continue;
          }
          if(motion==='fireball'&&after<.72)for(let k=0;k<4;k++){
            glyph(ctx,'flame',ex+(k-1.5)*(3+9*after),ey-7*Math.sin(after*Math.PI)-k%2*4,after<.4?2:1,c,k%2);}
          chips(ex,ey,after,motion==='fireball'?12:6);
        }
      }
    }else if(motion==='chain'){
      let u=ox,v=oy;const contacts=ev.contacts?.length?ev.contacts:[{x:ev.tx,y:ev.ty}];
      contacts.forEach((hit,i)=>{const ex=hit.x*W,ey=hit.y*H-18,t=age-release-75*i;
        if(globalThis.GrimorioEfeitos)GrimorioEfeitos.discharge(ctx,u,v,ex,ey,t,i,true);
        else if(t>=0&&t<185){const dx=ex-u,dy=ey-v,len=Math.hypot(dx,dy)||1,pts=[[u,v]];
          for(let k=1;k<=8;k++){const step=k/8,w=k===8?0:Math.sin(k*7.44+Math.floor(t/45)*2)*7;
            pts.push([u+step*dx-dy/len*w,v+step*dy+dx/len*w]);}
          line(pts,c[0],4);line(pts,c[2],1.5);chips(ex,ey,sat(t/180),4);}
        u=ex;v=ey;});
    }else if(motion==='cone'||motion==='flare'){
      const extent=ev.reachPx||Math.hypot(tx-ox,ty-oy),r=Math.max(28,extent),short=motion==='flare';
      const t=sat((age-release)/(end-release)),head=Math.min(1,(age-release)/(impact-release));
      for(let k=0;k<(short?3:5);k++)for(let j=0;j<5;j++){
        const advance=head-j*.11;
        if(advance<=0||advance<t*.85)continue;
        const theta=a+(k-(short?1:2))*.115+Math.sin(j*3+k+age*.02)*.021;
        glyph(ctx,'flame',ox+Math.cos(theta)*r*advance,oy+Math.sin(theta)*r*advance-2*j,short||j===4?1:2,c,(j+k)%2);
      }
    }else if(motion==='nova'||motion==='rupture'){
      const radius=ev.radiusPx||55,t=sat((age-release)/(impact-release)),grow=1-(1-t)**2;
      for(let i=0;i<12;i++){
        const theta=i*tau/12,r=radius*(.88+.12*Math.cos(i*7)),[u,v]=crack(x,y-2,theta,r,grow,c[0]);
        if(motion==='nova'){
          if(grow>.15){
            if(globalThis.GrimorioEfeitos)GrimorioEfeitos.crystal(ctx,u,v,(14+9*(i%3))*grow*(1-fade*fade),Math.cos(theta)*12);
            else glyph(ctx,'shard',u,v-5,1+(i%3===0?1:0),c,Math.cos(theta)<0);
            if(t===1&&fade<.55)chips(u,v-6,fade*1.7,3);}
        }else{
          crack(x,y-2,theta,r,grow*.95,c[1]);
          if(grow>.4)glyph(ctx,'flame',u,v-4-Math.sin(fade*Math.PI)*4,i%3===0?2:1,c,i%2);
        }
      }
    }else if(motion==='barrier'||motion==='ward'){
      const q=sat((age-release)/135),r=6+15*q;
      if(motion==='barrier'){
        for(let i=0;i<3;i++){const angle=-Math.PI+i*1.05;
          ring(x,y-19,r,r*1.12,c[i===1?2:1],angle,Math.PI*.92*q);}
      }else for(let i=0;i<3;i++){const angle=i*tau/3+fade*1.6;
        const u=x+r*Math.cos(angle),v=y-18+r*.56*Math.sin(angle);
        glyph(ctx,'shard',u,v,2,c,i%2);point(u-2,v-3,1,c[2]);}
    }else if(motion==='sigils'){
      const r=10+16*sat((age-release)/190);
      for(let k=0;k<5;k++){const theta=k*tau/5,u=x+r*Math.cos(theta),v=y-2+r*.48*Math.sin(theta);
        line([[u-3,v],[u,v-5],[u+3,v],[u,v+3],[u-3,v]],c[k%2+1]);}
    }else{
      const q=sat((age-release)/(end-release)),large=motion!=='mend',count=motion==='echo'?8:large?6:3;
      const r=large?17:9;
      for(let k=0;k<count;k++){const angle=k*tau/count+q*2.8,rad=r*(1-q*.62);
        const u=x+Math.cos(angle)*rad,v=y-4-q*(large?38:26)+Math.sin(angle)*rad*.45;
        glyph(ctx,motion==='echo'?'mote':'leaf',u,v,motion==='echo'&&k%3===0?2:1,c,Math.cos(angle)<0);}
    }
    ctx.restore();return true;
  }
  const magicIDs=['','fire_spark','fire_spark','ice_bind','elemental_ward','chama_breve','elemental_ward','fire_spark','rajada_gelida','fire_spark','lightning_chain','toxic_cloud','toxic_cloud','slowing_sigils','ice_bind','elemental_ward','chama_breve','elemental_ward','lightning_chain','ice_bind','elemental_ward'];
  function bookGesture(n){
    const idx=n>19?({20:18,21:5,22:17,23:6,24:20})[n]:n;
    return 'skill_magic_'+(magicIDs[idx]||'fire_spark');
  }
  const api={spells,draw,body,bookGesture};
  globalThis.MagiasVisuais=api;
  if(typeof module!=='undefined')module.exports=api;
})();
