'use strict';
const C=require('../../calendario-vinculos'),I=require('../../convites-moradores');
const F=require('../../retorno-fonte'),barraca=require('../../barraca-festival');
const perfis={
  altruista:{receipt:'private',bargain:'index',book:'sealed',escort:'town',rest:'call',margin:'hand',deposition:'hear'},
  oportunista:{inscription:'next',receipt:'mara',bargain:'refuse',book:'open',escort:'guard',rest:'pause',knot:'listen',deposition:'mara'},
  misto:{receipt:'private',bargain:'index',book:'open',escort:'town',rest:'call',gate:'wait',knot:'listen'}
};
module.exports=function criar(nome,s,rel,log,atualizar){
  if(!Object.hasOwn(perfis,nome))throw Error('Rota desconhecida');
  let v=s.village;
  const op=nome==='oportunista',misto=nome==='misto';
  const dados=rel.social??={nome,escolhas:{},acoes:[]};
  const registrar=(id,msg)=>{
    dados.acoes.push({dia:s.day,hora:Math.floor(s.hour),id});
    log(id+' · '+msg);
  };
  function agir(id){
    const row=Aldeia.actions(s,id.split(':')[1]).find(x=>x.id===id&&!x.disabled);
    if(!row)return false;
    let msg=Estado.dispatch(s,id);
    if(v!==s.village){
      // Rejeição por lotação repõe uma cópia do save. Voltar ao baú
      // e reapresentar a oferta, sem conceder o prêmio à força.
      atualizar();v=s.village;
      if(!/Mochila cheia/i.test(msg))throw Error(msg);
      log(id+' · '+msg);
      const {scene,house}=s;
      s.scene='farm';s.house=null;
      require('./preparo.cjs').guardarPresentes(s,log);
      Object.assign(s,{scene,house});
      msg=Estado.dispatch(s,id);
      if(v!==s.village)throw Error(id+' '+msg);
    }
    registrar(id,msg);
    return true;
  }
  function encontrar(id){
    const p=RotinasCidade.plan(s,id);
    if(!p?.place||p.activity==='sleep'||EncontrosMoradores.absent(v,id))return false;
    s.scene=p.place.startsWith('House_')?'interior':p.place;s.house=s.scene==='interior'?p.place:null;
    return v.chosen===id||agir('v:residents:choose:'+id);
  }
  function registro(area){
    const row=Aldeia.actions(s,area).find(x=>x.id.includes(':record:')&&!v.flags['read_'+x.id.split(':').at(-1)]);
    if(row)agir(row.id);
  }
  function testemunha(){
    const p=F.read(s);
    if(!p)return;
    F.answer(s,op?1:0);
    registrar('retorno:'+p.id,F.read(s).reply);
    delete v.fountainVisit;
  }
  let ultimo=dados.acoes.at(-1)?.dia||0,convites=dados.acoes.filter(x=>x.id.startsWith('v:invites:')).length;
  function passeio(){
    if(s.day===ultimo||s.scene!=='farm'||s.adv.dead)return;
    ultimo=s.day;
    const {scene,house,x,y}=s,{shop,marketTab}=v;
    try{
      testemunha();
      const convite=I.active(s);
      if(convite?.r.state==='pending'){
        const verbo=op||misto&&++convites%2===0?'decline':'accept';
        agir('v:invites:'+verbo+':'+convite.id+':'+convite.r.sent+':'+convite.r.day);
      }
      const hoje=C.today(s).filter(e=>!C.taken(s,e));
      const festa=hoje.find(e=>e.kind==='festival');
      const visita=hoje.find(e=>e.kind==='birthday'||e.kind==='social'||e.kind==='moon');
      const encontro=I.active(s);
      const hora=encontro?.due?encontro.start:festa?C.windowFor(festa)[0]:visita&&!op?C.windowFor(visita)[0]:11;
      if(s.hour<hora)Estado.tempo(s,hora-s.hour);
      const agora=I.active(s);
      if(agora?.now&&agora.r.state==='accepted'&&encontrar(agora.id))
        agir('v:residents:invitation:'+agora.id+':'+s.day);
      if(festa){
        s.scene='town';s.house=null;s.x=barraca.spot.x;s.y=barraca.spot.y;
        agir('v:festival:moment:'+festa.id);
        if(!agir('v:festival:festival-chest'))agir('v:festival:festival');
        agir('v:festival:enroll');
        if(festa.when==='festival_veus')agir('v:festival:veil');
        if(festa.when==='festival_vigilia'){
          Aventura.land(s,'anya');agir('v:shrine:vigil');
          s.scene='town';s.x=barraca.spot.x;s.y=barraca.spot.y;
        }
        agir('v:festival:festival-finish');
      }
      if(!op&&visita&&C.available(s,visita)&&encontrar(visita.npc))
        agir('v:residents:moment:'+visita.id);
      if(s.hour>=18){
        s.scene='town';s.house=null;registro('shrine');
      }
      if(s.hour>=8&&s.hour<18){
        if(!op||s.day%5===0){
          s.scene='town';s.house=null;
          const lugar=s.day%2?'House_Archive':'House_Temple';
          if(Aldeia.actions(s,'door:'+lugar).some(x=>!x.disabled)){
            Estado.dispatch(s,'v:enter:'+lugar);
            if(s.house===lugar)registro('interior');
          }
        }
        if(s.adv.fragments.includes('water')&&!s.adv.fragments.includes('memory')){
          const key='agua_calha',id='v:residents:say:'+key;
          if(!v.waterOrders?.[key]?.answer&&encontrar('npc_sylveth')){
            if(v.node!==key)agir(id);
            agir(id+'_accept');
            if(v.node!==key)agir(id);
            if(!misto||!agir(id+'_split'))agir(id+(op?'_trade':'_local'));
          }
        }
      }
    }finally{
      Object.assign(s,{scene,house,x,y});
      // Voltar ao balcão anterior após visitar o Arquivo ou o templo.
      Object.assign(v,{shop,marketTab});
    }
  }
  function escolha(page){
    const key=perfis[nome][page.id]||page.options[0][0];
    if(page.id==='inscription'){
      dados.inscricao={dia:s.day,andar:s.adv.floor,acao:key};
    }
    if(page.options.length>1)dados.escolhas[page.id]=key;
    return key;
  }
  return {passeio,escolha,testemunha,rapido:op};
};
