module.exports=async function pack(i,boss,fix){
 const canvas=(w,h)=>{const cv=document.createElement('canvas');cv.width=w;cv.height=h;return cv.getContext('2d',{willReadFrequently:true})};
 const extra={16:[0],17:[1],18:[2],19:[3,4],20:[0],22:[1,3,4],23:[2],24:[0],26:[1],27:[2,3,4],29:[2],30:[3]}[i];
 const rear={28:[3,4],29:[0,1],31:[2]}[i];
 const selected=fix?.sources||{
   ...Object.fromEntries([105,106,133,139,142,154,158].map(n=>[n,['','back','R','backR'].map(tag=>[n+tag,[0,1,2,3,4]])])),
   ...Object.fromEntries([108,111,112].map(n=>[n,[[String(n),[0,1,2,3,4]],[n+'back',[0,1,2,3,4]],[n+'extra',[0,1,2,3]]]])),
   ...Object.fromEntries([120,121,122,123].map(n=>{
     const views=['','back','R','backR'].map(tag=>[n+tag,[0,1,2,3,4]]);
     const rows=n===123?[0,2]:[0,1,2,3];
     return [n,n===121?views:[...views,[n+'extra',rows],[n+'extraback',rows]]];
   })),
   ...Object.fromEntries([116,118,119].map(n=>{
     const views=n<118?['','back','R','backR']:['','back'];
     const rows=n===116?[0,2]:[0];
     return [n,[...views.map(tag=>[n+tag,[0,1,2,3,4]]),[n+'extra',rows],[n+'extraback',rows]]];
   })),
   117:[...['','back','turn','backR'].map(tag=>['117'+tag,[0,1,2,3,4]]),['117chain',[0,1,2,3]],['117chainback',[0,1,2,3]]],
   113:['','back','guardR','backR'].map(tag=>['113'+tag,[0,1,2,3,4]]),
   115:[['115',[0,1,2,4]],['115back',[0,1,2,4]],['115extra',[0,2]],['115grasp',[0,1]]],
   109:[...['','back','fixR','backR'].map(tag=>['109'+tag,[0,1,2,3,4]]),['109combo',[0,1,2,3]],['109comboback',[0,1,2,3]]],
   110:[['110wail',[0,1,2,3,4]],['110back',[0,1,2,3,4]]],
   100:['','back','R','backR'].flatMap(tag=>[['100'+tag,[0,1,2,3]],['100magic'+tag,[0,1,2]]]),
   102:[['102',[1,3,4]],['102back',[1,3,4]],['102swim',[0,1,2,3]]],
   127:[['127trot',[1,2,3,4]],['127back',[1,2,3,4]],['127stride',[0,2]]],
   ...Object.fromEntries([129,131].map(n=>[n,['','rear'].map(tag=>[n+tag,[0,1,2,3,4]])])),
   128:['','back','phase','rear'].map(tag=>['128'+tag,[0,1,2,3,4]]),
   144:[['144',[0,1,2,3,4]],['144rear',[0,1,2,3,4]]],
   ...Object.fromEntries([164,166,167].map(n=>{
     const rows=n===164?[0,1]:[0];
     if(n===167)return [n,[['167',[0,1,2,3,4]],['167rear',[0]],['167back',[1,2,3,4]],['167extra',rows],['167extraback',rows]]];
     return [n,[[String(n),[0,1,2,3,4]],[n+'back',[0,1,2,3,4]],[n+'extra',rows],[n+'extraback',rows]]];
   })),
   162:['','back','R','backR','extra','extraback','extraR','extrabackR'].map(tag=>['162'+tag,[0,1,2,3,4]]),
   153:['','back','fixR','backR','extra','extraback','extraR','extrabackR'].map(tag=>['153'+tag,[0,1,2,3,4]]),
   156:[['156',[0,1,2,3,4]],['156back',[0,1,2,3,4]],['156ritual',[0,1]]],
   159:[...['','rear','R','backR'].map(tag=>['159'+tag,[0,1,2,3,4]]),['159ritual',[0,1,2,3]]],
   155:[...['','back','fixR','backR'].map(tag=>['155'+tag,[0,1,2,3,4]]),['155fire',[0,1,2,3]]],
   150:[['150walk',[0]],['150',[1,2,3,4]],['150back',[0,1,2,3,4]],['150breath',[0]],['150rearcone',[0,2]]],
   151:[...['','back','R','backR'].map(tag=>['151'+tag,[0,1,2,3,4]]),['151summon',[0,1,2,3]]],
   146:[['146',[0,1,2,3,4]],['146back',[0,1,2,3,4]],['146extra',[0]],['146extraback',[0]]],
   ...Object.fromEntries([134,135].map(n=>[n,[[String(n),[0,1,2,3,4]],[n+'back',[0,1,2,3,4]],n===134?['134pulse',[1,3]]:['135extra',[0,2]]]])),
   ...Object.fromEntries([137,138].map(n=>{
     const rows=n===137?[0,2]:[0,1,2,3];
     const views=['','back','R','backR'].map(tag=>[n+tag,[0,1,2,3,4]]);
     return [n,[...views,[n+'extra',rows],[n+'extraback',rows],...(n===138?[['138seat',[0]]]:[])]];
   })),
   125:[['125',[0,1,2,3,4]],['125back',[0,1,2,3,4]],['125volley',[0,1]],['125backvolley',[0,1]]],
   ...Object.fromEntries([101,103,104,107,114,124,126,130,132,136,140,141,143,145,147,148,149,152,157,160,161,163,165].map(n=>[n,['','back'].map(tag=>[n+tag,[0,1,2,3,4]])])),
   96:['','back'].map(tag=>['96'+tag,[0,1,2,3,4]]),
   97:['','back'].map(tag=>['97'+tag,[0,1,2,3,4]]),
   98:['','back','kit','kitback','phase','phaseback'].map(tag=>['98'+tag,[0,1,2,3,4]]),
   99:[['99',[0,1,2,3,4]],['99back',[0,1,2,3,4]],['99combo',[0,1,2]],['99comboback',[0,1,2]]],
   93:[...['','back','R','backR'].map(tag=>['93'+tag,[0,1,2,4]]),['93hit',[0,1,2,3]],['93cast',[1,2]],['93sling',[0,3]]],
   92:[...['','back','R','backR'].map(tag=>['92'+tag,[0,1,2,3,4]]),['92hit',[0,1,2,3]]],
   94:[['94',[0,1,2,3]],['94snare',[0]],...['back','R','backR'].map(tag=>['94'+tag,[0,1,2,3,4]]),['94hit',[0,1,2,3]]],
   95:['','back'].map(tag=>['95'+tag,[0,1,2,3,4]]),
   88:['','away','right3','awayR'].map(tag=>['88'+tag,[0,1,2,3,4]]),
   89:[['89',[0,1,2,3,4]],['89rearFix',[0,1,2,3,4]]],
   ...Object.fromEntries([90,91].map(n=>[n,(n===91?['','back','R','backR']:['','back']).map(tag=>[n+tag,[0,1,2,3,4]])])),
   ...Object.fromEntries([84,86,87].map(n=>[n,(n===87?['','back']:['','back','R','backR',...(n===86?['mage','mageback','mageR','magebackR']:[])]).map(tag=>[n+(n===86&&tag==='back'?'rearFix':tag),[0,1,2,3,4]])])),
   85:[['85',[0,1,2,3,4]],['85back',[0,1,2,3,4]],['85rightFix',[0]],['85R',[1,2,3,4]],['85backR',[0,1,2,3,4]]],
   80:[[80,[0,1,2,3,4]],['80back',[0,1,2,3,4]],['80extra',[0,1]]],
   81:['','rear2','right2','backR'].map(tag=>['81'+tag,[0,1,2,3,4]]),
   82:[...['','back','right2','backR'].map(tag=>['82'+tag,[0,1,2,3,4]]),['82steam',[0,1,2,3]]],
   83:[[83,[0,1,2,3,4]],['83back',[0,1,2,3,4]]],
   ...Object.fromEntries([76,77,78,79].map(n=>[n,(n===76?['','back']:['','back','R','backR']).map(tag=>[n+(tag==='R'&&n<79?'rightFix':tag),[0,1,2,3,4]])])),
   '-1':[['archwalk',[0]],['arch0',[1,2,3,4]],['arch1',[0,1,2,3,4]],['arch2',[1,2,3,4]]],
   ...Object.fromEntries([72,73,74,75].map(n=>[n,(n===72?[n,n+'b']:[n,n+'b',n===74?'74clean':n+'r',n+'back',...(n===75?['75heat']:[])]).map(key=>[key,key==='75heat'?[0,1,2,3]:[0,1,2,3,4]])])),
   ...Object.fromEntries([68,69,70].map(n=>[n,[[n,[0,1,2,3,4]],[n+'plus',[0,1,3,4]],['68fix',[n-68]]]])),
   71:[[71,[1,2,3,4]],['68fix',[3]],['71plus',[0,1,2,3,4]]],
   64:[[64,[0,1,2,3,4]],['64plus',[0,1,2,3,4]]],
   65:[[65,[0,1,3,4]],['65fix',[0]],['65plus',[0,1,2,3,4]],['65prep',[0,1]]],
   66:[[66,[1,2,3]],['65fix',[1,2,3,4]],['66plus',[2,3]],['66idle',[1]]],
   67:[[67,[0,1,2,3,4]],['67fix',[0,1,2,3,4]],['65prep',[2,3]]],
   60:[[60,[0,1,2,3]],['60dash',[0]],['60plus',[0,1,2,3,4]]],
   61:[[61,[0,1,2,3,4]],['61plus',[0,1,2,3,4]],['61right',[1,2,3,4]]],
   62:[[62,[0,1,2,3]],['60dash',[1]],['62plus',[0,1,2,3,4]]],
   63:[[63,[0,1,2,3,4]],['63plus',[0,1,2,3,4]],['63bloom',[0,1,2,3]]],
   56:[[56,[0,1,2,3,4]],['56plus',[0,1,2,3,4]]],
   57:[[57,[0,1,2,3,4]],['57plus',[0,1,2,3,4]],['57right',[0,1,2,3,4]]],
   58:[[58,[0,1,2,3,4]],['58plus',[0,1,2,3,4]]],
   59:[[59,[0,1,2,3,4]],['59plus',[0,1,2,3,4]]],
   52:[[52,[0,1,2,3,4]],['52rock',[2]],['54still',[3,4]]],
   53:[[53,[0,1,2,3,4]],['52rock',[3]],['53idle',[0,1]]],
   54:[[54,[0,1,2,3,4]],['54still',[0,1,2]]],
   55:[[55,[0,1,2,3,4]],['53idle',[2,3,4]]],
   48:[[48,[0,1,2,3]],['51slam',[2,3,4]],['48right',[0,1,2,3,4]],['48extra',[0,1,2]]],
   49:[[49,[0,1,2,3,4]],['49side',[0,1,2,3,4]],['49bash',[0,2]],['48extra',[4]]],
   50:[[50,[0,1,2,3,4]],['50side',[0,1,2,3,4]],['50extra',[0,1]]],
   51:[[51,[0,1,3]],['51slam',[0,1]],['51right',[0,1,2,3,4]],['50extra',[2,3,4]]],
   44:[[44,[0,1,2,3,4]],['44extra',[0,1,2]],['44rest',[3,4]]],
   45:[[45,[0,1,2,3,4]],['44extra',[3,4]],['44fix',[4]]],
   46:[[46,[0,1,2,3,4]],['46verse',[0,1,2,3,4]],['44rest',[1,2]]],
   47:[[47,[0,1,2,3,4]],['47side',[0,1,2,3,4]],['47hymn',[0,1,2,4]],['44fix',[0]]],
   40:[[40,[0,1,2,3,4]],['40extra',[0,1,2]]],
   41:[[41,[0,1,2,3,4]],['41b',[0,1,2,3,4]],['41c',[0,1,2,3,4]],['40extra',[4]]],
   42:[[42,[0,1,2,3,4]],['40extra',[3]]],
   43:[[43,[0,1,2,3,4]],['43b',[0,1,2,3,4]],['43side',[0,1,2,3,4]],['43recovery',[1,2,3,4]]],
   36:[[36,[0,1,2,3,4]],['36extra',[0]],['36idle',[0,1]]],
   37:[[37,[0,1,2,3,4]],['36extra',[1,2,3]]],
   38:[[38,[0,1,2,3,4]],['38side',[0,1,2,3,4]],['38buff',[0,1,2,3,4]]],
   39:[[39,[0,1,2,3,4]],['36extra',[4]],['36idle',[2,3]]],
   32:[[32,[0,1,2,3]],['32side',[3,4]],['32extra',[0]],['32cast',[0,1]],['32back',[3]]],
   33:[[33,[0,1,2,3,4]],['32extra',[1]]],
   34:[[34,[0,1,2,3]],['32back',[0,1]],['34side',[4]],['32right',[0,1,2]]],
   35:[[35,[0,1,2,3,4]],['32back',[4]]]
 }[i];
 const lines=fix?fix.lines:i===150?12:selected?selected.reduce((n,p)=>n+p[1].length,0):i===30?11:i===25?15:boss?10:5+(extra?.length||0)+(rear?.length||0);
 const out=canvas(640,128*lines),sheet=canvas(440,88*lines),cells=[];
 sheet.fillStyle='#253040';sheet.fillRect(0,0,440,88*lines);
 const sources=i===25?[i,i+'b',i+'c']:boss?[i,i+'b']:extra?[i,(i<20?'16':i<24?'20':i<28?'24':'28')+'extra']:[i];
 if(i===30)sources.push('30side');
 if(rear)sources.push('28rear');
 for(const source of selected?selected.map(p=>p[0]):sources){
   const image=new Image();image.src=(fix?'/evidencia/especiais/':'/evidencia/lotes-iso/iso')+source+'.png';await image.decode();
   const W=image.width,H=image.height,g=canvas(W,H);g.drawImage(image,0,0);
   const data=g.getImageData(0,0,W,H),p=data.data;
   // A máscara clara do xamã é cercada por contorno escuro. Remova apenas o fundo conectado.
   if(fix||i>=84&&i<=167||source==='79R'||String(source).startsWith('82')){
     const pending=[0];
     while(pending.length){
       const a=pending.pop();
       if(a<0||a>=p.length||!p[a+3])continue;
       const lo=Math.min(p[a],p[a+1],p[a+2]),hi=Math.max(p[a],p[a+1],p[a+2]);
       if(lo<=145||hi-lo>=67)continue;
       p[a+3]=0;
       pending.push(a-4,a+4,a-4*W,a+4*W);
     }
   }
   const white=p[3]>128&&Math.min(...p.slice(0,3))>180;
   for(let a=0;a<p.length;a+=4){
     const lo=Math.min(p[a],p[a+1],p[a+2]),hi=Math.max(p[a],p[a+1],p[a+2]);
     if(source==='77backR'&&lo>155&&hi-lo<42||source==='79backR'&&p[a+3]<222||(fix||i===-1||i>=72&&i<=167)&&p[a+3]<195||i===68&&source==='68fix'&&p[a+3]<230||i>=68&&i<=71&&p[a+3]<175||i===61&&p[a+3]<180||i>=56&&i<=59&&p[a+3]<190||source==='54still'&&p[a+3]<224||source==='32cast'&&p[a+3]<235||p[a+3]<100||white&&lo>175&&hi-lo<25)p[a+3]=0;
   }
   g.putImageData(data,0,0);
   // Busca vales de transparência entre vizinhos. Mantém os cristais e outros componentes soltos.
   function cuts(size,weight){
     return Array.from({length:6},(_,j)=>{
       if(!j||j===5)return j?size:0;
       const mid=Math.round(j*size/5),range=Math.floor(size*(fix ? .055 : .032));
       let result=mid,min=Infinity;
       for(let z=mid-range;z<=mid+range;z++){
         const score=weight(z)+Math.abs(z-mid)*.07;
         if(score<min){result=z;min=score}
       }
       return result;
     });
   }
   const alpha=(x,y)=>p[(y*W+x)*4+3]>125;
   const ys=cuts(H,y=>{let sum=0;for(let x=0;x<W;x++)sum+=alpha(x,y);return sum});
   if(source==='57right')ys[3]=Math.round(H*.586);
   if(source==='57plus')ys[4]=Math.round(H*.756);
   if(source==='51slam'){ys[3]=Math.round(H*.544);ys[4]=Math.round(H*.747);}
   if(source==='40extra')ys[3]=Math.round(H*.552);
   if(source==='36extra')ys[4]=Math.round(H*.739);
   if(source==='24extra')ys[4]=Math.round(H*.735);
   for(let row=0;row<5;row++){
     if(selected){if(!selected.find(p=>p[0]===source)[1].includes(row))continue;}
     else if(source!==i&&source!=='30side'){const rows=source==='28rear'?rear:extra;if(rows&&!rows.includes(row))continue;}
     let top=ys[row],bottom=ys[row+1];
     if(source==='104'&&row===2)top=492;

     if(source==='107back'&&row===4)top=990;
     // Separa a auréola do cântico da barra da capa e o sopro da asa vizinha.
     if(source==='24extra'||source==='25c'){
       for(let y=top;y<bottom;y++)for(let x=0;x<W;x++){
         const a=(y*W+x)*4;
         if(source==='24extra'&&(row===3||row===4)&&y>=ys[4]-13&&y<ys[4]+5&&x>W*.4&&x<W*.6)p[a+3]=0;
         if(source==='25c'&&row===4&&x<W*.4&&x>W*.38&&p[a]>p[a+2]*2)p[a+3]=0;
         if(p[a+3]<200&&(y<top+6||y>=bottom-6))p[a+3]=0;
       }
       g.putImageData(data,0,0);
     }
     const xs=cuts(W,x=>{let sum=0;for(let y=top;y<bottom;y++)sum+=alpha(x,y);return sum});
     // A ponta do raio passa sobre o cabelo da pose seguinte.
     const arrow=source==='arch1'&&row===4;
     if(source==='93cast'&&row===2)xs[3]=Math.round(.605*W);
     if(source==='archwalk'&&row===0)xs[1]=Math.round(W*.219);
     if(source==='104'&&row===2)xs[3]=766;
     if(source==='125backvolley'&&row===1)xs[1]=Math.round(W*.206);
     if(source==='133R'&&row===2)xs[4]=Math.round(W*.81);
     // A estocada de gelo passa acima da capa vizinha.
     if(source==='164'&&row===0){xs[1]=267;xs[2]=513;}
     if(source==='164extra'&&row===1)xs[1]=264;
     // O chicote passa abaixo da coroa na frente e acima da raiz nas costas.



     if(source==='157'&&row===0)xs[1]=Math.round(W*.211);
     // A lâmina do assassino avança por baixo da fumaça da pose anterior.
     if(source==='146extraback'&&row===0)xs[1]=Math.round(W*.215);
     if(source==='139'&&(row===0||row===2))xs[1]=Math.round(W*.212);
     if(source==='129'&&row===0)xs[2]=Math.round(W*.415);
     if(source==='121backR'&&row===2)xs[3]=Math.round(W*.619);
     if((source==='109fixR'||source==='109backR')&&row===3){xs[3]=758;xs[4]=1016;}
     if(source==='107back'&&row===4)xs[1]=263;
     const bolt=source==='51slam'&&row===2;
     for(let col=0;col<5;col++){
       let l=W,t=H,r=0,b=0,edge=0,count=0,layer=g;
       // A ponta do raio desce por baixo do manto da pose anterior.
       // O chicote e os esporos atravessam a divisão acima do ombro vizinho.
       const tip=(source==='165'||source==='105backR'||source==='106backR')&&row===2&&(col===2||col===3);
       const divide=y=>source==='165'?(y<650?757:731):source==='105backR'?(y<539?797:735):(y<529?794:756);
       if(tip){
         layer=canvas(W,H);
         for(let y=top;y<bottom;y++){
           const a=col===2?xs[2]:divide(y),b=col===2?divide(y):xs[4];
           layer.drawImage(g.canvas,a,y,b-a,1,a,y,b-a,1);
         }
         xs[3]=col===2?802:source==='165'?722:732;
       }
       const rune=(source==='84'||source==='154back'||source==='158'||source==='167'||source==='165'||source==='165back')&&row===(i===165?2:3)&&(col===1||col===2);
       const runeCut=y=>source==='165'?(y<641?514:483):source==='165back'?(y<629?466:515):
         source==='167'?(y<892?502:458):source==='158'?(y<890?489:451):source==='154back'?(y<844?426:471):Math.round(W*(y<H*.725?.402:.35));
       if(rune){
         layer=canvas(W,H);
         for(let y=top;y<bottom;y++){
           const split=runeCut(y),a=col===1?xs[1]:split,bx=col===1?split:tip?divide(y):xs[3];
           layer.drawImage(g.canvas,a,y,bx-a,1,a,y,bx-a,1);
         }
         xs[2]=Math.round(W*(col===1?.412:.34));
       }
       if(arrow&&(col===1||col===2)){
         layer=canvas(W,H);
         for(let y=top;y<bottom;y++){
           const split=Math.round(W*(y<H*.857?.367:.399));
           const a=col===1?xs[1]:split,bx=col===1?split:xs[3];
           layer.drawImage(g.canvas,a,y,bx-a,1,a,y,bx-a,1);
         }
         xs[2]=Math.round(W*(col===1?.399:.367));
       }
       if(bolt&&(col===2||col===3)){
         layer=canvas(W,H);
         for(let y=top;y<bottom;y++){
           const split=Math.round(W*(y<H*.412?.623:.602));
           const a=col===2?xs[2]:split,bx=col===2?split:xs[4];
           layer.drawImage(g.canvas,a,y,bx-a,1,a,y,bx-a,1);
         }
         xs[3]=Math.round(W*(col===2?.623:.602));
       }
       for(let y=top;y<bottom;y++)for(let x=xs[col];x<xs[col+1];x++)if(alpha(x,y)){
         if(tip&&(x<divide(y))!==(col===2))continue;
         if(rune&&(x<runeCut(y))!==(col===1))continue;
         if(arrow&&layer!==g&&(x<Math.round(W*(y<H*.857?.367:.399)))!==(col===1))continue;
         if(bolt&&layer!==g&&((x<W*(y<H*.412?.623:.602))!==(col===2)))continue;
         if(x===xs[col]||x===xs[col+1]-1||y===top||y===bottom-1)edge++;
         l=Math.min(l,x);t=Math.min(t,y);r=Math.max(r,x);b=Math.max(b,y);count++;
       }
       if(count<W*H*.002)throw Error('Célula vazia '+i+'/'+cells.length);
       cells.push({g:layer,l,t,w:r-l+1,h:b-t+1,edge,count});
     }
   }
 }
 // As quatro ações curtas compartilham uma prancha de duas vistas.
 if(fix?.compact){
   const raw=cells.splice(0);
   for(const row of [0,1,4,4,4,2,3,4,4,4])cells.push(...raw.slice(row*5,row*5+5));
 }
 // Lote 14 termina sempre em especial de costas, repouso de costas e de frente.
 if(i>=68&&i<=70)cells.splice(35,0,...cells.splice(45,5));
 if(i===75){
   for(let k=0;k<5;k++)[cells[105+k],cells[115+k]]=[cells[115+k],cells[105+k]];
 }
 if(i===127){
   const stride=cells.splice(40,10);
   cells.unshift(...stride.slice(0,5));
   cells.splice(25,0,...stride.slice(5));
 }
 if(i===115){
   // Primeiro abre os braços, depois alcança o alvo e fecha as garras.
   const grasp=cells.splice(50,10);
   for(const offset of [0,5])cells.splice(offset===0?15:40,0,...[2,1,0,3,4].map(k=>grasp[offset+k]));
 }
 if(i===102){
   const swim=cells.splice(30,20);
   cells.splice(0,0,...swim.slice(0,5));
   cells.splice(10,0,...swim.slice(10,15));
   cells.splice(25,0,...swim.slice(5,10));
   cells.splice(35,0,...swim.slice(15));
 }
 if(i===93){
   const casts=cells.splice(100,20);
   cells.splice(15,0,...casts.slice(10,15));
   cells.splice(40,0,...casts.slice(0,5));
   cells.splice(65,0,...casts.slice(5,10));
   cells.splice(90,0,...casts.slice(15));
 }
 if(i===71)cells.unshift(...cells.splice(15,5));
 if(i===65)cells.splice(10,0,...cells.splice(20,5));
 if(i===66){
   cells.unshift(...cells.splice(15,5));
   cells.splice(30,0,...cells.splice(45,5));
   cells.push(...cells.splice(35,5));
 }
 if(i===150){
   // As asas abrem antes do sopro. A névoa só aparece na soltura.
   cells[56]=cells[62];cells[59]=cells[64];cells.length=60;
 }
 if(i===67)[cells[27],cells[28]]=[cells[28],cells[27]];
 if(i===52||i===53){
   const front=i===52?25:30;
   for(let k=0;k<5;k++)[cells[front+k],cells[35+k]]=[cells[35+k],cells[front+k]];
 }
 if(i===55)cells.splice(25,0,...cells.splice(30,5));
 if(i===48)cells.push(...cells.splice(25,10));
 if(i===51)cells.splice(15,0,...cells.splice(10,5));
 const scale=Math.min(68/cells.slice(0,10).map(c=>c.h).sort((a,b)=>a-b)[5],...cells.map(c=>Math.min(120/c.w,102/c.h)));
 const problems=[],hashes=new Set();
 for(const [j,{g,l,t,w,h,edge,count}] of cells.entries()){
   const x=j%5*128,y=Math.floor(j/5)*128,factor=i===164&&j>=25&&j<50?1.1:i===165&&j>=25?1.09:i===167&&j>=30&&j<50?1.06:i===162&&j%100>=25&&j%100<50?1.07:i===161&&j>=25?1.07:i===157&&j>=25?1.1:i===156&&j>=25&&j<50?1.07:i===158&&j>=25&&j<50?1.08:i===159&&j>=75&&j<100?1.09:i===153&&j>=50&&j<75?.92:i===155&&j>=25&&j<50?1.1:i===155&&j>=75&&j<100?1.09:i===155&&j>=50&&j<75?.93:i===149&&j>=25?1.12:i===148&&j>=25?1.07:i===146&&j>=25&&j<50?1.1:i===145&&j>=25?1.08:i===142&&j>=75?1.1:(i===140||i===141)&&j>=25?1.06:i===133&&j>=25?1.10:i===132&&j>=25?1.1:i===128&&j>=75?1.13:i===129&&j>=25?1.09:i===128&&j>=25&&j<50?1.08:i===125&&j>=25&&j<50?1.08:i===126&&j>=25?1.1:i===122&&j>=50?1.1:i===123&&j>=25&&j<100?1.08:i===120&&j>=75&&j<100?1.07:i===117&&j>=50&&j<75?1.13:i===117&&j>=100?1.09:i===118&&j>=25&&j<50?1.09:i===116&&j>=25&&j<50?1.07:i===113&&j>=50?1.09:i===114&&j>=25?1.07:i===109&&j>=25&&j<50?1.1:i===109&&j>=50&&j<75?.98:i===109&&j>=100?1.05:i===110&&j>=25?1.1:i===104&&j>=25?1.09:i===105&&j>=25?1.08:i===106&&j>=50?1.09:(i===101||i===103)&&j>=25?1.08:i===99&&(j>=25&&j<50||j>=65)?1.1:i===98&&j>=50&&j<100?1.09:i===94&&j>=20&&j<25?1.14:i===94&&j>=75&&j<100?1.1:i===89&&j>=25?1.09:i===91&&j>=50?1.09:i===86&&j>=100?1.1:i===85&&j>=50&&j<55?1.11:i===54&&j>=25?1.12:i===48&&j>=50&&j<65?1.13:i===51&&(j>=10&&j<15||j>=20&&j<25)?.96:i===42&&j>=25?1.18:i===40&&j>=25?1.08:i===36&&j>=30?1.09:i===39&&j>=30?1.06:i===34&&j>=20&&j<30?1.19:i===32&&j>=35?1.16:i===34&&j>=45?[1,1,1.12,1.29,1.46][j%5]:i===28&&j>=25?1.13:i===24&&j>=25?1.24:i===26&&j>=25||i===27&&j>=25?1.15:1,dw=Math.round(w*scale*factor),dh=Math.round(h*scale*factor);
   // Na segunda prancha da matriarca, o dorso foi desenhado na diagonal oposta.
   const reverse=i>=137&&i<=167||i===133||i>=120&&i<=123||i===116||i===117||i===113||i===109||i===104&&j<25||i===105||i===106||i===100||i>=92&&i<=94||i===89&&j>=25||i===88||i===91||i>=84&&i<=86||i===81||i===82||i>=77&&i<=79||i>=73&&i<=75||i===66&&j>=20&&j<25||i===61||i===57||i>=48&&i<=51||i===47||i===44&&(j<5||j>=20&&j<25||j>=30&&j<40||j>=45)||i===43||i===38||i===32||i===34||i===30&&(j<5||j>=20&&j<30||j>=35&&j<50)||i===15&&((j>=30&&j<40)||j>=45)||i===18&&j>=20&&j<25||
     i===22&&(j<5||j>=20&&j<25)||i===21&&(j<5||j>=20&&j<25);
   // Os pés do morcego permanecem acima do solo mesmo quando a asa desce.
   const jump=fix?.sources[0][0];
   const lift=(jump==='enemy_cave_stalker_cat'||jump==='enemy_abyssal_hound')&&Math.floor(j/5)%5===1?[0,0,14,5,0][j%5]:
     jump==='enemy_abyssal_riftstalker'&&j<10||jump==='boss_ithryndor'&&Math.floor(j/5)%5===2?[0,0,12,6,0][j%5]:
     i===167?(j>=50?[8,5,14,10,8][j%5]:[8,11,14,12,9,8,10,12,11,9,7,12,4,6,8,8,13,10,8,7,10,13,8,5,7][j%25]):
     i===166&&j>=50?[0,12,4,2,0][j%5]:i===148&&j%25===17?7:i===145&&j%25<5?[0,6,15,2,0][j%5]:
     i===146&&j===17?12:i===146&&j===18?0:i===146?(j>=50?[8,13,9,10,8][j%5]:[8,11,15,12,9,8,10,12,10,8,8,12,6,7,8,10,19,0,5,8,11,15,10,7,8][j%25]):
     i===142&&j%25===17?-5:i===140?[7,10,13,11,8,7,9,11,10,8,8,12,5,6,8,7,12,14,10,8,10,12,9,6,7][j%25]:i===135?[7,12,16,11,7,8,11,13,11,8,10,15,0,4,8,9,11,13,10,8,8,10,15,10,7][j%25]:i===129?[9,14,17,11,7,8,12,14,10,6,13,16,1,5,10,9,13,16,10,8,9,5,3,6,8][j%25]:i===127&&j%25>=15&&j%25<20?[0,0,14,0,0][j%5]:i===116?[6,9,11,8,6,5,7,9,8,6,6,11,3,4,5,7,10,5,8,7,5,9,12,9,6][j%25]:i===114?[6,11,15,10,7,8,11,13,11,8,12,15,1,5,10,9,13,16,10,8,9,5,3,6,8][j%25]:
     i===115?[5,9,11,8,6,6,8,10,8,7,8,12,4,5,7,7,10,3,4,6,6,10,13,8,5][j%25]:i===108||i===110?[7,10,13,10,7,7,9,11,10,8,7,11,3,5,6,7,4,12,10,8,7,11,14,10,8][j%25]:i===107?[7,10,13,11,8,7,9,11,10,8,7,11,2,4,6,7,4,12,10,8,7,11,14,10,8][j%25]:i===102?[4,6,8,6,4,4,5,7,7,5,5,4,6,5,4,4,6,9,6,5,4,8,9,7,5][j%25]:i===95&&j%25>=15&&j%25<20?[0,3,6,0,0][j%5]:i===88?[10,13,15,11,9,10,12,14,13,11,14,19,0,3,9,9,10,5,8,10,11,15,18,14,11][j%25]:
     i===90&&(j%25>=15)?[0,2,9,1,0][j%5]:i===87&&j%25>=20?[0,4,13,2,0][j%5]:i===80&&j>=50?[0,5,14,0,0][j%5]:i===72&&(j>=15&&j<20||j>=25&&j<30)?[2,10,17,0,2][j%5]:i===71?((j>=10&&j<15||j>=20&&j<25)?[11,15,1,6,10]:[5,7,11,13,9])[j%5]:i===64?[5,8,10,8,6][j%5]:i===67&&(j===12||j===22||j===17||j===27)?7:(i===60||i===62)&&j>=20&&j<25?[6,7,16,12,6][j%5]:i===60?[4,7,9,8,6][j%5]:i===62?[6,9,8,6,4][j%5]:i===58&&(j===12||j===22)?7:i===54&&j<10?[0,4,10,0,0][j%5]:i===54&&(j===12||j===22)?9:i===45&&j<10?[9,12,14,11,8][j%5]:i===45&&j>=20&&j<25?8:
     i===46||i===47?[5,7,9,8,6][j%5]:i===41&&j>=35&&j<45?[9,14,8,0,5][j%5]:i===36&&j<10?[3,0,4,8,5][j%5]:i===36&&(j===12||j===22)?9:
     i===37&&j<10?[0,4,16,6,0][j%5]:i===37&&j===22?10:
     i===39&&(j===16||j===26)?18:i===32?[5,7,9,7,5][j%5]:i===35?(j===13||j===23?0:[6,9,11,8,6][j%5]):i===29?[6,9,11,8,6][j%5]:i===31&&j<10?[2,5,8,6,3][j%5]:i===17?[9,10,5,6,8][j%5]:i===19&&[2,7,17,22].includes(j)?10:
     i===22&&(j===17||j===22)?15:i===23?[4,6,8,6,4][j%5]:0;
   // O extremo do jato não é o ponto de apoio da rainha.
   const jet=i===21&&j===17||i===25&&j===72;
   out.save();out.translate(x+64+(jet?4:0),y+106-lift+(jet?9:0));out.scale(reverse?1:-1,1);out.imageSmoothingQuality='high';
   out.drawImage(g.canvas,l,t,w,h,-Math.round(dw/2),-dh,dw,dh);out.restore();
   sheet.drawImage(out.canvas,x,y,128,128,j%5*88,Math.floor(j/5)*88,88,88);
   const pixels=out.getImageData(x,y,128,128).data;
   let hash=0;for(const v of pixels)hash=Math.imul(hash,31)+v|0;
   hashes.add(hash);
   if(edge>8||count<cells[5].count*.40||count>cells[5].count*1.85)problems.push({j,edge,count});
 }
 return {atlas:out.canvas.toDataURL('image/webp',.97).split(',')[1],preview:sheet.canvas.toDataURL().split(',')[1],problems,unique:hashes.size};
}
