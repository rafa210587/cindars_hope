(()=>{
  'use strict';
  const [A,C,H,E]=typeof module==='undefined'?[Aventura,Campo,Historia,Efeitos]:
    ['./aventura','./campo','./historia','../efeitos'].map(id=>require(id));
  function mapa(id,nome,w,h,tema){
    return {id,nome,w,h,tema,piso:'.'.repeat(w*h),objetos:[]};
  }
  function criar(guerra=false){
    const vila=mapa('vila',guerra?'Porto de Âmbar':'Vale das Fontes',11,11,guerra?'areia':'bosque');
    const casa=mapa('lar','Casa do viajante',8,7,'sala');
    const oficina=mapa('loja','Oficina do cais',7,6,'sala');
    const serra=mapa('serra',guerra?'Mata do norte':'Colinas do sol',14,12,guerra?'bosque':'areia');
    const gruta=mapa('gruta','Galeria de cobre',10,10,'pedra');
    let seq=0;
    function por(m,x,y,tipo,ref='',b=null,arte=''){
      m.objetos.push({id:'obj'+(++seq),i:y*m.w+x,tipo,ref,b,arte});
    }
    function terreno(m,x,y,c){
      const i=y*m.w+x;m.piso=m.piso.slice(0,i)+c+m.piso.slice(i+1);
    }
    for(let i=1;i<11;i++){terreno(vila,i,5,'p');terreno(vila,5,i,'p');}
    for(const [x,y] of [[0,0],[0,1],[1,0],[4,0],[10,1],[10,2],[10,10],[7,10],[0,9],[1,10],[1,6],[8,9]])por(vila,x,y,'arvore');
    for(const [x,y] of [[0,3],[0,4],[0,5],[1,4],[2,4]])terreno(vila,x,y,'~');
    por(vila,2,2,'porta','lar');por(casa,4,6,'porta','lar');
    por(vila,7,2,'porta','loja',null,'verde');por(oficina,3,5,'porta','loja');
    por(vila,10,5,'porta','trilha');por(serra,0,5,'porta','trilha');
    por(serra,11,3,'porta','mina');por(gruta,0,4,'porta','mina');
    por(vila,5,3,'npc',guerra?'breno':'caio',61);
    por(vila,3,7,'npc','lia',47);
    por(vila,4,5,'recurso','fruta');por(vila,5,6,'recurso','fruta');
    por(vila,3,3,'recurso','madeira');por(vila,2,5,'pesca');
    por(vila,7,6,'horta');por(vila,7,7,'horta');
    por(vila,4,9,'animal','galinha');por(vila,6,9,'animal','vaca');
    por(casa,1,1,'cama');por(casa,3,0,'lareira');por(casa,6,1,'armario');
    por(casa,3,3,'poltrona');por(casa,6,4,'barril');por(casa,1,4,'caixa');
    por(oficina,1,1,'forja');por(oficina,4,1,'balcao');por(oficina,5,1,'armario');por(oficina,4,3,'banco');
    for(let i=1;i<13;i++)terreno(serra,i,5,'p');
    for(const [x,y] of [[0,0],[1,0],[1,2],[2,3],[4,0],[5,2],[8,2],[8,4],[11,6],[13,1],[10,9],[7,9],[3,10],[2,9]])por(serra,x,y,'arvore');
    por(serra,3,5,'recurso','minerio');por(serra,4,7,'recurso','madeira');
    por(serra,6,5,'inimigo','limo');por(serra,10,7,'inimigo','lobo');
    por(gruta,2,2,'recurso','minerio');por(gruta,5,6,'recurso','minerio');por(gruta,7,4,'inimigo','sentinela');
    return {versao:3,nome:guerra?'A guarda de Âmbar':'O pomar do vale',inicio:{mapa:'vila',i:60},
      mapas:[vila,casa,oficina,serra,gruta],aventura:A.padrao(),campo:C.padrao(),historia:H.padrao(guerra),
      efeitos:E.padrao(),midia:[],sons:{},modulos:{combate:true,campo:true,historia:true,comercio:true,oficina:true}};
  }
  const api={criar,mapa};
  if(typeof module!=='undefined')module.exports=api;else globalThis.Modelos=api;
})();
