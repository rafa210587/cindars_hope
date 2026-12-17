'use strict';
const fs = require('node:fs');
const path = require('node:path');
const ler = nome => fs.readFileSync(path.join(__dirname,nome),'utf8');
const png = nome => 'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,nome)).toString('base64');

function empacotar(destino) {
  if (!destino || !destino.endsWith('.html')) throw Error('Informe o destino .html');
  const arte = {heroi:png('../arte/personagem.png')};
  for (const nome of fs.readdirSync(path.join(__dirname,'arte'))) {
    if (nome.endsWith('.png')) arte[nome.slice(0,-4)] = png('arte/'+nome);
  }
  const html = ler('index.html')
    .replace('<link rel="stylesheet" href="estilo.css">', () =>
      '<style>'+ler('estilo.css')+'</style><script>globalThis.ArtePortatil='+JSON.stringify(arte)+'</script>')
    .replace(/<script src="([^"]+)"><\/script>/g, (_,nome) =>
      '<script>'+ler(nome).replace(/<\/script/gi,'<\\/script')+'</script>');
  fs.writeFileSync(destino,html,{flag:'wx'});
}
if (require.main === module) empacotar(process.argv[2]);
module.exports = empacotar;
