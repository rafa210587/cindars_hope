(() => {
  const modelos = [
    {versao:1, nome:'Bosque do Orvalho', tema:'bosque', meta:3, mapa:[
      'TT..T..TT',
      'T.*..~..T',
      '...~~~.*.',
      '.T.~..T..',
      '..@..T..T',
      'T..T...*.',
      '.~...~~..',
      'T~.*....T',
      'TT..T.TT.'
    ]},
    {versao:1, nome:'Minas de Âmbar', tema:'areia', meta:4, mapa:[
      '..*T...*.',
      '.T.T.TTT.',
      '.T...~~..',
      '.TTT.~..T',
      '.*...~.T.',
      '~~.T...T.',
      '...TTT.T*',
      '.T...T...',
      '.@.T...TT'
    ]}
  ];
  if (typeof module !== 'undefined') module.exports = modelos;
  else globalThis.ModelosVaalara = modelos;
})();
