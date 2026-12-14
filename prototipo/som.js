/* Ambientes sintetizados do protótipo. Preferências ficam fora dos saves de jogo. */
(() => {
  const p=Estado.lerExtra('audio',{on:false,master:80,sfx:60,music:70}),lines={
    farm:[220,277,330,415,370,330,277,247],town:[247,311,370,330,277,247,311,277],
    cave:[131,147,175,165,131,110,117,98],interior:[196,247,294,330,247,220,196,165]};
  let ctx=null,wait=0,i=0;
  function tone(hz,duration,gain,type='sine'){
    if(!ctx||!p.on||gain<=0)return;
    const t=ctx.currentTime,o=ctx.createOscillator(),g=ctx.createGain();
    o.type=type;o.frequency.value=hz;g.gain.setValueAtTime(.0001,t);
    g.gain.exponentialRampToValueAtTime(Math.max(.0002,p.master/100*gain),t+.025);
    g.gain.exponentialRampToValueAtTime(.0001,t+duration);o.connect(g);g.connect(ctx.destination);
    o.start(t);o.stop(t+duration);o.onended=()=>{o.disconnect();g.disconnect();};
  }
  function tick(scene,dt,paused){
    if(!p.on||paused||!ctx)return;wait-=dt;if(wait>0)return;
    const scale=lines[scene]||lines.farm,hz=scale[i++%scale.length];tone(hz,1.5,p.music/2500);tone(hz/2,2,p.music/4200);
    wait=scene==='cave'?2.4:1.25;
  }
  function effect(id){tone(id.includes('heavy')?90:id.includes('light')?175:id.includes('magic')?660:360,.14,p.sfx/2300,'triangle');}
  function panel(body,button,toast){
    const toggle=button(p.on?'Desativar som':'Ativar som',async()=>{
      if(!p.on){try{ctx??=new AudioContext();await ctx.resume();}catch{toast('Áudio indisponível neste navegador.');return;}}
      p.on=!p.on;Estado.salvarExtra('audio',p);toggle.textContent=p.on?'Desativar som':'Ativar som';effect('menu');
    });
    body.append(toggle);
    for(const [k,name] of [['master','Geral'],['sfx','Efeitos'],['music','Música']]){
      const l=document.createElement('label'),span=document.createElement('span'),r=document.createElement('input');
      r.type='range';r.min=0;r.max=100;r.value=p[k];span.textContent=name+' · '+p[k]+'%';
      r.oninput=()=>{p[k]=+r.value;span.textContent=name+' · '+p[k]+'%';Estado.salvarExtra('audio',p);};l.append(span,r);body.append(l);
    }
    body.append(button('Alternar tela cheia',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{toast('O navegador bloqueou a tela cheia.');}}));
  }
  globalThis.Som={tick,effect,panel};
})();
