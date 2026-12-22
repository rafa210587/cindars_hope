# Rodada 6 · a primeira espada de mithril

O personagem começou no andar 57, nível 32, e terminou no 65, nível 38, com 399 novos abates e uma derrota no andar 62. Foram **45 min e 0,142 s de atividade sequencial** no Chromium, em 55 min 34 s de relógio. O primeiro checkpoint permaneceu intacto. O total desconta 93,385 s de repetição do roteiro com a mochila cheia. A última batida bloqueada preservou o veio, o vigor e o minério. O save final reabriu com os mesmos equipamentos e andares. [Manifesto do tempo](segmentos.json) · [Progressão](resumo-jogabilidade.json) · [Save](partida-final.json)

## Do guardião à arma

Antes de vencer o Gravedelver Artificer Lord, o personagem tinha picareta de grau 5 e as receitas de mithril bloqueadas. No primeiro encontro do andar 60, o guardião passou pelas três fases antes de cair e concedeu 900 XP. A forja passou a mostrar o custo de cinco minérios. A correção local de combate restaurou as transições a 66% e 33% de vida e o alcance da invocação autorada. Em uma cópia isolada, voltar ao andar e recarregar preservou a derrota e a recompensa única. A bancada verificou a invocação de duas sentinelas. As faixas elétricas da terceira fase e a postura dupla continuam sem simulação completa. [Guardião](../guardiao-60.json)

O protótipo só oferecia o primeiro veio de mithril no 71, embora o catálogo indique mineração a partir do 56 e a spec Fable 49 preveja fabricar a arma com minério da própria faixa. O gerador web passou a incluir um veio de grau 5 em cada andar **novo** do 56 ao 70. A quantidade de um veio por andar foi a escolha de implementação. Andares já salvos conservaram plantas, encontros e recursos; os controles 55 e 71 ficaram idênticos. A distribuição antiga do Unity ainda precisa ser conciliada ao portar. [Contrato e validação](../forja-mithril-r6.md)

Na incursão 16, o personagem extraiu uma unidade em cada andar do 60 ao 64. A forja consumiu as cinco, entregou uma espada e permitiu empunhá-la com a adaga na mão secundária. O primeiro golpe documentado tirou 52 PV de um Night Haunt; o segundo o derrotou. A espada de mithril terminou guardada com dois pontos de durabilidade, e a de aço ficou equipada. [Mineração, fabricação e primeiro uso](forja-e-mineracao.json) · [Espada equipada](espada-de-mithril-equipada.webp)

## Economia e cobertura

O saldo passou de 265 para 141 moedas, reconciliado em 120 lançamentos. As 71 poções usadas restauraram 2.435 PV. O diário capturou as 399 mortes. Nos 307 confrontos comparáveis, a mediana do primeiro dano à morte foi de 0,606 s e o percentil 90 de 3,602 s. [Livro-caixa](resumo-financeiro.json) · [Confrontos](resumo-confrontos.json)

Em campanha nova separada, Dagna passou a cobrar 15 moedas por minério de ferro conforme o catálogo. Comprar dois, fabricar a espada de ferro, reabrir durante o serviço e equipar pela mochila funcionou. As receitas de ligas avançadas agora identificam em português os guardiões e ingredientes. [Forja de ferro](../forja-organica.json)

Passaram os **334 testes**. O próximo trecho de progressão começa no andar 66. [Regressões](regressoes.txt)

A consulta final ao Fable terminou com código 1 sem retornar parecer nem indicar a causa. A validação registrada nesta rodada é local. [Registro da tentativa](fable-final.json)
