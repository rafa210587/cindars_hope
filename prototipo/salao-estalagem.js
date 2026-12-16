// Panela-Funda. Os frequentadores são figurantes locais, sem ficha ou save.
(()=>{
  'use strict';
  const casa='House_Inn';
  const ativa=s=>s.scene==='interior'&&s.house===casa;
  function mobiliar(sala,moveis){
    const x=u=>sala.l+u,y=v=>sala.t+v;
    const achar=id=>moveis.find(p=>p.name===id);
    for(const [i,[u,v]] of [[300,122],[932,106],[885,192]].entries()){
      const mesa=achar('table_0'+(i+1));
      Object.assign(mesa,{x:x(u),y:y(v),support:{width:72,depth:28}});
      for(const lado of [-1,1]){
        const cadeira=achar('seat_0'+(2*i+(lado<0?1:2)));
        Object.assign(cadeira,{x:x(u+lado*65),y:y(v+4),lado,seat:true,height:47,support:{width:26,depth:17}});
      }
    }
    for(const [name,u,v,width,height,sprite] of [
      ['lareira',449,25,92,85,'fireplace'],['tonel',716,22,66,64,'barrel'],
      ['adega',981,21,70,62,'barrel'],['despensa',87,24,65,67,'barrel'],
      ['malas',97,183,53,38,'chest_closed'],['barris',1238,172,60,57,'barrel']
    ])moveis.push({room:'salon',name,x:x(u),y:y(v),height,sprite,supplemental:true,support:{width,depth:19}});
  }
  // A composição muda por turno. A mesma visita não troca de roupa a cada quadro.
  function turma(dia,hora,geo,reservada){
    const turno=hora<6?0:hora<11?1:hora<17?2:hora<23?3:4;
    let seed=(dia*7919+turno*101+547)>>>0;
    function sorte(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);}
    const cadeiras=geo.furniture.filter(p=>p.seat&&p!==reservada);
    const sentados=[],emPe=[],sala=geo.rectangles.find(r=>r.id==='salon');
    const roupa=sorte(6);
    function pessoa(i,x,y,lado){
      return {x,y,key:'viajante_'+turno+'_'+i,visual:{},kind:'viajante',height:50,lado,
        roupa:(roupa+i)%6,pele:sorte(4),cabelo:sorte(5),chapeu:sorte(4),barba:sorte(3)===0,fase:sorte(30)};
    }
    const n=[1,2,3,4,2][turno];
    for(let i=0;i<n;i++){
      const [p]=cadeiras.splice(sorte(cadeiras.length),1);
      sentados.push({...pessoa(i,p.x,p.y+1,-p.lado),cadeira:p});
    }
    for(const [i,[u,v]] of [[553,67],[1117,77]].entries()){
      if(i&&turno!==3)break;
      emPe.push(pessoa(n+i,sala.l+u,sala.t+v,i?1:-1));
    }
    return {turno,sentados,emPe};
  }
  const tecidos=[['#3e2036','#90314a','#cf5754'],['#152d38','#28635f','#54aa94'],
    ['#2a2347','#59417b','#a27ab2'],['#333427','#617037','#a8b94b'],
    ['#243353','#345490','#6594c0'],['#67341e','#ac5928','#e4933d']];
  const peles=[['#a25737','#ffc28b'],['#63392b','#ba7347'],['#81472b','#e49a62'],['#b67450','#ffdbac']];
  const cabelos=['#522b1a','#29202b','#a4471d','#d59a41','#a7a399'];
  const quadros=new WeakMap();
  function viajante(g,p,t){
    const frame=Math.floor(t*6+p.fase)%12;
    let cache=quadros.get(p.visual);
    if(!cache){
      const canvas=Object.assign(document.createElement('canvas'),{width:160,height:144});
      cache={canvas,ctx:canvas.getContext('2d')};quadros.set(p.visual,cache);
    }
    if(cache.frame!==frame){
      const [escuro,meio,luz]=tecidos[p.roupa], [sombra,pele]=peles[p.pele],cabelo=cabelos[p.cabelo];
      const tinta='#25191c',ouro='#f2b954';
      function rosto(c,{head}){
        c.save();c.translate(Math.round(head[0]),Math.round(head[1]));c.scale(p.lado,1);
        const r=(cor,x,y,w,h)=>{c.fillStyle=cor;c.fillRect(x,y,w,h)};
        function oval(cor,x,y,w,h){
          for(let j=-h;j<=h;j++){
            const l=Math.round(w*Math.sqrt(1-(j/(h+.25))**2));
            r(cor,x-l,y+j,2*l+1,1);
          }
        }
        oval(tinta,0,1,14,14);oval(cabelo,-1,0,13,13);
        oval(sombra,4,4,10,10);oval(pele,6,4,8,9);
        r(sombra,12,5,4,3);r(pele,12,5,4,2);
        oval(sombra,-3,6,3,3);r(pele,-5,4,4,3);
        r(tinta,7,0,6,2);r(tinta,9,3,3,5);r('#fff8d7',10,3,2,2);
        r(sombra,8,10,5,1);
        oval(cabelo,1,-6,11,5);oval(cabelo,-4,-2,5,6);
        for(let i=-11;i<=4;i+=5){
          r('#ffffff32',i,-8,3,2);r('#240e1739',i,-4,2,4);
        }
        if(p.barba){oval(cabelo,6,12,8,4);r(cabelo,0,7,3,5);r(sombra,8,10,5,1);}
        if(p.chapeu===1){
          oval(tinta,0,-11,12,9);oval(meio,0,-11,11,8);r(ouro,-11,-11,23,2);
          oval(tinta,0,-7,18,3);oval(escuro,0,-8,17,2);r(luz,1,-9,14,1);
          for(let i=0;i<11;i++)r(i<6?'#ffc76a':'#df6538',-16+(i>>1),-21+i,3,2);
        }else if(p.chapeu===2){
          oval(escuro,-1,-10,13,6);oval(meio,0,-10,12,5);
          r('#ffe2a3',-13,-9,26,2);r(escuro,-14,-7,5,15);r(luz,-13,-6,2,11);
        }else if(p.chapeu===3){
          oval(tinta,-3,-11,14,5);oval(meio,-3,-12,13,4);oval(ouro,-8,-10,2,2);
        }
        c.restore();
      }
      cache.ctx.clearRect(0,0,160,144);
      Oficina.paint(cache.ctx,null,{action:'idle',dir:p.lado>0?'right':'left',id:'weapon_sword_iron',
        carry:'back',empty:true,sentado:!!p.cadeira,farmer:true,suit:'base',portrait:rosto,
        livery:[tinta,escuro,meio,luz,'#ffe7a3']},frame);
      cache.frame=frame;
    }
    g.save();g.imageSmoothingEnabled=false;
    g.drawImage(cache.canvas,Math.round(p.x)-64,Math.round(p.y)-83,128,115);g.restore();
  }
  function tapetes(g,geo){
    g.save();
    for(const p of geo.furniture.filter(p=>p.room==='salon'&&p.name.startsWith('table_'))){
      const verde=p.name==='table_02',x=Math.round(p.x)-106,y=Math.round(p.y)-43;
      const pano=verde?'#23534a':'#712e33',borda=verde?'#487260':'#a14439';
      g.fillStyle='#28141a68';g.fillRect(x-2,y+2,216,70);
      for(let i=0;i<66;i+=5){
        g.fillStyle='#ddaf70';g.fillRect(x-5,y+i,222,2);
      }
      for(const [c,k] of [['#401b20',0],[borda,2],['#daa25a',5],[pano,7],[borda,11],[pano,13]]){
        g.fillStyle=c;g.fillRect(x+k,y+k,212-2*k,68-2*k);
      }
      g.fillStyle='#f5bf71';
      for(let i=11;i<207;i+=9)for(const j of [8,57])g.fillRect(x+i,y+j,3,2);
      for(const u of [13,198])for(let i=-4;i<=4;i++)for(const sign of [-1,1])
        g.fillRect(x+u+i,y+33+sign*(8-Math.abs(i)*2),2,3);
    }
    g.restore();
  }
  function luz(g,p,t){
    const fogo=p.name==='lareira';
    if(!fogo&&p.name!=='table_01'&&p.name!=='counter_npc_gruta')return;
    const x=p.x,y=p.y-(fogo?29:51),r=fogo?98:49;
    const halo=g.createRadialGradient(x,y,2,x,y,r);
    halo.addColorStop(0,'#ffcb61');halo.addColorStop(.4,'#ff8d1e82');halo.addColorStop(1,'#fc711500');
    g.save();g.globalAlpha=(fogo?.57:.33)+.06*Math.sin(t*6)+.035*Math.sin(t*13);
    g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2);g.restore();
  }
  const api={ativa,mobiliar,turma,viajante,tapetes,luz};
  globalThis.SalaoEstalagem=api;if(typeof module!=='undefined')module.exports=api;
})();
