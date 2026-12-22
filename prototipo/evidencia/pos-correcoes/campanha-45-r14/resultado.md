# Rodada 14 · Usar a Fonte

Foram **45min00,239s de jogo ativo no Chromium**. O personagem passou do nível 60 ao 62, derrotou 256 criaturas e sofreu uma derrota. Terminou na fazenda, no dia 666, depois de explorar o andar 96. Ao reabrir o save, foram conferidos XP, equipamentos, carteira e estado dos andares. Dos 47 lançamentos, as entradas somaram 6.804 moedas e as saídas 1.559, levando o saldo de 425 a 5.670. O conserto efetivamente pago pelo arco meteórico custou 304 moedas. [Progressão](resumo-jogabilidade.json) · [Caixa diário](caixa-diario.md) · [Save final](partida-final.json)

Em 221 duelos com intervalo mensurável entre primeiro dano e morte, a mediana foi 1,348 s e o percentil 90 foi 5,103 s. Outros 34 abates ocorreram em uma única amostra e ficaram fora dessa medição. O parecer do Fable confirma que o ajuste de Cindrathel aumentou a pressão sobre o jogador na condição testada, com o mesmo tempo de derrota do chefe. O próximo ensaio indicado é variar sementes e comparar dois guardiões com atrasos intermediários de 0,5 e 1 s. A rodada passou nos 367 testes do protótipo. [Distribuição dos duelos](resumo-confrontos.json) · [Parecer do Fable sobre os agregados](fable-final.json) · [Testes](regressoes.txt)

O ponto de partida foi uma cópia do dia 585, com 78 ligas bromecianas e 307 de corrupção, anterior à decisão da Fonte. O personagem escolheu **Usar** e recebeu a primeira liga. A corrupção subiu para 308. O teste fecha o terceiro ramo explorado a partir da mesma decisão, depois de Proteger na R12 e Selar na R13. [Save inicial](antes-da-escolha.json) · [Confirmação da escolha](confirmar-usar.webp)

## Duelo e exploração

O personagem caiu na primeira tentativa contra Ithryndor. Recuperou os pertences por Anya, voltou ao andar 101 e venceu. O duelo da retomada registrou quatro fases, 405 PV iniciais e 12.000 XP de recompensa. Entre o primeiro dano e o golpe final passaram 3,751 s. A vitória mostra que a campanha consegue superar o encontro após a derrota. A curta duração deixa pouco tempo para ler cada fase com essa configuração de personagem. [Duelo da retomada](duelo-quatro-fases.webp)

Na visita ao andar 40, o personagem caçou o Glacier Maw após aceitar o pedido de Dagna. Os abates dessa espécie passaram de cinco para seis. A caçada pagou 160 XP e concedeu uma pele glacial. A entrega à Dagna pagou 484 moedas e 727 XP com os multiplicadores da campanha. O serviço dela indicou um veio no andar 101. [Mapa de Dagna](mapa-de-veios-da-dagna.webp)

## Correções e controles

