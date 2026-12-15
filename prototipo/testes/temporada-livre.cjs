'use strict';

// Mesmo roteiro de mercado, cultivo e remessa da temporada v3. O navegador
// recebe as duas funções por valor, sem ler nem alterar os slots de campanha.
module.exports=function temporadaLivre(temporada,rota='base',dias=28){
  const routes={
    base:[],quatorze:[],intensivo:[],barn:['barn'],expansion:['expansion'],greenhouse:['greenhouse'],
    norte:['expansion'],externo:[],racao:['expansion','barn'],pasto:['expansion','barn'],clareiras:['expansion','barn'],
    madeira:[],mudas:[]
  };
  if(!Object.hasOwn(routes,rota))throw Error('Rota livre desconhecida.');
  const wood='item_material_wood',feed='item_animal_feed';
  const arvores=[[413,492],[482,490],[365,449]],novas=[[672,288],[608,528],[768,528]];
  const resumo={capim:0,racoes:0,cortes:0,madeiraEnviada:0,madeirasCerca:0,parcelas:0};
  function antes(s,row,act){
    const v=s.village;
    function land(tool,x,y){
      s.x=x/1500;s.y=(y+30)/1000;
      const q=TerrenoLivre.preview(s,tool,x,y);
      if(q.reason)throw Error([rota,s.day,tool,x,y,q.reason].join(' '));
      const energy=s.energy,before=s.bag[wood]||0;
      const result=act('land:'+tool+':'+x+':'+y,tool==='sapling'?'mudas':null);
      if(energy-s.energy!==q.energy)throw Error('Vigor divergente '+result);
      if(tool==='axe'){
        if(s.bag[wood]!==before+4)throw Error(result);
        resumo.cortes++;
      }
      if(tool==='fence')resumo.madeirasCerca+=before-(s.bag[wood]||0);
    }
    if((rota==='intensivo'&&s.day<=6)||(rota==='quatorze'&&s.day<=2)){
      const x=[608,640,672,704,800,832][s.day-1];
      for(const y of [x===832?360:288,336])land('hoe',x,y);
      while(v.index!==0)act('plots:next');
    }
    if((rota==='norte'||rota==='externo')&&s.day===11){
      // Oito parcelas novas na mesma manhã, com e sem a compra da faixa.
      if(rota==='norte')for(const x of [224,256,288,320])land('hoe',x,504);
      else for(const x of [608,640,672,704])for(const y of [288,336])land('hoe',x,y);
      while(v.index!==0)act('plots:next');
    }
    if(rota==='pasto'||rota==='clareiras'){
      if(s.day===1)for(const x of [224,352])land('grass',x,624);
      if(rota==='pasto'&&v.homesBuilt.includes('expansion')&&!v.paddock.cells.length){
        for(const point of arvores)land('axe',...point);
        for(const y of [528,504])for(const x of [256,288,320]){
          if((s.bag[wood]||0)<3)act('forest:wood');
          land('fence',x,y);land('grass',x,y);
        }
      }
    }
    if(rota==='madeira'||rota==='mudas'){
      if(s.day===1&&rota==='mudas')for(const point of novas)land('sapling',...point);
      if((s.day-1)%7===0){
        for(const point of arvores)land('axe',...point);
        if(s.day>1&&rota==='mudas')for(const point of novas)land('axe',...point);
        const n=s.bag[wood],q=Aldeia.shipmentQuote(s,wood,n);
        act('shipping:put:'+wood+':'+n+':'+q.token);
        if(s.bag[wood])throw Error('Falha ao enviar madeira.');
        resumo.madeiraEnviada+=n;
      }
    }
  }
  function observar(s,row){
    resumo.capim+=s.village.paddock?.served.length||0;
    resumo.racoes+=row.acoes.filter(id=>id.startsWith('v:animals:feed:')).length;
    resumo.parcelas=s.village.plots.length;
    resumo.estoqueRacao=s.bag[feed]||0;
  }
  const r=temporada({rota:'barn',dias,projetos:routes[rota],antes,observar,pasto:Pastagem.covered});
  resumo.liquido=r.ouro-r.diario[0].abertura;
  resumo.porDia=resumo.liquido/dias;
  resumo.porVigor=resumo.liquido/r.totais.vigor;
  return {...r,rota,resumo};
};

if(require.main===module){
  for(const mod of ['aldeia','mochila','aventura','marcas','estado','pastagem','fazenda-visual','arvores-rurais','terreno-livre'])require('../'+mod);
  const [rota='base',dias='28']=process.argv.slice(2);
  console.log(JSON.stringify(module.exports(require('./temporada-fazenda.cjs'),rota,Number(dias)),null,2));
}
