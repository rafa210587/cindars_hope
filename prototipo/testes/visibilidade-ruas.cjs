'use strict';
const conferirComponentes=require('./conferir-componentes-urbanos.cjs');
const medirSilhueta=require('./medir-silhueta.cjs');

module.exports=async function({c,viewport,load,evaluate,click,label,until,sleep,assert,errors}){
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set(obj){
      mundo=obj;const mount=obj.mount;
      obj.mount=(cv,api)=>{window.estadoRua=api.state;return window.mundoRua=mount(cv,api);};
    }});`});
  await viewport(412,780);await load();
  await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'town',x:405/1250,y:229/833,hour:12,intro:-1,tutorial:false});Estado.salvar(s,'teste');})()`);
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('estadoRua()?.scene==="town" && document.querySelector("#shade").hidden');
  const auditoria=await evaluate(`(${conferirComponentes})()`);
  assert.ok(auditoria.componentes>=268);assert.deepEqual(auditoria.ausentes,[]);
  await evaluate(`(${medirSilhueta})(()=>!!window.amostra,(corpo,topo)=>{
    const m=window.amostra;if(!m)return;
    m.quadros++;m.corpo=Math.min(m.corpo,corpo);m.topo=Math.min(m.topo,topo);
  })`);
  // Posições anteriormente ocultas por degraus, portão, copas, bancas e piso dos canteiros.
  async function posicionar(x,y){
    await evaluate(`window.amostra=null;Object.assign(estadoRua(),{x:${x}/1250,y:${y}/833});estadoRua().village.door=null`);
    await sleep(550);
  }
  const medir=()=>evaluate('window.amostra={quadros:0,corpo:1,topo:1}');
  const minimo=async(id,fracao)=>{
    const m=await evaluate('window.amostra');
    assert.ok(m.corpo>fracao&&m.quadros>=5,id+' '+JSON.stringify(m));
    return m;
  };
  for(const [id,x,y] of [['escada',405,229],['portão',634,712],
    ['patamar inferior',401,216],['patamar médio',401,213],['patamar superior',401,211],['canteiro',550,353],['ponte baixa',62,423],['ponte alta',67,198],['degraus do monumento',216,170]]){
    await posicionar(x,y);await medir();
    await until('window.amostra.quadros>=8');await minimo(id,.70);
  }
  // A porcentagem é a fração do sprite que permanece no quadro final.
  // O toldo e a beirada do solar cobrem parcialmente o viajante na rua de trás.
  for(const [id,x,y,min,max] of [
    ['passagem livre onde a copa da praça foi retirada do telhado',569,474,.85,1],['árvore atrás',270,232,0,.30],['árvore frente',270,250,.85,1],
    ['toldo atrás',411,412,0,.32],['banca frente',383,465,.80,1],
    ['solar atrás',735,474,0,.52],['solar frente',729,557,.75,1],
    ['carroça atrás',964,402,0,.55],['fonte frente',634,397,.80,1]
  ]){
    await posicionar(x,y);await medir();await until('window.amostra.quadros>=8');
    const m=await evaluate('window.amostra');
    assert.ok(m.corpo>=min&&m.corpo<=max,id+' '+JSON.stringify(m));
  }
  await posicionar(226,153);
  // A muralha tem pixels reconstruídos escondidos pela ruína. Abaixar a escada
  // não pode cobrir a folhagem ao lado com aquele preenchimento de terra.
  const erroDaPintura=(left,top,w,h)=>evaluate(`(async()=>{
    const fonte=new Image();fonte.src='referencias/cidade.webp';await fonte.decode();
    const amostra=document.createElement('canvas');amostra.width=${w};amostra.height=${h};
    const ref=amostra.getContext('2d');ref.drawImage(fonte,${left},${top},${w},${h},0,0,${w},${h});
    const original=ref.getImageData(0,0,${w},${h}).data;
    const ctx=document.querySelector('#world').getContext('2d'),m=ctx.getTransform();let soma=0;
    for(let y=0;y<${h};y++)for(let x=0;x<${w};x++){
      const tx=Math.floor((${left}+x+.5)*1536/1250*m.a+m.e),ty=Math.floor((${top}+y+.5)*1024/833*m.d+m.f);
      const pixel=ctx.getImageData(tx,ty,1,1).data,off=(y*${w}+x)*4;
      for(let c=0;c<3;c++)soma+=Math.abs(pixel[c]-original[off+c]);
    }
    return soma/(${w}*${h}*3);
  })()`);
  const erroDoJardim=await erroDaPintura(163,175,20,9);
  assert.ok(erroDoJardim<15,'pintura do jardim sob a muralha '+erroDoJardim);
  await posicionar(958.5,696);await medir();
  await until('window.amostra.quadros>=8');await minimo('horta de Renko',.70);
  const erroDaHorta=await erroDaPintura(949,682,4,6);
  assert.ok(erroDaHorta<18,'o contorno do viajante revelou o piso reconstruído da horta '+erroDaHorta);
  const chegadas=[];
  for(const [id,x,y] of [['Temple',424,248],['GateKeeper',635,675],['MarketHall',414,418],['Manor',731,590]]){
    await posicionar(x,y);await medir();
    assert.ok(await evaluate(`mundoRua.walkTo('door:House_${id}')`),id);
    await until(`Math.hypot((estadoRua().x-EnderecosCidade.byId.${id}.x)*1250,(estadoRua().y-EnderecosCidade.byId.${id}.y)*833)<4`);
    const percurso=await evaluate('window.amostra');
    assert.ok(percurso.quadros>=5,id+' caminhou');
    // O mercado passa atrás de um toldo e o trajeto do solar sai de trás
    // do telhado da residência ao sul. As portas devem permanecer legíveis.
    if(id==='MarketHall'||id==='Manor')assert.ok(percurso.corpo<.4,id+' oclusão no percurso '+JSON.stringify(percurso));
    else await minimo(id,.37);
    await sleep(200);await medir();await until('window.amostra.quadros>=8');
    chegadas.push([id,await minimo(id,.65)]);
  }
  assert.deepEqual(errors,[]);console.log('PASS · componentes no Canvas, pontos de profundidade, pisos e quatro caminhadas',auditoria,chegadas);
};
