// Documentos materiais. Cada folha permanece disponível depois da descoberta.
(()=>{
  'use strict';
  function arc(){
    return globalThis.Idioma?.atual()==='en'
      ?'“Let the living answer the call.” In Vel-Karaum, Cindar taught me to wait for a reply. The Arch of Bromécia replays the call. Only Anya’s water sustains the return.'
      :'“A quem chama, respondam os vivos.” Em Vel-Karaum, Cindar me ensinou a esperar a resposta. O Arco de Bromécia repete o chamado. Só a água de Anya sustenta o retorno.';
  }
  function pages(s,area){
    const a=s.adv,v=s.village,c=v.continuity||{},f=v.flags,rows=[];
    const has=k=>a?.fragments?.includes(k);
    function page(id,title,body){rows.push({id,title,body});}
    const archive=s.scene==='interior'&&area==='interior'&&s.house==='House_Archive';
    if(archive){
      page('map','Mapa de Dornécia','Na dobra do mapa de Vaalara, a estrada da serra termina em Cindar’s Hope. Por baixo da praça, outra mão desenhou ruas que já não veem o sol.');
      if(c.translation)page('gate','Decalque do Portão','Dois desenhos sobrepostos. No primeiro, os arcos estelares de Elyndor ligam lugares. No outro, Bromécia instalou canais de mana nas ruínas. A tinta atravessou a folha.');
      if(c.rite)page('stone','Duas amostras de pedra','A pedra de meteoro estabilizada sustenta a passagem. A amostra recolhida no rito drena Água Viva. Mesmo peso, lacres diferentes. Ozzra circulou a diferença três vezes.');
      if(c.response)page('test','Notas do barbante','A cantiga falha sempre na mesma nota. Ao mudar a conta do feijão, Dário mudou a resposta. Uma cópia guarda a fala. A pessoa pode escolher outra.');
      if(c.inscription)page('arc','A inscrição inteira',arc());
      if(c.book)page('minutes','Ata da vistoria',c.book==='sealed'?'A cera, a nota e a chave estão descritas. Tovin assinou cada lacre. As declarações das famílias permanecem fechadas.':'O registro marca a leitura pública e os pedidos de silêncio. A fé de Tibbet não consta entre as provas.');
    }
    if(area==='interior'&&s.scene==='interior'&&s.house==='House_Temple'&&c.margin){
      page('basin','Marcas na segunda bacia','Uma única ranhura funda liga as bacias. As marcas rasas são dos companheiros que combinaram o resgate antes da partida. Uma aliança de casamento não deixa essa marca.');
      if(has('life'))page('names','Margem da Litania','“Uma voz guardada pode dizer meu nome. Não pode voltar no meu lugar.” Uma linha de água passa pelos nomes, sem apagar nenhum.');
    }
    const moon=globalThis.CicloLunar.event(s.day);
    const outside=area==='shrine'&&['town','farm'].includes(s.scene)&&s.hour>=18;
    function observe(key,title,live,copy){
      if(outside&&(key===moon||moon==='convergencia')&&a.ending!=='seal')page(key,title,live);
      else if(archive&&(f['read_'+key]||has('memory')))page(key,'Caderno · '+title,copy);
    }
    if(c.margin){
      observe('alihana','Alihana','Você muda a caneca de mão. O reflexo na margem acompanha o gesto antes que a água pare de tremer.','Dois esboços da margem. A caneca mudou de mão. A figura acompanhou o gesto.');
      observe('senya','Senya','O mesmo verso começa duas vezes. Ao tapar uma bacia, você ouve uma inspiração só.','Duas linhas de respiração, anotadas em ensaios diferentes. Uma começa antes de a outra terminar.');
      observe('nyx','Nyx','Você interrompe as três pancadas na segunda. De baixo vem a terceira, no tempo de ontem.','Duas batidas feitas à mão. A terceira veio do fundo. A anotação termina com uma pergunta. “Quem guardou o ritmo?”');
    }
    return rows;
  }
  function offer(s,area,opt){
    if(!['interior','shrine'].includes(area))return;
    const v=s.village,all=pages(s,area);
    if(!all.length)return;
    const selected=all.findIndex(p=>p.id===v.daily.recordPage);
    const page=all[selected<0?Math.max(0,all.findIndex(p=>!v.flags['read_'+p.id])):(selected+1)%all.length];
    if(all.length===1&&selected===0)return;
    opt(area+':record:'+page.id,page.title,v.flags['read_'+page.id]?'Reler':'Examinar','',()=>{
      v.flags['read_'+page.id]=true;
      v.daily.recordPage=page.id;
      return page.body;
    });
  }
  function info(s,area){
    if(!s.village.daily.recordPage)return [];
    const page=pages(s,area).find(p=>p.id===s.village.daily.recordPage);
    return page?[page.title+' · '+page.body]:[];
  }
  const api={offer,info,arc};
  globalThis.RegistrosVaalara=api;
  if(typeof module!=='undefined')module.exports=api;
})();
