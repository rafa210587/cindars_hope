'use strict';
// node paisagem-previa.cjs destino.png [correio|sal|sineta|bruma|aurora|capa|todos|bases] [segundos]
// Composição original em grade 92 × 48, personagem de 62 px e pés na base do losango.
const { spawnSync } = require('node:child_process');
const path = require('node:path'), os = require('node:os'), fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const browser = process.env.CHROME_PATH || ['C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe','/usr/bin/chromium'].find(fs.existsSync);
const [destino, tema = 'todos', tempo = '2.1'] = process.argv.slice(2);
const mapas = require('./vale.json').mapas;
assert(browser && destino?.endsWith('.png') && !fs.existsSync(destino));
assert(['todos','bases','capa',...mapas.map(m=>m.id)].includes(tema) && Number.isFinite(+tempo));
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'ventos-paisagem-'));
try {
  const pag = path.join(temp, 'prova.html');
  const js = ['../../piloto-catalogo.js','../../arcos-visuais.js','../../arsenal-visual.js',
    '../../piloto-tecnicas.js','../../piloto-corpo.js','../manequim.js','personagens.js','paisagem.js','rostos.js','vista.js'].map(n =>
    '<script src="' + pathToFileURL(path.resolve(__dirname,n)) + '"></script>').join('');
  fs.writeFileSync(pag, '<meta charset="utf-8">' + js + `<body><script>
  try {
    const mapas=${JSON.stringify(mapas).replace(/</g,'\\u003c')}, tema=${JSON.stringify(tema)}, t=${Number(tempo)};
    const bases=tema==='bases',todos=tema==='todos'||bases,w=bases?390:todos?700:1160,h=bases?288:todos?510:790;
    const folha=document.createElement('canvas');folha.width=w*(todos?2:1);folha.height=h*(todos?3:1);
    const saida=folha.getContext('2d');
    const cenas=bases?Array(6).fill('correio'):todos?['capa',...mapas.map(m=>m.id)]:[tema];
    for(const [j,id] of cenas.entries()){
      const m=mapas.find(m=>m.id===id)||mapas[0];
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      const ctx=cv.getContext('2d');
      Paisagem.ceu(ctx,w,h,t,m);
      if(id==='capa')Paisagem.vinheta(ctx,w/2,h*.57,todos?1.12:1.75,t);
      else {
        let cam=VistaRotas.camera(m,w,h,.96);
        let centro=Paisagem.pos(m,Math.floor(m.piso.length/2));
        if(bases){
          const o=m.objetos.find(a=>a.tipo===['correio','moinho','mercado'][Math.floor(j/2)]);
          const [x,y]=Paisagem.pos(m,o.i);
          const i=[o.i+(j%2?1:-1),o.i+(j%2?m.w:-m.w)].find(u=>
            !['~','#'].includes(m.piso[u])&&!m.objetos.some(e=>e.i===u));
          if(i==null)throw Error('Sem acesso em '+o.id);
          centro=Paisagem.pos(m,i);
          cam={x:w/2-x*1.2,y:h*.75-y*1.2,k:1.2};
        }
        for(let i=0;i<m.piso.length;i++){
          const [u,v]=Paisagem.pos(m,i);
          if(VistaRotas.celula(m,cam,cam.x+u*cam.k,cam.y+v*cam.k)!==i)throw Error('Projeção em '+i);
        }
        const hits=VistaRotas.desenhar(ctx,m,cam,t+(bases?j*.9:0),{heroi:centro});
        for(const a of hits){
          if(VistaRotas.hit(hits,a.x,a.y-a.h/2)?.o!==a.o)throw Error('Falha de clique em '+a.o.id);
        }
      }
      saida.drawImage(cv,j%2*w,Math.floor(j/2)*h);
    }
    document.body.textContent=folha.toDataURL();
  } catch(e){document.body.textContent=e.stack;}
  </script>`);
  const r = spawnSync(browser, ['--headless','--disable-gpu','--no-first-run','--disable-background-networking',
    '--disable-extensions','--user-data-dir='+path.join(temp,'perfil'),'--dump-dom',pathToFileURL(pag).href],
    {encoding:'utf8',windowsHide:true,timeout:45000,maxBuffer:18*1024*1024});
  if(r.error)throw r.error;
  assert.equal(r.status,0,r.stderr.slice(-400));
  const data=r.stdout.match(/<body>data:image\/png;base64,([A-Za-z0-9+/=]+)/);
  if(!data)throw Error(r.stdout.split('<body>').at(-1).slice(0,620));
  fs.writeFileSync(destino,Buffer.from(data[1],'base64'),{flag:'wx'});
  console.log('PASS imagem e clique nos centros',tema,destino);
} finally {
  fs.rmSync(temp,{recursive:true,force:true,maxRetries:5,retryDelay:200});
}
