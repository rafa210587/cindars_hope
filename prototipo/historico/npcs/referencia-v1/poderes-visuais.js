/* Linguagem visual dos poderes do catálogo. As coordenadas de lançamento e impacto vêm da ação executada. */
(() => {
  'use strict';
  const magic=globalThis.MagiasVisuais||(typeof require==='function'?require('./magias-visuais.js'):null);
  const survival=globalThis.SobrevivenciaVisual||(typeof require==='function'?require('./sobrevivencia-visual.js'):null);
  const profiles={};
  function register(family,motion,ids){
    for(const id of ids.split(' '))profiles[id]={family,motion};
  }
  register('life','mend','spell_minor_heal spell_heal');
  register('life','echo','anya_echo');
  register('arcane','missile','arcane_projectile');
  register('fire','rupture','senya_rupture');
  register('ward','barrier','spell_arcane_barrier');
  register('fire','fireball','spell_fireball');
  register('fire','cone','spell_flame_cone skill_magic_chama_breve');
  register('ice','nova','spell_ice_nova');
  register('ice','spike','spell_ice_spike');
  register('ward','counter','spell_counterspell');
  register('arcane','mirror','spell_mirror_image');
  register('storm','haste','spell_haste');
  register('blood','drain','spell_drain_life');
  register('earth','bomb','skill_crafting_bomba_improvisada');
  register('steel','patch','skill_crafting_field_patch');
  register('steel','repair','skill_crafting_quick_repair');
  register('ice','water','skill_crafting_irrigador_portatil');
  register('earth','efficiency','skill_crafting_marca_eficiencia');
  register('ward','ward','skill_magic_elemental_ward');
  register('fire','spark','skill_magic_fire_spark');
  register('ice','bind','skill_magic_ice_bind');
  register('storm','chain','skill_magic_lightning_chain');
  register('ice','volley','skill_magic_rajada_gelida');
  register('arcane','sigils','skill_magic_slowing_sigils');
  register('venom','cloud','skill_magic_toxic_cloud');
  register('steel','lunge','skill_melee_avanco_aco');
  register('steel','dash','skill_melee_battle_dash');
  register('earth','challenge','skill_melee_grito_desafio');
  register('earth','break','skill_melee_investida_quebra_guarda');
  register('earth','leap','skill_melee_leap_attack');
  register('steel','offhand','skill_melee_offhand_cut');
  register('steel','whirl','skill_melee_whirl_cut');
  register('blood','barb','skill_ranged_bleeding_arrow');
  register('earth','charged','skill_ranged_charged_shot');
  register('steel','pierce','skill_ranged_line_piercer');
  register('ward','mark','skill_ranged_marked_prey');
  register('earth','fan','skill_ranged_multishot_fan');
  register('life','shelter','skill_survival_campo_seguro');
  register('life','scout','skill_survival_instinto_sobrevivencia');
  register('earth','lure','skill_survival_isca_improvisada');
  register('life','bandage','skill_survival_kit_emergencia');
  register('life','breath','skill_survival_last_breath');
  register('ward','retreat','skill_survival_sinal_retirada');

  function pose(id){
    const d=globalThis.Grimorio?.actions[id];
    if(d){
      if(d.id==='P1')return 'heavy';
      if(d.id==='L1')return 'guard';
      if(d.k===2&&d.i>24)return 'arcana/'+magic.bookGesture(({E1:8,J1:18,J2:6,J3:20,J4:18,N1:10,N2:3,N3:11,N4:20,N5:15,N6:11,N7:18,A1:6,A2:6,A3:6,A4:13,A5:15})[d.id]);
      if(d.k===0)return [10,13,15,16,20].includes(d.i)?'heavy':[3,23,24].includes(d.i)?'guard':'sword';
      if(d.k===1)return 'bow';
      if(d.k===2)return 'arcana/'+magic.bookGesture(d.i);
      if(d.k===3)return 'sobrevivencia/skill_survival_'+({1:'instinto_sobrevivencia',3:'isca_improvisada',6:'sinal_retirada',10:'campo_seguro',18:'last_breath'}[d.i]||'kit_emergencia');
      return 'oficio/skill_crafting_'+({1:'field_patch',3:'bomba_improvisada',5:'irrigador_portatil',15:'marca_eficiencia',20:'bomba_improvisada'}[d.i]||'quick_repair');
    }
    if(survival?.moves[id])return "sobrevivencia/"+id;
    if(globalThis.OficioVisual?.actions[id])return 'oficio/'+id;
    if(magic?.spells[id])return 'arcana/'+id;
    const m=profiles[id]?.motion;
    if(m==='water')return 'water';
    if(m==='lure'||m==='shelter')return 'sow';
    if(m==='mark')return 'bowMark';
    if(m==='charged')return 'bowReleased';
    if(['fan','barb','pierce'].includes(m))return 'bow';
    if(['whirl','lunge','dash','offhand'].includes(m))return 'sword';
    if(m==='break'||m==='leap')return 'heavy';
    if(m==='ward'||m==='barrier')return 'guard';
    return 'cast';
  }
  const TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x));
  // O selo acompanha o preparo real. Abre no instante da soltura e se
  // desfaz no chão sem cobrir a trajetória nem antecipar o impacto.
  function draw(ctx,ev,age,W,H,tools){
    if(survival?.moves[ev.art])return survival.draw(ctx,ev,age,W,H,tools);
    const profile=profiles[ev.art];if(!profile)return false;
    if(globalThis.OficioVisual?.actions[ev.art])return OficioVisual.draw(ctx,ev,age,W,H,tools);
    if(magic?.spells[ev.art]){
      const colors=tools.palette[profile.family];
      return magic.draw(ctx,ev,age,W,H,colors,tools);
    }
    const body=globalThis.CorpoGolpes;
    if(body?.moves[ev.art]){body.draw(ctx,ev,age,W,H,tools);return true;}
    const {family,motion}=profile,{palette,stroke,poly,oval,stamp,bolt,lightning,burst}=tools;
    const c=palette[family],x=ev.x*W,y=ev.y*H-21,tx=ev.tx*W,ty=ev.ty*H-20;
    const dx=tx-x,dy=ty-y,a=Math.atan2(dy,dx),duration=850,p=clamp(age/duration);
    if(age<0||p===1)return true;
    const q=clamp((age-75)/235),pop=clamp((age-310)/410),wave=Math.sin(Math.PI*p);
    ctx.save();ctx.globalAlpha*=Math.min(1,(1-p)*4);
    const line=(arr,col=c[1],width=2)=>stroke(ctx,col,width,arr);
    const dot=(u,v,r,col=c[2])=>{ctx.fillStyle=col;ctx.fillRect(Math.round(u-r),Math.round(v-r),r*2,r*2);};
    const arc=(cx,cy,r,start,end,col,width=2,ratio=1)=>{
      const pts=[];for(let k=0;k<=12;k++){const t=start+(end-start)*k/12;pts.push([cx+r*Math.cos(t),cy+r*ratio*Math.sin(t)]);}
      line(pts,col,width);
    };
    if(['barb','charged','pierce','fan','mark'].includes(motion)){
      const release=motion==='charged'&&ev.fromDraw?0:284,flight=184/(ev.flightSpeed||1);
      if(motion==='mark'){
        const spread=5+16*(1-clamp(age/320)),opacity=clamp(age/120);
        ctx.globalAlpha*=opacity;
        for(const side of [-1,1])line([[tx+side*(spread+4),ty-11],[tx+side*spread,ty-15],[tx+side*(spread+4),ty-19]],c[2],2);
        if(age>340)dot(tx,ty-16,1.5,c[1]);
      }else{
        const count=motion==='fan'?(ev.projectiles||3):1;
        for(let i=0;i<count;i++){
          const contact=ev.contacts?.[i],spread=(i===0?0:Math.ceil(i/2)*(i%2?-1:1))*.18;
          globalThis.ArsenalVisual?.arrowFlight(ctx,ev,age,W,H,release,flight,c,spread,contact,motion);
        }
        if(motion==='pierce'){
          const hits=ev.contacts||[];
          for(let i=1;i<hits.length;i++){
            globalThis.ArsenalVisual?.arrowFlight(ctx,ev,age,W,H,release+flight+(i-1)*80/(ev.flightSpeed||1),80/(ev.flightSpeed||1),c,0,hits[i],motion,hits[i-1]);
          }
        }
        const impact=clamp((age-release-flight)/225);
        if(impact>0&&impact<1){
          if(motion==='barb')for(let i=0;i<3;i++)dot(tx+i*3-3,ty+impact*(7+i*3),1,c[1]);
          if(motion==='charged')burst(ctx,tx,ty,impact,c,12+8*(ev.charge||0),3);
          if(motion==='pierce')line([[tx,ty],[tx+Math.cos(a)*18*impact,ty+Math.sin(a)*18*impact]],c[2],1);
        }
      }
      ctx.restore();return true;
    }
    switch(motion){
    case 'missile':case 'fireball':case 'spark':case 'spike':case 'bind':
    case 'volley':{
      const count=motion==='volley'?Math.max(1,ev.projectiles||3):1;
      for(let i=0;i<count;i++){
        const spread=(i===0?0:Math.ceil(i/2)*(i%2?-1:1))*.18,len=Math.hypot(dx,dy),contact=ev.contacts?.[i];
        const endX=contact?contact.x*W:x+len*Math.cos(a+spread),endY=contact?contact.y*H-20:y+len*Math.sin(a+spread);
        if(q<1){
          if(motion==='fireball'||motion==='missile'){
            const z=1-(1-q)**3,u=x+(endX-x)*z,v=y+(endY-y)*z;
            for(let k=0;k<3;k++){const flight=q*8+k*2.094;
              dot(u+Math.cos(flight)*(motion==='fireball'?7:5),v+Math.sin(flight)*5,2,c[1+k%2]);}
          }
          bolt(ctx,x,y,endX,endY,q,family,c,'bolt');
        }
        if(pop>0&&pop<1){
          if(motion==='bind'){
            for(const side of [-1,1]){
              const u=tx+side*10,base=ty+11,high=17*Math.sin(Math.PI*pop)+5;
              poly(ctx,c[0],[[u-side*5,base+2],[u+side*6,base-1],[u+side*11,base-high-5],[u+side*2,base-high+1]]);
              poly(ctx,c[1],[[u-side*3,base],[u+side*4,base-2],[u+side*10,base-high-3]]);
              line([[u+side*2,base-3],[u+side*8,base-high]],c[2],1.5);
            }
            for(let k=0;k<5;k++)dot(tx+Math.sin(2.4*k)*19,ty-10-pop*10+6*Math.cos(k),1,c[2]);
          }else stamp(ctx,family,endX,endY,motion==='fireball'?42:motion==='spark'?14:22,pop);
        }
      }break;
    }
    case 'chain':if(age<370)lightning(ctx,x,y,tx,ty,clamp(age/370),c);break;
    case 'cone':{
      const len=ev.reachPx||Math.max(34,Math.hypot(dx,dy)),reach=len*Math.sin(Math.PI*clamp(p*1.6));
      for(let i=-2;i<=2;i++){const angle=a+i*.12;
        const u=x+reach*Math.cos(angle),v=y+reach*Math.sin(angle);
        line([[x,y],[u,v]],i%2?c[0]:c[1],5);stamp(ctx,'fire',u,v,13+wave*8,p);}
      break;
    }
    case 'nova':case 'rupture':{
      const radius=(ev.radiusPx||64)*Math.min(1,p*1.65);
      const copies=motion==='challenge'?3:motion==='whirl'?2:9;
      for(let i=0;i<copies;i++){
        const theta=i*TAU/copies+(motion==='whirl'?p*5:0);
        if(motion==='challenge')arc(x,y,10+(i+1)*wave*10,-2.6,-.55,c[i],2);
        else if(motion==='whirl')arc(x,y,radius*.50,theta,theta+2.4,c[1+i%2],4,.62);
        else {const u=x+radius*Math.cos(theta),v=y+radius*Math.sin(theta);
          if(motion==='rupture')line([[x+(u-x)*.45,y+(v-y)*.45],[u-4,v+5],[u+2,v+2],[u,v-6]],c[1],3);
          else poly(ctx,c[i%2+1],[[u-4,v+3],[u+2,v-5-wave*8],[u+4,v+3]]);}
      }break;
    }
    case 'bomb':case 'lure':{
      const endX=motion==='lure'?x+23:tx,endY=motion==='lure'?y+15:ty;
      if(q<1){const u=x+(endX-x)*q,v=y+(endY-y)*q-Math.sin(q*Math.PI)*31;
        oval(ctx,u,v,5,5,c[0]);line([[u+2,v-3],[u+4,v-8]],c[2],2);}
      else if(motion==='bomb')burst(ctx,endX,endY,pop,palette[ev.payloadFamily||'earth']||c,40,3);
      else {poly(ctx,c[1],[[endX-6,endY],[endX,endY-5],[endX+5,endY],[endX,endY+4]]);
        for(let k=0;k<2;k++)arc(endX,endY-8,5+k*4+wave*3,-2.2,-.6,c[2]);}
      break;
    }
    case 'cloud':case 'sigils':case 'shelter':{
      const u=motion==='cloud'?tx:x,v=motion==='cloud'?ty:y;
      for(let i=0;i<6;i++){
        const angle=i*TAU/6,r=10+21*wave,xx=u+Math.cos(angle)*r,yy=v+Math.sin(angle)*r*.5;
        if(motion==='cloud'){ctx.globalAlpha=.42*(1-p);oval(ctx,xx,yy-p*9,10+i%3*2,7,c[1]);}
        else if(motion==='sigils')line([[xx-4,yy+3],[xx,yy-5],[xx+4,yy+3],[xx-4,yy+3]],c[2],2);
        else line([[xx-3,yy+2],[xx,yy-7],[xx+3,yy+2]],c[1],2);
      }break;
    }
    case 'mend':case 'echo':case 'bandage':case 'breath':
      for(let i=0;i<(motion==='echo'?7:4);i++){const theta=i*2.4+p*2;
        const u=x+Math.cos(theta)*12,v=y+8-p*23+Math.sin(theta)*6;
        if(motion==='bandage')line([[u-4,v+2],[u+4,v-2]],'#efe6ce',3);
        else if(motion==='breath')arc(u,v,4+p*4,-2.5,-.4,c[1],2);
        else {line([[u-3,v],[u+3,v]],c[1]);line([[u,v-3],[u,v+3]],c[2]);}}
      break;
    case 'ward':case 'barrier':
      for(let side of [-1,1]){const u=x+side*(10+wave*4);
        line([[x+side*4,y-15],[u,y-10],[u+side*2,y+3],[x+side*4,y+13]],c[1],3);
        if(motion==='ward')dot(u,y-6,2,c[2]);}break;
    case 'repair':case 'patch':case 'efficiency':{
      const u=x+12,v=y+2;
      if(motion==='repair'){line([[u-6,v+8],[u+4,v-4-wave*5]],c[1],3);line([[u,v-10-wave*5],[u+10,v-4-wave*5]],c[2],4);burst(ctx,u,v+5,clamp((p-.4)*2),c,11,5);}
      else if(motion==='patch'){for(let i=-1;i<=1;i++)line([[u-6,v+i*4],[u+6,v+i*4-5]],c[2],2);}
      else {for(let i=0;i<3;i++)line([[u-10+i*5,v+3],[u-5+i*5,v-3],[u+i*5,v+3]],c[2],2);}break;
    }
    case 'water':{
      for(let i=0;i<8;i++){const angle=-2.5+i*.26;
        dot(x+18+Math.cos(angle)*wave*24,y+11+Math.sin(angle)*wave*18+p*p*19,1.5,c[1]);}break;
    }
    case 'mark':case 'scout':{
      const u=motion==='mark'?tx:x,v=motion==='mark'?ty-12:y-13,r=7+4*(1-p);
      for(const side of [-1,1])line([[u+side*(r+4),v-4],[u+side*r,v],[u+side*(r+4),v+4]],c[2],2);
      if(motion==='scout')arc(u,v,5+wave*8,-2.8,-.3,c[1]);break;
    }
    case 'retreat':for(let i=0;i<3;i++)line([[x+6-i*6,y-4-i],[x-i*6-wave*8,y],[x+6-i*6,y+4+i]],c[1+i%2],2);break;
    }
    ctx.restore();return true;
  }
  // O primeiro evento aponta. Somente grimPulse confirma o local da resolução.
  function windMs(d){
    return globalThis.Grimorio.windMs(d);
  }
  function drawTechnique(ctx,ev,age,W,H){
    if(globalThis.EscolasEfeitos?.draw(ctx,ev,age,W,H))return true;
    const book=globalThis.Grimorio,d=book?.actions[ev.art];
    if(!d||ev.kind==='grimPassive'||ev.code&&ev.code!==d.id)return false;
    const launch=ev.kind==='grim',wind=windMs(d);
    if(ev.cancelled||age<0||age>1150)return true;
    const id=d.id,fx=globalThis.GrimorioEfeitos;
    const x=ev.x*W,y=ev.y*H,u=ev.tx*W,v=ev.ty*H;
    const theta=Math.atan2(v-y,u-x),dx=Math.cos(theta),dy=Math.sin(theta);
    const scale=W/(1536*(globalThis.PisoCaverna?.escala||2)),radius=(ev.radius??32)*scale;
    const t=age/wind,tau=2*Math.PI;
    const mark=globalThis.Assinaturas?.motifs[id];
    const stamp=(x,y,size=1,flip=false,key=mark?.[0])=>{
      if(mark)globalThis.Assinaturas.stamp(ctx,key,mark[2],x,y,size,flip);
    };
    const [color,light]=[
      ['#f18456','#fff2c2'],['#6bcacf','#faffda'],['#bc97ff','#fff2ff'],
      ['#69c779','#dcff92'],['#eb923b','#fff2a2']
    ][d.k];
    const dark=['#652e3b','#1c5661','#48286b','#235344','#774131'][d.k];
    const point=(a,b,w,c)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(a-w*.5),Math.round(b-w*.5),w,w);};
    function stroke(pts,w,c){
      ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();
      for(const [a,b] of pts)ctx.lineTo(Math.round(a),Math.round(b));
      ctx.stroke();
    }
    function spark(a,b,r){
      point(a,b,r+1,color);
      stroke([[a-r,b],[a+r,b]],2,light);stroke([[a,b-r],[a,b+r]],2,light);
    }
    // A preparação acaba no contato. Cada pulso controla a própria dissipação.
    if(launch&&d.k===2&&ev.scene==='cave'&&id!=='M21'&&id!=='M24'){
      if(t>=.3&&t<1)fx?.draw(ctx,ev,wind*(t-.3)/.7,W,H);
    }else if(!launch||d.k===2)fx?.draw(ctx,ev,age,W,H);
    if(!launch||t>=1)return true;
    ctx.save();
    if(launch){
      const release=d.k===1?book.bowRelease:.38;
      const lift=22,phase=Math.max(0,(t-release)/(1-release));
      const sx=x+dx*12,sy=y+dy*12-lift;
      if(t<.47){
        const r=14*(1-t/.47);
        for(let j=0;j<4;j++){
          const a=j*tau/4+t*2;
          point(sx+Math.cos(a)*r,sy+Math.sin(a)*r,2+j%2,j%2?color:light);
        }
        if(t>.24){spark(sx,sy,3);stamp(sx,sy,.85,dx<0)}
      }
      if(phase>0&&d.k===0&&[3,8,23,24].includes(d.i)){
        for(const side of [-1,1]){
          const u=x+side*(ev.ally&&id==='C23'?32+3*phase:28-13*phase);
          stroke([[u-side*5,y-33],[u,y-25],[u,y-13]],3,id==='C08'?color:'#99dfff');
          point(u,y-25,3,light);
        }
      }else if(phase>0&&d.k===0&&[10,13,15].includes(d.i)){
        const head=u-dx*(1-phase)*20,top=v-16-(1-phase)*(d.i===13?57:35);
        stroke([[head-7,top-18],[head,top]],7,dark);
        stroke([[head-7,top-18],[head,top]],4,color);
        stroke([[head-4,top-11],[head,top]],2,light);
      }else if(phase>0&&d.k===0){
        const spin=['C05','C21'].includes(id),guard=book.shield.has(id)||id==='C24';
        const sweep=spin?tau:guard?Math.PI:2.6;
        const reach=spin?Math.min(radius,48):guard?21:Math.min(50,25+Math.hypot(u-x,v-y)*.4);
        for(const side of id==='C06'||id==='C21'?[1,-1]:[1]){
          const arc=[];
          for(let j=0;j<13;j++){
            const a=theta+(phase-.5-j*.035)*sweep*side;
            const cross=id==='C06'?Math.sin(a-theta)*reach*.58*side:0;
            arc.push([x+Math.cos(a)*reach+dx*cross,y-lift+Math.sin(a)*reach*(guard?1:.67)+dy*cross]);
          }
          // Cauda afilada e um fio claro que acompanha a lâmina.
          for(let j=arc.length-1;j>0;j--){
            const w=1-j/arc.length,segment=[arc[j],arc[j-1]];
            stroke(segment,1+7*w,dark);stroke(segment,1+5*w,color);
            if(j<9)stroke(segment,1+2*w,light);
            if(j%4===0)point(arc[j][0]-dx*j,arc[j][1]-dy*j,2,light);
          }
          spark(...arc[0],3);
        }
      }else if(phase>0&&d.k===1&&id!=='D24'){
        const count=id==='D05'?3:id==='D20'?5:id==='D23'?4:1;
        for(let j=0;j<count;j++){
          const fan=(j-(count-1)/2)*.75/count;
          const a=theta+fan,range=Math.hypot(u-x,v-y);
          const arrow=q=>{
            if(id==='D10')return [u-30*(1-q),v-90*(1-q)];
            if(id==='D23')return [x+Math.cos(j*tau/4+q*4)*radius,y-15+Math.sin(j*tau/4+q*4)*radius*.74];
            return [sx+(Math.cos(a)*range-dx*12)*q,sy+(Math.sin(a)*range-dy*12+6)*q-5*Math.sin(q*Math.PI)];
          };
          const tip=arrow(phase),tail=arrow(Math.max(0,phase-.22));
          const sun=id==='D21',moon=['D16','D18','D23','D24'].includes(id);
          const ink=sun?'#ffc837':moon?'#be9fff':id==='D06'?'#de4851':color;
          const b=Math.atan2(tip[1]-tail[1],tip[0]-tail[0]);
          stroke([tail,tip],d.i===3?6:4,dark);stroke([tail,tip],2,ink);
          for(const side of [-1,1]){
            const angle=b+side*.55;
            stroke([tip,[tip[0]-Math.cos(angle)*6,tip[1]-Math.sin(angle)*6]],1.5,light);
          }
          // A pena oscila atrás do encaixe. A ponta gira com a trajetória.
          const ax=Math.cos(b),ay=Math.sin(b);
          for(let m=0;m<6;m++){
            const width=1+Math.floor(m*.54);
            for(let j=-width;j<=width;j++){
              point(tip[0]-ax*m-ay*j,tip[1]-ay*m+ax*j,1.45,j<=0?light:ink);
              if(m>1)point(tail[0]-ax*m-ay*j,tail[1]-ay*m+ax*j,1.2,j<0?ink:dark);
            }
          }
          if(id==='D03'||id==='D21'||id==='D06'||id==='D15')stamp(tip[0]-ax*9,tip[1]-ay*9,1,ax<0);
          spark(...tip,id==='D03'?5:3);
        }
      }else if(phase>0&&d.k>=3&&id!=='O18'&&id!=='O20'){
        const self=book.self.has(id);
        const a=self?x:sx+(u-sx)*phase,b=self?y-8:sy+(v-sy)*phase-36*Math.sin(phase*Math.PI);
        if(self){
          for(let j=0;j<6;j++){
            const angle=j*tau/6+phase*1.4;
            point(a+Math.cos(angle)*18,b+Math.sin(angle)*8-phase*21,3,j%2?color:light);
          }
        }else{
          const item=['O05','S05','O11','S13'].includes(id)?'flask':id==='O03'?'mine':mark?.[0];
          if(mark)stamp(a,b,1.25,phase>.52,item);
          else {point(a,b,10,dark);point(a,b,6,color)}
          spark(a+2,b-5,3);
        }
      }
    }
    ctx.restore();
    return true;
  }
  function drawEvent(ctx,ev,age,W,H){
    // Os cristais e as explosões opacas ocultariam a segunda fase do impacto.
    const foreground=ev.kind==='grimPulse'&&ev.rank>=2&&globalThis.Grimorio?.actions[ev.art]?.k===2&&!globalThis.EscolasCatalogo?.summons?.has(ev.code);
    if(ev.kind==='grimPassive')globalThis.Assinaturas?.passive(ctx,ev.code,ev.x*W,ev.y*H,age,ev.rank||1);
    else if(!foreground)globalThis.Assinaturas?.draw(ctx,ev,age,W,H);
    if(!drawTechnique(ctx,ev,age,W,H))globalThis.GrimorioEfeitos?.draw(ctx,ev,age,W,H);
    if(foreground)globalThis.Assinaturas?.draw(ctx,ev,age,W,H);
  }
  // Amostrar a cena já ordenada. Uma névoa de magia aliada pode passar
  // pelo rosto, mas não deve apagar as feições nem a reação do alvo.
  const faces=[];
  function drawAllyEvent(ctx,ev,age,W,H,state,view,scale,paint){
    const m=ctx.getTransform();
    if(m.b||m.c||m.a<=0||m.d<=0)return paint?paint():drawEvent(ctx,ev,age,W,H);
    let used=0;
    function preserve(actor,lift,radius){
      const r=Math.ceil(radius*m.a),x=Math.round(actor.x*W*m.a+m.e)-r,y=Math.round((actor.y*H-lift)*m.d+m.f)-r;
      if(x+2*r<0||x>=ctx.canvas.width||y+2*r<0||y>=ctx.canvas.height)return;
      let tile=faces[used];
      if(!tile||tile.r!==r){
        const image=document.createElement('canvas');
        image.width=image.height=r*2;
        const c=image.getContext('2d'),fade=c.createRadialGradient(r,r,r*.3,r,r,r);
        fade.addColorStop(0,'rgba(0,0,0,.78)');fade.addColorStop(.63,'rgba(0,0,0,.55)');fade.addColorStop(1,'transparent');
        tile=faces[used]={c,image,fade,r};
      }
      used++;tile.x=x;tile.y=y;
      const g=tile.c;
      g.globalCompositeOperation='copy';g.drawImage(ctx.canvas,x,y,2*r,2*r,0,0,2*r,2*r);
      g.globalCompositeOperation='destination-in';g.fillStyle=tile.fade;g.fillRect(0,0,2*r,2*r);
    }
    preserve(state,31,13);
    const source=globalThis.GrupoCampanha?.members(state).find(o=>o.key===ev.ally);
    if(source){
      preserve(source,28,16);
      if(ev.code==='O18')preserve(source,16,12);
      // Explosão, gelo e impacto junto ao corpo. A área de proteção acompanha
      // o porte e deixa a borda do efeito visível ao redor do aliado.
      if(['O03','O20','M03','M05','C13','C15','O06','O21','D11'].includes(ev.code)){
        const size=HabitantesAnimados.porte(source.key,'cave')/50;
        preserve(source,16*size,14*size);
        preserve(source,7*size,10*size);
      }
    }
    for(const enemy of view?.enemies||[]){
      if(enemy.hp<=0||Math.hypot((enemy.x-ev.tx)*W,(enemy.y-ev.ty)*H)>Math.max(52,ev.radius||0))continue;
      const h=(scale?.altura(enemy.type)||39)*(view.actorRatio||1);
      preserve(enemy,h*.68,Math.min(20,h*.4));
      // Gelo, fagulha e onda passam pelo rosto antes de chegar ao chão.
      if(['M01','M03','M08','M23','J2'].includes(ev.code))preserve(enemy,h*.54,Math.min(20,h*.46));
      if(ev.code==='chain'||ev.code==='S06')preserve(enemy,h*.45,Math.min(17,h*.38));
    }
    if(paint)paint();else drawEvent(ctx,{...ev,labelLift:78},age,W,H);
    ctx.save();ctx.resetTransform();
    for(let i=0;i<used;i++){
      const {image,x,y}=faces[i];ctx.drawImage(image,x,y);
    }
    ctx.restore();
  }
  const api={profiles,draw,pose,drawTechnique,drawEvent,drawAllyEvent,windMs};globalThis.PoderesVisuais=api;
  if(typeof module!=='undefined')module.exports=api;
})();
