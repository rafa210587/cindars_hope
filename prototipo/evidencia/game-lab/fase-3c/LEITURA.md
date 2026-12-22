# Fase 3C · quando descontar a flecha

[Painel de maturidade](../../MATURIDADE.md) · [20 resultados e diferenças por semente](comparacao.json) · [Comandos de reprodução](../../../testes/SIMULACOES.md)

**Recomendação** — priorizar o débito na soltura. Manter inicialmente 20 moedas por dez flechas, sem coleta automática. Se o objetivo for encurtar mais o tempo na fazenda, comparar também o preço de 15 no próximo playtest. Ainda falta definir com jogadores quanto plantio é desejável para sustentar o arco.

## Resultado das campanhas

Cada linha abre os cinco percursos no Game Lab. Todos os números da tabela são medianas. Os 20 saves foram recarregados e conferidos, incluindo o saldo de flechas. Todos terminaram no andar 101, nível 76, com final Proteger e sem mortes.

| Regra | Dia final | Dias de cultivo | Ciclos de cultivo | Ouro gasto em flechas | Consumo líquido | Recuos |
|---|---:|---:|---:|---:|---:|---:|
| [Atual · 20](controle/index.html) | 577 | 345 | 10 | 8.300 | 4.053 | 143 |
| [Soltura · 20](soltura/index.html) | 502 | 260 | 7 | 5.560 | 2.683 | 141 |
| [Soltura · 15](soltura-preco15/index.html) | 463 | 226 | 6 | 4.200 | 2.702 | 134 |
| [Soltura · 20 e coleta](soltura-recuperar/index.html) | 496 | 256 | 8 | 4.020 | 1.919 | 137 |

### Efeito sobre o dia final em cada mundo

Um valor negativo indica que a campanha terminou mais cedo. Cada diferença foi calculada no mesmo mundo antes de tirar a mediana. Por isso, a diferença mediana pode divergir da subtração das medianas da tabela anterior.

| Mudança isolada | 192 | 441 | 713 | 987 | 1321 | Mediana | Economia mediana |
|---|---:|---:|---:|---:|---:|---:|---:|
| Soltura frente à regra atual | −77 | −92 | −166 | −49 | −37 | −77 dias | 2.860 |
| Desconto adicional frente à soltura | −2 | −53 | +17 | −26 | −61 | −26 dias | 1.345 |
| Coleta adicional frente à soltura | +32 | +51 | +68 | −43 | −86 | +32 dias | 1.560 |

- **Soltura.** Em 5/5 pares caíram os dias de campanha, o gasto e os recuos. A redução mediana foi de 73 dias de cultivo. No controle, a defesa interrompeu de 1.342 a 1.494 ataques leves por campanha. A quantidade de ataques também muda entre trajetórias, portanto o total interrompido não equivale diretamente à economia de estoque.
- **Desconto.** Ajudou em 4/5 mundos e trouxe o intervalo mais estreito de conclusão, dias 449 a 479. Em 713 houve 17 dias a mais. O agente manteve a reserva mínima de 20 moedas para tentar comprar mesmo com o lote a 15.
- **Coleta.** Devolver metade do consumo líquido por vitória, arredondando para baixo, poupou ouro em todos os pares. Nos três mundos que demoraram mais, o cultivo aumentou em 26, 51 e 51 dias. Mudanças de saldo podem alterar a sequência de compras e as voltas à fazenda. Esta rodada não isola a causa desses desvios. A recuperação da técnica D03 permaneceu em zero em todas as campanhas.

## Verificações e alcance

O agente usou arqueiro padrão equilibrado, arco de aço, estoque alvo de 90 e as mesmas cinco sementes. Repetimos o controle. Dia final, recuos, gasto em flechas, segundos de combate, saldo final, mortes e débitos de munição coincidiram nos cinco mundos com a [fase 3B](../fase-3b/diagnostico.json). A ordem dos sorteios pode divergir após decisões diferentes.

Na arena, bloquear entre 0,1 e 0,3 s após iniciar o ataque leve cancelou o dano. O controle gastou uma flecha e a soltura preservou a unidade. De 0,4 a 0,6 s, os dois modos gastaram uma e causaram 17 de dano. A última flecha, a esquiva, o tiro sem alvo, o ataque pesado e a soltura manual também passaram. O ensaio preserva o custo de habilidades, a durabilidade e o vigor. Um tiro que erra já saiu do arco e custa munição.

Execução em Node 24 com cópia local dos módulos em `Library/r8/prototipo`. O arquivo de aventura usado tem SHA-256 iniciado por `cfca2b5b5451`. A alteração é aplicada em memória apenas no processo do simulador. Os quatro lotes foram consolidados separadamente e comparados com `comparar-soltura.cjs`. Esta rodada não testa controles no navegador, outros perfis, flechas especiais ou saque manual. A economia jogável permanece inalterada.
