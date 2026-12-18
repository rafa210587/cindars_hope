// Em testes/atelie-movimento.html, execute este arquivo no console após carregar o elenco.
// A promessa retorna as páginas. verificarPagina(i) mede as poses e revisar(i,quadro) devolve JPEG em base64.
(async()=>{
// Cena isolada no ateliê de movimento. Usa o relógio da simulação e as folhas do jogo.
const base=document.createElement('base');base.href=new URL('../',location.href).href;document.head.append(base);
for(const file of 'aventura-dados grimorio-dados grimorio oficio-visual magias-visuais golpes-corporais sobrevivencia-visual arqueiro-corpo personagem-animado gestos-equipados poderes-visuais grimorio-efeitos grupo-campanha combate-animado ferramentas-rurais gestos-rurais moveis-vale vale-sul planta-cabana testes/pose-morador'.split(' ')){
  await new Promise((ok,fail)=>{
    const s=document.createElement('script');s.onload=ok;s.onerror=()=>fail(Error(file));
    s.src=file+'.js';document.head.append(s);
  });
}
const H=HabitantesAnimados,P=RotinasCidade.profiles,A=HeroiEquipado;
const art={},keys=Object.keys(P),pages=[],sword='weapon_sword_iron',bow='weapon_bow_wood';
await Promise.all(['personagem',...keys.concat('oficios').map(id=>'habitantes/'+id)].map(async key=>{
  const im=new Image(),url='arte/'+key+'.png';im.src=url;await im.decode();art[url]=im;
}));
await Promise.all([MoveisVale.bedding,MoveisVale.sheet,MoveisVale.dining].map(im=>im.decode()));
const add=(title,items,movie='Heroi',frames=108)=>{
  for(let i=0;i<items.length;i+=12)pages.push({title,items:items.slice(i,i+12),movie,frames});
};
const names='Leste|Sudeste|Sul|Sudoeste|Oeste|Noroeste|Norte|Nordeste'.split('|');
for(const id of ['idle','walk'])add(Piloto.actions[id][0],names.map((name,i)=>({id,name,i})));
const group=(title,records)=>add(title,Object.entries(records).map(([id,name])=>({id,name})));
group('Deslocamento e descanso',{jump:'Saltar',dodge:'Esquiva frontal',leftstep:'Esquerda',rightstep:'Direita',backstep:'Recuar',dash:'Corrida curta',sit:'Sentar e levantar',sleep:'Dormir e acordar',ride:'Cavalgar',hurt:'Receber dano',fall:'Cair',unarmed:'Soco'});
group('Trabalho e coleta',{hoe:'Arar',sow:'Semear',water:'Regar',harvest:'Colher',axe:'Cortar lenha',pick:'Minerar',gather:'Coletar',fish:'Lançar a linha',reel:'Recolher a linha',shovel:'Pá',outcrop:'Quebrar rocha',cast:'Conjurar'});
add('Ferramentas da fazenda',['shovel','harvest','fence','sapling','grass','seed','fert','hoe','water','axe'].map((tool,i)=>({tool,id:PersonagemAnimado.activity('v:land:'+tool+':0:0'),name:['Pá','Foice','Cerca','Muda','Capim','Sementes','Adubo','Enxada','Regador','Machado'][i]})));
group('Prontidão e combate',{draw:'Sacar',guard:'Defender',store:'Guardar',sword:'Golpe leve',heavy:'Golpe forte',charge:'Carga e soltura',bow:'Disparo',aim:'Mirar e soltar',combo:'Sequência',dual:'Duas armas',bowMark:'Marcar alvo',bowReleased:'Flecha carregada'});
for(const mode of ['light','heavy']){
  add(mode==='light'?'Arsenal · ataque básico':'Arsenal · ataque forte',Object.entries(Mostruario.slots.weapons)
    .filter(([id])=>mode==='light'||Piloto.profile(id).family!=='bow')
    .map(([weapon,w])=>({id:mode==='heavy'?'heavy':'sword',weapon,name:AventuraDados.weapons[weapon]?.name||w.name||weapon})));
}
const native=new Set([...Object.keys(PoderesVisuais.profiles),...Object.keys(OficioVisual.actions),...Object.keys(SobrevivenciaVisual.moves),...Object.keys(MagiasVisuais.spells),...Object.keys(CorpoGolpes.moves)]);
add('Técnicas e poderes',Array.from(native,skill=>({skill,name:AventuraDados.skills?.[skill]?.name||AventuraDados.spells[skill]?.name||skill.replace(/^(skill_[a-z]+_|spell_)/,'').replaceAll('_',' ')})));
for(const [k,label] of ['Corpo a corpo','Distância','Magia','Sobrevivência','Ofício'].entries()){
  add('Grimório · '+label,Object.entries(Grimorio.actions).filter(([,v])=>v.k===k).map(([skill,v])=>({skill,name:v.id+' · '+v.name})));
}
for(const [id,label] of [['jump','Pulo'],['dash','Corrida curta'],['ride','Cavalgar'],['dodge','Esquiva'],['guard','Bloqueio'],['charge','Golpe carregado'],['aim','Tiro carregado']]){
  add(label+' · oito direções',names.map((name,i)=>({id,i,name,armored:true})), 'Heroi',72);
}
const verb={guard:'Vigiar',examine:'Examinar',tend:'Cuidar',cook:'Cozinhar',craft:'Trabalhar',read:'Ler',trade:'Negociar',listen:'Ouvir',play:'Brincar',fish:'Pescar',pray:'Rezar',deliver:'Entregar',sleep:'Dormir',greet:'Cumprimentar'};
const extras=Object.fromEntries(keys.map(k=>[k,new Set()]));
for(let day=1;day<=112;day++)for(let hour=0;hour<24;hour++)for(const key of keys){
  const state={day,hour,village:{quests:{mq_act3_05_fragment_of_life:{done:true}},flags:{thrall_name_known:true},weather:day%2?'Chuva':'Sol'}};
  const activity=RotinasCidade.presence(state,key)?.activity;
  if(activity)extras[key].add(activity);
}
const patrol=['npc_alaric','npc_hund','npc_maelor','npc_yael','npc_thalindra','npc_orlan'];
for(const key of patrol) add('Encaixe · '+GrupoCampanha.create(key).fullName,names.map((name,i)=>({key,i,name,id:'alignment'})),'Moradores',156);
const residents=keys.flatMap(key=>Array.from(new Set([P[key].work[0],P[key].after[0],...extras[key],'greet','sleep']),id=>({key,id,name:key.slice(4).replace('vaalara_wanderer_01','Andarilho')+' · '+verb[id]})));
add('Rotinas dos moradores',residents,'Moradores',108);
const jobs=['Semeadura','Rega','Colheita','Lenha','Pesca','Cuidado animal','Artesanato','Organização','Mineração'];
for(const key of keys){
  const name=GrupoCampanha.create(key).fullName;
  add(name+' · fazenda e companhia',jobs.concat('Espada','Arco','Cajado').map((name,job)=>({key,name,job})),'Moradores',108);
}
const cv=document.createElement('canvas');cv.width=1440;cv.height=900;
const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
// Ateliê isolado. Apenas o raio, a contagem e a duração da patente I entram no desenho.
const profiles=new Map();
function previewProfile(def){
  if(!profiles.has(def.id))profiles.set(def.id,Grimorio.profile({level:1,adv:{ranks:{}}},def,1,{
    modifier:()=>0,usable:()=>false,reinforced:()=>1,strike:()=>({damage:0}),powerMana:()=>0
  }));
  return profiles.get(def.id);
}
function hero(item,t,i){
  const {skill,id}=item,def=Grimorio.actions[skill],dir=Piloto.dirs[i];
  const weapon=item.weapon||(['bow','aim','bowMark','bowReleased'].includes(id)||def?.k===1||skill?.includes('ranged')?bow:id==='unarmed'?null:id==='shovel'?'weapon_tool_shovel':sword);
  const ranged=weapon&&Piloto.profile(weapon).family==='bow';
  const a={right:weapon,clock:0,worn:item.armored?{armor:'item_armor_heavy_steel',cape:'cape_5'}:{},left:id==='dual'||skill==='skill_melee_offhand_cut'?'weapon_dagger_steel':null};
  if(id==='guard'||skill?.includes('quebra_guarda'))a.worn.shield='item_shield_tower';
  const charging=id==='aim'||id==='charge',walk=['jump','walk','ride'].includes(id);
  let action=skill?PoderesVisuais.pose(skill):id;
  if(id==='outcrop')action='pick';
  if(['dual','shovel','unarmed','combo'].includes(id))action='sword';
  if(ranged&&action==='sword')action='bow';
  const recovery=Piloto.duration(ranged?'shot':action==='heavy'||charging?'heavy':'light',weapon||sword);
  const tt=skill?t:t%Math.max(1.50,recovery+.45),age=id==='combo'?t%(recovery+.06):charging?Math.max(0,tt-.64):tt;
  const input={tool:item.tool,dir,age,time:t,skill,world:true,walking:walk,distance:t*87.5,dead:id==='fall',deadTime:t,
    sentado:id==='sit'&&tt>.25&&tt<1.25,unarmed:id==='unarmed',outcrop:id==='outcrop',recovery};
  if(charging){action='released';if(tt<.64)input.charge={age:tt,bow:ranged};}
  if(id==='jump'&&tt<.7)input.jumpPhase=tt/.7;
  const turn={dodge:0,leftstep:6,rightstep:2,backstep:4,dash:0}[id];
  if(turn!=null){action='dodge';input.aim=Piloto.dirs[(i+turn)%8];input.before=dir;input.freeDash=id==='dash';}
  if(id==='combo'){input.comboStep=Math.floor(t/(recovery+.06))%3;input.finisher=input.comboStep===2;}
  if(id==='store'||id==='guard'||id==='combo'||id==='dual'||item.weapon){
    GestosEquipados.attack(a);a.clock=id==='store'?6.7+tt:tt;
  }
  if(id==='guard')input.guard=tt<1.1;
  input.action=action;
  input.pose=PersonagemAnimado.pose({...input,deadTime:input.dead?t:null,weapon,equipment:a,idleTime:t});
  if(id==='draw'){
    g.save();g.scale(42/66,42/66);g.translate(-80,-104);
    Oficina.paint(g,art['arte/personagem.png'],{...A.look(a,{dir}),action:'draw'},Math.min(15,Math.floor(tt*40)));g.restore();return;
  }
  if(id==='sit')MoveisVale.interior(g,{sprite:'chair',seat:true,x:0,y:0,facing:0});
  if(id==='sleep')MoveisVale.interior(g,{sprite:'bed',x:0,y:0,facing:0});
  if(id==='ride'){ValeSul.horse(g,0,0,t,true,dir);g.translate(0,-11);}
  const paint=ctx=>{if(!A.draw(ctx,art['arte/personagem.png'],0,0,42,a,input))throw Error(JSON.stringify(item))};
  if(id==='sleep')PlantaCabana.repousar(g,{x:0,y:-57,dt:t*1000,k:Math.min(1,t*2,(4.5-t)*2),f:0},0,0,42,paint);
  else paint(g);
  if(skill&&!testing){
    const angle=i*Math.PI/4,range=def&&Grimorio.self.has(def.id)?0:60;
    const ev={art:skill,x:0,y:0,tx:Math.cos(angle)*range/1536,ty:Math.sin(angle)*range/1024,
      scene:'cave',rank:1,kind:def?'grim':'magic',code:def?.id,dir,radius:32};
    if(!def){CombateAnimado.castArt(g,ev,age*1000,1536,1024);return}
    const profile=previewProfile(def);
    ev.radius=profile.radius;
    PoderesVisuais.drawEvent(g,ev,age*1000,1536,1024);
    for(let step=0;step<profile.count;step++){
      const ms=age*1000-Grimorio.windMs(def)-1000*Grimorio.pulseDelay(profile,step);
      if(ms<0||ms>1150)continue;
      const target=Grimorio.pulsePoint(def.id,profile,step,{x:ev.tx,y:ev.ty},1536,1024);
      PoderesVisuais.drawEvent(g,{...ev,kind:'grimPulse',step,tx:target.x,ty:target.y,radius:target.radius},ms,1536,1024);
    }
  }
}
const resident=(item,t,i)=>desenharMorador(g,art,item,t,i);
let testing=false;
// Detecta renderização vazia ou congelada sem incluir legendas, sombras ou magia externa.
window.verificarPagina=index=>{
  const results=[];
  testing=true;
  const layer=document.createElement('canvas');layer.width=192;layer.height=192;
  const sample=layer.getContext('2d',{willReadFrequently:true});
  for(const item of pages[index].items){
    const directions=item.i!=null?[item.i]:item.job<9?[1]:['sit','sleep'].includes(item.id)?[2]:[0,1,2,3,4,5,6,7];
    for(const i of directions){
      const signatures=new Set();
      const period=item.id==='alignment'?6.5:item.job!=null?2.25:item.key?H.period(item.id):item.id==='idle'?2.4:1.5;
      for(let n=0;n<24;n++){
        const t=n*period/24;
        g.clearRect(0,0,192,192);g.save();g.translate(96,124);
        if(item.key)resident(item,t,i);else hero(item,t,i);
        g.restore();
        sample.clearRect(0,0,192,192);sample.drawImage(cv,0,0,192,192,0,0,192,192);
        const pix=new Uint32Array(sample.getImageData(0,0,192,192).data.buffer);
        let hash=0,count=0;
        for(let k=0;k<pix.length;k++)if(pix[k]){
          hash=Math.imul(hash^pix[k]^k,16777619);count++;
        }
        if(count<40)throw Error('Sem corpo '+JSON.stringify({item,i,n}));
        signatures.add(hash);
      }
      results.push({name:item.name,id:item.skill||item.id||item.job,key:item.key,i,poses:signatures.size});
    }
  }
  testing=false;return results;
};
window.revisar=(index,n)=>{
  const page=pages[index],t=n/24;
  g.textAlign='left';g.fillStyle='#122625';g.fillRect(0,0,1440,900);
  g.fillStyle='#f5d496';g.font='bold 32px Georgia';g.fillText('Cindar’s Hope    /    '+page.title,26,49);
  g.fillStyle='#a8d9bf';g.font='20px Georgia';const item0=page.items[0];
  const title=item0.id==='alignment'?(t<3.3?'Vigiar':t<5.1?'Acenar':'Repousar'):'Estudo de movimento';
  const same=pages.filter(q=>q.movie===page.movie);
  g.fillText(title+'     •     '+(same.indexOf(page)+1)+' / '+same.length,1080,46);
  for(const [j,item] of page.items.entries()){
    const x=24+j%4*350,y=74+Math.floor(j/4)*272+(page.items.length<=4?247:page.items.length<=8?120:0);
    g.save();g.beginPath();g.rect(x,y,342,262);g.clip();
    g.fillStyle=(j+Math.floor(j/4))%2?'#84998a':'#657e74';g.fillRect(x,y,342,262);
    g.translate(x+(item.skill||item.job>=9?96:171),y+176);const zoom=item.id==='alignment'?3.4:item.job>=9?1.75:item.skill?1.95:item.id==='sleep'?1.73:2.35;g.scale(zoom,zoom);
    if(item.job==null&&item.id!=='sleep'){g.fillStyle='#15282360';g.beginPath();g.ellipse(0,0,11,3,0,0,7);g.fill();}
    if(item.key)resident(item,t,item.i??(item.job>=9?0:item.id==='sleep'?2:1));
    else hero(item,t,item.i??(item.skill?0:['sit','sleep'].includes(item.id)?2:1));
    g.restore();g.fillStyle='#253937';g.fillRect(x,y+212,342,50);
    g.textAlign='center';g.fillStyle='#ffe8be';g.font='bold 20px Georgia';g.fillText(String(item.name),x+171,y+244,323);
  }
  return cv.toDataURL('image/jpeg',.93).split(',')[1];
};
return pages;

})()
