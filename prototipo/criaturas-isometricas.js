// Índices locais das pranchas aprovadas. O relógio da simulação decide a soltura.
(function(){
  'use strict';
  const lots=globalThis.LotesIso||(typeof require==='function'?require('./criaturas-lotes-iso.js'):null);
  // Ciclo em px, repouso em segundos, fator de marcha, retorno simples e especial em ms.
  const profiles={
    enemy_orc_grunt:[48,2.0,.90,470,540],
    enemy_goblin_shredder:[32,1.2,1.12,235,260],
    enemy_drow_shadowblade:[43,1.5,1.09,275,310],
    enemy_thorn_archer:[37,1.7,1,290,300],
    enemy_abyssal_hound:[56,1.35,1.20,290,350],
    enemy_cave_stalker_cat:[58,1.65,1.18,320,460],
    enemy_blackstone_wyvern:[62,1.9,1.02,435,580],
    enemy_ember_scorpion:[32,1.55,.98,305,425],
    boss_vel_karaum:[54,2.4,.83,680,680],
    boss_ithryndor:[75,2.2,.95,480,705]
  };
  const ids=Object.keys(profiles),cache=new Map(),fixSheets=new Map();
  const fixOffset=1000,fixColumns=5,fixCell=128;
  // Linhas 0..4: frente; 5..9: costas. A coluna 2 é o contato.
  // "combo" seleciona uma linha distinta por etapa (0..2) da rajada/dança.
  const fixGestures={
    enemy_orc_grunt:{action_orc_grunt_melee:0,action_orc_grunt_special:1},
    enemy_goblin_shredder:{action_goblin_shredder_melee:0,action_goblin_shredder_special:'combo'},
    enemy_drow_shadowblade:{action_veilkin_skirmisher_melee:0,action_veilkin_skirmisher_special:'combo',shadowDance:'combo'},
    enemy_abyssal_hound:{action_abyssal_hound_melee:0,action_abyssal_hound_special:1},
    enemy_cave_stalker_cat:{action_cave_stalker_cat_melee:0,action_cave_stalker_cat_special:1},
    enemy_blackstone_wyvern:{action_cindershard_wyrm_melee:0,action_cindershard_wyrm_special:1,wyvernBarbedSting:2},
    enemy_ember_scorpion:{action_ember_scorpion_melee:0,action_ember_scorpion_special:1},
    boss_ithryndor:{claw:0,breath:1,pounce:2,quake:3}
  };
  const root=typeof document==='undefined'?null:document.currentScript?.src;
  const atlas=typeof Image==='undefined'?null:new Image();
  if(atlas)atlas.src=new URL('arte/isometricas.webp',root).href;
  const archer=atlas?new Image():null;
  if(archer)archer.src=new URL('arte/lotes-iso/archer.webp',root).href;
  function fixSheet(id){
    if(!root||typeof Image==='undefined'||!fixGestures[id])return null;
    if(!fixSheets.has(id)){
      const image=new Image();
      image.src=new URL('arte/lotes-iso/fix-'+id+'.webp',root).href;
      fixSheets.set(id,image);
    }
    return fixSheets.get(id);
  }
  const baseReady=atlas?Promise.all([atlas.decode(),archer.decode()]).then(()=>atlas.naturalWidth===2560&&archer.naturalWidth===640,()=>false):Promise.resolve(false);
  const fixReady=atlas?Promise.all(Object.keys(fixGestures).map(id=>{
    const image=fixSheet(id);
    return image.decode().then(()=>image.naturalWidth===fixColumns*fixCell&&image.naturalHeight===10*fixCell,()=>false);
  })).then(results=>results.every(Boolean)):Promise.resolve(false);
  // ready preserva o contrato anterior; fixReady indica se o novo lote completo carregou.
  const ready=baseReady;
  function duration(id,action){
    if(id==='enemy_blackstone_wyvern'&&action==='action_cindershard_wyrm_special')return 1250;
    const profile=profiles[id];
    if(!profile)return lots?.duration(id,action);
    if(profile)return profile[/special|shadowDance|BarbedSting|breath|quake|pounce/.test(action)?4:3];
  }
  // Início, primeiro quadro da soltura e fim de cada gesto.
  function track(i,row,action,step){
    switch(i){
      case 0:return [10,17,24];
      case 1:return step===1?[15,17,19]:step===2?[15,17,24]:[10,13,14];
      case 2:return [[10,13,14],[15,18,19],[20,21,24]][step];
      
      case 4:return row===5?[10,14,14]:[15,17,24];
      case 5:return row===5?[5,12,14]:[15,16,24];
      case 6:return row===4?[5,7,9]:[10,17,24];
      case 7:return row===4?[5,7,9]:[10,21,24];
      case 8:return [15,35,39];
      case 9:return ({claw:[5,7,9],pounce:[10,13,14],breath:[15,20,24],quake:[25,42,49]})[action];
    }
  }
  function fixIndex(id,[row,k],dir,action,phase={}){
    if(row<4)return null;
    const entry=fixGestures[id],line=entry?.[action];
    if(line==null)return null;
    const rear=dir==='up'||dir==='upRight';
    const localLine=(line==='combo'?1+Math.max(0,Math.min(2,phase.step||0)):line)+(rear?5:0);
    const p=phase.progress??(k%8)/7;
    const frame=k<8?Math.min(1,Math.floor(p*2)):2+Math.min(2,Math.floor(p*3));
    return fixOffset+localLine*fixColumns+frame;
  }
  function legacyIndex(id,[row,k],dir,action,phase={}){
    const i=ids.indexOf(id);
    if(i<0)return null;
    const rear=dir==='up'||dir==='upRight',base=i*25;
    if(i===3){
      // Folha separada. O especial segue as três solturas da simulação.
      const offset=rear?25:0;
      if(row===1)return offset+Math.floor(k*5/16);
      if(row<4)return offset+5+(row===0?Math.floor(k*5/16):k<6?3:0);
      const step=phase.step||0;
      const start=row===4?offset+10:action!=='action_thorn_archer_special'?offset+15:
        step===0?offset+20:(rear?60:50)+(step===2?5:0);
      const p=phase.progress??(k%8)/7;
      return start+(k<8?Math.min(1,Math.floor(p*2)):2+Math.min(2,Math.floor(p*3)));
    }
    const local=n=>base+n+(n>=25?25:0);
    const walk=rear?base:300+i*5;
    if(row===1){
      if(!rear&&i===8)return local(5+Math.floor(k*10/16));
      if(!rear&&phase.running&&[0,1,2,4].includes(i))return local(5+Math.floor(k*5/16));
      return walk+Math.floor(k*5/16);
    }
    if(row<4){
      if(!rear&&i===8&&phase.exposed!=null)return local(40+Math.min(9,Math.floor(phase.exposed*10)));
      if(rear)return 350+i*5;
      const rest=[22,21,10,5,15,20,5,5,10,5][i];
      // A pequena mudança de postura é mais curta ao receber um golpe.
      const shift=row===0?(k>=6&&k<11?1:0):(k<6?2:k<11?1:0);
      return local(rest+shift);
    }
    const clip=track(i,row,action,phase.step||0);
    if(!clip)return null;
    const [start,hit,end]=rear?[0,3,4]:clip;
    const p=phase.progress??(k%8)/7;
    const frame=k<8?start+Math.min(hit-start-1,Math.floor(p*(hit-start))):
      hit+Math.min(end-hit,Math.floor(p*(end-hit+1)));
    return rear?350+i*5+frame:local(frame);
  }
  function index(id,pose,dir,action,phase={}){
    return fixIndex(id,pose,dir,action,phase)??legacyIndex(id,pose,dir,action,phase);
  }
  // Sprites originais com articulação de ataque em pixels inteiros. As poses de ataque preservam
  // a escolha do contato e da recuperação feita pela simulação.
  const trio=['enemy_corrupted_orc_champion','enemy_blackstone_wyvern','enemy_mirror_golem'];
  const sheets=new Map(),poses=new Map();
  const trioReady=root&&atlas?Promise.all(trio.flatMap((id,i)=>Array.from({length:i===2?6:7},(_,row)=>{
    const im=new Image();im.src=new URL('arte/trio-cels/'+i+'-'+row+'.png',root).href;
    return im.decode().then(()=>{
      if(im.naturalWidth!==2560||im.naturalHeight!==1280)return false;
      sheets.set(id+row,im);return true;
    },()=>false);
  }))).then(r=>r.every(Boolean)):Promise.resolve(false);
  function tile(id,pose,dir,action,phase){
    const sheet=pose&&sheets.get(id+pose[0]);
    if(!sheet||api.usarArquivoAnterior)return source(id,pose,dir,action,phase);
    const side=phase?.facing<0;
    const d=dir==='up'?6:dir==='down'?2:dir==='upRight'?(side?5:7):dir==='downRight'?(side?3:1):side?4:0;
    const line=d;
    const code=id+'/'+pose[0]+'/'+pose[1]+'/'+line;
    if(!poses.has(code)){
      const cv=document.createElement('canvas');cv.width=cv.height=160;
      cv.authoredSides=true;cv.rigId=id;cv.bodyHeight=34;cv.art2d=true;cv.pixelVersion=9;
      cv.getContext('2d').drawImage(sheet,pose[1]*160,line*160,160,160,0,0,160,160);
      // Mantém a célula integral para o bestiário. No combate a chama é
      // uma camada separada, presa à boca e orientada pelo alvo do release.
      if(id===trio[1]&&pose[0]===5&&pose[1]>=8){
        const rear=d>=5,sign=side?-1:1;
        const points=pose[1]>10?[[104,113],[131,113],[131,130],[104,130]]:rear?[[86,82],[91,75],[98,64],[127,50],[129,86],[106,87],[95,84]]:
          [[82,96],[91,98],[103,99],[132,105],[132,140],[105,140],[93,117],[89,108]];
        const layer=()=>{
          const c=document.createElement('canvas');c.width=c.height=160;
          const g=c.getContext('2d');
          g.drawImage(cv,0,0);g.globalCompositeOperation='destination-out';
          g.beginPath();
          for(const [u,v] of points)g.lineTo(80+sign*(u-80),v);
          g.closePath();
          g.fill();
          c.bodyHeight=34;c.authoredSides=true;c.rigId=id;
          return c;
        };
        cv.breath={body:pose[1]<=10||(!rear&&pose[1]<=12)?layer():cv,x:sign*(rear?7:3),y:rear?-52:-36};
      }
      if(poses.size>=200)poses.delete(poses.keys().next().value);
      poses.set(code,cv);
    }
    return poses.get(code);
  }
  function source(id,pose,dir,action,phase){
    if(lots?.catalog[id])return lots.tile(id,pose,dir,action,phase);
    const fixed=fixIndex(id,pose,dir,action,phase);
    const fix=fixed==null?null:fixSheet(id);
    const hasFix=Boolean(fix?.complete&&fix.naturalWidth===fixColumns*fixCell&&fix.naturalHeight===10*fixCell);
    const sheet=hasFix?fix:id==='enemy_thorn_archer'?archer:atlas;
    if(!sheet?.complete||!sheet.naturalWidth)return null;
    const cols=hasFix?fixColumns:sheet.naturalWidth/128;
    const n=hasFix?fixed:legacyIndex(id,pose,dir,action,phase);
    if(n==null)return null;
    const key=hasFix?id+':'+n:sheet===archer?'arch'+n:n;
    if(!cache.has(key)){
      const cv=document.createElement('canvas');cv.width=cv.height=160;cv.bodyHeight=34;
      const ctx=cv.getContext('2d');
      const local=hasFix?n-fixOffset:n;
      ctx.drawImage(sheet,local%cols*128,Math.floor(local/cols)*128,128,128,16,28,128,128);
      cache.set(key,cv);
    }
    return cache.get(key);
  }
  const api={trio2D:trio,trioReady,phaseActions:lots?.phaseActions,ids,ready,fixReady,index,legacyIndex,fixIndex,fixGestures,fixOffset,loadFix:fixSheet,tile,duration,rhythm:id=>profiles[id]||lots?.rhythm(id)};
  globalThis.IsoCriaturas=api;
  if(typeof module!=='undefined')module.exports=api;
})();
