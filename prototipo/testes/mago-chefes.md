# Mago, sustentação e tempo de chefes

[Spec de estilos](../../.specs/a_implementar/spec_prototipo_estilos_combate_v1.md) · [Resultados das campanhas](mago-chefes.csv) · [Protocolo da rota](controle-campanha.md)

## Resultado de mag4 comparado a bal6

Mesmo controlador nas duas colunas, 15 sementes por estilo. XP dos encontros, equipamento adquirido em loja, progressão até integrar Esperança, KO ou esgotamento. Vitórias entre níveis 77 e 78. Custos médios arredondados apenas nos pares que alcançaram o andar 100 em ambas as versões. O número de pares varia porque a rota pode terminar antes.

| Estilo | Vitórias em 15 | Chegadas ao 100 | Pares | Doses | Descansos | Ancião em s | Trio em s |
|---|---|---|---|---|---|---|---|
| Espada · Força | 3 → 8 | 12 → 14 | 12 | 285 → 247 | 101 → 88 | 17.2 | 62.7 |
| Arqueiro | 4 → 6 | 14 → 11 | 10 | 320 → 283 | 93 → 85 | 24.7 | 59.1 |
| Mago | 3 → 6 | 8 → 12 | 8 | 305 → 218 | 96 → 67 | 88.6 | 137.9 |
| Espada · Agilidade | 4 → 4 | 14 → 14 | 13 | 320 → 274 | 113 → 96 | 23.4 | 86.7 |

## Duração de combate

Medianas e máximos em segundos de combate ativo por alvo, somando retomadas. A contagem exclui aproximações entre lutas, compras, sono e preparo de poções. Só entram chefes abatidos com tempo registrado em andares superados. O limite de 40 segundos por trecho do simulador permite retomar o encontro. Trechos não equivalem a mortes. O andar 101 agrupa três encontros até integrar Esperança. O duelo opcional posterior fica fora da medição.

| Andar | Alvo | PV | Amostra | Mediana | Máximo | Trechos medianos |
|---|---|---|---|---|---|---|
| 10 | enemy_cave_mite_queen | 49 | 59 | 3 | 12.6 | 1 |
| 20 | enemy_fungal_patriarch | 136 | 60 | 8.6 | 20.3 | 1 |
| 30 | enemy_rimelock_colossus | 223 | 57 | 8.5 | 38.2 | 3 |
| 40 | enemy_glacier_maw | 309 | 57 | 8.4 | 35.3 | 3 |
| 50 | enemy_cindershard_wyrm | 396 | 57 | 9.3 | 42.8 | 3 |
| 60 | enemy_gravedelver_artificer_lord | 483 | 57 | 11 | 31.4 | 2 |
| 70 | enemy_draconic_guardian | 570 | 55 | 19.8 | 81.3 | 3 |
| 80 | enemy_abyssal_gatekeeper | 656 | 55 | 14.9 | 44.9 | 4 |
| 90 | enemy_void_herald | 743 | 51 | 16.9 | 67.1 | 6 |
| 100 | enemy_draconic_elder | 830 | 25 | 26.1 | 115.1 | 7 |
| 101 | boss_vel_karaum | 1100 | 24 | 25.7 | 45.3 | 3 |
| 101 | boss_cindrathel | 1150 | 24 | 23.1 | 72.3 | 5 |
| 101 | boss_archivist_of_silence | 1040 | 24 | 19.8 | 62.7 | 4 |

Amostra limitada e usada para calibração. As lutas mais longas concentram-se no mago. A mediana geral do Ancião foi 26,1 s e a do trio foi 67,8 s. O arqueiro chegou menos vezes ao andar 100. A espada de Força voltou a vencer mais que a ágil. Os custos caíram nas quatro builds e continuam altos. Mantidos os PV e os padrões de ataque. Como referências, [Hades II](https://steamcommunity.com/app/1145350/announcements/%3Fl%3Dkoreana) ajustou vida de alvos específicos em Dream Dives e [Dead Cells](https://deadcells.com/patchnotes/) ligou uma recuperação à remoção de maldição. Os tempos acima são medidos em Cindar’s Hope.

## Estratégia alternativa

Em mag5, o mago também tenta a magia preparada por F ou RB quando tem 32 ou mais de mana, a até 150 unidades do alvo, entre técnicas. Mesmo perfil de reação. Chegou ao 100 em 10/15 e venceu 8/15. Medianas do Ancião e do trio em segundos de 67.1 e 107.9. Nos 8 pares com mag4 que chegaram ao 100, doses de 221 para 143 e descansos de 67 para 43. A diferença mistura decisões de combate e sobrevivência. Não atribuir os ganhos da rotação ao ajuste de atributos.

## Reprodução e limites

Rodar na raiz com uma das sementes do CSV. Trocar o 192 pelo número desejado.

```
node prototipo/testes/campanha-builds.cjs C 192 loja trilha humano
node prototipo/testes/campanha-builds.cjs D 192 loja trilha humano
node prototipo/testes/campanha-builds.cjs M 192 loja trilha humano
node prototipo/testes/campanha-builds.cjs C 192 agil trilha humano esquivar
node prototipo/testes/campanha-builds.cjs M 192 loja trilha humano intercalar
```

O controlador observa avisos e solturas, reage após 200–400 ms e perde cada aviso com probabilidade de 6%. Ele não conhece o instante programado do impacto. Simplifica a caminhada, posiciona o jogador perto do inimigo e automatiza compras e retorno à fazenda. Uma dose pode ser usada abaixo de 65% dos PV e há retirada abaixo de 50%. O resultado não mede tempo humano de campanha, nem testa hardware físico.

| Rodada | Alterações | Vitórias em 15 na ordem da tabela |
|---|---|---|
| bal6 | Referência 5412b7b9 | 3 / 4 / 3 / 4 |
| mag1 | 40% de cura até 95%, 9 de mana com foco | 7 / 5 / 2 / 7 |
| mag2 | 45% até 95%, 9 de mana e 35% de penetração de profundidade com foco | 8 / 6 / 5 / 4 |
| mag3 | Como mag2 com projétil intercalado | — / — / 4 / — |
| mag4 | Como mag2 com bônus em abertura de chefe | 8 / 6 / 6 / 4 |
| mag5 | Como mag4 com projétil intercalado | — / — / 8 / — |

O CSV omite tempos de andares não concluídos e mantém em branco a telemetria individual ausente na referência. As horas de início e fim são do executor em paralelo. Os 1.038 testes na cópia isolada e os 1.099 na pasta compartilhada passaram. Pendente validação humana da rotação e da duração de chefes no navegador. Unity fora do escopo.
