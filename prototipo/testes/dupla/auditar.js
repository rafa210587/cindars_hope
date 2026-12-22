// Mede as duas silhuetas antes da oclusão final da cabeça em Oficina.
globalThis.auditarDupla=(skin,s,b)=>{
  const make=()=>{
    const c=document.createElement('canvas');c.width=480;c.height=432;
    const g=c.getContext('2d',{willReadFrequently:true});g.scale(3,3);return g;
  };
  const a=make(),w=make(),out=[];
  function sample(opt,frame,actor,act,i){
    const p=Piloto.pose(opt,frame);

    const [x,y]=opt.headCenter?.(p)||[p.head[0]+p.dx*1.5,p.head[1]+1+p.dy*1.3];
    const box=[Math.floor((x+64)*3),Math.floor((y+88)*3),96,96];
    a.clearRect(0,0,160,144);w.clearRect(0,0,160,144);
    a.save();a.translate(80,104);a.imageSmoothingEnabled=false;opt.portrait(a,p);a.restore();
    Oficina.paint(w,null,opt,frame,'instrumento',p);
    const h=a.getImageData(...box).data,m=w.getImageData(...box).data;
    let pixels=0,core=0,area=0;
    for(let j=3;j<h.length;j+=4)if(h[j]>=128){
      area++;
      if(m[j]>=128){
        pixels++;
        const k=j>>2;if(Math.hypot(k%96-48,Math.floor(k/96)-48)<24)core++;
      }
    }
    if(area<1200)throw Error('Cabeça fora da máscara');
    // Peito e quadril podem ocultar o cabo ao olhar para trás. Medimos a área
    // para selecionar as poses mais difíceis para revisão, sem reprovar a profundidade.
    a.clearRect(0,0,160,144);
    Oficina.paint(a,null,opt,frame,'roupa',p);
    const body=a.getImageData(0,0,480,432).data,item=w.getImageData(0,0,480,432).data;
    let total=0,torso=0;
    for(let j=3;j<body.length;j+=4)if(item[j]>=128){
      total++;if(body[j]>=128)torso++;
    }
    if(!total)throw Error('Máscara de arma vazia em '+act);
    const r=p.limbs[1];
    out.push({actor,dir:opt.dir,act,i,pixels,core,torso,total,head:[x,y],hand:r.hand,blade:p.blade,arms:p.limbs.map(l=>[l.shoulder,l.elbow,l.hand]),chest:p.chest});
  }
  for(const orc of [false,true])for(const dir of Piloto.dirs){
    for(const id of (orc?['weapon_hammer_steel','weapon_axe_steel']:['weapon_sword_iron'])){
      const get=()=>orc?{...GrupoCampanha.equipped(null,b,dir,'idle',null),id}:HeroiEquipado.look(s.adv,{id,dir});
      for(const action of ['light','heavy','idle']){
        const opt={...get(),action,carry:'hand',inHand:true,hideStarter:false};skin(opt,orc);
        for(let i=0;i<Piloto.frames(action,id);i++)sample(opt,i,orc?'Gurd':'Herói',id.split('_')[1]+'-'+action,i);
      }
    }
    for(let i=0;i<18;i++){
      const opt=orc?GrupoCampanha.equipped(null,b,dir,'idle',null):HeroiEquipado.look(s.adv,{id:'weapon_sword_iron',dir,rural:true});
      opt.hideStarter=true;opt.inHand=false;
      const frame=HeroiEquipado.motion(opt,{dir,time:i/20,walking:false,distance:0,remaining:-Infinity,pose:{action:'pick',dir,t:i/18,age:i/20},tool:'pick',outcrop:true,action:'pick',age:i/20});
      skin(opt,orc);sample(opt,frame,orc?'Gurd':'Herói','pick',i);
    }
  }
  return out;
};

