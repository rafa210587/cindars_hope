'use strict';
module.exports=async({load,evaluate,click,label,until,sleep,assert,errors,capture,viewport,press})=>{
 await viewport(1260,960);await load();
 await evaluate(`(()=>{
   const s=Estado.novo();s.tutorial=false;s.intro=-1;Aventura.preset(s,'av-cave');
   const a=s.adv;a.grace=1000;
   a.right='weapon_hammer_iron';a.durability[a.right]=100;
   const d=Grimorio.catalog.C10;a.ranks[d.storage]=3;
   Aventura.act(s,'av:equipSkill:0:'+d.action);Estado.salvar(s,'teste');
   const resume=Estado.carregar;
   Estado.carregar=(...args)=>{const v=resume(...args);if(args[0]==='teste')window.demo=v;return v};
   const paint=Oficina.paint;window.forms=[];
   Oficina.paint=(g,img,opt,...rest)=>{
     if(opt.form)forms.push([opt.form.id,opt.form.rank,rest[0]]);
     return paint(g,img,opt,...rest);
   };
 })()`);
 await click('#secondary');await label('Retomar a última cópia de teste');
 await until('window.demo&&!document.querySelector(".ro-bar").hidden');
 await sleep(320);await press('1','Digit1');await sleep(640);
 const frames=await evaluate('forms');
 if(!frames.length)console.log(await evaluate('[demo.adv.right,demo.adv.slots,Aventura.effects(demo).map(e=>[e.actor,e.kind,e.art,e.rank]),document.body.innerText.slice(-260)]'),errors);
 assert.ok(frames.filter(([id,r])=>id==='C10'&&r===3).length>3);
 for(const [code,weapon,rank] of [['C06','dagger_copper',2],['D21','bow_basic',3]]){
   await evaluate(`(()=>{
     const a=demo.adv,d=Grimorio.catalog['${code}'];
     a.right='weapon_${weapon}';a.durability[a.right]=100;a.ranks[d.storage]=${rank};
     demo.energy=100;demo.mana=100;demo.bag.item_ammo_arrow_wood=20;
     Aventura.act(demo,'av:equipSkill:0:'+d.action);
   })()`);
   await press('1','Digit1');await sleep(680);
   const seen=await evaluate('forms');
   assert.ok(seen.filter(([id,r])=>id===code&&r===rank).length>3,code+' · '+JSON.stringify(seen.slice(-2)));
 }
 await press('u','KeyU');
 await until('document.querySelector("#grimorio")?.contentWindow?.GestosEquipados?.technique!=null');
 await sleep(450);
 await evaluate(`(async()=>{
   const w=document.querySelector('#grimorio').contentWindow;
   for(const d of Object.values(w.Grimorio.actions).filter(d=>d.k<2)){
     w.selectSkill(d.id);w.compare(3);w.paint();
   }
   const image=new Image();image.src='arte/personagem.png';await image.decode();
   const canvas=document.createElement('canvas');canvas.width=1260;canvas.height=960;
   canvas.style='position:fixed;inset:0;z-index:999999;width:1260px;height:960px';document.body.append(canvas);
   const g=canvas.getContext('2d');g.fillStyle='#181525';g.fillRect(0,0,1260,960);
   g.imageSmoothingEnabled=false;g.textAlign='center';g.font='bold 18px Georgia';
   for(let i=0;i<3;i++){
     g.fillStyle='#ffdc9a';g.fillText('Patente '+['I','II','III'][i],330+i*368,28);
     for(let j=0;j<3;j++){
       g.fillStyle='#ddccbc';g.font='14px Georgia';g.fillText(['Preparo','Contato','Retorno'][j],213+i*368+j*117,52);
     }
     g.font='bold 18px Georgia';
   }
   ['C01','C06','C10','C13','D08','D21'].forEach((code,i)=>{
     const d=Grimorio.catalog[code],wind=Grimorio.windMs(d)/1000;
     const y=62+i*149;g.fillStyle='#fff1ca';g.fillText(d.name,78,y+75,150);
     for(let rank=1;rank<=3;rank++){
       const x=155+368*(rank-1);
       g.fillStyle=(rank+i)%2?'#2c293a':'#252234';g.fillRect(x,y,360,146);
       [wind*(d.k?.36:.58),wind*(d.k?.55:1),wind*(d.k?.55:1)+.105].forEach((age,j)=>{
         const opt={id:'weapon_'+(d.k?'bow_steel':d.school==='heavy'?'hammer_steel':code==='C06'?'dagger_steel':'sword_steel'),suit:'mail',dir:'right'};
         const frame=GestosEquipados.technique(opt,d,rank,age);
         g.save();g.translate(x+48+117*j,y+124-Math.round(opt.lift));g.scale(1.18,1.18);g.translate(-80,-104);
         Oficina.paint(g,image,opt,frame);g.restore();
       });
     }
   });
 })()`);
 await capture('movimentos-marciais','png');assert.deepEqual(errors,[]);
};
