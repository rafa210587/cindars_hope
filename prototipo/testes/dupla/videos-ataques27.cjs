'use strict';
// Na raiz, node prototipo/testes/dupla/videos-ataques27.cjs [--parcial] [--validar]
const fs = require('node:fs');
const assert = require('node:assert/strict');
const {execFileSync} = require('node:child_process');
const {kits} = require('../../grimorio');
const {slots} = require('../../piloto-catalogo');
const elenco = [...kits].filter(([id]) => !['npc_gurd','npc_sael','npc_brumdar'].includes(id));
assert.equal(elenco.length, 27);
const parcial = process.argv.includes('--parcial');
const validar = process.argv.includes('--validar');
const saida = 'prototipo/evidencia/atlas27/ataques/';
const rumos = ['right','upright','up','upleft','left','downleft','down','downright'];
const nomes = ['L','NE','N','NO','O','SO','S','SE'];
const modos = ['light','heavy'];
const bin = 'Library/revisao-codecs/imageio_ffmpeg/binaries/';
const ffmpeg = !validar && bin + fs.readdirSync(bin).find(n => n.endsWith('.exe'));

function capturas(pasta, id, kit) {
  const bases = modos.map(m => 'Library/' + pasta + '/' + id + '/' + m);
  const arquivos = bases.flatMap(b => [b+'.json', ...rumos.map((_,i) => b+i+'.png')]);
  const falta = arquivos.find(f => !fs.existsSync(f) || !fs.statSync(f).size);
  if (falta && parcial && pasta === 'Ataques27') return null;
  assert(!falta, 'Captura ausente ou vazia em ' + falta);
  const dados = bases.map((base, j) => {
    const registros = JSON.parse(fs.readFileSync(base+'.json','utf8'));
    assert.equal(registros.length, 8, base);
    return registros.map((r,i) => {
      const arquivo = base+i+'.png';
      const img = fs.readFileSync(arquivo);
      assert(img.readUInt32BE(16) === 1600 && img.readUInt32BE(20) === 624 &&
        img.toString('ascii',img.length-8,img.length-4) === 'IEND', arquivo);
      assert(r.actor === id && r.id === kit.weapon && r.intent === modos[j] &&
        r.dir === rumos[i] && !r.chosen, arquivo);
      const f = r.frames.find(frame => frame.hp < r.hp);
      assert(f && f.ms === r.damageMs && f.foe && f.rig === id && f.dir === r.dir &&
        f.id === kit.weapon && f.hp === r.remaining, arquivo);
      if (/^weapon_(hammer|sword)_/.test(r.id)) {
        assert(f.contact && f.frame === (j ? 29 : 13), arquivo);
      }
      return {rumo:r.dir, acao:r.action, inimigo:r.enemy, distancia:r.d, pv:r.hp,
        dano:r.hp-f.hp, impactoMs:f.ms, quadro:f.frame, contato:f.contact ?? null};
    });
  });
  return {bases, arquivos, light:dados[0], heavy:dados[1]};
}

function texto(label,x,y,size,color='fff1de') {
  return "drawtext=fontfile='C\\:/Windows/Fonts/segoeuib.ttf':text='"+label.replace(/'/g,'’')+
    "':fontsize="+size+":fontcolor=0x"+color+":x="+x+"-tw/2:y="+y;
}

function montar(dest, titulo, antes, depois) {
  const entradas = [antes.bases[0], depois.bases[0], antes.bases[1], depois.bases[1]];
  const fontes = entradas.flatMap(b => ['-framerate','25/36','-i',b+'%d.png']);
  const cortes = entradas.map((_,i) => '['+i+':v]untile=8x3,settb=3/50,setpts=N[v'+i+']');
  const filtros = ['scale=800:416:flags=neighbor','pad=800:462:0:46:color=0x122025'];
  const grade = ['[v0][v1]hstack,'+filtros.join(',')+'[leve]',
    '[v2][v3]hstack,'+filtros.join(',')+'[pesado]',
    '[leve][pesado]vstack,pad=800:972:0:48:color=0x122025'];
  const legendas = [texto(titulo,400,8,25)];
  for (const [j,tipo] of ['Leve','Pesado'].entries()) {
    legendas.push(texto(tipo+'  /  Antes',200,57+j*462,23,'ffce82'),
      texto(tipo+'  /  Depois',600,57+j*462,23,'9ae2cb'));
  }
  nomes.forEach((nome,i) => legendas.push(texto(nome,40,10,23,'ffce82')+
    ":enable='between(n,"+i*24+","+(i*24+23)+")'"));
  const temp = dest+'.tmp.mp4';
  execFileSync(ffmpeg,['-v','error','-xerror','-y',...fontes,'-filter_complex_threads','2',
    '-filter_complex',[...cortes,...grade].join(';')+','+legendas.join(','),
    '-frames:v','192','-r','50/3','-threads','3','-preset','veryfast','-c:v','libx264',
    '-pix_fmt','yuv420p','-crf','15','-movflags','+faststart',temp]);
  fs.renameSync(temp,dest);
}

const relatorio = {rumos, colunas:['Antes','Depois'], linhas:modos, pendentes:[], personagens:{}};
if (!validar) fs.mkdirSync(saida,{recursive:true});
for (const [id,kit] of elenco) {
  const antes = capturas('IA30',id,kit);
  const depois = capturas('Ataques27',id,kit);
  if (!depois) {
    relatorio.pendentes.push(id);
    continue;
  }
  for (const m of modos) assert.deepEqual(depois[m], antes[m], id+' '+m);
  const dest = saida+id+'.mp4';
  const arma = slots.weapons[kit.weapon].name.split(' · ')[0];
  const fontes = [__filename,...antes.arquivos,...depois.arquivos];
  if (!validar && (!fs.existsSync(dest) || !fs.statSync(dest).size ||
    fontes.some(f => fs.statSync(f).mtimeMs >= fs.statSync(dest).mtimeMs))) {
    montar(dest,kit.name+'  /  '+arma,antes,depois);
  }
  relatorio.personagens[id] = {arma:kit.weapon, video:id+'.mp4', light:depois.light, heavy:depois.heavy};
}
if (!validar) fs.writeFileSync(saida+'relatorio.json',JSON.stringify(relatorio,null,2)+'\n');
console.log(Object.keys(relatorio.personagens).length+'/27 comparados. Pendentes',relatorio.pendentes);
