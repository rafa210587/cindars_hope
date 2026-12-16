'use strict';

module.exports=async function({load,evaluate,viewport,click,label,until,press,stored,capture,fs,path,out,assert,errors}){
  require('../mundo-dados.js');
  const {interiorSpots}=require('../mundo.js');
  const offices=[
    ['House_Registry','farm_registry','Registro de fazenda','registry',100],
    ['House_Tovin','market_license','Licença de barraca','license',200]
  ];
  await viewport(412,780);
  fs.mkdirSync(path.join(out,'ruas'),{recursive:true});
  for(const [house,furniture,title,key,price] of offices){
    const spot=interiorSpots({house,scene:'interior'}).find(p=>p.furniture===furniture);
    await load();
    await evaluate(`(()=>{const s=Estado.novo();s.intro=-1;s.tutorial=false;s.scene='interior';
      s.house=${JSON.stringify(house)};s.x=${spot.x};s.y=${spot.y};s.hour=12;s.gold=300;
      Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#near").textContent==='+JSON.stringify(title));
    await press('e','KeyE');
    await until('document.querySelector("#shade").dataset.panel==="services"');
    const issue='Emitir por '+price+' moedas';
    await until("!!document.querySelector('.document-issue')");
    assert.equal(await evaluate("document.querySelector('#panelTitle').textContent"),title);
    assert.deepEqual(await evaluate("Array.from(document.querySelectorAll('.document-service dd'),d=>d.textContent)"),[price+' moedas','300 moedas']);
    const terms=await evaluate(`(()=>{
      const linear=v=>{const c=v/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;};
      const lum=rgb=>rgb.match(/[0-9.]+/g).slice(0,3).reduce((n,v,i)=>n+linear(Number(v))*[.2126,.7152,.0722][i],0);
      const bg=lum(getComputedStyle(document.querySelector('.document-service dl')).backgroundColor);
      return Array.from(document.querySelectorAll('.document-service dt,.document-service dd'),el=>{
        const css=getComputedStyle(el);const fg=lum(css.color);return {size:parseFloat(css.fontSize),contrast:(Math.max(fg,bg)+.05)/(Math.min(fg,bg)+.05)};
      });
    })()`);
    assert.ok(terms.length===4&&terms.every(t=>t.size>=14&&t.contrast>=4.5),JSON.stringify(terms));
    assert.ok(await evaluate("document.querySelector('.document-note').getBoundingClientRect().height>=44"));
    await capture('ruas/documento-'+key);
    await label(issue);
    assert.equal((await stored('teste')).gold,300-price);
    assert.equal((await stored('teste')).village.flags[key],true);
    assert.equal(await evaluate("document.querySelector('.document-status').textContent"),'Documento emitido.');
    assert.equal(await evaluate("!!document.querySelector('.document-issue')"),false);
    await load();await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#near").textContent==='+JSON.stringify(title));
    await press('e','KeyE');await until("document.querySelector('.document-status')?.textContent==='Documento emitido.'");
    assert.equal((await stored('teste')).gold,300-price);
    const copy=await stored('teste');
    copy.gold=price-1;delete copy.village.flags[key];
    await load();await evaluate('Estado.salvar('+JSON.stringify(copy)+',"teste")');
    await viewport(360,740);await click('#secondary');await label('Retomar a última cópia de teste');
    await until('document.querySelector("#near").textContent==='+JSON.stringify(title));
    await press('e','KeyE');await until("document.querySelector('.document-status')?.textContent==='Ouro insuficiente.'");
    assert.equal(await evaluate("!!document.querySelector('.document-issue')"),false);
    assert.equal((await stored('teste')).gold,price-1);
    await viewport(412,780);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS · registro e licença no móvel correto, preço, aquisição única e persistência ao retomar');
};
