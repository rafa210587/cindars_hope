// Apenas um compromisso pessoal por vez. A carta guarda a fase em que foi escrita.
(()=>{
  'use strict';
  const social=globalThis.DimensoesSociais||(typeof require==='function'?require('./dimensoes-sociais.js'):null);
  const C=globalThis.CalendarioVinculos||require('./calendario-vinculos.js');
  const M=globalThis.EncontrosMoradores||require('./encontros-moradores.js');
  const R=globalThis.RotinasCidade||require('./rotinas-cidade.js');
  const cards={...(globalThis.ConvitesSemeioBrasa||require('./convites-semeio-brasa.js')),
    ...(globalThis.ConvitesVeuGelo||require('./convites-veu-gelo.js'))};
  const tr=(pt,en)=>globalThis.Idioma?.atual()==='en'?en:pt;
  const live=r=>r.state==='pending'||r.state==='accepted';
  const hours=id=>R.night(id)?[20,22]:[11,14];
  const absent=M.absent;
  function available(v,id){
    return !social?.strained(v,id)&&!absent(v,id)&&!v.party?.includes(id)&&!['disdain','hatred'].includes(v.attitude?.[id]);
  }
  function free(day){
    const d=C.date(day);
    return !d.birthday&&!d.festival&&!d.social&&!d.peak;
  }
  function next(day){
    do{day++;}while(!free(day));
    return day;
  }
  function valid(log,day){
    let active=0;
    return !!log&&typeof log==='object'&&!Array.isArray(log)&&Object.entries(log).every(([id,r])=>
      Object.hasOwn(cards,id)&&r&&Number.isSafeInteger(r.sent)&&r.sent>0&&r.sent<=day&&r.sent<Number.MAX_SAFE_INTEGER-224&&
      Number.isSafeInteger(r.day)&&typeof r.moved==='boolean'&&r.day===(r.moved?next(next(r.sent)):next(r.sent))&&
      (r.turn===undefined||Number.isInteger(r.turn)&&r.turn>=0&&r.turn<=cards[id].returns.length)&&
      [0,1,2].includes(r.phase)&&['pending','accepted','declined','done','missed','cancelled'].includes(r.state)&&
      (!live(r)||++active===1&&r.day>=day)&&(!r.heard||r.state==='done'&&r.heard===true)&&
      (r.state!=='done'||r.day<=day));
  }
  function active(s){
    const v=s.village;
    for(const [id,r] of Object.entries(v.invitations||{})){
      if(!live(r)||absent(v,id)||r.day<s.day)continue;
      const [start,end]=hours(id);
      const due=r.day===s.day;
      const now=due&&s.hour>=start&&s.hour<end;
      return {id,r,card:cards[id],start,end,due,now,late:due&&s.hour>=end};
    }
  }
  function dawn(s){
    const v=s.village,log=v.invitations||{};
    let recent=0;
    for(const [id,r] of Object.entries(log)){
      if(live(r)&&(!available(v,id)||r.day<s.day))r.state=!available(v,id)?'cancelled':'missed';
      recent=Math.max(recent,r.sent);
    }
    if(active(s)||recent&&s.day-recent<4||C.date(s.day).festival)return;
    const phase=M.phase(v),options=[];
    for(const id of C.roster){
      const last=log[id]?.sent||0,friend=v.friend[id]||0,card=cards[id];
      if(!available(v,id)||last&&s.day-last<28)continue;
      const welcome=id==='npc_pip'&&v.quests.mq_act1_00?.done&&!last;
      if(!welcome&&friend<3)continue;
      if(phase<2&&absent(v,card.tie))continue;
      const tie=M.bond(s,id,card.tie),season=C.date(s.day).season;
      const r=social?.snapshot(v,id);
      const score=(r?(r.trust+r.respect)/5:0)+Math.min(friend,60)+12*tie+(v.friend[card.tie]?6:0)+
        (C.date(births[id]).season===season?8:0)+(v.romance[id]?.stage>=2?12:0);
      options.push({id,last,score});
    }
    // Uma pessoa que ainda não escreveu tem preferência. A semente desempata sem alterar o combate.
    const rank=id=>Math.imul((v.treeSeed||0)^s.day^births[id],0x9e3779b1)>>>0;
    options.sort((a,b)=>a.last-b.last||b.score-a.score||rank(a.id)-rank(b.id));
    if(!options.length)return;
    const {id}=options[0];
    // Uma carta recusada, perdida ou remarcada não consome a próxima cena.
    const prev=log[id];
    const turn=((prev?.turn||0)+(prev?.state==='done'?1:0))%(cards[id].returns.length+1);
    (v.invitations??={})[id]={turn,sent:s.day,day:next(s.day),phase,state:'pending',moved:false};
  }
  const births=(globalThis.AldeiaDados||require('./aldeia-dados.js')).birthdays;
  function responses(s,opt){
    const a=active(s);if(!a)return;
    const {id,r,late}=a;
    const add=(verb,pt,en,run)=>opt('invites:'+verb+':'+id+':'+r.sent+':'+r.day,tr(pt,en),'','',run);
    if(r.state==='pending'&&!late)add('accept','Aceitar','Accept',()=>{
      r.state='accepted';return tr('Encontro marcado.','You have plans.');
    });
    if(!r.moved)add('move','Remarcar','Reschedule',()=>{
      r.day=next(r.day);r.moved=true;r.state='accepted';
      return tr('Nova data combinada.','New date agreed.');
    });
    add('decline',r.state==='pending'?'Recusar':'Cancelar',r.state==='pending'?'Decline':'Cancel',()=>{
      r.state='declined';return tr('Recado enviado.','Message sent.');
    });
  }
  function offer(s,area,id,opt){
    const a=active(s);
    if(!a||a.id!==id||!a.now||a.r.state!=='accepted'||!available(s.village,id))return;
    const p=R.plan(s,id);
    if(p.activity==='sleep'||p.meeting||p.place!==(s.scene==='interior'?s.house:s.scene))return;
    const {card,r}=a;
    opt(area+':invitation:'+id+':'+r.day,tr(...card.visit),tr(...card.title)+' · '+tr(...card.lines[r.phase]),'',()=>{
      if(r.state!=='accepted')return '';
      r.state='done';const v=s.village;
      v.friend[id]=(v.friend[id]||0)+2;social?.act(v,id,'invite');
      return tr(...(card.returns[r.turn-1]||card).result)+tr(' · +2 amizade',' · +2 friendship');
    });
  }
  function recall(s,id,talking){
    const v=s.village,r=v.invitations?.[id];
    if(!r||r.state!=='done'||r.day>=s.day||absent(v,id))return null;
    if(talking&&!r.heard){r.heard=true;v.daily.inviteRecall=id;}
    else if(talking)delete v.daily.inviteRecall;
    if(v.daily.inviteRecall===id)return tr(...(cards[id].returns[r.turn-1]||cards[id]).later);
  }
  const api={cards,hours,next,active,available,dawn,responses,offer,recall,valid};
  globalThis.ConvitesMoradores=api;
  if(typeof module!=='undefined')module.exports=api;
})();
