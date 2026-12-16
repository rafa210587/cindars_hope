# Continuidade dos movimentos de combate no protótipo

Rafa autorizou a extensão do piloto em 16/12/2026, após a comparação das esquivas e habilidades.

- Manter o equipamento na mão durante impulso, esquivas, arrancada, salto e giro, respeitando o porte de exploração. Diferenciar a postura e a recuperação por família. Manter escudo no braço esquerdo e os dois apoios quando necessários.
- Usar a prontidão em repouso e caminhada de todas as famílias de combate e dos companheiros combatentes. Preservar identidade, equipamento individual e rotina civil. A pá continua ferramenta.
- Incluir pulo livre de apresentação com sombra no chão, sem invulnerabilidade, travessia de obstáculos ou alteração do alcance. Manter a prioridade das ações de jogo.
- Validar as oito direções, os encaixes e as transições. Comparar o desenho no navegador e informar o que foi simulado. Preservar o save, os tempos e custos de combate e a Unity.

## Verificação no navegador

O pulo livre usa **B** por 0,56 s. O teste `PROTO_PULO=1` em `prototipo/testes/navegador.cjs` conferiu deslocamento, pouso, interrupção por impulso e bloqueio pelo inventário. A tecla é exclusiva do teclado nesta versão.

As animações de [antes](../../prototipo/evidencia/prontidao-espada/antes.webp) e [depois](../../prototipo/evidencia/prontidao-espada/depois.webp) usam espada em cima e arco embaixo. A [comparação por família](../../prototipo/evidencia/prontidao-espada/familias.webp) usa uma arma por família e o mesmo relógio de apresentação em cada coluna. São poses controladas, sem deslocamento da câmera ou colisões.

Foram amostrados 41 itens, incluindo a pá, em oito movimentos e oito rumos no navegador. Os testes de continuidade também cobrem o pulo livre e verificam as mãos das 40 armas. Os 53 testes selecionados passaram. O verificador de empunhadura avaliou 70.080 quadros.

O [painel dos aliados](../../prototipo/evidencia/prontidao-aliados.png) compara quatro personagens na pausa e na passada. O [encontro com Renko](../../prototipo/evidencia/prontidao-campanha.png) foi registrado em campanha isolada no andar 1, semente 713. O efeito de pólen cobre parte do aliado. A inspeção visual de cada combinação de roupa, arma e personagem continua pendente.
