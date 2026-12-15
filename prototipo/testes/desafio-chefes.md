## Desafio dos chefes e fim da recuperação automática

[Dados por semente](desafio-chefes.csv) · [Regras](../../.specs/a_implementar/spec_prototipo_estilos_combate_v1.md)

As células indicam chegadas ao andar 100 / vitórias em 15 tentativas por estilo. A vitória exige integrar Esperança. O duelo opcional fica fora da campanha simulada. Na rodada padrão as vitórias ocorreram entre os níveis 77 e 78.

| Estilo | Antes | Desafio | Preparo | Cedo |
|---|---|---|---|---|
| Espada de Força | 14 / 8 | 14 / 7 | 12 / 8 | — |
| Arqueiro | 11 / 6 | 11 / 2 | 12 / 2 | — |
| Mago | 12 / 6 | 9 / 5 | 9 / 3 | — |
| Espada ágil | 14 / 4 | 6 / 0 | 7 / 0 | 11 / 4 |

- Antes usa a rodada mag4 de 05d865ab. Desafio repete as decisões sem recuperação por abate e com chefes mais resistentes. As duas mudanças entram juntas. Não se pode atribuir toda a diferença aos PV.
- Preparo testa Cura Menor abaixo de 65% da vida para os três estilos físicos antes de trocar de alvo, sem inimigo visível a menos de 150 unidades. A decisão custa 300 ms, além da conjuração sujeita a interrupção. O mago intercala Projétil Arcano entre habilidades. Cedo testa o mesmo plano da espada ágil com 85% de limite. São decisões do controlador de teste. Não há cura automática no jogo.
- 200–400 ms de reação simulada e chance de 6% de perder o aviso. XP de encontros e compras em loja. Aproximação, viagens e compras simplificadas. Descansos limitados a um por andar e dois por chefe, acumuláveis. O limite pertence ao simulador. Na rodada Desafio a espada ágil teve dez recuos por falta de descansos e cinco KOs. As mortes e recuos estão no CSV.

### Tempo de combate dos chefes

Medianas em segundos ativos por alvo nos andares superados. Excluem preparo de poções, sono e deslocamento entre encontros. O grupo do 101 passou de 67.8 s para 85.9 s. Amostras diferentes de sobreviventes.

| Andar | ID | PV anteriores | PV novos | Segundos antes | Segundos agora | Amostra atual |
|---|---|---|---|---|---|---|
| 10 | enemy_cave_mite_queen | 49 | 110 | 3 | 7.2 | 60 |
| 20 | enemy_fungal_patriarch | 136 | 218 | 8.6 | 14.4 | 60 |
| 30 | enemy_rimelock_colossus | 223 | 326 | 8.5 | 10.9 | 59 |
| 40 | enemy_glacier_maw | 309 | 433 | 8.4 | 11.9 | 57 |
| 50 | enemy_cindershard_wyrm | 396 | 541 | 9.3 | 11.4 | 56 |
| 60 | enemy_gravedelver_artificer_lord | 483 | 649 | 11 | 12.8 | 56 |
| 70 | enemy_draconic_guardian | 570 | 757 | 19.8 | 25.8 | 53 |
| 80 | enemy_abyssal_gatekeeper | 656 | 864 | 14.9 | 19.9 | 53 |
| 90 | enemy_void_herald | 743 | 972 | 16.9 | 18.8 | 48 |
| 100 | enemy_draconic_elder | 830 | 1080 | 26.1 | 36.7 | 15 |
| 101 | boss_vel_karaum | 1100 | 1375 | 25.7 | 28.7 | 14 |
| 101 | boss_cindrathel | 1150 | 1438 | 23.1 | 31.5 | 14 |
| 101 | boss_archivist_of_silence | 1040 | 1300 | 19.8 | 27.4 | 14 |

### Reprodução

Rodar `node prototipo/testes/campanha-builds.cjs C 192 agil trilha humano esquivar` para espada ágil e acrescentar `curar` ou `curar-cedo` para as alternativas. Para os outros estilos substituir `C 192 agil` por `C 192 loja`, `D 192 loja` ou `M 192 loja` e retirar `esquivar`. Usar `intercalar` no mago em Preparo. Substituir 192 pelas sementes do CSV.
