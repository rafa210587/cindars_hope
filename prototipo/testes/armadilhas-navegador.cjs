'use strict';
module.exports=async function({evaluate,viewport,capture,assert,errors,load,click,until,walk}){
 if(process.env.PROTO_TRAPS==='campanha'){
   await viewport(1280,800);
   await evaluate(`(()=>{
     const s=Estado.novo();s.scene='cave';s.intro=-1;s.tutorial=false;s.hp=100;
     s.adv.world=713;s.adv.floor=11;s.adv.grace=0;
     const p=Aventura.view(s).trap;
     if(p?.kind!=='acid')throw Error('armadilha esperada');
     s.adv.visited['1-11'].enemies=[];
     s.x=p.x;s.y=p.y;
     if(!Estado.salvar(s,'campanha'))throw Error('save de controle');
   })()`);
   await load();
   await evaluate(`(()=>{
     const tick=Aventura.tick,ellipse=CanvasRenderingContext2D.prototype.ellipse;
     window.rings={count:0};
     Aventura.tick=(s,dt)=>{
       const result=tick(s,dt),p=Aventura.view(s).trap;
       if(p?.kind==='acid'&&(p.warning||p.active))rings[p.warning?'warning':'active']=[p.rx,p.ry,p.armed,s.hp];
       return result;
     };
     CanvasRenderingContext2D.prototype.ellipse=function(x,y,rx,ry,...rest){
       if(rx===47&&ry===35)rings.count++;
       return ellipse.call(this,x,y,rx,ry,...rest);
     };
   })()`);
   await click('#start');await until('window.rings.warning');
   await capture('armadilha-aviso');
   await until('window.rings.active');
   await walk('d',155);
   await capture('armadilha-acido');
   const result=await evaluate('window.rings');
   assert.deepEqual(result.warning.slice(0,2),[47,35]);
   assert.deepEqual(result.active.slice(0,2),[47,35]);
   assert.equal(result.count,0);assert(result.active[3]<result.warning[3]);
   assert.deepEqual(errors,[]);
   console.log('PASS',result);return;
 }
 await viewport(1100,535);
 const result=await evaluate(`(()=>{
   const c=document.createElement('canvas');
   c.width=1100;c.height=535;
   c.style.cssText='position:fixed;inset:0;z-index:99999;width:1100px;height:535px';
   document.body.append(c);
   const g=c.getContext('2d');
   g.fillStyle='#121820';g.fillRect(0,0,c.width,c.height);g.textAlign='center';
   g.font='bold 23px Georgia';g.fillStyle='#e7c987';g.fillText('Vaalara   ✦   Perigos da caverna',550,40);
   g.font='16px Georgia';g.fillStyle='#d9e4e7';g.fillText('Mecanismo armado  ·  Sinal de perigo  ·  Disparo ou despertar',550,71);
   let i=0;
   for(const [kind,t] of Object.entries(ArmadilhasEscolas.types)){
     const x=116+218*i++;
     g.fillStyle='#efce8d';g.font='bold 19px Georgia';g.fillText(t.name,x,110);
     for(let n=0;n<3;n++){
       const y=160+147*n;
       g.save();g.translate(x,y);g.scale(2.25,2.25);
       const trap={x:0,y:0,kind,armed:n===0,warning:n===1||kind==='stone'&&n===2,active:n===2,rx:t.rx,ry:t.ry,fraction:n===1?.5:.95};
       BiomasCaverna.trapMechanism(g,trap,0,1536,1024,1);
       g.restore();
     }
   }
   return i;
 })()`);
 assert.equal(result,5);await capture('armadilhas-escolas','png');assert.deepEqual(errors,[]);
 console.log('PASS',result);
};
