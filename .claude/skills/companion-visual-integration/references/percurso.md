# Percurso de prova

Selecione um NPC com rotina confirmada e um segundo corpo de altura diferente. Comece em estado isolado. Registre semente, dia, relógio, inventário, posição, zoom e versão. Se uma área ainda não admite companheiro, registre a fronteira real e teste separadamente a representação.

| Trecho | Observar |
|---|---|
| Praça, parada e curva em oito direções | Acompanhante desacelera, mantém espaço e para de acumular passos quando bloqueado. |
| Rua com dois moradores em sentido oposto | Pés e volumes de colisão respeitados, sem empurrar o herói para a parede. |
| Árvore, telhado e balcão | Ordenação determinada pelos pés e pela máscara local. Copa e arma longa não ampliam o corpo de colisão. |
| Peixaria, soleira e corredor | Convergir para fila em vão estreito. Confirmar uma instância por ID e acesso à saída. |
| Fazenda e cais atrás da casa | Comparar a escala do mesmo ator em mapas diferentes. Recalcular o caminho ao perder a passagem. |
| Combate, dano, magia e retorno | Cada ação usa o dono e a direção corretos. Conferir guardas, efeitos e troca para roupa de rotina. |

Use `node --test prototipo/testes/corpos-mundo.test.cjs` como regressão da base. Acrescente um teste que faça o ator real virar, parar e retomar. Não deduza a qualidade do percurso a partir de pontos de teleporte.

**Exemplo de captura** — Grave o mesmo trecho com e sem capa na escala normal e amplie apenas o quadro que falhou. Sobreponha os pés e os círculos de colisão numa cópia diagnóstica. Meça duplicações de ID, quadros de sobreposição involuntária, saltos ao trocar de cena e perda de distância de segurança. Guarde a gravação limpa para apresentar ao jogador.
