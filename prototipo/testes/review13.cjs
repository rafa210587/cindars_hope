'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async({base,out,c,evaluate,errors,assert,viewport,until,sleep,capture,click,label,load,stored})=>{
  const dir=path.join(out,'refino-13'),mode=process.env.PROTO_REVIEW13;
  fs.mkdirSync(dir,{recursive:true});
  if(mode.startsWith('sample10'))return require('./amostra-10.cjs')({mode,c,evaluate,until,assert,errors,dir:path.join(out,'amostra-10'),gif});
  if(mode==='porteRitmo')return require('./porte-ritmo.cjs')({evaluate,assert,out,viewport});
  if(mode==='visorIso'||mode==='visorPortatil'){
    const portable=mode==='visorPortatil';
    const page=path.join(base,portable?'evidencia/lotes-iso/Bestiario.html':'bestiario-iso.html');
    await viewport(390,844);
    await c('Page.navigate',{url:portable?require('node:url').pathToFileURL(page).href:'http://127.0.0.1:8785/bestiario-iso.html'});
    await until('document.querySelectorAll("#cards canvas").length>3');
    // Cada chamada CDP tem prazo próprio. Percorra o catálogo inteiro em blocos.
    const result={n:await evaluate("document.querySelector('#species').options.length"),blanks:[],missing:[],overflow:false};
    const listed=await evaluate("Array.from(document.querySelector('#species').options,o=>o.value)");
    assert.deepEqual(listed.sort(),Object.keys(require('../aventura-dados.js').enemies).sort());
    for(let start=0;start<result.n;start+=40){
    const part=await evaluate(`(async()=>{
      const all=Array.from(document.querySelector('#species').options,o=>o.value);
      const wait=()=>new Promise(r=>requestAnimationFrame(r));
      const blanks=[];
      for(const id of all.slice(${start},${start+40})){
        if(LotesIso.catalog[id])await LotesIso.load(id).decode();else await IsoCriaturas.ready;
        const renderer=LotesIso.catalog[id]?LotesIso:IsoCriaturas;
        if(renderer.fixGestures[id]){
          const fix=renderer.loadFix(id);await fix.decode();
          if(fix.naturalWidth!==640||fix.naturalHeight!==(renderer.fixRows?.[id]||10)*128)throw Error('Dimensões incorretas '+id);
        }
        // Confere os pixels decodificados, incluindo eventual retorno à arte antiga.
        const hashes=new WeakMap();
        for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
          const seen=new Map();
          for(const {row,action} of FichasCriaturas.selectActions(id)){
            const sig=Array.from({length:16},(_,k)=>{
              const tex=renderer.tile(id,[row,k],dir,action,{facing,step:0});
              if(!tex)throw Error('Sem pose '+id+' '+action);
              if(!hashes.has(tex)){
                const px=new Uint32Array(tex.getContext('2d').getImageData(0,0,160,160).data.buffer);
                let h=0;for(const v of px)h=(Math.imul(h,31)+v)|0;
                if(!h)throw Error('Quadro vazio '+id+' '+action);
                hashes.set(tex,h);
              }
              return hashes.get(tex);
            }).join(',');
            if(seen.has(sig))throw Error('Mesmos pixels '+id+' '+seen.get(sig)+' / '+action+' '+dir);
            seen.set(sig,action);
          }
        }
        await new Promise(resolve=>{addEventListener('hashchange',resolve,{once:true});location.hash=id});
        if(id==='enemy_thorn_archer')await new Promise(r=>setTimeout(r,240));
        if(document.querySelector('#species').value!==id)throw Error(id);
        if(document.documentElement.scrollWidth>390)throw Error('Transbordamento em '+id);
        for(const button of document.querySelectorAll('#directions button')){
          button.click();await wait();
          for(const cv of document.querySelectorAll('.card canvas')){
          if(!cv.getContext('2d').getImageData(0,0,160,160).data.some(x=>x))blanks.push(id+' '+cv.parentNode.textContent);
          }
        }
      }
      return {missing:performance.getEntriesByType("resource").filter(a=>a.responseStatus>=400).map(a=>a.name.slice(0,150)),blanks,n:all.length,overflow:document.documentElement.scrollWidth>390};
    })()`);
    assert.equal(part.n,result.n);
    result.blanks.push(...part.blanks);
    result.missing.push(...part.missing);
    result.overflow ||= part.overflow;
    }
    console.log(result);assert.deepEqual(result.missing,[]);assert.deepEqual(result.blanks,[]);assert.equal(result.overflow,false);
    await click('#next');await until('document.querySelector("#species").selectedIndex===0');
    await click('#prev');await until('document.querySelector("#species").selectedIndex==='+ (result.n-1));
    await click('#step');await click('#directions button');await click('.card');
    await sleep(140);
    for(const width of [390,1280]){
      await viewport(width,840);await sleep(140);
      const shot=await c('Page.captureScreenshot',{format:'png'});
      fs.writeFileSync(path.join(out,'lotes-iso','visor-'+width+'.png'),Buffer.from(shot.data,'base64'));
    }
    await evaluate("location.hash='enemy_thorn_archer'");
    await until("document.querySelector('#species').value==='enemy_thorn_archer'");
    await click('#directions button:nth-child(2)');
    await click('.card:last-child');
    await evaluate("const p=document.querySelector('#progress');p.value=410;p.dispatchEvent(new Event('input'));true");
    await sleep(130);
    const cards=await evaluate("Array.from(document.querySelectorAll('.card'),c=>c.textContent)");
    assert.deepEqual(cards.slice(3),['Ataque próximo','Tiro simples','Salva · 3 flechas']);
    fs.writeFileSync(path.join(out,'lotes-iso','visor-arqueiro.png'),Buffer.from((await c('Page.captureScreenshot',{format:'png'})).data,'base64'));
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='visor170'){
    await viewport(390,844);
    await c('Page.navigate',{url:'http://127.0.0.1:8785/evidencia/refino-13/bestiario.html#enemy_rot_beetle'});
    await until('document.querySelectorAll("#species option").length===178');
    assert.equal(await evaluate('BestiarioB.ready'),true);
    const count=await evaluate(`(()=>{
      pause(true);
      let n=0;
      for(const id of BestiarioB.ids){
        sel.value=id;reset();
        for(let i=4;i<act.options.length;i++){act.selectedIndex=i;k=8;paint();n++}
      }
      if(document.documentElement.scrollWidth>innerWidth)throw Error('largura');
      return n;
    })()`);
    assert.equal(count,434);assert.deepEqual(errors,[]);console.log(count);return;
  }
  if(mode==='demoEscala'){
    await evaluate(`(async()=>{
      await BestiarioB.ready;
      const im=new Image();im.src='arte/personagem.png';await im.decode();
      const cv=document.createElement('canvas');cv.width=640;cv.height=224;
      const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
      window.escalaDemo=(k,png)=>{
        g.fillStyle='#27344a';g.fillRect(0,0,640,224);g.fillStyle='#182435';g.fillRect(0,177,640,47);
        g.textAlign='center';g.font='bold 15px Georgia';g.fillStyle='#ffdfa3';
        const ids=['','enemy_roost_cave_bat','enemy_glimmer_centipede','enemy_orc_grunt','enemy_blackstone_wyvern','enemy_draconic_elder'];
        const names=['Herói','Morcego','Centopeia','Orc','Wyvern','Ancião'];
        ids.forEach((id,i)=>{
          const x=[38,113,201,287,397,552][i],height=id?EscalaCriaturas.altura(id):42;
          if(!id)PersonagemAnimado.draw(g,im,x,177,42,{key:'idle/down',frame:0,dir:'down',lean:0,lift:0,turn:0,bend:0});
          else {
            const pose=[k>=16?1:0,k%16],tile=CriaturasAnimadas.texture(id,pose,'downRight',-1);
            g.save();g.translate(x,177);CriaturasAnimadas.draw(g,tile,id,pose,-1,height);g.restore();
          }
          g.fillText(names[i],x,196);g.fillText(height+' px',x,214);
        });
        if(png)return cv.toDataURL().split(',')[1];
        const p=g.getImageData(0,0,640,224).data;let s='';
        for(let j=0;j<p.length;j+=24000)s+=String.fromCharCode(...p.subarray(j,j+24000));return btoa(s);
      };
    })()`);
    const frames=[];
    for(let k=0;k<48;k++)frames.push(Buffer.from(await evaluate('escalaDemo('+k+',false)'),'base64'));
    fs.writeFileSync(path.join(dir,'escala-170.gif'),gif(frames,640,224));
    fs.writeFileSync(path.join(dir,'escala-170.png'),Buffer.from(await evaluate('escalaDemo(0,true)'),'base64'));
    for(const name of ['bestia-0','bestia-1','bestia-2','bestia-3','escala-170']){
      const n=await evaluate(`(async()=>{
        const data=await (await fetch('evidencia/refino-13/${name}.gif')).arrayBuffer();
        const gif=new ImageDecoder({data,type:'image/gif'});await gif.tracks.ready;
        const total=gif.tracks.selectedTrack.frameCount;
        for(let k=0;k<total;k++){const {image}=await gif.decode({frameIndex:k});image.close()}
        gif.close();return total;
      })()`);
      assert.equal(n,name==='escala-170'?48:112);
    }
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='northChart'){
    assert.equal(await evaluate('BestiarioB.ready'),true);
    const png=await evaluate(`(()=>{
      const cv=document.createElement('canvas');cv.width=1024;cv.height=11*67;
      const g=cv.getContext('2d');g.fillStyle='#27344a';g.fillRect(0,0,1024,737);
      BestiarioB.ids.forEach((id,i)=>{
        const im=BestiarioB.tile(id,[0,0],'up');
        g.drawImage(im,10,19,140,120,i%16*64,Math.floor(i/16)*67,64,60);
      });return cv.toDataURL().split(',')[1];
    })()`);
    fs.writeFileSync(path.join(dir,'norte.png'),Buffer.from(png,'base64'));return;
  }
  if(mode==='bestia'||mode==='bestia178'||mode==='bestiaGIF'){
    const groups=[
      ['abyssal_gatekeeper','abyssal_hound','abyssal_lurker','abyssal_riftstalker'],
      ['orc_drummer','gnome_wargolem','thorn_archer','drow_shadowblade'],
      ['blackstone_wyvern','cave_stalker_cat','draconic_elder','ember_scorpion'],
      ['frost_wisp','meteor_ooze_king','mushroom_puffball','dread_choir']
    ];
    assert.equal(await evaluate('BestiarioB.ready'),true);
    if(mode!=='bestiaGIF'){
      const all=mode==='bestia178',count=all?178:170,report=[];
      if(all)await evaluate('Promise.all([LoteB.ready,ChefesAnimados.ready]).then(()=>true)');
      for(let start=0;start<count;start+=5){
        if(all)await evaluate(`Promise.all(Object.keys(FichasCriaturas).slice(${start},${start+5}).map(async id=>{
          if(LotesIso.catalog[id])await LotesIso.load(id).decode();
          if(LotesIso.fixGestures[id])await LotesIso.loadFix(id).decode();
        })).then(()=>true)`);
        const rows=await evaluate('('+require('./audita-bestia.cjs').toString()+')('+start+','+all+')');
        report.push(...rows);
      }
      fs.writeFileSync(path.join(dir,mode+'.json'),JSON.stringify(report,null,2));
      const bad=report.filter(o=>o.edge||o.empty||o.bad);
      console.log(report.length,report.reduce((z,o)=>z+o.frames,0),bad.length,bad.slice(0,6));
      assert.equal(report.length,count);assert.equal(bad.length,0);
    }else{
      for(const [i,group] of groups.entries()){
        await evaluate('window.renderDemo=('+require('./demo-bestia.cjs').toString()+')('+JSON.stringify(group)+')');
        const frames=[];
        for(let t=0;t<112;t++){
          frames.push(Buffer.from(await evaluate('renderDemo('+t+',true)'),'base64'));
          if([18,34,72,88].includes(t))fs.writeFileSync(path.join(dir,'bestia-'+i+'-'+t+'.png'),Buffer.from(await evaluate('renderDemo('+t+',false)'),'base64'));
        }
        const bytes=gif(frames,448,400);
        fs.writeFileSync(path.join(dir,'bestia-'+i+'.gif'),bytes);
        console.log(group[0],bytes.length);
      }
    }
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='packFront'||mode==='packNorth'){
    global.window={};require('../evidencia/refino-13/previas/dados.js');
    const cards=window.fichasVisuais.slice(8),f=require('../criaturas-fichas'),a=require('../aventura');
    const back=mode==='packNorth',key=back?'norte':'frente';
    const packed=await evaluate('('+require('./atlas-bestia.cjs').toString()+')('+back+')');
    assert.equal(packed.sizes.length,170);console.log(key,packed.issues);
    const actions={};
    for(const {id} of cards)for(const act of Object.keys(f[id][2])){
      const v=a.visualMove(act);
      assert.ok(v,act);
      const label=require('../aventura-dados').enemyActions[act]?.name||act;
      const gesture=/slam|crush|bash|bump|crack|guard hit/i.test(label)?'slam':/bite/i.test(label)?'bite':
        /claw/i.test(label)?'claw':/thrust|jab|stab|lunge/i.test(label)?'thrust':
        /slash|swing|cleave|swipe|flurry|strike/i.test(label)?'slash':'';
      actions[act]=[v.kind,v.element||'physical',v.projectiles||1,gesture];
    }
    fs.writeFileSync(path.join(base,'arte','bestia-'+key+'.png'),Buffer.from(packed.png,'base64'));
    const content={sizes:packed.sizes};if(!back)Object.assign(content,{ids:cards.map(x=>x.id),actions});
    fs.writeFileSync(path.join(base,'bestia-'+key+'.js'),'globalThis.Bestia_'+key+'='+JSON.stringify(content)+';\n');
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='chefes'){
    const report=await evaluate(`(async()=>{
      if(!await ChefesAnimados.ready)throw Error('Atlas B indisponível');
      const ids=ChefesAnimados.ids,actor=CriaturasAnimadas,rows=ids.map(id=>[0,1,2,3,...new Set(Object.values(FichasCriaturas[id][2]))]);
      const canvas=document.createElement('canvas');canvas.width=480;canvas.height=420;
      const g=canvas.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
      const report=ids.map((id,i)=>{
        let edge=0,empty=0,n=0;const distinct=new Set(),issues=[];
        for(let d=0;d<8;d++){
          const a=d*Math.PI/4,{dir,facing}=actor.direction(Math.cos(a),Math.sin(a));
          for(const row of rows[i])for(let k=0;k<16;k++){
            const tile=actor.texture(id,[row,k],dir,facing);
            if(tile!==(IsoCriaturas.tile(id,[row,k],dir)||ChefesAnimados.tile(id,[row,k],dir,facing)))throw Error('fallback '+id);
            const px=new Uint32Array(tile.getContext('2d').getImageData(0,0,160,160).data.buffer);
            let h=0,count=0,clipped=false;
            for(let j=0;j<px.length;j++)if(px[j]>>>24>80){
              count++;h=Math.imul(h,31)+px[j]+j|0;
              if(j%160===0||j%160===159||j<160||j>=25440)clipped=true;
            }
            if(clipped){edge++;if(issues.length<4)issues.push([d,row,k].join('/'))}
            if(!count)empty++;n++;distinct.add(h);
          }
        }
        return {id,n,edge,empty,unique:distinct.size,issues};
      });
      window.frameB=(t,raw)=>{
        const d=t<16?2:t<80?Math.floor((t-16)/8):t<96?4:t<112?0:t<128?1:t<144?3:2;
        const a=d*Math.PI/4,{dir,facing}=actor.direction(Math.cos(a),Math.sin(a));
        g.fillStyle='#141c26';g.fillRect(0,0,480,420);
        g.font='bold 19px Georgia';g.textAlign='center';g.fillStyle='#fbe0b3';
        g.fillText(t<16?'Repouso':t<80?'Caminhada  '+['→','↘','↓','↙','←','↖','↑','↗'][d]:t<144?['Litania  ·  Lâmina  ·  Garra  ·  Feixe','Litania  ·  Disparo  ·  Sopro  ·  Feixe','Litania  ·  Magia  ·  Salto  ·  Feixe','Litania  ·  Runas  ·  Abalo  ·  Feixe'][Math.floor(t/16)-5]:'Reação ao dano',240,26);
        ids.forEach((id,i)=>{
          const x=122+236*(i%2),y=187+189*Math.floor(i/2);
          g.fillStyle='#283446';g.fillRect(x-116,y-148,232,184);
          g.fillStyle='#141f2a';g.beginPath();g.ellipse(x,y,50,6,0,0,Math.PI*2);g.fill();
          const pose=t<16?[0,t]:t<80?[1,t*2%16]:t<144?[[[5,5,5,5],[7,5,6,9],[5,6,7,4],[5,5,5,5]][i][Math.floor(t/16)-5],t%16]:[2,t%16];
          const tile=actor.texture(id,pose,dir,facing);
          g.save();g.translate(x,y);actor.draw(g,tile,id,pose,facing,[120,122,124,121][i]);g.restore();
          g.fillStyle='#ffe4b8';g.font='bold 17px Georgia';g.fillText(['Arquivista','Cindrathel','Ithryndor','Vel-Karaúm'][i],x,y+25);
        });
        if(!raw)return canvas.toDataURL().split(',')[1];
        const data=g.getImageData(0,0,480,420).data;
        let s='';for(let j=0;j<data.length;j+=24000)s+=String.fromCharCode(...data.subarray(j,j+24000));return btoa(s);
      };
      return report;
    })()`);
    console.log(JSON.stringify(report));
    for(const k of [0,32,64,88,104,120,136])fs.writeFileSync(path.join(dir,'poses-chefes','frame-'+k+'.png'),Buffer.from(await evaluate('frameB('+k+',false)'),'base64'));
    const frames=[];
    for(let k=0;k<160;k++)frames.push(Buffer.from(await evaluate('frameB('+k+',true)'),'base64'));
    fs.writeFileSync(path.join(dir,'chefes.gif'),gif(frames,480,420));
    assert.equal(await evaluate(`(async()=>{
      const data=await (await fetch('evidencia/refino-13/chefes.gif')).arrayBuffer();
      const decoder=new ImageDecoder({data,type:'image/gif'});await decoder.tracks.ready;
      const n=decoder.tracks.selectedTrack.frameCount;
      for(let i=0;i<n;i++){const {image}=await decoder.decode({frameIndex:i});image.close();}
      decoder.close();return n;
    })()`),160);
    assert.ok(report.every(x=>!x.empty&&!x.edge&&x.unique>100));
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='packBoss'){
    const data=await evaluate('('+require('./atlas-chefes.cjs').toString()+')()');
    fs.writeFileSync(path.join(dir,'poses-chefes','mapa.png'),Buffer.from(data.map,'base64'));
    if(data.atlas)fs.writeFileSync(path.join(base,'arte','chefes-b.png'),Buffer.from(data.atlas,'base64'));
    assert.deepEqual(errors,[]);return;
  }
  const batch=/^combatLote(\d+)$/.exec(mode);
  if(batch||mode==='combatIso'||mode==='combatB'||mode==='combatChefes'||mode==='combatBestia'){
    const engine=batch?'LotesIso':mode==='combatIso'?'IsoCriaturas':mode==='combatB'?'LoteB':mode==='combatBestia'?'BestiarioB':'ChefesAnimados';
    await viewport(640,720);
    const ids=mode==='combatBestia'?['enemy_abyssal_hound','enemy_orc_grunt','enemy_frost_wisp','enemy_cave_bat','enemy_glimmer_centipede','enemy_roost_cave_bat']:await evaluate(engine+'.ids');
    const selected=batch?require('../evidencia/lotes-iso/fichas-'+batch[1].padStart(2,'0')+'.json').map(f=>f.id):ids;
    if(batch)assert.ok(selected.length===4&&selected.every(id=>ids.includes(id)));
    for(const id of selected){
      await load();
      await evaluate(`(async()=>{
        if(${!!batch})await LotesIso.load('${id}').decode();
        else if(!await ${engine}.ready)throw Error('Atlas não disponível');
        const type='${id}',s=Estado.novo();s.intro=-1;s.tutorial=false;
        Aventura.preview(s,'enemies',type);
        const e=s.adv.visited[s.adv.run+'-'+s.adv.floor].enemies[0];
        s.x=e.x-.018/PisoCaverna.escala;s.y=e.y;s.adv.grace=0;e.next=s.adv.clock+.6;Estado.salvar(s,'teste');
        window.posesB=[];const frames=new WeakMap(),draw=CanvasRenderingContext2D.prototype.drawImage;
        await IsoCriaturas.ready;
        for(const renderer of new Set(${batch?'[LotesIso]':'['+engine+',IsoCriaturas]'})){
          const tile=renderer.tile;
          renderer.tile=(id,pose,...args)=>{
            const im=tile(id,pose,...args);
            if(im&&id===type)frames.set(im,pose);
            return im;
          };
        }
        CanvasRenderingContext2D.prototype.drawImage=function(im,...args){
          if(this.canvas.id==='world'&&frames.has(im))posesB.push(frames.get(im));
          return draw.call(this,im,...args);
        };
      })()`);
      await click('#secondary');await label('Retomar a última cópia de teste');
      await until('posesB.some(([r,k])=>r>=4&&k<8)');
      await until('posesB.some(([r,k])=>r>=4&&k>=8)');
      console.log(id,'preparo e contato confirmados');
      if(batch&&id==='enemy_meteor_ooze_king'){
        const indices=await evaluate(`(()=>{
          const type='enemy_meteor_ooze_king',ctx=document.createElement('canvas').getContext('2d');
          const world={x:.55,y:.55,adv:{clock:1,run:1,floor:10},scene:'cave'};
          const e={...AventuraDados.enemies[type],id:'meteor',type,x:.4,y:.4,hp:100,maxHp:100,boss:true};
          const tiles=new Map(),seen=[],draw=ctx.drawImage.bind(ctx);
          for(let n=0;n<25;n++){
            const art=Object.keys(LotesIso.phaseActions[type])[Math.floor(n/5)],k=n%5;
            tiles.set(LotesIso.tile(type,[LotesIso.phaseActions[type][art],k<2?0:8],'downRight',art,{progress:k<2?k/2:(k-2)/3+.01}),50+n);
          }
          ctx.drawImage=(im,...args)=>{if(tiles.has(im))seen.push(tiles.get(im));draw(im,...args)};
          for(const [n,art] of Object.keys(LotesIso.phaseActions[type]).entries()){
            e.meteorPhase=e.phase=[1,1,2,3,3][n];
            for(const contact of [false,true]){
              e.pending=contact?null:{id:art,at:2,duration:1,x:.55,y:.55};
              const events=contact?[{actor:e.id,kind:'release',at:1000,art,x:e.x,y:e.y,tx:.55,ty:.55}]:[];
              CombateAnimado.studyFrame(world,1000,events);
              CombateAnimado.drawEnemy(ctx,world,{},1000,e,100,110,70,1000,700,QuadrosMundo,()=>'',()=>{},()=>{});
            }
          }
          return seen;
        })()`);
        assert.deepEqual(indices,[50,52,55,57,60,62,65,67,70,72]);
        console.log('Rei meteórico · cinco gestos de fase conferidos no desenho do combate');
      }
      if(batch&&id==='enemy_ember_tick'){
        const timeline=await evaluate(`(()=>{
          const s=Estado.novo(),ctx=document.createElement('canvas').getContext('2d');
          const art='action_ember_tick_death_pop',id='enemy_ember_tick';
          const blast={art,id:'tick',x:.5,y:.5,radiusPx:32,duration:.2};
          const seen=[],draw=ctx.drawImage.bind(ctx);
          ctx.drawImage=(img,...args)=>{
            for(let n=0;n<5;n++)if(img===LotesIso.tile(id,[5,n<2?0:8],'downRight',art,{progress:n<2?n/2:(n-2)/3+.01}))seen.push(n);
            draw(img,...args);
          };
          for(const t of [0,120,200,310,410,510]){
            const events=t<200?[]:[{...blast,kind:'release',at:200,actor:'tick'}];
            CombateAnimado.studyFrame(s,t,events);
            CombateAnimado.drawGround(ctx,s,{blasts:t<200?[{...blast,remaining:(200-t)/1000}]:[]},t,160,120);
          }
          return seen;
        })()`);
        assert.deepEqual(timeline,[0,1,2,3,4]);
        console.log('Estouro do carrapato em cinco poses e desaparecimento confirmados');
      }
    }
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='loteB'){
    const report=await evaluate(`(async()=>{
      if(!await LoteB.ready)throw Error('Atlas B indisponível');
      const ids=LoteB.ids,actor=CriaturasAnimadas,rows=ids.map(id=>[0,1,2,3,...new Set(Object.values(FichasCriaturas[id][2]))]);
      const canvas=document.createElement('canvas');canvas.width=480;canvas.height=420;
      const g=canvas.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
      const report=ids.map((id,i)=>{
        let edge=0,empty=0,n=0;const distinct=new Set(),issues=[];
        for(let d=0;d<8;d++){
          const a=d*Math.PI/4,{dir,facing}=actor.direction(Math.cos(a),Math.sin(a));
          for(const row of rows[i])for(let k=0;k<16;k++){
            const tile=actor.texture(id,[row,k],dir,facing);
            if(tile!==(IsoCriaturas.tile(id,[row,k],dir)||LoteB.tile(id,[row,k],dir,facing)))throw Error('fallback '+id);
            const px=new Uint32Array(tile.getContext('2d').getImageData(0,0,80,80).data.buffer);
            let h=0,count=0,clipped=false;
            for(let j=0;j<px.length;j++)if(px[j]>>>24>80){
              count++;h=Math.imul(h,31)+px[j]+j|0;
              if(j%80===0||j%80===79||j<80||j>=6320)clipped=true;
            }
            if(clipped){edge++;if(issues.length<4)issues.push([d,row,k].join('/'))}
            if(!count)empty++;n++;distinct.add(h);
          }
        }
        return {id,n,edge,empty,unique:distinct.size,issues};
      });
      window.frameB=(t,raw)=>{
        const d=t<16?2:t<80?Math.floor((t-16)/8):t<96?4:t<112?0:t<128?1:2;
        const a=d*Math.PI/4,{dir,facing}=actor.direction(Math.cos(a),Math.sin(a));
        g.fillStyle='#141c26';g.fillRect(0,0,480,420);
        g.font='bold 19px Georgia';g.textAlign='center';g.fillStyle='#fbe0b3';
        g.fillText(t<16?'Repouso':t<80?'Caminhada  '+['→','↘','↓','↙','←','↖','↑','↗'][d]:t<96?'Ataque':t<112?'Segundo golpe e conjuração':t<128?'Habilidades especiais':'Reação ao dano',240,26);
        ids.forEach((id,i)=>{
          const x=122+236*(i%2),y=187+189*Math.floor(i/2);
          g.fillStyle='#283446';g.fillRect(x-116,y-148,232,184);
          g.fillStyle='#141f2a';g.beginPath();g.ellipse(x,y,50,6,0,0,Math.PI*2);g.fill();
          const pose=t<16?[0,t]:t<80?[1,t*2%16]:t<96?[4,t%16]:t<112?[i===3?4:5,t%16]:t<128?[rows[i].at(-1),t%16]:[2,t%16];
          const tile=actor.texture(id,pose,dir,facing);
          g.save();g.translate(x,y);actor.draw(g,tile,id,pose,facing,EscalaCriaturas.altura(id)*2.25);g.restore();
          g.fillStyle='#ffe4b8';g.font='bold 17px Georgia';g.fillText(['Ninrorin','Veilkin','Acólito do Frio','Orc Corrompido'][i],x,y+25);
        });
        if(!raw)return canvas.toDataURL().split(',')[1];
        const data=g.getImageData(0,0,480,420).data;
        let s='';for(let j=0;j<data.length;j+=24000)s+=String.fromCharCode(...data.subarray(j,j+24000));return btoa(s);
      };
      return report;
    })()`);
    console.log(JSON.stringify(report));
    for(const k of [0,32,64,88,104,120])fs.writeFileSync(path.join(dir,'poses-b','frame-'+k+'.png'),Buffer.from(await evaluate('frameB('+k+',false)'),'base64'));
    const frames=[];
    for(let k=0;k<144;k++)frames.push(Buffer.from(await evaluate('frameB('+k+',true)'),'base64'));
    fs.writeFileSync(path.join(dir,'lote-b.gif'),gif(frames,480,420));
    assert.equal(await evaluate(`(async()=>{
      const data=await (await fetch('evidencia/refino-13/lote-b.gif')).arrayBuffer();
      const decoder=new ImageDecoder({data,type:'image/gif'});await decoder.tracks.ready;
      const n=decoder.tracks.selectedTrack.frameCount;
      for(let i=0;i<n;i++){const {image}=await decoder.decode({frameIndex:i});image.close();}
      decoder.close();return n;
    })()`),144);
    assert.ok(report.every(x=>!x.empty&&!x.edge&&x.unique>100));
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='packB'){
    const image=await evaluate('('+require('./atlas-b.cjs').toString()+')()');
    fs.writeFileSync(path.join(base,'arte','lote-b.png'),Buffer.from(image,'base64'));
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='approval'){
    const ref=await evaluate(`(async()=>{
      const cv=document.createElement('canvas');cv.width=820;cv.height=236;
      const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#293444';g.fillRect(0,0,820,236);
      for(const [i,key] of ['personagem','npc_dagna','npc_renko','npc_alaric'].entries()){
        const im=new Image();im.src='arte/'+(i?'habitantes/':'')+key+'.png';await im.decode();
        if(i)g.drawImage(im,0,0,96,96,i*205+6,22,192,192);
        else PersonagemAnimado.draw(g,im,102,210,168,{key:'idle/down',frame:0,dir:'down',lean:0,lift:0,turn:0,bend:0});
      }
      return cv.toDataURL().split(',')[1];
    })()`);
    fs.writeFileSync(path.join(dir,'previas','referencia.png'),Buffer.from(ref,'base64'));
    const url='http://127.0.0.1:8785/evidencia/refino-13/previas/';
    await viewport(1180,940);await c('Page.navigate',{url});
    await until('document.querySelectorAll("#picker option").length===178');
    await until('Array.from(document.images).every(i=>i.complete&&i.naturalWidth)');
    const checked=await evaluate(`(async()=>{
      const plate=new Image();plate.src='lote-01.png';await plate.decode();
      for(const x of fichasVisuais){
        const paths=[...quadros[x.id]];
        if(x.original)paths.push('originais/'+x.id+'.png');
        for(const path of paths){const img=new Image();img.src=path;await img.decode()}
      }
      return fichasVisuais.length;
    })()`);
    await capture('refino-13/previas/revisao-desktop','png');
    const chart=await evaluate(`(async()=>{
      await Promise.all([sheets.A.decode(),sheets.B.decode(),heroes.decode()]);
      scaleChart();const c=document.createElement('canvas');c.width=1080;c.height=252;
      const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(document.querySelector('#scale'),0,0,1080,252);
      return c.toDataURL().split(',')[1];
    })()`);
    fs.writeFileSync(path.join(dir,'previas','alturas.png'),Buffer.from(chart,'base64'));
    assert.equal(await evaluate("cards.slice(0,8).every(c=>marks[c.id].decision==='approve')"),true);
    await evaluate('show(9);document.querySelector("#revise").click()');
    await c('Page.reload');await until('document.querySelector("#status")?.textContent==="Ajustes pedidos"');
    await evaluate('document.querySelector("#clear").click();show(3)');
    await viewport(390,844);
    await until('document.querySelector("#original").naturalWidth>0');
    await capture('refino-13/previas/revisao-celular','png');
    assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
    const poster=await evaluate(`(async()=>{
      const board=document.createElement('canvas');board.width=1200;board.height=1800;
      const g=board.getContext('2d');g.fillStyle='#222d40';g.fillRect(0,0,1200,1800);
      g.textAlign='center';g.font='12px Georgia';g.fillStyle='#ffdf99';
      for(let i=0;i<cards.length;i++){
        show(i);await sheets[version].decode();renderStudy();
        if($('approve').hidden||document.documentElement.scrollWidth>innerWidth)throw Error(cards[i].id);
        const px=$('study').getContext('2d').getImageData(0,0,640,640).data;
        let count=0;for(let j=3;j<px.length;j+=4)if(px[j]>100)count++;
        if(count>350000)throw Error('fundo sem transparência '+i);
        if(count<4000)throw Error('vazio '+i);
        const x=i%12*100,y=Math.floor(i/12)*120;
        g.drawImage($('study'),x,y,100,100);g.fillText((i+1)+' · '+cards[i].title,x+50,y+112,96);
      }
      return board.toDataURL().split(',')[1];
    })()`);
    fs.writeFileSync(path.join(dir,'previas','catalogo.png'),Buffer.from(poster,'base64'));
    for(let i=4;i<12;i++){
      assert.equal(await evaluate('show('+i+');document.querySelector("#approve").hidden'),false);
      assert.equal(await evaluate('document.documentElement.scrollWidth<=innerWidth'),true);
    }
    for(const [start,slug] of [[4,'chefes'],[8,'abismo']]){
    await evaluate('show('+start+')');
    const bosses=await evaluate(`(async()=>{
      await Promise.all([sheets.boss.decode(),sheets.abyss.decode(),heroes.decode()]);scaleChart();
      const cv=document.createElement('canvas');cv.width=1260;cv.height=410;
      const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
      g.drawImage(document.querySelector('#bossScale'),0,0,1260,410);
      return cv.toDataURL().split(',')[1];
    })()`);
    fs.writeFileSync(path.join(dir,'previas','escala-'+slug+'.png'),Buffer.from(bosses,'base64'));}
    assert.equal(checked,178);assert.deepEqual(errors,[]);console.log('PASS',checked);return;
  }
  if(mode==='freeze'){
    const ids=await evaluate('Object.keys(FichasCriaturas).sort()');
    const frames={};
    for(let i=0;i<ids.length;i+=8){
      Object.assign(frames,await evaluate(`(async()=>{
        const data={};
        for(const id of ${JSON.stringify(ids.slice(i,i+8))}){
          const old=new Image();old.src='arte-hd/arte/criaturas/'+id+'.webp';await old.decode();
          const cv=document.createElement('canvas');cv.width=80;cv.height=80;
          const g=cv.getContext('2d');g.drawImage(old,0,0,80,80,0,0,80,80);
          const sprite=CriaturasAnimadas.texture(id,[0,0],'downRight',1);
          if(!sprite||sprite.width!==80||!sprite.getContext('2d').getImageData(0,0,80,80).data.some(v=>v))throw Error(id);
          data[id]=[cv.toDataURL(),sprite.toDataURL()];
        }
        return data;
      })()`));
    }
    fs.writeFileSync(path.join(dir,'previas','quadros.js'),'window.quadros='+JSON.stringify(frames)+';');
    console.log(Object.keys(frames).length);assert.deepEqual(errors,[]);return;
  }
  if(mode==='duo'){
    assert.ok(await evaluate('LoteB.ready'));
    const meta=await evaluate(`(()=>{
      const cv=document.createElement('canvas');cv.width=496;cv.height=296;
      const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
      const ids=['enemy_corrupted_orc_champion','enemy_cold_cult_acolyte'];
      const verify=document.createElement('canvas');verify.width=80;verify.height=80;
      const h=verify.getContext('2d',{willReadFrequently:true});
      let checked=0;
      for(let d=0;d<8;d++){
        const angle=d*Math.PI/4,{dir,facing}=CriaturasAnimadas.direction(Math.cos(angle),Math.sin(angle));
        for(const type of ids)for(let row=0;row<7;row++)for(let k=0;k<16;k++){
          const pose=[row,k],tile=CriaturasAnimadas.texture(type,pose,dir,facing);
          h.clearRect(0,0,80,80);h.save();h.translate(40,67);CriaturasAnimadas.draw(h,tile,type,pose,facing,48);h.restore();
          const rgba=h.getImageData(0,0,80,80).data;
          let n=0,side=0;
          for(let i=0;i<6400;i++){
            const x=i%80,y=Math.floor(i/80),r=rgba[i*4],green=rgba[i*4+1],b=rgba[i*4+2];
            if(!rgba[i*4+3])continue;
            if(x===0||x===79||y===0||y===79)throw Error('Corte '+[type,d,row,k]);
            if(type===ids[0]?b>r*1.45&&b>95&&y>34&&Math.abs(x-40)>8:b>130&&green>100&&b>r*1.25){
              n++;side+=x-39.5;
            }
          }
          // Punho de pedra do lado esquerdo anatômico. No golpe pode cruzar o centro do corpo.
          if(type===ids[0]&&row<=1&&(n<4||side*([0,5,6,7].includes(d)?-1:1)<=0))throw Error('Punho '+[d,row,k,n,side]);
          if(type===ids[1]&&n<8)throw Error('Gelo '+[d,row,k,n]);
          checked++;
        }
      }
      window.duoFrame=(t,raw)=>{
        const d=t<64?Math.floor(t/8):t<80?4:t<96?0:1,a=d*Math.PI/4;
        const {dir,facing}=CriaturasAnimadas.direction(Math.cos(a),Math.sin(a));
        g.fillStyle='#141b26';g.fillRect(0,0,496,296);g.textAlign='center';
        g.fillStyle='#f4d6a6';g.font='bold 21px Georgia';
        g.fillText(t<64?'Caminhada  '+['→','↘','↓','↙','←','↖','↑','↗'][d]:t<80?'Golpe para a esquerda':t<96?'Investida e disparo de gelo':'Habilidades especiais',248,30);
        ids.forEach((type,i)=>{
          const x=i*244+5,pose=t<64?[1,t*2%16]:t<80?[4,t%16]:t<96?[i?5:4,t%16]:[6,t%16];
          g.fillStyle='#273346';g.fillRect(x,45,242,244);
          g.fillStyle='#131c29';g.beginPath();g.ellipse(x+121,230,56,8,0,0,7);g.fill();
          g.save();g.translate(x+121,230);
          CriaturasAnimadas.draw(g,CriaturasAnimadas.texture(type,pose,dir,facing),type,pose,facing,124);g.restore();
          g.fillStyle='#ffe5bc';g.font='bold 19px Georgia';g.fillText(i?'Acólito do frio':'Orc corrompido',x+121,269);
        });
        if(!raw)return cv.toDataURL().split(',')[1];
        const data=g.getImageData(0,0,496,296).data;
        let s='';for(let j=0;j<data.length;j+=24000)s+=String.fromCharCode(...data.subarray(j,j+24000));return btoa(s);
      };
      return checked;
    })()`);
    console.log('Poses conferidas',meta);
    const frames=[];
    for(let k=0;k<112;k++)frames.push(Buffer.from(await evaluate('duoFrame('+k+',true)'),'base64'));
    for(const k of [16,32,48,72,88,104])fs.writeFileSync(path.join(dir,'dupla-'+k+'.png'),Buffer.from(await evaluate('duoFrame('+k+',false)'),'base64'));
    fs.writeFileSync(path.join(dir,'dupla.gif'),gif(frames,496,296));
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='audit'||mode==='baseline'){
    const report=[],prefix=mode==='audit'?'auditoria':'antes';
    const ids=await evaluate(`(()=>{
      const ids=Object.keys(FichasCriaturas).sort();
      const c=document.createElement('canvas');c.width=80;c.height=80;
      const g=c.getContext('2d',{willReadFrequently:true});
      const page=document.createElement('canvas');page.width=1100;page.height=20*68;
      const view=page.getContext('2d');view.imageSmoothingEnabled=false;
      window.sheet=()=>page.toDataURL().split(',')[1];
      window.inspectMonster=i=>{
        const type=ids[i],family=RedesenhoCriaturas.familyOf(type),rows=[...new Set(Object.values(FichasCriaturas[type][2]))];
        const directions=[],actions=rows.map(()=>[]),split=[],y=i%20*68;
        if(y===0){view.fillStyle='#1a202b';view.fillRect(0,0,page.width,page.height);}
        view.fillStyle=i%2?'#262f3d':'#303b4b';view.fillRect(0,y,1100,67);
        view.fillStyle='#f8dcad';view.font='14px sans-serif';view.fillText(type.replace(/^enemy_/,'').replaceAll('_',' '),6,y+36,178);
        function pose(d,r,k,column){
          const a=d*Math.PI/4,{dir,facing}=CriaturasAnimadas.direction(Math.cos(a),Math.sin(a));
          const tile=CriaturasAnimadas.texture(type,[r,k],dir,facing);
          g.clearRect(0,0,80,80);g.save();g.translate(40,67);
          CriaturasAnimadas.draw(g,tile,type,[r,k],facing,FichasCriaturas[type][1]);g.restore();
          if(column!=null)view.drawImage(c,183+column*65,y+1,65,65);
          let h=0,n=0;
          const data=new Uint32Array(g.getImageData(0,0,80,80).data.buffer);
          for(let p=0;p<data.length;p++)if(data[p]){
            n++;h=Math.imul(h,31)+data[p]+p|0;
            if(p<80||p>=6320||p%80===0||p%80===79)throw Error(type+' borda '+[d,r,k]);
          }
          if(!n)throw Error(type+' vazio');
          if(r===1){
            let parts=0;
            for(let j=0;j<data.length;j++)if(data[j]){
              const stack=[j];data[j]=0;let size=0;
              while(stack.length){
                const p=stack.pop();size++;
                for(const delta of [-81,-80,-79,-1,1,79,80,81])if(data[p+delta]){data[p+delta]=0;stack.push(p+delta);}
              }
              if(size>=45)parts++;
            }
            if(parts>1)split.push(d);
          }
          return h;
        }
        for(let d=0;d<8;d++){
          directions.push([pose(d,1,3,d),pose(d,0,0),pose(d,2,6)].join('/'));
          rows.forEach((r,j)=>actions[j].push(...[4,7,8,12,15].map(k=>pose(d,r,k,d===0&&k===8&&j<3?8+j:null))));
        }
        for(let j=0;j<3;j++)pose([0,2,6][j],rows[0],8,11+j);
        return {type,family,split,views:new Set(directions).size,actions:rows.length,distinct:new Set(actions.map(a=>a.join('/'))).size,signature:directions.join(',')};
      };return ids;
    })()`);
    for(let i=0;i<ids.length;i++){
      report.push(await evaluate('inspectMonster('+i+')'));
      if(i%20===19||i===ids.length-1)fs.writeFileSync(path.join(dir,prefix+'-'+Math.floor(i/20)+'.png'),Buffer.from(await evaluate('sheet()'),'base64'));
    }
    fs.writeFileSync(path.join(dir,prefix+'.json'),JSON.stringify(report));
    console.log(report.length,'criaturas',report.filter(x=>x.views<8).length,'rumos repetidos',report.filter(x=>x.split.length).length,'partes separadas',report.filter(x=>x.distinct<x.actions).length,'ações iguais',report.length-new Set(report.map(x=>x.signature)).size,'visuais repetidos');
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='npc'){
    const ids=fs.readdirSync(path.join(base,'arte','habitantes')).filter(n=>/^npc_.*\.png$/.test(n)).map(n=>n.slice(0,-4));
    await evaluate(`(async()=>{
      const ids=${JSON.stringify(ids)},images={};
      await Promise.all(ids.map(async id=>{const im=new Image();im.src='arte/habitantes/'+id+'.png';await im.decode();images[id]=im}));
      const cv=document.createElement('canvas');cv.width=960;cv.height=1150;const g=cv.getContext('2d');
      g.fillStyle='#28313c';g.fillRect(0,0,960,1150);g.fillStyle='#fff';g.font='15px sans-serif';
      ids.forEach((id,i)=>{
        const x=i%3*320,y=Math.floor(i/3)*115;g.fillText(id.slice(4),x+10,y+111);
        [1,2,4].forEach((row,j)=>g.drawImage(images[id],0,row*96,96,96,x+j*96,y,96,96));
      });
      window.npcImages=images;
      window.testNPC=cv.toDataURL().split(',')[1];
    })()`);
    fs.writeFileSync(path.join(dir,'perfis.png'),Buffer.from(await evaluate('testNPC'),'base64'));
    await evaluate(fs.readFileSync(path.join(dir,'base','habitantes-animados.js'),'utf8').replace('globalThis.HabitantesAnimados=api','globalThis.OldNPC=api'));
    const counts=await evaluate(`(()=>{
      const cv=document.createElement('canvas');cv.width=128;cv.height=128;
      const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
      const load=name=>npcImages[name.split('/').at(-1).slice(0,-4)];
      function render(actor,key,x,y,height,i,k){
        const a=i*Math.PI/4;
        actor.draw(g,actor.body(key,'npc',{x,y,dx:Math.cos(a),dy:Math.sin(a),moving:true,distance:(k+.01)*20/15},height,k/15),load);
      }
      const counts=Object.keys(npcImages).map(key=>{
        const distinct=[];
        for(let i=0;i<8;i++){
          const frames=new Set();
          for(let k=0;k<15;k++){
            g.clearRect(0,0,128,128);render(HabitantesAnimados,key,64,110,96,i,k);
            const pixels=new Uint32Array(g.getImageData(0,0,128,128).data.buffer);
            let h=0;
            for(let j=0;j<pixels.length;j++)if(pixels[j])h=Math.imul(h,31)+pixels[j]+j|0;
            if(!h)throw Error(key+' vazio');
            frames.add(h);
          }
          distinct.push(frames.size);
        }
        return {key,distinct};
      });
      cv.width=528;cv.height=474;g.imageSmoothingEnabled=false;
      window.renderNPC=k=>{
        const i=[0,1,2,3,4,5,6,7][Math.floor(k/15)];
        g.fillStyle='#151d28';g.fillRect(0,0,528,474);g.fillStyle='#ffe1b5';g.font='bold 20px Georgia';g.textAlign='center';
        g.fillText('Antes',202,29);g.fillText('Agora',412,29);
        ['dagna','pip','renko'].forEach((name,n)=>{
          const y=39+n*145;
          g.fillStyle='#283341';g.fillRect(4,y,520,141);
          g.fillStyle='#ffe1b5';g.font='bold 18px Georgia';g.fillText(name[0].toUpperCase()+name.slice(1),54,y+59);
          g.font='24px sans-serif';g.fillText(['→','↘','↓','↙','←','↖','↑','↗'][i],54,y+93);
          [OldNPC,HabitantesAnimados].forEach((actor,j)=>{
            const angle=(k-7)*Math.PI/60;
            render(actor,'npc_'+name,202+j*210+14*Math.sin(angle),y+121-14*Math.cos(angle),116,i,k%15);
          });
        });
        const d=g.getImageData(0,0,528,474).data;
        let s='';for(let j=0;j<d.length;j+=24000)s+=String.fromCharCode(...d.subarray(j,j+24000));return btoa(s);
      };
      return counts;
    })()`);
    fs.writeFileSync(path.join(dir,'npc-poses.json'),JSON.stringify(counts,null,1));
    console.log(counts.length,'NPCs, mínimo de poses distintas',Math.min(...counts.flatMap(x=>x.distinct)));
    const frames=[];
    for(let k=0;k<120;k++)frames.push(Buffer.from(await evaluate('renderNPC('+k+')'),'base64'));
    fs.writeFileSync(path.join(dir,'moradores.gif'),gif(frames,528,474));
    assert.equal(await evaluate(`(async()=>{
      const data=await (await fetch('evidencia/refino-13/moradores.gif')).arrayBuffer();
      const d=new ImageDecoder({data,type:'image/gif'});await d.tracks.ready;
      const n=d.tracks.selectedTrack.frameCount;
      for(let i=0;i<n;i++){const {image}=await d.decode({frameIndex:i});image.close();}
      d.close();return n;
    })()`),120);
    assert.equal(counts.length,29);
    assert.ok(counts.every(x=>x.distinct.every(n=>n>=10)));
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='turn'){
    await c('Page.navigate',{url:'http://127.0.0.1:8785/evidencia/refino-13/bestiario.html'});
    await until("document.querySelectorAll('#species option').length===178");
    await evaluate(`(()=>{
      document.querySelector('#pause').click();
      const cv=document.createElement('canvas');cv.width=504;cv.height=552;
      const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
      const ids=['corrupted_orc_champion','draconic_void_wyrm','gnome_tinkerer','cold_cult_acolyte','abyssal_hound','frostshard_wisp'];
      const names=['Orc corrompido','Serpe do vazio','Gnomo inventor','Acólito do frio','Cão abissal','Espírito de gelo'];
      window.turnFrame=(t,raw)=>{
        const angle=t<64?Math.floor(t/8)*Math.PI/4:t<80?0:Math.PI/4;
        const {dir,facing}=CriaturasAnimadas.direction(Math.cos(angle),Math.sin(angle));
        g.fillStyle='#121923';g.fillRect(0,0,504,552);
        g.textAlign='center';g.fillStyle='#ffdfa8';g.font='bold 20px Georgia';
        g.fillText(t<64?'Deslocamento · '+['→','↘','↓','↙','←','↖','↑','↗'][Math.floor(t/8)]:t<80?'Ataque':t<96?'Segunda ação':'Reação ao dano',252,26);
        ids.forEach((id,i)=>{
          const type='enemy_'+id,rows=Object.values(FichasCriaturas[type][2]);
          const pose=t<64?[1,(t*2)%16]:t<80?[rows[0],t-64]:t<96?[rows.at(-1),t-80]:[2,t-96];
          const tile=CriaturasAnimadas.texture(type,pose,dir,facing),x=4+i%2*250,y=40+Math.floor(i/2)*170;
          g.fillStyle='#252e3c';g.fillRect(x,y,246,166);
          g.fillStyle='#141b27';g.beginPath();g.ellipse(x+123,y+126,46,6,0,0,Math.PI*2);g.fill();
          g.save();g.translate(x+123,y+126);CriaturasAnimadas.draw(g,tile,type,pose,facing,84);g.restore();
          g.font='bold 17px Georgia';g.fillStyle='#ebdac1';g.fillText(names[i],x+123,y+154);
        });
        if(!raw)return cv.toDataURL().split(',')[1];
        const d=g.getImageData(0,0,504,552).data;
        let s='';for(let j=0;j<d.length;j+=24000)s+=String.fromCharCode(...d.subarray(j,j+24000));
        return btoa(s);
      };
    })()`);
    const frames=[];
    for(let k=0;k<112;k++)frames.push(Buffer.from(await evaluate('turnFrame('+k+',true)'),'base64'));
    for(const k of [0,17,48,72,88])fs.writeFileSync(path.join(dir,'rumo-'+k+'.png'),Buffer.from(await evaluate('turnFrame('+k+',false)'),'base64'));
    fs.writeFileSync(path.join(dir,'direcoes.gif'),gif(frames,504,552));
    assert.equal(await evaluate(`(async()=>{
      const data=await (await fetch('direcoes.gif')).arrayBuffer();
      const decoder=new ImageDecoder({data,type:'image/gif'});await decoder.tracks.ready;
      const n=decoder.tracks.selectedTrack.frameCount;
      for(let i=0;i<n;i++){const {image}=await decoder.decode({frameIndex:i});image.close();}
      decoder.close();return n;
    })()`),112);
    assert.deepEqual(errors,[]);console.log('112 quadros decodificados');return;
  }
  if(mode==='roster'){
    const count=await evaluate(`(()=>{
      const ids=Object.keys(FichasCriaturas).sort();
      const cv=document.createElement('canvas');cv.width=1200;cv.height=Math.ceil(ids.length/8)*106;
      const g=cv.getContext('2d');g.fillStyle='#222938';g.fillRect(0,0,cv.width,cv.height);
      window.contact=()=>cv.toDataURL().split(',')[1];
      window.reviewId=i=>{
        const type=ids[i],spec=FichasCriaturas[type],rows=spec[3]||Math.max(4,...Object.values(spec[2]))+1;
        const results=[];
        for(const dir of ['right','downRight','down','upRight','up']){
          const sheet=RedesenhoCriaturas.folha(type,rows,dir),w=sheet.width;
          if(dir==='right'){
            const x=i%8*150,y=Math.floor(i/8)*106;
            g.drawImage(sheet,0,0,80,80,x+35,y+2,80,80);
            g.font='12px sans-serif';g.textAlign='center';g.fillStyle='#e6cfab';g.fillText(type.slice(6).replaceAll('_',' '),x+75,y+94,145);
          }
          const pixels=new Uint32Array(sheet.getContext('2d').getImageData(0,0,w,sheet.height).data.buffer);
          const all=new Set(),unique=[];let empty=0,border=0;
          for(let r=0;r<rows;r++){
            const poses=new Set();
            for(let k=0;k<16;k++){
              let h=0,n=0;
              for(let y=0;y<80;y++)for(let x=0,p=(r*80+y)*w+k*80;x<80;x++,p++){
                if(!pixels[p])continue;
                if(x===0||x===79||y===0||y===79)border++;
                h=Math.imul(31,h)+pixels[p]+x+y*80|0;n++;
              }
              if(!n)empty++;
              all.add(h);poses.add(h);
            }
            unique.push(poses.size);
          }
          results.push({dir,empty,border,unique,poses:all.size});
          sheet.width=0;
        }
        return {type,results};
      };return ids.length;
    })()`);
    const report=[];
    for(let i=0;i<count;i++)report.push(await evaluate('reviewId('+i+')'));
    fs.writeFileSync(path.join(dir,'catalogo.json'),JSON.stringify(report,null,1));
    fs.writeFileSync(path.join(dir,'catalogo.png'),Buffer.from(await evaluate('contact()'),'base64'));
    const failures=report.filter(t=>t.results.some(p=>p.empty||p.border||p.poses<20||p.unique[1]<4));
    console.log(count,failures.length,failures.slice(0,8).map(t=>t.type));
    assert.equal(failures.length,0);assert.deepEqual(errors,[]);return;
  }
  if(mode==='bed'){
    await evaluate(`(()=>{const s=Estado.novo();Aldeia.init(s);s.intro=-1;s.tutorial=false;s.hour=11;s.scene='farm';s.x=1006/1500;s.y=.292;s.village.farmHouseDoor=true;Estado.salvar(s,'teste')})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');await sleep(450);
    await capture('refino-13/casa-reorganizada');
    const go=async name=>{await c('Input.dispatchKeyEvent',{type:'keyDown',key:'m',code:'KeyM'});await c('Input.dispatchKeyEvent',{type:'keyUp',key:'m',code:'KeyM'});await label(name,'#panelBody .linkset button');};
    await go('Descanso');await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='bed'");
    assert.ok(await evaluate("document.querySelector('#panelBody').innerText.includes('Dormir até amanhã')"));
    await click('#close');await sleep(500);await capture('refino-13/cama');
    await go('Porta da casa');await until("document.querySelector('#near').textContent.includes('Porta da casa')",90);
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='gallery'){
    await viewport(1280,524);
    await c('Page.navigate',{url:'http://127.0.0.1:8785/evidencia/refino-13/'});
    await until('document.querySelectorAll("select option").length===30');
    await evaluate(`(()=>{const s=document.createElement('style');s.textContent='main{margin:10px auto}header,nav,p{display:none}h1{text-align:center;margin:4px 0;font-size:28px}figure{margin-top:4px}figcaption{text-align:center;color:#edc987}';document.head.append(s)})()`);
    for(const id of [8,24,25,26,27,28,29]){
      await evaluate('update('+id+')');
      await until('[...document.images].every(i=>i.complete&&i.naturalWidth>0)');
      await capture('refino-13/par-'+id);
    }
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='dialogue'){
    await viewport(412,820);
    await c('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    await evaluate(`(()=>{const s=Estado.novo();Aldeia.init(s);s.intro=-1;s.tutorial=false;s.hour=12;s.scene='interior';s.house='House_Residential_2';
      const a=HabitantesAnimados.interior(s,performance.now()/1000,Mundo.interiorGeo(s),()=>true).find(n=>n.key==='npc_renko');
      s.x=(a.x+19)/1536;s.y=(a.y+5)/1024;Estado.salvar(s,'teste')})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until("document.querySelector('#near').textContent.includes('Renko')");
    await click('#near');await capture('refino-13/encontro');
    await label('Conversar com Renko Três-Sorrisos');
    for(const [w,h] of [[412,820],[320,680],[844,390],[1280,800]]){
      await viewport(w,h);await sleep(170);
      await capture('refino-13/dialogo-'+w);
      const box=await evaluate(`(()=>{const p=document.querySelector('#panelBody'),q=p.querySelector('.talk-reply');return [p.clientWidth,p.scrollWidth,q.getBoundingClientRect().bottom,p.getBoundingClientRect().bottom]})()`);
      console.log(w,box);assert.ok(box[1]<=box[0]+1&&box[2]<=box[3]+1);
    }
    await click('.talk-reply');await until("document.querySelector('.talk-line')?.textContent.length>0");
    await click('#close');await until("document.querySelector('#shade').hidden");
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='shop'){
    for(const [house,weather] of [['Fishery','Sol'],['Fishery','Chuva'],['Bakery','Sol'],['Residential_2','Sol']]){
      await load();await evaluate(`(()=>{const s=Estado.novo();Aldeia.init(s);s.intro=-1;s.tutorial=false;s.hour=12;s.scene='interior';s.house='House_${house}';s.x=.5;s.y=.854;s.village.weather='${weather}';Estado.salvar(s,'teste')})()`);
      await click('#secondary');await label('Retomar a última cópia de teste');await sleep(680);
      await capture('refino-13/'+house+weather);
      if(house==='Fishery'){
        await c('Input.dispatchKeyEvent',{type:'keyDown',key:'w',code:'KeyW'});
        try{await until("document.querySelector('#near').textContent.includes('Balcão de pesca')",45);}
        finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key:'w',code:'KeyW'});}
        await click('#near');
        if(weather==='Chuva'){
          await until("!document.querySelector('#shade').hidden&&document.querySelector('#shade').dataset.panel==='market'",20);
          assert.equal((await stored('teste')).village.shop,'shop_sael');
        }else await until("document.querySelector('#toast').textContent.includes('Sael')",20);
      }
    }
    assert.deepEqual(errors,[]);return;
  }
  if(mode==='menus'){
    await viewport(800,668);
    await c('Page.navigate',{url:'http://127.0.0.1:8785/propostas-13.html'});
    await until('window.ready===true');
    for(let j=0;j<4;j++){
      await evaluate('show('+j+')');await capture('refino-13/opcao-'+(j+1),'png');
      assert.equal(await evaluate('[...document.querySelectorAll("article")].every(i=>i.scrollWidth<=i.clientWidth&&i.scrollHeight<=i.clientHeight)'),true);
    }
    assert.deepEqual(errors,[]);return;
  }
  const original=fs.readFileSync(path.join(dir,'base','criaturas-animadas.js'),'utf8').replace('globalThis.CriaturasAnimadas=api','globalThis.Anterior=api');
  await evaluate(original);
  await evaluate(`(async()=>{
    const ids=RedesenhoCriaturas.ids;
    const old=await Promise.all(ids.map(async type=>{
      const img=new Image();img.src='arte-hd/arte/criaturas/'+type+'.webp';await img.decode();return Anterior.limparImagem(img);
    }));
    const now=ids.map(type=>CriaturasAnimadas.texture(type));
    if(now.some(x=>!(x instanceof HTMLCanvasElement)))throw Error('Folha ausente');
    const titles=['Gnomo inventor','Orc corrompido','Espírito de gelo','Cão abissal'];
    const cv=document.createElement('canvas');cv.width=648;cv.height=660;
    const g=cv.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
    window.reviewFrame=(k,raw)=>{
      g.fillStyle='#131821';g.fillRect(0,0,648,660);g.textAlign='center';
      g.font='bold 21px Georgia';g.fillStyle='#e0c49b';g.fillText('Antes',243,34);g.fillText('Depois',489,34);
      ids.forEach((type,i)=>{
        const y=48+i*152;
        g.fillStyle=i%2?'#222938':'#293140';g.fillRect(6,y,636,147);
        g.fillStyle='#f7e4c9';g.font='bold 17px Georgia';
        titles[i].split(' ').forEach((word,j)=>g.fillText(word,76,y+64+j*22));
        const action=Object.keys(FichasCriaturas[type][2])[0],t=k/12;
        const opts={time:t,motion:{phase:0,stride:t*42},moving:k>=12&&k<28,clock:t,now:t*1000,
          pending:k>=28&&k<38?{at:38/12,duration:10/12,id:action}:null,
          release:k>=38&&k<46?{at:38000/12,art:action}:null,duration:8000/12,
          impact:k>=46&&k<51?{}:null,impactAge:(k-46)*54};
        for(const [col,actor] of [Anterior,CriaturasAnimadas].entries()){
          const tex=col?now[i]:old[i],frame=actor.sequence(type,opts);
          const x=240+col*246;
          g.fillStyle='#171e2b';g.beginPath();g.ellipse(x,y+126,46,6,0,0,Math.PI*2);g.fill();
          g.save();g.translate(x,y+126);actor.draw(g,tex,type,frame,1,96);g.restore();
          g.save();g.translate(x+102,y+124);actor.draw(g,tex,type,frame,1,EscalaCriaturas.altura(type));g.restore();
        }
      });
      if(!raw)return cv.toDataURL().split(',')[1];
      const data=g.getImageData(0,0,cv.width,cv.height).data;
      let str='';for(let j=0;j<data.length;j+=24000)str+=String.fromCharCode(...data.subarray(j,j+24000));
      return btoa(str);
    };
    return now.map((t,i)=>{
      const data=t.getContext('2d').getImageData(0,0,t.width,t.height).data;
      const unique=new Set();let clipped=0;
      for(let y=0;y<t.height;y+=80)for(let x=0;x<t.width;x+=80){
        let hash=17,n=0;
        for(let j=0;j<80;j++)for(let k=0;k<80;k++){
          const p=((y+j)*t.width+x+k)*4;
          if(data[p+3]){
            if(!j||!k||k===79||j===79)clipped++;
            hash=Math.imul(hash,31)+data[p]+k*256+j*65536;n++;
          }
        }
        if(!n)throw Error('Pose vazia '+ids[i]);
        unique.add(hash);
      }
      if(unique.size<20||clipped)throw Error(ids[i]+' · poses '+unique.size+' · borda '+clipped);
      return [ids[i],t.width,t.height,unique.size,EscalaCriaturas.altura(ids[i])];
    });
  })()`).then(console.log);
  fs.writeFileSync(path.join(dir,'criaturas.png'),Buffer.from(await evaluate('reviewFrame(0,false)'),'base64'));
  if(mode==='anim'){
    const frames=[];
    for(let k=0;k<54;k++)frames.push(Buffer.from(await evaluate('reviewFrame('+k+',true)'),'base64'));
    fs.writeFileSync(path.join(dir,'criaturas.gif'),gif(frames,648,660));
    const total=await evaluate(`(async()=>{
      const data=await (await fetch('evidencia/refino-13/criaturas.gif')).arrayBuffer();
      const gif=new ImageDecoder({data,type:'image/gif'});await gif.tracks.ready;
      const n=gif.tracks.selectedTrack.frameCount;
      for(let i=0;i<n;i++){const {image}=await gif.decode({frameIndex:i});image.close();}
      gif.close();return n;
    })()`);
    assert.equal(total,54);console.log('GIF decodificado',total);
  }
  assert.deepEqual(errors,[]);
};
// Paleta compartilhada pelos quadros. Reduz a oscilação de cores entre poses.
function gif(frames,w,h,palette,delta=false){
  const hist=new Map(),rgb=(b,i)=>b[i]*65536+b[i+1]*256+b[i+2];
  for(const b of frames)for(let i=0;i<b.length;i+=4){const key=rgb(b,i);hist.set(key,(hist.get(key)||0)+1);}
  const colors=palette?palette(hist):[...hist.keys()].sort((a,b)=>hist.get(b)-hist.get(a)).slice(0,256);
  while(colors.length<256)colors.push(0);
  const opaque=delta?colors.slice(0,255):colors;
  const index=new Map(opaque.map((c,i)=>[c,i]));
  for(const key of hist.keys())if(!index.has(key)){
    let min=Infinity,n=0;
    opaque.forEach((c,i)=>{const d=((key>>16)-(c>>16))**2+((key>>8&255)-(c>>8&255))**2+((key&255)-(c&255))**2;if(d<min){min=d;n=i;}});
    index.set(key,n);
  }
  const le=n=>[n&255,n>>8],bytes=s=>[...Buffer.from(s)];
  const out=[...bytes('GIF89a'),...le(w),...le(h),247,0,0,...colors.flatMap(c=>[c>>16,c>>8&255,c&255]),33,255,11,...bytes('NETSCAPE2.0'),3,1,0,0,0];
  for(const [j,b] of frames.entries()){
    const old=delta&&j?frames[j-1]:null;
    const colorAt=i=>old&&rgb(old,i)===rgb(b,i)?255:index.get(rgb(b,i));
    out.push(33,249,4,old?5:4,j%3===0?9:8,0,old?255:0,0,44,0,0,0,0,...le(w),...le(h),0,8);
    const arr=[];let dict=new Map(),next=258,bits=9,acc=0,nb=0;
    function put(v){acc|=v<<nb;nb+=bits;while(nb>=8){arr.push(acc&255);acc>>>=8;nb-=8;}}
    put(256);let prev=colorAt(0);
    for(let i=4;i<b.length;i+=4){
      const n=colorAt(i),key=prev*256+n;
      if(dict.has(key)){prev=dict.get(key);continue;}
      put(prev);if(next===1<<bits&&bits<12)bits++;
      if(next<4096)dict.set(key,next++);else{put(256);bits=9;next=258;dict.clear();}
      prev=n;
    }
    put(prev);if(next===1<<bits&&bits<12)bits++;put(257);if(nb)arr.push(acc&255);
    for(let i=0;i<arr.length;i+=255){const block=arr.slice(i,i+255);out.push(block.length,...block);}
    out.push(0);
  }
  out.push(59);return Buffer.from(out);
}
