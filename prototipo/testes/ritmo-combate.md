# Ritmo de combate com forja · campanha do navegador

O guerreiro continua forte contra o Ancião e agora precisa escolher quando recuperar vida com a espada. O arqueiro ganhou espaço para escapar de saltos e punir a recuperação. Em 15 sementes, as mortes do arqueiro por salto passaram de cinco para quatro. A mudança não elimina o risco.

## Comparação por estilo

Antes e agora contam vitórias sobre a Fonte em 15 tentativas por linha. As demais colunas descrevem a versão final. ≥100 conta chegadas ao andar 100 ou além. Recursos e duração são medianas **apenas das vitórias** (valor central superior em amostras pares). Ancião e Trio estão em passos de 100 ms. Curas contam lançamentos de cura menor. Amostras pequenas e sobreviventes diferentes limitam a comparação.

| Estilo | Antes | Agora | ≥100 | KO | Recuo | Poções | Descansos | Curas | Ancião | Trio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Guerreiro | 12 | 7 | 14 | 8 | 0 | 322 | 111 | 0 | 183 | 787 |
| Arqueiro | 0 | 4 | 11 | 11 | 0 | 346 | 95 | 0 | 218 | 506 |
| Mago | 4 | 4 | 9 | 11 | 0 | 299 | 91 | 0 | 1031 | 2043 |
| Agilidade | 3 | 5 | 13 | 10 | 0 | 360 | 121 | 0 | 250 | 1041 |
| Espada crítica vital | 0 | 0 | 6 | 6 | 9 | — | — | — | — | — |
| Arco crítico vital | 2 | 5 | 13 | 10 | 0 | 355 | 101 | 0 | 427 | 443 |
| Magia crítica vital | 6 | 6 | 8 | 9 | 0 | 331 | 103 | 0 | 1311 | 1773 |

### Preferência por esquiva e cura antecipada

| Estilo | Antes | Agora | ≥100 | KO | Recuo | Poções | Descansos | Curas | Ancião | Trio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Arqueiro | 3 | 9 | 12 | 6 | 0 | 295 | 82 | 106 | 238 | 439 |
| Espada crítica vital | 6 | 6 | 13 | 9 | 0 | 340 | 116 | 88 | 314 | 1018 |
| Arco crítico vital | 6 | 3 | 9 | 12 | 0 | 299 | 84 | 113 | 204 | 590 |

## Escolhas de jogo

- **Força** pressiona a postura. Guardar o golpe pesado para a abertura ajuda a converter dano em vida. Nas vitórias padrão, teve o menor tempo mediano contra o Ancião.
- **Arco** marca, atira e sai de lado. A marca cinza indica proximidade, verde indica distância favorável e dourada sinaliza a abertura do chefe. O resultado de 9 vitórias exigiu uma mediana de 106 curas pagas com mana.
- **Magia** conserva controle de área e penetração com foco. Consumiu menos poções nas vitórias padrão, mas os encontros finais duraram bem mais.
- **Agilidade** investe em mobilidade e crítico. Chegou ao 100 em 13 tentativas, com consumo alto de poções entre as vitórias.
- **Híbridos** trocam especialização por crítico e sobrevivência. A espada ainda teve nove recuos por vida baixa na rotação comum. Com esquiva e cura antecipada manteve seis vitórias. No arco híbrido essa mesma tática caiu de seis para três, enquanto a rotação comum passou de duas para cinco. A magia híbrida manteve seis. Evitar recomendar uma rotação única.

## Método e reprodução

[Dados de cada tentativa](ritmo-combate.csv). Há 150 controles históricos de 4d88ba0a e 255 novas simulações. O piloto de 105 testou Sifão e marca com distância obrigatória, sem esquiva ampliada e com penalidade curta em todos os tiros leves. Deu 7 vitórias de Força e 2 de arqueiro. A versão final teve 105 tentativas padrão e 45 táticas. As duas tabelas usam somente os controles e a versão final. Todas as vitórias finais ocorreram nos níveis 77 ou 78.

A partir da raiz, executar `node prototipo/testes/campanha-builds.cjs D 192 loja trilha humano forjar`. Variar C, D e M para espada, arco e magia nos modos loja e critico-vital. Para Agilidade usar C com modo agil e acrescentar `esquivar`. Na variante tática acrescentar `esquivar curar-cedo` nas três combinações da segunda tabela. A cura depende da distância, vida abaixo do limiar de 85% e mana. Usar as sementes 192, 441, 713, 305, 528, 907, 101, 202, 303, 404, 505, 606, 707, 808 e 909.

O simulador compra, reforça e evolui por XP. Simplifica deslocamentos e posiciona o personagem nos encontros. A reação usa sinais visíveis a cada 100 ms, atraso de 200 a 400 ms, 6% de chance de perder o aviso e memória de golpes observados. O controlador não consulta o instante futuro do impacto. A simulação termina em derrota, recuo por falta de vida ou Fonte vencida. Não mede diversão nem substitui uma partida manual.

## Verificações

- Passaram os 8 testes de forja e os 1.045 testes da cópia isolada. Na árvore compartilhada passaram 1.106 testes. Comando completo `node --test "prototipo/testes/*.test.cjs"`.
- Chromium, cena controlada com arco de madeira e rainha marcada. Indicador de distância visível ao lado da barra, sem erros registrados.
- DEFERRED_TO_FINAL_HUMAN_VALIDATION. Em uma partida manual, comparar golpes comuns e pesados com Sifão, testar esquiva após disparo junto à parede e conferir se as três situações da marca são legíveis durante um salto. Avaliar especialmente a espada híbrida e o arco híbrido com cura.
- Escopo restrito ao protótipo de navegador. Unity não foi alterado nem executado.
