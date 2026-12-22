// Prévia de autoria. Apenas a disposição é manual, os vínculos vêm do catálogo do jogo.
(()=>{
  'use strict';
  const positions={
    brumdar:[69,67],dagna:[217,70],hess:[350,49],mirela:[373,119],
    nimble:[59,280],orlan:[98,188],gruta:[185,210],pip:[301,320],liora:[503,167],
    mella:[685,66],renko:[551,47],yael:[458,253],thalindra:[671,208],
    sael:[461,387],ozzra:[478,477],maelor:[571,315],mara:[683,364],tovin:[700,479],
    eiran:[49,398],hund:[169,396],gurd:[273,453],alaric:[229,566],zrix:[96,515],
    vaalara_wanderer_01:[76,641],savra:[344,661],sylveth:[385,522],
    corvus:[570,547],tibbet:[484,641],velorin:[652,661]
  };
  const svg=document.querySelector('.chart svg'),filter=document.getElementById('layers');
  const links=RelacoesMoradores.lacos,profiles=CalendarioVinculos.profiles;
  const pos=id=>positions[id.slice(4)],short=id=>({npc_vaalara_wanderer_01:'Peregrino',npc_alaric:'Alaric',npc_velorin:'Velorin',npc_corvus:'Corvus'})[id]||AldeiaDados.people[id].name.split(' ')[0];
  function make(tag,attrs,parent=svg){
    const node=document.createElementNS(svg.namespaceURI,tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    parent.append(node);return node;
  }
  for(const [key,value] of Object.entries(RelacoesMoradores.camadas))filter.add(new Option(value,key));
  const edges=[],nodes=new Map();
  for(const [from,to,kind,strength] of links){
    const [x1,y1]=pos(from),[x2,y2]=pos(to);
    edges.push({from,to,kind,node:make('line',{x1,y1,x2,y2,'stroke-width':.8+Math.abs(strength)*.65,
      'stroke-dasharray':strength<0?'6 5':'none'})});
  }
  for(const [key,[x,y]] of Object.entries(positions)){
    const id='npc_'+key,p=profiles[id];
    const group=make('g',{transform:'translate('+x+' '+y+')',role:'button',tabindex:0,'aria-label':AldeiaDados.people[id].name});
    const pic=RetratosFeicoes.rosto(id);
    const circle=make('circle',{r:27,fill:'#112421',stroke:p?.hex||'#9fbab2','stroke-width':2.5},group);
    make('image',{href:pic,x:-22,y:-24,width:44,height:46},group);
    make('text',{y:43,'text-anchor':'middle'},group).textContent=short(id);
    nodes.set(id,{group,circle});
    group.onclick=()=>{if(p)openProfile(id);else openProfile('npc_zrix');};
    group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();group.onclick();}};
  }
  function highlight(id){
    const included=new Set();let count=0;
    for(const {from,to,kind,node} of edges){
      const pass=!filter.value||filter.value===kind,focus=pass&&(!id||from===id||to===id);
      if(focus){included.add(from);included.add(to);count++;}
      node.setAttribute('stroke',focus?(id?'#efbd67':'#95b6a2'):'#42564b');
      node.setAttribute('opacity',!pass?0:(focus?0.96:0.37));
    }
    for(const [npc,{group,circle}] of nodes){
      group.setAttribute('opacity',included.has(npc)||npc===id?1:.48);
      circle.setAttribute('stroke',npc===id?'#ffe092':profiles[npc]?.hex||'#9fbab2');
      circle.setAttribute('stroke-width',npc===id?5:2.5);
    }
    document.getElementById('count').textContent=(id?short(id)+' · ':'')+count+(count===1?' vínculo':' vínculos');
  }
  const openProfile=AlmanaqueVaalara.mount(document.getElementById('book'),{day:1,village:{}},
    {author:true,onSelect:id=>{filter.value='';highlight(id);}});
  filter.onchange=()=>highlight(null);
  document.getElementById('overview').onclick=()=>{filter.value='';highlight(null);};
  highlight(null);
})();
