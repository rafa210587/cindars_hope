/* Arte procedural original para criaturas místicas do protótipo. */
globalThis.Misticos13=function(p){
  const {type='',family='',row=0,k=0,dir='right',attack=''}=p||{};
  const drawBox=p&&p.box,drawPoly=p&&p.poly,drawGem=p&&p.gem,drawAt=p&&p.at;
  if(!drawBox||!drawPoly||!drawGem||!drawAt||type==='enemy_frostshard_wisp')return false;
  // Primitive guard keeps even long boss tendrils inside the promised cell.
  let ox=0,oy=0;
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,Math.round(n)));
  function box(c,x,y,w,h){const ax=clamp(x+ox,-38,38),ay=clamp(y+oy,-65,10);w=Math.max(0,Math.min(Math.round(w),38-ax));h=Math.max(0,Math.min(Math.round(h),10-ay));drawBox(c,ax-ox,ay-oy,w,h);}
  function poly(c,...pts){for(let i=0;i<pts.length;i+=2){pts[i]=clamp(pts[i]+ox,-38,38)-ox;pts[i+1]=clamp(pts[i+1]+oy,-65,10)-oy;}drawPoly(c,...pts);}
  function gem(c,x,y,w,h,d=2){const ax=clamp(x+ox,-38,38),ay=clamp(y+oy,-65,10);drawGem(c,ax-ox,ay-oy,Math.max(0,Math.min(w,38-ax)),Math.max(0,Math.min(h,10-ay)),d);}
  function at(x,y,fn){ox+=x;oy+=y;drawAt(x,y,fn);ox-=x;oy-=y;}
  const extra=['enemy_spore_imp','enemy_void_spitter','enemy_corrupted_vine_horror','enemy_fungal_patriarch','enemy_fungal_tyrant_sprout','enemy_mycelial_warden','enemy_nyx_shade_elemental'];
  const addedBiped=['enemy_blackroot_sprout','enemy_cinder_spitter','enemy_mossling','enemy_mycobulwark'];
  const ids={
    'enemy_cold_cult_acolyte':'mantle','enemy_corrupted_lich_shard':'mantle','enemy_crystal_leaper':'hover','enemy_drow_arcane_adept':'mantle','enemy_frost_wailer':'mantle','enemy_frost_wisp':'hover','enemy_mirror_adept':'mantle','enemy_ninrorin_echo_shade':'mantle','enemy_ninrorin_phasewalker':'mantle','enemy_ninrorin_void_acolyte':'mantle','enemy_rootsnare':'tendril','enemy_rune_shard':'hover','enemy_cracked_golem_shard':'hover','boss_cindrathel':'mantle','enemy_abyssal_gatekeeper':'tendril','enemy_cinder_shade':'mantle','enemy_coldcult_preacher':'mantle','enemy_dread_choir':'mantle','enemy_dread_chorister':'mantle','enemy_emberroot_horror':'tendril','enemy_fungal_spreader':'tendril','enemy_gloomspine_lurker':'tendril','enemy_gravedelver_runepriest':'mantle','enemy_gravedelver_warder':'hover','enemy_mirrorfin_shoal':'hover','enemy_night_haunt':'mantle','enemy_ninrorin_phantom':'mantle','enemy_reality_render':'tendril','enemy_rotcap_cluster':'tendril','enemy_sealed_observer':'hover','enemy_spore_amalgam':'tendril','enemy_starfall_remnant':'hover','enemy_undead_lich_acolyte':'mantle','enemy_veilkin_pyromancer':'mantle','enemy_veilkin_witch':'mantle','enemy_void_tendril_watcher':'tendril','enemy_whisper_of_veyraath':'mantle'
  };
  for(const id of extra)ids[id]='tendril';
  for(const id of addedBiped)ids[id]='tendril';
  if(ids[type]!==family)return false;
  const seed=[...type].reduce((a,c)=>((a*33)^c.charCodeAt(0))>>>0,5381),variant=seed%7;
  const palettes=[['#20162d','#693b62','#bd6b82','#ffd18a','#e9e0cf'],['#1c2839','#347d85','#72c7bc','#d6f1ce','#f6c46d'],['#261c34','#554b83','#9b8ac9','#e0caff','#ffbd80'],['#30212a','#756047','#c19b5d','#f0d79a','#e8e5cf'],['#172c36','#356b74','#79b7a2','#c8e1bc','#f1ac68'],['#271d3b','#574078','#a94f87','#ed9ab4','#ffe3a0'],['#24232e','#52606c','#92b5bf','#d8eef0','#e9c879']];
  const ice=/cold|frost/.test(type);
  const [ink,mid,light,glow,pale]=ice?['#101f40','#27548a','#4a97c6','#7af3ff','#efffff']:palettes[variant];
  const t=Number(k)||0,phase=(t%16)/16*Math.PI*2,walking=row===1,stagger=row===2||row===3,casting=row>=4;
  const wind=casting&&t<8?t/7:0,impact=casting&&t>=8?Math.max(0,1-(t-8)/7):0;
  const bob=walking?Math.round(-2*Math.abs(Math.sin(phase))):Math.round(Math.sin(phase)*.6);
  const lift=(family==='hover'?5:0)+Math.round((casting?wind*2:0)+bob);
  const hit=stagger?Math.round(Math.sin(phase)*4):0;
  const front=dir==='down'||dir==='downRight',back=dir==='up'||dir==='upRight',diag=dir.endsWith('Right')&&dir!=='right';
  const step=walking?Math.round(Math.sin(phase)*3):0;
  const eye=front?pale:glow;
  const hand=(back?-1:1)*(p.facing||1);
  const aimX=dir==='right'?1:diag?.71:0,aimY=dir==='right'?0:(back?-1:1)*(diag?.71:1);
  const arc=globalThis.AventuraDados?.enemyActions?.[attack];
  const color=({fire:'#ff9349',poison:'#a2ef66',ice:'#98f7ff'})[arc?.element]||glow;
  function snowflake(x,y,r){
    for(const s of [-1,1])for(let j=1;j<=r;j++){
      box(glow,x+j*s,y,1,1);box(glow,x,y+j*s,1,1);
      if(j<r*.8)for(const v of [-1,1])box(pale,x+j*s,y+j*v,1,1);
    }
    box(pale,x-1,y-1,3,3);
  }
  function acolyte(){
    const melee=row===4,shout=row===6,cast=row===5;
    const turn=dir==='right'?6:diag?3:0;
    const reach=melee?impact*6:0;
    for(const s of [-1,1]){
      const y=walking?Math.round(3*s*Math.cos(phase)):0;
      gem(ink,s*6-4,-10+y,9,10);box('#5183ab',s*6-2,-5+y,5,2);
    }
    // Pelisse azul, bordado glacial e gola de pele.
    poly(ink,-11,-37,10,-37,18,-8,12,-4,2,-2,-9,-5,-18,-6,-13,-22);
    poly(mid,-9,-35,9,-34,15,-9,2,-5,-15,-8);
    poly('#173668',-5,-32,2,-24,8,-6,-6,-9);
    poly(light,-12,-26,-6,-30,-9,-11,-15,-8);
    for(const s of [-1,1]){
      poly(glow,0,-9,s*15,-13,s*15,-11,0,-6);
      poly(ink,s*7,-36,s*15,-35,s*19,-23,s*15,-18,s*7,-22);
      poly(light,s*9,-33,s*14,-32,s*17,-24,s*12,-22);
    }
    const sx=hand*(19+step*.4)+aimX*reach,sy=-23+step*.7-5*wind+(melee?7:shout?-3:1)*impact;
    poly(ink,hand*11,-31,sx+hand*3,sy-4,sx+hand*2,sy+5,hand*10,-20);
    poly(mid,hand*11,-28,sx,sy-2,sx,sy+3,hand*11,-22);
    box(ink,sx-2,sy-24,5,43);box('#b48757',sx,sy-23,2,40);
    for(const y of [-18,-12,14])box('#f8d279',sx-2,sy+y,5,2);
    gem(ink,sx-5,sy-4,11,9);gem('#6986ae',sx-3,sy-2,7,5);box(pale,sx-3,sy-3,6,2);
    poly(ink,sx-7,sy-24,sx,sy-36,sx+8,sy-24,sx,sy-16);
    poly(glow,sx-5,sy-24,sx,sy-33,sx+6,sy-24,sx,sy-18);
    poly(pale,sx-4,sy-24,sx,sy-31,sx,sy-21);
    poly('#3387d7',sx,sy-21,sx+4,sy-24,sx,sy-28);
    for(const s of [-1,1])poly(pale,0,-30,s*14,-36,s*17,-30,s*10,-31,s*9,-26,0,-24);
    at(turn/2,shout?-3*wind:0,()=>{
      poly(ink,-15,-32,-13,-47,-4,-55,5,-53,13,-45,15,-31,1,-26);
      poly(light,-13,-34,-11,-46,-4,-53,4,-51,11,-44,13,-33,1,-29);
      poly(mid,-12,-35,-4,-51,1,-46,10,-41,8,-32,-5,-30);
      if(back){
        poly('#183967',-11,-38,-4,-46,9,-39,1,-29);snowflake(0,-38,4);
      }else at(turn*.7,0,()=>{
        poly(pale,-12,-35,-5,-46,2,-48,11,-39,11,-33,-1,-28);
        poly('#0b1a37',-10,-35,-4,-44,2,-46,10,-38,9,-33,-1,-30);
        for(const x of [-6,3]){box(glow,x,-39,5,3);box(pale,x+1,-39,2,2);}
        if(shout&&impact)gem(glow,-2,-35,5,4,1);
      });
    });
    snowflake(0,-20,4);
    if(wind||cast&&impact)snowflake(sx,sy-25,4+Math.round(4*wind));
    if(shout&&impact)for(const s of [-1,1]){
      const x=s*(14+impact*12);poly(pale,x,-44,x+s*6,-33,x,-22,x+s*3,-33);
    }
    if(cast&&impact)for(let j=0;j<4;j++){
      const t=j/4*impact;
      gem(pale,sx*(1-t)+aimX*t*31,sy-25+(aimY*25+18)*t,3,4,1);
    }
    if(melee&&impact)for(let j=-1;j<=1;j++)snowflake(sx+j*6,sy+16-Math.abs(j)*3,2);
  }
  function crystal(x,y,s=1){gem(ink,x-s,y-s,s*2+2,s*2+2,1);box(glow,x,y,s,s);box(pale,x,y,s,1);}
  function tendril(x,y,length,side,bend=0,color=mid){
    poly(ink,x,y,x+side*3,y-2,x+side*(length*.55)+bend,y-length*.55,x+side*length+bend,y-length);
    poly(color,x+1,y-1,x+side*2,y-3,x+side*(length*.55)+bend,y-length*.55-1,x+side*length+bend,y-length);
    gem(glow,x+side*length+bend-1,y-length-2,4,4,1);
  }
  at(hit+(walking?Math.round(Math.sin(phase)*2):0), lift,()=>{
    if(type==='enemy_cold_cult_acolyte'){acolyte();return;}
    const turn=diag?4:dir==='right'?8:0;
    if(family==='mantle'){
      // Hood, shoulders, sleeves, articulated hem and a grounded robe make the whole figure read.
      const spectral=/shade|phantom|haunt|whisper|choir|veyraath|cindrathel|lich/.test(type);
      const armored=/warder|shard|observer|gatekeeper|mirror|sentinel/.test(type);
      const hem=walking?Math.round(Math.cos(phase)*2):0;
      poly(ink,-11,-37,-16,-34,-19,-25,-18,-12,-22,-5,-12,-8,-7+hem,0,-5+hem,8,-8,13,-5,20,-12,17,-25,14,-34,8,-39);
      if(spectral){
        poly(mid,-11,-37,-15,-33,-16,-24,-14,-13,-18,-7,-11,-10,-6,-7+hem,0,-5+hem,7,-8,13,-7,16,-14,13,-25,11,-34,6,-38);
        poly(light,-10,-37,-3,-40,6,-38,11,-33,4,-31,-4,-33);
        for(let n=-1;n<=1;n++){const flutter=Math.round(Math.sin(phase+n*1.3)*3);poly(n===0?light:mid,n*5,-17,n*4-2,-8,n*6+flutter,-3,n*8+2,-7,n*7,-18);}
      }else if(armored){
        gem(mid,-15,-37,30,31,5);poly(light,-12,-35,-6,-40,3,-39,12,-34,9,-27,-9,-27);
        for(const x of [-14,8]){poly(ink,x,-35,x+6,-39,x+10,-30,x+7,-17,x+11,-8,x+2,-6,x-3,-18);poly(light,x+2,-34,x+5,-36,x+7,-30,x+5,-20);}
        for(let n=-1;n<=1;n++)poly(n===0?light:ink,n*6,-12,n*5,-5,n*7+hem,0,n*8+2,-5,n*7,-14);
      }else{
        poly(mid,-12,-37,-15,-32,-16,-24,-13,-13,-18,-7,-10,-9,-5,-6+hem,0,-5+hem,6,-8,12,-7,16,-15,13,-26,11,-35,6,-39);
        poly(light,-12,-34,-8,-39,-1,-37,2,-30,-5,-27,-11,-29);
        for(let n=-1;n<=1;n++)poly(n===0?light:mid,n*6,-14,n*5,-7,n*7+hem,0,n*8+1,-5,n*7,-15);
      }
      // hood/crown silhouette varies by named lineage
      if(/witch|adept|priest|preacher|acolyte|cindrathel/.test(type)){
        poly(ink,-12,-38,-15,-49,-7,-46,-3,-55,1,-47,8,-52,10,-43,15,-40,8,-35);
        poly(light,-10,-40,-12,-46,-6,-43,-3,-51,0,-43,7,-48,8,-41,12,-39,4,-36);
      }else if(/choir|chorister/.test(type)){
        for(let q=-1;q<=1;q++)poly(ink,q*5-3,-39,q*5-4,-51,q*5,-46,q*5+4,-53,q*5+5,-39);
      }else gem(ink,-12,-48,24,14,5),gem(mid,-10,-47,20,11,4),poly(light,-9,-45,-5,-49,3,-48,9,-43,4,-40,-5,-41);
      const faceY=front?-31:back?-36:-33;
      at(turn*.7,0,()=>{
      gem(ink,-10,-42,21,14,5);gem('#17182e',-8,-40,17,10,3);
      if(!back){
        if(dir==='right'){box(glow,2,-38,7,3);box(pale,5,-38,2,2);}
        else if(diag){box(ink,-6,faceY,9,4);crystal(1,faceY+1,2);box(pale,-5,faceY+1,3,1);}
        else {box(ink,-8,faceY,5,3);box(ink,3,faceY,5,3);crystal(-7,faceY+1,1);crystal(4,faceY+1,1);box(pale,-7,faceY,2,1);box(pale,4,faceY,2,1);}
      }else {gem(mid,-9,-43,19,14,4);poly(light,-6,-44,0,-46,6,-44,0,-37);}
      });
      if(type.includes('whisper'))for(const s of [-1,1])poly(glow,s*10,-40,s*18,-54,s*14,-37);
      // A split robe shows two planted boots during the alternating walk cycle.
      poly(ink,-8,-11,0,-9,8,-11,10,-5+hem,8,-2,-1,-2,-10,-4);
      for(const s of [-1,1]){const stride=walking?Math.round(Math.sin(phase+s*1.57)*3):0;gem(ink,s*5-4,-4+Math.max(0,stride),8,4,1);box(light,s*5-2,-3+Math.max(0,stride),4,1);}
      // Sleeves reach into readable hands; one species-specific focus prop is always visible.
      const armSwing=walking?Math.round(Math.sin(phase+Math.PI)*4):Math.round(-3*wind+5*impact);
      const handY=-23-Math.round(3*wind)+Math.round(5*impact);
      for(const s of [-1,1]){
        const hx=s*(12+Math.round(armSwing));
        poly(ink,s*9,-35,s*14,-33,s*19,-25+armSwing,s*16,-20+armSwing,s*11,-25,s*7,-28);
        poly(light,s*10,-33,s*13,-31,s*16,-25+armSwing,s*14,-24+armSwing,s*10,-28);
        gem(ink,hx-3,handY-3,7,8,2);gem(mid,hx-2,handY-2,5,5,1);
        if(impact>.35)crystal(hx+s*4,handY,2);
      }
      crystal(0,-22,3);
      if(/witch|priest|preacher|acolyte|pyromancer|runepriest|dread|cindrathel/.test(type)){
        const sx=hand*(19+step*.5);
        poly(ink,hand*10,-30,sx+hand*3,handY-4,sx+hand*3,handY+4,hand*10,-19);
        poly(light,hand*10,-27,sx,handY-2,sx,handY+2,hand*10,-23);
        at(sx,handY,()=>{
          box(ink,-2,-25,5,42);box(light,0,-23,2,38);
          gem(ink,-6,-31,13,12,3);gem(type.includes('pyro')?'#ff743f':glow,-4,-29,9,8,2);box(pale,-2,-28,4,3);
          gem(ink,-4,-4,10,8);gem(mid,-3,-2,7,5);box(pale,-2,-2,5,1);
        });
      }else if(/lich|book|choir/.test(type)){
        gem(ink,13,-27,11,14,2);gem(mid,14,-26,8,11,1);box(light,18,-25,1,9);box(glow,15,-23,5,1);box(glow,15,-20,4,1);
      }else if(/mirror/.test(type)){
        gem(ink,15,-31,11,15,4);gem(light,17,-29,7,11,3);poly(pale,18,-27,20,-25,18,-22,17,-25);
      }else if(/phasewalker|shadow|echo/.test(type)){
        for(let n=0;n<3;n++)poly(n===1?glow:light,16+n*2,-24-n*4,21+n*2,-29-n*3,20+n*2,-21-n*4);
      }else{
        gem(ink,14,-28,10,15,2);box(light,18,-26,2,9);gem(glow,15,-34,8,7,2);
      }
    }else if(family==='hover'){
      const orb=/starfall|rune|observer/.test(type),angler=/mirrorfin/.test(type),bulky=/crystal_leaper|warder/.test(type);
      // Non-symmetric orbit geometry gives each floating species a distinct read.
      if(angler){
        poly(ink,-24,-27,-12,-37,5,-39,24,-29,28,-21,10,-22,-4,-15,-18,-19);
        poly(mid,-21,-27,-10,-34,5,-35,19,-28,22,-23,7,-25,-5,-19,-17,-21);
        poly(light,-10,-34,4,-36,15,-29,2,-29);
        poly(ink,-4,-26,5,-27,12,-21,5,-15,-5,-19);crystal(0,-28,2);
        for(let n=0;n<3;n++)gem(n===1?glow:light,-16+n*11,-18+n%2*4,5,3,1);
      }else if(orb){
        for(let n=0;n<4;n++){const a=phase+n*Math.PI/2,x=Math.round(Math.cos(a)*20),y=-27+Math.round(Math.sin(a)*13);poly(ink,x,y,x+Math.cos(a+1)*5,y-5,x+Math.cos(a)*12,y-7,x+Math.cos(a+1)*8,y+2);gem(light,x-2,y-2,5,5,1);}
        poly(ink,-11,-32,-8,-42,0,-47,9,-40,12,-29,7,-18,-5,-17,-12,-24);
        gem(mid,-9,-34,18,15,5);crystal(-1,-29,3);poly(glow,-6,-21,0,-25,6,-21,0,-17);
      }else{
        poly(ink,-14,-19,-18,-30,-13,-39,-6,-43,6,-40,16,-32,14,-21,7,-13,0,-8,-9,-13);
        if(bulky){gem(mid,-17,-37,34,23,6);poly(light,-14,-36,-6,-43,8,-40,14,-32,7,-27,-9,-29);}
        else {poly(mid,-13,-21,-15,-31,-10,-38,-4,-41,7,-38,12,-30,9,-22,3,-14,-5,-12);}
        // Floating shards orbit at unequal radii, never a generic symmetric halo.
        const shards=3+variant%3;for(let n=0;n<shards;n++){const a=phase+n*6.283/shards,x=Math.round(Math.cos(a)*22),y=-29+Math.round(Math.sin(a)*11);poly(ink,x,y-5,x+3,y-2,x+2,y+4,x-2,y+2);poly(n%2?glow:light,x,y-4,x+2,y-1,x+1,y+2,x-1,y+1);}
        if(!back){crystal(diag?3:-7,-31,2);if(!diag)crystal(5,-31,2);}
      }
      if(back){gem(mid,-9+turn,-37,18,16,5);poly(light,turn-7,-34,turn,-30,turn+7,-34,turn,-25);}
      else at(turn,-29+aimY*4,()=>{gem(ink,-6,-5,13,10);gem(glow,-4,-3,9,6);box(ink,0,-3,2,6);});
      if(type.includes('starfall'))for(const s of [-1,1])poly(pale,s*4,-36,s*15,-54,s*10,-33);
      if(wind>.15||impact>.15){const radius=10+Math.round(wind*9+impact*5);gem(ink,-radius,-22,7,7,2);gem(glow,-radius+2,-20,3,3,1);}
    }else{
      const fungal=/spore|fung|moss|rotcap|blackroot|sprout|mycel|mossling/.test(type);
      const abyss=/void|abyss|reality|gatekeeper|nyx/.test(type);
      const crawler=/gloomspine|lurker/.test(type);
      // Root/tentacle base has different spread and head mass for each ecology.
      const count=type.includes('patriarch')||type.includes('gatekeeper')?5:3+(variant%2);
      for(let n=0;n<count;n++){
        const side=n-(count-1)/2,reach=13+((n*7+variant*3)%11),rise=14+((n*5+variant)%13);
        tendril(Math.round(side*8),-6,reach,side===0?(n%2?1:-1):Math.sign(side),Math.sin(phase+n)*2,n%2?mid:light);
        if(rise>22)gem(glow,Math.round(side*8+side*reach*.65),-rise,4,4,1);
      }
      if(fungal){
        const wide=type.includes('patriarch')||type.includes('amalgam')?1.35:1;
        poly(ink,-15*wide,-20,-17*wide,-32,-11*wide,-37,-7*wide,-43,0,-40,7*wide,-45,13*wide,-35,15*wide,-22,8*wide,-14,0,-11,-8*wide,-14);
        poly(mid,-13*wide,-21,-14*wide,-31,-9*wide,-35,-5*wide,-40,0,-37,6*wide,-42,11*wide,-33,12*wide,-23,7*wide,-17,0,-14,-7*wide,-17);
        poly(light,-13*wide,-32,-10*wide,-39,-3*wide,-37,2*wide,-40,8*wide,-35,11*wide,-31,3*wide,-32,-4*wide,-29);
        for(let n=-2;n<=2;n++){const x=n*5;gem(n%2?glow:pale,x-2,-34-Math.abs(n%2)*3,4,3,1);}
        for(const s of [-1,1]){poly(ink,s*9,-22,s*17,-27,s*19,-16,s*13,-13);poly(glow,s*15,-22,s*17,-18,s*14,-16);}
      }else if(abyss){
        poly(ink,-18,-16,-20,-29,-12,-39,-5,-45,3,-40,11,-44,19,-32,15,-20,8,-12,0,-8,-9,-13);
        poly(mid,-15,-18,-17,-29,-10,-37,-4,-42,2,-38,9,-41,15,-31,12,-21,6,-15,0,-12,-8,-16);
        poly(ink,-12,-34,-4,-38,5,-34,11,-28,4,-21,-5,-21,-12,-27);poly(glow,-8,-31,-2,-34,5,-30,1,-27,-5,-28);
        poly(ink,-8,-21,0,-18,8,-22,4,-17,0,-14,-5,-17);
      }else if(crawler){
        poly(ink,-22,-17,-19,-29,-10,-35,4,-36,17,-30,23,-21,16,-16,4,-18,-7,-14);
        poly(mid,-18,-19,-16,-28,-8,-32,4,-33,15,-28,18,-22,11,-20,2,-22,-8,-17);
        for(const x of [-12,-5,3,11])poly(light,x,-28,x+4,-30,x+7,-24,x+2,-23);
        crystal(14,-29,2);
      }else{
        poly(ink,-17,-15,-18,-29,-11,-36,-7,-43,0,-39,8,-45,15,-34,13,-20,7,-12,-3,-9,-11,-12);
        poly(mid,-14,-17,-15,-28,-9,-34,-5,-40,0,-36,6,-42,11,-32,10,-21,5,-15,-3,-12,-9,-15);
        poly(light,-13,-30,-8,-36,-1,-34,4,-39,9,-31,2,-27,-5,-28);
      }
      if(back){
        gem(mid,-11+turn,-37,21,15,4);
        for(const y of [-36,-31,-26])poly(light,turn-8,y,turn,y+2,turn+8,y,turn,y+5);
      }else at(turn,0,()=>{
        gem(ink,-9,-32,18,8,3);
        if(dir==='right')box(glow,0,-30,7,4);
        else for(const x of [-6,3])box(glow,x,-30,4,4);
      });
      const swing=Math.round(4*wind-7*impact);
      if(family==='tendril')for(let s of [-1,1]){
        const len=18+Math.round(10*impact+6*wind),x=s*(9+Math.round(impact*5));tendril(x,-22,len,s,swing,impact>.2?glow:mid);
        if(impact>.3)gem(pale,x+s*len+swing-2,-22-len,5,5,1);
      }
      // True rooted lower body: branching roots spread on the ground instead of ending at a floating head.
      gem(ink,-7,-17,15,12);box(mid,-4,-16,9,10);
      poly(ink,-8,-10,-5,-5,-16,0,-11,1,-3,-4,0,0,4,-4,7,1,16,0,6,-6,9,-11,4,-7,0,-8);
      poly(mid,-4,-10,-3,-5,-11,-1,-6,-1,-1,-5,1,-1,5,-1,12,-1,5,-5,5,-9,2,-6,0,-6);
      for(const s of [-1,1]){
        const leafY=-23+(s<0?4:0),lx=s*(12+variant%4);
        poly(ink,0,-26,lx,leafY+3,lx+s*6,leafY-2,lx+s*3,leafY+6,lx,-17);
        poly(light,1,-25,lx,leafY+2,lx+s*4,leafY,lx+s*1,leafY+4);
        if(fungal&&s===1){gem(ink,lx-3,leafY-4,7,6,2);gem(variant%2?glow:pale,lx-2,leafY-3,5,4,1);}
      }
      // Flower / spore cluster is a species mark, with petals animating in the breeze.
      if(fungal){
        const fx=variant%2?8:-8,fy=-40+Math.round(Math.sin(phase)*1.5);
        for(let n=0;n<5;n++){const a=n*6.283/5;gem(n%2?light:glow,fx+Math.round(Math.cos(a)*4),fy+Math.round(Math.sin(a)*3),4,4,1);}
        gem(ink,fx-2,fy-2,5,5,1);box(pale,fx-1,fy-1,2,2);
      }else if(abyss){
        for(let n=0;n<3;n++){const x=-13+n*13,y=-15-(n%2)*7;poly(ink,x,y,x+5,y-7,x+2,y+1);poly(glow,x+1,y-1,x+4,y-6,x+3,y);}
      }else{
        for(let n=0;n<3;n++){const x=-11+n*10;poly(light,x,-14,x+3,-22,x+7,-17,x+4,-12);box(ink,x+2,-14,2,2);}
      }
      if(fungal){for(let n=0;n<4;n++){const x=-10+n*7,y=-18-(n%2)*4;gem(ink,x,y,5,6,2);gem(n%2?glow:light,x+1,y+1,3,3,1);}}
    }
    if(family==='tendril'){
      if(/rotcap|spreader/.test(type)){
        gem(ink,-19,-48,38,13,6);gem(type.includes('rotcap')?'#dc6338':'#c69c51',-17,-46,34,9,4);
        for(const x of [-12,-4,6])box(pale,x,-44,4,3);
      }
      if(/blackroot|rootsnare|watcher/.test(type))for(const s of [-1,1])poly(mid,s*8,-35,s*21,-56,s*17,-32);
      if(/emberroot|nyx/.test(type))for(let j=-1;j<=1;j++)poly(type.includes('nyx')?'#df80ff':'#ff8f43',j*8-5,-36,j*8,-52+step,j*8+4,-36);
      if(type.includes('patriarch'))gem(light,-21,-43,43,9,4);
    }
    // Attack-specific tells and impact trace. Spell families get orbiting glyphs; lunges get a loaded claw.
    if(attack){
      const aSeed=[...String(attack)].reduce((n,c)=>n+c.charCodeAt(0),0),ranged=arc?.kind===2||/ranged|bolt|shot|beam|verse|litany/i.test(attack);
      if(row>=6||/special|mirror|riposte/i.test(attack)){
        const radius=12+wind*4+impact*15;
        for(let j=0;j<row;j++){
          const a=phase+j*2*Math.PI/row,x=radius*Math.cos(a),y=-27+radius*Math.sin(a);
          if(ice)snowflake(x,y,3);
          else {gem(ink,x-3,y-4,7,9);poly(color,x-2,y,x,y-4,x+3,y,x,y+4);}
        }
        return;
      }
      if(wind>.05){
        if(ranged||family==='hover'){
          const n=variant%2?3:4;for(let q=0;q<n;q++){const ang=phase+q*6.283/n,x=Math.round(Math.cos(ang)*(10+wind*9)),y=-27+Math.round(Math.sin(ang)*(7+wind*4));poly(ink,x,y-3,x+3,y,x,y+3,x-3,y);box(q%2?glow:light,x-1,y-1,3,3);}
        }else if(family==='tendril'){
          for(const s of [-1,1]){const len=12+Math.round(wind*13);tendril(s*8,-17,len,s,Math.round(Math.sin(phase)*3),glow);}
        }else{crystal(-15,-25,2);crystal(15,-25,2);box(glow,-2,-24,5,2);}
      }
      if(impact>.05&&dir!=='right'){
        const dy=back?-1:1,dist=12+impact*16,x=diag?dist*.76:0,y=-28+dy*dist*(diag?.76:1);
        if(ranged){
          poly(glow,-2,-28,x-3,y,x+3,y,2,-28);
          crystal(x,y,4);
        }else for(const s of [-1,0,1])poly(pale,x+s*7-2,y,x+s*7+2,y,x+s*7+(diag?4:0),y+dy*8);
      }else if(impact>.05){
        const dirX=1,reach=11+Math.round(impact*17);
        if(ranged){
          const y=-27+(aSeed%7)-3,x=dirX*(12+Math.round(impact*reach));
          poly(ink,dirX*9,y-3,x,y-2,x+dirX*5,y,x,y+2,dirX*9,y+3);
          poly(glow,dirX*11,y-1,x,y,x+dirX*4,y);
          for(let n=1;n<=3;n++)box(n===1?pale:light,dirX*(8+n*4),y+n%2,2,1);
        }else{
          const x=dirX*(13+Math.round(impact*reach));poly(ink,dirX*8,-29,x,-37,x+dirX*7,-33,x+dirX*3,-25,x+dirX*8,-18,x,-20);
          poly(glow,dirX*10,-28,x,-34,x+dirX*4,-32,x+dirX*1,-25,x+dirX*5,-20,x,-22);
          for(let n=0;n<3;n++)box(pale,dirX*(x-dirX*n*3),-27+n,2,1);
        }
      }
    }
  });
  return true;
};
