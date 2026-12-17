/* A galeria só lê a planta. Cada ângulo recebe uma cópia com o mesmo apoio original. */
(()=>{
  'use strict';
  const el=id=>document.getElementById(id);
  const farm={bed:'Cama',wardrobe:'Armário',chest:'Baú',chair:'Cadeira',table:'Mesa',art:'Quadro',lamp:'Luminária',rug:'Tapete'};
  const units={kitchen:'Cozinha',domestic:'Geladeira',oldStove:'Fogão antigo',pantry:'Despensa',washstand:'Lavatório',shelf:'Estante'};
  const decor={
    books:'Livros',library:'Biblioteca',papers:'Documentos',records:'Fichário',loaves:'Pães',baskets:'Cestos de pão',
    fish:'Peixes',salmon:'Salmões',arms:'Armas',armor:'Armadura',shieldcase:'Escudos',coats:'Casacos',produce:'Hortaliças',
    cheese:'Queijos',boots:'Botas',hides:'Couros',council:'Mesa do conselho',sofa:'Sofá de espera',couch:'Sofá verde',
    hearth:'Lareira',kanthor:'Kanthor',shield:'Escudo',font:'Fonte',oak:'Quadro de carvalho',lumber:'Madeira',
    tools:'Ferramentas',carpentry:'Carpintaria',stump:'Machado no cepo',cot:'Cama da guarda',locker:'Armário de armas',
    saddles:'Selas',hay:'Feno',copperPile:'Minério de cobre',stonePile:'Pedras',coalPile:'Carvão'
  };
  const names={
    display_shelf:'Vitrine',reagent_cabinet:'Reagentes',decor_vials:'Frascos',service_ozzra_relic_identification:'Identificação de relíquias',
    clean_equipment_store:'Utensílios',feed_store:'Ração',book_shelf_w:'Estante oeste',book_shelf_e:'Estante leste',
    research_table:'Mesa de pesquisa',analysis_bench:'Bancada de análise',decor_scrolls:'Pergaminhos',decor_specimens:'Amostras',
    service_thalindra_analysis:'Análise de Thalindra',flour_store:'Farinha',tool_display:'Expositor de ferramentas',decor_tools:'Ferramentas',
    ore_store:'Minério',decor_heat_zone:'Braseiro',service_brumdar_repair_discount:'Reparos',tool_reserve:'Reserva de ferramentas',
    guard_rack:'Equipamento da guarda',work_tool_store:'Utensílios de trabalho',decor_notice_board:'Mural',velorin_desk:'Escrivaninha',
    decor_seal:'Selo',archive_shelf:'Arquivo',mining_gear_niche:'Equipamento de mineração',decor_stone_samples:'Amostras de pedra',
    net_rack:'Rede de pesca',rod_rack:'Varas de pesca',cleaning_table:'Mesa de limpeza',basket_store:'Cestas de peixe',
    decor_mill_mechanism:'Moinho',decor_gate_map:'Mapa da guarda',equipment_rack:'Equipamento',service_orlan_daily_dish:'Prato do dia',
    service_gruta_thermal_bath:'Banho termal',food_store:'Mantimentos',lareira:'Lareira',tonel:'Tonel',adega:'Garrafeira',despensa:'Despensa',
    malas:'Bagagem',barris:'Barris',visiting_table:'Mesa de visitas',study_desk:'Escrivaninha',library_shelf:'Estante',decor_map:'Mapa',
    dining_table:'Mesa de jantar',stove:'Fogão',pantry:'Despensa',linen_store:'Enxoval',decor_goods:'Mercadorias',Station_Workbench:'Bancada',
    stock_shelf:'Estoque',personal_chest:'Baú pessoal',register_table:'Registro',uniform_chest:'Uniformes',decor_weapon_rack:'Suporte de armas',
    cell_bench:'Banco de cela',decor_cell_wash:'Bacia de cela',service_store:'Material de serviço',barred_gate:'Grade',form_shelf:'Formulários',
    authentication_table:'Autenticação',farm_registry:'Registro da fazenda',closed_archive_shelf:'Arquivo fechado',seed_table:'Mudas',
    seed_store:'Sementes',decor_seed_labels:'Etiquetas',display:'Expositor',decor_mannequin:'Manequim',cutting_table:'Mesa de corte',
    fabric_roll:'Tecidos',Station_Sewing:'Costura',herb_niche:'Ervas',decor_dried_herbs:'Ervas secas',leather_display:'Couro',
    decor_barrels:'Barris',work_table:'Mesa de trabalho',vat:'Cuba',decor_niche_w:'Nicho oeste',decor_niche_e:'Nicho leste',
    materials_cabinet:'Materiais',consultation_table:'Consulta',offerings_store:'Oferendas',decor_license_board:'Licenças',
    market_license:'Licença de mercado',personal_archive:'Arquivo pessoal',order_desk:'Encomendas',wood_store:'Madeira',
    domestic_pantry:'Despensa',washstand:'Lavatório',GuestBed_Inn:'Cama de hóspedes',family_table:'Mesa da família',sofa:'Sofá'
  };
  const groups=['Fazenda','Cozinha e estantes','Exclusivas','Acervo','Móveis compartilhados'];
  const data=[];
  function cityName(p){
    if(p.acervo)return decor[p.acervo]||p.acervo;
    const key=p.name.replace(/_\d+$/,''),seq=p.name.slice(key.length+1);
    const owner=/^(counter|storage|bed)_npc_(.+)/.exec(p.name);
    if(owner)return ({counter:'Balcão',bed:'Cama',storage:'Armário'})[owner[1]]+' de '+(AldeiaDados.people['npc_'+owner[2]]?.name||owner[2][0].toUpperCase()+owner[2].slice(1));
    const name=names[key]||OficinaBairros.label(p)||key.replaceAll('_',' ');
    return name+(seq?' '+seq:'');
  }
  const places=Object.fromEntries(EnderecosCidade.entries.map(p=>['House_'+p.id,p.label]));
  for(const {key,label} of OficinaBairros.catalog)places['House_'+key]=label;
  Object.assign(places,{House_Residential_1:'Casa de Sylveth',House_Residential_2:'Armazém de Renko',House_Residential_3:'Ateliê de Mirela',House_Residential_4:'Casa de Savra',House_Temple:'Templo de Kanthor'});
  for(const [index,table] of [farm,units].entries())
    for(const [key,name] of Object.entries(table))data.push({index,key,name,locations:['farm']});
  places.farm='Casa da fazenda';
  const collection=new Map();
  for(const house of Object.keys(InterioresMundo)){
    const geo=Mundo.interiorGeo({house});
    for(const p of geo.furniture){
      const pack=PecasInteriores.pack(house,p);
      const index=p.acervo?3:pack?2:4;
      // O mercado e o conselho usam o acervo no jogo, mas conservam as variantes do catálogo.
      if(pack&&p.acervo){
        const original={...p,acervo:undefined};
        data.push({index:2,key:p.name,name:cityName(original)+' · Variante de catálogo',locations:[house],geo,p:original});
      }
      if(p.acervo&&collection.has(p.acervo)){
        const row=collection.get(p.acervo);
        if(!row.locations.includes(house))row.locations.push(house);
        continue;
      }
      const row={index,key:p.name,name:cityName(p),locations:[house],geo,p};
      if(p.acervo)collection.set(p.acervo,row);
      data.push(row);
    }
  }
  data.sort((a,b)=>a.index-b.index);
  for(const id of Object.keys(places).sort((a,b)=>places[a].localeCompare(places[b],'pt-BR')))el('local').add(new Option(places[id],id));
  groups.forEach((name,index)=>el('grupo').add(new Option(name+' · '+data.filter(d=>d.index===index).length,index)));
  const norm=v=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const list=el('lista');
  const quiet=matchMedia('(prefers-reduced-motion: reduce)');
  const views=['Frente','Esquerda','Costas','Direita'];
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting){
        entry.target.show();
        observer.unobserve(entry.target);
      }
    }
  },{rootMargin:'380px'});
  function card(row){
    const {key,index,p,geo,locations,name}=row,house=locations[0];
    const node=document.createElement('article');
    node.dataset.key=key;
    node.dataset.group=index;
    node.innerHTML='<header><div><h2></h2><div class="meta"></div></div><button>Reproduzir</button></header><div class="vistas"></div>';
    node.querySelector('h2').textContent=name;
    const state={scene:'farm',village:{cabana:{}}};
    const pieces=views.map((title,facing)=>{
      const fig=document.createElement('figure');
      fig.innerHTML='<canvas></canvas><figcaption></figcaption>';
      fig.lastElementChild.textContent=title;
      node.lastElementChild.append(fig);
      const obj={...p,facing,turn:!!(facing%2),x:0,y:0};
      if(index===0)Object.assign(obj,{kind:key,on:true,restaurada:true});
      if(p?.support)obj.support={...p.support};
      return {obj,canvas:fig.firstElementChild};
    });
    const sizes=pieces.map(({obj})=>index===1?MoveisVale.unitSize?.(key,obj.facing):index>1?globalThis.GiroPecas?.size?.(house,obj):null);
    const w=Math.max(index===0?72:index===1?68:108,p?.fixture?.width||0,p?.support?.width||0,...sizes.map(v=>v?.[0]||0));
    const h=Math.max(index===0?58:index===1?78:100,p?.height||0,...sizes.map(v=>v?.[1]||0));
    // A luz da lareira alcança o piso à frente da base e sobe pela parede.
    const hearth=key==='lareira',floor=hearth?.72:.86;
    if(hearth)node.style.setProperty('--piso','72%');
    const width=Math.max(hearth?360:0,w+28,Math.ceil((h+14)*1.52)),height=Math.ceil(width*.76);
    for(const {canvas} of pieces)canvas.style.aspectRatio=width+' / '+height;
    node.querySelector('.meta').textContent=locations.map(id=>places[id]).join(' · ')+' / '+key;
    const btn=node.querySelector('button');
    btn.setAttribute('aria-label','Reproduzir · '+name);
    const draw=ms=>{
      for(const {canvas,obj} of pieces){
        if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;}
        const g=canvas.getContext('2d');
        g.clearRect(0,0,width,height);
        g.save();
        g.imageSmoothingEnabled=false;
        g.translate(Math.round(width/2),Math.round(height*floor));
        if(index===0){
          const [a,b]=({table:[3,1],bed:[2,3],rug:[3,2],chest:[2,1],wardrobe:[2,1]})[key]||[1,1];
          MoveisVale.paint(g,state,obj,true,obj.turn?b:a,obj.turn?a:b);
        }else if(index===1)MoveisVale.unit(g,key,state,ms/1000,obj.facing);
        else if(/^GuestBed/.test(key)||key==='lareira')InterioresJogo.furniture(g,house,geo,obj,ms/1000);
        else if(!PecasInteriores.draw(g,house,obj,ms/1000)&&!MoveisVale.interior(g,obj))
          InterioresJogo.furniture(g,house,geo,obj,ms/1000);
        g.restore();
      }
    };
    node.show=()=>draw(0);
    btn.addEventListener('click',()=>{
      if(quiet.matches||btn.disabled)return;
      btn.disabled=true;
      const start=performance.now();
      if(index===0)MoveisVale.panel(state,key==='wardrobe'?'cabWardrobe':key);
      else if(index===1)MoveisVale.useKitchen(state,key);
      for(const {obj} of pieces)PecasInteriores.use(obj);
      function play(now){
        if(!node.isConnected)return;
        const ms=now-start;
        if(index===0&&ms>=750)MoveisVale.panel(state,null);
        if(index===0&&key==='lamp')for(const {obj} of pieces)obj.on=ms>=750;
        draw(ms);
        if(ms<1500)requestAnimationFrame(play);
        else btn.disabled=false;
      }
      requestAnimationFrame(play);
    });
    const animated=index===0?['chest','wardrobe','lamp'].includes(key):
      index===1||geo.program.actions?.[key]||key==='lareira';
    btn.hidden=quiet.matches||!animated;
    observer.observe(node);
    return node;
  }
  function refresh(){
    observer.disconnect();
    const query=norm(el('busca').value.trim()),group=el('grupo').value,place=el('local').value;
    const matched=data.filter(r=>(!group||r.index===Number(group))&&(!place||r.locations.includes(place))&&
      norm([r.key,r.name,r.p?.acervo,...r.locations.map(id=>places[id])].join(' ')).includes(query));
    list.replaceChildren(...matched.map(card));
    el('total').textContent=matched.length+' de '+data.length+' peças · '+matched.length*4+' vistas';
  }
  el('busca').addEventListener('input',refresh);
  for(const id of ['local','grupo'])el(id).addEventListener('change',refresh);
  el('fundo').addEventListener('click',e=>{
    const light=list.classList.toggle('claro');
    e.target.setAttribute('aria-pressed',String(light));
  });
  const params=new URLSearchParams(location.search);
  for(const id of ['busca','local','grupo'])if(params.has(id))el(id).value=params.get(id);
  GiroPecas.preload();
  window.addEventListener('load',refresh,{once:true});
})();
