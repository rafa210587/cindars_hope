(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const E=globalThis.Estado;
  if(!E?.campanhas?.length||!E.reiniciar||!globalThis.Grimorio?.fundamental||
     !globalThis.Aventura?.prepared||!globalThis.RodasCombate?.montar)return;
  const labels={...Object.fromEntries(Object.entries(GestaoFazenda.modules).map(([id,row])=>[id,row[2]])),well:'Poço da fazenda',plots:'Canteiros',animals:'Criação de animais',water:'Pesca',chest:'Baú',workshop:'Oficina',
    cabEdit:'Mobiliar a casa',cabBuy:'Marcenaria de Nimble',cabCraft:'Fabricar móveis',cabWardrobe:'Armário',cabForno:'Forno da fazenda',
    farmhouse:'Porta da casa',greenhouse:'Entrada da estufa',farmLetter:'Carta da fazenda',pocket:'Produção de bolso',bed:'Descanso',shipping:'Caixa de remessas',forest:'Bosque',buildings:'Construções',
    market:'Mercado',tavern:'Hospedaria',residents:'Moradores',services:'Serviços da cidade',quests:'Missões',
    festival:'Barraca do festival',calendar:'Calendário',companions:'Companheiros',battle:'Combate',mine:'Mineração',descent:'Descer um andar',
    ascent:'Subir um andar',wanderingMerchant:'Mercador errante',caveChest:'Achados da câmara',shrine:'Fonte de Anya',corpse:'Recuperação',character:'Personagem',inventory:'Inventário',
    skills:'Habilidades',bestiary:'Bestiário',interior:'Interior',menu:'Jogo pausado',controls:'Controles',
    jump:'Escolher jornada',notes:'Anotações',reference:'Comparar com o jogo',animation:'Comparar animações',powers:'Golpes e poderes',history:'Diário da campanha',
    reset:'Iniciar nova campanha',travel:'Mapa de viagem',doors:'Distritos e endereços',visitors:'Visitas na fazenda',system:'Som e tela',intro:'A chegada',catalog:'Catálogos do jogo',marks:'Marcas dos deuses'};
  const routes={farm:['plots','animals','water','farmhouse','greenhouse','chest','workshop','bed','shipping','forest','buildings','shrine','visitors','companions'],
    town:['market','tavern','residents','services','quests','companions','shrine','doors'],interior:['interior'],
    cave:['battle','mine','descent','ascent','corpse']};
  const dock=[['I','inventory'],['K','character'],['U','skills'],['J','quests'],['C','pocket'],['M','travel']];
  const season=['Semeio','Brasa','Véu','Gelo'];
  const trail=[],modalFields='button:not([disabled],[tabindex="-1"]),textarea,input,select,summary,video[controls]';
  let releaseMovie;
  let bagMode='',bagPage=0,bagShowEmpty=true,bagSelection=-1;
  let bagDiscard=null;
  let characterDestination='overview',preparedAction='',inspectedAttribute='strength',editingSlot=0;
  const bagText=(pt,en)=>globalThis.Idioma?.escolher(pt,en)??pt;
  let shippingItem='';
  let journalSelection='',journalArchive=false;
  let atlasPage='',atlasQuest='';
  const lastSlot=E.lerExtra('ultimaCampanha','campanha');
  let campaign=E.campanhas.includes(lastSlot)?lastSlot:'campanha';
  const storageMode=()=>mode==='teste'?'teste':campaign;
  let saved=E.carregar(campaign), s=saved||E.novo(), playing=false, mode='campanha', area='',
      physicalStation=null,lastFocus=null, world=null, toastTimer=0, noteContext='', layout=E.lerExtra('layout','campo'), lastAction='',
      nearLabel='', storageWarned=false, lastTick=performance.now(), saveTimer=0,
      relaxedClock=E.lerExtra('relaxedClock',false)===true;
  const pendingNotes=[];
  let lastNotes=[];
  function readNotes(){
    const stored=E.lerExtra('notas',lastNotes);
    if(Array.isArray(stored))lastNotes=stored.filter(n=>n&&typeof n.msg==='string');
    return [...pendingNotes,...lastNotes];
  }
  const all=()=>E.grupos();
  function fmtHour(h){
    const minutes=Math.floor(h*60+.001)%1440;
    return String(Math.floor(minutes/60)).padStart(2,'0')+'h'+String(minutes%60).padStart(2,'0');
  }
  const currentScene=()=>s.scene==='farm'&&s.village.farmArea==='south'?'Vale Sul':E.locais[s.scene]||'Dornécia';
  function node(tag,text,cls){const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
  function button(label,run,detail,disabled){const b=node('button',label,'action'+(disabled?' blocked':''));b.type='button';
    b.dataset.actionText=label+(disabled||detail||'');
    if(detail||disabled)b.append(node('small',disabled||detail));b.onclick=disabled?()=>toast(disabled):run;return b;}
  function placeToast(){
    const out=$('toast'),touch=matchMedia('(any-pointer: coarse)').matches;
    out.classList.toggle('battle-notice',!touch&&playing&&!area&&s?.scene==='cave');
    const host=touch&&area?document.querySelector('#shade .dialog'):touch&&playing?$('touchStatus'):document.body;
    if(out.parentElement!==host)host.append(out);
  }
  function toast(msg,duration=3000){if(!msg)return;placeToast();$('toast').textContent=msg;$('toast').hidden=false;clearTimeout(toastTimer);
    toastTimer=setTimeout(()=>$('toast').hidden=true,duration);}
  function dismissToast(){clearTimeout(toastTimer);$('toast').hidden=true;}
  let pendingCampaign=null;
  function persist(){
    if(!playing)return false;
    if(!E.salvar(s,storageMode())){
      if(mode==='campanha')pendingCampaign=E.conflito(s)?null:s;
      $('saveWarning').textContent=storageError();$('saveWarning').hidden=false;
      if(!storageWarned)toast(storageError());
      storageWarned=true;return false;
    }
    $('saveWarning').hidden=true;
    storageWarned=false;
    if(mode==='campanha'){saved=s;pendingCampaign=null;}
    return true;
  }
  function storageError(){
    if(E.inventarioInvalido(s))return 'O inventário contém dados inválidos. O último save foi preservado.';
    return E.conflito(s)?'Outra aba atualizou esta partida. Abra o menu para carregar o save mais recente.':'Armazenamento indisponível. A partida continua nesta aba.';
  }
  function atualizarCombo(){
    const faixa=$('comboHud'),combo=s.scene==='cave'&&!s.adv.dead&&Aventura.comboInfo(s);
    const resposta=s.scene==='cave'&&!s.adv.dead&&Aventura.reactionReady(s);
    const light=$('touchDeck').querySelector('[data-touch-action="light"]');
    light.classList.toggle('resposta',resposta);
    faixa.hidden=!combo&&!resposta;
    if(resposta){
      const text=Idioma.escolher('Contra-ataque +25%','Counter +25%');
      if(faixa.dataset.combo!==text){
        faixa.dataset.combo=text;
        faixa.title=text;
        const tecla=node('kbd','X');tecla.classList.add('proximo');
        faixa.replaceChildren(node('span',text),tecla);
      }
      return;
    }
    if(!combo)return;
    const {name,keys,effect,step}=combo;
    if(faixa.dataset.combo!==name){
      faixa.dataset.combo=name;
      delete faixa.dataset.step;
      faixa.title=Idioma.escolher('Combo da arma · ','Weapon combo · ')+name+' · '+effect;
      faixa.replaceChildren(node('span','Combo · '+name),...[...keys].map(key=>node('kbd',key)));
    }
    if(faixa.dataset.step===String(step))return;
    faixa.dataset.step=step;
    [...faixa.querySelectorAll('kbd')].forEach((tecla,i)=>{
      tecla.classList.toggle('concluido',i<step);
      tecla.classList.toggle('proximo',i===step);
    });
  }
  function updateHud(){
    if(s?.village?.cabana?.aviso&&playing){
      const aviso=s.village.cabana.aviso;delete s.village.cabana.aviso;
      toast(aviso,5000);
    }
    $('touchDeck').classList.toggle('in-cave',s.scene==='cave');
    $('touchDeck').classList.toggle('free-dash',(s.scene==='farm'||s.scene==='town')&&!AnexosFazenda.dentro(s));
    const dodgeButton=$('touchDeck').querySelector('[data-touch-action="dodge"]');
    const dodgeLabel=s.scene==='cave'?Idioma.escolher('Esquiva','Dodge'):'Dash';
    if(dodgeButton&&dodgeButton.textContent!==dodgeLabel){
      dodgeButton.textContent=dodgeLabel;
      dodgeButton.setAttribute('aria-label',dodgeLabel);
    }
    syncTouchSkills();
    globalThis.RodasCombate?.atualizar();
    updateQuestTracker();
    $('place').textContent=s.adv?.festivalMatch?(s.adv.festivalMatch.escort?'Estrada da caravana':'Arena do portão'):s.scene==='cave'?Aventura.biomeName(s.adv.floor,s.adv)+' · '+s.adv.floor:s.scene==='interior'?Aldeia.homeName(s.house):AnexosFazenda.dentro(s)?.nome||currentScene();
    $('date').textContent='Dia '+((s.day-1)%28+1)+Idioma.escolher(' de ',' of ')+season[Math.floor((s.day-1)/28)%4];
    const letter=ConvitesMoradores.active(s),calendarButton=$('date').parentElement;
    const badge=letter&&!letter.late?(letter.r.state==='pending'?bagText('✉ Convite','✉ Invitation'):
      letter.due?bagText('✦ Hoje ','✦ Today ')+letter.start+'h':bagText('✓ Marcado','✓ Booked')):'';
    const occasion=badge||(Aldeia.calendar(s).festival?'✦ Festival':'');
    if(occasion)calendarButton.dataset.invite=occasion;
    else delete calendarButton.dataset.invite;
    const moon=$('moonHud'),lunarText=CicloLunar.hud(s);
    const alert=$('nyxAlert');
    if(alert){
      const a=NoitesNyx.threat(s),watch=s.village?.nyx?.watch;
      let message='';
      if(a){
        const action=!a.pos?(a.area==='south'?'Vá ao Vale Sul':'Volte à fazenda'):!a.near?'Aproxime-se':a.remaining?'Recarregando…':'F ou toque na sombra · 2 vigor';
        message='✦ Nyx · canteiro '+(a.index+1)+' · '+Math.ceil(a.left)+' s · '+action+' · '+a.hits+'/2';
      }else if(watch&&NoitesNyx.scene(s)?.lost.length)message='Nyx alcançou a lavoura · confira as proteções na vigília';
      if(!message&&s.scene==='cave')message=Aventura.equipmentWarning(s.adv);
      alert.hidden=!message;
      if(alert.textContent!==message)alert.textContent=message;
    }
    if(moon){moon.hidden=!lunarText;moon.textContent=lunarText;}
    $('time').textContent=fmtHour(s.hour);$('gold').textContent=s.gold;
    HudHeroi.update(s,Aventura.limits(s),mode==='teste',Idioma.escolher);
    atualizarCombo();
    $('testBack').hidden=mode!=='teste';$('tutorial').hidden=!s.tutorial||!playing||s.scene!=='farm';
    $('near').textContent=nearLabel||'Interagir';
    const ids=s.quick||[],quick=$('quickHud'),bindings=JSON.stringify([Idioma.atual(),ids]);
    quick.hidden=!ids.some(Boolean);
    if(quick.dataset.items!==bindings){
      quick.dataset.items=bindings;quick.replaceChildren();
      ids.forEach((id,i)=>{
        if(!id)return;
        const b=node('button'),quantity=node('b');quantity.dataset.quantity='';
        b.type='button';b.dataset.quickItem=id;b.title=Idioma.escolher('Atalho ','Shortcut ')+(i+1);
        b.append(node('span',Mochila.nome(id)),quantity);
        b.onclick=()=>run('pack:use:'+i);quick.append(b);
      });
    }
    for(const b of quick.children){
      const count=s.bag[b.dataset.quickItem]||0,quantity=b.lastElementChild;
      if(quantity.textContent!==String(count)){
        quantity.textContent=String(count);
        b.setAttribute('aria-label',b.title+' · '+b.firstElementChild.textContent+' · '+count+Idioma.escolher(' na mochila',' in backpack'));
      }
      const unavailable=!count||!!s.adv.dead;
      if(b.disabled!==unavailable)b.disabled=unavailable;
    }
  }
  function latestCampaign(){
    if(pendingCampaign){
      if(E.salvar(pendingCampaign,campaign)){saved=pendingCampaign;pendingCampaign=null;return saved;}
      if(!E.conflito(pendingCampaign))return pendingCampaign;
      pendingCampaign=null;
    }
    const slot=E.inspecionar(campaign);
    if(slot.status==='invalido')return null;
    return slot.state||saved||E.reiniciar(campaign,null);
  }
  let controls;
  function title(){
    Som.abertura();
    controls?.reset();
    if(playing)persist();
    close(false);playing=false;placeToast();$('game').hidden=true;$('title').hidden=false;
    document.querySelector('.top').hidden=true;
    updateTitleSave();
    $('start').focus({preventScroll:true});
  }
  const unsaved=new Map();
  const slotButtons=E.campanhas.map((id,index)=>{
    const b=node('button',String(index+1));
    b.onclick=()=>{
      if(playing||id===campaign)return;
      unsaved.set(campaign,pendingCampaign);
      campaign=id;
      pendingCampaign=unsaved.get(id)||null;
      saved=null;
      updateTitleSave();
    };
    $('save-slots').append(b);
    return b;
  });
  function updateTitleSave(){
    const slot=E.inspecionar(campaign),invalid=slot.status==='invalido';
    saved=invalid?null:pendingCampaign||slot.state||(slot.status==='indisponivel'?saved:null);
    slotButtons.forEach((b,index)=>{
      const id=E.campanhas[index],active=id===campaign;
      const info=active?slot:E.inspecionar(id);
      const data=active?saved:unsaved.get(id)||info.state;
      b.setAttribute('aria-pressed',String(active));
      b.classList.toggle('filled',!!data);
      b.title=bagText('Campanha ','Campaign ')+(index+1)+' · '+(data?bagText('Dia ','Day ')+data.day:
        info.status==='vazio'?bagText('Livre','Empty'):bagText('Indisponível','Unavailable'));
      b.setAttribute('aria-label',b.title);
    });
    $('new-title').hidden=!saved;
    $('save-summary').hidden=!saved&&!invalid;
    $('start').disabled=invalid;
    if(invalid)$('save-summary').textContent='Não foi possível ler esta campanha. O arquivo original continua salvo neste navegador.';
    else if(saved){
      const pending=[...(saved.village?.jobs||[]),...Object.values(saved.village?.process||{}),saved.village?.book];
      const batches=Object.values(saved.origin?.stores||{}).flatMap(map=>Object.values(map)).concat(pending.filter(Boolean).map(job=>job.originLots||[]));
      const held=batches.reduce((n,rows)=>n+rows.reduce((sum,row)=>sum+(row.kind==='invalid'?row.n:0),0),0);
      $('save-summary').textContent='Dia '+saved.day+' · '+(E.locais[saved.scene]||'Dornécia')+' · Nível '+saved.level+
        (held?' · Revenda bloqueada por origem desconhecida ('+held+' un.)':'');
    }
    $('start').replaceChildren(document.createTextNode(saved?'Continuar campanha ':'Iniciar campanha '),node('span','→'));
  }
  window.addEventListener('storage',event=>{
    if(!playing && (event.key===null||E.campanhas.some(id=>event.key==='cindars-hope.web.v1.'+id))){
      updateTitleSave();
    }
  });
  function play(state,kind){
    controls?.reset();
    if(!state||(kind==='campanha'&&E.inspecionar(campaign).status==='invalido')){title();return;}
    if(kind==='campanha')E.salvarExtra('ultimaCampanha',campaign);
    dismissToast();
    s=state; mode=kind;playing=true;nearLabel='';storageWarned=false;lastTick=performance.now();close(false);
    $('game').hidden=false;$('title').hidden=true;document.body.classList.toggle('compact',layout==='lateral');
    document.querySelector('.top').hidden=false;
    updateHud();persist();if(s.adv?.dead)open('corpse');else if(s.village?.fountainVisit)open('fountainVisit');else if(kind==='campanha'&&Number.isInteger(s.intro)&&s.intro>=0)open('intro');else $('world').focus({preventScroll:true});
    toast(Aventura.healingBlock(s),7500);
  }
  function travel(scene){
    if(s.adv?.festivalMatch){toast(Aventura.leaveFestival(s));persist();updateHud();return;}
    if(!Object.hasOwn(E.locais,scene))return;
    if(s.adv?.dead){open('corpse');return;}
    if(scene===s.scene){close();return;}
    if(s.scene==='interior'&&scene==='town'){run('v:leave');return;}
    const from=s.scene;
    if(from==='cave'){s.adv.charge=null;s.adv.chargingSkill=null;s.adv.zone=null;}
    let road,discoveryXp=0;
    if(scene==='interior'){
      Aventura.land(s,'town');
      const inn=EnderecosCidade.byId.Inn;
      s.x=inn.x;s.y=inn.y;E.dispatch(s,'v:enter:House_Inn');
    }else if(scene==='town'||scene==='farm'){
      road=Aventura.land(s,scene==='farm'&&from==='cave'?'mine':scene);
    }else if(scene==='cave'){
      Aventura.land(s,'cave');
      road={facing:'down'};
      discoveryXp=Aventura.arrive(s,PisoCaverna.patamar('ascent'));
    }
    if(scene==='cave' && s.village)s.village.visitedCave=true;
    s.tutorial=false;nearLabel='';close(false);world?.effect('travel',road);
    const arrival=currentScene()+(discoveryXp?' · +'+discoveryXp+' XP':'');
    E.nota(s,'Chegada · '+arrival);updateHud();persist();
    const warning=Aventura.healingBlock(s);
    toast(warning||arrival,warning?7500:3000);
  }
  let guardInput=null;
  function releaseGuard(input){
    if(guardInput===null||(input!=null&&input!==guardInput))return;
    guardInput=null;
    if(Aventura.guardActive(s))Aventura.endGuard(s);
    persist();
  }
  const filaAtaque=ControlesCampanha.filaAtaque();
  let ctrlSolo=null;
  function cancelarEntrada(){ctrlSolo=null;filaAtaque.cancelar();}
  function run(id,guardSource=null){
    if(!area&&(id==='av:light'||id==='av:heavy')&&filaAtaque.pedir(s,id))return;
    if(/^av:(dodge|dash|block|charge|magic|slot|release)\b/.test(id))filaAtaque.cancelar();
    if(physicalStation?.area==='plots'&&(id==='v:plots:prev'||id==='v:plots:next')){
      const {index,plots}=s.village,step=id==='v:plots:next'?1:-1;
      if(world.walkTo('plots',(index+step+plots.length)%plots.length))close();
      else toast('Sem passagem até este canteiro.');
      return;
    }
    if(id==='v:forest:stone'&&s.scene==='farm'){
      const rock=Afloramentos.stones(s)[0];
      if(!rock.ready&&world.walkTo('outcrop:'+rock.id))close();
      else toast(rock.ready?'A rocha volta no dia '+rock.ready+'.':'Sem passagem até a encosta.');
      return;
    }
    if(area==='services'&&s.scene==='town'&&id.startsWith('v:find:')){
      if(world.walkTo('npc:'+id.slice(7)))close();else toast('Morador indisponível neste local.');return;
    }
    if(['doors','market','services','tavern'].includes(area)&&s.scene==='town'&&/^v:(door|cross):House_/.test(id)){
      if(world.walkTo('door:'+id.split(':')[2]))close();
      else toast('Sem passagem até esta porta.');
      return;
    }
    if(id.startsWith('v:interior:room:')&&world){
      if(world.walkTo(id.slice(11))){close();return;}
      toast('Sem passagem até este cômodo.');return;
    }
    const olhar=id==='av:dodge'?globalThis.MiraControle?.heading(s):null;
    if(s.scene==='cave'&&s.adv&&world)s.adv.heading=id==='av:dodge'?world.dodgeHeading(olhar):globalThis.MiraControle?.heading(s)||world.heading();
    const friendId=area==='visitors'?s.village?.visitor:s.village?.chosen;
    const bondBefore=s.village?.friend?.[friendId]||0;
    const wellLevel=()=>id==='v:well:fill'?s.village.water:(s.bag.item_material_water||0);
    const wellBefore=id.startsWith('v:well:')?wellLevel():null;
    const care=/^v:(?:animals|care):(pet|brush|feed|collect|treat|tonic):(animal_[a-z]+(?:#\d+)?)$/.exec(id);
    const careField=care&&({pet:'lastPet',brush:'lastBrush',feed:'fed',collect:'stock',treat:'lastTreat',tonic:'lastTonic'})[care[1]];
    const careBefore=care&&s.village.herd[care[2]]?.[careField];
    const dish=id.startsWith('v:domestic:eat:')?id.slice('v:domestic:eat:'.length):null;
    const portions=dish&&s.bag[dish];
    const ruralItem=id.startsWith('v:land:')?id.split(':')[5]:null;
    const stockBefore=s.bag[ruralItem]||0;
    const lastWake=s.village?.lastWake;
    const before=s.scene,energyBefore=s.energy,floor=s.adv?.floor,origin={x:s.x,y:s.y},oldEffect=s.adv?.effect,msg=E.dispatch(s,id);lastAction=id;
    const dormiu=s.village?.lastWake!==lastWake;
    if(dormiu)PlantaCabana.iniciarSono(s);
    const served=dish&&s.village.daily.meal===dish&&(s.bag[dish]||0)<portions;
    if(served)globalThis.CasaAmpliada?.serve(s);
    const tended=care&&s.village.herd[care[2]]?.[careField]!==careBefore;
    if(tended)globalThis.ArteRebanho?.care(care[2],care[1]);
    if(id==='av:block'&&guardSource!=null&&s.adv?.effect!==oldEffect&&Aventura.holdGuard(s))guardInput=guardSource;
    const travelled=before!==s.scene||(s.scene==='cave'&&floor!==s.adv?.floor);
    if(travelled){cancelarEntrada();nearLabel='';world?.effect('travel',s.scene==='farm'&&before==='cave'?{facing:'down'}:null);}
    const filled=wellBefore!==null&&wellLevel()>wellBefore;
    if(id.startsWith('v:outcrop:')||id.startsWith('v:land:')||id.startsWith('v:stroke:')){if(s.energy<energyBefore||stockBefore>(s.bag[ruralItem]||0))world?.effect(id,origin);}
    else if(filled)world?.effect(id,{...origin,level:wellBefore});
    else if(wellBefore===null&&(!id.startsWith('av:')||s.adv?.effect!==oldEffect))world?.effect(id,olhar?{...origin,olhar}:origin);
    const browsing=id==='av:unselect'||id.startsWith('av:tree:')||id.startsWith('av:node:')||id.startsWith('pack:select:')||id==='av:equipMode';
    if(!browsing)Som.effect(id);
    const talking=/^v:(residents|visitors):(talk$|say:)/.test(id);
    const spoken=talking&&Aldeia.info(s,area)[1]===msg;
    s.tutorial=false;updateHud();persist();
    if(!s.adv.dead&&!s.village.fountainVisit&&/^(v:ascent:audience:|v:interior:page|v:quests:finish:|v:quests:council|v:residents:talk|av:integrate:)/.test(id)&&Continuidade.current(s)){
      $('toast').hidden=true;physicalStation=null;open('continuity');return;
    }
    if(id==='av:respawn'&&s.village.fountainVisit){
      $('toast').hidden=true;physicalStation=null;open('fountainVisit');return;
    }
    if(spoken||id.startsWith('v:quests:vida:')||msg==='Golpe no ar.'||id.startsWith('av:ending:')&&s.adv.confirm===id.slice(3))$('toast').hidden=true;
    else if(!browsing){
      const combat=s.scene==='cave'&&!area&&/^av:(dodge|dash|block|charge|release|breathe|light|heavy|slot|magic)\b/.test(id);
      const warning=Aventura.healingBlock(s);
      if(warning&&(travelled||msg===warning))toast(warning,7500);
      else if(!combat||s.adv?.effect===oldEffect&&s.energy===energyBefore&&/mana|vigor|munição|flechas|indisponível|silenciad/i.test(msg))toast(msg,id.startsWith('av:inspect:')?Math.min(15000,Math.max(5500,(msg?.length||0)*65)):3000);
    }
    if(s.hp<=0 && area!=='corpse')open('corpse');
    else if(dormiu||served||area&&Mochila.pendingUse(s)&&id.startsWith('pack:'))close();
    else if(/^v:home:(visit:|wake:|sleep)/.test(id)||filled||id.startsWith('v:projects:room:')||tended&&id.startsWith('v:care:')||travelled||(area==='character'&&id==='av:cast'&&s.adv.pendingSpell)){close();}
    else if(id==='v:residents:selectshop'&&s.village.activeCounter===s.village.chosen)open('market','residents');
    else if(area){
      refresh();
      const bond=$('panelBody').querySelector('.talk-title'),gain=(s.village?.friend?.[friendId]||0)-bondBefore;
      if(bond&&gain&&/^v:(residents|visitors):(talk|say|gift|moment)/.test(id)){
        const change=node('strong','♥ '+(gain>0?'+':'')+gain,'bond-gain');
        change.setAttribute('aria-label',gain+bagText(' de amizade',' friendship'));
        change.setAttribute('role','status');bond.append(change);
      }
      if(spoken||id.startsWith('av:ending:')||id==='av:respec')$('panelBody').scrollTop=0;
    }
  }
  function close(focus=true){
    if(area==='fountainVisit'&&s?.village?.fountainVisit){delete s.village.fountainVisit;persist();}
    MoveisVale.panel(s,'');
    if(area==='decor'||area==='move')GestaoFazenda.get(area).cancel?.(s);
    if(bagDiscard){Mochila.cancelDiscard(s);bagDiscard=null;}
    releaseMovie?.();physicalStation=null;
    if(s?.village?.activeCounter){s.village.activeCounter=null;persist();}
    $('shade').hidden=true;area='';trail.length=0;placeToast();
    for(const el of document.querySelectorAll('.top,main'))el.inert=false;
    if(focus){if(playing)$('world').focus({preventScroll:true});else if(lastFocus?.isConnected)lastFocus.focus();}
  }
  // Um toque de combate já iniciado pode terminar sobre um botão da recuperação.
  let recoveryReady=0;
  $('shade').addEventListener('click',ev=>{
    if(area==='corpse'&&ev.detail>0&&performance.now()<recoveryReady){
      ev.preventDefault();ev.stopImmediatePropagation();
    }
  },true);
  function open(id,origin=''){
    globalThis.RodasCombate?.cancelar();
    cancelarEntrada();
    controls?.cancel();
    releaseGuard();
    resetStick();
    cancelTouchSlot();
    if(id===area)return;
    if(id==='corpse'&&s.adv.dead)recoveryReady=performance.now()+350;
    if(id!=='battle'&&(s?.adv?.pendingSpell||s?.adv?.chargingSkill)){Aventura.cancelSpell(s);s.adv.chargingSkill=null;persist();}
    bagMode='';
    if(id==='inventory'){bagPage=0;bagSelection=-1;bagShowEmpty=true;}
    if(id==='character'){
      characterDestination=['skills','battle'].includes(origin)?'preparation':'overview';
      if(characterDestination!=='preparation')preparedAction='';
    }
    if(id==='shipping')shippingItem='';
    if(id==='quests'){journalSelection=origin==='council'?Continuidade.trial:s.village.trackedQuest||'';journalArchive=false;}
    if(id==='travel'){
      atlasQuest=origin==='quests'?journalSelection:'';
      const target=atlasQuest&&AtlasVaalara.tracked(s,world.mapSpots(),atlasQuest);
      atlasPage=target?.pin?.page||target?.region||AtlasVaalara.local(s);
    }
    if(!area)lastFocus=document.activeElement;
    if(origin&&origin===area){
      const field=[...$('panelBody').querySelectorAll(modalFields)].indexOf(document.activeElement);
      trail.push({id:area,scroll:$('panelBody').scrollTop,field,query:$('panelBody').querySelector('.journey-filters input')?.value});
    }else trail.length=0;
    for(const el of document.querySelectorAll('.top,main'))el.inert=true;
    area=id;$('shade').hidden=false;placeToast();refresh();$('panelBody').scrollTop=0;
    if(id==='character'&&characterDestination==='preparation'){
      const slot=editingSlot;
      const target=preparedAction?document.querySelector('#prepared-slot-'+slot):document.querySelector('#prepared-spell');
      focusChoice(target);preparedAction='';
    }else if(id==='intro')$('panelBody').querySelector('.arrival-next').focus({preventScroll:true});
    else $('close').focus({preventScroll:true});
  }
  function back(){
    if(area==='inventory'&&bagMode){cancelBagMode();return;}
    if(area==='decor'||area==='move')GestaoFazenda.get(area).cancel?.(s);
    if(area==='bagDiscard'){Mochila.cancelDiscard(s);bagDiscard=null;}
    if(area==='intro'){
      s.intro=-1;persist();
      if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
        $('game').animate([{opacity:0},{opacity:1}],{duration:850,easing:'ease-out'});
    }
    if(playing&&s.adv?.dead){open('corpse');return;}
    const previous=trail.pop();
    if(!previous){close();return;}
    area=previous.id;refresh();
    if(previous.query){
      const search=$('panelBody').querySelector('.journey-filters input');
      search.value=previous.query;search.dispatchEvent(new Event('input'));
    }
    const field=$('panelBody').querySelectorAll(modalFields)[previous.field];
    (field||$('close')).focus({preventScroll:true});$('panelBody').scrollTop=previous.scroll;
  }
  function beginTest(scene,target,preset){
    if(playing)persist();
    const source=mode==='campanha' && playing?s:latestCampaign();
    const copy=E.copiaTeste(source||E.novo(),preset);play(copy,'teste');
    if(scene)travel(scene);
    if(target){world.focus(preset==='v-noite'?'nyx':target);open(target);}
    updateHud();persist();
  }
  function returnCampaign(){const campaign=latestCampaign();play(campaign,'campanha');if(campaign&&!Aventura.healingBlock(campaign))toast('Campanha retomada');}
  function addGroup(body,name,items){if(!items.length)return;body.append(node('h3',name));const grid=node('div',null,'linkset');
    for(const item of items)grid.append(item);body.append(grid);}
  function jump(body){
    body.append(node('p','Abra uma situação em uma cópia da campanha. Use “Voltar à campanha” para retomar de onde parou.','info'));
    body.append(button('Procurar no catálogo',()=>open('catalog','jump'),'Itens, receitas, moradores, inimigos e habilidades por nome ou ID.'));
    body.append(button(labels.animation,()=>open('animation','jump')),button(labels.powers,()=>open('powers','jump')));
    if(E.carregar('teste'))body.append(button('Retomar a última cópia de teste',()=>play(E.carregar('teste'),'teste')));
    for(const [scene,areas] of Object.entries(routes)){
      addGroup(body,E.locais[scene],[button('Explorar '+E.locais[scene],()=>beginTest(scene)),...areas.map(a=>button(labels[a],()=>beginTest(scene,a)))]);
    }
    addGroup(body,'Personagem', ['inventory','character','skills','bestiary','calendar'].map(a=>button(labels[a],()=>beginTest(null,a))));
    addGroup(body,'Biomas da caverna',Aventura.biomeJourneys.map(([id,label])=>button(label,()=>beginTest(null,null,id))));
    for(const g of all())addGroup(body,g===Aldeia?'Vida em Dornécia':g===Aventura?'Marcos da aventura':'Marcas e altares',g.presets.map(([id,label])=>button(label,()=>beginTest(null,g.presetArea?.(id),id))));
    const index=node('select');index.setAttribute('aria-label','Ir para uma seção');index.append(new Option('Ir para uma seção…',''));
    const sections=[...body.querySelectorAll('h3')];
    sections.forEach((heading,i)=>index.append(new Option(heading.textContent,i)));
    index.onchange=()=>{
      if(index.value==='')return;
      const heading=sections[Number(index.value)];
      heading.scrollIntoView({block:'start'});
      heading.nextElementSibling.querySelector('button:not([hidden])')?.focus({preventScroll:true});
      index.value='';
    };
    const filters=node('div',null,'journey-filters'),search=node('input'),empty=node('p','Nenhuma jornada encontrada.','hint');
    search.type='search';search.placeholder='Buscar jornada';search.setAttribute('aria-label','Buscar jornada');
    empty.hidden=true;filters.append(search,index);body.prepend(filters);body.append(empty);
    const fold=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    search.oninput=()=>{
      const term=fold(search.value.trim());let hits=0;
      sections.forEach((heading,i)=>{
        const grid=heading.nextElementSibling,groupMatch=fold(heading.textContent).includes(term);
        let shown=0;
        for(const action of grid.children){
          action.hidden=!groupMatch&&!fold(action.textContent).includes(term);
          if(!action.hidden)shown++;
        }
        heading.hidden=grid.hidden=index.options[i+1].disabled=shown===0;hits+=shown;
      });
      empty.hidden=hits>0;
    };
  }
  const catalogGroups={items:'Itens',recipes:'Receitas',shops:'Lojas',people:'Moradores',animals:'Animais',
    homes:'Interiores',enemies:'Inimigos',weapons:'Armas',spells:'Magias',nodes:'Árvore de habilidades'};
  function catalog(body){
    const filters=node('div',null,'catalog-filters'),choose=node('select'),search=node('input'),count=node('p',null,'hint'),list=node('div',null,'action-list');
    choose.setAttribute('aria-label','Catálogo');search.type='search';search.placeholder='Pesquisar nome ou ID';search.setAttribute('aria-label',search.placeholder);
    for(const [id,label] of Object.entries(catalogGroups))choose.append(new Option(label,id));
    filters.append(choose,search);body.append(filters,count,list);
    let limit=30;
    const fold=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
    function populate(){
      const key=choose.value,table=AldeiaDados[key]||AventuraDados[key]||{},term=fold(search.value);
      const entries=Object.entries(table).map(([id,d])=>[id,key==='homes'?Aldeia.homeName(id):key==='items'?Aldeia.label(id):(d.name||id)])
        .filter(([id,name])=>fold(id+' '+name).includes(term)).sort((a,b)=>a[1].localeCompare(b[1],'pt-BR'));
      count.textContent=entries.length+' registros · abrir prepara uma cópia de teste.';list.replaceChildren();
      for(const [id,name] of entries.slice(0,limit)){const entry=button(name,()=>{
        if(playing)persist();
        const copy=E.copiaTeste(mode==='campanha'&&playing?s:latestCampaign()||E.novo());
        let target;
        if(key==='items'){copy.bag[id]=(copy.bag[id]||0)+1;
          if(!Mochila.sync(copy)){copy.bag={[id]:1};Mochila.sync(copy);}
          copy.selectedItemSlot=copy.pack.findIndex(slot=>slot?.id===id);target='inventory';
        }else target=(Object.hasOwn(AldeiaDados,key)?Aldeia:Aventura).preview(copy,key,id);
        if(!target){toast('Registro sem situação de teste disponível.');return;}
        play(copy,'teste');world.focus(target);open(target);persist();
      },id);
        if(key==='items')entry.prepend(bagIcon(id));
        list.append(entry);
      }
      if(entries.length>limit)list.append(button('Mostrar mais',()=>{limit+=30;populate();}));
    }
    choose.onchange=search.oninput=()=>{limit=30;populate();};populate();
  }
  function floorplan(body){
    const g=Mundo.interiorGeo(s),canvas=document.createElement('canvas');
    canvas.width=610;canvas.height=326;canvas.style.cssText='width:100%;height:auto;background:#432535;border:3px double #edba72';
    canvas.setAttribute('aria-label','Planta de '+Aldeia.homeName(s.house)+' com posição atual e áreas reservadas');
    const ctx=canvas.getContext('2d'),[w,h]=g.layout.size;
    for(const r of g.layout.rooms){
      const [id,x,y,rw,rh]=r,l=8+(x/w+.5)*594,t=8+(.5-(y+rh)/h)*310,bw=rw/w*594,bh=rh/h*310;
      ctx.fillStyle=g.locked(id)?'#4b3342':s.village.room===id?'#1e5554':'#674331';ctx.fillRect(l+1,t+1,bw-2,bh-2);
      ctx.strokeStyle='#b57b47';ctx.strokeRect(l+4,t+4,bw-8,bh-8);
      ctx.fillStyle='#f0c37b';for(const a of [l+3,l+bw-7])for(const b of [t+3,t+bh-7])ctx.fillRect(a,b,4,4);
      ctx.save();ctx.beginPath();ctx.rect(l+3,t,bw-6,bh);ctx.clip();ctx.fillStyle='#fff2d2';ctx.textAlign='center';ctx.font='bold 18px Georgia, "Times New Roman", serif';
      ctx.fillText(Idioma.texto(Aldeia.roomName(id)),l+bw/2,t+bh/2,Math.max(1,bw-16));
      if(g.locked(id)){ctx.font='11px "Segoe UI", system-ui, sans-serif';ctx.fillStyle='#dbc8b8';ctx.fillText(Idioma.escolher('Reservado','Reserved'),l+bw/2,t+bh/2+16);}ctx.restore();
    }
    ctx.fillStyle='#f8d57c';ctx.beginPath();ctx.arc(8+(s.x*1536-g.X(-w/2))/(g.X(w/2)-g.X(-w/2))*594,8+(s.y*1024-g.Y(h/2))/(g.Y(-h/2)-g.Y(h/2))*310,5,0,Math.PI*2);ctx.fill();
    body.append(canvas);
  }
  const skillSummaries={
    skill_crafting_bomba_improvisada:['Arremesse uma bomba fabricada para atingir inimigos próximos ao impacto.','Throw a crafted bomb to strike enemies near the impact.'],
    skill_crafting_field_patch:['Use um kit básico para reparar a arma principal.','Use a basic kit to repair your main-hand weapon.'],
    skill_crafting_irrigador_portatil:['Consuma uma carga para regar os canteiros próximos.','Spend a charge to water nearby plots.'],
    skill_crafting_marca_eficiencia:['Reduza temporariamente o vigor gasto ao cultivar ou fabricar.','Temporarily reduce stamina spent farming or crafting.'],
    skill_crafting_quick_repair:['Use um kit padrão para reparar a arma após um breve preparo.','Use a standard kit to repair your weapon after a short preparation.'],
    skill_magic_chama_breve:['Uma chama curta pode incendiar o alvo.','A short flame has a chance to burn its target.'],
    skill_magic_elemental_ward:['Erga uma guarda que absorve impactos elementais.','Raise a ward that absorbs elemental hits.'],
    skill_magic_fire_spark:['Lance um projétil de fogo.','Launch a fire projectile.'],
    skill_magic_ice_bind:['Gelo fere o alvo e reduz sua velocidade.','Ice damages the target and slows it down.'],
    skill_magic_lightning_chain:['O raio salta do alvo para outro inimigo próximo.','Lightning jumps from the target to another nearby enemy.'],
    skill_magic_rajada_gelida:['Uma rajada curta de gelo desacelera o inimigo.','A short burst of ice slows the enemy.'],
    skill_magic_slowing_sigils:['Crie uma área de sigilos que desacelera os inimigos.','Create a field of sigils that slows enemies.'],
    skill_magic_toxic_cloud:['A nuvem de veneno causa dano ao longo do tempo.','A poison cloud deals damage over time.'],
    skill_melee_avanco_aco:['Avance sobre o inimigo à frente e golpeie.','Close the distance to the enemy ahead and strike.'],
    skill_melee_battle_dash:['Avance na direção em que está olhando.','Dash in the direction you are facing.'],
    skill_melee_grito_desafio:['Provoque inimigos próximos e resista ao desequilíbrio.','Taunt nearby enemies and resist stagger.'],
    skill_melee_investida_quebra_guarda:['Invista contra a postura do alvo para quebrar sua guarda.','Charge the target to damage its posture and break its guard.'],
    skill_melee_leap_attack:['Salte e golpeie em arco ao aterrissar.','Leap and strike in an arc as you land.'],
    skill_melee_offhand_cut:['Ataque de perto com a arma secundária.','Strike at close range with your off-hand weapon.'],
    skill_melee_whirl_cut:['Gire a arma para alcançar alvos ao seu redor.','Swing your weapon in a circle to hit surrounding targets.'],
    skill_ranged_bleeding_arrow:['Uma flecha faz o alvo sangrar.','Shoot an arrow that makes its target bleed.'],
    skill_ranged_charged_shot:['Segure o disparo e solte para aumentar dano e alcance.','Hold the shot and release to increase damage and range.'],
    skill_ranged_line_piercer:['Dispare através dos inimigos alinhados.','Fire through enemies standing in a line.'],
    skill_ranged_marked_prey:['Marque a presa para seus próximos tiros causarem mais dano.','Mark your prey so your next shots deal more damage.'],
    skill_ranged_multishot_fan:['Dispare três flechas em leque.','Fire three arrows in a fan.'],
    skill_survival_campo_seguro:['Monte um acampamento para aliviar a fome e o cansaço na caverna.','Set up camp to ease hunger and fatigue in the cave.'],
    skill_survival_instinto_sobrevivencia:['Revele ameaças próximas na caverna por um breve período.','Briefly reveal nearby threats in the cave.'],
    skill_survival_isca_improvisada:['Distraia criaturas próximas com uma isca. Chefe é imune.','Distract nearby creatures with bait. Bosses are immune.'],
    skill_survival_kit_emergencia:['Use um kit para recuperar vigor e reduzir o cansaço.','Use a kit to restore stamina and reduce fatigue.'],
    skill_survival_last_breath:['Recupere vida e ganhe uma barreira uma vez por expedição.','Once per expedition, recover health and gain a barrier.'],
    skill_survival_sinal_retirada:['Ao se afastar da ameaça, mova-se mais rápido e gaste menos vigor com a esquiva.','While retreating from a threat, move faster and spend less stamina dodging.'],
    melee_capstone_battle_rhythm:['Quebre uma guarda para fortalecer seus golpes por 8 s.','Break a guard to empower your melee hits for 8 s.'],
    ranged_capstone_eagle_focus:['A primeira Presa Marcada do encontro ativa sua afinidade enquanto o alvo vive.','The first Marked Prey of an encounter activates your affinity while the target lives.'],
    magic_capstone_elemental_confluence:['Gaste 35% da mana máxima em magias em até 6 s para preparar sua afinidade.','Spend 35% of maximum mana on spells within 6 s to prime your affinity.'],
    survival_capstone_caveborn:['Uma vez por expedição, reaja quando a vida cair abaixo de 25% ou o vigor abaixo de 15%.','Once per expedition, react when health falls below 25% or stamina below 15%.'],
    crafting_capstone_master_artisan:['Prepare a Forja Viva antes de iniciar uma receita elegível.','Prepare the Living Forge before starting an eligible recipe.']
  };
  function markPoints(tab,number){
    tab.querySelector('.point-star')?.remove();
    if(!(number>0))return;
    const star=node('span',number,'point-star');
    const what=tab.dataset.folio==='character'?bagText('Pontos de atributo','Attribute points'):bagText('Pontos de talento','Talent points');
    star.title=what+' · '+number;star.setAttribute('aria-label',star.title);
    tab.append(star);
  }
  let bookFrame=null;
  function bookState(report=''){
    if(!bookFrame?.isConnected||area!=='skills')return;
    const a=s.adv,skills={},levels={};
    const tab=$('panelBody').querySelector('[data-folio=skills]');
    if(tab)markPoints(tab,a.points);
    for(const kit of GrimorioDados.kits)levels[kit.key]=Grimorio.allyLevel(s,'npc_'+kit.key);
    for(const d of Object.values(Grimorio.catalog)){
      const stats=d.fx?Array.from({length:d.maxRank},(_,i)=>Aventura.grimProfile(s,d.id,i+1)):[];
      skills[d.id]={stats,action:d.action,practice:d.fx?Grimorio.practice(a,d.id):0,reason:Grimorio.check(a,d),entry:Grimorio.entryHint(a,d.id),block:d.action?Grimorio.slotBlock(a,d.action):''};
    }
    const slots=a.slots.map(action=>{
      if(!action)return null;
      const d=Grimorio.actions[action];
      return {action,name:AventuraDados.skills[action]?.name||d?.name||action,icon:d?[d.k,d.i]:null};
    });
    const choices={spec:a.specializations||{},evo:a.evolutions||{}},locks={spec:{},evo:{}};
    for(const kind of ['spec','evo']){
      const catalog=kind==='spec'?Grimorio.specialties:Grimorio.evolutions;
      for(const [key,list] of Object.entries(catalog)){
        locks[kind][key]=Object.fromEntries([...list,{id:'none'}].map(({id})=>[id,Grimorio.choiceBlock(s,kind,key,id)]));
      }
    }
    bookFrame.contentWindow.postMessage({bookState:{choices,locks,points:Grimorio.points(a),investments:Grimorio.schools.map(tree=>Grimorio.spent(a,tree)),balance:a.points,level:s.level,party:s.village?.party?.[0],allyMode:a.allyMode,allyReason:a.allyReason,echoes:a.rites?.echoes?.hero,skills,slots,levels,report}},'*');
  }
  window.addEventListener('message',ev=>{
    if(area!=='skills'||!bookFrame?.isConnected||ev.source!==bookFrame.contentWindow||!ev.data?.book)return;
    const m=ev.data;
    if(m.close){back();return;}
    if(Number.isFinite(m.height)){
      bookFrame.style.height=Math.min(2800,Math.max(530,Math.ceil(m.height)+2))+'px';return;
    }
    if(m.ready){bookState();return;}
    if(m.choice){
      const {kind,key,id,expected}=m.choice;
      if(kind!=='spec'&&kind!=='evo')return;
      const catalog=kind==='spec'?Grimorio.specialties:Grimorio.evolutions;
      if(typeof key!=='string'||!Object.hasOwn(catalog,key)||!(id==='none'||catalog[key].some(o=>o.id===id)))return;
      const current=(kind==='spec'?s.adv.specializations:s.adv.evolutions)?.[key]||'none';
      if(current!==expected){bookState('A escolha mudou. Confira antes de trocar.');return;}
      const report=E.dispatch(s,'av:choose:'+kind+':'+key+':'+id);
      persist();updateHud();bookState(report);return;
    }
    if(['protect','pair','attack'].includes(m.allyMode)){
      s.adv.allyMode=m.allyMode;persist();bookState('Tática de companhia atualizada.');return;
    }
    let id;
    if(Object.hasOwn(Grimorio.catalog,m.buy)&&[0,1,2].includes(m.rank))id='av:grim:'+m.buy+':'+m.rank;
    if(Object.hasOwn(Grimorio.catalog,m.equip)&&[0,1,2,3].includes(m.slot)){
      const d=Grimorio.catalog[m.equip],current=s.adv.slots[m.slot]||null;
      if(current!==m.expected){bookState('O atalho mudou. Confira a barra.');return;}
      if(d.action&&(!m.clear||current===d.action))id='av:equipSkill:'+m.slot+':'+(m.clear?'empty':d.action);
    }
    if(id){const report=E.dispatch(s,id);persist();updateHud();bookState(report);}
  });
  function bookPanel(body,acts){
    const legacy=node('details'),summary=node('summary',bagText('Treinos anteriores e especializações','Previous training and specializations'));
    legacy.append(summary);
    bookFrame=node('iframe');bookFrame.title='Grimório de Vaalara';
    bookFrame.id='grimorio';bookFrame.src='grimorio.html?empunhadura=1&pedidos=2';
    bookFrame.style.cssText='display:block;width:100%;height:clamp(560px,75vh,920px);border:0';
    legacy.id='treinos-anteriores';
    if(touchDevice.matches)body.append(legacy,bookFrame);
    else body.append(bookFrame,legacy);
    trainingPanel(legacy,acts);
    const frame=bookFrame;
    legacy.open=body.dataset.legacyOpen==='true';
    const sync=()=>{frame.hidden=legacy.open;frame.style.display=legacy.open?'none':'block'};
    legacy.ontoggle=sync;sync();
  }
  function trainingPanel(body,acts){
    const a=s.adv,book=AventuraDados.nodes,tr=bagText;
    const icons={melee:'weapon_sword_iron',ranged:'weapon_bow_basic',magic:'wand_spark',survival:'item_consumable_potion_hp_small',crafting:'item_tool_pickaxe_basic'};
    const section=node('section',null,'skill-ledger'),head=node('div',null,'training-head');
    head.append(node('strong',a.points+tr(a.points===1?' ponto disponível':' pontos disponíveis',a.points===1?' point available':' points available')),
      button(tr('Preparar magias e habilidades','Prepare spells and skills'),()=>open('character','skills')));
    const tabs=node('div',null,'training-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label',tr('Árvores de habilidades','Skill trees'));
    const treePanel=node('section',null,'training-tiers');treePanel.id='training-content';treePanel.setAttribute('role','tabpanel');treePanel.setAttribute('aria-labelledby','tree-'+a.tree);
    for(const row of acts.filter(r=>r.id.startsWith('av:tree:'))){
      const tree=row.id.split(':')[2],active=tree===a.tree,tab=node('button');
      tab.append(bagIcon(icons[tree]),node('span',row.label));tab.id='tree-'+tree;tab.dataset.tree=tree;tab.setAttribute('role','tab');tab.setAttribute('aria-selected',String(active));
      tab.setAttribute('aria-controls',treePanel.id);tab.tabIndex=active?0:-1;
      tab.onclick=()=>{if(!active)run(row.id);document.getElementById(tab.id)?.focus({preventScroll:true});$('panelBody').scrollTop=0;};tabs.append(tab);
    }
    tabs.onkeydown=ev=>{
      const buttons=[...tabs.children],i=buttons.indexOf(ev.target);
      const next={ArrowLeft:(i+buttons.length-1)%buttons.length,ArrowRight:(i+1)%buttons.length,Home:0,End:buttons.length-1}[ev.key];
      if(next!==undefined){ev.preventDefault();ev.stopPropagation();buttons[next].click();}
    };
    const nodes=acts.filter(row=>row.id.startsWith('av:node:')),tiers=[...new Set(nodes.map(row=>book[row.id.slice(8)].tier))].sort((x,y)=>x-y);
    const nav=node('div',null,'skill-roster'),layout=node('div',null,'skill-layout'),detail=node('section',null,'training-detail');
    layout.append(nav,detail);treePanel.append(layout);
    const picker=node('select');picker.id='training-jump';picker.setAttribute('aria-label',tr('Escolher habilidade','Choose skill'));picker.append(new Option(tr('Escolher habilidade…','Choose a skill…'),''));
    picker.onchange=()=>{if(picker.value){run('av:node:'+picker.value);document.getElementById(picker.id)?.focus({preventScroll:true});}};nav.append(picker);
    for(const tier of tiers){
      const group=node('section',null,'training-tier'),grid=node('div',null,'training-grid'),opt=node('optgroup');opt.label=tr('Grau ','Tier ')+tier;picker.append(opt);
      group.append(node('h3',opt.label),grid);
      for(const row of nodes.filter(row=>book[row.id.slice(8)].tier===tier)){
        const id=row.id.slice(8),spec=book[id],rank=a.ranks[id]||0;opt.append(new Option(Idioma.texto(spec.name),id));
        const pick=button(spec.name,()=>{
          run(row.id);const current=document.getElementById('skill-'+id);current?.focus({preventScroll:true});current?.scrollIntoView({block:'nearest'});
        },(spec.action?tr('Ativa','Active'):tr('Passiva','Passive'))+' · '+rank+'/'+(spec.rank||1));
        pick.id='skill-'+id;pick.dataset.skillNode=id;pick.dataset.learned=String(rank>0);pick.setAttribute('aria-expanded',String(id===a.selected));grid.append(pick);
      }
      nav.append(group);
    }
    if(a.selected&&book[a.selected]?.tree===a.tree){
      picker.value=a.selected;const id=a.selected,spec=book[id],q=Aventura.reviewTraining(s,id),title=node('header',null,'skill-name'),words=node('div');
      words.append(node('small',(spec.action?tr('Habilidade ativa','Active skill'):tr('Habilidade passiva','Passive skill'))+tr(' · Grau ',' · Tier ')+spec.tier),node('h3',spec.name));
      title.append(bagIcon(icons[a.tree]),words);detail.append(title);
      const summary=skillSummaries[spec.action||id];
      if(summary)detail.append(node('p',tr(...summary),'skill-summary'));
      else if(spec.description)detail.append(node('p',Idioma.texto(spec.description),'skill-summary'));
      const rank=node('p',q.nextRank===null?tr('Patente máxima · ','Maximum rank · ')+q.rank:tr('Patente ','Rank ')+q.rank+' → '+q.nextRank,'skill-rank');detail.append(rank);
      const table=node('table',null,'skill-effects'),head=node('tr');
      for(const name of [tr('Efeito','Effect'),tr('Atual','Current'),tr('Próxima','Next')])head.append(node('th',name));table.append(head);
      const format=(v,unit)=>v==null?'—':typeof v==='string'?v:Number(v.toFixed(2)).toLocaleString(Idioma.atual())+(unit==='%'?'%':unit?' '+unit:'');
      for(const e of q.effects){
        const row=node('tr');row.dataset.skillEffect=e.id;
        row.append(node('th',Idioma.texto(e.label)),node('td',format(e.from,e.unit)),node('td',format(e.to,e.unit)));table.append(row);
      }
      detail.append(table);
      if(q.nextRank!==null&&q.rank&&q.effects.every(e=>e.from===e.to))detail.append(node('p',tr('Esta patente mantém os efeitos atuais.','This rank keeps the current effects.'),'skill-hint'));
      if(spec.variants?.length)detail.append(node('p',tr('Afinidade · ','Affinity · ')+(a.variants?.[a.tree]||spec.variants.join(' / '))+
        tr(' · escolha exclusiva até a redistribuição.',' · exclusive until respec.'),'skill-hint'));
      const checks=node('ul',null,'skill-requirements');checks.setAttribute('aria-label',tr('Requisitos','Requirements'));
      for(const r of q.requirements.filter(r=>r.key!=='points'&&r.key!=='cap'&&(r.key!=='tree'||r.need>0))){
        const item=node('li'),text=r.key==='cap'?tr('Patente disponível neste grau','Rank available at this tier'):Idioma.texto(r.label);
        if(r.key==='rankTree'&&!r.ok){const n=r.need-r.have;item.title=tr('Invista mais ','Invest another ')+n+tr(' pontos nesta árvore.',' points in this tree.');}
        item.dataset.met=String(r.ok);item.append(node('span',r.ok?tr('Cumprido','Met'):tr('Pendente','Missing')),node('strong',r.key==='rankTree'&&!r.ok?item.title:text),node('b',r.key==='cap'?q.rank+' / '+q.maxRank:r.have+' / '+r.need));checks.append(item);
      }
      detail.append(checks);
      const cost=node('div',null,'skill-cost');if(q.nextRank!==null)cost.append(node('span',tr('Custo · 1 ponto','Cost · 1 point')));cost.append(node('strong',q.nextRank===null?tr('Treinamento concluído','Training complete'):
        q.points<q.cost?tr('Falta 1 ponto','1 point short'):tr('Saldo · ','Balance · ')+q.points+' → '+q.after));detail.append(cost);
      const actions=node('div',null,'skill-controls'),cancel=node('button',tr('Cancelar','Cancel')),buy=node('button',tr('Confirmar treino','Confirm training'));
      buy.id='skill-confirm';buy.disabled=!q.token;buy.onclick=()=>{if(buy.isConnected&&q.token){buy.disabled=true;run('av:train:'+q.token);document.querySelector('#skill-'+CSS.escape(id))?.focus({preventScroll:true});}};
      cancel.id='skill-cancel';cancel.onclick=()=>{run('av:unselect');document.getElementById('skill-'+id)?.focus({preventScroll:true});};actions.append(cancel,buy);detail.append(actions);
      for(const action of acts.filter(r=>/^av:(trade|variant):/.test(r.id)))detail.append(button(action.label,()=>run(action.id),action.detail,action.disabled));
      const binds=acts.filter(r=>r.id.startsWith('av:bind:')).sort((x,y)=>x.id.localeCompare(y.id));
      if(binds.length){
        const field=node('div',tr('Equipar no atalho','Equip in shortcut')),select=node('select');select.append(new Option(tr('Escolher atalho…','Choose shortcut…'),''));
        binds.forEach((r,i)=>select.append(new Option((i+1)+' · '+Idioma.texto(r.detail),r.id)));const i=a.slots.indexOf(spec.action);select.value=i<0?'':'av:bind:'+i;
        select.onchange=()=>{if(select.value)run(select.value);};field.append(select);choiceTiles(select);detail.append(field);
      }
      if(spec.action&&a.ranks[id]>0)detail.append(button(tr('Preparar esta habilidade','Prepare this skill'),()=>{
        preparedAction=spec.action;characterDestination='preparation';open('character','skills');
      },tr('Escolha um dos quatro atalhos e veja o que será substituído.','Choose one of the four shortcuts and review what will be replaced.')));
    }else detail.append(node('p',tr('Escolha uma habilidade para conferir a próxima patente.','Choose a skill to inspect its next rank.')));
    section.append(head,tabs,treePanel);body.append(section);
  }
  // Keep the command model and its validation in one place for pointer, keyboard and pad.
  function choiceTiles(select,icon,detail){
    if(select.hidden)return;
    select.hidden=true;select.classList.add('tile-model');
    const grid=node('div',null,'choice-tiles');
    grid.setAttribute('role','group');
    grid.setAttribute('aria-label',select.getAttribute('aria-label')||select.parentElement.firstChild.textContent);
    select.after(grid);
    for(const option of select.options){
      if(!option.value)continue;
      const b=node('button'),words=node('span'),img=icon?.(option.value),hint=detail?.(option.value);
      b.type='button';b.dataset.choice=option.value;b.disabled=option.disabled||select.disabled;
      if(img)b.append(img);
      words.append(node('strong',option.text));if(hint)words.append(node('small',hint));
      b.append(words);grid.append(b);
      b.onclick=()=>{
        select.value=option.value;
        select.dispatchEvent(new Event('change',{bubbles:true}));
      };
    }
    select.syncTiles=()=>{
      for(const b of grid.children)b.setAttribute('aria-pressed',String(select.value===b.dataset.choice));
    };
    select.addEventListener('change',select.syncTiles);select.syncTiles();
  }
  function focusChoice(model){
    const grid=model?.nextElementSibling;
    (grid?.querySelector('[aria-pressed=true]:enabled')||grid?.querySelector('button:enabled'))?.focus();
  }
  function preparationPanel(body,acts){
    const a=s.adv,data=AventuraDados,section=node('section',null,'preparation');
    const spellField=node('div',bagText('Magia do grimório · F / RB','Grimoire spell · F / RB')),spells=node('select');
    spells.id='prepared-spell';
    for(const row of acts.filter(r=>r.id.startsWith('av:spell:'))){
      const id=row.id.slice(9);spells.append(new Option(row.label,id));
    }
    spells.value=a.spell;spells.onchange=()=>run('av:spell:'+spells.value);
    const cost=Aventura.spellCost(s,a.spell);
    spellField.append(spells,node('small',cost.mana+' mana · '+formatStatNumber.format(cost.cooldown)+' s de recarga'));
    const spellDetail=data.spells[a.spell]?.description;
    if(spellDetail)spellField.append(node('small',spellDetail));
    if(['anya_echo','senya_rupture'].includes(a.spell)){
      const rank=Grimorio.divineRank(a,a.spell),uses=Grimorio.practice(a,a.spell);
      const progress=rank===3?bagText('Manifestação divina','Divine apparition'):
        uses+'/'+(rank===1?10:25)+bagText(' usos efetivos',' effective casts');
      spellField.append(node('small',bagText('Maestria visual ','Visual mastery ')+'I'.repeat(rank)+' · '+progress));
    }
    const blast=data.build.blast[a.spell];
    if(blast)spellField.append(node('small',bagText(
      'Explosão no impacto · raio de '+blast.radius+' px. Vizinhos recebem até '+Math.round(blast.edge*100)+'% do dano, menos na borda.',
      'Explodes on impact · '+blast.radius+' px radius. Nearby foes take up to '+Math.round(blast.edge*100)+'% damage, less at the edge.')));
    spellField.className='spell-tiles';
    choiceTiles(spells,id=>IconesRoda.criar(id),id=>{
      const info=Aventura.spellCost(s,id);
      return info.mana+' mana · '+formatStatNumber.format(info.cooldown)+' s';
    });
    section.append(spellField);
    const base=Grimorio.fundamental(a,a.spell);
    if(base){
      const id=a.spell,arcane=id==='arcane_projectile',box=node('div',null,'base-spell');
      const title=node('strong',data.spells[id].name+' · '+bagText('Patente ','Rank ')+'I'.repeat(base.rank));
      title.prepend(IconesRoda.criar(id));box.append(title);
      const summary=arcane?bagText('Dano base ','Base damage ')+(data.spells[id].damage+base.bonus)+' · '+base.range+bagText(' casas',' tiles'):
        bagText('Cura base ','Base healing ')+base.heal;
      box.append(node('small',summary+' · '+formatStatNumber.format(base.castTime)+bagText(' s de preparo',' s cast')));
      box.append(node('small',arcane?bagText('Iniciação · só os 3 primeiros pontos de Inteligência aumentam o dano.','Starter · only the first 3 Intelligence points add damage.'):
        bagText('Iniciação · a cura base não cresce com os atributos.','Starter · base healing does not scale with attributes.')));
      if(base.rank<3){
        const goal=Grimorio.threshold(id,base.rank);
        const progress=node('progress');progress.max=goal;progress.value=base.uses;
        const label=base.uses+'/'+goal+(arcane?bagText(' lançamentos com dano',' damaging casts'):bagText(' curas efetivas',' effective heals'));
        progress.setAttribute('aria-label',label);
        box.append(progress,node('small',label+' · '+(base.rank===2?bagText('Escolha uma evolução na III','Choose a path at III'):
          arcane?bagText('II ganha dano e alcance','II gains damage and range'):bagText('II cura mais e mais rápido','II heals more and faster'))));
      }else{
        const desc={
          triple:bagText('Três disparos em leque. Concentram-se se faltarem alvos.','Three shots fan out and converge if fewer targets are present.'),
          pierce:bagText('Atravessa até três alvos alinhados.','Pierces up to three enemies in a line.'),
          regen:bagText('Recupera mais 2 de vida por segundo por 4 s.','Restores 2 extra HP per second for 4 s.'),
          shield:bagText('Barreira de 10 por 4 s. Não acumula.','10-point barrier for 4 s. Does not stack.')
        };
        const reason=Grimorio.choiceBlock(s,'base',id,base.options[0].id);
        box.append(node('small',reason||bagText('Escolha uma evolução. Pode trocar fora de combate.','Choose a path. Switch outside combat.')));
        for(const opt of base.options){
          const selected=base.evolution===opt.id;
          const b=button(bagText(opt.name,opt.en),()=>run('av:choose:base:'+id+':'+opt.id),desc[opt.id],reason);
          b.setAttribute('aria-pressed',String(selected));box.append(b);
        }
      }
      section.append(box);
    }
    section.append(node('h3',bagText('Habilidades equipadas','Equipped skills')));
    const choices=Object.entries(data.nodes).filter(([id,n])=>a.ranks[id]>0&&data.skills[n.action])
      .concat(Object.entries(Grimorio.catalog).filter(([id,d])=>d.action&&Grimorio.rank(a,id)))
      .sort(([,left],[,right])=>left.name.localeCompare(right.name,'pt-BR'));
    const slots=node('div',null,'preparation-slots');
    const belt=node('div',null,'prepared-belt');
    const preparedList=Aventura.prepared(a);
    if(preparedAction)editingSlot=preparedList.includes(preparedAction)?preparedList.indexOf(preparedAction):Math.max(0,preparedList.findIndex(k=>!k));
    const prompt=node('div',null,'prepared-change');
    prompt.setAttribute('role','group');
    prompt.setAttribute('aria-label',bagText('Alteração de atalho','Shortcut change'));
    const cancelChange=()=>prompt.replaceChildren();
    section.append(node('small',bagText('1–4 · Atalhos e sinergias    /    5–8 · Reserva da roda','1–4 · Shortcuts and synergies    /    5–8 · Wheel reserve')));
    preparedList.forEach((skill,i)=>{
      const field=node('div',bagText('Atalho ','Shortcut ')+(i+1),'skill-tiles'),select=node('select');select.id='prepared-slot-'+i;
      select.append(new Option(bagText('Vazio','Empty'),'empty'));
      for(const [,n] of choices)select.append(new Option(data.skills[n.action].name,n.action));
      select.value=skill||'empty';select.disabled=!choices.length;
      select.onchange=()=>{
        cancelChange();
        editingSlot=i;
        const next=select.value,clear=next==='empty',from=preparedList.findIndex(k=>k&&(k===next||k===Grimorio.aliases[next]));
        const name=select.selectedOptions[0].textContent;
        select.value=skill||'empty';
        if(next===select.value)return;
        const commit=()=>{
          if(!select.isConnected)return;
          run('av:equipSkill:'+i+':'+next);
          focusChoice($(select.id));
        };
        if(!skill&&from<0){commit();return;}
        const cancel=node('button',bagText('Cancelar','Cancel'));
        const confirm=node('button',clear?bagText('Remover','Remove'):skill?bagText('Substituir','Replace'):bagText('Mover','Move'));
        const desc=bagText('Atalho ','Shortcut ')+(i+1)+' · '+(data.skills[skill]?.name||bagText('Livre','Free'))+' → '+name;
        prompt.append(node('strong',desc));
        if(from>=0&&from!==i)prompt.append(node('span',bagText('O atalho ','Shortcut ')+(from+1)+bagText(' ficará livre.',' will be free.')));
        cancel.onclick=()=>{cancelChange();focusChoice(select)};
        confirm.onclick=commit;prompt.append(cancel,confirm);
        field.after(prompt);cancel.focus({preventScroll:true});prompt.scrollIntoView({block:'nearest'});
      };
      const badge=node('span',null,'prepared-icon');
      if(skill)badge.append(IconesRoda.criar(skill));
      else badge.textContent='+';
      badge.setAttribute('aria-hidden','true');
      const key=node('button');
      key.type='button';key.append(node('kbd',i+1),badge);
      key.title=bagText('Atalho ','Shortcut ')+(i+1)+' · '+(data.skills[skill]?.name||bagText('Livre','Free'));
      key.setAttribute('aria-label',key.title);key.setAttribute('aria-controls',select.id);
      key.setAttribute('aria-pressed',String(i===editingSlot));
      const showChoices=()=>choiceTiles(select,id=>id==='empty'?node('span','−'):IconesRoda.criar(id));
      field.hidden=i!==editingSlot;
      key.onclick=()=>{
        cancelChange();editingSlot=i;key.focus({preventScroll:true});
        for(const el of belt.children)el.setAttribute('aria-pressed',String(el===key));
        for(const el of slots.querySelectorAll('.skill-tiles'))el.hidden=el!==field;
        showChoices();
      };
      belt.append(key);field.append(select);slots.append(field);if(!field.hidden)showChoices();
    });
    section.append(belt,slots);
    if(!choices.length)section.append(node('small',bagText('Treine uma habilidade ativa para equipá-la.','Train an active skill to equip it.')));
    section.append(button(bagText('Abrir árvores de habilidades','Open skill trees'),()=>trail.at(-1)?.id==='skills'?back():open('skills','character')));
    body.append(section);
  }
  function battlePanel(body,acts){
    const groups=[['Arma',['light','heavy','charge','release']],['Defesa e fôlego',['block','dodge','dash','breathe']],['Magia e habilidades',['magic','slot']]];
    for(const [title,commands] of groups){
      const rows=acts.filter(row=>commands.includes(row.id.split(':')[1]));
      const group=node('section',null,'battle-group'),grid=node('div',null,'battle-grid');
      group.append(node('h3',title),grid);
      for(const row of rows){
        const control=button(row.label,()=>run(row.id),row.detail,row.disabled);
        control.dataset.command=row.id;grid.append(control);
      }
      body.append(group);
    }
  }
  function questStatus(entry){
    const tr=bagText;
    if(entry.tracked)return tr('Em acompanhamento','Tracking');
    return {active:tr('Em andamento','In progress'),available:tr('Disponível','Available'),locked:tr('Bloqueada','Locked'),done:tr('Concluída','Completed')}[entry.state];
  }
  function questGroup(entry){return {story:bagText('Campanha','Campaign'),town:bagText('Cidade','Town'),personal:bagText('Pedido pessoal','Personal request'),festival:bagText('Festival','Festival')}[entry.group];}
  function updateQuestTracker(){
    const hud=$('quest-hud'),id=s.village?.trackedQuest;
    const entry=id&&Aldeia.journal(s,id)[0];
    hud.hidden=!entry?.tracked;
    if(hud.hidden)return;
    const materials=id==='mq_act1_02_registros_perdidos'&&entry.objectives.find(row=>row.item&&row.current<row.goal);
    const goal=materials||entry.objectives.find(row=>row.current<row.goal);
    const progress=goal?Idioma.texto(goal.name)+(goal.goal>1?' · '+goal.current+'/'+goal.goal:''):bagText('Pronta para entregar','Ready to turn in');
    const title=Idioma.texto(entry.name);
    if(hud.firstElementChild.textContent!==title)hud.firstElementChild.textContent=title;
    if(hud.lastElementChild.textContent!==progress)hud.lastElementChild.textContent=progress;
  }
  function questPanel(body){
    const tr=bagText,entries=Aldeia.journal(s),actions=Aldeia.actions(s,'quests');
    const active=entries.filter(q=>q.state!=='done'),archive=entries.filter(q=>q.state==='done');
    const shown=journalArchive?archive:active;
    const entry=shown.find(q=>q.id===journalSelection)||shown.find(q=>q.tracked)||shown.find(q=>q.state==='active')||shown[0];
    journalSelection=entry?.id||'';
    $('panelTitle').textContent=tr('Diário de missões','Quest journal');
    $('panelTag').textContent='Vaalara · Dornécia';
    const book=node('div',null,'quest-book'),nav=node('nav',null,'quest-index'),page=node('article',null,'quest-page');
    nav.setAttribute('aria-label',tr('Escolher missão','Choose quest'));page.id='quest-detail';page.setAttribute('aria-live','polite');
    const tabs=node('div',null,'quest-tabs');
    for(const [archived,title,count] of [[false,tr('Missões','Quests'),active.length],[true,tr('Concluídas','Completed'),archive.length]]){
      const tab=node('button',title);tab.append(node('span',String(count)));tab.setAttribute('aria-pressed',String(archived===journalArchive));tab.dataset.questArchive=String(archived);
      tab.onclick=()=>{journalArchive=archived;journalSelection='';refresh();$('panelBody').querySelector('[data-quest-archive="'+archived+'"]')?.focus();};tabs.append(tab);
    }
    nav.append(tabs);
    const roster=node('div',null,'quest-roster');
    function select(id,selector){journalSelection=id;refresh();$('panelBody').querySelector(selector)?.focus();}
    for(const q of shown){
      const row=node('button',null,'quest-row');row.dataset.questId=q.id;row.setAttribute('aria-pressed',String(q.id===journalSelection));
      const mark=node('i',q.tracked?'◆':q.state==='done'?'✓':'◇');mark.setAttribute('aria-hidden','true');
      const names=node('span');names.append(node('small',questGroup(q)),node('strong',Idioma.texto(q.name)),node('em',questStatus(q)));
      row.append(mark,names);row.onclick=()=>select(q.id,'[data-quest-id="'+q.id+'"]');roster.append(row);
    }
    nav.append(roster);
    book.append(nav,page);body.append(book);
    if(!entry){page.append(node('h3',tr('Nenhuma missão concluída','No completed quests')));return;}
    const hero=node('header',null,'quest-hero'),heading=node('div');
    heading.append(node('small',questGroup(entry)+' · '+questStatus(entry)),node('h3',Idioma.texto(entry.name)));
    const etapa=RitmoCampanha.phase(s),marco=RitmoCampanha.stages[etapa];
    const waiting=entry.group==='story'&&entry.state==='active'&&marco?.[4]===entry.id&&RitmoCampanha.wait(s,etapa);
    if(waiting){
      heading.append(node('p',RitmoCampanha.suggestion(s,etapa),'campaign-pace'));
      heading.append(node('p',tr('O caminho se abre no dia ','The path opens on day ')+RitmoCampanha.due(s,etapa)+'.','campaign-pace'));
    }
    const who=AldeiaDados.people[entry.npc]?.name;
    if(who){
      const plan=entry.state==='active'&&RotinasCidade.profiles[entry.npc]&&RotinasCidade.plan(s,entry.npc);
      const place=plan?.place;
      const where=place?.startsWith('House_')?Idioma.texto(Aldeia.homeName(place)):
        place==='town'?tr('Ruas de Cindar’s Hope','Streets of Cindar’s Hope'):place==='farm'?tr('Fazenda','Farm'):'';
      heading.append(node('p',Idioma.texto(who)+(where?' · '+fmtHour(s.hour)+' · '+where:'')));
    }
    hero.append(heading);
    if(entry.npc){
      const image=residentFace(entry.npc,'quest-face');
      if(image){image.alt='';hero.append(image);}
    }
    page.append(hero);
    if(entry.description&&!(entry.objectives.length===1&&entry.description===entry.objectives[0].name))page.append(node('p',Idioma.texto(entry.description),'quest-description'));
    const life=globalThis.VidaMoradores;
    if(entry.id===Continuidade.trial&&entry.state==='active'){
      const hearing=actions.find(a=>a.id==='v:quests:council');
      if(hearing)page.append(button(hearing.label,()=>run(hearing.id),hearing.detail));
    }
    let rescueControls;
    if(life?.active(s)&&entry.group==='story'&&(entry.id===life.crisis||entry.state==='active'&&entry.id.startsWith('mq_act4_'))){
      const status=life.progress(s);
      if(status){
        page.append(node('h4',tr('Cuidados da cidade','Town care')));
        for(const line of status.split('\n'))page.append(node('p',line,'quest-description'));
      }
      if(entry.id===life.crisis&&entry.state==='active'){
        const warning=life.warning(s);
        if(warning)page.append(node('strong',warning,'quest-description'));
        const choices=actions.filter(a=>a.id.startsWith('v:quests:vida:'));
        if(choices.length){
          rescueControls=node('div',null,'quest-controls');
          for(const choice of choices)rescueControls.append(button(choice.label,()=>run(choice.id),null,choice.disabled));
          page.append(rescueControls);
        }
      }
    }
    const objectiveTitle=node('div',null,'quest-section-title'),completed=entry.objectives.filter(r=>r.current>=r.goal).length;
    objectiveTitle.append(node('h4',tr('Objetivos','Objectives')));
    if(entry.objectives.length>1)objectiveTitle.append(node('span',completed+' / '+entry.objectives.length));
    page.append(objectiveTitle);
    const list=node('ul',null,'quest-goals');
    for(const goal of entry.objectives){
      const done=goal.current>=goal.goal,row=node('li');row.dataset.complete=String(done);
      const mark=node('span',done?'✓':'◇','quest-check');mark.setAttribute('aria-label',done?tr('Concluído','Complete'):tr('Pendente','Pending'));
      const label=node('span',Idioma.texto(goal.name));
      const count=node('span',null,'quest-goal-count'),remaining=goal.goal-goal.current;
      if(entry.objectives.length>1)count.append(node('strong',goal.current+' / '+goal.goal),node('small',done?tr('Feito','Done'):tr((remaining===1?'Falta ':'Faltam ')+remaining,remaining+' left')));
      else if(goal.goal>1)count.append(node('strong',goal.current+' / '+goal.goal));
      row.append(mark);if(goal.item)row.append(bagIcon(goal.item));row.append(label,count);list.append(row);
    }
    page.append(list);
    const reward=node('section',null,'quest-reward'),r=entry.reward;
    reward.append(node('h4',entry.state==='done'?tr('Recompensa recebida','Reward received'):tr('Recompensa','Reward')));
    const items=[];
    if(r.gold)items.push(r.gold+tr(' de ouro',' gold'));if(r.xp)items.push(r.xp+' XP');
    if(r.friend)items.push('+'+r.friend+tr(' amizade',' friendship'));if(r.item)items.push(Idioma.texto(Aldeia.label(r.item))+' ×1');
    if(r.service)items.push(r.service);
    for(const text of items.length?items:[tr('Avanço na campanha','Campaign progress')])reward.append(node('strong',text));
    page.append(reward);
    const controls=node('footer',null,'quest-controls'),action=actions.find(a=>a.id.endsWith(':'+entry.id));
    if(entry.state==='active'){
      const track=node('button',entry.tracked?tr('Parar de acompanhar','Stop tracking'):tr('Acompanhar missão','Track quest'));
      track.id='quest-track';track.setAttribute('aria-pressed',String(entry.tracked));track.onclick=()=>{
        if(Aldeia.trackQuest(s,entry.tracked?null:entry.id)){persist();updateQuestTracker();refresh();$('quest-track')?.focus();}
      };controls.append(track);
    }
    if(action){
      const submit=button(action.label,()=>run(action.id),null,action.disabled);submit.id='quest-action';submit.disabled=!!action.disabled;
      if(action.disabled&&entry.state==='active')submit.textContent=action.label;
      if(!rescueControls||!submit.disabled)(rescueControls||controls).append(submit);
    }else if(entry.group==='personal'&&entry.state==='active')controls.append(node('small',tr('Entregue a ','Turn in to ')+Idioma.texto(who)));
    else if(entry.group==='festival'&&entry.state==='active')controls.append(node('small',tr('Entregue na barraca do festival.','Turn in at the festival stall.')));
    else if(entry.id.startsWith('zrix_hunt_')&&entry.state==='active')controls.append(node('small',tr('Entregue nos serviços da cidade.','Turn in at town services.')));
    if(waiting){
      controls.append(button(tr('Calendário','Calendar'),()=>open('calendar','quests')));
      const pedido=active.find(q=>q.group==='personal'&&q.state==='active');
      if(pedido)controls.append(button(tr('Retomar pedido','Resume request'),()=>select(pedido.id,'[data-quest-id="'+pedido.id+'"]')));
    }
    if(entry.state==='active')controls.append(button(tr('Ver mapa','View map'),()=>open('travel','quests')));
    page.append(controls);
  }
  function sourceBook(body){
    const book=node('div',null,'source-book'),left=node('section',null,'source-story'),right=node('section',null,'source-rites');
    const art=node('div',null,'source-art');art.setAttribute('aria-hidden','true');
    left.append(art,...body.querySelectorAll(':scope > .info'));
    const fate=body.querySelector('.source-choice');
    if(fate)left.append(fate);
    const vows=node('details',null,'divine-marks'),seals=node('div',null,'divine-seals');
    vows.append(node('summary',bagText('Marcas dos deuses','Marks of the gods')),seals);
    for(const {god,name} of Object.values(Marcas.catalog)){
      const row=node('div'),icon=node('img');icon.alt='';
      icon.src='arte/selo-'+god.toLowerCase()+'.svg';
      row.append(icon,node('b',god),node('small',name));seals.append(row);
    }
    book.append(vows);
    const actions=body.querySelectorAll(':scope > .action-list > button');
    for(const locked of [false,true]){
      const group=[...actions].filter(b=>b.classList.contains('blocked')===locked);
      if(!group.length)continue;
      const title=locked?bagText('Requisitos','Requirements'):bagText('Rituais disponíveis','Available rituals');
      const list=node('div',null,'action-list');
      list.append(...group);right.append(node('h3',title),list);
    }
    for(const list of body.querySelectorAll(':scope > .action-list:empty'))list.remove();
    book.prepend(left,right);body.prepend(book);
  }
  function shrineChoices(body,acts){
    const endings=acts.filter(a=>a.id.startsWith('av:ending:'));
    if(!endings.length)return acts;
    const selected=endings.find(a=>a.id==='av:'+s.adv.confirm);
    if(endings.every(a=>a.disabled)){
      if(s.adv.fragments.includes('hope')&&s.adv.gate){
        body.prepend(button(bagText('Abrir diário · Lembrança quebrada','Open journal · Broken remembrance'),()=>{
          Aldeia.trackQuest(s,'mq_act4_04_broken_remembrance');open('quests');
        }));
      }
      return acts.filter(a=>!endings.includes(a));
    }
    const section=node('section',null,'source-choice');
    section.append(node('h3',bagText('Destino da Fonte','Fate of the Fountain')));
    const confirm=acts.find(a=>a.id==='av:confirmEnding');
    if(selected&&confirm){
      section.append(node('h3',selected.label),node('p',selected.detail),
        button(confirm.label,()=>run(confirm.id),confirm.detail,confirm.disabled),
        button(bagText('Voltar sem confirmar','Go back without confirming'),()=>run('av:cancel')));
    }else{
      for(const option of endings)section.append(button(option.label,()=>run(option.id),option.detail,option.disabled));
    }
    if(selected)body.prepend(section);else body.append(section);
    return acts.filter(a=>!endings.includes(a)&&a!==confirm&&!(selected&&a.id==='av:cancel'));
  }
  function fishingWindow(body){
    const line=s.village.lure;
    if(!line||line.end<Date.now())return;
    const hint=node('div',null,'fishing-window'),caption=node('strong'),bar=node('progress');
    bar.max=Math.max(1,line.end-line.bite);
    bar.setAttribute('aria-label','Janela de fisgada');
    hint.append(caption,bar);body.append(hint);
    hint.update=()=>{
      const now=Date.now(),remaining=Math.max(0,line.end-now);
      const ready=now>=line.bite;
      caption.textContent=!ready?'Espere a boia afundar…':remaining?'Recolha agora · '+(Math.ceil(remaining/100)/10).toFixed(1).replace('.',',')+' s':'O peixe escapou.';
      bar.hidden=!ready;bar.value=Math.min(bar.max,remaining);
    };
    hint.update();
  }
  function lunarAlmanac(body){
    const date=Aldeia.calendar(s),cycle=node('ol',null,'lunar-almanac');
    cycle.setAttribute('aria-label',bagText('Picos da estação','Seasonal peaks'));
    for(let day=1;day<=28;day++){
      const absolute=s.day-date.day+day,moon=CicloLunar.event(absolute);
      if(!moon)continue;
      const item=node('li'),title=moon==='convergencia'?bagText('Convergência','Convergence'):CicloLunar.name(absolute);
      item.dataset.moon=moon;
      if(date.day===day)item.setAttribute('aria-current','date');
      if(date.day>day)item.className='past-peak';
      item.append(node('i'),node('b',bagText('Dia ','Day ')+day),node('span',title));
      cycle.append(item);
    }
    body.append(cycle);
  }
  function atAnnex(a,id,post){
    if(/^v:animals:(feedbag|supply|mix)\b/.test(a.id))return post==='feed';
    const kind=a.id.split(':')[2];
    const chicken=/:animal_(?:chicken|rabbit|duck)(?:#\d+)?$/.test(a.id);
    if((id==='coop')!==chicken)return false;
    if(post==='feed')return kind==='feed'||kind==='buy';
    return kind==='collect'&&post===(/:animal_sheep(?:#\d+)?$/.test(a.id)?'shear':'collect');
  }
  function enterStation(area,id,posto){
    // Avançar entre canteiros não é uma segunda ação de cultivo.
    if(area==='plots'&&posto==='clique'){
      const options=all().flatMap(g=>g.actions(s,area)||[]).filter(a=>!a.disabled&&!['v:plots:prev','v:plots:next'].includes(a.id));
      if(options.length===1&&['v:plots:till','v:plots:water','v:plots:harvest'].includes(options[0].id)){
        if(!world?.directPlot(options[0].id))run(options[0].id);
        return;
      }
    }
    // Apenas coletas sem compra, consumo de ingredientes ou confirmação.
    if(id?.startsWith('anexo:')&&(area==='animals'&&['collect','shear'].includes(posto)||area==='workshop'&&posto==='finish')){
      const home=id.slice(6),key='v:workshop:finish:'+home;
      const available=Aldeia.actions(s,area).filter(a=>!a.disabled&&
        (area==='animals'?atAnnex(a,home,posto):a.id===key||a.id.startsWith(key+':')));
      if(available.length===1){run(available[0].id);return;}
    }
    physicalStation={area,id,posto};open(area);
  }
  function painelMobilia(body,modo){
    const list=node('div',null,'action-list');
    const host=node('div',null,'cabana-painel '+modo);
    body.append(host);
    if(modo==='edit'){
      if(!s.village.cabana?.bancada)host.append(node('p','Nimble · Com madeira do bosque, monte a bancada em Produção de bolso. Também vendo móveis na oficina.','info'));
      const canvas=node('canvas');canvas.width=416;canvas.height=352;
      canvas.style.cssText='display:block;width:auto;max-width:100%;height:auto;max-height:30vh;margin:0 auto 8px;image-rendering:pixelated;cursor:pointer';
      canvas.setAttribute('aria-label','Planta da casa. Escolha uma posição ou use as setas abaixo.');
      const planta=node('div',null,'cabana-planta');
      planta.append(canvas,node('p','Toque num móvel ou escolha Mover. Ajuste com as setas ou toque no piso. O losango indica onde usar.'));
      host.append(planta);
      canvas.onclick=ev=>{if(MobiliaCabana.apontar(s,canvas,ev))refresh();};
      MobiliaCabana.preview(s,canvas);
    }
    for(const a of MobiliaCabana.actions(s,modo)){
      const b=button(a.label,()=>{
        if(!b.isConnected)return;
        const msg=a.run();
        Mochila.sync(s);updateHud();persist();refresh();
        if(msg)toast(msg);
      },a.detail,a.disabled);
      if(modo==='buy'||modo==='craft'){
        const icone=node('canvas');icone.setAttribute('aria-hidden','true');
        MobiliaCabana.miniatura(s,a.id.split(':')[2],icone);b.append(icone);
      }
      if(a.disabled&&a.detail)b.append(node('small',a.detail,'action-cost'));
      list.append(b);
    }
    host.append(list);
  }
  let pendingProject;
  function showProject(a){
    pendingProject=a;
    open('cabPlan',area);
  }
  function projectPanel(body){
    const a=pendingProject,id=a.id.split(':').at(-1);
    const {after,changes}=MobiliaCabana.project(s,id);
    $('panelTitle').textContent='Prévia da obra';
    const plans=node('div',null,'cabana-comparar');
    const extra=CasaAmpliada.projects[id];
    const views=extra?[[after,'Acesso pelo hall','hall'],[after,extra[0],id]]:
      [[s,'Térreo atual','ground'],[after,'Após a obra','ground']];
    for(const [state,title,room] of views){
      const frame=node('figure'),canvas=node('canvas');
      const g=PlantaCabana.grade(state);
      const caption=room==='ground'?title+' · '+g.w+' × '+g.h:title;
      canvas.setAttribute('aria-label',caption);
      Mundo.housePreview(canvas,state,room);
      frame.append(node('figcaption',caption),canvas);
      plans.append(frame);
    }
    body.append(node('strong',a.label),node('p',a.detail),plans);
    if(changes.length){
      const list=node('ul');
      for(const line of changes)list.append(node('li',line));
      body.append(node('strong','Ajustes necessários'),list);
    }else body.append(node('strong','Todos os móveis mantêm a posição relativa e o acesso.'));
    if(!extra)body.append(node('p','Se você mudar a mobília durante a obra, a planta será recalculada na entrega.'));
    const confirm=button('Confirmar obra',()=>{
      if(!confirm.isConnected||area!=='cabPlan')return;
      back();run(a.id);
    });
    confirm.id='cab-confirm';
    const cancel=button('Cancelar',back);cancel.id='cab-cancel';
    body.append(confirm,cancel);
  }
  // A conversa corre ao passar perto. A transcrição continua acessível no painel.
  let overheard=null;
  function overhear(q,now){
    const box=$('overheard');
    if(!q){if(overheard){box.hidden=true;overheard=null;}return;}
    if(overheard?.q!==q)overheard={q,index:0,until:0};
    if(now<overheard.until)return;
    const line=EncontrosMoradores.lines(s,q)[overheard.index++];
    if(!line){box.hidden=true;overheard.until=Infinity;return;}
    if(DimensoesSociais.witness(s,q))persist();
    const [id,pt,en]=line,text=bagText(pt,en);
    box.replaceChildren(node('strong',AldeiaDados.people[id].name),node('span',text));
    box.hidden=false;
    overheard.until=now+Math.max(3200,1300+text.length*54);
  }
  function meetingPanel(body,npc){
    const place=s.scene==='interior'?s.house:s.scene,q=EncontrosMoradores.active(s);
    if(q&&q.place===place&&(!npc||q.present.includes(npc))){
      if(DimensoesSociais.witness(s,q))persist();
      const card=node('section',null,'resident-meeting');
      card.append(node('h3',bagText(...q.where)));
      for(const [id,pt,en] of EncontrosMoradores.lines(s,q)){
        const line=node('p');
        line.append(node('strong',AldeiaDados.people[id].name+' '),node('span',bagText(pt,en)));
        card.append(line);
      }
      for(const [a,b] of q.pairs){
        const names=[a,b].map(id=>AldeiaDados.people[id].name).join(' · ');
        const tie=q.memory?.tie;
        card.append(node('small',names+' · '+(tie?bagText(...tie):bagText('Amizade +','Friendship +')+EncontrosMoradores.bond(s,a,b))));
      }
      body.append(card);
    }
    const traces=EncontrosMoradores.traces(s,place,npc);
    if(!traces.length)return;
    const detail=node('section',null,'resident-meeting meeting-memory'),line=node('p');
    const heading=node('h3',bagText('O que mudou por aqui','What changed here'));
    let index=0;
    function move(step){
      index=(index+step+traces.length)%traces.length;
      const trace=traces[index];
      line.replaceChildren(node('strong',bagText(...trace.where)+' '),node('span',bagText(...trace.note)));
    }
    detail.append(heading,line);move(0);
    if(traces.length>1){
      const nav=node('div',null,'talk-tabs');
      nav.append(button(bagText('‹ Anterior','‹ Previous'),()=>move(-1)),button(bagText('Próxima ›','Next ›'),()=>move(1)));
      detail.append(nav);
    }
    body.append(detail);
  }
  function actionPanel(body){
    if(area==='cabPlan'){projectPanel(body);return;}
    const modo={cabEdit:'edit',cabBuy:'buy',cabCraft:'craft',cabWardrobe:'wardrobe'}[area];
    if(modo){painelMobilia(body,modo);return;}
    const cabana=s.village?.cabana;
    if(area==='bed'&&s.scene==='farm'&&cabana&&!cabana.legacy&&FazendaVisual.room(s)==='farmhouse'&&!s.village.anexo)
      body.append(button('Mobiliar a casa',()=>open('cabEdit','bed'),'Colocar, girar ou guardar móveis.'));
    if(area==='workshop'&&s.house==='House_Workshop'&&s.scene==='interior'&&s.village.station===1)
      body.append(button('Marcenaria de Nimble',()=>open('cabBuy','workshop'),'Comprar móveis para a fazenda.'));
    if(area==='workshop'&&physicalStation?.posto==='bancada')
      body.append(button('Fabricar móveis',()=>open('cabCraft','workshop'),'Usar materiais da mochila.'));
    if(area==='shipping'&&cabana&&!cabana.legacy){
      const post=node('div',null,'action-list');
      if(!MobiliaCabana.hasChest(s))post.append(button('Guardar ou retirar itens',()=>open('chest','shipping'),'Estoque da casa · sem venda'));
      post.append(button(s.village.flags.letter_read?'Reler a carta':'Carta da fazenda · nova',()=>{
        run('farm:letter');open('farmLetter','shipping');
      }));
      body.append(post);
    }
    if(area==='calendar'){
      lunarAlmanac(body);
      AlmanaqueVaalara.mount(body,s,{respond:run,icon:bagIcon,onSelect:id=>{$('panelTitle').textContent=id?bagText('Moradores','Residents'):bagText('Calendário','Calendar');},walk:(id,place)=>{
        const here=s.scene==='interior'?s.house:s.scene;
        if(world.walkTo(place===here?'npc:'+id:'door:'+place))close();
        else toast(bagText('Sem passagem até este destino.','No path to this destination.'));
      }});
    }
    if(area==='plots'&&s.scene==='farm'){
      const v=s.village;
      const dry=v.plots.map((p,i)=>({p,i})).filter(({p,i})=>p.seed&&!p.watered&&!Aldeia.dormant(s,i)&&
        (p.zone==='greenhouse')===!!v.inGreenhouse&&
        (p.age<Aldeia.cropDays(p.seed)||p.giantId&&p.giant<2)&&FazendaVisual.location(i,s));
      if(dry.length){
        const current=dry.some(a=>a.i===v.index);
        const notice=node('strong',(current?'Solo seco · ':'')+dry.length+(dry.length===1?' canteiro precisa de água':' canteiros precisam de água'));
        notice.style.cssText='display:block;color:#ffe599;padding:8px 10px;border-left:3px solid #eab858;background:#443620';
        body.append(notice);
        const next=dry.find(a=>a.i>v.index)||dry[0];
        if(next.i!==v.index)body.append(button('Caminhar até o canteiro seco '+(next.i+1),()=>{
          if(world.walkTo('plots',next.i))close();else toast('Sem passagem até este canteiro.');
        }));
      }
    }
    if(area==='ruralOrders')FeiraRural.panel?.(body,s,refresh);
    if(area==='shipping'||area==='festival'||area==='market'&&s.scene==='town')body.append(button('Encomendas e livro de safras',()=>open('ruralOrders',area)));
    if(area==='home')body.append(button('Geladeira, mesa, banho e biblioteca',()=>open('domestic','home')));
    if(area==='decor'||area==='move')GestaoFazenda.get(area).panel?.(body,s,refresh,run);
    if(area==='buildings')body.append(button('Projetos · ampliações e Vale Sul',()=>open('projects','buildings')));
    if(area==='care'&&Object.keys(s.village.herd).length){
      const select=node('select'),name=node('input'),form=node('div',null,'action-list');
      select.setAttribute('aria-label','Animal');name.placeholder='Novo nome';name.maxLength=36;
      for(const [key,pet] of Object.entries(s.village.herd))select.add(new Option(pet.name||key,key));
      form.append(select,name,button('Renomear',()=>run('v:care:rename:'+select.value+':'+encodeURIComponent(name.value.trim()))));
      body.append(form);
    }
    if(area==='plots'&&s.scene==='farm'&&s.village.water<GestaoFazenda.capacity(s.village)){
      const sources=(s.village.inGreenhouse?[['well',612,627,'Reservatório']]:[['well',620,282,'Poço'],['water',.663*1500,646,'Píer']]).map(([id,x,y,name])=>({id,name,d:Math.round(Math.hypot(x-s.x*1500,y-s.y*1000))})).sort((a,b)=>a.d-b.d);
      body.append(button('Buscar água · '+sources[0].name,()=>{if(sources.some(p=>world.walkTo(p.id)))close();else toast('Sem acesso à água.');},sources[0].d+' px · Caminhar até a fonte'));
    }
    if(area==='quests'){
      if(s.scene==='town')body.append(button('Avisos da fazenda e encomendas',()=>open('ruralOrders','quests'),DemandaRural.bulletin(s)));
      questPanel(body);return;
    }
    if(area==='services'&&physicalStation?.area===area&&physicalStation.id){
      const act=Aldeia.actions(s,area).find(a=>a.id===physicalStation.id&&a.documento);
      if(act){documentPanel(body,act);return;}
    }
    if(area==='residents'&&(physicalStation?.id==='agenda'||mode!=='teste'&&!physicalStation)){
      const here=s.scene==='interior'?s.house:s.scene;
      const meeting=EncontrosMoradores.active(s);
      if(meeting&&meeting.place!==here&&s.scene==='town')
        body.append(button(bagText('Conversa em andamento','Conversation in progress'),()=>{
          if(world.walkTo('door:'+meeting.place))close();
        },bagText(...meeting.where)+' · '+meeting.present.map(id=>AldeiaDados.people[id].name).join(', ')));
      meetingPanel(body);
      const list=node('div',null,'action-list');
      for(const id of Object.keys(RotinasCidade.profiles)){
        const plan=RotinasCidade.plan(s,id),local=plan.place===here,house=plan.place?.startsWith('House_');
        const available=local||house&&s.scene==='town';
        const detail=local?'Neste local':house?Aldeia.homeName(plan.place):plan.place==='town'?'Nas ruas da cidade':plan.place==='farm'?'Visitando a fazenda':'Fora da cidade';
        list.append(button(AldeiaDados.people[id].name,()=>{
          if(world.walkTo(local?'npc:'+id:'door:'+plan.place))close();else toast('Sem passagem até este destino.');
        },detail,available?'':'Visite esse local para encontrá-lo.'));
        const face=residentFace(id,'roster-face');
        if(face){face.alt='';list.lastChild.append(face);}
      }
      body.append(list);return;
    }
    if(area==='interior'&&s.scene==='interior'){meetingPanel(body);floorplan(body);}
    if(area==='residents')meetingPanel(body,s.village.chosen);
    if(area==='corpse'&&s.adv.dead&&s.adv.corpse?.gear){
      const canvas=node('canvas');
      canvas.width=192;canvas.height=108;canvas.style.cssText='display:block;margin:auto;image-rendering:pixelated';
      canvas.setAttribute('aria-hidden','true');body.append(canvas);
      const ctx=canvas.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
      let start;
      function collapse(time){
        if(!canvas.isConnected||!s.adv.dead)return;
        if(heroTexture.naturalWidth){
          start??=time;
          const deadTime=still?.78:(time-start)/1000;
          ctx.clearRect(0,0,192,108);
          HeroiEquipado.draw(ctx,heroTexture,88,94,84,s.adv,{dead:true,deadTime,time:deadTime,dir:'right'});
          if(deadTime>=.78)return;
        }
        requestAnimationFrame(collapse);
      }
      requestAnimationFrame(collapse);
    }
    if(area==='inventory'&&!s.adv.dead){
      const switcher=node('div',null,'bag-switch');switcher.setAttribute('role','group');switcher.setAttribute('aria-label',bagText('Seção do inventário','Inventory section'));
      for(const [label,equip] of [[bagText('Itens','Items'),false],[bagText('Equipamento e reparo','Equipment and repair'),true]]){
        const tab=node('button',label),active=!!s.adv.equipMode===equip;
        tab.setAttribute('aria-pressed',String(active));
        tab.onclick=()=>{if(!active){bagMode='';run('av:equipMode');}};switcher.append(tab);
      }
      body.append(switcher);if(!s.adv.equipMode)bagPanel(body);
      if(s.adv.equipMode)equipmentComparison(body,Aventura.actions(s,'inventory'),false);
    }
    if(area==='battle'&&!s.adv.dead){
      const prepare=button('Preparar magias e habilidades',()=>open('character','battle'));
      prepare.className='preparation-link';
      for(const line of Aventura.info(s,'battle'))body.append(node('p',line,'info'));
      body.append(prepare);
      const acts=Aventura.actions(s,'battle');
      body.dataset.battleActions=JSON.stringify(acts);battlePanel(body,acts);
    }
    if(area==='character'&&!s.adv.dead){
      if(characterDestination==='preparation')preparationPanel(body,Aventura.actions(s,'character'));
      characterSheet(body);
      if(characterDestination!=='preparation')preparationPanel(body,Aventura.actions(s,'character'));
    }
    if(['market','companions'].includes(area))portrait(body);
    if(area==='character'&&s.adv.dead)body.append(node('p','Saciedade · '+Math.round(s.hunger??100)+' / 100   ·   Fadiga · '+Math.round(s.fatigue||0)+' / 100','info'));
    if(area==='market'&&!s.adv.dead&&Aventura.actions(s,'characterEquipment').some(a=>a.id.startsWith('av:repairSet:'))){
      body.append(button(bagText('Equipamento e reparo','Equipment and repair'),()=>{
        open('inventory','market');
        if(!s.adv.equipMode)run('av:equipMode');
      },bagText('Conferir desgaste e orçamento','Check wear and repair costs')));
    }
    const marketOffers=[],marketSales=[];let selling=false;
    for(const g of all()){
      let info=g.info(s,area)||[];
      let acts=g.actions(s,area)||[];
      if(g===Aldeia&&area==='buildings'){farmProjects(body,acts);continue;}
      if(g===Aventura&&area==='inventory'&&!s.adv.dead){
        if(!s.adv.equipMode)continue;
        acts=acts.filter(r=>r.id!=='av:equipMode'&&!equipmentAction(r));
      }
      if(g===Aventura&&area==='skills'&&!s.adv.dead){bookPanel(body,acts);continue;}
      if(g===Aldeia&&['residents','visitors'].includes(area)){
        // Presentes já usados hoje aparecem uma vez só, em vez de uma linha desabilitada por item.
        const gifts=acts.filter(r=>/:gift(?::|$)/.test(r.id));
        if(gifts.length>1&&gifts.every(r=>r.disabled)){const keep=gifts[0];acts=acts.filter(r=>!gifts.includes(r)||r===keep);keep.label=bagText('Presentear','Give a gift');}
      }
      if(g===Aventura&&area==='battle'&&!s.adv.dead)continue;
      if(g===Aventura&&area==='shrine')acts=shrineChoices(body,acts);
      if(g===Aventura&&area==='character')acts=acts.filter(r=>!r.id.startsWith('av:spell:')&&!r.id.startsWith('av:attribute:'));
      if(physicalStation?.area===area){
        if(area==='domestic'&&['table','fridge'].includes(physicalStation.posto)){
          if(g!==Aldeia)continue;
          const table=physicalStation.posto==='table';
          $('panelTitle').textContent=table?'Servir à mesa':'Geladeira';
          acts=acts.filter(a=>table?a.id.startsWith('v:domestic:eat:'):a.id.startsWith('v:domestic:cook:')||a.id==='v:domestic:take');
          const row=node('p',null,'info'),icon=node('canvas');
          icon.width=icon.height=56;icon.setAttribute('aria-hidden','true');
          const ctx=icon.getContext('2d');ctx.translate(28,table?42:52);
          if(table)MoveisVale.paint(ctx,null,{kind:'table'},false,3,2);
          else MoveisVale.unit(ctx,'domestic',s);
          row.append(icon,document.createTextNode(table?VidaDomestica.tableHint(s,acts.length):info[0]));
          body.append(row);info=[];
        }else if(conversation()){
          // A estação identifica a pessoa. Cada resposta tem seu próprio ID de ação.
          acts=acts.filter(a=>!a.id.startsWith('v:residents:choose:'));
        }
        else if(physicalStation.id?.startsWith('anexo:')){
          if(g!==Aldeia)continue;
          const id=physicalStation.id.slice(6),post=physicalStation.posto;
          const spot=AnexosFazenda.pontos(AnexosFazenda.planos[id]).find(p=>p.posto===post);
          $('panelTitle').textContent=spot?.label||Aldeia.blueprint[id].name;
          if(area==='workshop'){
            const job=s.village.process[id];
            acts=acts.filter(a=>a.id==='v:workshop:'+post+':'+id||a.id.startsWith('v:workshop:'+post+':'+id+':'));
            info=[ObrasRurais.plans[id][1]];
            if(!acts.length)info.push(job?
              (job.ready>s.day?'Lote em produção até o dia '+job.ready+'.':'Lote pronto. Retire na área de coleta.') :
              (id==='wine'?'Leve cinco uvas Brigandini ao lagar.':'Leve leite de cabra à cuba.'));
          }else if(area==='animals'){
            acts=acts.filter(a=>atAnnex(a,id,post));
            const tools=post==='shear'?'Tesoura de tosquia e cesto de lã':id==='barn'&&post==='collect'?'Balde de ordenha':ObrasRurais.plans[id][1];
            info=post==='feed'?[tools,...Aldeia.info(s,'animals')]:[tools,acts.length?'Recolha a produção de cada animal.':'Adote um animal no comedouro.'];
          }
        }else if(physicalStation.id)acts=acts.filter(a=>a.id===physicalStation.id||
          area==='mine'&&(a.id.startsWith('v:mine:explore:')||a.id.startsWith('mark:observe:')));
        if(area==='workshop')acts=acts.filter(a=>!a.id.startsWith('v:workshop:station:')&&
          (physicalStation.posto==='bancada'||!/^v:workshop:(upgrade|compost|improve-compost|forno)/.test(a.id)));
      }
      if(area==='workshop'&&mode!=='teste'&&!physicalStation?.id?.startsWith('anexo:')){
        acts=acts.filter(a=>!/^v:workshop:(process|finish):/.test(a.id));
      }
      if(g===Aldeia&&['workshop','pocket'].includes(area)&&acts.some(a=>a.recipe)){
        workshopPanel(body,acts.filter(a=>a.recipe),acts.filter(a=>a.id.includes(':collect:')));
        acts=acts.filter(a=>!a.recipe&&!a.id.includes(':collect:'));
      }else if(g===Aldeia&&area==='shipping'){
        shippingPanel(body,acts);
        acts=acts.filter(a=>!a.shipmentItem&&!a.id.startsWith('v:shipping:take:'));
      }else if(g===Aldeia&&['residents','visitors'].includes(area)&&talkStage(body,info)){
        // A cena de conversa recebe nome, feição e fala.
      }else if((g!==Aldeia||area!=='chest')&&(area!=='character'||g!==Aventura||s.adv.dead))for(const line of info)body.append(node('p',line,'info'));
      if(g===Aldeia&&area==='water'&&acts.some(a=>a.id==='v:water:reel'))fishingWindow(body);
      if(g===Aldeia&&area==='chest'){
        chestPanel(body);
      }else if(acts.length){
        const list=node('div',null,'action-list');
        const groupFor=a=>{
          if(area==='services'&&s.scene==='town')return a.id.startsWith('v:door:')?'Estabelecimentos':a.id.startsWith('v:find:')?'Pessoas nas ruas':'Atendimentos';
          if(area==='animals')return a.id.startsWith('v:animals:buy:')?'Adoção':'Cuidados e produção';
          return '';
        };
        if(area==='animals'||area==='services'){
          const order=['Cuidados e produção','Adoção','Estabelecimentos','Pessoas nas ruas','Atendimentos'];
          acts.sort((a,b)=>order.indexOf(groupFor(a))-order.indexOf(groupFor(b)));
        }
        if(area==='residents'||area==='visitors'){
          // Cada resposta mantém seu ID para o comando, mas só há um objetivo pendente.
          const pending=new Set();
          acts=acts.filter(a=>{
            if(!a.disabled||!a.id.includes(':scene:'))return true;
            const quest=a.id.slice(0,a.id.lastIndexOf(':'));
            if(pending.has(quest))return false;
            pending.add(quest);return true;
          });
          const priority=a=>a.id.includes(':invitation:')?-2:a.id.includes(':moment:')?-1:a.id.includes(':say:')?0:a.id.endsWith(':talk')?1:a.id.endsWith(':selectshop')?2:3;
          acts.sort((a,b)=>priority(a)-priority(b));
        }
        const dialogue=g===Aldeia&&['residents','visitors'].includes(area)&&body.querySelector('.talk-stage');
        if(dialogue)list.classList.add('talk-options');
        let heading='',presents;
        for(const a of acts){
          const group=groupFor(a);
          if(group&&heading!==group){list.append(node('h3',group));heading=group;}
          if(area==='market'&&a.id==='v:market:switch'&&s.village.marketTab==='sell')selling=true;
          if(area==='market'&&a.sale)marketSales.push(a);
          else if(area==='market'&&a.offer)marketOffers.push(a);
          else{
            const reply=['residents','visitors'].includes(area)&&a.id.includes(':say:');
            const shop=dialogue&&a.id.endsWith(':selectshop'),talk=dialogue&&a.id.endsWith(':talk');
            const control=button(a.label,()=>{
              if(!cabana?.legacy&&a.id.startsWith('v:home:build:')){showProject(a);return;}
              if(!a.id.startsWith('av:repairSet:')){run(a.id);return;}
              const confirm=button(bagText('Confirmar reparo do conjunto','Confirm set repair'),()=>run(a.id),a.detail);
              const cancel=button(bagText('Cancelar','Cancel'),()=>{
                confirm.replaceWith(control);cancel.remove();control.focus();
              });
              control.replaceWith(confirm,cancel);cancel.focus();
            },reply||shop||talk||/:gift(:|$)/.test(a.id)?'':a.detail,a.disabled);
            if(a.id.includes(':moment:')||a.id.includes(':invitation:'))control.classList.add('av-choice','talk-wide');
            if(!cabana?.legacy&&/^v:buildings:(expansion|kitchen|pantry)$/.test(a.id)){
              const mini=node('canvas');mini.width=240;mini.height=196;
              const ctx=mini.getContext('2d');ctx.translate(-886,-130);
              const village={...s.village,construction:null,homesBuilt:[...s.village.homesBuilt,a.id.split(':')[2]]};
              PlantaCabana.fachada(ctx,{...s,village,hour:12},0);
              control.classList.add('cabana-obra');control.append(mini);
            }
            if(area==='shrine'){
              const mark=Marcas.catalog[a.id.split(':')[2]];
              control.dataset.patron=mark?.god||'Anya';
              if(mark&&a.disabled&&a.detail)control.insertBefore(node('small',a.detail,'rite-effect'),control.lastChild);
            }
            if(area==='market'&&(a.id==='v:market:switch'||a.id==='v:market:wait')){
              const wait=a.id==='v:market:wait';
              control.id=wait?'market-wait':'market-switch';
              control.dataset.padPriority=wait?(acts.some(item=>item.offer&&!item.disabled)?1:3):2;
            }
            if(a.id.startsWith('v:industry:install:')&&globalThis.ArteIndustria?.preview)control.prepend(ArteIndustria.preview(a.id.split(':').at(-1)));
            if(dialogue){
              if(reply)control.classList.add('talk-reply');
              if(a.disabled&&a.id.includes(':scene:'))control.classList.add('talk-pending');
              const gift=/:gift(:|$)/.test(a.id);
              const short=shop?bagText('Ver mercadorias','Browse goods'):talk?bagText('Conversar','Talk'):
                gift&&a.disabled?bagText('Dar presente','Give a gift'):
                a.label.startsWith('Pedido pessoal')?a.label.split(' · ')[0]:null;
              if(short){
                const full=node('span',a.label,'talk-accessible');
                const caption=node('span',short);caption.setAttribute('aria-hidden','true');
                control.firstChild.replaceWith(full,caption);
              }
              if(!short&&a.label.length>36)control.classList.add('talk-wide');
              if(gift){
                if(a.giftItem&&!a.disabled){
                  control.classList.add('talk-gift');
                  control.replaceChildren(bagIcon(a.giftItem),node('span',Mochila.nome(a.giftItem)),
                    node('small','×'+s.bag[a.giftItem]));
                }
                presents??=node('div',null,'action-list talk-options talk-gifts');
                presents.append(control);continue;
              }
            }
            if(a.disabled&&a.detail&&a.disabled!==a.detail&&(['buildings','animals','services','workshop','bed','tavern'].includes(area)||/^av:repair(Set)?:/.test(a.id))){
              control.append(node('small',a.detail,'action-cost'));
            }
            list.append(control);
          }
        }
        if(dialogue&&physicalStation?.id?.startsWith('npc:')&&!acts.some(a=>a.id.includes(':say:'))){
          const bye=button(bagText('Até mais','Goodbye'),()=>close());
          bye.classList.add('talk-bye');list.append(bye);
        }
        if(dialogue){
          const sections=[],nav=node('nav',null,'talk-tabs');
          nav.setAttribute('aria-label',bagText('Conversa','Conversation'));
          const addPage=(key,label,page)=>{
            if(!page?.childElementCount)return;
            const tab=button(label,()=>selectPage(key));
            tab.dataset.page=key;nav.append(tab);sections.push({key,tab,page});
          };
          function selectPage(key){
            for(const entry of sections){
              entry.page.hidden=entry.key!==key;
              entry.tab.setAttribute('aria-pressed',String(entry.key===key));
            }
          }
          const replies=node('div',null,'action-list talk-options');
          for(const child of [...list.children])if(child.classList.contains('talk-reply'))replies.append(child);
          addPage('replies',bagText('Respostas','Replies'),replies);
          const activeScene=body.querySelector('.resident-meeting:not(.meeting-memory)');
          if(activeScene)list.prepend(activeScene);
          addPage('actions',bagText('Ações','Actions'),list);
          addPage('gifts',bagText('Presentes','Gifts'),presents);
          if(body.querySelector('.talk-bond')){
            const notes=node('div',null,'talk-notes');
            notes.append(body.querySelector('.talk-bond'),body.querySelector('.talk-mood'));
            for(const line of info.slice(2))notes.append(node('p',line,'talk-extra'));
            const memory=body.querySelector('.meeting-memory');
            if(memory)notes.append(memory);
            addPage('schedule',bagText('Vínculo','Bond'),notes);
          }
          if(sections.length>1)body.append(nav);
          for(const entry of sections)body.append(entry.page);
          selectPage(sections[0]?.key);
        }else if(list.childElementCount)body.append(list);
      }
    }
    if(area==='shrine')sourceBook(body);
    if(area==='market'&&!selling&&globalThis.ForjaJogo)marketOffers.push(...ForjaJogo.shop(s));
    if(selling)shopStackSale(body,marketSales);
    else if(marketOffers.length)shopGearComparison(body,marketOffers);
    if(!body.children.length){body.append(node('p','Explore os pontos de interação deste local.','info'));
      if(area==='interior')for(const a of ['residents','services','tavern'])body.append(button(labels[a],()=>open(a,'interior')));}
    if(body.querySelector('.talk-stage'))return;
    const links=node('div',null,'split');links.style.marginTop='18px';
    const obs=button('Anotar esta situação',()=>{noteContext=area;open('notes',area);});links.append(obs);
    body.append(links);
  }
  function shippingPanel(body,actions){
    const offers=actions.filter(a=>a.shipmentItem),packed=actions.filter(a=>a.id.startsWith('v:shipping:take:'));
    const pending=Aldeia.pendingShipment(s);
    const coins=n=>n.toLocaleString(Idioma.atual())+Idioma.escolher(n===1?' moeda':' moedas',n===1?' coin':' coins');
    const header=node('div',null,'manifest-header'),art=node('img');
    art.src='arte/fazenda/remessas.png';art.alt='';
    const heading=node('div');heading.append(node('h3','Manifesto da fazenda'),node('p','Pagamento ao amanhecer do dia '+Aldeia.farmDate(s.day+1)));
    header.append(art,heading);body.append(header,node('p',DemandaRural.bulletin(s),'info'));
    const form=node('div',null,'manifest-form'),receipt=node('dl',null,'manifest-receipt');
    function line(title,cls){
      const row=node('div',null,cls),value=node('dd');
      row.append(node('dt',title),value);receipt.append(row);return value;
    }
    const select=node('select'),quantity=node('input'),maximum=node('button','Tudo'),cancel=node('button','Cancelar'),submit=node('button','Confirmar envio');
    let quote=null;
    if(offers.length){
      select.id='manifest-item';select.append(new Option('Escolha uma mercadoria',''));
      for(const row of offers){
        const item=row.shipmentItem;
        const option=new Option(Mochila.nome(item)+' · '+s.bag[item].toLocaleString(Idioma.atual())+Idioma.escolher(' na mochila',' in backpack'),item);
        option.setAttribute('translate','no');select.append(option);
      }
      select.value=shippingItem;
      const caption=node('label','Mercadoria');caption.htmlFor=select.id;
      form.append(caption,select);
      choiceTiles(select,bagIcon);
      quantity.type='number';quantity.inputMode='numeric';quantity.min='1';quantity.step='1';quantity.value='1';quantity.id='manifest-quantity';
      const qtyLabel=node('label','Quantidade a enviar');qtyLabel.htmlFor=quantity.id;
      const controls=node('div',null,'manifest-quantity');
      maximum.type='button';controls.append(quantity,maximum);form.append(qtyLabel,controls);
    }else form.append(node('p','A mochila está sem mercadorias disponíveis para envio.','info'));
    const remaining=line('Fica na mochila'),previous=line('Já na caixa'),added=line('Este envio'),total=line('Total previsto amanhã','manifest-total');
    const upkeep=ReservaFeno.upkeep(s.village);
    const fee=upkeep&&line('Manutenção da fazenda'),balance=upkeep&&line('Saldo ao amanhecer','manifest-total');
    previous.textContent=coins(pending);
    const status=node('p',null,'manifest-status');status.setAttribute('role','status');
    receipt.setAttribute('aria-live','polite');receipt.setAttribute('aria-atomic','true');
    form.append(receipt,status);body.append(form);
    function update(){
      const row=offers.find(a=>a.shipmentItem===select.value),available=row?s.bag[row.shipmentItem]:0,n=quantity.valueAsNumber;
      quantity.max=String(available);quantity.disabled=maximum.disabled=!row||!!row.disabled;
      quote=row&&!row.disabled?Aldeia.shipmentQuote(s,row.shipmentItem,n):null;
      remaining.textContent=quote?quote.remaining+' un.':'—';
      added.textContent=quote?'+'+coins(quote.added):'—';
      const gross=quote?.total??pending;
      total.textContent=coins(gross);
      if(upkeep){
        const debit=Math.min(s.gold+gross,upkeep);
        fee.textContent='−'+coins(debit);balance.textContent=coins(s.gold+gross-debit);
      }
      status.textContent=row?.disabled||(!row?'':!Number.isSafeInteger(n)||n<1||n>available?'Escolha de 1 a '+available+' unidades.':
        !quote?'Este lote não pode ser cotado. Tente uma quantidade menor.':quote.limited?'A estimativa já inclui o limite de revenda de '+quote.limited+' un.':'');
      if(quote&&row){const note=DemandaRural.quote(s,row.shipmentItem).text;if(note)status.textContent=[status.textContent,note].filter(Boolean).join(' · ');}
      submit.disabled=!quote;
    }
    if(offers.length){
      const commands=node('div',null,'manifest-commands');
      submit.type=cancel.type='button';submit.className='manifest-send';
      cancel.onclick=back;commands.append(cancel,submit);form.append(commands);
      select.onchange=()=>{
        shippingItem=select.value;quantity.value='1';update();
        select.nextElementSibling.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center',behavior:'instant'});
        commands.scrollIntoView({block:'nearest',behavior:'instant'});
      };
      quantity.oninput=update;maximum.onclick=()=>{quantity.value=quantity.max;update();};
      submit.onclick=()=>{
        if(!quote||!submit.isConnected)return;
        const row=offers.find(a=>a.shipmentItem===select.value);
        const command=[row.id,quantity.valueAsNumber,quote.token].join(':');
        quote=null;submit.disabled=true;shippingItem='';
        run(command);focusChoice(document.getElementById('manifest-item'));
      };
    }
    update();
    if(packed.length){
      const contents=node('details',null,'manifest-packed'),list=node('div',null,'action-list');
      contents.setAttribute('translate','no');
      contents.append(node('summary',Idioma.escolher('Mercadorias já na caixa','Items in the box')+' ('+packed.length+')'));
      for(const row of packed){
        const item=row.id.slice('v:shipping:take:'.length),count=s.village.shipment[item].toLocaleString(Idioma.atual());
        const take=button(Idioma.escolher('Retirar · ','Take out · ')+Mochila.nome(item),()=>run(row.id),'×'+count+Idioma.escolher(' na caixa · retirar 1 unidade',' in the box · take out 1 unit'));
        list.append(take);
      }
      contents.append(list);body.append(contents);
    }
  }
  function workshopPanel(body,actions,jobs){
    const tr=bagText,station=area==='pocket'?0:s.village.station,stationName=[
      tr('Fabricação de bolso','Pocket crafting'),tr('Bancada','Workbench'),tr('Forja','Forge'),tr('Cozinha','Kitchen'),
      tr('Alquimia','Alchemy'),tr('Cerâmica','Pottery'),tr('Alfaiataria','Tailoring')][station];
    const velha=station===3&&physicalStation?.posto==='oldStove';
    const group=node('section',null,'craft-book'),shelf=node('div',null,'craft-shelf'),detail=node('section',null,'craft-detail'),layout=node('div',null,'craft-layout');
    const top=node('div',null,'craft-heading'),title=node('div'),sprite=node('span',null,'craft-station-art');
    const frame=QuadrosMundo[station===2?'forge':'workbench'][0];
    sprite.style.cssText='width:'+frame[3]+'px;height:'+frame[4]+'px;background-image:url(arte/sprites-'+frame[0]+'.png);background-position:-'+frame[1]+'px -'+frame[2]+'px';
    sprite.setAttribute('aria-hidden','true');title.append(node('h3',velha?tr('Cozinha velha','Old stove'):stationName),node('small',velha?
      tr('Amplie a cozinha para liberar mais receitas e a geladeira.','Upgrade the kitchen for more recipes and a fridge.'):
      tr('Oficina nível ','Workshop tier ')+s.village.tier));
    top.append(sprite,title);group.append(top);
    for(const action of jobs){
      const key=Number(action.id.split(':').at(-1)),job=s.village.jobs.find(j=>j.key===key);
      if(!job)continue;
      const id=job.output||AldeiaDados.recipes[job.id].output;
      const collect=button(tr('Recolher · ','Collect · ')+Mochila.nome(id),()=>run(action.id),' ');
      collect.dataset.craftJob=key;group.append(collect);updateCraftJob(collect);
    }
    group.append(layout);layout.append(shelf,detail);body.append(group);
    const sorted=actions.slice().sort((a,b)=>Number(!!a.disabled)-Number(!!b.disabled));
    const cards=new Map();let selected=null;
    for(const a of sorted){
      const q=a.recipe,card=node('button',null,'craft-card'),word=node('span');
      card.type='button';card.dataset.recipeId=q.id;
      word.append(node('strong',Mochila.nome(q.output)),node('small',!q.blocked?tr('Disponível','Available'):q.blocked.startsWith('Falta ')?tr('Faltam materiais','Missing materials'):tr('Indisponível','Unavailable')));
      card.append(bagIcon(q.output),word);card.onclick=()=>select(a);cards.set(q.id,card);shelf.append(card);
    }
    function select(a){
      selected=a;for(const [id,card] of cards)card.setAttribute('aria-current',String(id===a.recipe.id));
      detail.replaceChildren();const header=node('div',null,'craft-product'),words=node('div');
      words.append(node('small',tr('Receita','Recipe')),node('h3',Mochila.nome(a.recipe.output)));header.append(bagIcon(a.recipe.output),words);
      const controls=node('div',null,'craft-count'),label=node('label',tr('Fabricações','Crafts')),less=node('button','−'),input=node('input'),more=node('button','+');
      input.id='craft-batches';input.type='number';input.inputMode='numeric';input.min='1';input.step='1';input.required=true;input.value='1';label.htmlFor=input.id;
      less.setAttribute('aria-label',tr('Uma fabricação a menos','One fewer craft'));more.setAttribute('aria-label',tr('Mais uma fabricação','One more craft'));
      less.onclick=()=>{input.value=String(Math.max(1,(input.valueAsNumber||1)-1));draw();};
      more.onclick=()=>{input.value=String((input.valueAsNumber||0)+1);draw();};input.oninput=draw;
      controls.append(label,less,input,more);const preview=node('div',null,'craft-preview');detail.append(header,controls,preview);
      function draw(){
        preview.replaceChildren();const n=input.valueAsNumber;less.disabled=!Number.isSafeInteger(n)||n<=1;
        const q=Aldeia.reviewCraft(s,area,a.recipe.id,n),number=v=>v.toLocaleString(Idioma.atual(),{maximumFractionDigits:2});
        if(q){
          const table=node('table',null,'craft-materials'),head=node('tr');
          for(const text of [tr('Material','Material'),tr('Tenho','Have'),tr('Preciso','Need'),tr('Falta','Short'),tr('Sobra','Left')])head.append(node('th',text));table.append(head);
          for(const r of q.rows){
            const row=node('tr'),item=node('th'),wrap=node('div');wrap.append(bagIcon(r.id),node('span',Mochila.nome(r.id)));item.append(wrap);row.dataset.ingredient=r.id;row.classList.toggle('short',r.missing>0);
            row.append(item,...[r.available,r.required,r.missing,r.left].map(v=>node('td',number(v))));table.append(row);
          }
          preview.append(table);
          if(q.grilled)preview.append(node('small',tr('Usa primeiro os peixes de menor valor.','Uses the least valuable fish first.')));
          const facts=node('dl',null,'craft-facts');
          for(const [k,val] of [[tr('Produção','Output'),'×'+number(q.qty)],[tr('Vigor','Stamina'),number(q.energy)],[tr('Tempo','Time'),q.duration?number(q.duration)+' s':tr('Imediato','Instant')]]){
            const box=node('div');box.append(node('dt',k),node('dd',val));facts.append(box);
          }
          preview.append(facts);
          if(q.blocked){
            const msg=q.blocked.startsWith('Falta ')?tr('Faltam materiais para este lote.','This batch needs more materials.'):
              q.blocked==='O lote excede a capacidade total da mochila.'?tr('O lote excede a capacidade total da mochila.','The batch exceeds total backpack capacity.'):
              q.blocked.startsWith('A Forja Viva')?tr('A Forja Viva transforma uma fabricação por dia.','The Living Forge transforms one craft per day.'):Idioma.texto(q.blocked);
            preview.append(node('p',msg,'craft-blocked'));
          }else preview.append(node('p',q.room<q.qty?tr('Ao recolher, libere espaço para mais ','Before collection, free space for another ')+number(q.qty-q.room)+tr(' unidades.',' units.'):
            tr('Recolha o produto nesta estação.','Collect the output at this station.'),'craft-note'));
        }else preview.append(node('p',tr('Escolha um número inteiro de fabricações, a partir de 1.','Choose a whole number of crafts, starting at 1.'),'craft-blocked'));
        const footer=node('div',null,'craft-submit'),cancel=node('button',tr('Cancelar','Cancel')),send=node('button',tr('Confirmar fabricação','Confirm crafting'));
        cancel.id='craft-clear';cancel.onclick=()=>{idle();cards.get(a.recipe.id).focus({preventScroll:true});};send.id='craft-confirm';send.disabled=!q?.token;
        send.onclick=()=>{if(send.isConnected&&selected===a&&q?.token){send.disabled=true;run('v:'+area+':batch:'+q.token);}};
        footer.append(cancel,send);preview.append(footer);
      }
      draw();
    }
    function idle(){
      selected=null;Aldeia.reviewCraft(s,area,'',0);for(const c of cards.values())c.removeAttribute('aria-current');
      detail.replaceChildren(node('p',tr('Escolha uma receita para consultar os materiais.','Choose a recipe to see its ingredients.')));
    }
    if(sorted.length)select(sorted[0]);else idle();
  }
  function updateCraftJob(control){
    const job=s.village.jobs.find(j=>j.key===Number(control.dataset.craftJob));if(!job)return;
    const recipe=AldeiaDados.recipes[job.id],quantity=job.qty||recipe.qty,remaining=Math.max(0,Math.ceil((job.ready-Date.now())/1000));
    const space=Mochila.roomFor(s,job.output||recipe.output),blocked=remaining>0||space<quantity;
    const line=remaining?bagText('Pronto em ','Ready in ')+remaining+' s':space<quantity?bagText('Libere espaço na mochila para ','Free backpack space for ')+(quantity-space)+bagText(' unidades.',' units.'):'×'+quantity;
    if(control.lastElementChild?.textContent!==line)control.lastElementChild.textContent=line;
    control.disabled=blocked;control.classList.toggle('blocked',blocked);
  }
  function farmProjects(body,acts){
    const v=s.village,job=v.construction,wood=s.bag.item_material_wood||0;
    const summary=node('section',null,'farm-budget');
    summary.append(node('strong',s.gold+' ouro   ·   '+wood+' madeiras'));
    summary.append(node('span',job?(Aldeia.blueprint[job.id]?.name||job.name||'Reserva de feno')+' em obras · entrega no dia '+Aldeia.farmDate(job.ready):
      v.homesBuilt.length===Object.keys(Aldeia.blueprint).length?'Todas as obras estão prontas.':'Uma obra por vez. O preço inclui as ferramentas.'));
    body.append(summary);
    const cards=node('div',null,'farm-projects');
    const active=new Map(acts.map(a=>[a.id.split(':')[2],a]));
    const order=id=>id===job?.id?0:active.has(id)?1:2;
    for(const id of Object.keys(Aldeia.blueprint).sort((a,b)=>order(a)-order(b))){
      const b=Aldeia.blueprint[id],a=active.get(id),building=job?.id===id;
      const [place,tools,color]=ObrasRurais.plans[id];
      const preview=!v.cabana?.legacy&&['expansion','kitchen','pantry'].includes(id);
      const card=a?button(a.label,()=>preview?showProject(a):run(a.id),'',a.disabled):node('article',b.name);
      if(a?.disabled)card.querySelector('small')?.remove();
      card.classList.add('farm-project',building?'working':!a?'finished':a.disabled?'locked':'available');
      card.dataset.project=id;
      if(['barn','wine','cheese','coop','kitchen','pantry'].includes(id)){
        const image=node('img',null,'plan-front');image.alt='';
        image.src='arte/fazenda/'+(['kitchen','pantry'].includes(id)?'moradia-fachada':'fachada-'+id)+'.png';
        card.append(image);
      }
      const emblem=node('canvas');emblem.width=22;emblem.height=22;
      emblem.style.backgroundColor=color;emblem.setAttribute('aria-hidden','true');
      ObrasRurais.icon(emblem.getContext('2d'),id,5,5);
      const price=a?.detail.split(' · ').slice(0,2).join(' · ');
      card.append(emblem,node('strong',!a?'Concluída':building?'Entrega no dia '+Aldeia.farmDate(job.ready):price));
      card.append(node('span',b.benefit),node('small',place+' · '+tools));
      if(id==='cheese'||id==='wine'){
        const {input,output,days,batches}=Aldeia.projectReturn(s,id);
        card.append(node('small',(id==='cheese'?'Leite de primeira':'Uvas comuns')+' · '+input+' → '+output+' ouro em '+days+(days===1?' noite':' noites'),'farm-value'));
        if(a)card.append(node('small',batches+' lotes cobrem o ouro da obra com insumos próprios.'));
      }
      if(a&&!job)card.append(node('span',a.disabled||(preview?'Ver prévia da obra':'Contratar obra'),'farm-reason'));
      if(a&&a.disabled)card.setAttribute('aria-disabled','true');
      cards.append(card);
    }
    body.append(cards);
  }
  function chestPanel(body){
    const tr=bagText,controls=[],states={bag:s.pack,chest:Aldeia.chestStacks(s)},names={bag:tr('Mochila','Backpack'),chest:tr('Baú','Chest')};
    const group=node('section',null,'chest-ledger'),columns=node('div',null,'chest-columns'),receipt=node('section',null,'chest-receipt');
    $('panelTitle').textContent=tr('Baú da casa','Home chest');
    group.append(columns,receipt);body.append(group);
    for(const side of ['bag','chest']){
      const slots=states[side],deposit=side==='bag',section=node('section',null,'chest-pocket'),head=node('header'),list=node('div',null,'chest-stack-list');
      const used=deposit?slots.filter(Boolean).length:Object.keys(s.village.chest).length;
      head.append(node('h3',names[side]),node('small',used+' / '+(deposit?slots.length+tr(' espaços',' slots'):BauPilhas.capacity(s)+' '+tr('tipos','types'))));
      section.append(head,list);columns.append(section);
      for(const [index,slot] of slots.entries()){
        if(!slot)continue;
        const {id,n}=slot,name=Mochila.nome(id),space=tr('Espaço ','Slot ')+(index+1),row=node('article',null,'chest-stack'),info=node('div',null,'chest-item-name');
        row.dataset.chestSide=side;row.dataset.slotIndex=index;row.dataset.item=id;
        info.append(node('small',space+' · ×'+n),node('strong',name));
        const fields=node('div',null,'chest-qty'),input=node('input'),all=node('button',tr('Tudo','All'));
        const verb=deposit?tr('Guardar','Deposit'):tr('Retirar','Withdraw'),label=node('label',verb);
        input.id='chest-'+side+'-'+index;label.htmlFor=input.id;input.type='number';input.inputMode='numeric';input.min='0';input.max=String(n);input.step='1';input.required=true;input.value='0';
        input.setAttribute('aria-label',verb+' · '+name+' · '+space);
        all.type='button';all.dataset.chestMax='';all.setAttribute('aria-label',verb+' · '+tr('toda a pilha','entire stack')+' · '+name+' · '+space);
        all.onclick=()=>{input.value=String(n);update();};input.oninput=update;
        const remaining=node('small',null,'chest-left');
        fields.append(label,input,all);row.append(bagIcon(id),info,fields,remaining);list.append(row);controls.push({side,index,id,n,row,input,remaining});
      }
      if(!slots.some(Boolean))list.append(node('p',deposit?tr('Mochila vazia.','Backpack empty.'):tr('Baú vazio.','Chest empty.'),'chest-empty'));
    }
    const messages={quantity:tr('Escolha uma quantidade entre zero e o tamanho da pilha.','Choose a quantity between zero and the stack size.'),
      bagFull:tr('A mochila não comporta a retirada. Guarde outra pilha para liberar espaço.','The withdrawal will not fit. Deposit another stack to free space.'),
      chestFull:tr('O baú comporta '+BauPilhas.capacity(s)+' tipos. Retire um tipo inteiro para liberar espaço.','The chest holds '+BauPilhas.capacity(s)+' item types. Withdraw an entire type to free space.'),
      origin:tr('A origem desta pilha mudou. Confira os itens novamente.','This stack’s origin changed. Review the items again.'),
      changed:tr('O conteúdo mudou. Confira as pilhas novamente.','Contents changed. Review the stacks again.'),
      overflow:tr('Quantidade acima do limite de armazenamento.','Storage quantity limit exceeded.')};
    function update(){
      const picks=[];let valid=true;
      for(const c of controls){
        const n=c.input.valueAsNumber,ok=c.input.validity.valid&&Number.isSafeInteger(n);
        valid&&=ok;c.row.classList.toggle('selected',ok&&n>0);
        if(ok&&n>0)picks.push({side:c.side,index:c.index,id:c.id,quantity:n});
        c.remaining.textContent='';
      }
      const quote=Aldeia.reviewChest(s,valid?picks:[]),error=valid?quote.error:'quantity';
      const table=node('table',null,'chest-totals');receipt.replaceChildren();receipt.append(node('h3',tr('Prévia da transferência','Transfer preview')));
      if(error){
        const message=error==='empty'?tr('Escolha quanto guardar ou retirar em cada pilha.','Choose how much to deposit or withdraw from each stack.'):messages[error];
        const status=node('p',message);status.setAttribute('role','status');receipt.append(status);
      }else{
        const head=node('tr');for(const name of [tr('Objeto','Item'),names.bag,names.chest])head.append(node('th',name));table.append(head);
        for(const id of new Set(quote.rows.map(r=>r.id))){
          const row=node('tr'),item=node('th'),detail=node('small');const amounts=quote.rows.filter(r=>r.id===id);
          const deposited=amounts.filter(r=>r.side==='bag').reduce((n,r)=>n+r.quantity,0),withdrawn=amounts.filter(r=>r.side==='chest').reduce((n,r)=>n+r.quantity,0);
          detail.textContent=[deposited?tr('Guardar ','Deposit ')+deposited:'',withdrawn?tr('Retirar ','Withdraw ')+withdrawn:''].filter(Boolean).join(' · ');
          item.append(node('strong',Mochila.nome(id)),detail);row.dataset.chestPreview=id;
          row.append(item,node('td',(quote.beforeBag[id]||0)+' → '+(quote.bagAfter[id]||0)),node('td',(quote.beforeChest[id]||0)+' → '+(quote.chestAfter[id]||0)));table.append(row);
        }
        receipt.append(table);
        for(const r of quote.rows)controls.find(c=>c.side===r.side&&c.index===r.index).remaining.textContent=tr('No espaço após: ','In slot after: ')+r.remaining;
      }
      const actions=node('div',null,'chest-confirm'),cancel=node('button',tr('Limpar seleção','Clear selection')),send=node('button',tr('Confirmar transferência','Confirm transfer'));
      cancel.id='chest-transfer-clear';cancel.disabled=!picks.length&&valid;cancel.onclick=()=>{for(const c of controls)c.input.value='0';update();controls[0]?.input.focus({preventScroll:true});};
      send.id='chest-transfer-confirm';send.disabled=!!error;send.onclick=()=>{if(send.isConnected&&quote.token){send.disabled=true;run('v:chest:basket:'+quote.token);}};
      actions.append(cancel,send);receipt.append(actions);
    }
    update();
  }
  function documentPanel(body,act){
    const doc=act.documento,card=node('section',null,'document-service');
    $('panelTitle').textContent=act.label;
    $('panelTag').textContent=(mode==='teste'?'Cópia de teste · ':'')+doc.local;
    card.append(node('p',doc.emissor,'document-issuer'),node('p',doc.beneficio,'document-benefit'));
    const amounts=node('dl');
    for(const [label,value] of [[doc.emitido?'Taxa paga':'Taxa de emissão',doc.taxa],['Seu saldo',s.gold]]){
      const line=node('div');line.append(node('dt',label),node('dd',value+' moedas'));amounts.append(line);
    }
    card.append(amounts);
    if(act.disabled){
      const status=node('p',doc.emitido?'Documento emitido.':act.disabled,'document-status');
      status.setAttribute('role','status');card.append(status);
    }
    else{
      const issue=button('Emitir por '+doc.taxa+' moedas',()=>run(act.id));
      issue.classList.add('document-issue');card.append(issue);
    }
    const note=button('Anotar esta situação',()=>{noteContext=area;open('notes',area);});
    note.classList.add('document-note');card.append(note);body.append(card);
  }
  function talkStage(body,info){
    const head=info[0]||'',name=head.split(' · Amizade')[0];
    const id=Object.keys(AldeiaDados.people).find(k=>AldeiaDados.people[k].name===name);
    if(!id||!head.includes(' · Amizade'))return false;
    const mood=Aldeia.feicao(s,id),stage=node('section',null,'talk-stage');
    stage.dataset.mood=mood.key;stage.style.setProperty('--talk-bg','url("'+RetratosFeicoes.fundo(id)+'")');
    const face=residentFace(id,'talk-face',mood.key);
    if(face)stage.append(face);
    else stage.classList.add('talk-faceless');
    const card=node('div',null,'talk-card'),title=node('div',null,'talk-title');
    title.append(node('h3',name),node('span',bagText(mood.label[0],mood.label[1]),'talk-mood'));
    const bond=node('div',null,'talk-bond'),meter=node('meter');
    const floor=[0,10,30,60,100,150][mood.level],ceil=mood.next??floor;
    meter.min=floor;meter.max=Math.max(ceil,floor+1);meter.value=mood.next?mood.points:meter.max;
    meter.setAttribute('aria-label',bagText('Amizade','Friendship'));
    bond.append(node('small',bagText('Amizade nível ','Friendship level ')+mood.level),meter,
      node('small',mood.next?mood.points+' / '+mood.next:bagText('Máximo','Max')));
    if(area==='continuity'||area==='fountainVisit'){
      title.querySelector('.talk-mood').remove();
      card.append(title);
    }else card.append(title,bond);
    if(head.includes('Aniversário'))card.append(node('p',bagText('Aniversário hoje','Birthday today'),'talk-birthday'));
    if(info[1])card.append(node('blockquote',info[1],'talk-line'));
    stage.classList.toggle('talk-long',(info[1]||'').length>115);
    stage.append(card);body.append(stage);return true;
  }
  function partySpecialty(gear){
    const role=GrupoCampanha.specialty(gear);
    return {
      guard:bagText('Proteção · escudo intercepta até 3 golpes','Guard · shield intercepts up to 3 hits'),
      precision:bagText('Precisão · disparos focados quebram postura','Precision · focused shots break posture'),
      healing:bagText('Cura · cajado recupera vida em combate abaixo de 60%','Healing · staff restores health in battle below 60%'),
      magic:bagText('Magia · varinha focada explora a guarda aberta','Magic · focused wand exploits broken guard'),
      vanguard:bagText('Vanguarda · pressão corpo a corpo','Vanguard · melee pressure')
    }[role];
  }
  function partyCommands(body){
    const state=GrupoCampanha.orderState(s);
    if(!state)return;
    const name=AldeiaDados.people[state.key]?.name||'Nymiriano';
    const gear=GrupoCampanha.members(s)[0].gear;
    const actions={
      focus:[bagText('Focar','Focus'),bagText('Priorizar o alvo ou chefe','Prioritize target or boss')],
      protect:[bagText('Proteger','Protect'),bagText('Interceptar de perto','Intercept nearby hits')],
      retreat:[bagText('Recuar','Regroup'),bagText('Parar de atacar e voltar','Stop attacking and return')]
    };
    const current=state.stunned?' · '+bagText('Atordoado','Stunned')+' '+Math.ceil(state.stunned)+'s':
      state.order?' · '+actions[state.order][0]+' '+Math.ceil(state.remaining)+'s':'';
    const delay=state.cooldown?bagText('Recarga','Cooldown')+' '+Math.ceil(state.cooldown)+'s':bagText('Ordens de 6s','6s orders');
    const group=node('section',null,'party-commands');
    const title=name+current+' · '+delay;
    group.setAttribute('aria-label',title);
    group.append(node('h3',title),node('small',partySpecialty(gear)));
    const controls=node('div');
    controls.style.cssText='display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px';
    for(const [id,[label,detail]] of Object.entries(actions)){
      const item=button(label,()=>{
        if(!GrupoCampanha.order(s,id)){refresh();return;}
        close();toast(name+' · '+label+' · 6s');
      },detail);
      item.dataset.partyOrder=id;
      item.disabled=state.cooldown>0||state.stunned>0;
      item.setAttribute('aria-pressed',String(state.order===id));
      item.style.cssText='min-width:0;min-height:44px;padding:6px;overflow-wrap:anywhere';
      controls.append(item);
    }
    group.append(controls);body.append(group);
  }
  function portrait(body){
    if(area==='market'&&s.scene==='town'&&s.village.shop==='shop_general_store')return;
    if(area==='companions'){
      const v=s.village,key=v.focus;
      if(!Object.hasOwn(v.companions,key)||!RotinasCidade.profiles[key])return;
      const card=node('div'),canvas=node('canvas'),sheet=new Image();
      card.style.cssText='display:flex;align-items:center;gap:12px;background:#162b2b;border:1px solid #506562;border-radius:9px;padding:6px';
      canvas.width=canvas.height=192;
      canvas.style.cssText='width:min(34vw,148px);height:auto;image-rendering:pixelated';
      canvas.dataset.companion=key;canvas.dataset.job=v.companions[key];
      canvas.setAttribute('role','img');
      canvas.setAttribute('aria-label',AldeiaDados.people[key]?.name||'Nymiriano');
      const info=node('div');
      info.append(node('strong',canvas.getAttribute('aria-label')),
        node('p',Aldeia.assignment(v,key),'info'),
        node('p','Nível '+Grimorio.allyLevel(s,key)+' · '+Grimorio.unlocked(s,key).length+'/9 · '+Grimorio.unlocked(s,key).map(id=>Grimorio.catalog[id].name+' '+(Grimorio.allyRank(s,key,id)===2?'II':'I')).join(' · '),'info'),
        node('small',Mostruario.slots.weapons[(v.outfits?.[key]||GrupoCampanha.create(key).defaults).id].name),
        node('p',partySpecialty(v.outfits?.[key]||GrupoCampanha.create(key).defaults),'info'),
        node('small',bagText('Ganhe experiência juntos. Dê ordens pelo mapa da caverna.','Earn experience together. Issue orders on the cave map.')),
        node('br'),
        button(bagText('Treinar e experimentar equipamento','Train and try equipment'),()=>open('training','companions')));
      card.append(canvas,info);body.append(card);
      const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
      sheet.onload=()=>{
        const member={key,dir:1,gear:v.outfits?.[key]||GrupoCampanha.create(key).defaults};
        const paint=v.party.includes(key)||v.companions[key]<0&&v.outfits?.[key]?(ctx,ms)=>{
          ctx.clearRect(0,0,192,192);
          GrupoCampanha.draw(ctx,member,90,155,2.5,src=>src.includes('habitantes/')?sheet:null,ms/1000);
        }:ElencoArticulado.jobPortrait(key,v.companions[key],sheet);
        const ctx=canvas.getContext('2d'),start=performance.now();
        let last=-Infinity;
        function draw(now){
          if(!canvas.isConnected||area!=='companions')return;
          if(now-last>=40){paint(ctx,still?420:now-start);last=now;}
          if(!still)requestAnimationFrame(draw);
        }
        draw(start);
      };
      sheet.src='arte/habitantes/'+key+'.png';
      return;
    }
    const id=area==='market'?AldeiaDados.shops[s.village.shop]?.npc:(area==='visitors'?s.village.visitor:s.village.chosen);
    if(!id)return;
    const face=residentFace(id,'portrait');if(face)body.append(face);
  }
  function residentFace(id,cls,mood='neutral'){
    const path=RetratosFeicoes.rosto(id,mood);
    if(!path)return;
    const img=node('img',null,cls);
    img.alt=AldeiaDados.people[id]?.name||id;img.src=path;
    RetratosFeicoes.aplicar(img,img.src);
    return img;
  }
  const statFormats={en:new Intl.NumberFormat('en',{maximumFractionDigits:2}),'pt-BR':new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2})};
  const formatStatNumber={format:value=>statFormats[Idioma.atual()].format(value)};
  function statText(row){
    return formatStatNumber.format(row.value)+(row.unit?(row.unit==='%'?'':' ')+row.unit:'');
  }
  const gearSlots=()=>({right:bagText('Mão principal','Main hand'),left:bagText('Mão secundária','Off hand'),armor:bagText('Armadura','Armor'),cape:bagText('Capa','Cape'),amulet:bagText('Amuleto','Amulet'),ring:bagText('Anel 1','Ring 1'),ring2:bagText('Anel 2','Ring 2'),focus:bagText('Foco','Focus'),ammo:bagText('Munição','Ammo'),shield:bagText('Escudo','Shield')});
  const wornGear=a=>({right:a.right,left:a.left,...a.worn});
  const gearItem=(id,a=s.adv)=>a.weaponSource?.[id]||id;
  function gearName(id,a=s.adv){
    if(!id)return bagText('Livre','Empty');
    const item=gearItem(id,a),level=globalThis.ForjaJogo?.read(a,item)?.level;
    return Mochila.nome(item)+(level?' +'+level:'');
  }
  const heroTexture=new Image();
  heroTexture.src='arte/personagem.png';
  function equippedPortrait(preview){
    const portrait=node('canvas',null,preview?'forge-portrait':'char-portrait');
    portrait.width=160;portrait.height=144;portrait.setAttribute('aria-hidden','true');
    const ctx=portrait.getContext('2d'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    let last=-Infinity;
    function draw(time){
      if(!portrait.isConnected||!area||portrait.closest('details:not([open])'))return;
      if(heroTexture.naturalWidth&&(still||time-last>49)){
        last=time;ctx.clearRect(0,0,160,144);
        if(!globalThis.HeroiEquipado?.draw(ctx,heroTexture,80,preview?110:121,preview?76:96,preview||s.adv,{dir:'downright',time:still?.3:time/1000,guard:!!preview})){
          const [x,y,w,h]=QuadrosPersonagem['idle/down'].frames[0];
          ctx.drawImage(heroTexture,x,y,w,h,80-w/2,104-h,w,h);
        }
        if(still)return;
      }
      requestAnimationFrame(draw);
    }
    if(still)portrait.addEventListener('preview',()=>requestAnimationFrame(draw));
    requestAnimationFrame(draw);return portrait;
  }
  function gearNotes(id){
    if(!id||!globalThis.ForjaJogo)return '';
    const model=ForjaJogo.model(id);if(!model)return '';
    const v=ForjaJogo.read(s.adv,id);
    const labels={fire:'Fogo',frost:'Gelo',storm:'Eletricidade',venom:'Veneno',focus:'Precisão',swift:'Agilidade',leech:'Sifão',echo:'Eco'};
    const en={fire:'Fire',frost:'Frost',storm:'Lightning',venom:'Venom',focus:'Precision',swift:'Agility',leech:'Siphon',echo:'Echo'};
    const tags=[model.effect];
    if(model.group==='weapons'){
      const grip=Grimorio.weaponGrip(model.id);
      tags.push(model.two&&!model.dual?bagText('Pesada','Heavy'):bagText('Leve','Light'));
      if(grip==='ranged')tags.push(bagText('À distância','Ranged'));
      if(grip==='magic')tags.push(bagText('Mágica','Magic'));
      tags.push(model.dual?bagText('Par de adagas','Twin daggers'):model.two?bagText('Duas mãos','Two hands'):bagText('Uma mão','One hand'));
    }
    if(v.rank)tags.push(bagText('Reforço','Reinforcement')+' +'+3*v.rank+'%');
    for(const key of [v.element,...(v.runes||[])])if(labels[key])tags.push(bagText(labels[key],en[key]));
    return tags.filter(Boolean).join(' · ');
  }
  // A escolha é local. Apenas a confirmação envia uma transação para a campanha.
  function forgePanel(host,ids){
    if(!globalThis.ForjaJogo)return;
    const models=new Map();
    for(const id of ids){
      if(!id)continue;
      const item=gearItem(id),key=ForjaJogo.model(item)?.id;
      if(key&&!models.has(key))models.set(key,item);
    }
    const pool=[...models.values()];
    if(!pool.length)return;
    const panel=node('details',null,'gear-forge'),summary=node('summary'),picker=node('select'),body=node('div',null,'forge-body');
    const current=$('panelBody').dataset;
    if(!lastAction.startsWith('forge:')&&!lastAction.startsWith('dye:'))delete current.forgeItem;
    picker.setAttribute('aria-label',bagText('Peça para melhorar','Gear to upgrade'));
    for(const id of pool)picker.append(new Option(gearName(id),id));
    if(pool.includes(current.forgeItem)){picker.value=current.forgeItem;panel.open=true;}
    panel.append(summary,body);host.append(panel);
    function render(group='rank'){
      const id=picker.value,v=ForjaJogo.read(s.adv,id),options=ForjaJogo.options(s,id);
      body.replaceChildren();
      summary.textContent=bagText('Forja e encantamentos','Forge & enchantments')+' · +'+v.level+'/10';
      const model=ForjaJogo.model(id),sample={...s.adv,worn:{...s.adv.worn},upgrades:{...s.adv.upgrades}};
      if(model.group==='weapons')sample.right=model.id;
      else{
        sample.worn[Aventura.wearSlot(id)]=id;
        if(model.group==='shield'&&ForjaJogo.model(sample.right)?.two)sample.right=null;
      }
      const header=node('div',null,'forge-head');
      const figure=equippedPortrait(sample);
      header.append(figure,node('strong',gearName(id)),node('span',coins(s.gold)));body.append(header);
      for(const [label,value,fill] of [[bagText('Reforço','Temper'),v.rank,'tempered'],[bagText('Encantamentos','Enchantments'),v.enchantment,'enchanted']]){
        const meter=node('div',null,'forge-meter');
        meter.setAttribute('aria-hidden','true');
        for(let n=0;n<10;n++)meter.append(node('i',null,n<value?fill:''));
        body.append(node('small',label+' '+value+'/10'),meter);
      }
      const {ore}=ForjaJogo.temper(s.adv);
      body.append(node('small',[gearNotes(id),ore+bagText(' de minério de têmpera · +1 por novo andar a partir do 16',' tempering ore · +1 for each new floor from 16 onward')].filter(Boolean).join(' · ')));
      const tabs=node('div',null,'forge-tabs'),grid=node('div',null,'forge-choices'),receipt=node('div',null,'forge-receipt');
      receipt.setAttribute('aria-live','polite');
      const groups={rank:bagText('Reforço','Temper'),element:bagText('Elemento','Element'),rune:bagText('Runas','Runes'),dye:bagText('Cor','Dye')};
      const available=Object.keys(groups).filter(key=>options.some(opt=>opt.group===key));
      function select(key){
        grid.replaceChildren();receipt.replaceChildren();
        sample.dye=s.adv.dye;sample.upgrades[model.id]=v;
        figure.dispatchEvent(new Event('preview'));
        for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.group===key));
        for(const opt of options.filter(o=>o.group===key)){
          const pick=node('button',null,'forge-choice');pick.type='button';pick.dataset.command=opt.cmd||opt.id.split(':').at(-1);
          pick.append(node('strong',(opt.active?'✓ ':'')+opt.label),node('small',opt.detail+(opt.price?' · '+coins(opt.price):'')));
          if(opt.color)pick.style.borderLeft='6px solid '+opt.color;
          pick.setAttribute('aria-pressed','false');
          if(opt.disabled){pick.disabled=true;pick.append(node('small',opt.disabled,'forge-denied'));}
          pick.onclick=()=>{
            for(const b of grid.children)b.setAttribute('aria-pressed',String(b===pick));
            receipt.replaceChildren();
            sample.upgrades[model.id]=opt.next;
            if(key==='dye')sample.dye=opt.cmd==='default'?'':opt.cmd;
            figure.dispatchEvent(new Event('preview'));
            const charge=opt.price||0;
            const change=key==='rank'?'+'+v.rank+' → +'+opt.next.rank:
              key==='dye'?opt.label:bagText('Encantamentos ','Enchantments ')+v.enchantment+' → '+opt.next.enchantment+'/10';
            const detail=change+'   ·   '+coins(s.gold)+' → '+coins(s.gold-charge);
            receipt.append(node('p',detail));
            const commit=button(bagText('Confirmar · ','Confirm · ')+opt.label,()=>{
              if(!commit.isConnected||picker.value!==id)return;
              const fresh=ForjaJogo.options(s,id).find(row=>row.id===opt.id);
              if(!fresh||fresh.disabled||fresh.price!==opt.price||JSON.stringify(fresh.next)!==JSON.stringify(opt.next)){
                render(key);toast(bagText('Confira a nova oferta.','Review the new offer.'));return;
              }
              commit.disabled=true;current.forgeItem=id;current.forgeGroup=key;
              run(opt.id);
              const newPanel=$('panelBody').querySelector('.gear-forge');
              if(newPanel){newPanel.open=true;newPanel.querySelector('[data-group="'+key+'"]')?.focus({preventScroll:true});}
            },charge?coins(charge):bagText('Sem custo','Free'));
            commit.classList.add('forge-confirm');receipt.append(commit);
          };
          grid.append(pick);
        }
      }
      for(const key of available){
        const tab=node('button',groups[key]);tab.type='button';tab.dataset.group=key;tab.onclick=()=>select(key);tabs.append(tab);
      }
      body.append(tabs,grid,receipt,node('small',bagText('As melhorias valem para todas as cópias do modelo. Remover libera pontos sem devolver ouro.','Upgrades apply to all copies of this model. Removal frees points without refunding gold.')));
      select(available.includes(group)?group:available[0]);
    }
    function expand(){
      if(!panel.open)return;
      if(pool.length>1&&!picker.isConnected){
        const bar=node('div',null,'forge-picker');
        for(const step of [-1,1]){
          const move=node('button',step<0?'‹':'›');
          move.type='button';move.dataset.forgeStep=String(step);
          move.setAttribute('aria-label',step<0?bagText('Peça anterior','Previous piece'):bagText('Próxima peça','Next piece'));
          move.onclick=()=>{
            picker.selectedIndex=(picker.selectedIndex+step+pool.length)%pool.length;
            picker.syncTiles();render();
          };
          bar.append(move);
          if(step<0)bar.append(picker);
        }
        choiceTiles(picker,id=>bagIcon(gearItem(id)));
        panel.insertBefore(bar,body);
      }
      render(current.forgeGroup);
    }
    summary.textContent=bagText('Forja e encantamentos','Forge & enchantments')+' · +'+ForjaJogo.read(s.adv,picker.value).level+'/10';
    picker.onchange=()=>render();panel.ontoggle=expand;
    if(panel.open)expand();
  }
  function characterSheet(body){
    const rows=Aventura.stats(s),caps=Aventura.limits(s),section=node('section',null,'char-gear char-dressing'),summary=node('section',null,'char-overview');
    const hero=node('div',null,'char-progress'),portrait=equippedPortrait();
    const standing=node('div',null,'char-standing'),level=node('h3',bagText('Nível ','Level ')+s.level);
    const xp=node('progress'),cap=Aventura.nextXp(s.level);
    xp.max=cap;xp.value=s.level>=100?cap:s.xp;xp.setAttribute('aria-label',bagText('Experiência','Experience'));
    standing.append(level,xp,node('small',s.level>=100?bagText('Nível máximo','Maximum level'):Math.floor(s.xp)+' / '+cap+' XP'));hero.append(portrait,standing);
    const vitals=node('dl',null,'char-vitals');
    for(const id of HudHeroi.resources){
      const title=id==='hp'?bagText('Vida','Health'):id==='energy'?bagText('Vigor','Stamina'):'Mana';
      const label=node('dt');
      label.append(HudHeroi.glyph(id),title);
      const wrapper=node('div'),meter=node('meter');
      meter.min=0;meter.max=caps[id];meter.value=HudHeroi.resourceValue(s,id);meter.setAttribute('aria-label',title);
      wrapper.dataset.vital=id;const value=node('dd');
      value.append(node('strong',meter.value),node('span',' / '),node('b',caps[id]));
      wrapper.append(label,value,meter);vitals.append(wrapper);
    }
    const readout=node('div',null,'char-readout'),profile=HudHeroi.infer(s.adv.ranks);
    const identity=node('details',null,'class-identity');
    identity.append(node('summary',bagText('Classe inferida · ','Inferred class · ')+HudHeroi.name(profile,bagText)),node('p',HudHeroi.description(profile,bagText)));
    readout.append(identity,vitals);
    const needs=node('div',null,'char-needs');
    needs.append(node('span',bagText('Saciedade','Satiety')+' '+Math.round(s.hunger??100)+'/100'),node('span',bagText('Fadiga','Fatigue')+' '+Math.round(s.fatigue||0)+'/100'),node('span',bagText('Barreira','Barrier')+' '+formatStatNumber.format(s.adv.barrier||0)));readout.append(needs);
    section.append(summary);body.append(section);
    const keyStats=node('dl',null,'char-key-stats');
    const spellLabels={spellDamage:bagText('Dano mágico','Spell damage'),spellHealing:bagText('Cura mágica','Spell healing'),spellBarrier:bagText('Barreira mágica','Spell barrier'),spellMana:bagText('Custo de mana','Mana cost')};
    const spell=rows.find(row=>['spellDamage','spellHealing','spellBarrier'].includes(row.id))||rows.find(row=>row.id==='spellMana');
    const find=id=>rows.find(row=>row.id===id),worn=wornGear(s.adv);
    for(const [row,title,icon,detail] of [
      [find('lightDamage'),bagText('Golpe leve','Light attack'),gearItem(worn.right)||'weapon_sword_iron',statText(find('attackCooldown'))+bagText(' por golpe',' per hit')],
      [find('defense'),bagText('Proteção','Defense'),worn.shield||worn.armor||'item_shield_buckler',statText(find('physicalResist'))+bagText(' res. física',' phys. resist.')],
      [spell,spellLabels[spell.id],worn.focus||'item_essence_arcane',statText(find('spellMana'))+' mana']]){
      const block=node('div');block.dataset.stat=row.id;block.append(bagIcon(icon),node('dt',title),node('dd',statText(row)),node('small',detail));keyStats.append(block);
    }
    const viewStats=node('button',bagText('Ver estatísticas','View stats'),'char-see-stats');viewStats.type='button';
    viewStats.onclick=()=>{
      const stats=body.querySelector('.character-stats');stats.open=true;
      stats.scrollIntoView({block:'start'});stats.querySelector('summary').focus({preventScroll:true});
    };
    readout.append(keyStats,viewStats);
    controls?.handSets(readout);
    const attributeRows=Aventura.actions(s,'character').filter(r=>r.id.startsWith('av:attribute:'));
    // Atributos sempre visíveis: valor atual, efeito e um botão para investir o ponto livre.
    const attributePanel=node('details',null,'char-attributes'),choices=node('div',null,'char-attr-list'),available=Aventura.attributePoints(s);
    attributePanel.open=true;attributePanel.dataset.points=String(available);
    const unit=available===1?bagText(' ponto livre',' free point'):bagText(' pontos livres',' free points');
    const head=node('summary',null,'char-attr-head');head.append(node('span',bagText('Atributos','Attributes')),node('strong',available+unit,'char-attr-points'));
    attributePanel.append(head);
    const quick=node('div',null,'folio-quick');readout.append(quick);
    if(available){
      const invest=node('button',bagText('Distribuir pontos','Spend points'),'folio-invest');invest.type='button';
      invest.onclick=()=>{attributePanel.open=true;attributePanel.scrollIntoView({block:'start'});(choices.querySelector('.char-attr-plus:enabled:not([hidden])')||choices.querySelector('[aria-pressed=true]'))?.focus({preventScroll:true});};
      quick.append(invest);
    }
    const shortcuts=node('button',bagText('Atalhos 1–4','Shortcuts 1–4'),'folio-shortcuts');
    shortcuts.onclick=()=>{
      const group=body.querySelector('.preparation-slots');
      group?.closest('.preparation')?.scrollIntoView({block:'start'});
      body.querySelector('.prepared-belt [aria-pressed=true]')?.focus({preventScroll:true});
    };
    quick.append(shortcuts);
    const emblems={strength:'weapon_sword_iron',dexterity:'weapon_bow_wood',intelligence:'wand_spark',willpower:'item_essence_arcane',constitution:'item_shield_buckler',breath:'item_consumable_potion_hp_small'};
    const seals=node('div',null,'attribute-seals');
    seals.setAttribute('role','group');seals.setAttribute('aria-label',bagText('Escolher atributo','Choose attribute'));
    choices.append(seals);
    const inspect=key=>{
      inspectedAttribute=key;
      for(const seal of seals.children)seal.setAttribute('aria-pressed',String(seal.dataset.key===key));
      for(const card of choices.querySelectorAll('.char-attr-row')){
        card.hidden=card.dataset.key!==key;
        card.querySelector('.char-attr-plus').hidden=card.hidden;
      }
    };
    for(const row of attributeRows){
      const name=row.label.replace(/^(Investir em|Invest in) /,''),[value,...detail]=(row.preview||'').split(' · ');
      const line=node('div',null,'char-attr-row'),[now,next]=value.split(' → ');
      const amount=node('span',null,'char-attr-value');amount.append(node('b',now));if(next)amount.append(node('i',' → '),node('small',next));
      const key=row.id.split(':')[2];
      const seal=node('button',null,'attribute-seal');seal.type='button';seal.dataset.key=line.dataset.key=key;
      seal.append(bagIcon(emblems[key]),node('span',name),node('b',now));
      seal.onclick=()=>inspect(key);seals.append(seal);
      const choice=button(bagText('+ Investir 1 ponto','+ Spend 1 point'),()=>{
        inspectedAttribute=key;
        const pointsBefore=Aventura.attributePoints(s);
        run(row.id);
        const updated=document.getElementById(choice.id);
        if(updated&&Aventura.attributePoints(s)<pointsBefore){
          const badge=body.querySelector('.attribute-seal[aria-pressed=true]');
          badge?.classList.add('just-raised');
        }
        if(!updated)return;
        const focus=updated.disabled?updated.closest('.char-attributes').querySelector('.char-attr-head'):updated;
        focus.focus({preventScroll:true});
        updated.closest('.char-attributes').scrollIntoView({block:'nearest'});
      });
      choice.disabled=!!row.disabled;choice.title=row.disabled||row.label;
      if(choice.disabled)choice.textContent=row.disabled;
      choice.setAttribute('aria-label',row.disabled||row.label);
      choice.id='attribute-'+row.id.split(':')[2];choice.classList.add('char-attr-plus');
      const effects=node('small',null,'char-attr-detail');
      effects.id='gains-'+key;
      for(const part of detail){
        const effect=node('span'),[base,gain]=part.split(' → ');
        const metric=base.match(/^(.+) ([\d.,]+(?:%| s))$/);
        if(metric){
          effect.className='attr-metric';
          effect.append(node('span',metric[1]+' '),node('strong',metric[2]));
        }else effect.append(base);
        if(gain)effect.append(node('i',' → '),node('b',gain));
        effects.append(effect);
      }
      choice.setAttribute('aria-describedby',effects.id);
      line.append(bagIcon(emblems[key]),node('span',name,'char-attr-name'),amount,effects,choice);choices.append(line);
    }
    inspect(inspectedAttribute);
    if(!available)choices.append(node('p',bagText('Ganhe pontos ao subir de nível.','Earn points by leveling up.'),'char-attr-hint'));
    attributePanel.append(choices);section.append(attributePanel);
    const grid=node('div',null,'char-gear-grid char-paperdoll'),equippedButtons=[];
    const slotIcons={right:'weapon_sword_iron',left:'weapon_dagger_steel',armor:'item_armor_light_leather',cape:'cape_0',shield:'item_shield_buckler',focus:'wand_spark',amulet:'item_acc_amulet_anya',ring:'item_acc_ring_swiftcurrent',ring2:'item_acc_ring_alihana',ammo:'item_ammo_arrow_wood'};
    grid.setAttribute('role','group');grid.setAttribute('aria-label',bagText('Equipamento atual','Equipped gear'));
    grid.append(hero);summary.append(grid,readout);
    const equipped=wornGear(s.adv);
    for(const [key,title] of Object.entries(gearSlots())){
      const id=equipped[key];
      const slot=node('button',null,id?'':'char-slot-empty'),value=node('strong',gearName(id));
      slot.dataset.slot=key;slot.title=[title,gearName(id),gearNotes(id)].filter(Boolean).join(' · ');
      slot.type='button';equippedButtons.push({button:slot,id:id||null,worn:key,source:id?'worn':'empty'});
      slot.append(bagIcon(id?gearItem(id):slotIcons[key]),node('small',title));
      if(id)slot.append(value);else slot.setAttribute('aria-label',slot.title);
      const condition=Aventura.integrity(s.adv,id);
      if(condition!==null){
        const pct=Math.ceil(100*condition/Aventura.durabilityMax(s.adv,id));
        const note=pct===0?bagText('Avariada','Damaged'):pct+'%';
        slot.title+=' · '+bagText('Integridade ','Durability ')+note;
        slot.append(node('small',note,pct<=25?'char-broken':''));
      }
      slot.dataset.caption=id?gearName(id):title;
      grid.append(slot);
    }
    const arsenal=Aventura.actions(s,'characterEquipment').filter(a=>/^av:(right|left|takeOff|unhand)(:|$)/.test(a.id));
    const pack=Object.keys(s.bag).flatMap(id=>Aventura.itemActions(s,id)).filter(equipmentAction);
    const options=node('section',null,'char-dressing-options');section.append(options);
    forgePanel(options,[...Object.values(equipped),...Object.keys(s.adv.durability),...Object.keys(s.bag)]);
    const pair=gearPairComparison(options,equippedButtons,pack,arsenal);
    const picker=equipmentComparison(options,[...pack,...arsenal],false,true);
    if(picker){picker.addEventListener('change',pair.clear);pair.onPin=()=>{picker.value='';picker.onchange();};}
    characterStats(body,rows);
  }
  function characterStats(body,rows){
    const sheet=node('details',null,'character-stats');
    sheet.append(node('summary',bagText('Estatísticas detalhadas','Detailed stats')));
    const buffs=Mochila.activeEffects(s);
    if(buffs.length){sheet.append(node('h4',bagText('Efeitos ativos','Active effects')));for(const text of buffs)sheet.append(node('p',text));}
    const groups=new Map(),categories=node('div',null,'stat-categories');categories.setAttribute('role','group');categories.setAttribute('aria-label',bagText('Categorias de atributos','Stat categories'));
    sheet.append(categories);
    for(const row of rows){
      if(!groups.has(row.group)){
        const values=node('dl',null,'stat-values'),tab=node('button',row.group);
        tab.type='button';values.hidden=groups.size!==0;tab.setAttribute('aria-pressed',String(!values.hidden));
        tab.onclick=()=>{for(const [group,view] of groups){view.values.hidden=group!==row.group;view.tab.setAttribute('aria-pressed',String(group===row.group));}};
        sheet.append(values);categories.append(tab);groups.set(row.group,{values,tab});
      }
      const metric=node('div'),value=node('dd',statText(row));value.dataset.stat=row.id;
      metric.append(node('dt',row.label),value);groups.get(row.group).values.append(metric);
    }
    body.append(sheet);
  }
  function gearScenario(piece,other,slot){
    const copy=structuredClone(s);
    if(piece.source==='empty')return wornGear(copy.adv)[slot]?null:new Map(Aventura.stats(copy).map(row=>[row.id,row]));
    if(piece.offer?.arsenal)copy.adv.durability[piece.id]=AventuraDados.weapons[piece.id].durability||100;
    else if(piece.offer){copy.bag[piece.id]=(copy.bag[piece.id]||0)+piece.offer.quantity;Mochila.sync(copy);}
    for(const entry of [piece,other]){
      if(!entry?.worn||entry.worn===slot)continue;
      if(entry.worn==='left')E.dispatch(copy,'av:unhand');
      else if(entry.worn!=='right')E.dispatch(copy,'av:takeOff:'+entry.worn);
    }
    const wanted=piece.weapon||piece.id;
    const bagWeapon=piece.weapon&&(piece.source==='bag'||piece.offer&&!piece.offer.arsenal);
    if(bagWeapon||wornGear(copy.adv)[slot]!==wanted)E.dispatch(copy,piece.commands[slot]);
    if(bagWeapon&&copy.adv.weaponSource?.[wanted]!==piece.id)return null;
    return wornGear(copy.adv)[slot]===wanted?new Map(Aventura.stats(copy).map(row=>[row.id,row])):null;
  }
  const coins=n=>n.toLocaleString(Idioma.atual())+bagText(n===1?' moeda':' moedas',n===1?' coin':' coins');
  function shopHeader(body,group,header){
    const merchant=AldeiaDados.shops[s.village.shop]?.npc,portrait=body.querySelector(':scope > .portrait');
    const shopInfo=Aldeia.info(s,'market')[0]||'',shopName=shopInfo.split(' · ')[0].split(' - ')[0];
    const caption=node('div',null,'market-merchant'),wallet=node('div',null,'market-wallet');
    
    const person=AldeiaDados.people[merchant]?.name;
    if(portrait)header.append(portrait);
    caption.append(node('h3',shopName||person||bagText('Mercado','Market')));
    caption.append(node('small',[portrait&&person!==shopName?person:'',...shopInfo.split(' · ').slice(1)].filter(Boolean).join(' · ')));
    wallet.append(bagIcon('item_gift_lucky_coin'),node('small',bagText('Seu ouro','Your gold')),node('strong',s.gold.toLocaleString(Idioma.atual())));
    header.append(caption,wallet);group.append(header);
    group.classList.toggle('has-merchant',!!portrait);
    const duplicate=Array.from(body.querySelectorAll(':scope > p.info')).find(p=>p.textContent===shopInfo);duplicate?.remove();
  }
  function shopStackSale(body,offers){
    const group=node('section',null,'market-counter market-sale'),header=node('header',null,'market-header');
    shopHeader(body,group,header);
    const layout=node('div',null,'sale-layout'),list=node('div',null,'sale-stacks'),receipt=node('section',null,'sale-receipt');
    const title=node('h3',bagText('Vender da mochila','Sell from backpack')),bar=node('div',null,'sale-heading');
    group.append(bar,layout);bar.append(title);layout.append(list,receipt);
    let channel='sell',controls=[],review=null;
    if(offers.some(a=>a.id.startsWith('v:market:stall:'))){
      const which=node('select');
      which.setAttribute('aria-label',bagText('Local da venda','Sale counter'));
      which.append(new Option(bagText('Comerciante','Merchant'),'sell'),new Option(bagText('Minha barraca','My stall'),'stall'));
      which.onchange=()=>{channel=which.value;build();};bar.append(which);choiceTiles(which);
    }
    function build(){
      list.replaceChildren();controls=[];
      const active=new Map(offers.filter(a=>a.id.startsWith('v:market:'+channel+':')).map(a=>[a.id.split(':')[3],a]));
      for(const [index,slot] of s.pack.entries()){
        const action=slot&&active.get(slot.id);if(!action)continue;
        const id=slot.id,name=Mochila.nome(id),space=bagText('Espaço ','Slot ')+(index+1);
        const row=node('article',null,'sale-stack'),words=node('div',null,'sale-item'),qty=node('div',null,'sale-step');
        row.dataset.saleSlot=index;words.append(node('small',space+' · ×'+slot.n),node('strong',name));
        const eligible=Procedencia.sellableSlot(s,index).reduce((n,r)=>n+r.n,0);
        const initial=Aldeia.stackSaleQuote(s,channel,[{index,id,quantity:1}],offers);
        const price=node('small',initial?coins(initial.total)+bagText(' pela primeira unidade',' for the first unit'):action.disabled||bagText('Origem não verificável','Unverified origin'));
        const down=node('button','−'),input=node('input'),up=node('button','+'),max=node('button',bagText('Tudo','All'));
        const remaining=node('span',null,'sale-left');
        words.append(price);
        if(eligible<slot.n)words.append(node('small',bagText('Protegidas por origem: ','Protected by origin: ')+(slot.n-eligible)));
        row.append(bagIcon(id),words,qty,remaining);qty.append(down,input,up,max);list.append(row);
        input.type='number';input.inputMode='numeric';input.min='0';input.max=String(eligible);input.step='1';input.value='0';input.required=true;
        input.setAttribute('aria-label',bagText('Quantidade a vender · ','Quantity to sell · ')+name+' · '+space);
        for(const [btn,pt,en] of [[down,'Diminuir','Decrease'],[up,'Aumentar','Increase'],[max,'Vender toda a pilha','Sell entire stack']]){
          btn.type='button';btn.setAttribute('aria-label',bagText(pt,en)+' · '+name+' · '+space);
        }
        const set=n=>{input.value=String(n);update();};
        down.onclick=()=>set(Math.max(0,(input.valueAsNumber||0)-1));up.onclick=()=>set(Math.min(eligible,(input.valueAsNumber||0)+1));max.onclick=()=>set(eligible);
        input.oninput=update;controls.push({index,id,slot,eligible,input,down,up,max,row,remaining,disabled:!!action.disabled||!initial});
      }
      if(!controls.length)list.append(node('p',bagText('Nenhuma pilha disponível para venda.','No stacks available to sell.')));
      update();
    }
    function update(){
      const picks=[],sold={};let valid=true;
      for(const c of controls){
        const n=c.input.valueAsNumber,ok=c.input.validity.valid&&Number.isSafeInteger(n);
        valid&&=ok;c.input.disabled=c.disabled;c.down.disabled=c.disabled||!n;c.up.disabled=c.max.disabled=c.disabled||n>=c.eligible;
        c.row.classList.toggle('selected',ok&&n>0);
        if(ok&&n>0){picks.push({index:c.index,id:c.id,quantity:n});sold[c.id]=(sold[c.id]||0)+n;}
      }
      review=Aldeia.reviewSale(s,channel,valid?picks:[],offers);
      for(const c of controls){
        const n=c.input.valueAsNumber;c.remaining.textContent=!Number.isSafeInteger(n)||n<0||n>c.eligible?bagText('Quantidade inválida','Invalid quantity'):
          bagText('Fica na pilha ','Left in stack ')+(c.slot.n-n)+bagText(' · na mochila ',' · in backpack ')+(s.bag[c.id]-(sold[c.id]||0));
      }
      receipt.replaceChildren();receipt.append(node('h3',bagText('Resumo da venda','Sale summary')));
      const lines=node('div',null,'sale-lines');receipt.append(lines);
      if(review)for(const r of review.rows){
        const line=node('div'),w=node('span');w.append(node('strong',Mochila.nome(r.id)+' ×'+r.quantity),node('small',bagText('Espaço ','Slot ')+(r.index+1)+(r.limited?bagText(' · revenda limitada',' · resale capped'):'')));line.append(w,node('b',coins(r.value)));lines.append(line);
      }
      else lines.append(node('p',valid&&!picks.length?bagText('Escolha quantas unidades vender de cada pilha.','Choose how many units to sell from each stack.'):bagText('Confira a quantidade e a origem das pilhas.','Check the stack quantities and origins.')));
      const totals=node('dl',null,'market-receipt');totals.setAttribute('aria-live','polite');totals.setAttribute('aria-atomic','true');
      for(const [label,value] of [[bagText('Ouro a receber','Gold to receive'),review?coins(review.total):'—'],[bagText('Saldo após a venda','Gold after sale'),coins(review?.after??s.gold)]]){
        const row=node('div');row.append(node('dt',label),node('dd',value));totals.append(row);
      }
      const submit=node('button',bagText('Confirmar venda','Confirm sale')),clear=node('button',bagText('Limpar seleção','Clear selection'));
      const token=review?.token;submit.id='market-sell-confirm';submit.disabled=!review;submit.onclick=()=>{if(submit.isConnected&&token){submit.disabled=true;run('v:market:basket:'+token);}};
      list.querySelector('[data-pad-receipt]')?.removeAttribute('data-pad-receipt');
      const selected=document.activeElement?.closest('.sale-stack.selected');
      if(review&&selected&&list.contains(selected))document.activeElement.setAttribute('data-pad-receipt','');
      clear.disabled=!picks.length&&valid;clear.onclick=()=>{for(const c of controls)c.input.value='0';update();controls.find(c=>!c.disabled)?.input.focus({preventScroll:true});};
      receipt.append(totals,submit,clear);
    }
    build();body.insertBefore(group,body.querySelector(':scope > .action-list'));
  }
  let shopKeep=null;
  // Itens pedidos por missões ativas que ainda faltam.
  function questNeeds(){
    return Aldeia.journal(s).filter(q=>q.state==='active').flatMap(q=>q.objectives.filter(o=>o.item&&o.current<o.goal).map(o=>({quest:q,item:o.item})));
  }
  function questHint(id){
    const needs=questNeeds(),hit=needs.find(n=>n.item===id);
    if(hit)return {ok:true,text:bagText('Conta para a missão · ','Counts for quest · ')+Idioma.texto(hit.quest.name)};
    const name=Mochila.nome(id).toLowerCase(),near=needs.find(n=>{const want=Mochila.nome(n.item).toLowerCase();return want&&(name.includes(want)||want.includes(name));});
    return near?{ok:false,text:bagText('Não conta para ','Does not count for ')+Idioma.texto(near.quest.name)+bagText(' · a missão pede ',' · the quest asks for ')+Mochila.nome(near.item)}:null;
  }
  function shopGearComparison(body,offers){
    const group=node('section',null,'shop-gear market-counter'),header=node('header',null,'market-header');
    const shelf=node('div',null,'shop-gear-grid'),layout=node('div',null,'market-layout'),detail=node('section',null,'market-detail');
    const shop=s.village.shop;shopHeader(body,group,header);group.append(layout);layout.append(shelf,detail);
    const entries=[],owned=node('div',null,'char-pair-grid'),pairHost=node('section',null,'market-pairs');
    let selection=null,pair;const allEntries=[];
    const kind=id=>AventuraDados.weapons[id]||AventuraDados.items[id]?.weapon?'weapon':AventuraDados.items[id]?Aventura.wearSlot(id):null;
    const names=gearSlots(),relevant=new Set(offers.map(a=>kind(a.offer.item)).filter(Boolean));
    const hasLot=entry=>Number(!!entry.offer.extra&&entry.offer.stock>0);
    const sorted=offers.slice().sort((a,b)=>hasLot(b)-hasLot(a)||Number(!!b.offer.arsenal)-Number(!!a.offer.arsenal)||Number(!!kind(b.offer.item))-Number(!!kind(a.offer.item)));
    for(const action of sorted){
      const offer=action.offer,id=offer.item,inspect=node('button',null,'shop-gear-card char-pair-item');
      inspect.type='button';inspect.append(bagIcon(id),node('strong',Mochila.nome(id)),node('small',coins(offer.price),'shop-gear-price'));
      if(offer.quantity>1)inspect.append(node('span','×'+offer.quantity,'market-bundle'));
      shelf.append(inspect);
      const entry={id,button:inspect,source:'shop',offer,action};allEntries.push(entry);
      if(questHint(id)?.ok)inspect.append(node('span',bagText('Missão','Quest'),'market-quest-tag'));
      else if(hasLot(entry))inspect.querySelector('.shop-gear-price').append(bagText(' · Lote',' · Batch'));
      if(kind(id))entries.push(entry);
      else{inspect.dataset.pairItem=id;inspect.dataset.pairSource='shop';inspect.onclick=()=>select(entry);}
    }
    for(const [slot,id] of Object.entries(wornGear(s.adv))){
      if(!id||!relevant.has(kind(id)))continue;
      const control=node('button',null,'char-pair-item');control.type='button';
      control.append(bagIcon(gearItem(id)),node('strong',gearName(id)),node('small',bagText('Equipado · ','Equipped · ')+names[slot]));
      owned.append(control);entries.push({id,worn:slot,source:'worn',button:control});
    }
    pairHost.hidden=true;group.append(pairHost);
    if(owned.childElementCount)pairHost.append(node('h4',bagText('Seu equipamento','Your equipment')),owned);
    const pack=Object.keys(s.bag).flatMap(id=>relevant.has(kind(id))?Aventura.itemActions(s,id).filter(equipmentAction):[]);
    const arsenal=relevant.has('weapon')?Aventura.actions(s,'characterEquipment').filter(a=>/^av:(right|left):/.test(a.id)):[];
    pair=gearPairComparison(pairHost,entries,pack,arsenal,{select,active:()=>!pairHost.hidden});
    const pairResult=pairHost.querySelector('.char-pair-result');
    pairHost.querySelector('.char-unpin').addEventListener('click',()=>{pairHost.hidden=true;pairHost.append(pairResult);});
    function idle(){
      selection=null;group.removeAttribute('data-inspected');detail.replaceChildren();
      detail.append(bagIcon('item_gift_lucky_coin'),node('h4',bagText('Selecione uma oferta','Select an offer')));
      detail.classList.add('market-idle');
    }
    function select(entry,chosenSlot){
      if(!pairHost.hidden)pairHost.append(pairResult);
      selection=entry;detail.classList.remove('market-idle');group.dataset.inspected='true';detail.replaceChildren();
      for(const b of shelf.children)b.setAttribute('aria-current',b===entry.button?'true':'false');
      const {offer,action,id}=entry,displayedGold=s.gold,back=button(bagText('Ver todas as ofertas','View all offers'),()=>{
        for(const b of shelf.children)b.removeAttribute('aria-current');pair.clear();pairHost.hidden=true;idle();entry.button.focus();
      });
      back.className='market-back';
      const identity=node('div',null,'market-product'),words=node('div');
      words.append(node('h3',gearName(id)),node('small',bagText('Quantidade','Quantity')+' ×'+offer.quantity+(offer.stock==null?'':bagText(' · Estoque ',' · In stock ')+offer.stock)));
      if(gearNotes(id))words.append(node('small',gearNotes(id)));
      identity.append(bagIcon(id),words);detail.append(back,identity);
      const projection=node('div',null,'market-projection');
      if(kind(id)){
        const initial=new Map(Aventura.stats(s).map(row=>[row.id,row])),now=wornGear(s.adv);
        const slots=Object.keys(entry.commands||{}).map(slot=>({slot,after:gearScenario(entry,null,slot)})).filter(x=>x.after);
        const selected=slots.find(v=>v.slot===chosenSlot)||slots.find(v=>now[v.slot]&&(gearItem(now[v.slot])===id||now[v.slot]===entry.weapon))||slots.find(v=>now[v.slot])||slots[0];
        if(selected){
          const {slot,after}=selected;
          if(slots.length>1){
            const field=node('div',bagText('Comparar no espaço','Compare in slot')),pick=node('select');pick.id='market-slot';
            for(const x of slots)pick.append(new Option(names[x.slot]+' · '+gearName(now[x.slot]),x.slot));
            pick.value=slot;pick.onchange=()=>{select(entry,pick.value);focusChoice(detail.querySelector('#market-slot'));};field.append(pick);choiceTiles(pick,id=>now[id]&&bagIcon(gearItem(now[id])));projection.append(field);
          }else projection.append(node('small',names[slot]));
          const baseline=node('p',null,'market-baseline');
          if(now[slot])baseline.append(bagIcon(gearItem(now[slot])),node('span',bagText('Em uso · ','Equipped · ')+gearName(now[slot])));
          else baseline.append(node('span',bagText('Espaço livre · valores atuais do personagem','Empty slot · current character stats')));
          projection.append(baseline);
          const differences=[...new Set([...initial.keys(),...after.keys()])].filter(key=>initial.get(key)?.value!==after.get(key)?.value);
          if(differences.length)projection.append(statComparison(initial,after,differences,bagText('Atual','Current'),bagText('Se equipar','If equipped')));
          else projection.append(node('p',bagText('Os atributos atuais permanecem iguais.','Current stats stay the same.')));
        }else projection.append(node('p',bagText('Sem espaço compatível disponível para equipar esta peça.','No compatible slot is available to equip this piece.')));
        const pin=button(bagText('Fixar para comparar com outra peça','Pin to compare with another piece'),()=>{
          pairHost.hidden=false;pair.pin(entry);projection.append(pairResult);pin.textContent=bagText('Peça fixada · examine outra','Piece pinned · inspect another');
        });pin.className='market-pin';pin.id='market-pin';projection.append(pin);
        if(!pairHost.hidden)projection.append(pairResult);
      }else{
        pair.clear();pairHost.hidden=true;
        const held=s.bag[id]||0;
        projection.append(node('p',bagText('Na mochila','In backpack')+' · '+held+' → '+(held+offer.quantity)));
        if(Mochila.consumable(id)&&Mochila.description(id))projection.append(node('p',Mochila.description(id)));
        if(offer.note)projection.append(node('p',offer.note));
        const hint=questHint(id);if(hint)projection.append(node('p',hint.text,hint.ok?'market-quest':'market-quest-miss'));
      }
      detail.append(projection);
      const receipt=node('dl',null,'market-receipt');
      let balance=[bagText('Saldo após a compra','Gold after purchase'),coins(s.gold-offer.price)];
      if(s.gold<offer.price)balance=[bagText('Ouro que falta','Gold needed'),coins(offer.price-s.gold)];
      else if(action.disabled)balance=[bagText('Saldo disponível','Available gold'),coins(s.gold)];
      for(const [key,value] of [[bagText('Preço','Price'),coins(offer.price)],balance]){
        const row=node('div');row.append(node('dt',key),node('dd',value));receipt.append(row);
      }
      const buy=button(bagText('Comprar · ','Buy · ')+Mochila.nome(id)+(offer.quantity>1?' ×'+offer.quantity:''),()=>{
        if(!buy.isConnected||selection!==entry||shop!==s.village.shop)return;
        const current=all().flatMap(g=>g.actions(s,'market')||[]).find(a=>a.id===action.id)||globalThis.ForjaJogo?.shop(s).find(a=>a.id===action.id);
        if(displayedGold!==s.gold||!current||current.disabled||current.offer?.item!==id||current.offer.price!==offer.price||current.offer.quantity!==offer.quantity){refresh();toast(bagText('A oferta mudou. Confira novamente.','The offer changed. Review it again.'));return;}
        buy.disabled=true;shopKeep={shop,item:id};run(action.id);
      },null,action.disabled);
      buy.disabled=!!action.disabled;buy.dataset.shopBuy=action.id;detail.append(receipt,buy);
    }
    // Depois de comprar, a mesma oferta continua aberta para levar mais uma unidade.
    const again=shopKeep?.shop===shop&&allEntries.find(e=>e.id===shopKeep.item);shopKeep=null;
    if(again)select(again);else idle();
    body.insertBefore(group,body.querySelector(':scope > .action-list'));
  }
  function gearPairComparison(container,equipped,pack,arsenal,shopHooks=null){
    const section=node('section',null,'char-pair'),controls=node('div',null,'char-pair-grid'),result=node('div',null,'char-pair-result');
    const heading=node('h3',bagText('Comparar peças','Compare gear')),hint=node('p',null,'char-pair-hint');
    const reset=node('button',bagText('Desafixar','Unpin'),'char-unpin');reset.type='button';reset.hidden=true;
    const header=node('div',null,'char-pair-heading');header.append(heading,reset);
    result.setAttribute('aria-live','polite');section.append(header,hint,controls,result);container.append(section);
    const entries=[...equipped],available=new Map(),titles=gearSlots();
    for(const [source,actions] of [['bag',pack],['arsenal',arsenal]]){
      for(const action of actions){
        const [,command,id]=action.id.split(':');
        if(!['right','left','equipRight','equipLeft','wear','wear2'].includes(command)||action.disabled)continue;
        if(source==='arsenal'&&equipped.some(e=>e.worn&&e.id===id))continue;
        const key=source+':'+id;
        if(!available.has(key)){
          const field=node('button',null,'char-pair-item');field.type='button';field.append(bagIcon(id),node('strong',gearName(id)),node('small',source==='bag'?bagText('Mochila','Backpack'):bagText('Arsenal','Arsenal')));
          controls.append(field);available.set(key,{id,source,button:field,commands:{}});
        }
        const slot=({right:'right',left:'left',equipRight:'right',equipLeft:'left',wear2:'ring2',wear:Aventura.wearSlot(id)})[command];
        available.get(key).commands[slot]=action.id;
      }
    }
    entries.push(...available.values());
    for(const entry of entries){
      entry.weapon=AventuraDados.items[entry.id]?.weapon||(AventuraDados.weapons[entry.id]?entry.id:null);
      entry.kind=entry.source==='empty'?({left:'weapon',right:'weapon',ring2:'ring'}[entry.worn]||entry.worn):entry.weapon?'weapon':Aventura.wearSlot(entry.id);
      if(entry.source==='empty')entry.commands={};
      else if(entry.worn||entry.offer){
        entry.commands={};
        if(entry.weapon){
          const stockItem=entry.offer&&!entry.offer.arsenal;
          entry.commands.right=stockItem?'av:equipRight:'+entry.id:'av:right:'+entry.weapon;
          if(!AventuraDados.weapons[entry.weapon].two)entry.commands.left=stockItem?'av:equipLeft:'+entry.id:'av:left:'+entry.weapon;
        }else if(entry.kind){
          entry.commands[entry.kind]='av:wear:'+entry.id;
          if(entry.kind==='ring')entry.commands.ring2='av:wear2:'+entry.id;
        }
      }
      entry.button.dataset.pairItem=entry.id||'empty:'+entry.worn;entry.button.dataset.pairSource=entry.source;
      entry.button.setAttribute('aria-pressed','false');
    }
    let pinned=null,target=null;const api={clear,onPin:null};
    function shared(a,b){
      if(!a||a===b||b.source==='empty'||!a.kind||a.kind!==b.kind)return null;
      if(a.worn)return b.commands[a.worn]?a.worn:null;
      return [a.worn,b.worn,...Object.keys(a.commands)].find(slot=>slot&&a.commands[slot]&&b.commands[slot])||null;
    }
    function clear(){
      pinned=target=null;reset.hidden=true;result.replaceChildren();
      controls.classList.remove('slot-candidates');
      hint.textContent=bagText('Fixe uma peça. Passe o cursor, foque ou toque em outra compatível.','Pin a piece, then hover, focus or tap a compatible one.');
      for(const e of entries){e.button.setAttribute('aria-pressed','false');e.button.removeAttribute('aria-disabled');e.button.classList.remove('pair-target');}
    }
    function show(other){
      if(!pinned||target===other||shopHooks&&!shopHooks.active())return;
      dismissToast();
      target=other;result.replaceChildren();
      for(const e of entries)e.button.classList.remove('pair-target');
      const slot=shared(pinned,other);if(!slot)return;
      const first=gearScenario(pinned,other,slot),second=gearScenario(other,pinned,slot);
      if(!first||!second){result.append(node('p',bagText('Essa combinação está indisponível neste espaço.','This combination is unavailable in this slot.')));return;}
      other.button.classList.add('pair-target');
      const names=node('div',null,'char-pair-names');
      for(const [piece,title] of [[pinned,bagText('Fixada','Pinned')],[other,bagText('Em comparação','Compared')]]){
        const origin={shop:bagText('Loja','Shop'),worn:bagText('Equipado','Equipped'),empty:titles[slot],bag:bagText('Mochila','Backpack'),arsenal:'Arsenal'}[piece.source];
        const cell=node('div'),words=node('div');words.append(node('small',title+' · '+origin),node('strong',gearName(piece.id)));
        if(gearNotes(piece.id))words.append(node('small',gearNotes(piece.id)));
        cell.append(piece.button.querySelector('.bag-icon').cloneNode(true),words);names.append(cell);
      }
      const differences=[...new Set([...first.keys(),...second.keys()])].filter(id=>first.get(id)?.value!==second.get(id)?.value);
      result.append(names,node('small',titles[slot]));
      const important=['lightDamage','attackCooldown','attackEnergy'],quickStats=important.filter(id=>first.has(id)&&second.has(id)),shortDifferences=differences.filter(id=>important.includes(id));
      if(quickStats.length){
        const quick=statComparison(first,second,quickStats,bagText('Fixada','Pinned'),bagText('Outra','Other'));
        quick.classList.add('equipment-quick-stats');result.append(quick);
      }
      if(differences.length>shortDifferences.length){
        const all=node('details',null,'equipment-all-stats');
        all.append(node('summary',bagText('Ver todos os atributos','View all stats')),
          statComparison(first,second,differences,bagText('Fixada','Pinned'),bagText('Outra','Other')));result.append(all);
      }
      const offhand=s.adv.left||s.adv.worn?.shield;
      if(slot==='right'&&other.weapon&&AventuraDados.weapons[other.weapon]?.two&&offhand)
        result.append(node('p',bagText('Ocupa as duas mãos. Será guardado · ','Uses both hands. Stows · ')+gearName(offhand),'equipment-displaced'));
      if(!differences.length)result.append(node('p',bagText('As duas peças dão os mesmos atributos neste espaço.','Both pieces give the same stats in this slot.')));
      if(area==='character'&&pinned.worn===slot&&!other.worn&&!other.offer){
        const command=other.commands[slot],reference=pinned,sourceItem=gearItem(reference.id);
        const signature=stats=>stats&&JSON.stringify(Array.from(stats,([id,row])=>[id,row.value]));
        const before=signature(first),after=signature(second);
        const apply=button(bagText('Confirmar troca','Confirm swap'),()=>{
          if(!apply.isConnected||pinned!==reference||target!==other)return;
          if((wornGear(s.adv)[slot]||null)!==reference.id||gearItem(reference.id)!==sourceItem||signature(gearScenario(reference,other,slot))!==before||signature(gearScenario(other,reference,slot))!==after){
            clear();toast(bagText('Equipamento alterado. Compare novamente.','Equipment changed. Compare again.'));return;
          }
          apply.disabled=true;run(command);
        });
        apply.id='char-pair-apply';result.append(apply);
      }
    }
    for(const entry of entries){
      entry.button.addEventListener('mouseenter',()=>show(entry));
      entry.button.addEventListener('focus',()=>show(entry));
      entry.button.addEventListener('click',()=>{
        if(shopHooks&&entry.source==='shop'){
          shopHooks.select(entry);if(pinned&&pinned!==entry)show(entry);return;
        }
        if(pinned===entry){clear();return;}
        if(pinned&&entry.worn&&area==='character')clear();
        if(pinned){show(entry);return;}
        pin(entry);
      });
    }
    function pin(entry){
      clear();
        api.onPin?.();pinned=entry;reset.hidden=false;
        if(entry.worn&&area==='character')controls.classList.add('slot-candidates');
        entry.button.setAttribute('aria-pressed','true');
        const alternatives=entries.filter(e=>shared(pinned,e));
        for(const e of entries)if(e!==entry&&!alternatives.includes(e)&&!(e.worn&&area==='character')&&!(shopHooks&&e.source==='shop'))e.button.setAttribute('aria-disabled','true');
        hint.textContent=(entry.source==='empty'?titles[entry.worn]+' · '+bagText('Livre','Empty'):bagText('Fixada · ','Pinned · ')+gearName(entry.id))+(alternatives.length?bagText(' · Compare com uma peça realçada.',' · Compare with a highlighted piece.'):bagText(' · Nenhuma outra peça compatível disponível.',' · No other compatible gear available.'));
    }
    api.pin=pin;api.entries=entries;
    reset.onclick=()=>{const trigger=pinned?.button;clear();trigger?.focus();};clear();return api;
  }
  function statComparison(original,after,differences,firstTitle,secondTitle){
    const table=node('table'),head=table.createTHead().insertRow(),rows=table.createTBody();
    if(area==='character'){table.className='char-comparison-metrics';table.setAttribute('aria-label',bagText('Mudanças nos atributos','Stat changes'));}
    for(const title of [bagText('Atributo','Stat'),firstTitle,secondTitle,'Δ'])head.append(node('th',title));
    for(const id of differences){
      const row=original.get(id),next=after.get(id),line=rows.insertRow(),title=node('th',(next||row).label);
      title.scope='row';line.dataset.stat=id;
      const delta=node('td',row&&next?'':bagText(next?'Entra':'Sai',next?'Added':'Removed'));
      if(row&&next){
        const change=next.value-row.value;
        delta.textContent=change===0?'0':(change>0?'+':'−')+statText({...next,value:Math.abs(change)});
        const improved=(change>0)!==!!row.lowerBetter;
        delta.className=change===0?'stat-neutral':improved?'stat-gain':'stat-loss';
        delta.setAttribute('aria-label',(change===0?bagText('Sem alteração','No change'):improved?bagText('Melhora','Improvement'):bagText('Piora','Loss'))+' · '+delta.textContent);
      }
      const from=node('td',row?statText(row):'—'),to=node('td',next?statText(next):'—');
      from.dataset.caption=firstTitle;to.dataset.caption=secondTitle;delta.dataset.caption=row&&next&&(area==='character'||area==='market')?
        (delta.className==='stat-neutral'?bagText('Igual','Same'):delta.className==='stat-gain'?bagText('Ganho','Gain'):bagText('Perda','Loss')):'Δ';
      line.append(title,from,to,delta);
    }
    return table;
  }
  const equipmentAction=a=>/^av:(equipRight|equipLeft|right|left|arm|wear|wear2|takeOff|unhand|repair)(:|$)/.test(a.id);
  function equipmentComparison(container,actions,fromBag,fromCharacter=false){
    const choices=actions.filter(equipmentAction);
    if(!choices.length)return;
    const section=node('section',null,'equipment-compare'),picker=node('select');
    const label=node('div',fromCharacter?bagText('Trocar equipamento','Change equipment'):bagText('Comparar equipamento','Compare equipment'));label.append(picker);
    const result=node('div',null,'comparison-result');result.setAttribute('aria-live','polite');
    picker.append(new Option(bagText('Escolher uma troca…','Choose a swap…'),''));
    const titles=gearSlots();
    function choiceName(a){
      if(!fromCharacter)return a.label;
      const [,command,id]=a.id.split(':');
      if(command==='takeOff')return bagText('Retirar · ','Remove · ')+titles[id]+' · '+gearName(wornGear(s.adv)[id]);
      if(command==='unhand')return bagText('Esvaziar mão secundária','Empty off hand');
      const position={right:titles.right,left:titles.left,equipRight:titles.right,equipLeft:titles.left,wear2:titles.ring2,wear:id?.includes('_ring')?titles.ring:bagText('Equipar','Equip')}[command];
      return position+' · '+gearName(id);
    }
    for(const a of choices){
      const option=new Option(choiceName(a)+(a.disabled?' · '+a.disabled:''),a.id);
      option.disabled=!!a.disabled;picker.append(option);
    }
    function preview(){
      result.replaceChildren();if(!picker.value)return;
      dismissToast();
      const copy=JSON.parse(JSON.stringify(s)),before=Aventura.stats(copy);
      const outcome=E.dispatch(copy,picker.value);
      const after=new Map(Aventura.stats(copy).map(row=>[row.id,row]));
      const original=new Map(before.map(row=>[row.id,row])),differences=[...new Set([...original.keys(),...after.keys()])].filter(id=>original.get(id)?.value!==after.get(id)?.value);
      const current=wornGear(s.adv),nextGear=wornGear(copy.adv);
      for(const [key,title] of Object.entries(titles)){
        if((gearItem(current[key])||null)!==(gearItem(nextGear[key],copy.adv)||null)){
          const change=node('div',null,'char-change'),words=node('div');
          change.append(bagIcon(gearItem(nextGear[key],copy.adv)||gearItem(current[key])));
          words.append(node('small',title),node('strong',gearName(current[key])+' → '+gearName(nextGear[key],copy.adv)));
          if(gearNotes(nextGear[key]))words.append(node('small',gearNotes(nextGear[key])));
          change.append(words);result.append(change);
        }
      }
      if(copy.adv.spell!==s.adv.spell){
        const spellName=id=>AventuraDados.spells[id]?.name||bagText('Nenhuma','None');
        result.append(node('p',bagText('Magia preparada · ','Prepared spell · ')+spellName(s.adv.spell)+' → '+spellName(copy.adv.spell)));
      }
      const repair=picker.value.startsWith('av:repair:')?picker.value.slice('av:repair:'.length):null;
      const selection=choices.find(a=>a.id===picker.value);
      const changed=Object.keys(titles).filter(key=>(gearItem(current[key])||null)!==(gearItem(nextGear[key],copy.adv)||null));
      if(changed.length){
        if(changed.length>1)result.append(node('p',bagText('Também será substituído: ','Also replaced: ')+changed.filter(key=>key!=='right').map(key=>titles[key]+' · '+gearName(current[key])).join(', '),'equipment-displaced'));
      }
      if(repair&&Aventura.integrity(copy.adv,repair)!==Aventura.integrity(s.adv,repair)){
        result.append(node('p',bagText('Custo do reparo · ','Repair cost · ')+(s.gold-copy.gold)+bagText(' moedas',' coins')));
        result.append(node('p',bagText('Integridade · ','Durability · ')+Aventura.integrity(s.adv,repair)+' → '+Aventura.integrity(copy.adv,repair)));
      }
      if(copy.gold!==s.gold)result.append(node('p',bagText('Ouro · ','Gold · ')+s.gold+' → '+copy.gold));
      const apply=button(fromCharacter?bagText('Confirmar troca','Confirm swap'):selection.label,()=>run(picker.value));
      const commands=node('div',null,'compare-controls');
      if(fromCharacter){
        const cancel=button(bagText('Cancelar','Cancel'),()=>{picker.value='';preview();picker.syncTiles();focusChoice(picker);});
        cancel.id='char-cancel';apply.id='char-apply';commands.append(cancel);
        if(!result.childElementCount&&!differences.length)apply.disabled=true;
      }
      commands.append(apply);
      const important=['lightDamage','attackCooldown','attackEnergy'];
      const shortDifferences=differences.filter(id=>important.includes(id));
      const quickStats=important.filter(id=>original.has(id)&&after.has(id));
      if(quickStats.length){
        const quick=statComparison(original,after,quickStats,bagText('Em uso','Equipped'),bagText('Se equipar','If equipped'));
        quick.classList.add('equipment-quick-stats');result.append(quick);
      }
      if(differences.length>shortDifferences.length){
        const all=node('details',null,'equipment-all-stats'),summary=node('summary',bagText('Ver todos os atributos','View all stats'));
        all.append(summary,statComparison(original,after,differences,bagText('Atual','Current'),bagText('Após troca','After swap')));result.append(all);
      }
      if(fromBag){
        const backToCell=button(bagText('Voltar à célula selecionada','Back to selected slot'),()=>{
          const selected=document.querySelector('.bag-slots [data-slot="'+s.selectedItemSlot+'"]');
          selected?.scrollIntoView({block:'nearest'});selected?.focus({preventScroll:true});
        });backToCell.classList.add('comparison-return');result.append(backToCell);
      }
      if(!differences.length){
        if(!repair)result.append(node('p',(result.childElementCount?'':outcome+' ')+bagText('Os valores da ficha permanecem iguais.','Character stats remain the same.')));
        result.append(commands);
        return;
      }
      result.append(commands);
    }
    picker.onchange=()=>{
      preview();picker.syncTiles?.();
      if(fromBag&&matchMedia('(max-width: 700px) and (orientation: portrait)').matches)result.scrollIntoView({block:'start',behavior:'smooth'});
    };
    if(fromBag){
      const first=choices.find(a=>!a.disabled);
      if(first){picker.value=first.id;preview();}
      else result.append(node('p',choices[0].disabled));
    }
    choiceTiles(picker,value=>{
      const [,cmd,id]=value.split(':');
      const piece=cmd==='takeOff'?wornGear(s.adv)[id]:cmd==='unhand'?s.adv.left:id;
      return piece&&bagIcon(gearItem(piece));
    },value=>{
      const row=choices.find(x=>x.id===value);
      return row.detail!==row.label?row.detail:'';
    });
    section.append(label,result);container.append(section);return picker;
  }
  function bagIcon(id){
    const rare=id?.match?.(/^(item_crop_.+)_senya([123])$/);
    if(rare){const badge=bagIcon(rare[1]);badge.style.filter='drop-shadow(0 0 3px '+['','#f3c349','#ed554b','#ae74ed'][rare[2]]+')';badge.style.borderBottom='2px solid '+['','#f3c349','#ed554b','#ae74ed'][rare[2]];return badge;}
    const icon=node('span',null,'bag-icon');icon.setAttribute('aria-hidden','true');
    const model=globalThis.ForjaJogo?.model(id);
    if(model?.proposed){
      if(model.group==='armor')id=({leather:'item_armor_light_studded',mail:'item_armor_medium_steel',steel:'item_armor_heavy_steel',robe:'item_armor_robe_arcane'})[model.style];
      else if(model.group==='neck')id='item_acc_amulet_anya';
      else{
        const glyphs={
          cape:['M4 4h8v3h1v4h1v3h-4v-1H6v1H2v-3h1V7h1z','M5 4V2h6v2H9v2H7V4z','M5 6h1v6H4V9h1zm5 0h1v3h1v3h-2z'],
          mace:['M2 12h2v-2h2V8h2V6h2v3H8v2H6v2H4v2H2z','M8 2h2V1h3v2h2v4h-2v2H9V8H7V4h1z','M9 3h3v1h-2v2H9z'],
          flail:['M1 12h2v-2h2V8h2V6h2v3H7v2H5v2H3v2H1z','M7 5V3h2V1h4v2H9v2zm6-2h2v5h-2zM10 8h4v2h2v3h-2v2h-4v-2H8v-3h2z','M10 10h3v1h-2v2h-1z'],
          crossbow:['M2 12h2v-2h2V8h2V6h2V4h2v2h-1v2H9v2H7v2H5v2H2z','M3 1h4v1h2v2h2v2h2v2h2v5h-2V9h-2V7H9V5H7V3H3z','M12 1h3v3h-2v2h-2V4h1z']
        };
        const paths=glyphs[model.family||model.group],colors=[model.color||'#b67a44',({mithril:'#70dae1',meteoric:'#e58150',blackstone:'#9d80b4',copper:'#e79759'})[model.mat]||'#dbc48b',model.color?'#0004':'#ffefd1'];
        if(paths){
          const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">'+paths.map((d,i)=>'<path fill="'+colors[i]+'" d="'+d+'"/>').join('')+'</svg>';
          icon.style.backgroundImage='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';icon.style.backgroundSize='contain';return icon;
        }
      }
    }
    icon.style.backgroundImage='url("'+VaalaraItems.icon(id)+'")';
    icon.style.backgroundPosition=VaalaraItems.position(id);
    icon.style.backgroundSize=VaalaraItems.size;
    return icon;
  }
  function bagDiscardPanel(body){
    const preview=bagDiscard;
    if(!preview)return;
    $('panelTitle').textContent=bagText('Descartar esta pilha?','Discard this stack?');
    const name=Mochila.nome(preview.id);
    const hero=node('div',null,'bag-discard-hero'),identity=node('div');
    identity.append(node('small',bagText('Espaço ','Slot ')+(preview.index+1)),node('h3',name));
    hero.append(bagIcon(preview.id),identity,node('strong','×'+preview.quantity));
    const receipt=node('dl',null,'bag-discard-receipt');
    for(const [key,value] of [[bagText('Quantidade descartada','Quantity discarded'),preview.quantity],
      [bagText('Restante deste item na mochila','Left in your backpack'),preview.remaining]]){
      const line=node('div');line.append(node('dt',key),node('dd',String(value)));receipt.append(line);
    }
    const loss=node('p',bagText('A pilha será removida permanentemente.','This stack will be permanently removed.'),'info');
    body.append(hero,receipt,loss);
    if(!preview.remaining&&preview.shortcuts.length){
      body.append(node('p',bagText('Sem unidades para os atalhos ','Out of stock for shortcuts ')+preview.shortcuts.join(', ')+'.','hint'));
    }
    const actions=node('div',null,'bag-discard-actions');
    const cancel=node('button',bagText('Manter na mochila','Keep in backpack'));
    cancel.type='button';cancel.id='bag-keep';cancel.onclick=back;
    const confirm=node('button',bagText('Descartar','Discard')+' ×'+preview.quantity);
    confirm.type='button';confirm.id='bag-confirm-discard';confirm.onclick=()=>{
      if(!confirm.isConnected||preview!==bagDiscard)return;
      confirm.disabled=true;run('pack:discard:'+preview.token);back();
    };
    actions.append(cancel,confirm);body.append(actions);
  }
  function focusBagCell(){
    const grid=$('panelBody').querySelector('.pack');
    (grid?.querySelector('.selected')||grid?.querySelector('button'))?.focus();
  }
  function cancelBagMode(){
    bagMode='';bagSelection=-1;refresh();focusBagCell();
  }
  function beginBagMode(mode){
    bagMode=mode;bagSelection=-1;refresh();
    if(mode==='move')focusBagCell();
    else $('split-confirm')?.focus();
  }
  function bagTransfer(slot){
    const box=node('div',null,'bag-transfer'),cancel=button(bagText('Cancelar','Cancel'),cancelBagMode);
    if(bagMode==='move'){
      box.append(node('strong',bagText('Escolha o destino na mochila','Choose a destination in the backpack')),
        node('small',bagText('Espaço livre para mover, item igual para unir ou outro item para trocar.','Move to an empty slot, merge matching items or swap different items.')),cancel);
      return box;
    }
    const dest=Mochila.availableSlot(s,s.pack,slot.id);
    let amount=Math.floor(slot.n/2);
    const piles=node('div',null,'split-piles'),left=node('strong'),right=node('strong');
    for(const [label,count] of [[bagText('Ficam','Keep'),left],[bagText('Espaço ','Slot ')+(dest+1),right]]){
      const pile=node('div');pile.append(node('small',label),bagIcon(slot.id),count);
      if(count===right)piles.append(node('span','→'));
      piles.append(pile);
    }
    const step=node('div',null,'split-step'),value=node('output'),commands=node('div',null,'bag-commands');
    const confirm=button('',()=>{bagMode='';run('pack:split:'+amount);focusBagCell();});confirm.id='split-confirm';
    function set(n){
      amount=Math.max(1,Math.min(slot.n-1,n));
      left.textContent='×'+(slot.n-amount);right.textContent='×'+amount;value.value=amount;
      confirm.textContent=bagText('Separar ','Split ')+amount;
    }
    step.append(button('−',()=>set(amount-1)),value,button('+',()=>set(amount+1)));
    const presets=node('div',null,'bag-commands');
    presets.append(button(bagText('Uma unidade','One item'),()=>set(1)),button(bagText('Metade','Half'),()=>set(Math.floor(slot.n/2))));
    commands.append(cancel,confirm);set(amount);
    box.append(piles,step,presets,commands);return box;
  }
  function bagPanel(body){
    if(s.village?.lunar?.tea){
      const tea=Aldeia.actions(s,'lunar').find(a=>a.id==='v:lunar:drink');
      if(tea)body.append(button(tea.label,()=>run(tea.id),tea.detail,tea.disabled));
    }
    Mochila.sync(s,true);const selected=s.pack[s.selectedItemSlot],grid=node('div',null,'pack');
    const deliveries=Object.entries(s.deliveries||{}).map(([id,n])=>{
      const full=Mochila.roomFor(s,id)<1;
      const reason=full?'×'+n+bagText(' · Libere espaço para este item.',' · Make room for this item.'):'';
      const claim=button(bagText('Recolher · ','Collect · ')+Mochila.nome(id),()=>run('pack:claim:'+id),'×'+n,reason);
      claim.disabled=full;
      return claim;
    });
    addGroup(body,bagText('Entregas aguardando espaço','Deliveries awaiting space'),deliveries);
    const occupied=s.pack.filter(Boolean).length,pageSize=matchMedia('(min-width: 940px)').matches?15:12;
    const indices=s.pack.map((slot,i)=>slot||bagMode==='move'||bagShowEmpty||Mochila.reserved(s,i)?i:-1).filter(i=>i>=0);
    const pages=Math.max(1,Math.ceil(indices.length/pageSize));
    const selectionChanged=bagSelection>=0&&s.selectedItemSlot!==bagSelection;
    if(bagSelection<0||selectionChanged){
      bagSelection=s.selectedItemSlot;
      const pos=indices.indexOf(bagSelection);if(pos>=0)bagPage=Math.floor(pos/pageSize);
    }
    bagPage=Math.min(bagPage,pages-1);
    const tools=node('div',null,'bag-tools'),toggle=node('button',bagShowEmpty?bagText('Ocultar vazios','Hide empty slots'):bagText('Mostrar vazios','Show empty slots'));
    toggle.hidden=bagMode==='move';toggle.id='bag-empty';toggle.setAttribute('aria-pressed',String(bagShowEmpty));
    toggle.onclick=()=>{bagShowEmpty=!bagShowEmpty;bagSelection=-1;bagPage=0;refresh();$('bag-empty').focus({preventScroll:true});};
    const capacity=node('meter');capacity.min=0;capacity.max=s.pack.length;capacity.value=occupied;
    capacity.setAttribute('aria-hidden','true');tools.classList.add('bag-capacity');
    tools.append(node('strong',occupied+' / '+s.pack.length+bagText(' espaços ocupados',' slots occupied')),capacity,toggle);body.append(tools);
    if(Mochila.organized(s)){
      const bar=node('div',null,'bag-tools'),reservation=Mochila.reserved(s,s.selectedItemSlot);
      bar.append(button(bagText('Salvar conjunto de atalhos','Save quickbar'),()=>run('pack:savePreset'),bagText('Guarda os seis atalhos atuais','Save the six current shortcuts')),
        button(bagText('Restaurar atalhos','Restore quickbar'),()=>run('pack:loadPreset'),bagText('Recupera o conjunto salvo','Restore the saved shortcuts'),s.quickPreset?'':bagText('Salve um conjunto primeiro','Save a quickbar first')));
      if(reservation)bar.append(button(bagText('Liberar espaço reservado','Release reserved slot'),()=>run('pack:unreserve'),Mochila.nome(reservation)));
      else if(selected)bar.append(button(bagText('Reservar espaço','Reserve slot'),()=>run('pack:reserve'),Mochila.nome(selected.id)));
      body.append(bar);
    }
    const visible=indices.slice(bagPage*pageSize,(bagPage+1)*pageSize);
    for(const i of visible){
      const slot=s.pack[i],name=slot?gearName(slot.id):bagText('Espaço livre','Empty slot');
      const b=node('button');b.type='button';b.dataset.slot=i;
      b.append(node('span',name,'bag-item-name'));
      if(slot)b.append(bagIcon(slot.id),node('strong','×'+slot.n,'bag-item-count'));
      const reserved=Mochila.reserved(s,i),location=bagText('Esp. ','Slot ')+(i+1);
      b.append(node('small',location+(reserved?bagText(' · reservado',' · reserved'):'')));
      if(reserved)b.dataset.reserved='true';
      if(!slot)b.classList.add('unfilled');
      b.title=location+' · '+name+(slot?' × '+slot.n:'')+(reserved?bagText(' · reservado para ',' · reserved for ')+Mochila.nome(reserved):'');
      b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(i===s.selectedItemSlot));
      if(i===s.selectedItemSlot)b.classList.add('selected');
      if(bagMode==='move'){
        const verb=i===s.selectedItemSlot?bagText('Cancelar','Cancel'):!slot?bagText('Mover','Move'):slot.id===selected.id?bagText('Unir','Merge'):bagText('Trocar','Swap');
        b.dataset.verb=verb;b.setAttribute('aria-label',verb+' · '+b.title);
      }
      if(slot?.n>1&&!bagMode)b.oncontextmenu=e=>{
        e.preventDefault();run('pack:select:'+i);beginBagMode('split');
      };
      b.onclick=()=>{
        if(bagMode==='move'){
          if(i===s.selectedItemSlot)return cancelBagMode();
          bagMode='';run('pack:move:'+i);focusBagCell();return;
        }
        bagMode='';
        run('pack:select:'+i);
        const current=body.querySelector('.pack [data-slot="'+i+'"]');
        current?.focus({preventScroll:true});
        if(!matchMedia('(min-width: 940px)').matches)body.querySelector('.bag-detail-heading')?.scrollIntoView({block:'nearest'});
      };grid.append(b);
    }
    grid.classList.toggle('targeting',bagMode==='move');
    grid.classList.toggle('small-pack',!bagMode&&!bagShowEmpty&&visible.length<=6);
    const bench=node('div',null,'bag-workbench'),slots=node('section',null,'bag-slots');
    const caption=node('p',null,'bag-caption');
    const describe=el=>{caption.textContent=(el?.dataset.verb?el.dataset.verb+' · ':'')+(el?.querySelector('.bag-item-name')?.textContent||bagText('Escolha um item','Select an item'))};
    const restore=()=>describe(grid.querySelector('.selected'));
    grid.onpointerover=e=>{const b=e.target.closest('button');if(b)describe(b);else restore()};
    grid.onpointerleave=restore;grid.onfocusin=e=>describe(e.target);grid.onfocusout=restore;restore();
    slots.append(grid,caption);bench.append(slots);body.append(bench);
    if(!indices.length)slots.append(node('p',bagText('A mochila está vazia.','Your backpack is empty.'),'info'));
    if(pages>1){
      const nav=node('nav',null,'bag-pages');nav.setAttribute('aria-label',bagText('Páginas da mochila','Backpack pages'));
      const pageButton=(id,label,delta)=>{
        const b=node('button',label);b.id=id;b.disabled=bagPage+delta<0||bagPage+delta>=pages;
        b.onclick=()=>{bagPage+=delta;refresh();(document.querySelector('.bag-pages #'+id+':enabled')||document.querySelector('.bag-pages button:enabled'))?.focus({preventScroll:true});};
        return b;
      };
      nav.append(pageButton('bag-prev',bagText('Anterior','Previous'),-1),node('span',(bagPage+1)+bagText(' de ',' of ')+pages),pageButton('bag-next',bagText('Próxima','Next'),1));slots.append(nav);
    }
    if(selected&&(bagMode||visible.includes(s.selectedItemSlot))){
      const item=node('section',null,'bag-detail');
      const identity=node('div',null,'bag-detail-heading');
      identity.append(bagIcon(selected.id),node('h3',gearName(selected.id)+' × '+selected.n));
      item.append(identity);
      if(bagMode){
        item.append(bagTransfer(selected));bench.append(item);return;
      }
      if(ForjaJogo.model(selected.id)?.group==='weapons')item.append(node('small',gearNotes(selected.id)));
      const itemActions=Aventura.itemActions(s,selected.id);
      const primary=node('div',null,'bag-primary-actions');
      if(selected.id.startsWith('item_seed_')){
        const here=s.scene==='farm';
        primary.append(button(bagText('Ir ao canteiro','Walk to plot'),()=>{
          if(world.walkTo('plots',s.village.index))close();
          else toast(bagText('Sem passagem até o canteiro.','No path to the plot.'));
        },bagText('Prepare a terra, plante e regue.','Till the soil, sow and water.'),
        here?'':bagText('Volte à fazenda para plantar.','Return to the farm to plant.')));
      }
      for(const action of itemActions.filter(a=>!equipmentAction(a)))primary.append(button(action.label,()=>run(action.id),action.detail,action.disabled));
      if(Mochila.consumable(selected.id)){
        const names={hp:bagText('vida','health'),energy:bagText('vigor','stamina'),mana:'mana',hunger:bagText('saciedade','satiety'),fatigue:bagText('fadiga','fatigue')};
        const gains=Object.entries(Mochila.recovery(s,selected.id)).map(([k,n])=>(n<0?'−':'+')+Math.round(Math.abs(n)*10)/10+' '+names[k]);
        if(Mochila.description(selected.id))gains.push(Mochila.description(selected.id));
        if(selected.id===Mochila.draught)gains.push(bagText('+50% de regeneração por 60 s','+50% regeneration for 60 s'));
        const blocked=Mochila.consumableBlock(s,selected.id)||(gains.length?'':bagText('Já está cheio','Already full'));
        primary.append(button(bagText('Consumir','Consume'),()=>run('pack:food:'+selected.id),gains.join(' · '),blocked));
      }
      if(primary.childElementCount)item.append(primary);
      forgePanel(item,[selected.id]);
      equipmentComparison(item,itemActions,true);
      const controls=node('div',null,'bag-commands');
      controls.append(button(bagText('Mover ou trocar','Move or swap'),()=>beginBagMode('move')));
      if(selected.n>1)controls.append(button(bagText('Dividir pilha','Split stack'),()=>beginBagMode('split'),null,
        Mochila.availableSlot(s,s.pack,selected.id)<0?bagText('Sem espaço livre','No free slot'):''));
      const quickbar=node('div',null,'bag-bindings');
      s.quick.forEach((id,i)=>{
        const b=node('button');b.type='button';b.dataset.bind=i;
        b.append(node('kbd',i+1),id?bagIcon(id):node('span','＋'));
        b.title=bagText('Atalho ','Shortcut ')+(i+1)+' · '+(id?Mochila.nome(id):bagText('Livre','Empty'))+' → '+gearName(selected.id);
        b.setAttribute('aria-label',b.title);b.setAttribute('aria-pressed',String(id===selected.id));
        b.onclick=()=>{run('pack:bind:'+i);body.querySelector('[data-bind="'+i+'"]')?.focus({preventScroll:true});};
        quickbar.append(b);
      });
      item.append(controls,node('strong',bagText('Atribuir à barra rápida','Assign to quickbar'),'binding-title'),quickbar);
      const discard=node('button',bagText('Descartar pilha…','Discard stack…'),'bag-discard-link');discard.type='button';
      discard.id='bag-discard';discard.disabled=Mochila.discardProtected(selected.id);
      if(discard.disabled)discard.textContent=bagText('Item protegido','Protected item');
      discard.onclick=()=>{
        bagDiscard=Mochila.beginDiscard(s,s.selectedItemSlot);
        if(bagDiscard){open('bagDiscard','inventory');$('bag-keep')?.focus({preventScroll:true});}
      };
      item.append(discard);bench.append(item);
      if(selectionChanged&&matchMedia('(max-width: 700px) and (orientation: portrait)').matches)
        requestAnimationFrame(()=>item.isConnected&&item.scrollIntoView({block:'nearest'}));
    }
    const quick=node('div',null,'linkset');s.quick.forEach((id,i)=>{if(id)quick.append(button(bagText('Atalho ','Shortcut ')+(i+1),()=>run('pack:use:'+i),Mochila.nome(id)));});
    if(quick.childElementCount)body.append(quick);
  }
  function notesPanel(body){
    const scene=currentScene(), context=noteContext||'mundo';
    const label=node('label','Observação para '+scene+' · '+(labels[context]||context));
    const field=node('textarea');field.maxLength=1600;field.placeholder='O que você mudaria nessa situação?';label.append(field);body.append(label);
    body.append(button('Guardar anotação',async()=>{
      const msg=field.value.trim();if(!msg){field.focus();return;}
      pendingNotes.unshift({scene,context,action:lastAction,layout,msg,day:s.day});field.value='';
      function storeNotes(){
        const all=readNotes();if(!E.salvarExtra('notas',all))return false;
        lastNotes=all;pendingNotes.length=0;return true;
      }
      let ok;
      try{ok=navigator.locks?await navigator.locks.request('cindars-hope.web.notas',storeNotes):storeNotes();}
      catch{ok=storeNotes();}
      if(area==='notes')showNotes(body.querySelector('.note-entries'));
      toast(ok?'Anotação guardada':'Anotação disponível nesta aba');
    }));
    const list=node('div',null,'note-entries');body.append(list);showNotes(list);
    function showNotes(container){
      if(!container)return;
      const notes=readNotes();container.replaceChildren();
      for(const n of notes){const entry=node('div',null,'note');entry.append(node('small',[n.scene,labels[n.context]||n.context,n.layout,n.action].filter(Boolean).join(' · ')),node('span',n.msg));container.append(entry);}
      if(!notes.length)container.append(node('p','Suas observações de playtest aparecem aqui.','hint'));
    }
  }
  function references(body){
    const scene=s.scene, fig=node('figure');
    if(scene==='interior'){body.append(node('p','A captura do interior está registrada como ponteiro Git LFS neste checkout.','info'));return;}
    const img=node('img');img.src='referencias/'+scene+'.webp';img.alt='Captura do Player Unity em '+currentScene();
    fig.append(img,node('figcaption','Player Unity · '+currentScene()+' · SessionVideo, quadro '+({farm:30,town:150,cave:540}[scene])));body.append(fig);
    if(scene!=='cave'){body.append(node('h3','Referência de composição'));const art=node('img');art.src='referencias/'+(scene==='town'?'cidade':'vale')+'.webp';art.alt='Composição de '+currentScene();body.append(art);}
  }
  function refresh(){
    MoveisVale.panel(s,area);
    releaseMovie?.();
    const body=$('panelBody'),previous=body.scrollTop;
    const focused=body.dataset.area===area?[...body.querySelectorAll(modalFields)].indexOf(document.activeElement):-1;
    body.dataset.legacyOpen=String(area==='skills'&&body.dataset.area==='skills'&&!!body.querySelector('#treinos-anteriores[open]'));
    body.dataset.area=area;body.replaceChildren();$('panelTitle').textContent=area==='well'&&s.village?.inGreenhouse?'Reservatório da estufa':labels[area]||(area.startsWith('door:')?Aldeia.homeName(area.slice(5)):area);
    $('shade').dataset.panel=area;
    if(area==='fountainVisit'&&s.scene==='farm'&&!s.village.fountainHelpers)RetornoFonte.gather(s);
    $('shade').classList.toggle('near-talk',!!conversation()||rescueTalk());
    $('shade').dataset.patron=area==='marks'&&s.scene==='cave'?Marcas.currentCaveMark(s)?.god||'':'';
    $('shade').querySelector('.dialog').toggleAttribute('data-vale',!['intro','character','skills','inventory'].includes(area));
    if(area==='continuity'){
      const page=Continuidade.current(s);
      if(!page){close();return;}
      $('panelTitle').textContent=page.title;
      $('panelTag').textContent='Cindar’s Hope';
      const name=AldeiaDados.people['npc_'+page.who]?.name;
      if(!name||!talkStage(body,[name+' · Amizade',page.line]))body.append(node('p',page.line,'info'));
      const actions=node('div',null,'action-list talk-options');
      for(const [key,label] of page.options)actions.append(button(label,()=>{
        if(!Continuidade.answer(s,page.id,key))return;
        Mochila.sync(s);persist();
        if(page.id==='bargain'){
          open('quests','council');return;
        }
        refresh();
        if(area==='continuity')body.querySelector('button:not(:disabled)')?.focus();
      },'',key==='fence'&&!(s.bag.item_material_wood>=2)?'Faltam duas madeiras.':''));
      body.append(actions);return;
    }
    if(area==='fountainVisit'){
      const visit=RetornoFonte.read(s);
      if(!visit){close();return;}
      $('panelTitle').textContent=bagText('À margem da Fonte','At the Fountain');
      $('panelTag').textContent=s.scene==='cave'?bagText('Eco do ramal','Branch echo'):bagText('De volta à fazenda','Back on the farm');
      talkStage(body,[AldeiaDados.people[visit.id].name+' · Amizade',visit.reply||visit.line]);
      const buttons=node('div',null,'action-list talk-options');
      if(visit.reply)buttons.append(button(s.scene==='cave'?bagText('Retomar a descida','Resume descent'):bagText('Aceitar ajuda e levantar','Take a hand and stand up'),()=>close()));
      else visit.choices.forEach((text,i)=>buttons.append(button(text,()=>{
        RetornoFonte.answer(s,i);persist();refresh();body.querySelector('.talk-options button')?.focus();
      })));
      body.append(buttons);return;
    }
    if(area.startsWith('discovery:')){
      const site=Aventura.view(s).sites.find(p=>p.kind==='discovery'&&p.id===Number(area.slice(10)));
      $('panelTitle').textContent=site?.label||'Descoberta';
      const choices=Aventura.actions(s,area);
      if(!choices.length)body.append(node('p','Este local já foi explorado.','info'));
      for(const choice of choices)body.append(button(choice.label,()=>{close();run(choice.id);},choice.detail,choice.disabled));
      return;
    }
    const pages=[['inventory','Mochila','Backpack'],['character','Personagem','Character'],['skills','Talentos','Talents']];
    if(pages.some(([id])=>id===area)){
      const rail=node('nav',null,'folio-tabs');rail.setAttribute('aria-label',bagText('Páginas do personagem','Character pages'));
      for(const [id,pt,en] of pages){
        const tab=node('button',bagText(pt,en));
        tab.prepend(bagIcon(({inventory:'item_seed_wheat',character:'item_armor_light_leather',skills:'item_essence_arcane'})[id]));
        tab.type='button';tab.dataset.folio=id;
        if(id==='character')markPoints(tab,Aventura.attributePoints(s));
        if(id==='skills')markPoints(tab,s.adv.points);
        if(id===area)tab.setAttribute('aria-current','page');
        tab.onclick=()=>{open(id);body.querySelector('[aria-current="page"]')?.focus({preventScroll:true});};
        rail.append(tab);
      }
      body.append(rail);
    }
    $('close').textContent=trail.length?'←':'×';$('close').setAttribute('aria-label',trail.length?'Voltar':'Fechar');
    $('panelTag').textContent=playing?(mode==='teste'?'Cópia de teste · ':'')+currentScene():'Cindar’s Hope';
    if(area==='character')$('panelTag').textContent=bagText('Ecos da Fonte de Anya','Echoes of Anya’s Spring');
    if(area==='inventory')$('panelTag').textContent=bagText('Achados de Finan','Finds of Finan');
    if(area==='shrine')$('panelTag').textContent=bagText('Águas de Vaalara','Waters of Vaalara');
    if(area==='shipping')$('panelTag').textContent=bagText('Selo de Merithus','Seal of Merithus');
    if(area==='buildings')$('panelTag').textContent=bagText('Ofício de Thoren','Craft of Thoren');
    if(area==='skills')$('panelTag').textContent='Alihana · Senya · Nyx';
    if(area==='bagDiscard'){bagDiscardPanel(body);}
    else if(area==='intro'){
      const stop=AberturaVaalara.mount(body,s.intro,{
        text:bagText,save(index){s.intro=index;persist();},finish:back
      });
      releaseMovie=()=>{stop();releaseMovie=null;};
    }else if(area==='jump')jump(body);
    else if(area==='catalog')catalog(body);
    else if(area==='notes')notesPanel(body);
    else if(area==='reference')references(body);
    else if(area==='powers'){const stop=VisorPoderes.mount(body,s?.adv);releaseMovie=()=>{stop();releaseMovie=null;};}
    else if(area==='training'){
      const frame=node('iframe');
      frame.title=bagText('Treino de companheiros','Companion training');
      $('panelTitle').textContent=frame.title;
      frame.style.cssText='display:block;width:100%;height:70vh;border:0';
      const key=s.village.focus,chosen=s.village.outfits?.[key];
      let preview=null;
      const roleHint=node('p',partySpecialty(chosen||GrupoCampanha.create(key).defaults),'info');
      roleHint.setAttribute('aria-live','polite');
      const apply=button(bagText('Equipar e salvar','Equip and save'),()=>{
        const previous=s.village.outfits?.[key];
        if(!preview||s.village.focus!==key||!GrupoCampanha.equip(s.village,key,preview))return;
        if(persist())toast('Equipamento salvo · '+(AldeiaDados.people[key]?.name||'Nymiriano'));
        else if(previous)s.village.outfits[key]=previous;
        else delete s.village.outfits[key];
      });
      apply.disabled=true;
      const resize=event=>{
        if(event.source!==frame.contentWindow||area!=='training')return;
        if(event.data?.npc===key&&GrupoCampanha.valid(event.data.gear)){
          preview=event.data.gear;apply.disabled=false;roleHint.textContent=partySpecialty(preview);
        }
        const height=event.data?.trainingHeight;
        if(Number.isFinite(height)&&height>0&&height<5000)frame.style.height=Math.ceil(height)+'px';
      };
      window.addEventListener('message',resize);
      releaseMovie=()=>{window.removeEventListener('message',resize);releaseMovie=null;};
      frame.src='companheiros.html?'+(chosen?'gear='+encodeURIComponent(JSON.stringify(chosen))+'&':'')+'npc='+encodeURIComponent(key);
      body.append(frame,roleHint,apply,node('p',bagText(
        'O conjunto é pessoal e não consome itens da mochila. Escudo prioriza proteção. Sem escudo, use arco ou besta para precisão, varinha para magia e cajado para cura.',
        'Personal gear does not use backpack items. A shield prioritizes protection. Without a shield, use a bow or crossbow for precision, a wand for magic and a staff for healing.'),'info'));
    }
    else if(area==='animation'){
      const groups={'Combate e magia':[
        ['Guarda com escudo','escudos','Acompanhe a guarda do personagem e a resposta do inimigo.'],
        ['Sopro em área','sopro','O aviso marca onde o sopro pode atingir.'],
        ['Nova de gelo','nova','Observe a expansão do gelo ao redor do conjurador.'],
        ['Ataque do cão de brasas','cao','Compare a preparação da criatura e o avanço.'],
        ['Investida do morcego','morcego','Observe as asas no instante da investida.'],
        ['Mordida do besouro','besouro','À esquerda, a mordida anterior. À direita, as mandíbulas fecham no contato.']
      ],'Moradores e animais':[
        ['Moradores de Dornécia','moradores','Compare os gestos e o apoio dos pés dos moradores.'],
        ['Gato de Eiran','gato','Observe o apoio das patas durante a caminhada e o repouso.']
      ],'Ambientes e circulação':[
        ['Contornar a fonte','praca','Percurso com teclado pela borda sul, lateral e parte de trás da fonte.'],
        ['Fazenda · braseiro','amb-fazenda','O braseiro acompanha a boca da forja.'],
        ['Cidade · fonte','amb-cidade','A espuma acompanha os jatos na bacia de pedra.'],
        ['Estalagem · janela','amb-estalagem','Luz e cortina se movem junto à janela.'],
        ['Caverna · infiltração','amb-caverna','As gotas caem e se desfazem no mesmo ponto do piso.']
      ],'Personagem':[
        ['Rega','rega','Veja quando o bico inclina e onde as gotas atingem o chão.'],
        ['Esquiva','esquiva','Observe o apoio do pé e a saída lateral.'],
        ['Enxada','enxada','Acompanhe as mãos e o arco da ferramenta.'],
        ['Semeadura','semear','Observe a flexão dos joelhos e a mão que solta a semente.'],
        ['Conjuração','conjurar','Acompanhe a preparação e a abertura dos braços.'],
        ['Guarda','guardar','Observe a posição do escudo durante a defesa.']
      ]};
      const clips=Object.values(groups).flat();
      const select=node('select'),fig=node('figure',null,'animation-compare'),video=node('video'),caption=node('figcaption');
      const speed=node('select'),filters=node('div',null,'animation-filters');
      speed.setAttribute('aria-label','Velocidade de reprodução');
      for(const [rate,text] of [[1,'Velocidade normal'],[.5,'Meia velocidade'],[.25,'Um quarto da velocidade']])speed.append(new Option(text,rate));
      speed.onchange=()=>{video.defaultPlaybackRate=video.playbackRate=Number(speed.value);};
      video.muted=true;video.playsInline=true;video.loop=true;video.autoplay=!matchMedia('(prefers-reduced-motion: reduce)').matches;
      const transport=node('div',null,'animation-transport'),toggle=node('button','Reproduzir'),seek=node('input'),time=node('output','0,0 s');
      seek.type='range';seek.min=0;seek.max=0;seek.step='any';seek.value=0;seek.disabled=true;
      seek.setAttribute('aria-label','Posição na animação');time.setAttribute('aria-live','off');
      const seconds=t=>t.toFixed(1).replace('.',',')+' s';
      function sync(){
        toggle.textContent=video.paused?'Reproduzir':'Pausar';
        seek.value=video.currentTime;time.textContent=seconds(video.currentTime);
        seek.setAttribute('aria-valuetext',time.textContent);
      }
      toggle.onclick=()=>{if(video.paused)video.play().catch(()=>toast('Não foi possível reproduzir este clipe.'));else video.pause();};
      const scrub=()=>{const target=Number(seek.value);video.pause();video.currentTime=target;time.textContent=seconds(target);};
      seek.oninput=scrub;
      video.onloadedmetadata=()=>{seek.max=video.duration;seek.disabled=false;video.playbackRate=Number(speed.value);sync();};
      video.onpause=video.onplay=video.ontimeupdate=sync;
      video.onerror=()=>{toggle.disabled=true;seek.disabled=true;caption.textContent='Não foi possível carregar o clipe.';};
      select.setAttribute('aria-label','Animação para comparar');
      let clipIndex=0;
      for(const [label,movies] of Object.entries(groups)){
        const group=node('optgroup');group.label=label;
        for(const [name] of movies)group.append(new Option(name,clipIndex++));
        select.append(group);
      }
      let request,objectUrl;
      function unload(){
        request?.abort();video.pause();video.removeAttribute('src');video.load();
        if(objectUrl){URL.revokeObjectURL(objectUrl);objectUrl=null;}
      }
      releaseMovie=()=>{unload();releaseMovie=null;};
      select.onchange=async()=>{
        const [name,id,description]=clips[Number(select.value)],path='evidencia/comparador/'+id;
        unload();
        toggle.disabled=false;seek.disabled=true;seek.value=0;time.textContent='0,0 s';
        video.poster=path+'.webp';video.setAttribute('aria-label',name);
        video.defaultPlaybackRate=Number(speed.value);caption.textContent=description;
        if(location.protocol==='file:'){video.src=path+'.mp4';return;}
        const current=request=new AbortController();
        try{
          // O arquivo em memória permite buscar um instante mesmo em servidores sem suporte a Range.
          const response=await fetch(path+'.mp4',{signal:current.signal});
          if(!response.ok)throw Error();
          const bytes=await response.blob();if(current.signal.aborted)return;
          objectUrl=URL.createObjectURL(bytes);video.src=objectUrl;
        }catch{if(!current.signal.aborted)video.onerror();}
      };
      transport.append(toggle,seek,time);filters.append(select,speed);fig.append(video,transport,caption);body.append(filters,fig);select.onchange();
    }
    else if(area==='history'){
      for(const h of s.history||[])body.append(node('p','Dia '+h.day+' · '+fmtHour(h.hour)+' — '+h.msg,'note'));
      if(!s.history?.length)body.append(node('p','Suas ações vão aparecer aqui.','info'));
    }else if(area==='system'){
      const control=$('title-language').cloneNode(true);
      control.id='settings-language';body.append(control);Idioma.sincronizar?.();Som.panel(body,button,toast);
      const pace=node('label',null,'language-choice'),speed=document.createElement('select');
      pace.append(node('span',bagText('Ritmo do relógio','Clock speed')),speed);
      speed.id='settings-clock';
      speed.replaceChildren(new Option(bagText('Normal','Normal'),'normal'),new Option(bagText('Relaxado','Relaxed'),'relaxed'));
      speed.value=relaxedClock?'relaxed':'normal';
      speed.onchange=()=>{
        relaxedClock=speed.value==='relaxed';
        if(!E.salvarExtra('relaxedClock',relaxedClock))toast(bagText('Ritmo válido só nesta sessão.','Clock speed applies to this session only.'));
      };
      body.append(pace,node('p',bagText('Minutos reais por hora na superfície e na mina. Normal 2 e 3 · Relaxado 4 e 7.','Real minutes per hour above ground and in the mine. Normal 2 and 3 · Relaxed 4 and 7.'),'info'));
    }
    else if(area==='controls'){
      controls.settings(body);
      body.append(node('h3',bagText('Movimentos e treino','Movement and training')));
      for(const tip of [
        bagText('G recupera 16 de vigor e 6 de mana na caverna. A recarga dura 5 s. Use à distância ou enquanto o inimigo se recupera para evitar uma reação.',
          'G restores 16 stamina and 6 mana in the cave. Cooldown is 5 s. Use at a distance or during enemy recovery to avoid a counter.'),
        bagText('Siga a sequência da arma abaixo do vigor. X é ataque leve e Q é pesado. Após a recuperação, você tem 0,65 s para continuar. Pode antecipar o próximo comando em até 0,15 s.',
          'Follow the weapon sequence below stamina. X is light and Q is heavy. Continue within 0.65 s after recovery. You can queue the next attack up to 0.15 s early.'),
        bagText('Esquivar ou defender interrompe a preparação e a sequência. O golpe iniciado mantém o custo e a recarga. Flechas já disparadas continuam em voo.',
          'Dodge or guard to cancel the windup and combo. Started attacks keep their cost and cooldown. Arrows already fired stay in flight.'),
        bagText('Impulso, rolamento e recuo já estão disponíveis. Gastam vigor. Só a esquiva dá 0,40 s de proteção.',
          'Dash, roll and backstep are available from the start. They cost stamina. Only dodging gives 0.40 s of protection.'),
        bagText('Esquive nos 0,22 s antes do impacto para recuperar metade do custo, até 8 de vigor. Use o ataque leve em até 1,1 s para causar 25% de dano extra.',
          'Dodge within 0.22 s before impact to regain half the cost, up to 8 stamina. Use a light attack within 1.1 s for 25% extra damage.'),
        bagText('Para encurtar a distância, mire o Avanço de Aço. Com arco, o Tiro de Recuo abre espaço. Com magia, a Passagem de Cinza segue a mira.',
          'Aim Steel Advance to close in. A retreating shot makes room for a bow. Ash Passage follows your aim.'),
        bagText('Na árvore Corpo a corpo, cada patente custa 1 ponto. Arrancada de Combate golpeia e ergue a guarda. Treino de Esquiva reduz o custo do rolamento em 10% por patente.',
          'Each melee rank costs 1 point. Battle Dash strikes and raises your guard. Dodge Training reduces dodge cost by 10% per rank.')
      ])body.append(node('p',tip,'info'));
      if(matchMedia('(any-pointer: coarse)').matches){
        body.append(node('h3',bagText('Controles por toque','Touch controls')));
        for(const tip of ['Arraste o direcional para caminhar. Toque no cenário para escolher um destino.',
          'Aproxime-se e use o botão de interação para conversar, plantar ou entrar.',
          'Na caverna, segure Guarda de frente para o perigo. Use o direcional e Esquiva para rolar ou solte o direcional para recuar.',
          'Abra Golpes para preparar uma magia ou escolher os atalhos de habilidades.'])body.append(node('p',tip,'info'));
        body.append(node('h3',bagText('Teclado e mouse','Keyboard and mouse')));
      }
      for(const [k,v] of [['WASD / setas','Caminhar'],['E / clique','Interagir ou atacar um inimigo próximo'],['X','Ataque leve ou resposta após esquiva perfeita'],['Q / Shift','Golpe pesado / guarda'],['Espaço','Na caverna, role na direção do movimento ou recue parado. Na cidade e fazenda, use o impulso.'],['Ctrl','Toque e solte para avançar na caverna sem proteção ou dano.'],['1 – 4','Ativar habilidade equipada'],['Tab / Alt','Segure e aponte para escolher habilidade ou item. Solte no centro para cancelar.'],['F / H','Conjurar magia preparada / consumir alimento'],['Roda do mouse','Aproximar ou afastar a câmera'],...dock.map(([k,a])=>[k,labels[a]]),['Esc','Fechar painel ou pausar']]){
        const p=node('p');p.append(node('kbd',k),document.createTextNode('   '+v));body.append(p);}
    }else if(area==='menu'){
      if(playing){const status=node('aside',null,'pause-status');
        const photo=node('canvas',null,'pause-photo'),source=$('world');
        photo.width=384;photo.height=198;photo.setAttribute('aria-hidden','true');
        if(source.width&&source.height){
          const crop=Math.min(source.width/photo.width,source.height/photo.height),w=photo.width*crop,h=photo.height*crop;
          const ctx=photo.getContext('2d');ctx.imageSmoothingEnabled=false;
          ctx.drawImage(source,(source.width-w)/2,(source.height-h)/2,w,h,0,0,photo.width,photo.height);
        }
        status.append(photo,node('small',mode==='teste'?'Cópia de teste':'Campanha'),node('strong',s.scene==='interior'?Aldeia.homeName(s.house):currentScene()),node('span','Dia '+s.day+' · '+fmtHour(s.hour)+' · Nível '+s.level),button('Retomar jogo',()=>close()));
        body.append(status);addGroup(body,'Campanha',[
        button('Salvar agora',()=>{const ok=persist();toast(ok?'Partida salva':storageError());if(!ok)refresh();}),
        ...(E.conflito(s)?[button('Carregar o save mais recente',()=>{const recent=E.carregar(storageMode());if(recent)play(recent,mode);},'Retoma o progresso salvo pela outra aba.')]:[]),
        button('Diário de ações',()=>open('history','menu')),button('Bestiário',()=>open('bestiary','menu')),button('Calendário',()=>open('calendar','menu'))]);}
      addGroup(body,'Preferências',[button('Controles',()=>open('controls','menu')),button('Som e tela',()=>open('system','menu')),button('Layout · '+(layout==='campo'?'Barra inferior':'Painel lateral'),()=>{
        layout=layout==='campo'?'lateral':'campo';E.salvarExtra('layout',layout);document.body.classList.toggle('compact',layout==='lateral');close();toast('Layout alterado');}),
        ]);
      const review=node('details',null,'review-tools');
      review.open=mode==='teste';
      review.append(node('summary','Ferramentas de revisão'));
      addGroup(review,'Playtest',[button('Comparar com o jogo',()=>open('reference','menu')),button(labels.powers,()=>open('powers','menu')),button('Anotações',showNotes)]);
      body.append(review);
      addGroup(body,'Partida',[button('Nova campanha',()=>(pendingCampaign||saved)?open('reset','menu'):play(latestCampaign(),'campanha')),button('Voltar ao título',()=>title())]);
    }else if(area==='reset'){
      const previous=pendingCampaign||saved,id=campaign,n=E.campanhas.indexOf(id)+1;
      body.append(node('p',bagText('Substituir a campanha '+n+'? As outras campanhas e as anotações ficam guardadas.','Replace campaign '+n+'? Other campaigns and notes will be kept.'),'info'),
        button('Começar do primeiro dia',()=>{if(id===campaign)play(E.reiniciar(id,previous),'campanha');}),button('Cancelar',back));
    }
    else if(area==='travel'){
      if(s.scene==='cave')partyCommands(body);
      if(s.scene==='farm'){
        const south=s.village.farmArea==='south';
        const farmMenu=document.createElement('details');farmMenu.append(node('summary','Fazenda · organizar, produzir e ampliar'));for(const id of Object.keys(GestaoFazenda.modules))farmMenu.append(button(labels[id],()=>open(id,'travel')));body.append(farmMenu);
        body.append(button(south?'Voltar à sede':'Ir ao Vale Sul',()=>{if(world.walkTo(south?'farmGate':'southGate'))close();else toast('Caminho bloqueado.');}));
      }
      $('panelTitle').textContent=bagText('Atlas de Dornécia','Atlas of Dornecia');
      $('panelTag').textContent='Vaalara';
      const currentPage=AtlasVaalara.local(s);
      if(![currentPage,'farm','town'].includes(atlasPage))atlasPage=currentPage;
      const map=AtlasVaalara.show(body,s,atlasPage,world.mapSpots(),id=>{atlasPage=id;refresh();},persist,
        target=>{if(world.walkTo(target))close();else toast(bagText('Sem passagem até o objetivo.','No path to the objective.'));},atlasQuest);
      if(atlasPage==='town'||atlasPage==='farm'){
        const urbana=atlasPage==='town',db=urbana?CidadeComponentes:FazendaComponentes;
        const desenharMapa=urbana?Mundo.townMap:Mundo.farmMap;
        const lugar=urbana?'cidade':'fazenda';
        const mapState=atlasPage===currentPage?s:{...s,scene:atlasPage,village:{...s.village,anexo:null}};
        const hidden=new Set(),pieces=urbana?[...db.catalogo,{id:'passarela-da-peixaria',tipo:'margem',nome:'Margem da peixaria'},...db.setores.map(c=>({...c,tipo:'terreno'}))]:db.catalogo;
        const inspector=node('details'),summary=node('summary','Inspecionar peças do mapa');
        const choose=node('select'),show=node('input'),control=node('label','Mostrar no mapa ');
        choose.setAttribute('aria-label','Peça da '+lugar);show.type='checkbox';show.checked=true;
        const busca=node('input');busca.type='search';busca.placeholder='Buscar peça por nome ou ID';
        busca.setAttribute('aria-label','Buscar peça por nome ou ID');
        const normalizar=texto=>texto.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
        function listar(){
          const atual=choose.value,termos=normalizar(busca.value).trim().split(/\s+/);
          const groups=new Map();choose.replaceChildren();
          for(const piece of pieces){
            const nome=piece.nome||piece.id.replaceAll('-',' ');
            const chave=normalizar(nome+' '+piece.id+' '+piece.tipo);
            if(!termos.every(t=>chave.includes(t)))continue;
            let group=groups.get(piece.tipo);
            if(!group){
              group=node('optgroup');group.label=piece.tipo;groups.set(piece.tipo,group);choose.append(group);
            }
            const option=node('option',nome);option.value=piece.id;group.append(option);
            if(piece.id===atual)option.selected=true;
          }
        }
        listar();
        function family(){
          const ids=[choose.value];
          for(let parent=db.porId.get(choose.value)?.pai;parent;parent=db.porId.get(parent)?.pai)ids.push(parent);
          return ids;
        }
        let movendo=false;
        const edicao=node('div',null,'city-piece-actions');
        const instrucao=node('p','Toque em uma peça no mapa ou escolha pelo nome.');
        const selecionada=()=>db.porId.get(choose.value);
        const flag=node('span',null,'atlas-marker atlas-cursor');
        let px,py,preciso;
        function posicionar(){
          flag.style.left=100*px/map.width+'%';flag.style.top=100*py/map.height+'%';
          flag.title=px+' × '+py;
        }
        const mover=button('Mover peça',()=>{
          if(!movendo){
            body.querySelector('[data-pad-cursor]')?.click();
            const p=selecionada();
            px=p.x+(urbana?Math.floor(p.w/2):p.cx);py=p.pe<0?p.y+p.h-1:p.pe;preciso=false;
            map.parentElement.querySelector('.atlas-markers').append(flag);posicionar();
            map.scrollIntoView({block:'center'});
          }
          movendo=!movendo;atualizar();
        });
        function moverPara(x,y){
          const p=selecionada(),base=p.pe<0?p.h-1:p.pe-p.y;
          aplicar({x:x-(urbana?Math.floor(p.w/2):p.cx),y:y-base});
        }
        mover.addEventListener('padcursor',({detail:{cmd,step}})=>{
          if(step){
            const d=preciso?1:12;
            px=Math.max(0,Math.min(map.width-1,px+d*step[0]));
            py=Math.max(0,Math.min(map.height-1,py+d*step[1]));posicionar();
          }
          if(cmd==='x'){preciso=!preciso;atualizar();}
          if(cmd==='a')moverPara(px,py);
          if(cmd==='b'){movendo=false;atualizar();}
          if(!movendo)mover.scrollIntoView({block:'nearest'});
        });
        function aplicar(valor){
          const salvo=db.editar(choose.value,valor);
          movendo=false;hidden.delete(choose.value);atualizar();
          desenharMapa(map,mapState,hidden);
          if(!salvo)toast('Edição aplicada apenas nesta aba');
        }
        const retirar=button('Retirar da '+lugar,()=>{
          const p=selecionada();
          aplicar({x:p.x,y:p.y,removida:!db.removida(p.id)});
        });
        const restaurar=button('Restaurar original',()=>aplicar(null));
        edicao.append(mover,retirar,restaurar);
        function atualizar(){
          const p=selecionada(),fora=db.removida(choose.value);
          edicao.hidden=!db.editavel(p);
          mover.disabled=fora;mover.textContent=movendo?'Cancelar movimento':'Mover peça';
          retirar.textContent=fora?'Recolocar na '+lugar:'Retirar da '+lugar;
          restaurar.disabled=!db.alterada(choose.value);
          show.disabled=fora||!choose.value;show.checked=!!choose.value&&!fora&&family().every(id=>!hidden.has(id));
          mover.toggleAttribute('data-pad-cursor',movendo);
          if(!movendo)flag.remove();
          instrucao.textContent=movendo?'Toque no chão ou use o direcional. X muda o passo ('+(preciso?'1 px':'12 px')+'), A confirma e B cancela.':'Toque em uma peça no mapa ou escolha pelo nome.';
        }
        choose.onchange=()=>{movendo=false;atualizar();};
        busca.oninput=()=>{listar();choose.onchange();};
        show.onchange=()=>{
          if(show.checked)for(const id of family())hidden.delete(id);
          else hidden.add(choose.value);
          desenharMapa(map,mapState,hidden);
        };
        map.addEventListener('click',event=>{
          const bounds=map.getBoundingClientRect();
          const x=Math.floor((event.clientX-bounds.left)*map.width/bounds.width);
          const y=Math.floor((event.clientY-bounds.top)*map.height/bounds.height);
          if(movendo){moverPara(x,y);return;}
          const piece=db.pecaNoMapa(x,y,hidden,map.tempoDaCidade);
          if(!piece)return;
          if(busca.value){busca.value='';listar();}
          choose.value=piece.id;
          inspector.open=true;choose.onchange();
        });
        control.append(show);inspector.className='city-inspector';
        inspector.append(summary,instrucao,busca,choose,control,edicao);atualizar();body.append(inspector);
        function animarMapa(){
          if(area!=='travel'||!map.isConnected||$('shade').hidden)return;
          if(!document.hidden)desenharMapa(map,mapState,hidden);
          setTimeout(animarMapa,120);
        }
        animarMapa();
      }else{
        const drawLocal=()=>{
          if(area!=='travel'||!map.isConnected||$('shade').hidden)return;
          if(!document.hidden)Mundo.localMap(map,s);
          setTimeout(drawLocal,240);
        };
        drawLocal();
      }
      const farmExit=s.scene==='cave'&&!s.adv?.festivalMatch;
      const shortcuts=node('nav',null,'atlas-routes');
      shortcuts.setAttribute('aria-label',bagText('Rotas','Routes'));
      for(const dest of s.scene==='farm'?['town','cave']:s.scene==='interior'?['town']:['farm']){
        const label=s.scene==='interior'?bagText('Sair pela porta','Leave through the door'):bagText('Ir para ','Go to ')+E.locais[dest];
        if(!farmExit)shortcuts.append(button(label,()=>travel(dest)));
        else shortcuts.append(button(bagText('Escada de saída','Exit stairs'),()=>{
          close();if(!world.walkTo('ascent'))toast('Sem passagem até a escada de saída.');
        }));
      }
      body.prepend(shortcuts);
      const destinos=routes[s.scene].filter(id=>s.scene!=='farm'||
        (id!=='workshop'||s.village.cabana?.bancada)&&(id!=='visitors'||Aldeia.visitante(s))).map(id=>button(id==='shrine'&&s.scene==='town'?bagText('Santuário','Sanctuary'):id==='greenhouse'&&s.village.inGreenhouse?bagText('Sair da estufa','Leave greenhouse'):id==='greenhouse'&&!s.village.homesBuilt.includes(id)?bagText('Estufa · obras','Greenhouse · construction'):labels[id],()=>{close();world.walkTo(id);},id==='battle'?'Seguir criatura hostil alcançável. Na ausência dela, ir ao ponto de preparo.':''));
      if(s.scene==='interior'){
        for(const npc of RotinasCidade.peopleAt(s,s.house)){
          destinos.push(button(AldeiaDados.people[npc].name,()=>{close();world.walkTo('npc:'+npc);}));
        }
        for(const target of Mundo.interiorSpots(s).filter(p=>['farm_registry','market_license'].includes(p.furniture))){
          destinos.push(button(target.label,()=>{close();world.walkTo('furniture:'+target.furniture);}));
        }
        if(s.house==='House_Workshop')destinos.push(button('Marcenaria de Nimble',()=>{if(world.walkTo('furniture:Station_Carpentry'))close();}));
        if(s.house==='House_Workshop'&&s.village.flags.coldEgg)destinos.push(button('Incubadora de Nimble',()=>{close();world.walkTo('furniture:Station_Carpentry');}));
      }
      if(s.scene==='town'||s.scene==='interior')destinos.push(button(labels.tools,()=>open('tools','travel')));
      if(s.scene==='cave')destinos.push(button('Preparar combate',()=>open('battle','travel'),'Consultar ações sem caminhar'));
      if(s.scene==='farm'){
        // Os atalhos de gestão já ficam no menu Fazenda. Aqui entram somente trajetos físicos.
        if(s.village.inGreenhouse){
          const local=EstufaVisual.spots(s.village).filter(p=>p.area==='well'||p.area.startsWith('glass:'));
          destinos.unshift(...local.map(p=>button(p.label,()=>{
            if(world.walkTo(p.area))close();else toast('Sem passagem até este ponto da estufa.');
          })));
        }

        if(!s.village.inGreenhouse&&!s.village.anexo&&s.village.farmArea!=='south'&&!FazendaVisual.room(s)){
          for(const spot of Afloramentos.spots(s)){
            const p=spot.outcrop;
            const title=p.copper?bagText('Cobre da encosta','Hillside copper'):p.id==='west'?bagText('Rocha oeste','West rock'):bagText('Rocha leste','East rock');
            const detail=p.ready?bagText('Volta no dia ','Returns on day ')+p.ready:
              bagText('Ir e minerar · ','Walk and mine · ')+Afloramentos.energy(p)+bagText(' vigor por golpe',' stamina per strike');
            destinos.push(button(title,()=>{
              if(world.walkTo(spot.area))close();else toast('Sem passagem até a encosta.');
            },detail));
          }
        }
        if(!s.village.cabana?.bancada)destinos.push(button('Montar bancada',()=>open('pocket','travel'),'Recolha madeira no bosque e faça a primeira montagem de graça.'));
        if(s.village.cabana?.forno)destinos.push(button(labels.cabForno,()=>{if(world.walkTo('cabForno'))close();}));
        if(s.village.cabana&&!s.village.cabana.legacy&&FazendaVisual.room(s)==='farmhouse'&&!s.village.anexo)
          destinos.push(button(labels.cabEdit,()=>open('cabEdit','travel')));
        destinos.push(button(labels.farmLetter,()=>{close();world.walkTo('farmLetter');}));
        for(const id of ['oldStove','kitchen','pantry']){
          const point=FazendaVisual.innerTarget(id,s);
          if(point)destinos.push(button(point.label,()=>{close();world.walkTo(id);}));
        }
        for(const p of Object.values(AnexosFazenda.planos)){
          if(!s.village.homesBuilt.includes(p.id))continue;
          destinos.push(button(p.nome,()=>{close();world.walkTo('anexo:'+p.id);}));
        }
        const annex=AnexosFazenda.dentro(s);
        if(annex){
          const targets=AnexosFazenda.pontos(annex).filter(p=>p.posto);
          destinos.unshift(...targets.map(p=>button(p.label,()=>{close();world.walkTo('posto:'+p.label);})));
          destinos.unshift(button('Sair da construção',()=>{close();world.walkTo('sair-anexo');}));
        }
      }
      const festa=Aldeia.eventoNaPraca(s);
      if(festa)destinos.push(button(festa.name,()=>{close();world.walkTo('festival');}));
      const posto=Aldeia.festivalCheckpoint(s);
      if(posto)destinos.push(button(posto.label,()=>{close();world.walkTo('festival-post');}));
      if(s.scene==='farm'||s.scene==='town'){
        const outward=s.scene==='farm',road=outward?'>town':'>farm';
        destinos.push(button(outward?'Estrada de Cindar’s Hope':'Estrada da fazenda',()=>{
          if(world.walkTo(road))close();else toast('Sem passagem até a estrada.');
        },'Seguir a pé e atravessar o portão.'));
      }
      if(destinos.length){
        const heading=node('h3',bagText('Caminhar até','Walk to'));
        heading.tabIndex=-1;
        const grid=node('div',null,'linkset');
        grid.append(...destinos);
        body.append(heading,grid);
        shortcuts.append(button(bagText('Caminhar até ↓','Walk to ↓'),()=>{
          heading.focus({preventScroll:true});
          heading.scrollIntoView({block:'start'});
        }));
      }
      if(s.scene==='cave'){
        const view=Aventura.view(s),sites=view.sites.filter(p=>p.kind!=='discovery'&&!p.broken&&!p.opened&&(p.kind!=='breakable'||p.ashwingNest));
        const interesses=sites.map(p=>{
          const def=BiomasCaverna.catalog[p.band];
          const name=p.ashwingNest?'Ninho da Matriarca Ashwing':p.kind==='vista'?def.vista:p.kind==='trace'?def.traces[p.variant][0]:'Baú do andar';
          const detail=p.kind==='treasure'?Aventura.actions(s,'mine').find(row=>row.id==='av:caveChest')?.detail:undefined;
          return button(name,()=>{close();world.walkTo('site:'+p.id);},detail);
        });
        if(view.trap?.armed)interesses.push(button('Investigar armadilha',()=>{close();world.walkTo('trap');}));
        const fishing=Aldeia.fishingSpot(s);
        if(fishing)interesses.push(button('Pescar · '+fishing.name,()=>{close();world.walkTo('water');}));
        const merchant=MercadorCaverna.current(s);
        if(merchant&&!merchant.legacy)interesses.push(button('Mercador errante',()=>{close();world.walkTo('wandering-merchant');}));
        addGroup(body,'Pontos de interesse',interesses);
      }
    }else actionPanel(body);
    if(focused>=0)(body.querySelectorAll(modalFields)[focused]||$('close')).focus({preventScroll:true});
    body.scrollTop=previous;
  }
  function showNotes(){noteContext=area||'mundo';open('notes',area);}
  $('start').onclick=()=>play(latestCampaign(),'campanha');$('secondary').onclick=$('jump').onclick=()=>open('jump');
  $('new-title').onclick=()=>open('reset');
  $('brand').onclick=title;$('settings').onclick=()=>open('menu');$('close').onclick=back;$('journal').onclick=showNotes;
  function rescueTalk(){
    if(s?.scene!=='farm'||!s.village?.fountainHelpers)return '';
    const step=area==='continuity'?Continuidade.current(s)?.id:area;
    return ['fountainVisit','deed','margin','echo'].includes(step)?step:'';
  }
  function conversation(){
    if(area===physicalStation?.area&&['visitors','residents'].includes(area)&&physicalStation.id?.startsWith('npc:'))
      return physicalStation.id.slice(4);
    return null;
  }
  $('shade').addEventListener('pointerdown',ev=>{
    if(ev.target===$('shade')&&ev.button===0&&conversation())world.walkDuringTalk(ev);
  });
  $('shade').onclick=e=>{if(e.target===$('shade')&&!conversation())back();};$('testBack').onclick=returnCampaign;
  $('interact').onclick=()=>world.interact();$('dismiss').onclick=()=>{s.tutorial=false;persist();updateHud();};
  document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>open(b.dataset.panel));
  const dockMenus=$('dockMenus'),narrowDock=matchMedia('(max-width: 700px), (any-pointer: coarse) and (orientation: landscape)');
  const syncDock=()=>{dockMenus.open=!narrowDock.matches;};
  narrowDock.addEventListener('change',syncDock);syncDock();
  document.addEventListener('pointerdown',e=>{
    if(narrowDock.matches&&dockMenus.open&&!dockMenus.contains(e.target))dockMenus.open=false;
  });
  dockMenus.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&narrowDock.matches&&dockMenus.open){
      e.preventDefault();e.stopPropagation();dockMenus.open=false;dockMenus.querySelector('summary').focus();
    }
  });
  for(const [key,id] of dock){
    const b=node('button');b.append(node('kbd',key),document.createTextNode(labels[id]));
    b.onclick=()=>{if(narrowDock.matches){dockMenus.open=false;dockMenus.querySelector('summary').focus();}open(id);};
    $('tools').append(b);
  }
  world=globalThis.Mundo.mount($('world'),{bagIcon,state:()=>s,blocked:()=>!playing||!!area||!!controls?.blocked(),
    conversation,rescueTalk,endConversation:()=>close(),
    open:id=>open(id),travel,save:()=>{persist();updateHud();},atStation:enterStation,notice:toast,overhear,near:t=>{nearLabel=t||'';$('near').textContent=nearLabel||'Interagir';},action:run});
  const stick=$('moveStick'),touchDevice=matchMedia('(any-pointer: coarse)');
  let stickPointer=null;
  function resetStick(){
    const id=stickPointer;stickPointer=null;
    if(id!==null&&stick.hasPointerCapture(id))stick.releasePointerCapture(id);
    stick.style.translate='';stick.firstElementChild.style.transform='';world.steer(0,0);
  }
  function moveStick(ev){
    if(ev.pointerId!==stickPointer)return;
    const box=stick.getBoundingClientRect(),dx=ev.clientX-box.left-box.width/2,dy=ev.clientY-box.top-box.height/2;
    const length=Math.hypot(dx,dy),scale=Math.min(1,box.width*.28/(length||1));
    stick.firstElementChild.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)';
    if(length<6)world.steer(0,0);else world.steer(dx/length,dy/length);
  }
  stick.onpointerdown=ev=>{
    if(stickPointer!==null||!playing||area)return;
    ev.preventDefault();stickPointer=ev.pointerId;stick.setPointerCapture(ev.pointerId);moveStick(ev);
  };
  // Em paisagem o polegar pode iniciar o direcional ao lado do aro fixo.
  $('world').addEventListener('pointerdown',ev=>{
    if(ev.pointerType!=='touch'||stickPointer!==null||area||!playing||innerWidth<=innerHeight||controls?.blocked())return;
    const r=stick.getBoundingClientRect(),dx=ev.clientX-r.left-r.width/2,dy=ev.clientY-r.top-r.height/2;
    if(!r.width||Math.abs(dx)>r.width*.85||Math.abs(dy)>r.height*1.25)return;
    ev.stopImmediatePropagation();stick.style.translate=dx+'px '+dy+'px';stick.onpointerdown(ev);
  },true);
  stick.onpointermove=moveStick;
  stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=ev=>{if(ev.pointerId===stickPointer)resetStick();};
  window.addEventListener('blur',resetStick);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetStick();});
  window.addEventListener('resize',resetStick);
  function adaptTouch(){
    resetStick();placeToast();
    if(touchDevice.matches)$('touchActions').prepend($('interact'));
    else document.querySelector('.world-foot').append($('interact'));
    $('tutorial').querySelector('p').textContent=touchDevice.matches||narrowFarm.matches?
      bagText('Toque no canteiro. Abra Ferramentas e use a enxada. Depois plante e regue.','Tap the plot. Open Tools and use the hoe. Then plant and water.'):
      bagText('Vá ao canteiro com WASD. Abra Ferramentas (T) e use a enxada (E). Depois plante e regue.','Walk to the plot with WASD. Open Tools (T) and use the hoe (E). Then plant and water.');
  }
  const narrowFarm=matchMedia('(max-width: 680px)');
  narrowFarm.addEventListener('change',adaptTouch);
  touchDevice.addEventListener('change',adaptTouch);adaptTouch();
  function touchCombat(ev){
    const button=ev.target.closest('[data-touch-action]'),cmd=button?.dataset.touchAction;
    if(!cmd||!playing||area)return;
    if(s.scene!=='cave'){
      if(cmd==='dodge'&&$('touchDeck').classList.contains('free-dash'))world.startDash();
      return;
    }
    if(cmd==='block'&&ev.type==='pointerdown'){
      if(guardInput!==null)return;
      button.setPointerCapture(ev.pointerId);run('av:block',ev.pointerId);
    }else run('av:'+cmd);
  }
  $('touchActions').addEventListener('pointerdown',ev=>{if(ev.button===0)touchCombat(ev);});
  $('touchActions').addEventListener('click',ev=>{if(ev.detail===0)touchCombat(ev);});
  for(const event of ['pointerup','pointercancel','lostpointercapture'])
    $('touchActions').addEventListener(event,ev=>releaseGuard(ev.pointerId));
  window.addEventListener('keyup',ev=>{if(ev.key==='Shift')releaseGuard(ev.code);});
  window.addEventListener('blur',()=>releaseGuard());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseGuard();});
  const touchSkills=$('touchSkills');
  let heldTouch=null;
  for(let i=0;i<4;i++){
    const b=node('button');b.type='button';b.dataset.touchSlot=String(i);
    b.append(node('span'));touchSkills.append(b);
  }
  function syncTouchSkills(){
    const slots=s.adv.slots;
    const attack=$('touchActions').querySelector('[data-touch-action="light"]');
    attack.classList.toggle('weapon-recovering',s.scene==='cave'&&s.adv.cooldowns.weapon>s.adv.clock);
    const silenced=s.scene==='cave'&&s.adv.silenceUntil>s.adv.clock;
    const magic=$('touchActions').querySelector('[data-touch-action="magic"]');
    magic.disabled=silenced;
    touchSkills.hidden=!slots.some(Boolean);
    for(const button of touchSkills.children){
      const i=Number(button.dataset.touchSlot),id=slots[i]||'';
      button.disabled=!id||silenced;
      if(button.dataset.skill===id)continue;
      button.dataset.skill=id;
      const name=AventuraDados.skills[id]?.name||'Vazio';
      button.firstChild.textContent=id?name:'—';
      button.querySelector('canvas')?.remove();
      if(id)button.append(IconesRoda.criar(id));
      button.setAttribute('aria-label','Habilidade '+(i+1)+' · '+name);
      button.title=id&&AventuraDados.skills[id].maxCharge?name+' · segure e solte':name;
    }
  }
  function cancelTouchSlot(){
    const held=heldTouch;heldTouch=null;
    if(!held)return;
    if(s?.adv?.chargingSkill===held.charge){s.adv.chargingSkill=null;persist();}
    if(held.button.hasPointerCapture(held.pointer))held.button.releasePointerCapture(held.pointer);
  }
  touchSkills.onpointerdown=ev=>{
    const button=ev.target.closest('[data-touch-slot]');
    if(!button||button.disabled||heldTouch||ev.button!==0||!playing||area||s.scene!=='cave')return;
    ev.preventDefault();
    const action='av:slot:'+button.dataset.touchSlot,previous=s.adv.chargingSkill;
    run(action);
    const charge=s.adv.chargingSkill;
    if(charge&&charge!==previous&&charge.id===button.dataset.skill){
      heldTouch={action,charge,button,pointer:ev.pointerId};button.setPointerCapture(ev.pointerId);
    }
  };
  touchSkills.onpointerup=ev=>{
    const held=heldTouch;if(!held||ev.pointerId!==held.pointer)return;
    heldTouch=null;
    if(playing&&!area&&s.scene==='cave'&&s.adv.chargingSkill===held.charge)run(held.action);
    if(held.button.hasPointerCapture(ev.pointerId))held.button.releasePointerCapture(ev.pointerId);
  };
  touchSkills.onpointercancel=touchSkills.onlostpointercapture=ev=>{
    if(heldTouch?.pointer===ev.pointerId)cancelTouchSlot();
  };
  touchSkills.onclick=ev=>{
    const button=ev.target.closest('[data-touch-slot]');
    if(ev.detail===0&&button&&!button.disabled&&playing&&!area&&s.scene==='cave')run('av:slot:'+button.dataset.touchSlot);
  };
  for(const event of ['blur','resize'])window.addEventListener(event,cancelTouchSlot);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelTouchSlot();});
  let heldShortcut=null;
  function cancelShortcut(){
    if(heldShortcut&&s?.adv?.chargingSkill===heldShortcut.charge){s.adv.chargingSkill=null;persist();}
    heldShortcut=null;
  }
  window.addEventListener('blur',cancelShortcut);
  window.addEventListener('blur',cancelarEntrada);
  window.addEventListener('wheel',()=>{ctrlSolo=null;},{passive:true});
  window.addEventListener('pointerdown',()=>{ctrlSolo=null;});
  document.addEventListener('visibilitychange',cancelarEntrada);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelShortcut();});
  window.addEventListener('keyup',ev=>{
    if(ev.key==='Control'){
      const dash=ctrlSolo===s&&playing&&!area&&s.scene==='cave'&&!s.adv.dead;
      ctrlSolo=null;
      if(dash)run('av:dash');
    }
    if(!heldShortcut||ev.code!==heldShortcut.code)return;
    const held=heldShortcut;heldShortcut=null;
    if(!playing||area||s.adv.chargingSkill!==held.charge)return;
    if(s.adv.clock-held.charge.start+1e-9>=held.minHold){ev.preventDefault();run(held.action);}
  });
  window.addEventListener('keydown',ev=>{
    if(ev.key!=='Control')ctrlSolo=null;
    else if(!ev.repeat&&playing&&!area&&s.scene==='cave'&&!ev.altKey&&!ev.metaKey&&!ev.shiftKey&&
      !ev.target.matches?.('input,textarea,select,[contenteditable]'))ctrlSolo=s;
    if(ev.altKey||ev.ctrlKey||ev.metaKey)return;
    if(ev.key==='Escape'&&area==='character'){
      const cancel=$('panelBody').querySelector('.prepared-change button');
      if(cancel){ev.preventDefault();cancel.click();return;}
    }
    if(ev.key==='Escape'){ev.preventDefault();if(area)back();else if(playing)open('menu');return;}
    if(area){
      if(ev.target.matches?.('video')&&ev.key!=='Tab')return;
      if(ev.key!=='Tab'&&ev.target.matches?.('input,textarea,select'))return;
      if(area==='decor'||area==='move'){
        const d={ArrowUp:['↑','n'],ArrowDown:['↓','s'],ArrowLeft:['←','w'],ArrowRight:['→','e']}[ev.key];
        let cmd=d?(area==='decor'?'v:decor:'+d[0]:'v:move:step:'+d[1]):null;
        if(area==='decor'&&ev.key.toLowerCase()==='r')cmd='v:decor:rotate';
        if(ev.key==='Enter'&&!ev.target.matches?.('button,a'))cmd=area==='decor'?'v:decor:place:'+PaisagismoRural.selection(s):Aldeia.actions(s,'move').find(a=>a.id.startsWith('v:move:confirm:'))?.id;
        if(cmd){ev.preventDefault();run(cmd);return;}
      }
      const focusable=[...$('shade').querySelectorAll(modalFields)].filter(el=>{
        if(el.disabled||!el.getClientRects().length)return false;
        // Um details fechado pode devolver retângulos para controles que não aceitam foco.
        for(let group=el.closest('details');group;group=group.parentElement?.closest('details')){
          if(!group.open&&!group.querySelector(':scope > summary')?.contains(el))return false;
        }
        return true;
      });
      const idx=focusable.indexOf(document.activeElement), k=ev.key.toLowerCase();
      if(conversation()&&/^[wasd]$/.test(k))return;
      const group=ev.target.closest?.('.pack,.bag-bindings,.choice-tiles,.prepared-belt,.bag-commands,.split-step');
      if(group&&['arrowleft','arrowright','arrowup','arrowdown','a','d','w','s'].includes(k)){
        const cells=focusable.filter(el=>group.contains(el)),at=cells.indexOf(ev.target);
        const columns=getComputedStyle(group).gridTemplateColumns.split(' ').length;
        const delta={a:-1,arrowleft:-1,d:1,arrowright:1,w:-columns,arrowup:-columns,s:columns,arrowdown:columns}[k];
        if(cells[at+delta]){ev.preventDefault();cells[at+delta].focus();return;}
      }
      if(ev.key==='Tab'||['w','s','arrowup','arrowdown'].includes(k)){
        ev.preventDefault();const step=ev.shiftKey||['w','arrowup'].includes(k)?-1:1;
        focusable[(idx+step+focusable.length)%focusable.length]?.focus();
      }else if(k==='e'){ev.preventDefault();document.activeElement?.click();}
      return;
    }
    if(!playing){
      if(document.querySelector('dialog[open]')||!$('boot-error').hidden)return;
      const key=ev.key.toLowerCase(),active=document.activeElement;
      const direction={arrowdown:'down',arrowup:'up',arrowleft:'left',arrowright:'right',s:'down',w:'up',a:'left',d:'right'}[key];
      if(direction){
        if(active.tagName==='SELECT'&&['left','right'].includes(direction))return;
        ev.preventDefault();
        const choices=[...$('title').querySelectorAll('button:not([hidden]):enabled,select:enabled')];
        FocoControle.proximoTitulo(choices,active,direction)?.focus();
      }else if(['enter',' ','e'].includes(key)&&active.tagName!=='SELECT'){
        ev.preventDefault();
        if(!ev.repeat)($('title').contains(active)?active:$('start')).click();
      }
      return;
    }
    if(ev.repeat)return;
    if(s.adv?.dead){open('corpse');return;}
    const k=ev.key.toLowerCase(),tool=dock.find(([key])=>key.toLowerCase()===k);
    if(tool){ev.preventDefault();open(tool[1]);return;}
    if(k==='l'){open('character');return;}
    if(k==='h'){run('pack:food');return;}
    if(k==='f' && s.scene==='cave'){run('av:magic');return;}
    if(k==='g'&&s.scene==='cave'){ev.preventDefault();run('av:breathe');return;}
    if(['1','2','3','4'].includes(k)){
      ev.preventDefault();
      const slot=Number(k)-1,action='av:slot:'+slot,prior=s.adv.chargingSkill;
      run(action);
      const charge=s.adv.chargingSkill;
      if(charge&&charge!==prior&&charge.id===s.adv.slots[slot]){
        heldShortcut={code:ev.code,action,charge,minHold:AventuraDados.skills[charge.id].minHold};
      }
      return;
    }
    if(s.scene==='cave'){
      const id={x:'av:light',q:'av:heavy',' ':'av:dodge',shift:'av:block','1':'av:slot:0','2':'av:slot:1','3':'av:slot:2','4':'av:slot:3'}[k];
      if(id){ev.preventDefault();if(id!=='av:block'||guardInput===null)run(id,id==='av:block'?ev.code:null);}
    }
  });
  RodasCombate.montar({prepare:i=>{editingSlot=i;preparedAction='';open('character','battle')},state:()=>s,enabled:()=>playing&&!area&&s?.scene==='cave'&&!s.adv.dead,run,open,toast,bagIcon});
  controls=globalThis.ControlesCampanha?.mount({state:()=>s,playing:()=>playing,area:()=>area,conversation,run,open,back,toast,world,releaseGuard,bagIcon,resetStick,persist,adaptTouch});
  window.addEventListener('pagehide',persist);document.addEventListener('visibilitychange',()=>{lastTick=performance.now();if(document.hidden)persist();});
  let lastInterfaceTick=performance.now();
  setInterval(()=>{
    const now=performance.now(),dt=Math.min(.5,(now-lastTick)/1000);
    if(!playing||document.hidden)return;
    if(s.scene!=='cave'&&dt<.14)return;
    lastTick=now;
    const interfaceDelta=Math.min(.5,(now-lastInterfaceTick)/1000);
    const refreshInterface=now-lastInterfaceTick>=140;
    if(refreshInterface)lastInterfaceTick=now;
    if((!area||area==='battle')&&!s.adv.dead){
      if(s.village.fountainVisit){open('fountainVisit');return;}
      if(Continuidade.current(s)){open('continuity');return;}
    }
    if(!area||area==='water'&&s.village?.lure?.end>Date.now()){saveTimer+=dt;
      NoitesNyx.tick(s,dt);
      const report=E.relogio(s,dt,relaxedClock);
      if(report!==undefined){if(report)toast(report,5500);updateHud();}
      if(saveTimer>=4){persist();saveTimer=0;}
    }
    if(!area||area==='battle'){
      const alive=s.hp>0&&!s.adv.dead;
      const previousMana=s.mana,previousEnergy=Math.floor(s.energy);
      const msg=Aventura.tick(s,dt);
      const ataque=!area&&filaAtaque.liberar(s);
      if(ataque)run(ataque);
      if(refreshInterface||msg)Mochila.sync(s,true);
      if(s.hp<=0||s.adv.dead){if(alive)persist();open('corpse');}
      if(refreshInterface||msg||previousMana!==s.mana||previousEnergy!==Math.floor(s.energy))updateHud();
      else if(s.scene==='cave'&&s.adv.cooldowns.weapon<=s.adv.clock){
        $('touchActions').querySelector('.weapon-recovering')?.classList.remove('weapon-recovering');
      }
    }
    if(!refreshInterface)return;
    if(area==='battle'&&!s.adv.dead){
      const body=$('panelBody');
      if(body.dataset.battleActions!==JSON.stringify(Aventura.actions(s,'battle')))refresh();
    }else if((area==='workshop'||area==='pocket')&&$('panelBody').querySelector('.craft-book')){
      for(const control of $('panelBody').querySelectorAll('[data-craft-job]'))updateCraftJob(control);
    }else if(['water','workshop','pocket','battle'].includes(area)){
      $('panelBody').querySelector('.fishing-window')?.update();
      // Mantém foco e ações disponíveis enquanto as janelas de pesca e recargas avançam.
      const old=$('panelBody').querySelectorAll('.action'),isFocused=[...old].indexOf(document.activeElement);
      const dynamic=all().flatMap(g=>g.actions(s,area)||[]);
      if(dynamic.length!==old.length-1||dynamic.some((a,i)=>old[i]?.dataset.actionText!==a.label+(a.disabled||a.detail||''))){
        refresh();if(isFocused>=0)$('panelBody').querySelectorAll('.action')[isFocused]?.focus({preventScroll:true});
      }
    }
    Som.tick(s);
  },33);
  window.addEventListener('vaalara:idioma',()=>{
    if(playing)updateHud();else updateTitleSave();
    if(area)refresh();
    if(area==='system')$('settings-language')?.focus();
  });
  title();
  document.documentElement.dataset.jogoPronto='1';
})();
