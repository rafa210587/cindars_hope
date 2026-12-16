const tempos=[82,96,74,64,108,124,94,82]
// Graus da escala maior. Cada hífen prolonga a nota anterior.
const temas=[
 ['0-245-4-','2--10---','4-567-5-','4---2---','3-245-2-','1--02-4-','5-421-1-','0-------'],
 ['0-2454-2','2-101-2-','4-56765-','4-2-4-2-','3-245-42','1-024-54','5-421-21','0---2-4-'],
 ['0-245--4','2--10---','4-567-5-','4--32---','3-245--2','1--02-1-','5-42-10-','0-------'],
 ['0-24-5-4','2---0---','4--67---','4---2---','3--45---','1---2---','5--21---','0-------'],
 ['0-2-4-','5---4-','2-1-0-','4-----','5-3-2-','1-0-4-','3-2-1-','0-----'],
 ['0-2-45','5-4-24','2-1-01','4--24-','5-342-','1-024-','3-2121','0--24-'],
 ['0-2-4-','5--54-','2-1-0-','4---2-','5-3-2-','1-0-2-','3-2-1-','0-----'],
 ['0-2--4','5---4-','2--10-','4-----','5--32-','1---4-','3--21-','0-----']
]
function tocar(note,index,part,total){
 const city=index>=4,B=city?3:4,s=index%4
 const spring=s===0,summer=s===1,fall=s===2,winter=s===3
 if(fall)return outono(note,city,part,total)
 if(winter)return inverno(note,city,part,total)
 const final=part===total-1,bridge=!final&&[2,5,8].includes(part)
 const roots=bridge?['53013440','35051440','52303140','53051040'][s]:
   ['03523440','03513440','50253140','50523440','03514034','03514040','50253140','50513440'][index]
 for(let bar=0;bar<16;bar++){
  const i=bar%8,second=bar>=8,r=+roots[i],lo=r>3?r-7:r
  const end=final&&bar===15,quiet=bridge&&!second
  const play=(k,t,d,l,v,p=0,shift=0)=>note(k,bar*B+t,d,l,v,p,shift)
  const root=end?0:lo
  const chord=[root-7,root-5,root-3,root-1,root+1]
  if(!spring||bar>0)for(const j of [0,1,2])play('choir',.035*j,chord[j],B-.15,.045,(j-1)*.26)
  play('bass',0,root-14,B*.8,summer?.235:.192)
  if(!end){
   if(city){
    for(let j=1;j<3;j++)for(let z=0;z<3;z++){
     if(quiet&&j===2)continue
     play('harp',j+z*.025,chord[z],.45,(summer?.105:.083)*(j===2?.81:1),-.31)
    }
   }else{
    const arp=summer?[0,2,1,3,0,1,2,4]:[0,2,1,2,0,3,2,1]
    arp.forEach((z,j)=>{
     if(quiet&&j%2||spring&&bar===0&&j%2)return
     play('harp',j*.5+(j%2)*.028,chord[z],1,(j%2?.087:.128),-.32)
    })
   }
   if(summer&&!quiet){
    play('drum',0,0,.26,.20)
    play('bass',B-1,root-10,.55,.16)
    for(let j=0;j<B;j++)play('hat',j+.51,0,.1,j===0?.073:.049,-.36)
    for(let j=1;j<B;j+=2)play('wood',j,root,.2,.092,.33)
    if(i%2===1)play('drum',B-.5,0,.2,.112)
   }
  }
  const phrase=temas[index][i]
  const lead=quiet?'felt':summer?second?'flute':'reed':'flute'
  if(end){
   play(lead,0,0,B*.74,.19)
   play('harp',.075,4,B*.6,.105,.24)
   continue
  }
  for(let j=0;j<phrase.length;j++){
   if(phrase[j]==='-')continue
   let d=+phrase[j],span=1
   while(phrase[j+span]==='-')span++
   if(quiet&&j>B)continue
   if(bridge&&i>0&&i<7)d=chord[(j+i+part)%3]+7
   if(second&&i===2&&j===0)d++
   if(part%3===1&&second&&i===5&&j===0)d+=2
   const t=j*.5+(summer&&j%2?.023:0)
   const amp=(summer?.19:.213)*(j===0?1:.88)
   play(lead,t,d,span*(summer?.39:.455),amp,.09)
   if(summer&&j===0)play('harp',t,d-2,.54,.11,-.25)
  }
  if(spring&&(i===1||i===3||i===7)){
   // Resposta ascendente no fim da frase.
   play('harp',B-1,4,.64,.094,.44)
   play('bell',B-.5,second?9:7,.75,.049,.49)
  }
  if(summer&&i%2===0&&!quiet)play('flute',B-.5,second?7:4,.38,.096,.4)
  if(part>0&&second&&i%2===0)play('bow',.15,chord[(part+i)%3],B*.65,.058,-.34)
 }
}
module.exports={tempos,tocar}

