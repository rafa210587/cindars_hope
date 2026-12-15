'use strict';
// Separa os primeiros 600 ms da troca do custo recorrente da cena.
function instrumentAtlas(){
  const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData;
  let reads=0;
  proto.getImageData=function(...args){reads++;return read.apply(this,args);};
  window.sampleScene=(place,variant)=>new Promise(resolve=>{
    const get=id=>document.getElementById(id);
    const choose=(id,i)=>get(id).children[i].click();
    const select=(id,i)=>{get(id).selectedIndex=i;get(id).onchange();};
    const configs=[
      [[0,0,11,0],[3,0,11,4]],
      [[2,3,21,3],[1,2,21,2]],
      [[1,1,21,0],[2,4,21,4]]
    ];
    requestAnimationFrame(start=>{
      reads=0;
      select('place',place);
      configs[variant].forEach(([season,moon,hour,weather],i)=>{
        choose('sides',i);choose('season',season);choose('moon',moon);
        select('hour',hour);select('weather',weather);
      });
      let previous=start,peak=0,warmReads=0;
      const intervals=[];
      function sample(now){
        const ms=now-previous;
        if(previous-start<600){peak=Math.max(peak,ms);warmReads=reads;}
        else intervals.push(ms);
        previous=now;
        if(now-start<2000||!intervals.length)return requestAnimationFrame(sample);
        intervals.sort((a,b)=>a-b);
        resolve({place:get('place').selectedOptions[0].text,variant,width:innerWidth,
          fps:+(1000*intervals.length/intervals.reduce((a,b)=>a+b,0)).toFixed(1),
          p95:+intervals[Math.ceil(intervals.length*.95)-1].toFixed(1),
          worst:Math.round(intervals.at(-1)),slow:intervals.filter(x=>x>25).length,
          transition:Math.round(peak),warmReads,reads:reads-warmReads});
      }
      requestAnimationFrame(sample);
    });
  });
}
module.exports=async({viewport,evaluate,click,label,until,capture,sleep,c,assert,errors})=>{
  const {server,load}=await require('./origem-fazenda.cjs')(c,until);
  try{
    await viewport(1320,900);
    const mode=process.env.PROTO_MEDIR_ATLAS;
    if(mode==='comparar'){
      await load();
      for(const area of ['praça','estrada','mina']){
        const diff=await evaluate(`(async()=>{
          const pixels=async tag=>{
            const img=new Image();img.src='evidencia/quadro-${area}-'+tag+'.png';await img.decode();
            const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;
            const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0);
            return ctx.getImageData(0,0,img.width,img.height).data;
          };
          const a=await pixels('antes'),b=await pixels('depois');
          let sum=0,max=0,above2=0;
          for(let i=0;i<a.length;i+=4){
            const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));
            max=Math.max(max,d);sum+=d;if(d>2)above2++;
          }
          return {max,above2,mean:sum*4/a.length};
        })()`);
        console.log(area,diff);
      }
      return;
    }
    if(['jogo','rota','foto','trace','entrada','andares'].includes(mode)){
      for(const [area,scene,x,y] of [['praça','town',634/1250,403/833],['estrada','town',.505,.914],['canteiros','farm',.396,.396],['mina','farm',.232,.164]]){
        if(['entrada','andares'].includes(mode)&&area!=='mina'||mode==='trace'&&!['estrada','mina'].includes(area)||mode==='foto'&&area==='canteiros')continue;
        if(mode==='foto'&&area==='praça')await c('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=((raf)=>fn=>raf(()=>fn(5400)))(requestAnimationFrame.bind(window));performance.now=()=>5400;'});
        await load();
        await evaluate(`(()=>{
          const s=Estado.novo();s.scene='${scene}';s.x=${x};s.y=${y};
          if('${mode}'==='andares'){
            const load=Estado.carregar;
            Estado.carregar=(...args)=>{const game=load(...args);if(args[0]==='teste')window.camp=game;return game;};
            s.adv.world=91;
            window.generated=[];
            const accept=Aventura.acceptPreview;
            Aventura.acceptPreview=(a,world,run,floor)=>{
              generated.push({world,run,floor:structuredClone(floor)});
              return accept(a,world,run,floor);
            };
          }
          s.intro=-1;s.tutorial=false;s.day=s.village.lastDay=49;s.hour=21;s.village.weather='Tempestade';
          Estado.salvar(s,'teste');
        })()`);
        await click('#secondary');await label('Retomar a última cópia de teste');
        await until('document.querySelector("#shade").hidden');
        await sleep(1200);
        if(mode==='foto'){assert.ok(['antes','depois'].includes(process.env.FASE));await capture('quadro-'+area+'-'+process.env.FASE,'png');continue;}
        if(mode==='rota'||mode==='trace'||['entrada','andares'].includes(mode)){
          await require('./ritmo-cenas.cjs')({area,mode,evaluate,c,sleep});
          continue;
        }
        const ms=await evaluate(`new Promise(resolve=>{
          const times=[];let prev;
          function step(now){
            if(prev)times.push(now-prev);
            prev=now;
            if(times.length<120)requestAnimationFrame(step);else resolve(times.sort((a,b)=>a-b));
          }
          requestAnimationFrame(step);
        })`);
        console.log(area,'fps',Math.round(120000/ms.reduce((a,b)=>a+b,0)),'p95',ms[113].toFixed(1),'máx',ms[119].toFixed(1));
      }
      assert.deepEqual(errors,[]);return;
    }
    const url='http://127.0.0.1:'+server.address().port+'/atlas-lunar.html';
    await c('Page.navigate',{url});
    await until('document.querySelector("#loading")?.hidden');
    await sleep(1300);
    assert.deepEqual(errors,[]);
    if(mode==='todos'||mode==='urbano'){
      await evaluate('('+instrumentAtlas+')()');
      const rows=[];
      for(const [w,h,places] of mode==='urbano'?[[1320,900,[9]],[1920,1080,[0]]]:[[1320,900,[0,1,2,3,4,5,6,7,8,9]],[1920,1080,[0,1,6]]]){
        await viewport(w,h);
        for(let variant=0;variant<3;variant++)for(const place of places){
          const row=await evaluate('sampleScene('+place+','+variant+')');
          rows.push(row);console.log(w,place,variant,row.fps,row.p95,row.worst,row.transition,row.reads);
        }
      }
      assert.deepEqual(errors,[]);
      require('node:fs').writeFileSync(require('node:path').join(__dirname,mode==='urbano'?'../evidencia/atlas-fps-urbano.json':'../evidencia/atlas-fps.json'),JSON.stringify(rows,null,2)+'\n');
      return;
    }
    if(process.env.PROTO_MEDIR_ATLAS==='1'){
      await c('Page.navigate',{url:url+'?p=1&as=0&bs=3&am=0&bm=0&ah=11&bh=11&bw=4'});
      await until('document.querySelector("#loading")?.hidden && document.querySelector("#place").value==="1"');
      await sleep(1100);
      await evaluate(`(()=>{
        const proto=CanvasRenderingContext2D.prototype,read=proto.getImageData;
        let reads=0;
        proto.getImageData=function(...args){reads++;return read.apply(this,args)};
        window.sampleAtlas=()=>new Promise(done=>{
          requestAnimationFrame(start=>{
            reads=0;let n=0;
            function step(now){
              n++;
              if(now-start<2200)return requestAnimationFrame(step);
              done({fps:Math.round(10000*n/(now-start))/10,reads,frames:n});
            }
            requestAnimationFrame(step);
          });
        });
      })()`);
      for(const [label,change] of [
        ['Semeio + Gelo com neve',''],
        ['Semeio + Gelo sem neve','document.querySelector("#weather").value=0;document.querySelector("#weather").onchange()'],
        ['Semeio + Semeio','document.querySelector("#season button").click()'],
        ['Só Semeio','document.querySelector("#compare").click()']
      ]){
        if(change)await evaluate(change);
        await sleep(350);
        console.log(label,await evaluate('sampleAtlas()'));
      }
      assert.deepEqual(errors,[]);return;
    }
    await capture('atlas-lunar');
    for(let i=0;i<10;i++){
      await click('#next');
      await click('#moon button:nth-child('+(i%5+1)+')');
      await click('#season button:nth-child('+(i%4+1)+')');
      await evaluate('for(const [id,v] of [["hour",'+(i%2?11:21)+'],["weather",'+(i%5)+']]){const f=document.getElementById(id);f.value=v;f.dispatchEvent(new Event("change"))}');
      await sleep(180);
      assert.deepEqual(errors,[]);
      assert.equal(await evaluate('document.querySelector("#place").selectedIndex'),(i+1)%10);
      if(i===0){
        await click('#moon button:nth-child(3)');
        await click('#season button:nth-child(2)');
        await sleep(650);
      }
      if(i===0||i===5)await capture('atlas-lunar-'+(i?'vale':'cultivo'));
    }
    await click('#compare');await click('#sides button');
    assert.ok(await evaluate('document.querySelector("#right").hidden'));
    await click('#compare');
    await viewport(390,844);
    await capture('atlas-lunar-celular');
    assert.ok(await evaluate('document.documentElement.scrollWidth<=innerWidth'));
    assert.deepEqual(errors,[]);
    assert.equal(await evaluate('localStorage.getItem("cindars-hope.web.v1.campanha")'),null);
    await click('.examples a:nth-of-type(2)');
    await until('document.querySelector("#loading")?.hidden && document.querySelector("#place").value==="1"');
    assert.equal(await evaluate('document.querySelector("#weather").value'),'4');
    assert.deepEqual(errors,[]);
    console.log('Atlas lunar OK');
  }finally{server.close();}
};
