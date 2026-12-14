'use strict';
const fs=require('node:fs'),path=require('node:path');
const dir=path.join(__dirname,'../evidencia/pos-correcoes/campanha-45-r20/duelos');
module.exports=async({load,evaluate,click,until,sleep,c,record,viewport,errors})=>{
  const shots=[],physical={weapon_sword_steel:40,weapon_spear_iron:54.4,weapon_dagger_steel:27.2,unarmed:19.2,weapon_bow_basic:192};
  const bind=(fn,...xs)=>evaluate('('+fn.toString()+')('+xs.map(x=>JSON.stringify(x)).join(',')+')');
  await viewport(412,850);
  for(const [weapon,reach] of Object.entries(physical)){
    const bow=weapon==='weapon_bow_basic',separation=bow?224:100;
    const raw=await bind(function(weapon,separation,bow){
      const s=Estado.novo(),a=s.adv;s.scene='cave';s.tutorial=false;s.intro=-1;
      a.world=713;a.run=1;a.floor=1;Aventura.arrive(s);
      const f=a.visited['1-1'];let spot;
      for(let j=18;j<48&&!spot;j++)for(let i=22;i<68&&!spot;i++){
        const p={x:(i+.5)/96,y:(j+.5)/64};
        const end={x:p.x+(bow?0:separation/3072),y:p.y+(bow?separation/2048:0)};
        if(Array.from({length:15},(_,k)=>k/14).every(v=>PisoCaverna.clear(p.x+(end.x-p.x)*v,p.y+(end.y-p.y)*v,f.nodes))&&Aventura.sight(s,p,end))spot=p;
      }
      if(!spot)throw Error('Galeria de teste indisponível');Object.assign(s,spot);
      const e={id:'1-1-sentry',type:'enemy_construct_sentry',hp:500,maxHp:500,x:s.x+(bow?0:separation/3072),y:s.y+(bow?separation/2048:0),phase:1,next:a.clock+60,postureStun:a.clock+60};
      f.enemies=[e];f.trap=false;
      a.right=weapon==='unarmed'?null:weapon;if(a.right)a.durability[weapon]=80;s.bag.item_ammo_arrow_wood=10;
      let saved;const disk={getItem:()=>null,setItem:(_,v)=>saved=v};
      if(!Estado.salvar(s,'teste',disk))throw Error('Falha ao serializar o controle');return saved;
    },weapon,separation,bow);
    await evaluate('localStorage.setItem("cindars-hope.web.v1.campanha",'+JSON.stringify(raw)+')');await load();
    await bind(function(){
      const old=Aventura.tick;
      window.touch20={};
      Aventura.tick=(s,dt)=>{const e=s.adv.visited['1-1'].enemies[0],out=old(s,dt);
        touch20.s=s;touch20.e=e;
        if(e.hp<500&&!touch20.impact)touch20.impact={dist:Math.hypot((s.x-e.x)*3072,(s.y-e.y)*2048),hp:e.hp,x:s.x,y:s.y};
        return out;
      };
    });
    await click('#start');await until('!!touch20.s');await sleep(400);
    const point=await bind(function(){
      const p=touch20.e,can=document.querySelector('#world'),m=can.getContext('2d').getTransform(),box=can.getBoundingClientRect();
      return {x:box.left+(p.x*1536*m.a+m.e)*box.width/can.width,y:box.top+(p.y*1024*m.d+m.f)*box.height/can.height-4};
    });
    const perform=async()=>{
      await c('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:point.x,y:point.y}]});
      await c('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      await until('!!touch20.impact',70);
    };
    if(weapon==='weapon_sword_steel')await record('pos-correcoes/campanha-45-r20/duelos/toque-espada',perform,Infinity);
    else await perform();
    const result=await evaluate('touch20.impact');
    if(result.dist>reach+.01||result.dist<reach-6)throw Error(weapon+' · '+JSON.stringify(result));
    shots.push({weapon,initialDistance:separation,reach,impact:result});
    fs.writeFileSync(path.join(dir,'alcance-toque.json'),JSON.stringify({viewport:[412,850],shots,errors},null,2));
  }
  if(errors.length)throw Error(errors.join('; '));console.log(shots);
};
