'use strict';
module.exports=async function passeios({c,load,evaluate,viewport,click,label,until,capture,out,path,fs,assert,errors}){
  await c('Page.addScriptToEvaluateOnNewDocument',{source:`
    let mundo;Object.defineProperty(window,'Mundo',{get:()=>mundo,set:m=>{
      mundo=m;const original=m.mount;m.mount=(canvas,api)=>{window.estadoPasseio=api.state;return original(canvas,api);};
    }});`});
  await viewport(412,780);
  fs.mkdirSync(path.join(out,'ruas'),{recursive:true});
  const baixa=[[151,416],[141,420],[124,425],[101,421],[79,421],[59,423],[39,427],[22,434]];
  const alta=[[191,208],[177,206],[155,204],[132,201],[109,201],[94,201],[77,198],[58,198],[48,201]];
  const escada=[[191,208],[215,208],[215,192],[216,175],[216,160],[226,153]];
  const ferraria=[[1129,394],[1159,384],[1167,372],[1167,356]];
  const curral=[[1129,394],[1111,403],[1093,412],[1075,425],[1069,445],[1071,461],[1072,473],
    [1075,487],[1084,495],[1099,499],[1130,502],[1163,502],[1190,508]];
  const volta=trecho=>[...trecho].reverse();
  const grupos=[[[baixa,'ponte-do-rio'],[volta(baixa)]],
    [[alta,'ponte-das-ruinas'],[volta(alta)],[escada,'escada-do-monumento'],[volta(escada)]],
    [[ferraria,'lado-da-ferraria'],[volta(ferraria)],[curral,'passeio-do-curral'],[volta(curral)]]];
  for(const etapas of grupos){
    const inicio=etapas[0][0][0];
    await load();await evaluate(`(()=>{const s=Estado.novo();Object.assign(s,{scene:'town',x:${inicio[0]}/1250,y:${inicio[1]}/833,hour:12,intro:-1,tutorial:false});Estado.salvar(s,'teste');})()`);
    await click('#secondary');await label('Retomar a última cópia de teste');
    await until('window.estadoPasseio?.()?.scene==="town" && document.querySelector("#shade").hidden');
    for(const [pontos,nome] of etapas){
      const [x,y]=pontos.at(-1);
      await evaluate(`(()=>{
        const s=estadoPasseio(),alvo={x:${x}/1250,y:${y}/833},
          passos=${JSON.stringify(pontos)}.slice(1).map(([x,y])=>({x:x/1250,y:y/833}));
        const rotaDaCidade=Mundo.path('town',s,alvo);
        if(rotaDaCidade.at(-1)?.x!==alvo.x||rotaDaCidade.at(-1)?.y!==alvo.y)throw Error('Malha interrompida até '+JSON.stringify(alvo));
        const rota=[];let anterior=s;
        for(const proximo of passos){
          const dx=(proximo.x-anterior.x)*1250,dy=(proximo.y-anterior.y)*833,n=Math.ceil(Math.hypot(dx,dy)/2.3);
          for(let k=1;k<=n;k++)rota.push([anterior.x+dx*k/(1250*n),anterior.y+dy*k/(833*n)]);
          anterior=proximo;
        }
        const ativas=new Set();
        function teclas(novas){
          for(const k of ativas)if(!novas.includes(k)){window.dispatchEvent(new KeyboardEvent('keyup',{key:k}));ativas.delete(k);}
          for(const k of novas)if(!ativas.has(k)){window.dispatchEvent(new KeyboardEvent('keydown',{key:k}));ativas.add(k);}
        }
        let i=0;window.fimDoPasseio=false;
        function andar(){
          if(i===rota.length){teclas([]);window.fimDoPasseio=true;return;}
          const s=estadoPasseio(),dx=(rota[i][0]-s.x)*AvenidasCidade.width,dy=(rota[i][1]-s.y)*AvenidasCidade.height;
          if(Math.abs(dx)<4&&Math.abs(dy)<4)i++;
          else teclas([...(Math.abs(dx)<2.8?[]:[dx<0?'a':'d']),...(Math.abs(dy)<2.8?[]:[dy<0?'w':'s'])]);
          requestAnimationFrame(andar);
        }andar();
      })()`);
      try{await until('window.fimDoPasseio');}catch(e){throw Error('Indo a '+[x,y]+' ficou em '+await evaluate('[estadoPasseio().x*1250,estadoPasseio().y*833]'));}
      const at=await evaluate('[estadoPasseio().x*1250,estadoPasseio().y*833]');
      assert.ok(Math.hypot(at[0]-x,at[1]-y)<3);if(nome)await capture('ruas/'+nome);
      console.log('PASS · teclado',nome||'retorno',at.map(Math.round));
    }
  }
  assert.deepEqual(errors,[]);
};
