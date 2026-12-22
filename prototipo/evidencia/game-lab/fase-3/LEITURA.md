# Fase 3 · onde a campanha perde ritmo

[Voltar ao painel](../../MATURIDADE.md) · [Matriz dos cinco perfis](MATRIZ.md) · [Gráficos e jornadas](index.html) · [75 campanhas em CSV](campanhas.csv) · [Resultados completos](relatorio.json)

## Decisão

**Priorizar a economia do arqueiro e conferir a defesa do agente antes de aumentar ou reduzir o dano dos inimigos.** A ordenação foi idêntica nos 25 conjuntos de mesmo perfil e mundo. O mago chegou primeiro, seguido pelo guerreiro e pelo arqueiro. Ao descontar os períodos de financiamento, o arqueiro foi mais rápido que o guerreiro nos 25. Isso muda o diagnóstico do atraso.

O protótipo permaneceu com os valores originais. A comparação é entre estratégias completas, incluindo arma, atributos, treinamento, compras e táticas. O agente é programado e já conhece os caminhos. A campanha não mede a habilidade de um jogador novo.

## Economia e progressão

Medianas de 25 campanhas por classe, exceto a coluna de mortes, que soma eventos. O dia final começa a contar em 1. O tempo de luta inclui recuos e exclui o trajeto e a recuperação na superfície.

| Classe | Dia final (intervalo) | Dias de financiamento | Ciclos | Ouro final | Luta em minutos | Recuos por 100 tentativas | Mortes |
|---|---:|---:|---:|---:|---:|---:|---:|
| Guerreiro | 387 (346–501) | 90 | 2 | 4.314 | 91,9 | 16,4 | 1 |
| Arqueiro | 569 (473–673) | 338 | 10 | 5.359 | 97,1 | 24,0 | 3 |
| Mago | 235 (218–250) | 61 | 1 | 15.713 | 76,7 | 16,4 | 1 |

- **Arqueiro.** No par com o guerreiro, a mediana foi de 168 dias a mais, com 239 dias adicionais de financiamento e 61 dias a menos fora dele. Essas são medianas de diferenças calculadas separadamente. O agente repõe até 90 flechas e prioriza a reposição quando resta pouca munição. A redução líquida de estoque em luta teve mediana de 3.959 flechas. O saldo final sozinho esconde esse custo.
- **Mago.** Todas as 25 partidas terminaram com um único ciclo de financiamento. No par com o guerreiro, a vantagem mediana foi de 154 dias e 11.211 moedas no saldo final. O próximo diagnóstico deve separar recompensas, poções, melhorias e reparos. O saldo disponível é uma fotografia após o preparo, não uma medição de lucro ou de renda por dia.
- **Início.** Nas 75 partidas o plano juntou pelo menos 3.600 moedas antes da primeira visita à cidade, consumindo 61 dias. Esse atraso vem da estratégia do simulador. Na [semana pelo navegador](../../semana-jogavel/rodada-5/README.md) a conversa com Corvus ocorreu no dia 2. Convém testar uma política de compra gradual antes de ajustar a renda da fazenda.
- **Onde divergem.** No andar 20 as três classes estavam no nível 14 e as medianas de dia eram 91 ou 92. No 50, as medianas já eram 127 para o mago, 159 para o guerreiro e 262 para o arqueiro, com nível mediano 37 nas três classes. No 95 todas estavam no nível 70. Houve 71 finais no nível 76 e quatro no 77. Os marcos incluem a passagem pela superfície. O agente usa o nível recomendado para decidir quando parar de procurar inimigos, o que aproxima as curvas.

### Referência de XP do protótipo

| Nível | XP acumulado mínimo | XP para avançar |
|---:|---:|---:|
| 1 | 0 | 60 |
| 15 | 19.199 | 3.486 |
| 38 | 206.652 | 14.055 |
| 56 | 550.707 | 25.144 |
| 71 | 1.001.543 | 35.895 |
| 76 | 1.188.682 | 39.753 |
| 100 | 2.370.072 | Limite |

Valores calculados com `Aventura.nextXp` até o limite de nível do protótipo. Os níveis intermediários correspondem à recomendação dos andares 20, 50, 75, 95 e 101. As jornadas não foram até o nível 100. A amostra mede o ritmo conjunto de exploração, abates, missões e produção. Não isola a contribuição de XP de cada fonte.

## Dificuldade e comportamento

