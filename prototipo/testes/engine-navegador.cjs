module.exports = async ({c,evaluate,until,assert,errors,viewport,capture,base}) => {
  const url = require('node:url').pathToFileURL(require('node:path').join(base,'engine/index.html')).href;
  await c('Page.navigate',{url});
  const pronto = () => until('document.readyState==="complete" && document.querySelectorAll("#paleta button").length===5');
  await pronto();
  const clicar = id => evaluate('document.querySelector('+JSON.stringify(id)+').click()');
  const casa = async (x,y) => {
    const pos = await evaluate('(()=>{const r=document.querySelector("canvas").getBoundingClientRect();return {x:r.left+r.width*'+(450+47*(x-y))+'/900,y:r.top+r.height*'+(104+24*(x+y))+'/590}})()');
    for(const type of ['mousePressed','mouseReleased'])
      await c('Input.dispatchMouseEvent',{type,...pos,button:'left',clickCount:1});
  };
  await capture('engine-editor','png');
  await clicar('#novo');
  await casa(4,5);
  await c('Page.reload');
  await until('document.querySelector("#nome")?.value==="Meu mundo"');
  assert.equal(await evaluate('JSON.parse(localStorage.getItem("vaalara.editor.v1")).mapa[5][4]'),'*');
  await clicar('#jogar');
  await casa(4,5);
  await until('document.querySelector("#placar").textContent==="1 / 1"');
  await clicar('#reiniciar');
  assert.equal(await evaluate('document.querySelector("#placar").textContent'),'0 / 1');
  await clicar('#jogar');
  await clicar('#modelos button:last-child');
  await clicar('#jogar');
  for(const [x,y,i] of [[1,4,1],[2,0,2],[7,0,3],[8,6,4]]) {
    await casa(x,y);
    await until('document.querySelector("#placar").textContent==="'+i+' / 4"');
  }
  await capture('engine-jogo','png');
  await viewport(390,844);
  assert.ok(await evaluate('document.documentElement.scrollWidth<=390'));
  await viewport(1280,800);
  const portatil = process.env.PROTO_PORTATIL;
  if (portatil) {
    await c('Page.navigate',{url:require('node:url').pathToFileURL(portatil).href});
    await until('document.querySelector("#publicar")?.hidden===false && !document.querySelector("script[src]")');
    await clicar('#novo');
    await evaluate(`(()=>{
      const nome=document.querySelector('#nome');
      nome.value="Mina </script> & teste";
      nome.dispatchEvent(new Event('change'));
      HTMLAnchorElement.prototype.click=function(){window.destino=this.href};
      document.querySelector('#publicar').click();
    })()`);
    const destino=await evaluate('window.destino');
    assert.ok(destino.startsWith('blob:'));
    await c('Page.navigate',{url:destino});
    await until('document.title==="Mina </script> & teste" && document.querySelector("#jogar").hidden');
    await casa(6,4);
    await until('document.querySelector("#placar").textContent==="1 / 1"');
    assert.equal(await evaluate('document.querySelector("#salvo").textContent'),'');
    console.log('HTML portátil PASS');
  }
  assert.deepEqual(errors,[]);
  console.log('Vaalara Engine PASS');
};
