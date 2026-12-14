function(tag){
  const revised={lanca:'spear_steel',grande:'sword_blackstone',machado:'axe_iron'}[tag];
  const sets={
    [tag]:[['Leve',revised,'left'],['Pesado',revised,'downright'],['Pesado',revised,'upright']],
    arco:[['Arco · perfil','bow_wood','right'],['Arco · diagonal','bow_wood','downleft'],['Arco · costas','bow_wood','up']],
    besta:[['Besta · perfil','crossbow_steel','left'],['Besta · diagonal','crossbow_steel','upright'],['Besta · frente','crossbow_steel','down']],
    pesadas:[['Machado grande','axe_iron','downright'],['Martelo','hammer_iron','left'],['Espada grande','sword_blackstone','downleft']],
    longas:[['Lança','spear_steel','downright'],['Cajado','staff_meteoric','left'],['Varinha','wand_fire','downleft']],
    curtas:[['Adagas','dagger_steel','downright'],['Mangual','flail_iron','left'],['Maça','mace_steel','downleft']]
  };
  const canvas=document.createElement('canvas');canvas.width=480*6;canvas.height=660*6;
  const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
  const buf=document.createElement('canvas');buf.width=160;buf.height=144;
  const b=buf.getContext('2d');
  sets[tag].forEach(([name,model,dir],row)=>{
    const id='weapon_'+model,action=/bow/.test(id)?'shot':name==='Leve'?'light':'heavy',n=Piloto.frames(action,id);
    for(let j=0;j<36;j++){
      const frame=Math.floor(j*(n-1)/35);
      for(const [i,engine] of [revised?ArmasV11.Oficina:ArmasV10.Oficina,Oficina].entries()){
        c.save();c.translate(j%6*480+i*240,Math.floor(j/6)*660+220*row);
        c.fillStyle=i?'#223a36':'#202e35';c.fillRect(0,0,240,220);
        c.textAlign='center';c.font='bold 15px Georgia';c.fillStyle=i?'#ffdb91':'#e2d4be';
        c.fillText((i?'Agora':'Antes')+' · '+name,120,20);
        c.fillStyle='#0004';c.beginPath();c.ellipse(120,186,32,8,0,0,Math.PI*2);c.fill();
        b.clearRect(0,0,160,144);engine.paint(b,atlasTeste,{id,action,dir,suit:'base'},frame);
        c.drawImage(buf,0,30,240,216);
        c.restore();
      }
    }
  });
  return canvas.toDataURL();
}