- **Vigor e recuos.** Em 5.109 dos 8.509 recuos (60%), o personagem estava vivo e com vigor zero ao final da tentativa. O guerreiro acumulou 29 recuos adicionais na mediana entre os marcos 95 e 100, o arqueiro 20 e o mago 15. O agente pode parar também por limite de tempo, distância, durabilidade, munição ou vida. Registrar o motivo de saída e o tempo sem conseguir agir antes de mexer na regeneração.
- **Iniciante.** Houve 18.178 atrasos de defesa nas 15 partidas. Mesmo assim, o agente terminou antes do padrão em 13 pares, com mediana de 15 dias a menos e 12,2 minutos a menos de combate. Na política atual, uma ameaça pode provocar bloqueio e encerramento da guarda no mesmo passo. Comparar a duração da guarda e quantos passos foram gastos defendendo é a prioridade para validar esse perfil. O resultado não permite concluir que errar é vantajoso para o jogador.
- **Explorador.** Foram 794 descobertas. A diferença mediana foi de um dia a menos que o padrão, mas três das cinco mortes ocorreram nesse perfil. As mortes apareceram em três mundos no conjunto dos perfis. A amostra é pequena para declarar que explorar é perigoso.
- **Colecionador.** Com 1.041 extrações extras, terminou depois do padrão em 10/15 pares. A mediana foi de cinco dias a mais, com variação de −91 a +93. No mundo 192, o guerreiro precisou de 91 dias adicionais de financiamento. Nos demais mundos esse custo não se repetiu de forma consistente.
- **Improvisador.** Variar o estoque alvo de poções em uma unidade atrasou 12/15 pares, com mediana de 17 dias a mais. O arqueiro foi o mais lento desse perfil, com dia final mediano 628. É preciso distinguir as mudanças de meta das compras efetivas.

## Experimento de munição

Somente arqueiro padrão equilibrado. Reaproveitei os [12 ensaios anteriores](../cinco-mundos/LEITURA.md) e simulei oito campanhas novas nos mundos 987 e 1321. Os cinco controles coincidiram com as campanhas atuais em dia, financiamento, saldo, recuos, mortes, segundos de luta, consumo líquido e ativações de D03. Os resultados de controle também aparecem na comparação principal. Os 20 ensaios são uma análise separada. [Dados e origem por mundo](municao.json).

| Custo por dez flechas | Δ dias 192 | 441 | 713 | 987 | 1321 | Δ mediano | Gasto mediano | Mortes totais |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 20, controle | 0 | 0 | 0 | 0 | 0 | 0 | 8.140 | 0 |
| 15 | −86 | −4 | +30 | −25 | −43 | −25 | 6.315 | 1 |
| 10 | −39 | −51 | +30 | −34 | −134 | −39 | 4.180 | 1 |
| 20 com recuperação | −108 | −51 | +20 | −34 | −54 | −51 | 6.060 | 1 |

A recuperação simulada devolve metade do consumo líquido de cada vitória, arredondada para baixo. **É a primeira candidata a novo ensaio**, com ganho de tempo em 4/5 mundos. No 713 todas as alternativas atrasaram o final. O controle teve 156 ativações de D03 sem entrada de flechas observada em combate. Conferir as condições de acerto da habilidade e a recuperação nativa antes de somar outra fonte de flechas. A simulação de recuperação credita o estoque diretamente. Não testa o saque manual ou a revenda.

## Reprodução

Base Git `845e6786` com alterações locais, Node 24.21.0. Cada campanha começou do zero com final Proteger e personalidade equilibrada. Os cinco perfis são os comportamentos do [Game Lab](../../../testes/SIMULACOES.md), com padrão como controle. A personalidade fixa mantém os mesmos limites de vida para iniciar, usar poção e recuar. Uma mesma semente controla o mundo inicial, mas escolhas diferentes podem consumir sorteios em ordens diferentes. Os 25 pares entre classes representam cinco mundos repetidos sob cinco comportamentos.

Na raiz em PowerShell, escolha pastas de saída novas. O consolidador recarrega cada save final e verifica o mundo, as missões, o final, a progressão e o equipamento. O comparador exige uma campanha por combinação e confere os totais de recuos e cultivo com os diários.

```powershell
$raiz = 'Library/fase3-repeticao'
$painel = "$raiz/painel"
$lotes = foreach ($p in 'padrao','iniciante','explorador','colecionador','improvisador') {
  $extra = @()
  if ($p -ne 'padrao') { $extra = @('--comportamento',$p) }
  node prototipo/testes/lab/index.cjs --classes todas --personalidades equilibrado --sementes 192,441,713,987,1321 --final protect @extra --saida "$raiz/$p" | Out-Host
  if ($LASTEXITCODE) { throw $p }
  "$raiz/$p"
}
node prototipo/testes/lab/consolidar.cjs $painel @lotes
node prototipo/testes/lab/comparar-perfis.cjs $raiz $painel
foreach ($v in 'controle','preco15','preco10','recuperar') {
  node prototipo/testes/lab/index.cjs --classes arqueiro --personalidades equilibrado --sementes 987,1321 --final protect --flechas $v --saida "$raiz/ensaios/$v"
  if ($LASTEXITCODE) { throw $v }
  node prototipo/testes/lab/consolidar.cjs "$raiz/validados/$v" "$raiz/ensaios/$v"
}
node prototipo/testes/lab/ampliar-flechas.cjs $painel "$raiz/validados"
```

Sem alteração de economia, atributos, regras de combate, saves pessoais ou Unity. A validação desta rodada cobre o simulador de domínio. Playtest humano, aparelho físico e suíte integral seguem separados.
