// Gera uma cópia independente para assistir às prévias sem abrir o save.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const controls=`<div id="gallery">
<button id="back" aria-label="Habilidade anterior">◀</button>
<select id="pick" aria-label="Escolher habilidade"></select>
<button id="forward" aria-label="Próxima habilidade">▶</button>
<button id="tour" aria-pressed="false">▶ Ver todas</button>
<button id="spin" aria-pressed="false">↻ 8 direções</button>
<button id="expand">Ampliar</button></div>`;
const css=`
#undo,#reset,#why,#buy,#demo,#spent,#slots,#report,#motion{display:none}
#gallery{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:6px;margin:4px 0 9px}
#gallery select{width:100%;min-width:0;background:#fae5b9;color:#3e251f;border:1px solid #916133;border-radius:2px;font-size:15px}
#gallery button{font-size:14px;font-weight:bold;border:1px solid #98642e;background:#f8d996;color:#45261d;padding:6px}
#gallery button[aria-pressed=true]{background:#633420;color:#ffe7af}
#tour,#spin,#expand{grid-row:2}
#gallery{grid-template-columns:1fr 1fr 1fr}
#back,#forward{grid-row:1;z-index:1;width:32px}
#back{grid-column:1}#forward{grid-column:3;justify-self:end}
#pick{grid-row:1;grid-column:1/4;justify-self:center;max-width:calc(100% - 76px)}
#preview{min-width:0}
body.big #grid{display:block}body.big section,body.big header,body.big details{display:none}
body.big #preview{max-width:850px;width:96%;margin:8px auto}
body.big #film{width:min(100%,82vh);display:block;margin:auto}
#film{cursor:crosshair}
@media(max-width:800px){#grid{display:flex;flex-direction:column}#preview{order:-1;align-self:center}#gallery button{font-size:12px;padding:5px 2px}#mobile{display:none}}
`;
const events=`
let tour=false,spin=false,turns=0;
const position=()=>t*24+n-1;
function jump(i){
 i=(i+120)%120;t=Math.floor(i/24);n=i%24+1;
 render();
}
trees.forEach((tree,k)=>{
 const group=document.createElement('optgroup');group.label=tree.name;
 tree.nodes.forEach((a,j)=>group.append(new Option(codes[k]+String(j+1).padStart(2,'0')+' · '+a.label,k*24+j)));
 $('pick').append(group);
});
$('pick').onchange=()=>jump(+$('pick').value);
$('back').onclick=()=>jump(position()-1);
$('forward').onclick=()=>jump(position()+1);
function begin(){turns=0;age=0;playing=true;sync()}
$('tour').onclick=()=>{
 tour=!tour;$('tour').setAttribute('aria-pressed',tour);
 $('tour').textContent=tour?'■ Parar lista':'▶ Ver todas';
 if(tour)begin();
};
$('spin').onclick=()=>{
 spin=!spin;$('spin').setAttribute('aria-pressed',spin);
 if(spin)begin();
};
$('expand').onclick=()=>{
 const big=document.body.classList.toggle('big');
 $('expand').textContent=big?'Ver árvore':'Ampliar';
 graph();window.scrollTo(0,0);
};
function advancePreview(){
 if(spin){turn(facing+1);turns++;playing=true;age=0}
 if(tour&&(!spin||turns===8)){jump(position()+1);playing=true;age=0}
 sync();
}
`;
let html=read('grimorio.html').replace('</style>',css+'</style>').replace('<small id="kind">',controls+'<small id="kind">')
 .replace('↑ Voltar à árvore','Ver árvore').replace('Os números à esquerda','Ative “Ver todas” e “8 direções” juntos para assistir a cada técnica de todos os ângulos. Os números à esquerda');
html=html.replace(/url\((arte\/[\w-]+\.(webp|svg))\)/g,(_,file,ext)=>{
 const mime=ext==='svg'?'image/svg+xml':'image/webp';
 return 'url(data:'+mime+';base64,'+fs.readFileSync(path.join(root,file),'base64')+')';
});
html=html.replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
 file=file.split('?')[0];
 let js=read(file);
 if(file==='grimorio-painel.js')js=js
   .replace("window.addEventListener('resize',graph)",()=>events+"\nwindow.addEventListener('resize',graph)")
   .replace('compare(live?r[n]+1:Math.max(1,r[n]));',`compare(rank);turns=0;$('pick').value=position();$('readout').textContent='Animação '+(position()+1)+' de 120 · Prévia livre';`)
   .replace("age=(age+Math.min(65,now-(last||now))*speed)%duration();","age+=Math.min(65,now-(last||now))*speed;if(age>=duration()){age%=duration();advancePreview()}")
   .replace("if(innerWidth<=800)$('preview').scrollIntoView({block:'nearest'})","if(innerWidth<=800)$('preview').scrollIntoView()")
   .replace("let rank=1;", "let rank=2;");
 js=js.replace(/(['"])(arte\/[\w-]+\.png)\1/g,(_,q,src)=>q+'data:image/png;base64,'+fs.readFileSync(path.join(root,src)).toString('base64')+q);
 return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>';
});
fs.mkdirSync(path.join(root,'evidencia'),{recursive:true});
fs.writeFileSync(path.join(root,'evidencia/grimorio-animado.html'),html);
