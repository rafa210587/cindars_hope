'use strict';
module.exports=async function({viewport,load,evaluate,click,label,until,press,assert,errors}){
  await viewport(412,780);await load();
  await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'town',x:642/1250,y:559/833,hour:12,intro:-1,tutorial:false});Estado.salvar(s,'teste')})()`);
  async function abrir(){
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#shade").hidden');
    await press('m','KeyM');await until('document.querySelector(".city-piece-actions")');
  }
  await abrir();
  const id=await evaluate("CidadeComponentes.catalogo.find(p=>p.grupo?.startsWith('bosque-')&&p.tipo==='arvore'&&p.y>0).id");
  const chave=JSON.stringify(id);
  const escolher=()=>evaluate(`(()=>{const details=document.querySelector('.city-inspector');details.open=true;const busca=details.querySelector('input[type=search]');busca.value=${chave};busca.dispatchEvent(new Event('input'));const sel=details.querySelector('select');sel.value=${chave};sel.dispatchEvent(new Event('change'))})()`);
  const botao=texto=>evaluate(`[...document.querySelectorAll('.city-piece-actions button')].find(b=>b.textContent===${JSON.stringify(texto)}).click()`);
  const pos=()=>evaluate(`(()=>{const p=CidadeComponentes.porId.get(${chave});return [p.x,p.y,p.pe,CidadeComponentes.removida(p.id)]})()`);
  await escolher();const inicio=await pos();
  await botao('Mover peça');
  await evaluate(`(()=>{const m=document.querySelector('.map-view'),r=m.getBoundingClientRect();m.dispatchEvent(new MouseEvent('click',{clientX:r.left+r.width*.52,clientY:r.top+r.height*.52,bubbles:true}))})()`);
  const movida=await pos();assert.ok(Math.abs(movida[2]-433)<6);
  const noMapa=await evaluate(`(()=>{const p=CidadeComponentes.porId.get(${chave});for(let y=p.y;y<p.y+p.h;y++)for(let x=p.x;x<p.x+p.w;x++)if(CidadeComponentes.pecaNoMapa(x,y,new Set())?.id===p.id)return true;return false})()`);
  assert.ok(noMapa,'toque reconhece peça reposicionada');
  await botao('Retirar da cidade');assert.equal((await pos())[3],true);
  await load();await abrir();await escolher();assert.deepEqual(await pos(),[...movida.slice(0,3),true]);
  await botao('Recolocar na cidade');assert.deepEqual(await pos(),movida);
  await botao('Restaurar original');assert.deepEqual(await pos(),inicio);
  assert.deepEqual(errors,[]);console.log('PASS · mover, selecionar no novo local, retirar, recarregar e restaurar',id);
};