- A chegada à caverna pelo mapa ignorava a exposição da escolha Usar. A correção cobre o mapa e a escada e mantém o efeito ao recarregar. O personagem perdeu dois PV em dois pulsos no controle móvel. A corrupção inicial desta campanha já atingia o limite de pulsos, por isso o ensaio não mede o efeito marginal de uma única extração adicional. [Controle em Chromium](usar-chromium.json)
- A troca de um escudo por uma arma de duas mãos podia remover a restrição de revenda do escudo. Equipar, desequipar automaticamente e recarregar passaram a preservar o lote e seu teto de revenda. A regressão inclui escudos com origem regular, limitada e desconhecida.
- Cindrathel aguardava dois segundos ao suceder Vel-Karaum. Em dez pares com a mesma semente e o mesmo equipamento, morreu em 1,5 s nas duas condições. Só conseguiu preparar um ataque quando a preparação começou assim que o combate foi liberado. A abertura corrigida preserva o tempo de reação entre o gesto e o dano. O teste da sequência completa verificou a liberação do guardião no 101. [Dez pares](cindrathel-pares.json)
- Dagna repetiu a fala do carrinho em nove conversas da campanha. Moradores com amizade estabelecida agora alternam falas do próprio diálogo nos dias sem saudação contextual. Dagna também menciona o mapa depois de liberar o serviço. A regressão conferiu cinco dias e a estabilidade da fala dentro de cada dia.
- Foco da Águia parava na primeira patente. Na árvore corrigida, as três compras custaram um ponto cada. Com a afinidade Alihana na terceira patente, marcar a presa elevou o alcance do arco de 779,52 para 904,24 px. A compra, a afinidade, a marca e o alcance persistiram após recarregar o navegador em tela de 412 × 850. [Compras e alcance no Chromium](foco-lunar-chromium.json) · [Regressões de combate e afinidades](foco-lunar-regressoes.txt)

## Relação com Dagna e treino na Fonte

Na campanha principal, Dagna aceitou a confissão no dia 607, começou o namoro no 610 e assumiu o compromisso no 613. Nos dias 613 e 614 o jogador ouviu duas falas distintas, sobre a rocha oca e o fóssil. [Compromisso com Dagna](compromisso-com-dagna.webp)

A redistribuição na Fonte devolveu 35 pontos e preservou as 913 moedas. Com o arco antigo, escolher Alihana na primeira patente elevava o alcance fora de combate de 779,52 para 896,45 px. Após atualizar o jogo, o alcance voltou a 779,52 px. O jogador aplicou dois pontos para passar da primeira à terceira patente e marcou uma presa no andar 40. O alcance subiu para 904,24 px e o fator de velocidade da flecha passou de 1,500 para 1,725. Quando a presa caiu, o alcance voltou ao valor inicial. [Presa Marcada na campanha](presa-marcada-alihana.webp)

## Economia em uma cópia independente

Uma liga da Fonte rendeu 90 moedas na remessa. A recarga conservou o limite de uma extração por dia. No Festival dos Véus, o jogador comprou o véu por 15 moedas e recebeu 60 moedas e 80 XP pela entrega. O baú passou a mostrar o nome do item em português. [Percursos, saldos e comprovantes](economia-usar.md)

## Investimentos na campanha

Fora de estação, o jogo recusou o trigo no canteiro ao ar livre. O jogador construiu a estufa, ampliou a oficina, adubou e plantou dentro. Quatro trigos dourados renderam 96 moedas. Duas videiras deram quatro uvas no dia 633 e uma delas voltou a produzir duas no dia 637. A adega transformou cinco uvas em três vinhos, que renderam 360 moedas. A grande entrada de 2.800 moedas no dia 638 veio de 14 pedras negras, a 200 cada. [Estufa](trigo-dourado-na-estufa.webp) · [Vinho](vinho-da-safra.webp) · [Composição das remessas](composicao-remessas.json)

Na forja, cinco ferros estelares viraram um arco meteórico. Com as mesmas habilidades, munição e armadura, o dano leve subiu de 64 para 66, um ganho de 3,1%. O intervalo e o alcance permaneceram iguais. Em controle separado, reparar 40 de durabilidade custou 5 moedas no básico e 160 no meteórico. A decisão de fabricar no fim do jogo merece uma revisão do benefício em combate frente ao custo de manutenção. [Forja](arco-meteorico-na-forja.webp) · [Custo de manutenção e alternativas de venda](custo-arco-meteorico.json)

As cinco habilidades ativas de arco foram acionadas pela barra. O tiro básico aplica o dano lógico durante o comando, enquanto a velocidade de Alihana abrevia o voo visual. A interação com um alvo que se move durante o voo continua pendente. As afinidades de corpo a corpo e magia ainda têm uma única patente no protótipo.
