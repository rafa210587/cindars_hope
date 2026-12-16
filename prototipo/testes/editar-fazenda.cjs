'use strict';
module.exports=async function({c,viewport,load,evaluate,press,click,label,until,assert,errors,out,fs,path}){
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`let m;Object.defineProperty(window,'Mundo',{get:()=>m,set(obj){
    m=obj;const montar=m.mount;m.mount=(cv,api)=>{window.estadoDoPomar=api.state;return montar(cv,api);};}});`});
  await viewport(412,780);await load();
  await evaluate("(()=>{const s=Estado.novo();Object.assign(s,{scene:'farm',x:516/1500,y:426/1000,hour:12,intro:-1,tutorial:false});Aldeia.init(s);Estado.salvar(s,'teste')})()");
  const id='macieira-nordeste';
  async function abrir(){
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden');await press('m','KeyM');
    await until('document.querySelector(".city-piece-actions")');
    await evaluate(`(()=>{const d=document.querySelector('.city-inspector');d.open=true;
      const select=d.querySelector('select');select.value='${id}';select.dispatchEvent(new Event('change'));})()`);
    await until("document.querySelector('.map-view').tempoDaCidade>0");
  }
  const botao=t=>evaluate(`[...document.querySelectorAll('.city-piece-actions button')].find(b=>b.textContent===${JSON.stringify(t)}).click()`);
  const estado=()=>evaluate(`(()=>{const p=FazendaComponentes.porId.get('${id}');return [p.x,p.y,p.pe,FazendaComponentes.removida(p.id)]})()`);
  async function foto(){
    return evaluate(`(()=>{const m=document.querySelector('.map-view'),f=document.createElement('canvas');f.width=380;f.height=324;
      const g=f.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(m,380,351,190,162,0,0,380,324);return f.toDataURL('image/png').split(',')[1]})()`);
  }
  // Percurso controlado pelo teclado ao redor do tronco, com pixels do quadro completo.
  await click('#secondary');await label('Retomar a última cópia de teste');
  await until('estadoDoPomar()?.scene==="farm" && document.querySelector("#shade").hidden');
  const medir=require('./medir-silhueta.cjs');
  await evaluate(`(${medir})(()=>!!window.mostra,(corpo,topo,visivel)=>{
    if(mostra){mostra.n++;mostra.visivel=Math.min(mostra.visivel,visivel);mostra.corpo=Math.min(mostra.corpo,corpo);mostra.topo=Math.min(mostra.topo,topo);}
  })`);
  async function leitura(){
    await evaluate('window.mostra={visivel:1,corpo:1,topo:1,n:0}');await until('mostra.n>=6');
    const result=await evaluate('mostra');await evaluate('window.mostra=null');return result;
  }
  async function andar(key,ate){
    const code='Key'+key.toUpperCase();
    await c('Input.dispatchKeyEvent',{type:'keyDown',key,code});
    try{await until(ate);}finally{await c('Input.dispatchKeyEvent',{type:'keyUp',key,code});}
  }
  const atras=await leitura();
  await andar('a','estadoDoPomar().x*1500<498');
  await andar('s','estadoDoPomar().y*1000>448');
  await andar('d','estadoDoPomar().x*1500>=514');
  const frente=await leitura();
  assert.ok(atras.visivel>.75&&frente.visivel>.85,JSON.stringify({atras,frente}));
  console.log('Corpo atrás e à frente da macieira, fração visível',atras.visivel,frente.visivel);
  await load();await abrir();const inicial=await estado();
  await evaluate("Promise.all(['arte/fazenda/pecas.png','arte/fazenda/chao-sob-pecas.png','referencias/vale.webp'].map(src=>{const i=new Image();i.src=src;return i.decode()}))");
  await evaluate('new Promise(ok=>setTimeout(ok,230))');
  const screens=[await foto()];
  const bloqueio=()=>evaluate("FazendaComponentes.bloqueia(516,439,2,1)");
  assert.equal(await bloqueio(),true);
  await botao('Retirar da fazenda');assert.equal((await estado())[3],true);assert.equal(await bloqueio(),false);screens.push(await foto());
  await load();await abrir();assert.equal((await estado())[3],true);
  await botao('Recolocar na fazenda');await botao('Mover peça');
  await evaluate(`(()=>{const m=document.querySelector('.map-view'),r=m.getBoundingClientRect();
    m.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*.40,clientY:r.top+r.height*.51,bubbles:true}));})()`);
  assert.notDeepEqual(await estado(),inicial);
  assert.equal(await bloqueio(),false);
  await load();await abrir();
  assert.ok(await evaluate(`(()=>{const p=FazendaComponentes.porId.get('${id}');return FazendaComponentes.bloqueia(p.x+p.cx,p.pe,2,1)&&FazendaComponentes.pecaNoMapa(p.x+p.w/2,p.y+p.h*.4,new Set())?.id===p.id;})()`));
  await botao('Restaurar original');assert.deepEqual(await estado(),inicial);assert.equal(await bloqueio(),true);
  const proof=await evaluate(`(async()=>{const c=document.createElement('canvas');c.width=760;c.height=358;const g=c.getContext('2d');
    g.fillStyle='#192019';g.fillRect(0,0,c.width,c.height);
    for(const [i,src] of ${JSON.stringify(screens)}.entries()){const img=new Image();img.src='data:image/png;base64,'+src;await img.decode();g.drawImage(img,i*380,34);}
    g.fillStyle='#f0e8d5';g.font='bold 16px sans-serif';g.fillText('Pomar · macieira na posição original',10,23);g.fillText('Mesma câmera · macieira retirada',390,23);
    return c.toDataURL('image/webp',.94).split(',')[1];})()`);
  fs.writeFileSync(path.join(out,'fazenda-pomar-editavel.webp'),Buffer.from(proof,'base64'));
  assert.deepEqual(errors,[]);console.log('PASS · retirar, recarregar, mover pela base, selecionar no novo lugar, restaurar, colisão acompanha a peça.');
};
