// N5. A decisão fica em adv.ending. O registro guarda somente atos posteriores.
(()=>{
  'use strict';
  const choices={dario:['farm','orlan'],sale:['refuse','alloy'],watch:['fence','leave']};
  const one=['letter','council','house','dragon','report'];
  const saved=(s)=>s.village?.epilogue;
  const alive=v=>!v.flags.liora_morta&&v.rescue?.lost!=='npc_liora';
  function valid(p,s){
    if(!p||typeof p!=='object'||Array.isArray(p)||!['protect','seal','use'].includes(s.adv?.ending))return false;
    const end=s.adv.ending;
    if(!Number.isSafeInteger(p.day)||p.day<1||p.day>s.day)return false;
    return Object.entries(p).every(([k,x])=>{
      if(['sale','permit','refusal','played'].includes(k)&&end!=='use')return false;
      if(['watch','warned','report','raid'].includes(k)&&end!=='seal')return false;
      if(k==='seeds'&&end!=='protect')return false;
      if(k==='sale'&&x==='sold')return true;
      if(Object.hasOwn(choices,k))return choices[k].includes(x);
      if(one.includes(k))return x==='next';
      if(k==='permit')return ['once','withdrawn','spent'].includes(x);
      if(k==='refusal')return x===true;
      if(k==='raid')return ['safe','trampled','tracks'].includes(x);
      return ['day','warned','seeds','played'].includes(k)&&Number.isSafeInteger(x)&&x>=p.day&&x<=s.day;
    });
  }
  function current(s){
    const v=s.village,a=s.adv,p=saved(s),c=v.continuity;
    if(!p||a.dead)return;
    const page=(id,title,who,line,...labels)=>({id,title,who,line,options:(choices[id]||['next']).map((k,i)=>[k,labels[i]||'Continuar'])});
    const seal=a.ending==='seal',protect=a.ending==='protect';
    if(s.day>p.day&&s.hour>=6){
      if(!p.letter)return v.flags.pip_morto||v.rescue?.pip===false
        ?page('letter','O envelope','gruta','O Pip dobrava papel até caber no bolso mais miúdo. Guardei a folha dele aqui dentro. A carta do seu tio ficou seca.')
        :page('letter','Duas cartas','pip','Dobrei essa aqui quatro vezes! Calma, é a cópia. A de verdade tá seca, debaixo do prato de Dário.');
      if(!p.council){
        if(protect)return page('council','A primeira escala','mara','Cada casa fica com uma chave por vez. Deixei sementes na Fonte pra você. A água da praça já chega ao primeiro canteiro seco da horta.');
        if(seal)return page('council','A praça canta de memória',alive(v)?'liora':'gruta',
          (alive(v)?'Mara esqueceu o segundo verso. Cantei baixinho até ela pegar.':'Mara começou sozinha. Puxei uma cadeira e cantei a parte que aprendi com Liora.')+' O Arco ficou quieto. A gente lembra.');
        return page('council','O livro das autorizações','mara','O regulador já leva água a dois canteiros por manhã. Aqui se assina uma escuta por vez. Quem assinou pode riscar o nome antes de você ouvir.');
      }
      if(!seal&&!protect&&!p.sale)return page('sale','Primeira encomenda','mara',
        'Um comprador quer a voz da cantora. Não tem licença. Posso devolver o pedido ou oferecer uma barra de liga por 80 moedas. A venda só acontece se você entregar a barra na Fonte.',
        'Devolver o pedido','Oferecer só a liga');
      if(!p.dario)return page('dario','Uma chave sobre a mesa','',
        'Dário gira a chave entre os dedos. “Orlan arrumou um quarto pra mim. Posso ficar lá. Se quiser companhia na fazenda, sei consertar aquela bica.”',
        'Convidar Dário para a fazenda','Deixar o quarto com Orlan');
      if(!p.house)return page('house',p.dario==='farm'?'A bica da fazenda':'O quarto de Orlan','orlan',
        (p.dario==='farm'?'Ele levou as ferramentas. Disse que pergunta antes de mexer em qualquer coisa.':'Arrumei a cama perto da janela. Ele vai ficar aqui. Não precisa acertar tudo hoje.')+
        (protect?' O livro de Iria está circulando. Deixei em branco o que ela não chegou a escrever.':'')+
        (c.book==='sealed'?' Os relatos íntimos continuam fechados.':' A ata da Câmara continua disponível.')+
        (c.escort==='guard'?' Alaric trouxe o padre de volta à guarda.':' Corvus continua sob guarda.'));
      if(seal&&p.raid&&!p.report)return page('report','Rastro na cerca','hund',
        {safe:'A cerca aguentou. As pegadas viram pro mato antes da horta.',trampled:'Atravessaram um canteiro. A planta ficou em pé, mas o sulco secou. Uma rega resolve.',tracks:'Encontrei pegadas no barro. Não atingiram nenhuma planta.'}[p.raid]);
      if(seal&&!p.watch&&(!p.warned||s.day>=p.warned+7))return page('watch','Ronda da fazenda','hund',
        'O selo desviou os bichos pro vale. Chegam na próxima madrugada. Posso cercar a horta agora por duas madeiras. Sem a cerca, um canteiro pode precisar de outra rega.',
        'Reforçar a cerca · 2 madeiras','Deixar a passagem livre');
    }
    if(a.branchDone&&!p.dragon)return page('dragon','Ithryndor','nymiriano',
      protect?'Ele pousou a garra ao lado das chaves. A primeira vigília é dele.':seal?'Ele baixou a cabeça no fim do duelo. A passagem continua selada. A água ainda sabe trazer você de volta.':'Quatro desafios. No quinto fôlego, ele recuou. O filão ficou aberto. A cada extração, olhe a marca que a pedra deixa.');
  }
  function answer(s,id,key){
    const page=current(s),p=saved(s);
    if(!page||page.id!==id||!page.options.some(([k])=>k===key))return false;
    if(id==='watch'){
      if(key==='fence'){
        if(!(s.bag.item_material_wood>=2))return false;
        s.bag.item_material_wood-=2;
        if(!s.bag.item_material_wood)delete s.bag.item_material_wood;
        globalThis.Procedencia?.changed(s.bag,'item_material_wood');
      }
      p.warned=s.day;delete p.raid;delete p.report;
    }
    p[id]=key;return true;
  }
  function dawn(s){
    const p=saved(s);if(!p)return;
    const v=s.village;
    if(p.permit==='once')p.permit='withdrawn';
    if(s.adv.ending==='seal'){
      if(!p.watch||s.day<=p.warned)return;
      const plot=v.plots.find(x=>x.seed&&x.zone!=='greenhouse'&&x.watered);
      p.raid=p.watch==='fence'?'safe':plot?'trampled':'tracks';
      if(p.raid==='trampled')plot.watered=false;
      delete p.watch;
    }else{
      let left=s.adv.ending==='protect'?1:2;
      for(const plot of v.plots)if(plot.seed&&!plot.watered&&plot.zone!=='greenhouse'){
        plot.watered=true;if(!--left)break;
      }
    }
  }
  function residents(s,area,id,opt){
    const v=s.village,p=saved(s);if(!p?.house)return;
    const offer=(key,title,detail,run)=>opt(area+':say:after_'+key,title,detail,'',run);
    if(id==='npc_orlan')offer('dario','Perguntar por Dário','A chave e o quarto',()=>p.dario==='farm'?'Levei o almoço dele à fazenda. A bica já não pinga.':'Ainda dorme com a janela aberta. Deixo o café no corredor.');
    if(s.adv.ending!=='use')return;
    if(id==='npc_liora'&&alive(v)&&!p.refusal)offer('song','Perguntar pela gravação','Liora decide se quer registrar a voz.',()=>{
      p.refusal=true;return '“Pode escrever. Minha voz não está à venda. Quer ouvir? Aparece na taverna.” Liora assina a recusa.';
    });
    if(id==='npc_mara'&&p.permit!=='once'&&p.played!==s.day)offer('permit','Pedir a leitura da pauta','Somente a abertura de hoje, até a meia-noite.',()=>{
      p.permit='once';return '“Autorizo uma escuta da abertura da sessão. Só a minha fala. Nada de copiar os depoimentos.”';
    });
  }
  function shrine(s,opt,add){
    const p=saved(s);if(!p?.house)return;
    const room=id=>globalThis.Mochila?.roomFor(s,id)??Infinity;
    if(s.adv.ending==='protect'){
      const seed='item_seed_wheat';
      opt('seeds','Sementes da praça','Mara separou duas sementes de trigo por semana.',s.day<(p.seeds||-7)+7?'Aguarde a próxima distribuição.':room(seed)<2?'Libere espaço na mochila.':'',()=>{
        p.seeds=s.day;add(s.bag,seed,2);return 'Duas sementes de trigo da horta comunitária.';
      });
    }
    if(s.adv.ending!=='use')return;
    if(p.sale==='alloy'){
      const alloy='item_material_bromecian_alloy';
      opt('sell','Entregar uma liga · 80 moedas','A encomenda não inclui gravações.',s.bag[alloy]?'':'Traga uma barra de liga.',()=>{
        add(s.bag,alloy,-1);s.gold+=80;p.sale='sold';return 'Mara entrega a barra e arquiva o recibo. Nenhuma voz foi cedida.';
      });
    }
    if(p.permit==='once'){
      opt('listen','Ouvir a abertura da Câmara','Mara · autorização para uma escuta','',()=>{
        p.permit='spent';p.played=s.day;return '“Declaro aberta a sessão. Cada pessoa aqui pode retirar a própria palavra.” A gravação termina.';
      });
      opt('withdraw','Cancelar a escuta','Devolver a autorização sem ouvir.','',()=>{
        p.permit='withdrawn';return 'Mara risca a linha. A cópia fica fechada.';
      });
    }
  }
  function status(s){
    const p=saved(s);if(!p?.house)return [];
    const lines=[p.dario==='farm'?'Dário · junto ao poço da fazenda pela manhã.':'Dário · hospedado com Orlan.'];
    if(s.adv.ending==='seal')lines.push(p.watch==='fence'?'Ronda de hoje · cerca reforçada.':p.watch==='leave'?'Ronda de hoje · passagem aberta.':'O Arco está fechado. A próxima ronda será anunciada por Hund.');
    if(s.adv.ending==='use'){
      lines.push('Exposição à corrupção · '+(s.adv.corruption||0));
      if(p.refusal)lines.push('Liora · escuta recusada.');
      lines.push(({once:'Mara · uma leitura até meia-noite.',spent:'Mara · autorização utilizada.',withdrawn:'Mara · autorização encerrada.'})[p.permit]||'Para ouvir a abertura, peça autorização a Mara.');
    }
    return lines;
  }
  const api={valid,current,answer,dawn,residents,shrine,status};
  globalThis.Epilogo=api;
  if(typeof module!=='undefined')module.exports=api;
})();
