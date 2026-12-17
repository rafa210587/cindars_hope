'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ler = nome => fs.readFileSync(path.join(__dirname, nome), 'utf8');
const png = nome => 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, nome), 'base64');
const script = texto => '<script>' + texto.replace(/<\/script/gi, '<\\/script') + '\n</script>';

function empacotar(destino) {
  if (typeof destino !== 'string' || !/\.html$/i.test(destino)) throw Error('Informe o destino .html');
  const arte = Object.create(null);
  for (const pasta of ['../../arte','../arte', 'arte']) {
    for (const nome of fs.readdirSync(path.join(__dirname, pasta))) {
      if (/\.png$/i.test(nome)) arte[nome.slice(0, -4)] = png(path.join(pasta, nome));
    }
  }
  arte.heroi = png('../../../arte/personagem.png');
  for(const a of ['cama-direcoes','sala-direcoes','decoracao-direcoes','bau-direcoes'])arte[a]=png('../../../arte/'+a+'.png');
  const css = '<link rel="stylesheet" href="estilo.css">';
  const html = ler('index.html');
  if (!html.includes(css)) throw Error('Referência ao estilo do laboratório ausente.');
  const portatil = html
    .replace(/<script\s+src=["']([^"']+)["']\s*>\s*<\/script>/gi, (_, nome) => script(ler(nome)))
    .replace(css, () => '<style>' + ler('estilo.css') + '</style>' +
      script('globalThis.ArtePortatil=' + JSON.stringify(arte) + ';'));
  fs.writeFileSync(destino, portatil, { flag: 'wx' });
}

if (require.main === module) empacotar(process.argv[2]);
module.exports = empacotar;

