'use strict';
const fs = require('node:fs');
const path = require('node:path');

const largura = 960, altura = 600;
const limiteCanal = 32, limiteFracao = 0.03;
const destinos = [
  ['farm', 'Explorar Fazenda'],
  ['town', 'Explorar Cindar’s Hope'],
  ['interior', 'Armazém de Renko']
];

// Executada no navegador. O canvas auxiliar não lê o canvas do jogo em file://.
async function comparar(atual, referencia, tolerancia, largura, altura) {
  const canvas = document.createElement('canvas');
  canvas.width = largura;
  canvas.height = altura;
  const ctx = canvas.getContext('2d', {willReadFrequently:true});
  async function pixels(base64) {
    const img = new Image();
    img.src = 'data:image/png;base64,' + base64;
    await img.decode();
    if (img.naturalWidth !== largura || img.naturalHeight !== altura)
      throw Error('Dimensões da imagem incompatíveis');
    ctx.clearRect(0, 0, largura, altura);
    ctx.drawImage(img, 0, 0);
    return ctx.getImageData(0, 0, largura, altura).data;
  }
  const a = await pixels(atual), b = await pixels(referencia);
  let diferentes = 0;
  for (let i=0; i<a.length; i+=4) {
    if (Math.abs(a[i]-b[i]) > tolerancia || Math.abs(a[i+1]-b[i+1]) > tolerancia ||
        Math.abs(a[i+2]-b[i+2]) > tolerancia || a[i+3] !== b[i+3]) diferentes++;
  }
  return diferentes / (largura * altura);
}

async function medir() {
  await document.fonts.ready;
  const tempos = [];
  for (let i=0; i<=90; i++) tempos.push(await new Promise(requestAnimationFrame));
  const intervalosMs = tempos.slice(1).map((t,i)=>+(t-tempos[i]).toFixed(2));
  const ordenados = [...intervalosMs].sort((a,b)=>a-b);
  return {intervalosMs, medianaMs:(ordenados[44]+ordenados[45])/2, p95Ms:ordenados[85]};
}

module.exports = async ({c,evaluate,until,assert,errors,press,click,label,sleep,viewport,load,preview,stored}) => {
  const saida = process.env.PROTO_LAB_VISUAL;
  const referencia = process.env.PROTO_LAB_REFERENCIA;
  const resultado = {status:'FAIL', largura, altura, limiteCanal, limiteFracao, cenas:[], erros:errors};
  try {
    await viewport(largura, altura);
    await load();
    resultado.navegador = await evaluate('navigator.userAgent');
    await click('#start');
    await label('Continuar');
    await label('Pular introdução');
    await click('#dismiss');
    await until('!document.querySelector("#game").hidden');
    for (const [cena, destino] of destinos) {
      await preview(destino);
      if (cena === 'interior') await press('Escape','Escape');
      assert.equal((await stored('teste')).scene, cena);
      await until('document.querySelector("#shade").hidden');
      await sleep(600);
      const tempos = await evaluate('('+medir+')()');
      const {data} = await c('Page.captureScreenshot',{format:'png'});
      const imagem = cena+'.png';
      fs.writeFileSync(path.join(saida,imagem), Buffer.from(data,'base64'));
      let diferenca = null;
      if (referencia) {
        const anterior = fs.readFileSync(path.join(referencia,imagem),'base64');
        const args = [data, anterior, limiteCanal, largura, altura];
        diferenca = await evaluate('('+comparar+')(...'+JSON.stringify(args)+')');
        if (diferenca > limiteFracao) errors.push(cena+' mudou '+(100*diferenca).toFixed(2)+'%');
      }
      const status = !referencia ? 'CAPTURA' : diferenca > limiteFracao ? 'FAIL' : 'PASS';
      resultado.cenas.push({cena,imagem,...tempos,diferenca,status});
      console.log(cena, status, diferenca, 'p95', tempos.p95Ms, 'ms');
    }
    if (!errors.length) resultado.status = referencia ? 'PASS' : 'CAPTURA';
  } catch (e) {
    errors.push(e.message);
  } finally {
    fs.writeFileSync(path.join(saida,'visual.json'),JSON.stringify(resultado,null,2));
  }
  assert.deepEqual(errors,[]);
};

if (require.main === module) {
  const [saida, referencia] = process.argv.slice(2);
  if (!saida) throw Error('Uso: node visual.cjs pasta-saida [pasta-referencia]');
  fs.mkdirSync(saida,{recursive:true});
  if (referencia && fs.realpathSync(saida) === fs.realpathSync(referencia))
    throw Error('Separe a saída da referência');
  for (const nome of Object.keys(process.env)) if (nome.startsWith('PROTO_')) delete process.env[nome];
  process.env.PROTO_LAB_VISUAL = path.resolve(saida);
  if (referencia) process.env.PROTO_LAB_REFERENCIA = path.resolve(referencia);
  require('../navegador.cjs');
}
