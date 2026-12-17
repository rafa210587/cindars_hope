// Panela-Funda. Os frequentadores são figurantes locais, sem ficha ou save.
(()=>{
  'use strict';
  const casa='House_Inn';
  const ativa=s=>s.scene==='interior'&&s.house===casa;
  function mobiliar(sala,moveis){
    const x=u=>sala.l+u,y=v=>sala.t+v;
    // Duas alas deixam passagem entre a porta da rua e os banhos.
    // A mesa de Orlan permanece à esquerda do balcão de atendimento.
    function peca(tipo,id,sprite){
      const name=tipo+'_'+String(id).padStart(2,'0');
      const atual=moveis.find(p=>p.name===name);
      if(atual)return atual;
      const extra={name,room:sala.id,sprite,supplemental:true};
      moveis.push(extra);
      return extra;
    }
    const mesas=[[316,102],[772,106],[723,192],[111,102],[218,192]];
    for(const [i,[u,v]] of mesas.entries()){
      const mesa=peca('table',i+1,'table');
      Object.assign(mesa,{x:x(u),y:y(v),height:32,support:{width:72,depth:28},
        fixture:mesa.fixture||{type:'innTable',width:64,height:32,depth:18}});
      for(const lado of [-1,1]){
        const cadeira=peca('seat',2*i+(lado<0?1:2),'chair');
        Object.assign(cadeira,{x:x(u+lado*65),y:y(v+4),lado,seat:true,height:47,support:{width:26,depth:17}});
      }
    }
    for(const [name,u,v,width,height,sprite] of [
      ['lareira',380,25,92,85,'fireplace'],['tonel',607,22,66,64,'barrel'],
      ['adega',813,21,70,62,'barrel'],['despensa',87,24,65,67,'barrel'],
      ['malas',97,183,53,38,'chest_closed'],['barris',1028,172,60,57,'barrel']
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
    for(const [i,[u,v]] of [[460,67],[937,77]].entries()){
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
      const verde=p.name==='table_02'||p.name==='table_04',x=Math.round(p.x)-90,y=Math.round(p.y)-43;
      const pano=verde?'#23534a':'#712e33',borda=verde?'#487260':'#a14439';
      g.fillStyle='#28141a68';g.fillRect(x-2,y+2,184,70);
      for(let i=0;i<66;i+=5){
        g.fillStyle='#ddaf70';g.fillRect(x-5,y+i,190,2);
      }
      for(const [c,k] of [['#401b20',0],[borda,2],['#daa25a',5],[pano,7],[borda,11],[pano,13]]){
        g.fillStyle=c;g.fillRect(x+k,y+k,180-2*k,68-2*k);
      }
      g.fillStyle='#f5bf71';
      for(let i=11;i<175;i+=9)for(const j of [8,57])g.fillRect(x+i,y+j,3,2);
      for(const u of [13,166])for(let i=-4;i<=4;i++)for(const sign of [-1,1])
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
  // Marcenaria da Panela-Funda. Frente baixa para ver quem atende e o livro de hóspedes.
  function oficina(g,x,y){
    g.save();g.translate(Math.round(x),Math.round(y));
    const esc='#24131a',metal='#8b4b21',ouro='#f5b953';
    const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
    function painel(x,y,w,h,c,b){
      r(esc,x-1,y-1,w+2,h+2);r(c,x,y,w,h);
      r(b,x,y,w,2);r(b,x,y,1,h);r('#1e101576',x+w-2,y+2,2,h-2);r('#1e101566',x,y+h-2,w,2);
    }
    function madeira(x,y,w,h){
      painel(x,y,w,h,'#884021','#e89849');
      for(let i=0;i<w-8;i+=9)r(i%2?'#ae612e':'#67301e',x+i+3,y+3+(i%5),5,h>10?3:1);
    }
    function garrafa(x,y,i){
      const [c,b]=[['#234d41','#91be73'],['#762637','#ea8455'],['#8c461a','#f8bc41'],['#294562','#6cc3c1']][i%4];
      const h=8+(i%3)*2;
      painel(x-3,y-h,7,h,c,b);r(esc,x-2,y-h-5,5,5);r(c,x-1,y-h-4,3,5);r(ouro,x-2,y-h-6,5,2);
      r('#f9dea3',x-2,y-6,5,3);r('#fffee9',x-2,y-h+2,1,2);
    }
    function fogo(x,y){
      const halo=g.createRadialGradient(x,y,1,x,y,45);
      halo.addColorStop(0,'#ffbb52a8');halo.addColorStop(1,'#ee6d1300');r(halo,x-45,y-45,90,90);
      painel(x-4,y-7,9,14,'#f18b2f','#ffcf63');r('#fff5ab',x-2,y-5,5,9);
      painel(x-7,y-10,15,4,metal,ouro);painel(x-6,y+6,13,4,metal,ouro);
      r(esc,x-3,y-14,7,4);r(ouro,x-1,y-14,3,3);
    }
    return {r,painel,madeira,garrafa,fogo,esc,metal,ouro};
  }
  function recepcao(g,p,t){
    const {r,painel,madeira,garrafa,fogo,esc,metal,ouro}=oficina(g,p.x,p.y);
    r('#160f1466',-49,-5,98,9);
    painel(-43,-24,86,24,'#532118','#b4662c');
    for(let i=-39;i<=33;i+=8)painel(i,-22,7,20,i%3?'#8a4326':'#a45629','#c37a38');
    for(const x of [-43,31]){
      madeira(x,-27,12,29);
      for(const y of [-19,-5]){painel(x-1,y,14,5,metal,ouro);r('#fff1aa',x+2,y+1,2,2);}
    }
    for(const y of [-34,-28])madeira(-47,y,94,6);
    r('#feb854',-46,-23,92,1);
    for(let j=-8;j<=8;j++){
      const h=9-Math.abs(j);r(esc,j,-11-h,1,h*2);r(ouro,j,-10-h,1,Math.max(0,h*2-2));
    }
    r('#7c2230',-4,-15,9,9);r('#ffde77',-1,-14,3,7);r('#ffde77',-3,-12,7,3);
    garrafa(-37,-30,0);garrafa(-29,-29,2);
    painel(-22,-36,7,8,'#995125',ouro);r('#fff0c3',-23,-38,9,3);
    // Registro aberto com lombada, linhas de tinta e tinteiro.
    painel(-12,-35,26,11,'#782634','#bd6330');
    for(const x of [-11,2]){
      r('#e2bd80',x,-35,12,9);r('#fff0bd',x,-36,11,8);
      for(let j=0;j<3;j++)r('#995c39',x+1,-35+2*j,8-j,1);
    }
    painel(18,-34,6,6,'#362331','#937483');
    for(let i=0;i<12;i++)r(i<5?'#ffe0a0':'#f6f2ce',20+Math.floor(i*.5),-34-i,i<4?1:3,1);
    madeira(36,-48,6,18);fogo(39,-50+Math.round(Math.sin(t*3)*.6));
    g.restore();
  }
  function paredeSalao(g,w,pecas=[]){
    if(w.top!=null||w.x2-w.x1<98)return;
    const {r,painel,madeira,garrafa,fogo,esc,metal,ouro}=oficina(g,(w.x1+w.x2)/2,w.y);
    // Vãos entre paredes ficam sem ornamentos para preservar as saídas.
    // A silhueta da peça no piso reserva o centro da mesma parede.
    g.scale(1,.56);
    const centro=(w.x1+w.x2)/2;
    const ocupado=pecas.some(p=>p.room==='salon'&&p.y>=w.y&&p.y-w.y<50&&
      Math.abs(p.x-centro)<(p.support?.width||40)/2+48);
    const adega=w.x1===387||w.x1===1038;
    if(adega&&!ocupado){
      painel(-46,-70,92,49,'#401c1a','#b87836');
      for(const y of [-49,-26]){
        for(let j=0;j<7;j++)garrafa(-36+j*12,y,j+(y===-49?2:1));
        madeira(-46,y,92,5);
      }
      for(const x of [-47,39])madeira(x,-73,8,55);
      madeira(-49,-75,98,6);
    }else if(!ocupado){
      const cloth=w.x1===552?'#7f2937':'#255454';
      painel(-16,-67,32,39,cloth,ouro);
      for(let j=0;j<13;j++)r(j===12?ouro:cloth,-15+j,-29+j,31-2*j,1);
      for(const x of [-14,13])r(ouro,x,-64,2,36);
      madeira(-22,-70,44,4);
      for(let j=0;j<9;j++)r(ouro,-j,-59+j*2,2*j+1,2);
      r(cloth,-3,-48,7,7);r(ouro,-1,-43,3,8);
    }
    const offset=Math.floor((w.x2-w.x1)/2)-11;
    for(const x of [-offset,offset]){
      r(esc,x-2,-80,5,33);r(metal,x,-79,2,32);fogo(x,-44);
    }
    g.restore();
  }
  const api={ativa,mobiliar,turma,viajante,tapetes,luz,recepcao,paredeSalao};
  globalThis.SalaoEstalagem=api;if(typeof module!=='undefined')module.exports=api;
})();
