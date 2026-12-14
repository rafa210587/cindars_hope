# Mapa de Vaalara

Redesign autorizado pelo jogador para o protótipo e o Unity. Mostrar a posição atual, o próximo objetivo da missão acompanhada e um destino que o jogador possa marcar e mudar sem iniciar viagem. Usar dados do jogo, distinguir alvo exato de área sugerida e informar quando não houver local conhecido. Preservar navegação, idioma e identidade visual existentes. Registrar capturas e verificar o fluxo nas duas versões.

## Fluxo e evidência

O mapa abre com M. O cenário de validação acompanha Suprimentos para Cindar, com duas madeiras e uma pedra na mochila. O mapa aponta a área de coleta usada em cada versão. Marcar um destino independente preserva a posição, a cena e a missão acompanhada.

No navegador, o cenário percorreu a marcação, a recarga da partida, a consulta a outra região, o retorno ao objetivo, a remoção do destino e a abertura do mapa sem missão acompanhada. Verificou os dois idiomas e o layout em retrato. A suíte Node passou nos 554 testes. Capturas em `prototipo/evidencia/mapa-vaalara-*.webp`.

No Unity, 22 testes selecionados de EditMode passaram, cobrindo a projeção do mapa, os dados de save, o minimapa e a visibilidade de escadas já reveladas. O cenário de PlayMode na fazenda exerceu seleção por coordenada, marcação, reabertura, troca de idioma e remoção do destino. XML e capturas em `docs/validation/spec_mapa_vaalara_v1/`.
