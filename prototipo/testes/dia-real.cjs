'use strict';
const fs=require('node:fs'),path=require('node:path');
module.exports=async({base,c,evaluate,sleep,errors})=>{
 // Uma fila por sessão. Grave uma linha "número|comando|..." em in.
 // Comandos aceitam o texto do botão, tecla, +ms de pausa, shot, save e end.
 const dir=path.join(base,'..','Library','dia-real',String(Date.now()));
 fs.mkdirSync(dir,{recursive:true});
 console.log(dir);
 const file=n=>path.join(dir,n),start=Date.now(),save=(n,r)=>fs.writeFileSync(file(n),JSON.stringify(r));
 const elapsed=()=>Math.floor((Date.now()-start)/1000);
 const log=r=>fs.appendFileSync(file('log.jsonl'),JSON.stringify({t:elapsed(),...r})+'\n');
 const state=()=>evaluate(`(()=>{
 const q=id=>document.querySelector('#'+id),s=Estado.carregar('campanha'),a=s?.adv;
 const buttons=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.disabled);
 return {time:q('time').innerText,panel:q('shade').hidden?'':q('panelTitle').innerText,scene:s?.scene,day:s?.day,hp:s?.hp,energy:s?.energy,gold:s?.gold,progress:s?.clockProgress,awake:a?.awakeHours,floor:a?.floor,level:s?.level,x:s?.x,y:s?.y,kills:Object.values(a?.kills||{}).reduce((n,v)=>n+v,0),buttons:buttons.map((b,i)=>i+' '+(b.id||'')+' '+b.innerText.split('\\n')[0]),body:(q('shade').hidden?document.body:q('panelBody')).innerText.slice(0,1800)};
 })()`);
 const key=async(k,ms)=>{for(const type of ['keyDown','keyUp']){
   await c('Input.dispatchKeyEvent',{type,key:k,code:'Key'+k.toUpperCase()});
   if(type==='keyDown')await sleep(ms);
 }};
 let seen='',last=-5;
 log({start:new Date().toISOString()});
 while(elapsed()<9000){
  const line=fs.existsSync(file('in'))?fs.readFileSync(file('in'),'utf8').trim():'';
  if(line&&seen!==line){
   seen=line;
   for(const cmd of line.split('|').slice(1)){
    log({cmd});
    if(cmd==='end'){save('final.json',await evaluate("Estado.carregar('campanha')"));log({errors});return;}
    if(cmd==='shot'){
      const pic=await c('Page.captureScreenshot',{format:'jpeg',quality:75});
      fs.writeFileSync(file('foto-'+elapsed()+'.jpg'),Buffer.from(pic.data,'base64'));
    }else if(cmd==='save'){save('campanha-'+elapsed()+'.json',await evaluate("Estado.carregar('campanha')"));}
    else if(cmd.startsWith('+'))await sleep(Number(cmd.slice(1)));
    else if(/^[a-z]\d*$/.test(cmd))await key(cmd[0],Number(cmd.slice(1))||60);
    else if(cmd!=='?'){
      const ok=await evaluate(`(()=>{const bs=[...document.querySelectorAll('button')].filter(b=>b.offsetWidth&&!b.disabled),name=${JSON.stringify(cmd)},b=bs[+name]||bs.find(b=>b.id===name||b.innerText.split('\\n')[0]===name);if(!b)return false;b.click();return true})()`);
      if(!ok){log({missing:cmd});break;}
    }
    await sleep(220);
   }
   last=-5;
  }
  if(elapsed()-last>=4){
   const {buttons,body,...s}=await state();last=elapsed();
   save('out',{t:last,...s,buttons,body,errors});log(s);
  }
  await sleep(150);
 }
};
