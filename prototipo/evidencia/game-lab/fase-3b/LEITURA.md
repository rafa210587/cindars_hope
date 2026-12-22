# Fase 3B · o custo de defender com o arco

[Painel de maturidade](../../MATURIDADE.md) · [Como reproduzir](../../../testes/SIMULACOES.md) · [Dados das 19 campanhas](diagnostico.json) · [Trechos finais](trechos.json)

**Primeira decisão de design a tomar** — determinar se uma flecha deve ser consumida quando uma defesa interrompe o ataque antes da soltura. A recuperação após vitórias pode mascarar esse custo. Manter preços, regeneração e dano durante o diagnóstico.

## Amostra e validação

19 partidas novas com personalidade equilibrada e final Proteger. Todas chegaram ao andar 101 sem mortes. O consolidador recarregou os 19 saves, conferiu progressão, equipamento, missões e saldo de munição dos arqueiros. Os motivos somaram o número de recuos dos diários e a contagem de vigor zerado com vida também coincidiu. O agente abrevia trajetos e financia a jornada com plantio. Os dias são simulados.

- [Arqueiro padrão e iniciante](controle/index.html) em 192, 441, 713, 987 e 1321.
- [Arqueiro padrão com recuperação experimental](recuperar/index.html) nos mesmos cinco mundos.
- [Guerreiro e mago](outras/index.html) padrão e iniciante em 192. Essa amostra só verifica a defesa compartilhada. A [matriz de 75 partidas](../fase-3/MATRIZ.md) usava a defesa anterior.

## Defesa

O agente soltava a guarda ao fim de cada passo de 0,1 s e reagia a projéteis próximos mesmo se estivessem se afastando. Agora considera a trajetória, o alcance restante e a linha de visão, mantém a guarda durante ameaças consecutivas e solta quando o perigo passa ou a luta termina. Golpes anunciados continuam usando a previsão de tempo do agente.

Na arena, duas ameaças consecutivas produziram uma guarda por dois passos, sem esquiva. Na direção oposta houve zero defesas. Nas cinco campanhas do arqueiro padrão, 41.681 guardas cobriram 44.457 passos. No iniciante, 29.567 cobriram 31.877 passos, com 5.791 hesitações.

| Mundo | Dia final anterior, padrão | Padrão atual | Iniciante atual | Padrão com coleta | Δ dias da coleta | Δ ouro gasto em flechas |
|---|---:|---:|---:|---:|---:|---:|
| 192 | 593 | 541 | 497 | 547 | +6 | −2.400 |
| 441 | 600 | 594 | 512 | 516 | −78 | −2.500 |
| 713 | 491 | 612 | 462 | 486 | −126 | −2.400 |
| 987 | 596 | 553 | 484 | 514 | −39 | −2.260 |
| 1321 | 634 | 577 | 499 | 497 | −80 | −2.780 |

O iniciante terminou antes e com menos recuos nos cinco pares do arqueiro e nos dois pares adicionais em 192. Guerreiro de 448 para 395 dias, mago de 231 para 225. A vantagem persiste. O agente iniciante deixa passar uma oportunidade de defesa em 15% dos sorteios. Isso também reduz interrupções e gasto de vigor. A contribuição de cada fator ainda precisa ser isolada. A mesma semente fixa o mundo inicial, mas decisões podem alterar a ordem dos sorteios.

## Munição e cancelamentos

**Ataque leve.** Na arena, o arco básico causou 17 de dano sem defesa. Ao bloquear após 0,1, 0,2 ou 0,3 s, causou zero. Após 0,4, 0,5 ou 0,6 s, causou 17. Todos os sete casos consumiram uma flecha. Em `aventura.js`, o ataque debita munição na preparação e `interruptAttack` cancela golpes ainda sem origem de voo.

Para medir o arco de aço, retomei separadamente os cinco checkpoints do andar 95 da fase 3. Até o final houve **699 ataques leves cancelados pela defesa e consumo líquido de 2.280 flechas**. Em ordem de semente, foram 141, 153, 135, 144 e 126 cancelamentos. O contador observa eventos de ataque ainda pendentes que passam a cancelados ao bloquear ou esquivar. A proporção de 30,7% descreve esses trechos, que incluem chefes. O consumo líquido abrange também habilidades. Não é uma estimativa de economia garantida para toda a partida.

Na retomada 192, a versão antiga teve 20 recuos, 411 flechas líquidas e final no dia 593. Com a nova defesa foram 22, 480 e dia 595. Repeti a nova versão com o contador de cancelamentos e todos os outros campos do relatório coincidiram. Esse contador foi adicionado após as 19 partidas e só está medido nos trechos separados.

**Disparo Carregado (D03).** A arena confirmou 12 combinações. O reembolso de uma flecha ocorreu só no grau 3, com postura quebrada ou alvo ainda em recuperação no impacto. Uma abertura expirada antes do impacto não serviu. Nas 15 campanhas de arqueiro foram 470 ativações e zero devoluções nativas. O agente prioriza outras técnicas nos quatro atalhos. Terminou no grau 1 com 27 a 31 dos 40 usos de prática para o grau 2. Ativações e usos creditados são contagens distintas.

**Coleta experimental.** Com preço original de 20 por dez, a variante credita metade do consumo líquido por vitória, arredondada para baixo, sem coleta em recuos. Na mediana, devolveu 1.132 flechas e o gasto caiu de 8.300 para 5.900 moedas. Comparando cada mundo com seu controle atual, a mediana das diferenças foi de 78 dias a menos, 70 a menos em cultivo. Em 192 foram 13 dias adicionais de cultivo. A coleta inclui consumo de ataques cancelados e não testa saque manual. Nenhuma regra econômica foi alterada no jogo.

## Recuos e vigor

| Motivo registrado | 19 campanhas | Com vida e vigor zero |
|---|---:|---:|
| Vida abaixo de 38% | 2.228 | 1.404 |
| Limite de tempo | 123 | 6 |
| Arma sem durabilidade | 16 | 0 |
| Sem flechas, acesso ou morte | 0 | 0 |
| Total | 2.367 | 1.410 |

A primeira condição de saída é registrada. Em 115 dos 123 limites de tempo, o agente esperou ao menos um passo em alcance, abaixo de 14 de vigor e com fôlego em recarga. Esse dado indica pressão de vigor. Não estabelece que o vigor causou a retirada. O agente também retorna à superfície antes de iniciar confrontos com menos de 18 de vigor ou menos de oito flechas. Essas viagens ficam fora da contagem de recuos em combate.

## Reprodução dos trechos adicionais

A partir dos lotes locais da fase 3, executar na raiz com destinos novos. Subtrair os totais acumulados do checkpoint para calcular recuos e consumo do trecho. O campo `diagnostico.canceladosPorDefesa` começa em zero nesses checkpoints antigos.

```powershell
foreach ($n in 192,441,713,987,1321) {
  $save = "Library/fase3-r6/padrao/jornada-$n-equilibrado-arqueiro/antes-do-dragao.json"
  node prototipo/testes/lab/campanha.cjs $n protect "Library/repeticao-finais/$n" $save arqueiro equilibrado
  if ($LASTEXITCODE) { throw $n }
}
```

Próximo ensaio sugerido para o simulador — comparar débito na soltura com débito atual, sem coleta adicional, mantendo os cinco mundos e acompanhando munição, cancelamentos, dano, recuos e dias de financiamento. Não houve mudança nas regras jogáveis, na Unity ou nos saves pessoais.
