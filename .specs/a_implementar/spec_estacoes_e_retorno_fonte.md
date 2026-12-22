# Protótipo web — ritmo da campanha e testemunhas na Fonte

Escopo pedido pelo jogador. Andares 20, 50, 75 e 95 após pelo menos 28 dias em cada etapa. Ato IV nos andares 100–101. Exigir progresso real da história e mostrar prazo e requisito no diário e escada. Preservar acesso de retorno e marcos de saves anteriores. Deslocar os fragmentos de Água e Memória sem mudar a geração da mina nem regenerar andares visitados.

No retorno por morte na Fonte, escolher Pip, Savra, Hund ou Maelor. Falas PT/EN com pista equivalente por fase e resposta interativa. Preservar a pergunta da fila para o dia seguinte. A Lágrima usada na caverna não dispara a conversa. Cobrir limites de tempo, bloqueios, saves anteriores, recarga e UI no navegador.

## Evidências no protótipo web

Os marcos têm prazos mínimos 29, 57, 85 e 113 se o prólogo terminar no dia 1. O diário e a escada indicam datas. O trecho dos servos continua acessível até 80 para cumprir a missão de misericórdia. No andar 95, o protótipo usa a audiência de Vel-Karaum. As rotas de resgate e luto seguem no roteiro.

- Node executou 1.886 testes, com 1.862 aprovados e 24 falhas de referência. Os testes de ritmo, recarga, marcos anteriores, foco do guardião, extração e névoa passaram.
- Chrome passou em navegador.cjs --ritmo-fonte com retorno, escolha, idioma, recarga, largura de 390 px e diário.
- Não foi jogado um ano completo com os novos prazos. A validação dos marcos usou simulações de estado. O encontro usa o painel de conversa ao chegar à fazenda.
- O desenho de convites e casamento está separado em ref_vida_social_estacoes_vaalara. Não muda o estado social dos saves.

O histórico 996abcb1 removeu o amendment FASE9F. A leitura da revisão anterior e do refinamento de stable run confirmou a preservação dos snapshots. Não houve alteração na geração de layouts.
