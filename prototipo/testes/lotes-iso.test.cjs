const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const lots=require('../criaturas-lotes-iso.js'),iso=require('../criaturas-isometricas.js');
const root=path.resolve(__dirname,'..'),data=require('../aventura-dados.js').enemies;
const batches=Array.from({length:42},(_,i)=>require('../evidencia/lotes-iso/fichas-'+String(i+1).padStart(2,'0')+'.json'));
test('Wyrm alcança as 75 poses entre solo, voo, ataques e pouso',()=>{
 const id='enemy_cindershard_wyrm',poses=new Set();
 for(const dir of ['downRight','upRight'])for(let k=0;k<16;k++){
   for(const phase of [{},{flight:k/16},{grounded:k/15}])
     poses.add(lots.index(id,[1,k],dir,'',phase));
   for(const [action,row] of Object.entries(require('../criaturas-fichas.js')[id][2])){
     poses.add(lots.index(id,[row,k],dir,action));
     poses.add(lots.index(id,[row,k],dir,action,{flight:k/16}));
   }
 }
 assert.deepEqual(poses,new Set(Array.from({length:75},(_,j)=>j)));
});
test('Fila isométrica cobre o catálogo sem repetir a amostra',()=>{
 const rows=batches.flat();
 assert.equal(rows.length,168);
 assert.equal(iso.ids.length,10);
 assert.equal(lots.ids.length,168);
 assert.deepEqual([...iso.ids,...lots.ids].sort(),Object.keys(data).sort());
 assert.deepEqual([...iso.ids,...rows.map(x=>x.id)].sort(),Object.keys(data).sort());
 assert.ok(rows.every(x=>x.acoes.length&&x.alturaPx>0&&x.chefe===!!data[x.id].boss));
});
test('Arte integrada usa fichas, dimensões, ciclos e contatos válidos',()=>{
 for(const id of lots.ids){
   const [i,cycle,idle,speed,normal,special,contacts,aliases]=lots.catalog[id];
   const card=batches.flat()[i];
   assert.equal(card.id,id);
   assert.ok([cycle,idle,speed,normal,special].every(x=>x>0));
   assert.ok(contacts.every(x=>Number.isInteger(x)&&x>=1&&x<=4));
   const extended=card.chefe||card.mini;
   const lines=i===164?14:i===165?10:i===166||i===167?12:i===162?40:i>=160&&i<=163?10:i===156?12:i===157?10:i===158?20:i===159?24:i===152?10:i===153?40:i===154?20:i===155?24:i===151?24:i===150?12:i===148||i===149?10:i===146?12:i===142?20:i>=140&&i<=147?10:i===136?10:i===137?24:i===138?29:i===139?20:i===132?10:i===133?20:i===134||i===135?12:i===128?20:i>=129&&i<=131?10:i===125?14:i>=124&&i<=127?10:i===120||i===122?28:i===121?20:i===123?24:i===116?24:i===117?28:i===118||i===119?12:i===112?14:i===113?20:i===114?10:i===115?12:i===109?28:i===108||i===111?14:i===110?10:i===105||i===106?20:i===100?28:i>=101&&i<=107?10:i===99?16:i===98?30:i===96||i===97?10:i>=92&&i<=94?24:i===95?10:i===88||i===91?20:i===89||i===90?10:i===86?40:i===84||i===85?20:i===87?10:i===80?12:i===81?20:i===82?24:i===83?10:i>=77&&i<=79?20:i===76?10:i===75?24:i===73||i===74?20:i===72?10:i>=68&&i<=71?10:i>=64&&i<=67?(i%2?12:10):i===61||i===63?14:i===60||i===62?10:i===57?15:i>=56&&i<=59?10:i===41?16:i===43?19:i===25?15:extended?10:({16:6,17:6,18:6,19:7,20:6,22:8,23:6,24:6,26:6,27:8,28:7,29:8,30:11,31:6,32:10,33:6,34:10,35:6,36:8,37:8,38:15,39:8,40:8,42:6,44:10,45:8,46:12,47:15,48:15,49:13,50:12,51:13,52:8,53:8,54:8,55:8}[i]||5);
   assert.equal(contacts.length,lines-2);
   const file=fs.readFileSync(path.join(root,'arte/lotes-iso',i+'.webp'));
   assert.equal(file.toString('ascii',12,16),'VP8X');
   assert.equal(file.readUIntLE(24,3)+1,640);
   assert.equal(file.readUIntLE(27,3)+1,lines*128);
   const actions={...require('../criaturas-fichas.js')[id][2],...lots.phaseActions[id]};
   for(const alias of Object.keys(aliases))assert.ok(Object.hasOwn(actions,alias),alias);
   const poses=new Set();
   for(const dir of ['upRight','downRight']){
     for(const [act,row] of [['',1],...Object.entries(actions),...(actions.voidGreatsword?[['voidGreatsword',5]]:[])]){
       const frames=Array.from({length:16},(_,k)=>lots.index(id,[row,k],dir,act));
       assert.ok(frames.every((n,k)=>Number.isInteger(n)&&n>=0&&
         (lots.fixIndex(id,[row,k],dir,act)!=null?n===lots.fixIndex(id,[row,k],dir,act)&&n<lots.fixOffset+lots.fixRows[id]*5:n<lines*5)),act);
       if(act==='litany'){
         assert.equal(new Set(frames).size,16);
         for(let k=0;k<40;k++)poses.add(lots.index(id,[row,k<24?0:8],dir,act,{progress:k<24?k/24:(k-24)/16}));
       }else if(act==='action_burrow_matron_special')assert.equal(new Set(frames).size,15);
       else if(((i===81||i>=65&&i<=72)&&row===1)||((i===65||i===67)&&row===5))assert.equal(new Set(frames).size,10);
       else if(act==='action_cave_mite_queen_special'||act==='doomVerse')assert.equal(new Set(frames).size,10);
       else assert.equal(new Set(frames).size,5,id+' '+act);
       if(row>=4)assert.notEqual(frames[7],frames[8]);
       frames.forEach(n=>poses.add(n));
       if(id==='enemy_rimelock_colossus'&&row>=4){
         for(const stage of [2,3])for(let k=0;k<16;k++)
           poses.add(lots.index(id,[row,k],dir,act,{stage}));
       }
       if(id==='enemy_fungal_patriarch'&&row===5){
         for(const bloom of [2,3])for(let k=0;k<16;k++)
           poses.add(lots.index(id,[row,k],dir,act,{bloom}));
       }
       // Só contam índices novos. O espelho da mesma célula não aumenta a cobertura.
       for(const facing of [-1,1])for(let k=0;k<16;k++){
         const index=lots.index(id,[row,k],dir,act,{facing});
         const authored=lots.fixIndex(id,[row,k],dir,act,{facing});
         assert.ok(Number.isInteger(index)&&index>=0&&
           (authored!=null?index===authored&&index<lots.fixOffset+lots.fixRows[id]*5:index<lines*5),id+' '+act);
         poses.add(index);
       }
     }
   }
   assert.ok(poses.size>=(extended?40:20),id+' '+poses.size);
 }
});
test('Lote 42 separa glóbulo, salva simultânea, drenagem e grito nas quatro diagonais',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[41].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing}));
       assert.equal(new Set(seq).size,5);
       if(row>=4){
         assert.deepEqual(player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)}),[row,8]);
         assert.notEqual(seq[7],seq[8]);
         contacts.add(seq[8]);
       }
       seq.forEach(n=>seen.add(n));
     }
     assert.equal(contacts.size,card.acoes.length);
   }
   assert.deepEqual(seen,new Set(Array.from({length:[70,50,60,60][i]},(_,j)=>j)));
 }
});
test('Lote 41 distingue lança e estocada do Arauto, fases, invocação e pulso',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[40].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       for(const stage of i===2&&row===0?[1,2,3]:[1]){
         const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,stage}));
         assert.equal(new Set(seq).size,5);
         if(row>=4){
           assert.deepEqual(player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)}),[row,8]);
           assert.notEqual(seq[7],seq[8]);
           contacts.add(seq[8]);
         }
         seq.forEach(n=>seen.add(n));
       }
     }
     assert.equal(contacts.size,i===2?5:2);
   }
   assert.deepEqual(seen,new Set(Array.from({length:i===2?200:50},(_,j)=>j)));
 }
});
test('Lote 39 mantém quatro contatos da rajada e distingue os dois aparos',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[38].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       for(const step of i===1&&row===5?[0,1,2,3]:[0]){
         const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,step}));
         assert.equal(new Set(seq).size,5);
         if(row>=4){
           const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
           assert.deepEqual(pose,[row,8]);
           assert.notEqual(seq[7],seq[8]);
           contacts.add(seq[8]);
         }
         seq.forEach(n=>seen.add(n));
       }
     }
     assert.equal(contacts.size,[2,7,2,3][i]);
   }
   assert.deepEqual(seen,new Set(Array.from({length:[50,200,100,120][i]},(_,j)=>j)));
 }
});
for(const batch of [36,37,38,40])test(`Lote ${batch} separa contatos e conserva ritmo nas quatro diagonais`,()=>{
 const player=require('../criaturas-animadas.js');
 for(const card of batches[batch-1]){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing}));
       assert.equal(new Set(seq).size,5);
       if(row>=4){
         const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
         assert.deepEqual(pose,[row,8]);
         assert.notEqual(seq[7],seq[8]);
         contacts.add(seq[8]);
       }
       seq.forEach(n=>seen.add(n));
     }
     assert.equal(contacts.size,new Set(card.acoes.map(a=>a.row)).size);
   }
   assert.deepEqual(seen,new Set(Array.from({length:({
     enemy_undead_lich_acolyte:120,enemy_silence_warden:100,enemy_starfall_remnant:60,
     enemy_sulfur_wyrmling:60,enemy_veilkin_witch:120,enemy_veilkin_voidassassin:100,enemy_veilkin_pyromancer:60
   })[card.id]||50},(_,j)=>j)));
 }
});
test('Lote 35 preserva a marcha e separa negociação, facas, investida e magia',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[34].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       for(const step of i===2&&row===5?[0,1,2]:[0]){
         const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,step}));
         assert.equal(new Set(seq).size,5);
         if(row>=4){
           const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
           assert.deepEqual(pose,[row,8]);
           assert.equal(lots.index(card.id,pose,dir,act,{facing,step,progress:0}),seq[8]);
           assert.notEqual(seq[7],seq[8]);
           contacts.add(seq[8]);
         }
         seq.forEach(n=>seen.add(n));
       }
     }
     if(i===2)for(let k=0;k<16;k++)seen.add(lots.index(card.id,[0,k],dir,'',{facing,seated:true}));
     assert.equal(contacts.size,[2,3,4,2][i]);
   }
   assert.deepEqual(seen,new Set(Array.from({length:[50,120,145,100][i]},(_,j)=>j)));
 }
});
test('Lote 34 separa especiais dos disparos da mesma linha e conserva o ritmo',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[33].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing}));
       assert.equal(new Set(seq).size,5);
       if(row>=4){
         const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
         assert.deepEqual(pose,[row,8]);
         assert.equal(lots.index(card.id,pose,dir,act,{facing,progress:0}),seq[8]);
         assert.notEqual(seq[7],seq[8]);
         contacts.add(seq[8]);
       }
       seq.forEach(n=>seen.add(n));
     }
     assert.equal(contacts.size,card.acoes.length);
   }
   assert.deepEqual(seen,new Set(Array.from({length:[50,100,60,60][i]},(_,j)=>j)));
 }
});
test('Lote 33 separa as faixas de vida do colosso e conserva o ritmo das quatro criaturas',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[32].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight']){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       for(const stage of i===0?[1,2,3]:[1]){
         const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{stage}));
         assert.equal(new Set(seq).size,5);
         if(row>=4){
           const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
           assert.deepEqual(pose,[row,8]);
           assert.equal(lots.index(card.id,pose,dir,act,{stage,progress:0}),seq[8]);
           assert.notEqual(seq[7],seq[8]);
           contacts.add(seq[8]);
         }
         seq.forEach(n=>seen.add(n));
       }
     }
     assert.equal(contacts.size,i===0?6:2);
   }
   assert.deepEqual(seen,new Set(Array.from({length:i===0?100:50},(_,j)=>j)));
 }
});
test('Lote 32 conserva a marcha e distingue as três solturas do núcleo',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[31].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight']){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       for(const step of i===1&&row===5?[0,1,2]:[0]){
         const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{step}));
         assert.equal(new Set(seq).size,5);
         if(row>=4){
           const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
           assert.deepEqual(pose,[row,8]);
           assert.equal(lots.index(card.id,pose,dir,act,{step,progress:0}),seq[8]);
           assert.notEqual(seq[7],seq[8]);
           contacts.add(seq[8]);
         }
         seq.forEach(n=>seen.add(n));
       }
     }
     assert.equal(contacts.size,i===1?4:2);
   }
   assert.deepEqual(seen,new Set(Array.from({length:i===1?70:50},(_,j)=>j)));
 }
});
test('Lote 31 separa os contatos de Kaand, execução, recuperação e frenesi',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[30].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const variants=i===0&&row===5?[{step:0},{step:1},{step:2}]:i===2&&row===4?[{},{execution:true}]:[{}];
       for(const variant of variants){
         const phase={facing,...variant};
         const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,phase));
         assert.equal(new Set(seq).size,5);
         if(row>=4){
           const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
           assert.deepEqual(pose,[row,8]);
           assert.equal(lots.index(card.id,pose,dir,act,{...phase,progress:0}),seq[8]);
           assert.notEqual(seq[7],seq[8]);
           contacts.add(seq[8]);
         }
         seq.forEach(n=>seen.add(n));
       }
     }
     if(i===2)for(let k=0;k<16;k++)seen.add(lots.index(card.id,[0,k],dir,'',{facing,missed:k/15}));
     assert.equal(contacts.size,[4,2,3,3][i]);
   }
   assert.deepEqual(seen,new Set(Array.from({length:[140,100,140,120][i]},(_,j)=>j)));
 }
});
test('Lote 30 separa dreno, três cortes e os sinais de frenesi sem mudar o ritmo',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[29].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       for(const step of i===1&&row===5?[0,1,2]:[0]){
         const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,step}));
         assert.equal(new Set(seq).size,5);
         if(row>=4){
           const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
           assert.deepEqual(pose,[row,8]);
           assert.equal(lots.index(card.id,pose,dir,act,{facing,step,progress:0}),seq[8]);
           assert.notEqual(seq[7],seq[8]);
           contacts.add(seq[8]);
         }
         seq.forEach(n=>seen.add(n));
       }
     }
     assert.equal(contacts.size,i===1?4:3);
   }
   assert.deepEqual(seen,new Set(Array.from({length:[120,140,60,60][i]},(_,j)=>j)));
 }
});
test('Lote 29 preserva o ritmo e separa os feitiços e o agarrão dos ataques herdados',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[28].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const contacts=new Set();
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing}));
       assert.equal(new Set(seq).size,5);
       if(row>=4){
         const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
         assert.deepEqual(pose,[row,8]);
         assert.equal(lots.index(card.id,pose,dir,act,{facing,progress:0}),seq[8]);
         assert.notEqual(seq[7],seq[8]);
         contacts.add(seq[8]);
       }
       seq.forEach(n=>seen.add(n));
     }
     assert.equal(contacts.size,card.acoes.length);
   }
   assert.deepEqual(seen,new Set(Array.from({length:[70,100,50,60][i]},(_,j)=>j)));
 }
});
test('Lote 28 separa fichas, poderes ativos e os três contatos espectrais',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[27].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       for(const step of i===1&&row===5?[0,1,2]:[0]){
         const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,step}));
         assert.equal(new Set(seq).size,5);
         if(row>=4){
           const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
           assert.deepEqual(pose,[row,8]);
           assert.equal(lots.index(card.id,pose,dir,act,{facing,step,progress:0}),seq[8]);
           assert.notEqual(seq[7],seq[8]);
         }
         seq.forEach(n=>seen.add(n));
       }
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:[70,140,50,70][i]},(_,j)=>j)));
 }
});
test('Lote 27 separa ataques e preserva os quatro ângulos das raízes e do escudo',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[26].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing}));
       assert.equal(new Set(seq).size,5);
       if(row>=4){
         const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
         assert.deepEqual(pose,[row,8]);
         assert.equal(lots.index(card.id,pose,dir,act,{facing,progress:0}),seq[8]);
         assert.notEqual(seq[7],seq[8]);
       }
       seq.forEach(n=>seen.add(n));
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:i===1||i===2?100:50},(_,j)=>j)));
 }
});
test('Lote 26 mantém a marcha e separa estilhaço, imagens e golpes herdados',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[25].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing}));
       assert.equal(new Set(seq).size,5);
       if(row>=4){
         const pose=player.sequence(card.id,{release:{art:act,at:0},now:0,duration:lots.duration(card.id,act)});
         assert.deepEqual(pose,[row,8]);
         assert.equal(lots.index(card.id,pose,dir,act,{facing,progress:0}),seq[8]);
         assert.notEqual(seq[7],seq[8]);
       }
       seq.forEach(n=>seen.add(n));
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:i===0?140:50},(_,j)=>j)));
 }
});
test('Lote 25 cobre os cinco ataques herdados, transições do rei e três golpes do fantoche',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[24].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   const moves=[{row:0},{row:1},{row:2},...card.acoes];
   if(i===2){
     for(const [id,row] of Object.entries(lots.phaseActions[card.id])){
       assert.equal(player.sequence(card.id,{pending:{id,at:1,duration:1},clock:0})[0],row);
       assert.deepEqual(player.sequence(card.id,{release:{art:id,at:0},now:0,duration:400}),[row,8]);
       moves.push({id,row});
     }
     for(const stage of [2,3])moves.push({row:0,stage},{row:0,stage,variant:'transition'});
     moves.push({row:0,variant:'vulnerable'});
   }
   if(i===3) moves.push({row:1,running:true},...[1,2].map(step=>({row:5,step,id:card.acoes[1].id})));
   for(const dir of ['upRight','downRight']){
     for(const {id:act,row,variant,...phase} of moves){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{...phase,[variant]:k/16}));
       assert.equal(new Set(seq).size,5);
       if(row>=4)assert.notEqual(seq[7],seq[8]);
       seq.forEach(n=>seen.add(n));
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:[50,50,150,80][i]},(_,j)=>j)));
 }
});
test('Lote 24 separa o recuo dos kobolds, a soltura do projétil e o especial',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[23].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing}));
       assert.equal(new Set(seq).size,5);
       if(row>=4){
         assert.notEqual(seq[7],seq[8]);
         assert.equal(lots.index(card.id,[row,8],dir,act,{facing,progress:0}),seq[8]);
       }
       seq.forEach(n=>seen.add(n));
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:i===3?50:120},(_,j)=>j)));
 }
});
test('Lote 23 distingue repouso, locomoção e contato, com galope do cervino',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[22].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const moves=[{row:0},{row:1},i===2?{row:1,running:true}:{row:2},...card.acoes];
     for(const {id:act,row,running} of moves){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,running}));
       assert.equal(new Set(seq).size,5);
       if(row>=4)assert.notEqual(seq[7],seq[8]);
       seq.forEach(n=>seen.add(n));
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:[100,50,50,100][i]},(_,j)=>j)));
 }
});
test('Lote 22 separa os dois irmãos, a reação do guarda e a investida nas diagonais',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[21].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1])for(const sibling of i===2?[false,true]:[false]){
     for(const {id:act,row} of [{row:0},{row:1},{row:2},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,sibling}));
       if(row>=4)assert.notEqual(seq[7],seq[8]);
       seq.forEach(n=>seen.add(n));
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:[100,100,200,50][i]},(_,j)=>j)));
 }
});
test('Lote 21 cobre passadas, sequência do goblin, fases da forja e golpes da besta',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[20].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const moves=[{row:0},{row:1},...card.acoes];
     if(i===0)for(const step of [1,2])moves.push({...card.acoes.find(a=>a.row===5),step});
     if(i===2)moves.push({row:0,armor:true});
     for(const {id:act,row,step,armor} of moves){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,step,steam:armor?k/16:undefined}));
       if(row>=4)assert.notEqual(seq[7],seq[8]);
       seq.forEach(n=>seen.add(n));
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:[60,100,120,50][i]},(_,j)=>j)));
 }
});
test('Lote 20 separa marcha, corrida, contato, lançamento e especial nas quatro diagonais',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[19].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const tracks=new Set();
     const moves=[{row:0},{row:1},...card.acoes];
     if(i===1||i===2)moves.push({row:1,running:true});
     for(const {id:act,row,running} of moves){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing,running}));
       const hit=i===3&&dir==='downRight'&&facing===-1&&row===4?3:2;
       if(row>=4)assert.deepEqual([seq[7]%5,seq[8]%5],[hit-1,hit]);
       seq.forEach(n=>seen.add(n));
       tracks.add(seq.join(','));
     }
     assert.equal(tracks.size,5);
   }
   assert.equal(seen.size,i?100:50);
 }
});
test('Lote 19 separa gestos por ação e preserva a marcha nas quatro diagonais',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[18].entries()){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     const tracks=new Set();
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act,{facing}));
       seq.forEach(n=>seen.add(n));
       tracks.add(seq.join(','));
     }
     assert.equal(tracks.size,card.acoes.length+2);
   }
   assert.equal(seen.size,[50,100,100,120][i]);
 }
});
test('Lote 18 usa 50 poses por espécie, sem alterar marcha ou antecipar contato',()=>{
 const player=require('../criaturas-animadas.js');
 for(const card of batches[17]){
   const seen=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight']){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       const seq=Array.from({length:16},(_,k)=>lots.index(card.id,[row,k],dir,act));
       seq.forEach(n=>seen.add(n));
       if(row>=4){
         const hit=(dir==='upRight'?20:10)+5*(row-4)+2;
         assert.deepEqual(seq.slice(7,9),[hit-1,hit]);
       }
     }
   }
   assert.deepEqual(seen,new Set(Array.from({length:50},(_,n)=>n)));
 }
});
test('Lote 17 separa os apoios, os preparos e os impactos repetidos da avalanche',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[16].entries()){
   const frames=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight']){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act));
       if(row<4)continue;
       const at=(k,step,progress)=>lots.index(card.id,[row,k],dir,act,{step,progress});
       const base=row===6?(dir==='upRight'?45:40):(dir==='upRight'?20:10)+5*(row-4);
       const hit=base+(i===2&&row===4?3:2);
       assert.equal(at(8,0,0),hit);
       assert.notEqual(at(7,0,1),hit);
       if(i===3&&row===5)for(const step of [1,2]){
         assert.equal(at(0,step,0),dir==='upRight'?58:53);
         assert.equal(at(8,step,0),hit);
       }
     }
   }
   assert.deepEqual(frames,new Set(Array.from({length:i%2?60:50},(_,j)=>j)));
 }
});
test('Lote 16 distingue laterais, fases do Patriarca e o contato de cada poder',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[15].entries()){
   const frames=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1])for(const bloom of [1,2,3]){
     const phase={facing,bloom};
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act,phase));
       if(row>=4)assert.equal(lots.index(card.id,[row,8],dir,act,phase)%5,i===1&&row===4?3:2);
     }
   }
   assert.deepEqual(frames,new Set(Array.from({length:i%2?70:50},(_,j)=>j)));
 }
});
test('Lote 15 alcança todas as poses e preserva os ritmos da ficha',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[14].entries()){
   const frames=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act,{facing}));
       if(row>=4)assert.equal(lots.index(card.id,[row,8],dir,act,{facing})%5,i===1?3:2);
     }
   }
   assert.deepEqual(frames,new Set(Array.from({length:i===1?75:50},(_,j)=>j)));
 }
});
test('Lote 14 separa os dois contatos e preserva a marcha de cada espécie',()=>{
 const player=require('../criaturas-animadas.js');
 for(const [i,card] of batches[13].entries()){
   const frames=new Set();
   assert.equal(player.pace(card.id,data[card.id]),card.fatorDeMarcha);
   for(const dir of ['upRight','downRight']){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act));
       if(row>=4){
         const base=(dir==='upRight'?20:10)+(row-4)*5;
         assert.equal(lots.index(card.id,[row,8],dir,act),base+(i<2?3:2));
       }
     }
   }
   assert.deepEqual(frames,new Set(Array.from({length:40},(_,j)=>j)));
 }
});
test('Lote 13 cobre cada pose e distingue impacto, magia e escudo',()=>{
 for(const [i,card] of batches[12].entries()){
   const frames=new Set();
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act,{facing}));
     }
     const hit=row=>lots.index(card.id,[row,8],dir,card.acoes.find(a=>a.row===row).id,{facing});
     assert.notEqual(hit(4),hit(5));
     if(i===0)assert.notEqual(hit(5),hit(6));
     if(i===1)assert.notEqual(hit(4),hit(6));
     if(i>=2)assert.equal(hit(4)%5,3);
   }
   assert.deepEqual(frames,new Set(Array.from({length:[75,65,60,65][i]},(_,j)=>j)));
 }
});
test('Lote 12 cobre as duas orientações e separa interrupção e soltura do verso',()=>{
 for(const [i,card] of batches[11].entries()){
   const frames=new Set();
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act,{facing}));
     }
     for(let k=0;k<16;k++){
       const phase={facing,interrupted:k/15,sparkRest:k/15};
       const index=lots.index(card.id,[0,k],dir,'',phase);
       if(i===2)assert.ok(index>=45&&index<=49||index>=55&&index<=59);
       frames.add(index);
     }
   }
   assert.deepEqual(new Set([...frames].filter(n=>n<lots.fixOffset)),
     new Set(Array.from({length:[50,40,60,75][i]},(_,j)=>j)),card.id);
   assert.ok([...frames].filter(n=>n>=lots.fixOffset).every(n=>n<lots.fixOffset+lots.fixRows[card.id]*5),card.id);
 }
 assert.equal(lots.index('enemy_dread_choir',[7,7],'downRight','doomVerse',{progress:1}),31);
 assert.equal(lots.index('enemy_dread_choir',[7,8],'downRight','doomVerse',{progress:0}),32);
});
test('Lote 11 separa voo, repouso do ancião e recuperação da estocada',()=>{
 for(const [i,card] of batches[10].entries()){
   const frames=new Set(),legacyFrames=new Set();
   for(const dir of ['downRight','upRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++){
         const pose=[row,k],phase={facing},n=lots.index(card.id,pose,dir,act,phase);
         frames.add(n);
         if(lots.fixIndex(card.id,pose,dir,act,phase)==null)
           legacyFrames.add(lots.legacyIndex(card.id,pose,dir,act,phase));
       }
     }
     for(let k=0;k<16;k++){
       const p=k/15;
       for(const phase of [{flight:p},{landing:p},{thrustRest:p}]){
         const pose=[0,k],n=lots.index(card.id,pose,dir,'',phase);
         frames.add(n);legacyFrames.add(lots.legacyIndex(card.id,pose,dir,'',phase));
       }
     }
   }
   if(card.id==='enemy_draconic_guardian')assert.equal(legacyFrames.size,80,card.id);
   else assert.deepEqual(legacyFrames,new Set(Array.from({length:[40,80,30,95][i]},(_,j)=>j)),card.id);
   assert.deepEqual(new Set([...frames].filter(n=>n<lots.fixOffset)),legacyFrames,card.id);
   assert.ok([...frames].filter(n=>n>=lots.fixOffset).every(n=>n<lots.fixOffset+lots.fixRows[card.id]*5),card.id);
 }
 assert.equal(lots.index('enemy_draconic_elder',[6,8],'downRight','pounce'),38);
 assert.equal(lots.index('enemy_draconic_guardian',[4,8],'downRight','guardianThrust',{facing:1}),lots.fixOffset+2);
});
test('Bote da isca só levanta no último quarto e sustenta o pouso perdido',()=>{
 const frame=(row,k,phase)=>lots.index('enemy_deep_angler',[row,k],'downRight','action_deep_angler_special',phase);
 assert.equal(frame(5,7,{progress:.74}),15);
 assert.equal(frame(5,7,{progress:.75}),16);
 assert.equal(frame(5,8,{progress:0,missed:0}),17);
 assert.equal(frame(5,15,{progress:1,missed:0}),18);
 assert.equal(frame(0,0,{missed:.5}),18);
 assert.equal(frame(0,0,{missed:.9}),19);
});
test('Lote 10 cobre as laterais do cultista e mantém o cristal recolhido em repouso',()=>{
 for(const [i,card] of batches[9].entries()){
   const frames=new Set();
   for(const dir of ['downRight','upRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act,{facing}));
     }
     if(i===1)for(let k=0;k<16;k++){
       assert.equal(lots.index(card.id,[0,k],dir,'',{fold:1}),dir==='upRight'?39:34);
       assert.ok(lots.index(card.id,[1,k],dir,'',{fold:1})<10);
     }
   }
   assert.deepEqual(frames,new Set(Array.from({length:i===2?75:40},(_,j)=>j)),card.id);
 }
});
test('Lote 09 usa as duas laterais, separa o chamado e mantém ossos no chão',()=>{
 for(const [i,card] of batches[8].entries()){
   const frames=new Set();
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act,{facing}));
     }
     if(i===2)for(let k=0;k<=40;k++){
       const n=lots.index(card.id,[2,4],dir,'',{rebuild:k/40});
       if(k>=10&&k<=30)assert.equal(n,dir==='upRight'?34:19);
       frames.add(n);
     }
   }
   assert.deepEqual(frames,new Set(Array.from({length:[50,30,50,30][i]},(_,j)=>j)),card.id);
 }
});
test('Lote 08 alcança os apoios e contatos de cada diagonal',()=>{
 for(const [i,card] of batches[7].entries()){
   const frames=new Set();
   for(const dir of ['upRight','downRight'])for(const facing of [-1,1]){
     for(const {id:act,row} of [{row:0},{row:1},...card.acoes]){
       for(let k=0;k<16;k++)frames.add(lots.index(card.id,[row,k],dir,act,{facing}));
     }
   }
   assert.deepEqual(new Set([...frames].filter(n=>n<lots.fixOffset)),
     new Set(Array.from({length:[35,40,55,30][i]},(_,j)=>j)),card.id);
   assert.ok([...frames].filter(n=>n>=lots.fixOffset).every(n=>n<lots.fixOffset+lots.fixRows[card.id]*5),card.id);
 }
});
test('Lote 06 separa os gestos traseiros, a tampa em repouso e a recuperação após o jato',()=>{
 for(const [id,count] of [['enemy_cave_mite',30],['enemy_cave_mite_queen',50],['enemy_chromatic_hoardling',40],['enemy_cinder_shade',30]]){
   const poses=new Set();
   for(const dir of ['upRight','downRight']){
     for(const [act,row] of [['',0],['',1],...Object.entries(require('../criaturas-fichas.js')[id][2])]){
       for(let k=0;k<16;k++)poses.add(lots.index(id,[row,k],dir,act));
     }
   }
   assert.equal(poses.size,count,id);
 }
 const queen='enemy_cave_mite_queen';
 for(const dir of ['upRight','downRight']){
   const spray=dir==='upRight'?32:17;
   assert.equal(lots.index(queen,[5,7],dir,'action_cave_mite_queen_special',{progress:1}),spray-1);
   assert.equal(lots.index(queen,[5,8],dir,'action_cave_mite_queen_special',{progress:0}),spray);
   assert.equal(lots.index(queen,[6,8],dir,'miteBrood'),dir==='upRight'?37:27);
 }
 assert.equal(lots.index('enemy_chromatic_hoardling',[4,8],'downRight'),13);
});
test('Litania, fases do guardião e segunda lâmina têm trilhas próprias',()=>{
 const hit=(id,act,step=0)=>lots.index(id,[5,8],'downRight',act,{step});
 assert.equal(hit('boss_archivist_of_silence','litany'),27);
 assert.equal(hit('boss_cindrathel','echoBlade'),lots.fixOffset+2*5+2);
 assert.equal(hit('boss_cindrathel','echoBlade',1),lots.fixOffset+2*5+2);
 const phases=['gateTentacles','gatePortal','gateErosion'];
 assert.equal(new Set(phases.map(a=>hit('enemy_abyssal_gatekeeper',a))).size,3);
});
test('Garras e investidas abissais seguem ações nomeadas e cadências distintas',()=>{
 const stalker='enemy_abyssal_riftstalker',reaver='enemy_abyssal_void_reaver';
 for(const [id,slash,rush] of [[stalker,'riftClaw','riftPounce'],[reaver,'reaverSlash','reaverPhaseRend']]){
   assert.equal(lots.index(id,[7,8],'downRight',slash),12);
   assert.equal(lots.index(id,[6,8],'downRight',rush),lots.fixOffset+2);
   const rearLine=lots.fixGestures[id][rush][1];
   assert.equal(lots.index(id,[6,8],'upRight',rush),lots.fixOffset+rearLine*5+2);
   assert.ok(iso.duration(id,rush)>iso.duration(id,slash));
 }
 assert.ok(iso.duration(stalker,'riftClaw')<iso.duration(reaver,'reaverSlash'));
});
test('Suplementos corrigidos usam offset 1000, contato na coluna 2 e vistas emparelhadas',()=>{
 assert.equal(lots.fixOffset,1000);
 const fichas=require('../criaturas-fichas.js');
 const declared=id=>new Set(fichas.classifyActions(id,{phaseActions:lots.phaseActions}).map(x=>x.action));
 for(const [id,actions] of Object.entries(lots.fixGestures)){
   assert.equal(lots.fixRows[id],id==='boss_cindrathel'?10:5,id);
   const file=path.join(root,'arte/lotes-iso','fix-'+id+'.webp');
   {
     assert.ok(fs.existsSync(file),id+' sem suplemento');
     const bytes=fs.readFileSync(file);
     assert.equal(bytes.toString('ascii',12,16),'VP8X',id);
     assert.equal(bytes.readUIntLE(24,3)+1,640,id+' width');
     assert.equal(bytes.readUIntLE(27,3)+1,lots.fixRows[id]*128,id+' height');
   }
   for(const action of Object.keys(actions)){


     assert.ok(declared(id).has(action),id+' '+action+' ficha/alias');
     const row=action==='voidGreatsword'?4:5;
     const samples=action==='shamblerRise'?Array.from({length:8},(_,i)=>8+i):[0,7,8,11,15];
     const phase=k=>action==='shamblerRise'?{progress:(k-8)/7}:{};
     const front=samples.map(k=>lots.index(id,[row,k],'downRight',action,phase(k)));
     const rear=samples.map(k=>lots.index(id,[row,k],'upRight',action,phase(k)));
     assert.equal(new Set(front).size,5,id+' '+action+' frente');
     assert.equal(new Set(rear).size,5,id+' '+action+' costas');
     assert.ok(front.every(n=>n>=lots.fixOffset&&n<lots.fixOffset+lots.fixRows[id]*5));
     if(action!=='shamblerRise'){
       assert.equal(front[2],lots.fixOffset+actions[action][0]*5+2,id+' '+action+' contato');
       assert.equal(rear[2],lots.fixOffset+actions[action][1]*5+2,id+' '+action+' contato costas');
     }
     assert.deepEqual(front.map(n=>n%5),rear.map(n=>n%5),id+' '+action);
     assert.equal(lots.fixIndex(id,[3,8],'downRight',action),null,id+' '+action+' sem suplemento em walk/idle');
   }
 }
 for(const id of ['enemy_ninrorin_void_knight','enemy_veilkin_voidknight']){
   assert.equal(lots.index(id,[4,8],'downRight','voidGreatsword'),lots.fixOffset+2,id+' primeiro golpe');
   assert.equal(lots.index(id,[5,8],'downRight','voidGreatsword'),lots.fixOffset+2*5+2,id+' retorno');
   assert.equal(lots.index(id,[4,8],'upRight','voidGreatsword'),lots.fixOffset+5+2,id+' costas primeiro golpe');
   assert.equal(lots.index(id,[5,8],'upRight','voidGreatsword'),lots.fixOffset+3*5+2,id+' costas retorno');
   assert.notEqual(lots.index(id,[4,8],'downRight','voidGreatsword'),
     lots.index(id,[5,8],'downRight','voidGreatsword'),id+' primeiro versus retorno');
 }
 for(const dir of ['downRight','upRight']){
   const base=lots.fixOffset+(dir==='upRight'?1:0)*5;
   const sequence=Array.from({length:8},(_,i)=>lots.index('enemy_undead_shambler',
     [6,8+i],dir,'shamblerRise',{progress:i/7}));
   assert.deepEqual([...new Set(sequence)],[0,1,2,3,4].map(frame=>base+frame));
 }
 assert.equal(lots.index('enemy_abyssal_riftstalker',[7,8],'downRight','riftClaw'),
   lots.legacyIndex('enemy_abyssal_riftstalker',[7,8],'downRight','riftClaw'));
});
test('load(id) inicia o suplemento associado e não pede atlas para criatura sem correção',()=>{
 const requested=[];
 class FakeImage{
   set src(value){this._src=value;requested.push(value);this.complete=true;this.naturalWidth=640;this.naturalHeight=640;}
   get src(){return this._src;}
 }
 const context={Image:FakeImage,URL,document:{currentScript:{src:'https://game.test/prototipo/criaturas-lotes-iso.js'}}};
 context.globalThis=context;
 vm.runInNewContext(fs.readFileSync(path.join(root,'criaturas-lotes-iso.js'),'utf8'),context);
 const api=context.LotesIso;
 api.load('enemy_ninrorin_void_knight');
 assert.deepEqual(requested.map(url=>new URL(url).pathname),[
   '/prototipo/arte/lotes-iso/0.webp',
   '/prototipo/arte/lotes-iso/fix-enemy_ninrorin_void_knight.webp'
 ]);
 requested.length=0;
 api.load('enemy_ninrorin_void_sentinel');
 assert.deepEqual(requested.map(url=>new URL(url).pathname),['/prototipo/arte/lotes-iso/113.webp']);
});
test('Matriarca separa mergulho, tempestade, garra e recuperação no chão',()=>{
 const id='enemy_ashwing_matriarch',map=require('../criaturas-fichas.js')[id][2];
 const seen=new Set();
 for(const dir of ['upRight','downRight']){
   for(const [act,row] of Object.entries(map)){
     for(let k=0;k<16;k++)seen.add(lots.index(id,[row,k],dir,act));
   }
   for(let k=0;k<16;k++){
     const air=lots.index(id,[0,k],dir);
     assert.ok(air<10);seen.add(air);
     const ground=lots.index(id,[2,k],dir,null,{landing:k/15});
     assert.ok(ground>=35&&ground<45);seen.add(ground);
   }
 }
 assert.equal(seen.size,50);
});
test('A matriarca escavadora emerge na soltura e recupera a postura no fim',()=>{
 const id='enemy_burrow_matron',seen=new Set();
 for(const dir of ['downRight','upRight']){
   const rear=dir==='upRight';
   for(const row of [1,4,5]){
     const seq=Array.from({length:16},(_,k)=>lots.index(id,[row,k],dir));
     seq.forEach(n=>seen.add(n));
     if(row===5)assert.deepEqual([seq[7],seq[8],seq[15]],rear?[36,37,49]:[26,27,44]);
   }
 }
 assert.equal(seen.size,50);
});
test('Lote 05 usa golpes traseiros distintos e mantém as asas em movimento',()=>{
 for(const id of ['enemy_burrowing_maggot','enemy_cave_bat','enemy_cave_burrower_elite','enemy_cave_leaper']){
   const poses=new Set();
   for(const dir of ['upRight','downRight'])for(const row of [1,4,5]){
     for(let k=0;k<16;k++)poses.add(lots.index(id,[row,k],dir));
   }
   assert.equal(poses.size,30,id);
 }
 for(let j=0;j<5;j++){
   const phase={wing:j/5};
   assert.equal(lots.index('enemy_cave_bat',[0,2],'up',null,phase),j);
   assert.equal(lots.index('enemy_cave_bat',[1,12],'up',null,phase),j);
   assert.equal(lots.index('enemy_cave_leaper',[0,0],'up',null,{missed:j/5}),30+j);
 }
 assert.equal(lots.index('enemy_cave_leaper',[5,7],'down'),17);
 assert.equal(lots.index('enemy_cave_leaper',[5,8],'down'),18);
});