// Outono em modo menor. O arco canta uma oitava abaixo, o piano responde.
function outono(note,city,part,total){
 const B=city?3:4
 const baixo=[-7,-8,-9,-12,-11,-12,-10,-7]
 const linhas=city?
 ['0-2-4-','5--43-','2-1-0-','4---2-','5-3-2-','1-02--','3-2-1-','0-----']:
 ['0--245-4','2---10--','4-56-75-','4---2---','3-245--2','1--02-1-','5--421--','0-------']
 const resposta=city?
 ['4-2-0-','1--34-','5-4-2-','4-2---','3--21-','2-0---','1---6-','0-----']:
 ['4---20--','1--34---','5-42-0--','2---4---','5--32---','2-10----','1---6---','0-------']
 for(let bar=0;bar<16;bar++){
  const i=bar%8,T=bar*B,second=bar>=8,end=part===total-1&&bar===15
  const interlude=part%3===2&&part!==total-1
  const line=(interlude!==second?resposta:linhas)[i]
  const root=baixo[i]
  const play=(k,t,d,l,v,p=0)=>note(k,T+t,d,l,v,p,i===6&&(d%7+7)%7===6?1:0)
  play('bass',0,root-7,B*.92,.15,-.08)
  // Quinta aberta abaixo da frase e acordes quebrados em tempo ternário na praça.
  play('bow',0,root+4,B*.86,.064,.29)
  if(!end){
   const pulse=city?[1,2]:[.48,1.5,2.55,3.35]
   pulse.forEach((t,j)=>{
    const d=root+[4,9,7,4][j]
    play('felt',t,d,.82,.102-j*.012,-.38)
    if(city)play('felt',t+.045,root+7,.7,.059,-.27)
   })
  }
  for(let j=0;j<line.length;j++){
   if(line[j]==='-')continue
   let span=1
   while(line[j+span]==='-')span++
   const d=+line[j],t=j*.5+(j?.042:0)
   const piano=interlude||second&&part%2===1
   play(piano?'felt':'bow',t,d-(piano?0:7),span*.46,piano?.19:.157,.06)
   if(!j&&!end)play(piano?'bow':'felt',.08,d-(piano?7:0),1.35,.068,-.18)
  }
  if(i%2===1&&!end){
   const echo=[0,4,0,4,0,2,0,2][i]
   play('felt',B-1,echo,.85,.09,.39)
   play('felt',B-.46,echo-1,.5,.06,.42)
  }
 }
}

// Inverno. Cada entrada indica o instante em tempos, o grau e a intensidade.
// As pausas fazem parte da frase, inclusive os compassos inteiros em silêncio.
function inverno(note,city,part,total){
 const B=city?3:4
 const pergunta=city?
  [[[0,0,1],[1.1,2,.68],[2.22,4,.55]],[[.12,5,.65],[1.72,4,.42]],[[0,2,.77],[1.08,1,.56],[2,0,.4]],[]]:
  [[[0,0,1],[1.46,2,.68],[2.19,4,.6]],[[.15,5,.72],[1.45,4,.45]],[[0,2,.68],[1.55,1,.45],[2.32,0,.36]],[]]
 const volta=city?
  [[[0,5,.72],[1.1,3,.52],[2.12,2,.36]],[],[[0,3,.58],[1,2,.48],[2.03,1,.37]],[[.1,0,.48]]]:
  [[[0,3,.76],[1.6,2,.5],[2.28,4,.39]],[[.42,1,.56]],[[0,5,.62],[1,4,.54],[1.8,2,.46],[2.65,1,.32]],[[0,0,.48]]]
 for(let bar=0;bar<16;bar++){
  const i=bar%8,second=bar>=8,T=bar*B
  const distant=(part+Number(second))%3===1
  const end=part===total-1&&bar===15
  const phrase=i<4?pergunta[i]:volta[i-4]
  if(!phrase.length)continue
  if(i===0||i===4||end){
   note('felt',T,i===4?-9:-14,1.65,.086,-.18)
  }
  for(const [t,d,v] of phrase){
   if(distant&&t>1.7&&i%2===0)continue
   const degree=end?0:d+(distant&&i<3?7:0)
   note('felt',T+t,degree,1.16,v*(distant?.164:.212),distant?.23:-.06)
   if(t===0&&i===0)note('felt',T+.09,-3,1.38,.046,-.15)
  }
  if(second&&i===7&&!end)note('felt',T+1.18,1,1,.038,.38)
 }
}
