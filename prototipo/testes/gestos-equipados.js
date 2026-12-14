// Executado no perfil isolado de piloto-protagonista.cjs --jogo --gestos
const gestosTeste=(()=>{
  const groups={
    postura:[['walk','right','Perfil'],['walk','upleft','Costas']],
    campo:[['hoe','downright','Enxada'],['water','right','Rega']],
    trabalho:[['pick','right','Picareta'],['fish','downright','Pesca']],
    magia:[['spell_fireball','right','Bola de fogo'],['spell_ice_nova','downright','Nova de gelo']],
    especial:[['skill_melee_leap_attack','right','Salto'],['skill_melee_whirl_cut','down','Giro']],
    reacao:[['hurt','downright','Dano'],['fall','right','Queda']],
    pronta:[['sword','right','Depois do golpe'],['store','downright','Ao completar 20 s']]
  };
  function actor(kind){
    const right=kind.startsWith('skill_ranged')?'weapon_bow_wood':'weapon_sword_iron';
    return {clock:0,right,worn:kind==='walk'?{}:{armor:'item_armor_heavy_steel',cape:'cape_5',amulet:'item_acc_amulet_anya'},
      dye:kind==='walk'?'':'wine',durability:{[right]:100},upgrades:{[right]:{rank:3,element:'none',runes:[]}}};
  }
  function sample(kind,dir,t,a){
    const skill=PoderesVisuais.profiles[kind]?kind:null,dead=kind==='fall';
    const action=skill?PoderesVisuais.pose(skill):kind==='walk'||kind==='store'||dead?'':kind;
    const walking=kind==='walk'||kind==='sword'&&t>.35,distance=t*87.5;
    a.clock=kind==='store'?19.65+t:t;
    const pose=PersonagemAnimado.pose({weapon:a.right,equipment:a,dir,distance,walking,idleTime:t,age:t,action,skill,deadTime:dead?t:null});
    const special=!!(pose.action&&!['weapon','guard','archery','dodge','bow','heavy','sword'].includes(pose.action))||!!(skill&&t<1.1&&pose.action);
    return {dir,action,pose,time:t,age:t,skill,walking,distance,dead,deadTime:t,special,recovery:kind==='sword'?.34:undefined};
  }
  function strip(group){
    const canvas=document.createElement('canvas');canvas.width=480*5;canvas.height=460*6;
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
    for(const [row,[kind,dir,title]] of groups[group].entries()){
      const a=actor(kind);
      if(kind==='store'||kind==='sword')GestosEquipados.attack(a);
      for(let j=0;j<30;j++){
        const t=j*.04,inp=sample(kind,dir,t,a);
        const x=j%5*480,y=Math.floor(j/5)*460;
        c.save();c.translate(x,y);
        if(!row){
          c.fillStyle='#101e22';c.fillRect(0,0,480,460);c.font='bold 19px Georgia';c.textAlign='center';
          c.fillStyle='#d9c5a1';c.fillText('Antes',120,27);c.fillStyle='#ffdc8c';c.fillText('Agora',360,27);
        }
        c.translate(0,40+row*210);
        for(let k=0;k<2;k++){
          c.save();c.translate(k*240,0);c.fillStyle=k?'#24403d':'#233034';c.fillRect(0,0,239,208);
          c.beginPath();c.rect(0,0,239,180);c.clip();
          
          const y0=group==='especial'?170:group==='campo'||group==='trabalho'?132:153;
          const height=group==='especial'?93:group==='campo'||group==='trabalho'?101:124;
          c.fillStyle='#0004';c.beginPath();c.ellipse(114,y0,35,8,0,0,Math.PI*2);c.fill();
          const target=inp.dead?{...a,right:null,worn:{},dead:true,corpse:{gear:a}}:a;
          if(k===1){
            if(!HeroiEquipado.draw(c,texture,114,y0,height,target,inp))throw Error(kind);
          }else if(!HeroiAntes.draw(c,texture,114,y0,height,a,inp))PersonagemAnimado.draw(c,texture,114,y0,height,inp.pose);
          c.restore();
        }
        c.fillStyle='#f5dbab';c.font='bold 15px Georgia';c.textAlign='center';c.fillText(title,240,199);
        c.restore();
      }
    }
    return canvas.toDataURL();
  }
  function check(){
    const a=actor('sword');GestosEquipados.attack(a);
    a.clock=19.91;GestosEquipados.attack(a);
    for(const [clock,expected] of [[20,'held'],[39.89,'held'],[40.1,'store'],[40.5,'idle']]){
      a.clock=clock;const o=HeroiEquipado.look(a,{});
      HeroiEquipado.motion(o,{remaining:GestosEquipados.remaining(a)});
      if((o.inHand?'held':o.action)!==expected)throw Error('Contagem '+clock);
    }
    const kinds=new Set(['hoe','axe','pick','water','fish','reel','sow','gather','harvest','hurt','fall',...Object.keys(PoderesVisuais.profiles)]);
    const c=document.createElement('canvas');c.width=160;c.height=144;
    const b=c.getContext('2d');let count=0;
    for(const kind of kinds)for(const dir of Piloto.dirs){
      const who=actor(kind);
      for(const t of [.04,.18,.32,.49,.68,.85]){
        const inp=sample(kind,dir,t,who);
        if(!HeroiEquipado.draw(b,texture,80,104,66,who,inp))throw Error(kind+' '+dir);
        count++;
      }
    }
    return {count,gestures:kinds.size,groups:Object.keys(groups)};
  }
  return {strip,check};
})();
