# Economia de provisões da expedição

## As 217 poções da R9

A mochila começou e terminou com cinco poções. Os lançamentos financeiros mostram 217 compras no armazém, distribuídas em 46 dias de jogo, sempre por 40 moedas. Os eventos de uso confirmam 217 reduções de uma unidade. O custo foi de **8.680 moedas** e a cura observada foi de **6.229 PV**.

O roteiro procurava manter cinco unidades em estoque e bebia quando a vida caía abaixo de 78. O nível de vida antes de beber variou de 44 a 77. Em 44 usos a cura entregou os 35 PV completos; nos outros 173, o limite da barra absorveu parte da cura. A diferença acumulada foi de 1.366 PV, cerca de 18% do potencial. A necessidade mínima para sobreviver ao mesmo percurso exigiria comparar partidas com outra política de consumo. O andar 79 concentrou o maior consumo, 31 unidades. [Contagens e distribuição](consumo-pocoes-r9.json)

## Suprimentos por andar

A versão anterior oferecia uma poção por 20 moedas em todos os andares a partir do quinto, através do painel de combate. Os andares **novos** agora gravam a presença ou ausência do mercador e, quando presente, a posição acessível, três ofertas sorteadas da banda e a possibilidade de lista secreta. O mapa conduz à banca e a compra exige proximidade. As taxas de aparição e de oferta de lista seguem o código Unity, de 22% e 15% respectivamente. O desconto de 10% permanece após a derrota do personagem. A sequência das três listas reabre na nova incursão.

Os andares **já visitados em versões anteriores** mantêm a venda unitária, o preço e o estado de exploração originais. O gerador nunca acrescenta dados ao snapshot legado durante uma revisita. A prova de regressão compara os campos históricos de terreno, nós e encontros com os hashes anteriores. [Teste de comércio e de sequência](../../testes/mercador-caverna.test.cjs)

## Percurso em cópia da campanha

A cópia integral da R9 saiu do andar 84 e foi até a oficina da fazenda. A alquimia permitiu fabricar óleo de fogo com uma presa de brasa e uma fibra. Recarregar preservou a unidade produzida. No andar 5 o mercador ofereceu cinco pães por 45 moedas, um kit simples por 45 e duas rações de mineiro por 90. O personagem comprou o pão, recarregou e reencontrou o mesmo estoque. No andar 26 comprou duas poções por 60. A nova recarga preservou as sete poções na mochila e as 37 moedas restantes. [Compras pelo Chromium](alquimia-r10.json)

Na segunda cópia, o personagem tentou buscar os cogumelos do andar 2 com arco e caiu em combate. Na repetição equipou a espada de mithril, dormiu, derrotou os dois cogumelos-vivos e voltou com dois cogumelos luminosos após 34 abates totais. Usou uma poção durante o combate e fabricou outra gastando os dois cogumelos e uma fibra. A mochila voltou a cinco poções e as 142 moedas ficaram intactas após recarga. [Coleta, combate e fabricação](coleta-alquimia-r10.json)

## Arbitragem reproduzida

Partindo das 142 moedas originais, o personagem vendeu 18 couros por 162 e pagou as 200 moedas da licença diretamente em casa de Tovin. Saiu da banca com 104 moedas e cinco poções.

| Volta completa à mesma banca | Saldo final | Poções | Vida | Tempo da volta |
|---|---:|---:|---:|---|
| Primeira descoberta do mercador no andar 26 | 124 | 5 | 86 → 80 | 25 s reais, 11h10 → 12h10 |
| Revisita ao mercador conhecido | 144 | 5 | 80 → 80 | 10 s reais, 12h10 → 12h30 |

Em cada volta, o mercador vendeu duas poções por 60 e a banca comprou as duas por 80. O dia 453 não tinha festival. A licença custou o equivalente à margem de dez lotes. A margem medida foi de 20 por lote antes de eventual tratamento do dano da viagem. Em uma segunda cópia com licença adquirida, o armazém fechou e a banca pessoal continuou aceitando uma poção por 40 às 20h30. A recarga confirmou ambos os resultados. [Duas voltas](revenda-r10.json) · [Venda após o expediente](revenda-noturna-r10.json)

O controle com a mochila sem poções vendeu as cinco originais antes da medição. As duas voltas seguintes começaram e terminaram com zero poções. O saldo passou de 304 para 324 e depois 344. Isso atribui cada unidade revendida aos lotes comprados na caverna, mesmo que o save anterior contivesse poções recebidas como saque. [Duas voltas com lotes isolados](revenda-lote-limpo-r10.json)

A [spec do mercador](../../../.specs/implementados/spec_retro_03_cave_wandering_merchant.md) aceita recompra por andar. A [decisão de procedência 21F](../../../.specs/a_implementar/spec_skills_21f_purchased_origin_v1.md) resolve a margem pelo custo efetivamente pago de cada unidade. Para esse lote as duas poções poderiam render no máximo 58 no total quando os lotes comprados fossem vendidos. Em uma bolsa mista, as próprias e legadas saem primeiro a preço normal. A [análise do port web](procedencia-21f-web-r10.md) registra as dependências para ativar a política inteira.
