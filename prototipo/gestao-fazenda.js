// Ponto comum dos serviços rurais do protótipo. Estado e transações continuam na campanha.
(()=>{
  'use strict';
  const modules={
    nyx:["NoitesNyx","noites-nyx","Vigília de Nyx · proteção da lavoura"],
    lunar:["AgriculturaLunar","agricultura-lunar","Jardim lunar · Dagna e Maelor"],
    ruralOrders:["FeiraRural","feira-rural","Encomendas e livro de safras"],
    domestic:["VidaDomestica","vida-domestica","Atividades da casa"],
    home:["CasaAmpliada","casa-ampliada","Casa · cômodos e móveis"],
    decor:["PaisagismoRural","paisagismo-rural","Organizar · pisos e jardim"],
    move:["MudancasRurais","mudancas-rurais","Realocar e pintar"],
    pond:["ViveiroRural","viveiro","Viveiro"],
    industry:["IndustriaRural","industria-rural","Máquinas e lotes"],
    crops:["CultivosRurais","cultivos-rurais","Cultivos especiais"],
    orchard:["PomarRural","pomar-rural","Pomar e apiário"],
    south:['ValeSul','vale-sul','Vale Sul · estrada e manejo'],
    projects:["ProjetosRurais","projetos-rurais","Projetos · ampliações e Vale Sul"],
    care:["CriacaoRural","criacao-rural","Manejo e reprodução"],
    hay:["ReservaFeno","reserva-feno","Silo e forragem"],
    tools:['FerramentasRurais','ferramentas-rurais','Ferraria · ferramentas'],
    irrigation:['IrrigacaoRural','irrigacao-rural','Irrigação e reservatórios']
  };
  const get=id=>{
    if(!Object.hasOwn(modules,id))return null;
    const [name,file]=modules[id];
    return globalThis[name]||(typeof require==='function'?require('./'+file+'.js'):null);
  };
  const each=(method,...args)=>{for(const id of Object.keys(modules))get(id)?.[method]?.(...args);};
  function init(s,fresh){
    const v=s.village;
    v.workersWater??={days:0,legacyUntil:!fresh&&Object.values(v.companions||{}).includes(1)?Math.ceil(s.day/28)*28:0};
    get('tools').init(v);get('irrigation').init(v);
    each('prepare',s);
  }
  function valid(v){
    const w=v.workersWater;
    return (!w||[w.days,w.legacyUntil].every(x=>Number.isSafeInteger(x)&&x>=0))&&
      Object.keys(modules).every(id=>get(id)?.valid?.(v)!==false);
  }
  function help(s,crops){
    const v=s.village,w=v.workersWater;
    const rows=v.plots.filter(p=>p.seed&&!p.watered&&p.age<crops[p.seed]?.days);
    if(!rows.length)return;
    if(w.priority)rows.sort((a,b)=>Number((b.zone||'initial')===w.priority)-Number((a.zone||'initial')===w.priority));
    rows.slice(0,w.legacyUntil>=s.day?rows.length:w.days>=14?12:8).forEach(p=>p.watered=true);
    w.days++;
  }
  function actions(s,id){
    if(s.scene!=='farm'&&!(id==='lunar'&&s.scene==='cave')&&!(['tools','ruralOrders'].includes(id)&&['town','interior'].includes(s.scene)))return [];
    const list=get(id)?.actions?.(s)||[];
    if(id==='irrigation'){
      const w=s.village.workersWater;
      const names={initial:'Horta',free:'Lavoura livre',greenhouse:'Estufa',expansion:'Expansão'};
      const keys=Object.keys(names);
      list.push({id:'v:irrigation:priority',label:'Prioridade do ajudante · '+names[w.priority||'initial'],
        detail:(w.legacyUntil>=s.day?'Sem limite até o dia '+w.legacyUntil:(w.days>=14?12:8)+' plantas por manhã')+' · Alterar prioridade',
        run:()=>{w.priority=keys[(keys.indexOf(w.priority||'initial')+1)%keys.length];return 'Prioridade · '+names[w.priority];}});
    }
    return list;
  }
  const api={modules,get,each,init,valid,actions,help,capacity:v=>get('tools').capacity(v)};
  globalThis.GestaoFazenda=api;
  if(typeof module!=='undefined')module.exports=api;
})();
