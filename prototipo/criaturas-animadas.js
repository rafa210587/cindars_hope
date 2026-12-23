/* Cada folha tem pivô fixo nos pés. Só as espécies visíveis solicitam uma textura. */
(function(){
  'use strict';
  const fichas=globalThis.FichasCriaturas||(typeof require==='function'?require('./criaturas-fichas.js'):{});
  const cache=new Map();
  const cell=80,cols=16;
  // Remove apenas a franja quase branca da borda alfa. Branco interno (dentes), tons frios
  // (neve) e brilhos coloridos ficam intactos; sprites mantêm dimensão e escala de pixels.
  function limparFranjaRGBA(source,width,height,options={}){
    const pixels=new Uint8ClampedArray(source),total=pixels.length/4;
    if(!Number.isInteger(width)||!Number.isInteger(height)||width*height!==total)return {pixels,removed:0};
    const limiteClaro=options.limiteClaro??170,limiteEscuro=options.limiteEscuro??65,
      busca=options.busca??1,limiteTonalidade=options.limiteTonalidade??14;
    let removed=0;
    for(let pass=0;pass<busca;pass++){
      // A alteração de alfa acontece só depois da varredura completa.
      const before=pixels,clear=[];
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const i=(y*width+x)*4,r=before[i],g=before[i+1],b=before[i+2],a=before[i+3];
        if(a===0||Math.min(r,g,b)<limiteClaro||Math.max(r,g,b)-Math.min(r,g,b)>limiteTonalidade)continue;
        const outward=[];let insideDark=false;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
          if(dx===0&&dy===0)continue;
          const xx=x+dx,yy=y+dy;
          if(xx<0||yy<0||xx>=width||yy>=height){outward.push([dx,dy]);continue;}
          const n=(yy*width+xx)*4;
          if(before[n+3]===0)outward.push([dx,dy]);
        }
        if(!outward.length)continue;
        for(const [dx,dy] of outward){
          for(let step=1;step<=busca;step++){
            const xx=x-dx*step,yy=y-dy*step;
            if(xx<0||yy<0||xx>=width||yy>=height)break;
            const n=(yy*width+xx)*4;
            if(before[n+3]===0){
              if(source[n+3])continue;
              break;
            }
            const nr=before[n],ng=before[n+1],nb=before[n+2],nmin=Math.min(nr,ng,nb),nmax=Math.max(nr,ng,nb);
            if(nmax<limiteEscuro){insideDark=true;break;}
            if(nmin>=limiteClaro&&nmax-nmin<=limiteTonalidade)continue;
            break;
          }
          if(insideDark)break;
        }
        // Nos bustos há resíduos muito claros nas curvas da roupa, deslocados
        // da normal da borda. Exigir apoio escuro local preserva tecidos brancos.
        if(!insideDark&&busca>1&&Math.min(r,g,b)>195){
          let support=0;
          for(let yy=Math.max(0,y-2);yy<=Math.min(height-1,y+2);yy++){
            for(let xx=Math.max(0,x-2);xx<=Math.min(width-1,x+2);xx++){
              const j=(yy*width+xx)*4;
              if(before[j+3]&&Math.max(before[j],before[j+1],before[j+2])<limiteEscuro)support++;
            }
          }
          insideDark=support>=2;
        }
        if(insideDark||options.tecidoEscuro&&Math.min(r,g,b)>115)clear.push(i);
      }
      if(!clear.length)break;
      for(const i of clear)pixels[i+3]=0;
      removed+=clear.length;
    }
    return {pixels,removed};
  }
  function limparImagem(source,options){
    if(typeof document==='undefined')return source;
    const width=source.naturalWidth||source.width,height=source.naturalHeight||source.height;
    if(!width||!height)return source;
    try{
      const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
      const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(source,0,0);
      const frame=ctx.getImageData(0,0,width,height),result=limparFranjaRGBA(frame.data,width,height,options);
      if(!result.removed)return source;
      frame.data.set(result.pixels);ctx.putImageData(frame,0,0);
      return canvas;
    }catch(_){return source;}
  }
  // Passo em pixels de mundo por ciclo, segundos por respiração, ritmo relativo da IA.
  const rhythms={
    wing:[44,1.02,1.13],beast:[48,1.65,1.12],crawler:[34,1.30,1.08],soft:[28,1.85,.78],
    hover:[48,1.64,.87],tendril:[38,1.95,.80],mantle:[46,1.8,.96],biped:[42,1.70,1]
  };
  const iso=globalThis.IsoCriaturas||(typeof require==='function'?require('./criaturas-isometricas.js'):null);
  function rhythm(type){return iso?.rhythm(type)||rhythms[fichas[type]?.[0]]||rhythms.biped;}
  function pace(type,data){
    const mass={size_tiny:1.04,size_large:.94,size_huge:.88}[data?.size]||1;
    return .81*rhythm(type)[2]*mass;
  }
  function prepare(move,boss){
    const kind=move.kind||0;
    const min=([3,5,6,7,9,10,11].includes(kind)? .68 :[1,2,8,12].includes(kind)? .49 : .38)+(boss ? .12 : 0);
    return Math.min(2,Math.max(move.windup||.5,min,/special/i.test(move.name||'')?.60:0));
  }
  const views=['right','downRight','down','downRight','right','upRight','up','upRight'];
  function direction(x,y,last){
    if(!x&&!y)return last||{dir:'down',facing:1};
    const i=(8+Math.round(Math.atan2(y,x)*4/Math.PI))%8;
    return {dir:views[i],facing:i>=3&&i<=5?-1:1};
  }
  function texture(type,pose,dir='right',facing=1,action,phase){
    const now=performance.now();
    if(!fichas[type])return null;
    if(pose){
      const approved=iso?.tile(type,pose,dir,action,phase??{facing})||globalThis.BestiarioB?.tile(type,pose,dir,action)||globalThis.ChefesAnimados?.tile(type,pose,dir)||globalThis.LoteB?.tile(type,pose,dir,facing);
      if(approved)return approved;
      const tile=globalThis.RedesenhoCriaturas?.quadro?.(type,dir,pose,facing);
      if(tile)return tile;
    }
    let slot=cache.get(type);
    if(!slot){
      // Mantém o grupo que ainda está visível. Texturas de andares antigos expiram por LRU.
      if(cache.size>=12){
        for(const [key,old] of cache){
          if(now-old.used>900){cache.delete(key);if(cache.size<12)break;}
        }
      }
      const rows=fichas[type][3]||Math.max(4,...Object.values(fichas[type][2]))+1;
      // Algumas espécies têm uma folha procedural em Canvas. O mesmo contrato de
      // dimensões/pivô permite usar as poses sem criar um caminho especial no renderer.
      if(typeof globalThis.RedesenhoCriaturas?.folha==='function'){
        try{
          const sheet=globalThis.RedesenhoCriaturas.folha(type,rows);
          const width=sheet?.naturalWidth||sheet?.width,height=sheet?.naturalHeight||sheet?.height;
          if(sheet&&width===cell*cols&&height===rows*cell){
            slot={image:sheet,valid:()=>((sheet.naturalWidth||sheet.width)===cell*cols)&&((sheet.naturalHeight||sheet.height)===rows*cell),ready:true,used:now};
            cache.set(type,slot);
            return sheet;
          }
        }catch(_){/* Uma folha indisponível mantém o carregamento da arte original. */}
      }
      if(typeof Image!=='function')return null;
      const image=new Image();
      // Versão contornada (arte-hd, mesmo tamanho) quando listada no manifesto; ?semhd usa a original.
      const original='arte/criaturas/'+type+'.webp',hd=globalThis.ArteHD;
      const usarHd=hd?.fontes?.includes(original)&&!(typeof location!=='undefined'&&/[?&]semhd/.test(location.search));
      const revision=fichas[type][3]?'poses=2':'';
      const baseUrl=original+(revision?'?'+revision:'');
      const query=[hd?.versao?'v='+encodeURIComponent(hd.versao):'',revision].filter(Boolean).join('&');
      const valid=()=>image.naturalWidth===cell*cols&&image.naturalHeight===rows*cell;
      const fallback=()=>{if(image.src.includes('arte-hd/')){slot.image=image;slot.ready=false;image.src=baseUrl;}};
      image.onerror=fallback;image.onload=()=>{
        if(!valid()){fallback();return;}
        slot.image=limparImagem(image);slot.ready=true;
      };
      image.src=usarHd?'arte-hd/'+original+(query?'?'+query:''):baseUrl;
      slot={image,valid,ready:false,used:now};cache.set(type,slot);
    }
    slot.used=now;
    return slot.ready&&slot.valid()?slot.image:null;
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=t=>t*t*(3-2*t);
  // A preparação carrega a pose até o contato; a soltura dá um pequeno apoio
  // ao quadro de contato e acelera a recuperação, sem trocar os índices da folha.
  function attackFrame(progress,start){
    const frame=Math.min(8,Math.floor(ease(clamp(progress))*9));
    return start+[0,1,2,3,4,5,5,6,7][frame];
  }
  function sequence(type,opts){
    const spec=fichas[type],beat=rhythm(type);
    if(!spec)return null;
    const {pending,release,impact,impactAge,now,clock,time,motion,moving,duration}=opts;
    const attackId=pending?.id||release?.art;
    const atk=attackId==='voidGreatsword'&&(pending?pending.follow:release?.returnSwing)?5:
      (spec[2][attackId]??iso?.phaseActions?.[type]?.[attackId]??fichas.controllerRow?.(type,attackId));
    if(pending&&atk!=null){
      const p=clamp(1-(pending.at-clock)/(pending.duration||duration||.5));
      return [atk,Math.min(7,Math.floor(ease(p)*8))];
    }
    if(release&&atk!=null){
      const p=clamp((now-release.at)/duration);
      if(type==='enemy_blackstone_wyvern'&&attackId==='action_cindershard_wyrm_special'){
        // Sustentar a boca aberta durante o jato e recuperar quando soltar as brasas.
        const k=p<.75?[8,9,10,9][Math.floor(p*16)%4]:11+Math.min(4,Math.floor((p-.75)*20));
        return [atk,k];
      }
      return atk<4?[atk,Math.min(15,Math.floor(ease(p)*16))]:[atk,attackFrame(p,8)];
    }
    if(impact)return [impact.exposed?3:2,Math.min(15,Math.floor(clamp(impactAge/270)*16))];
    if(moving){
      const length=motion.stride;
      if(iso?.trio2D?.includes(type)){
        // Distância do ciclo completo em unidades do piso, com apoio
        // alternado. A cadência acompanha o deslocamento real.
        const cycle=type==='enemy_blackstone_wyvern'?48:type==='enemy_mirror_golem'?39:34;
        return [1,Math.floor(length/cycle*16+motion.phase)%16];
      }
      return [1,Math.floor(length/beat[0]*16+motion.phase)%16];
    }
    return [0,Math.floor(time/beat[1]*16+motion.phase)%16];
  }
  function draw(ctx,tex,type,frame,facing,height){
    // As novas poses têm altura de referência própria, diferente da folha antiga.
    const k=height/(tex.bodyHeight||fichas[type][1]);
    // O ampliador compartilha seu canvas entre espécies e não retém o ID.
    if(tex.rigId||(tex.singlePose&&iso?.trio2D?.includes(type)))ctx.imageSmoothingEnabled=false;
    ctx.scale(tex.authoredSides?1:facing,1);
    const single=tex.width===cell||tex.width===160||tex.singlePose===true,side=single?tex.width:cell;
    ctx.drawImage(tex,single?0:frame[1]*cell,single?0:frame[0]*cell,side,side,Math.round(-40*k),Math.round(-67*k),Math.round(cell*k),Math.round(cell*k));
  }
  const api={pace,prepare,texture,sequence,draw,direction,limparFranjaRGBA,limparImagem};
  globalThis.CriaturasAnimadas=api;if(typeof module!=='undefined')module.exports=api;
})();
