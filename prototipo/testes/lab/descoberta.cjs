'use strict';
// Adaptador do Game Lab. O seletor recebe textos, nunca os identificadores das
// ações, a tabela da história, consequências futuras ou a resposta do teste.
const C=require('../../calendario-vinculos'),I=require('../../convites-moradores');
const F=require('../../retorno-fonte'),barraca=require('../../barraca-festival');
const {plan,profiles}=require('../../rotinas-cidade');
module.exports=function criar(s,rel,log){
  const leitor=require('./leitura.cjs')(rel.mundo);
  const d=rel.descoberta={eventos:[],travas:[],final:null};
  const moradores=Object.keys(profiles),nome=id=>AldeiaDados.people[id]?.name||'';
  const casas=Object.keys(AldeiaDados.homes);
  const nota=(tipo,texto,extra={})=>d.eventos.push({dia:s.day,andar:s.adv.floor,tipo,texto,...extra});
  const menu=area=>Aldeia.actions(s,area).filter(x=>!x.disabled);
  const usar=row=>{
    if(!row)return false;
    const anterior=s.adv;
    const resposta=Estado.dispatch(s,row.id);
    if(anterior!==s.adv)throw Error(row.label+' · '+resposta);
    log(row.id.slice(2)+' · '+resposta);
    return resposta||true;
  };
  function escolha(page){
    const opcoes=page.options.map(x=>x[1]);
    const i=leitor.escolher(page.line,opcoes);
    nota('cena',page.title,{opcoes,escolha:opcoes[i]});
    return page.options[i][0];
  }
  function testemunha(){
    const p=F.read(s);
    if(!p)return;
    const i=leitor.escolher(p.line,p.choices);
    F.answer(s,i);nota('retorno',p.line,{escolha:p.choices[i]});delete s.village.fountainVisit;
  }
  const lidos=new Set();
  function examinar(area){
    const op=menu(area).find(r=>r.detail==='Examinar'&&!lidos.has(r.label));
    if(op&&usar(op)){nota('registro',op.label);lidos.add(op.label);}
  }
  function casa(id){
    s.scene='town';s.house=null;
    if(!menu('door:'+id).length)return false;
    usar({id:'v:enter:'+id});return s.house===id;
  }
  function falar(id,motivo,pista=''){
    const p=plan(s,id);
    if(!p?.place||p.activity==='sleep')return false;
    if(p.place.startsWith('House_')){if(!casa(p.place))return false;}
    else{s.scene=p.place;s.house=null;}
    if(s.village.chosen!==id&&!usar(menu('residents').find(x=>x.id==='v:residents:choose:'+id)))return false;
    const op=menu('residents').find(x=>x.id==='v:residents:talk');
    if(op){
      const msg=usar(op);
      nota(motivo,nome(id),{fala:Aldeia.info(s,'residents')[1]||msg});
    }
    const mais=menu('residents').filter(x=>x.id.startsWith('v:residents:say:')&&!/^Voltar/.test(x.label));
    if(mais.length){
      const j=leitor.assunto(pista,mais.map(x=>x.label));
      const tema=mais[j]||(motivo==='livre'?mais[leitor.sorteio(mais.length)]:null);
      if(tema)nota('assunto',tema.label,{quem:nome(id),resposta:usar(tema)});
    }
    return true;
  }
  let ultimo=0;
  function passeio(){
    if(s.day===ultimo||s.scene!=='farm'||s.adv.dead)return;
    ultimo=s.day;
    const {scene,house,x,y}=s,{shop,marketTab}=s.village;
    try{
      testemunha();
      const carta=menu('invites').find(r=>r.label==='Aceitar');
      if(carta){usar(carta);nota('convite',carta.label);}
      const encontro=I.active(s),hoje=C.today(s);
      const evento=hoje[leitor.sorteio(hoje.length)];
      const hora=encontro?.due?encontro.start:evento?C.windowFor(evento)[0]:11;
      if(s.hour<hora)Estado.tempo(s,hora-s.hour);
      const agora=I.active(s);
      if(agora?.now&&agora.r.state==='accepted'){
        if(falar(agora.id,'agendado')){
          const op=menu('residents').find(r=>r.id.includes(':invitation:'));
          if(op&&usar(op))nota('visita',nome(agora.id));
        }
      }else if(evento?.kind==='festival'){
        Object.assign(s,{scene:'town',house:null,x:barraca.spot.x,y:barraca.spot.y});
        const op=menu('festival').find(r=>r.id.includes(':moment:'));
        if(op&&usar(op))nota('festa',op.label);
      }else if(evento?.npc&&C.available(s,evento)&&falar(evento.npc,'calendário')){
        const op=menu('residents').find(r=>r.id.includes(':moment:'));
        if(op&&usar(op))nota('encontro',op.label);
      }else{
        const disponiveis=moradores.filter(id=>{const p=plan(s,id);return p?.place&&p.activity!=='sleep';});
        if(disponiveis.length)falar(disponiveis[leitor.sorteio(disponiveis.length)],'livre');
      }
      s.scene='town';s.house=null;
      examinar('shrine');
      if(casas.length&&casa(casas[leitor.sorteio(casas.length)]))examinar('interior');
    }finally{Object.assign(s,{scene,house,x,y});Object.assign(s.village,{shop,marketTab});}
  }
  function diario(){
    const q=Aldeia.journal(s).find(x=>x.group==='story'&&x.state==='active');
    if(!q)return;
    const falta=q.objectives.filter(x=>x.current<x.goal).map(x=>x.name).join(' ');
    const apoio=globalThis.VidaMoradores?.active(s)&&q.id.startsWith('mq_act4_')?VidaMoradores.progress(s):'';
    return {titulo:q.name,descricao:q.description,falta,apoio:apoio||''};
  }
  function materiais(){
    const q=Aldeia.journal(s).find(x=>x.group==='story'&&x.state==='active');
    return (q?.objectives||[]).filter(x=>x.item&&x.current<x.goal);
  }
  function retorno(){
    const q=diario();
    if(!q||!q.falta.includes('Converse com'))return;
    const destino=q.descricao.match(/(?:andar|saída do) (\d+)/i)?.[1];
    if(destino&&+destino<s.adv.floor){
      nota('retomar',q.titulo,{destino});
      return +destino;
    }
  }
  function cidade(cenas){
    try{
      for(let rodada=0;rodada<30;rodada++){
        cenas();
        const q=diario();if(!q)return {};
        const {titulo,descricao,falta,apoio}=q;
        const texto=[titulo,descricao,falta,apoio].join(' ');
        for(const item of materiais()){
          s.scene='farm';s.house=null;
          for(let i=item.current;i<item.goal;i++){
            const pegou=usar(menu('chest').find(x=>x.id==='v:chest:take:'+item.item));
            if(!pegou)break;
          }
        }
        const objetivo=falta.match(/Converse com (.+?)(?= Alcance| Integre|$)/)?.[1];
        const pessoas=leitor.destinos([objetivo,apoio].filter(Boolean).join(' '),moradores.map(nome));
        for(const i of pessoas)falar(moradores[i],'diário',texto);
        cenas();
        for(const i of leitor.destinos(descricao,casas.map(Aldeia.homeName))){
          if(!casa(casas[i]))continue;
          examinar('interior');
          const rows=menu('interior').filter(x=>/^Examinar/.test(x.label));
          const op=rows[leitor.assunto(texto,rows.map(x=>x.label))];
          if(op&&usar(op))nota('investigação',Aldeia.homeName(casas[i]));
          cenas();
        }
        for(const item of materiais()){
          // Pesquisar pelo nome exibido, inclusive em lojas fora da rota da missão.
          for(const local of casas){
            if(!casa(local)||!s.village.shop)continue;
            if(s.village.marketTab==='sell')usar(menu('market').find(x=>x.id==='v:market:switch'));
            const oferta=()=>menu('market').find(x=>x.label.split(' ×')[0]==='Comprar · '+item.name);
            if(!oferta())continue;
            for(let n=item.current;n<item.goal&&usar(oferta());n++)nota('compra',item.name,{local:Aldeia.homeName(local)});
            break;
          }
        }
        const opcoes=menu('quests');
        const encerrar=opcoes.find(r=>r.label==='Concluir · '+titulo||/^Confirmar /.test(r.label));
        if(encerrar){usar(encerrar);nota('missão',titulo);continue;}
        const propostas=opcoes.filter(r=>!/^Aceitar|^Voltar|^Entregar|^Abandonar|^Concluir/.test(r.label));
        const op=propostas[leitor.assunto(texto,propostas.map(x=>x.label))];
        if(op&&usar(op)){nota('decisão',op.label);continue;}
        const pendente=diario();
        if(pendente)d.travas.push({dia:s.day,andar:s.adv.floor,...pendente});
        return pendente||{};
      }
      throw Error('Ciclo na leitura do diário');
    }finally{s.scene='farm';s.house=null;}
  }
  function interagir(piso){
    const t=diario();if(!t)return;
    const texto=t.descricao+' '+t.falta;
    const locais=[['ascent',PisoCaverna.patamar('ascent')],...piso.sites.filter(p=>p.kind==='treasure').map(p=>['caveChest',p])];
    for(const [area,p] of locais){
      s.x=p.x;s.y=p.y;
      const rows=menu(area).filter(x=>!/^Subir|^Voltar|^Marco|^Retornar/.test(x.label));
      const op=rows[leitor.assunto(texto,rows.map(x=>x.label))];
      if(op&&usar(op))nota('exploração',op.label);
    }
  }
  function final(){
    const opcoes=Aventura.actions(s,'shrine').filter(x=>!x.disabled&&x.id.startsWith('av:ending:'));
    const textos=opcoes.map(x=>x.label+' · '+x.detail);
    const op=opcoes[leitor.escolher(diario().descricao,textos)];
    if(!op)throw Error('Nenhuma proposta disponível');
    nota('final',op.label,{opcoes:textos});d.final=op.label;
    return op.id.slice(10);
  }
  return {retorno,materiais,cidade,passeio,interagir,escolha,testemunha,diario,final};
};
