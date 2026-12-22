// Histórico por morador. A prévia consulta a mesma seleção, sem registrar a conversa.
(()=>{
  'use strict';
  const turn=globalThis.ViradaBrasa||require('./virada-brasa');
  const rows={...(globalThis.CotidianoPraca||require('./cotidiano-praca')),
    ...(globalThis.CotidianoOficios||require('./cotidiano-oficios')),
    ...(globalThis.CotidianoCidade||require('./cotidiano-cidade'))};
  const links=globalThis.RelacoesMoradores||require('./relacoes-moradores');
  const stages=['mq_act1_05_fragmento_da_agua','mq_act2_05_fragment_of_memory','mq_act3_05_fragment_of_life'];
  // Cada história começa em base1. Não antecipar a resposta no mesmo dia.
  const follow={
    npc_pip:[
      ['Lembra do cachorro da rota? Hoje ele trouxe uma meia na boca. Primeira entrega dele!','Remember the dog on my route? Today he brought a sock. His first delivery!'],
      ['Achei o dono da meia. O carteiro de quatro patas recebeu em casca de queijo.','Found the sock’s owner. Our four-legged postman got paid in cheese rind.']],
    npc_sylveth:[
      ['No vaso de mato ganhou uma florzinha azul. Ia arrancar o resto, mas tem outra vindo.','A little blue flower won the weed pot. I nearly pulled the rest out, but another is coming.'],
      ['Deixei as duas azuis darem semente. Agora tenho um vaso de mato e seis de esperança.','I let both blue flowers go to seed. Now I have one pot of weeds and six of hope.']],
    npc_dagna:[
      ['Costurei o fundo do bolso até o joelho. Agora cabe a coleção inteira.','I sewed the pocket down to my knee. The whole collection fits now.'],
      ['Tirei metade das pedras do bolso. Tava andando em círculo.','Took half the stones out of my pocket. I was walking in circles.']],
    npc_gruta:[
      ['Descobri quanto é pouco alho. É o que cabe na mão de quem pede.','Figured out how much a little garlic is. A handful, measured by whoever asks.'],
      ['O freguês do alho voltou com as duas mãos em concha. Tá aprendendo.','That garlic customer came back with both hands cupped. Learning fast.']],
    npc_renko:[
      ['Vendi a última maçã. Fiquei com a caixa. Acho que o sujeito queria mesmo era a madeira.','Sold the last apple. Kept the crate. I think he really wanted the wood.'],
      ['Olha o banquinho novo. Era a caixa da maçã. Quer sentar? A primeira vez é de graça.','See the new stool? Used to be the apple crate. Have a seat. First time’s free.']],
    npc_liora:[
      ['Lubrificaram a roda da minha valsa. Passei a manhã tentando lembrar como ela rangia.','They oiled my waltz wheel. I spent the morning trying to remember the squeak.'],
      ['Achei a nota que faltava na valsa. É só abrir a porta devagarinho… ouviu?','Found the missing note in my waltz. Just open the door slowly… hear it?']]
  };
  const moon={
    npc_yael:[
      ['Depois das seis, procura o espelho de Alihana no lago. Se levar uma luz, cobre com a mão.','After six, look for Alihana’s mirror on the lake. Shade your light with your hand.'],
      ['Sob Senya, olha a cor das folhas antes de colher. Uma vez quase deixei uma abóbora rubra pra trás.','Under Senya, check the leaves before harvest. I nearly missed a crimson pumpkin once.'],
      ['Já vou abrir a banca. Confere as proteções da fazenda antes de vir, tá? Nyx não espera.','I’m opening my stall. Check the farm wards before coming, will you? Nyx won’t wait.'],
      ['Última feira. Guarda uma especialidade da fazenda pra vender hoje, que estão pagando bem.','Last fair. Keep a farm specialty to sell today. Prices are good.']],
    npc_maelor:[
      ['Depois das seis, olha no lago. Alihana deixa um espelho lá e ninguém precisa segurar.','Look in the lake after six. Alihana leaves a mirror there. Nobody has to hold it.'],
      ['Lua vermelha, abóbora rubra. Às vezes a terra copia o céu. Dá uma olhada na horta.','Red moon, crimson pumpkin. Sometimes the earth copies the sky. Check the garden.'],
      ['Primeiro as proteções da fazenda. Depois as lanternas da banca de Yael. Nessa ordem, por favor.','Farm wards first. Then the lanterns at Yael’s stall. In that order, please.'],
      ['Última feira da estação. Hoje até eu pago mais por uma especialidade daqui.','Last fair of the season. Even I pay extra for local specialties today.']],
    npc_sylveth:[
      ['Vou terminar a rega antes das seis. Quero ver o espelho de Alihana no lago.','I’ll finish watering before six. I want to see Alihana’s mirror on the lake.'],
      ['Vira as folhas com cuidado. Sob Senya pode ter uma abóbora rubra escondida ali.','Lift the leaves gently. Under Senya there might be a crimson pumpkin hiding there.'],
      ['Antes de ir à banca de Yael, confere as proteções da fazenda. Eu já dei duas voltas na horta.','Check your farm wards before going to Yael’s stall. I’ve walked my garden twice already.'],
      ['Separei o melhor da colheita pra última feira. As especialidades valem mais hoje.','Saved my best crops for the last fair. Specialties fetch more today.']],
    npc_renko:[
      ['Espelho de Alihana, no lago depois das seis. Entrada franca. Já me perguntaram três vezes.','Alihana’s mirror, at the lake after six. Free admission. Three people asked already.'],
      ['Antes de vender a colheita, confere a cor. Senya já me rendeu uma abóbora rubra.','Check the color before selling your crops. Senya once got me a crimson pumpkin.'],
      ['Vai à banca de Yael? Confere as proteções da fazenda primeiro. Prejuízo sai caro.','Off to Yael’s stall? Check the farm wards first. Losses are costly.'],
      ['Última feira! Hoje pago mais pelas especialidades daqui. Aproveita antes que eu faça as contas.','Last fair! I pay extra for local specialties today. Hurry before I do the math.']]
  };
  function lunarLine(id,event){
    return moon[id]?.[['alihana','senya','nyx','convergencia'].indexOf(event)]?.[globalThis.Idioma?.atual()==='en'?1:0];
  }
  function remember(s,id,key){
    const v=s.village;
    v.smallTalk??={};
    const seen=v.smallTalk[id]?.seen||{};
    seen[key]=s.day;
    v.smallTalk[id]={day:s.day,key,seen};
  }
  function milestone(s,id,talking=false){
    const v=s.village,h=v.smallTalk?.[id];
    if(h?.seen?.turn&&!(v.node==='turn_'+id&&h.day===s.day))return;
    const pair=turn.milestone(s,id);
    if(!pair)return;
    if(talking){
      remember(s,id,'turn');
      v.node='turn_'+id;
    }
    return pair[globalThis.Idioma?.atual()==='en'?1:0];
  }
  function pick(s,id,talking,D,festival,social){
    const v=s.village,r=rows[id];
    if(!r)return null;
    const h=v.smallTalk?.[id],seen=h?.seen||{},lang=globalThis.Idioma?.atual()==='en'?1:0;
    const phase=stages.reduce((p,q,i)=>v.quests[q]?.done?i+1:p,0);
    const priorPoints=(v.friend[id]||0)-(v.daily['talk'+id]?1:0);
    const first=!h&&priorPoints<=0;
    const pool=[];
    function add(key,text,priority=0,once=false){
      const last=seen[key]||0;
      if(!text||once&&last&&!(h.day===s.day&&h.key===key))return;
      pool.push({key,text:typeof text==='string'?text:text[lang],priority,last});
    }
    if(!first){
      const guidance=turn.advice(s,id);
      if(guidance)add(s.adv?.carried?.includes('water')?'carried':'advice',guidance,5,true);
      if(s.day>=22&&s.day<=35)add(s.day<=28?'sowing':'ember',turn.seasonal(s,id,social,links),3.5,true);
      if(phase<=1&&s.adv?.fragments?.includes('water')&&!v.quests.mq_act2_01_records_of_silver?.done)
        add('phase1',r.water,4.5,true);
    }
    const flags={...v.flags,flag_main_arrival:!!v.quests.mq_act1_01_fonte_adormecida?.done&&!phase};
    if(phase)flags['flag_main_post_act'+phase]=true;
    for(const [i,[line,need,block,fest,partner]] of (D.contextLines[id]||[]).entries()){
      if(!turn.allowContext(s,id,need))continue;
      if(need&&!flags[need]||block&&flags[block]||fest&&!festival||partner&&!(v.romance[id]?.stage>=2))continue;
      if(/\bPip\b/.test(line)&&social.absent(v,'npc_pip')||/\bLiora\b/.test(line)&&social.absent(v,'npc_liora'))continue;
      const choice=need&&!need.startsWith('flag_main_')&&!need.startsWith('service_');
      const intro=!choice&&!fest&&!partner&&!need?.startsWith('flag_main_post');
      const current=h?.day===s.day&&h.key==='context'+i;
      if(intro&&(phase||!first&&!current||id==='npc_maelor'&&v.quests.mq_act1_02_registros_perdidos?.spoken))continue;
      const seat=id==='npc_pip'&&need==='flag_main_post_act1'&&(s.adv?.run>1||v.flags.pipPerguntouFila);
      add('context'+i,seat?['Guardei um lugar pra você na beira da água. Vai que precisa.','I’m saving you a seat by the water. Just in case.']:line,choice?6:fest?4:5,true);
    }
    if(id==='npc_dagna'&&flags.service_unlock_dagna_vein_map)
      add('map',['Trouxe o mapa? Estende ele aqui no carrinho. Te mostro onde ainda tem minério.','Got the map? Spread it on the cart. I’ll show you where there’s still ore.'],6,true);
    for(const [key,line] of Object.entries(r.choices||{})){
      const [quest,choice]=key.split(':'),log=v.chainLog[quest];
      if(log?.done&&log.choice===choice)add(key,line,3,true);
    }
    if(first||h?.day===s.day&&h.key==='hello')add('hello',D.dialogues[id]?.node_greeting?.text||D.people[id]?.hello,2,true);
    if(phase&&!pool.some(x=>x.key==='phase'+phase))add('phase'+phase,r[['','water','memory','life'][phase]],1);
    if(['Chuva','Tempestade'].includes(v.weather))add('rain',r.rain);
    if(s.hour>=18)add('late',r.late);
    if(priorPoints>=10&&!social.strained(v,id))add('close',r.close);
    if(s.hour<10)add('dawn',r.dawn);
    const [peer,...line]=r.peer||[];
    if(peer&&v.friend[peer]>0&&!social.absent(v,peer)&&(peer!=='npc_nymiriano'||phase===3)&&
      (links.sente(id,peer).length||links.sente(peer,id).length))add('peer',line);
    follow[id]?.forEach((line,i)=>{
      const prior=seen[i?'follow0':'base1'];
      if(prior&&s.day-prior>=2&&!social.strained(v,id))add('follow'+i,line,1,true);
    });
    r.base.forEach((line,i)=>add('base'+i,line));
    const today=h?.day===s.day&&pool.find(x=>x.key===h.key);
    const fresh=pool.find(x=>!x.last&&x.priority>=5);
    const best=today&&(!fresh||today.priority>=fresh.priority)?today:
      pool.sort((a,b)=>a.last-b.last||b.priority-a.priority)[0];
    if(talking)remember(s,id,best.key);
    return best.text;
  }
  function valid(history,day){
    return !!history&&typeof history==='object'&&!Array.isArray(history)&&Object.entries(history).every(([id,h])=>
      Object.hasOwn(rows,id)&&h&&Number.isSafeInteger(h.day)&&h.day<=day&&typeof h.key==='string'&&
      h.seen&&!Array.isArray(h.seen)&&h.seen[h.key]===h.day&&Object.keys(h.seen).length<=64&&
      Object.entries(h.seen).every(([key,d])=>/^[a-z][a-z0-9_:]{0,63}$/.test(key)&&Number.isSafeInteger(d)&&d>0&&d<=h.day));
  }
  const api={pick,valid,rows,lunarLine,milestone};
  globalThis.Cotidiano=api;
  if(typeof module!=='undefined')module.exports=api;
})();
