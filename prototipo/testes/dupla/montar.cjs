const fs=require('fs'),{execFileSync:run}=require('child_process'),assert=require('assert/strict');
const root='Library/EstilosGurd/',out='prototipo/evidencia/dupla/';
fs.mkdirSync(out,{recursive:true});
const bin='Library/revisao-codecs/imageio_ffmpeg/binaries/',ff=bin+fs.readdirSync(bin).find(x=>x.endsWith('.exe'));
const label=(txt,x,y,size,color,extra='')=>"drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+txt+"':x="+x+":y="+y+":fontsize="+size+":fontcolor=0x"+color+extra;
const titles={guarda:'Repouso com arma',andar:'Caminhada',trabalho:'Mineração com picareta',machado:'Machado de aço',luta:'Martelo de aço',equipar:'Troca de equipamento'};
const labels=['Herói atual','Novo herói','Novo Gurd','Gurd atual'];
const directions=['Sul','Sudeste','Leste','Nordeste','Norte','Noroeste','Oeste','Sudoeste'];
const dirs=['down','downright','right','upright','up','upleft','left','downleft'];
for(const mode of process.argv.slice(2)){
 const path=root+'dupla-'+mode+'/',log=JSON.parse(fs.readFileSync(path+'log.json'));
 const length={guarda:12,andar:20,trabalho:18,machado:68,luta:68,equipar:20}[mode];
 assert.equal(log.length,length*8);
 log.forEach((r,i)=>{
  assert.equal(r[3],dirs[Math.floor(i/length)]);
  if(mode==='andar'||mode==='equipar')assert(r[7]&&r[3]===r[6]&&r[5]>(log[i-1]?.[5]??0),'Passada interrompida no quadro '+i);
  assert.equal(r[4].length,4);
  for(const [action,f,head,tool,id,suit,limbs] of r[4]){
   assert(head.every(Number.isFinite)&&limbs.flat(2).every(Number.isFinite));
   assert.equal(action,r[4][0][0]);
   assert.equal(f,r[4][0][1]);
   if(mode==='trabalho')assert.equal(tool,'pick');
   if((mode==='luta'||mode==='machado')){
    assert.equal(action,i%68<24?'light':'heavy');
    assert.equal(f,i%68<24?i%68:i%68-24);
   }
   if(mode==='equipar'){
    const on=i>=20&&i<140;
    assert.equal(id==='weapon_axe_steel',on);
    assert.equal(suit==='steel',on);
   }
  }
  for(const [a,b] of [[0,1],[2,3]]){
    const newGrip=a===2 && (mode==='guarda'||mode==='luta'||mode==='machado');
    if(newGrip){
      const [,,head,,id,,limbs,center,chest,blade,wrists,gap]=r[4][a];
      assert.equal(id,mode!=='machado'?'weapon_hammer_steel':'weapon_axe_steel');
      assert(center.every(Number.isFinite)&&chest.every(Number.isFinite));
      const [u,v]=blade;
      assert(Math.abs(Math.hypot(...wrists[0].map((x,k)=>x-wrists[1][k]))-gap)<.001);
      for(const [k,axis] of [u,v].entries())assert(Math.abs(limbs[0][0][k]-limbs[1][0][k]-gap*axis)<=1.01);
      if(r[3]==='down')for(const l of [0,1])assert.deepEqual(limbs[l][2].slice(0,2),[chest[0]+(l?-16:16),chest[1]-2]);
      if(r[3]==='up'){
        for(const arm of limbs)assert(Math.hypot(...arm[2].slice(0,2).map((v,k)=>v-chest[k]))<=18,'Ombro fora do tronco em N');
      }
      if(r[3]==='upright'){
        assert(wrists[0][1]<wrists[1][1],'Punhos cruzados em NE');
        for(const l of [0,1])assert(Math.hypot(...limbs[l][2].slice(0,2).map((v,k)=>v-chest[k]))<=17);
      }
    }
    const reprojetado=mode==='guarda'||mode==='luta'||mode==='machado'||mode==='trabalho';
    if(reprojetado){
      const left=r[4][a][6],right=r[4][b][6];
      for(const l of [0,1]){
        assert.deepEqual(left[l][1],right[l][1]);
        if(newGrip&&['down','upright','up'].includes(r[3]))continue;
        if(newGrip&&mode!=='guarda'){
          // Rotação lateral da clavícula na carga, sem alterar a profundidade.
          const [x,y,z]=left[l][2].map((v,k)=>v-right[l][2][k]);
          assert(Math.abs(z)<1e-6&&y>=-4&&y<=0&&Math.abs(x)<=13);
          assert((r[3].includes('left')?-x:x)>=0);
          if(r[4][a][1]===0)assert(x===0&&y===0);
          continue;
        }
        if(a===0&&l===1&&['luta','machado'].includes(mode)){
          // A clavícula acompanha a espada. A altura do ombro e os pés ficam estáveis.
          const before=left[l][2],after=right[l][2];
          assert.equal(before[1],after[1]);
          assert(Math.hypot(before[0]-after[0],before[2]-after[2])<=12.01);
        }else assert.deepEqual(left[l][2],right[l][2]);
      }
      if(!newGrip&&!(a===0&&['luta','machado'].includes(mode)))assert.deepEqual(left[0][0],right[0][0]);
    }
    for(const k of reprojetado?[2,4]:[2,4,6])assert.deepEqual(r[4][a][k],r[4][b][k],'Pivôs ou arma divergentes no quadro '+i);
  }
 });
 const filter=['pad=1250:440:0:60:color=0x151c22'];
 for(let j=0;j<4;j++){
  const x=160+310*j+'-tw/2';
  filter.push(label(labels[j],x,18,24,j===1||j===2?'ffcc78':'e8e6dd'));
 }
 filter.push(label(titles[mode],24,405,19,'ffcf84'));
 directions.forEach((dir,d)=>{
  const enabled=":enable='between(n,"+(d*length)+","+((d+1)*length-1)+")'";
  filter.push(label(dir,'w-tw-24',405,19,'dce3da',enabled));
  if((mode==='luta'||mode==='machado'))for(const [a,b,txt] of [[0,23,'Leve'],[24,67,'Pesado']]){
   filter.push(label(txt,'(w-tw)/2',405,19,'dce3da',":enable='between(n,"+(d*length+a)+","+(d*length+b)+")'"));
  }
 });
 const rate=(mode==='luta'||mode==='machado')?30:20;
 run(ff,['-loglevel','error','-y','-framerate',String(rate),'-i',path+'%03d.webp','-frames:v',String(log.length),'-vf',filter.join(','),'-c:v','libx264','-preset','fast','-crf','12','-pix_fmt','yuv420p','-movflags','+faststart',out+mode+'.mp4']);
 console.log(mode,log.length);
}



