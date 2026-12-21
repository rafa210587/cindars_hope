# Game Lab · classes e personalidades

Pedido aprovado em 20/12/2026. Alterar apenas prototipo/testes/lab/, prototipo/testes/SIMULACOES.md e prototipo/evidencia/game-lab/classes/. Preservar runtime, economia e testes anteriores.

1. Comparar os três arquétipos de campanha de campanha-builds.cjs (C, D, M) em partidas novas e pareadas, com arma, talentos e estratégia próprios. Variar tolerância a risco independentemente da classe. Não substituir a arma de uma classe pela de outra nos encontros.
2. Integrar execução à CLI index.cjs, com --classes, --personalidades, --sementes e --final. Registrar classe e decisões, consumo, tempo simulado de combate, marcos e falhas no JSON e HTML. Falhas não contam como vitórias.
3. Conferir o final recarregado com conclusao.cjs, 101 andares e 21 missões. Usar as mesmas sementes e final por grupo e separar efeito de personalidade e classe. Apresentar resultados e limites de inferência. Revalidar pelo simulador rural.

## Validação em 20/12/2026 · SCOPED_PASS

Os comandos de reprodução estão em [Simulações](../../prototipo/testes/SIMULACOES.md#comparar-classes-e-personalidades). O [painel](../../prototipo/evidencia/game-lab/classes/index.html) e o [JSON](../../prototipo/evidencia/game-lab/classes/relatorio.json) registram as 15 combinações. Todas atingiram o final protect com 21 missões e 101 andares após recarga, arma da classe e talento do ramo. O simulador rural com `node prototipo/testes/lab/index.cjs --perfis construtor --sementes 192` passou nas duas repetições. A CLI e o consolidador recusaram duplicatas.

Em duas tentativas iniciais o agente procurou insumos na loja errada após visitar Corvus. Corrigido o retorno à loja geral, repetimos do início arqueiro equilibrado 713 e guerreiro prudente 192. O painel usa as repetições corrigidas. As interrupções originais ocorreram nos andares 35 e 75, respectivamente.

Com perfil equilibrado em 192, 441 e 713, as medianas do dia final foram 236 para mago, 387 para guerreiro e 593 para arqueiro. O arqueiro teve mediana de 346 dias de cultivo e 3.972 flechas. Vale testar o custo da munição mantendo as estratégias fixas. A comparação mede classe com a estratégia escolhida. Somente 192 cobre as três personalidades. Simulação de domínio do protótipo, sem validar navegação na interface, Unity ou outros finais. Nenhuma regra de jogo alterada.
