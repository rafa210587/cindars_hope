# Fazenda de Vaalara · do poço à segunda colheita anual

> **Status** · Aprovado para implementação no navegador. [Resultados e limites por etapa](../../../prototipo/evidencia/FAZENDA-V5-V13.md)  
> **Data** · 14 de dezembro de 2026  
> **Domínio** · Protótipo web, fazenda, cidade e insumos de mineração  
> **Escopo** · V5–V13 sobre o [terreno livre](../../../.specs/a_implementar/spec_prototipo_terreno_livre_v4.md)  
> **Base** · [Comparação com as referências](../../../prototipo/evidencia/AVALIACAO-FAZENDA.md) e [diagnóstico reproduzível](../../../prototipo/evidencia/diagnostico-rural.json)

## Decisão de produção

O jogador deve conseguir cuidar de uma fazenda maior e ainda sair de casa com tempo para outra atividade. As primeiras economias de trabalho precisam chegar antes que seja necessário cultivar 22 parcelas. A propriedade deve prosperar com produção rural e comércio, com a opção de extrair minérios para substituir parte do gasto. Uma lavoura pequena com animais e produção artesanal deve ter espaço para competir com monocultura automatizada.

[Abrir planta interativa do Vale Sul e simular recargas](../../../prototipo/evidencia/vale-sul.html)

| Proposta | Decisão principal |
|---|---|
| [V5 · Ferramentas e água](../../../.specs/a_implementar/spec_prototipo_fazenda_v5.md) | A manhã precisa encurtar quando a propriedade cresce. Medir idas ao poço antes de instalar aspersores. |
| [V6 · Rebanho e inverno](../../../.specs/a_implementar/spec_prototipo_fazenda_v6.md) | Separar carinho, alimentação, reprodução, qualidade e estoque. Escolher entre cortar e reservar pastagem. |
| [V7 · Obras e Vale Sul](../../../.specs/a_implementar/spec_prototipo_fazenda_v7.md) | Expandir sem demolir a sede. Cada andar, baia ou equipamento novo atende uma demanda mensurável. |
| [V8 · Pomar e estações](../../../.specs/a_implementar/spec_prototipo_fazenda_v8.md) | Colher a última flor ou deixá-la para as abelhas, reservar terreno para copa e atravessar o Gelo. |
| [V9 · Indústria rural](../../../.specs/a_implementar/spec_prototipo_fazenda_v9.md) | Comparar venda imediata e transformação com tempo, insumos, qualidade e lotação reais. |
| [V10 · Personalização](../../../.specs/a_implementar/spec_prototipo_fazenda_v10.md) | Construir caminhos, mudar objetos e testar acesso antes de cobrar. Mirante opcional. |
| [V11 · Casa e ambientes](../../../.specs/a_implementar/spec_prototipo_fazenda_v11.md) | Dar utilidade à moradia sem tornar toda decoração obrigatória. Dormir, cozinhar, organizar e envelhecer lotes. |
| [V12 · Feira e contratos](../../../.specs/a_implementar/spec_prototipo_fazenda_v12.md) | Competir com animal ou cesta, atender moradores e consolidar um livro de safras. |
| [V13 · Agricultura lunar](../../../.specs/a_implementar/spec_prototipo_fazenda_v13.md) | Usar minérios, fases lunares, companheiros e uma criatura rural sem obrigar entrada na mina. |

## R01 · Escala e circulação

A prévia real da enxada, sem remover objetos, encontrou 120 candidatos na propriedade nova e 135 com a expansão antiga. Em ambas, o maior retângulo alinhado totalmente disponível mede 4×4, a partir de (736,528). Zero candidatos de 6×5. É uma sondagem geométrica em posições isoladas, sem teste de caminhada, e não representa a quantidade de canteiros simultâneos. Reproduzir com `node prototipo/testes/diagnostico-rural.cjs`. Manter a planta atual só funciona sacrificando espaços de plantio ou reduzindo o galpão. Redimensionar toda a imagem deslocaria a arte, save, saídas, estações, recortes de oclusão e caminhos.

Recomendação de V7. Uma estrada sul leva a outro exterior contíguo na ficção, carregado separadamente. Sede preservada em 1500×1000. Sinalizar a saída sem ocupar o solo já comprado. Usar a faixa de passagem ao sul das fachadas e validar a âncora no mapa real com obras entregues e saves com mudas. Durante a transição conservar hora, inventário, vigor, tempo de máquina e direção. Nenhum avanço de dia. Voltar ao lado correto da estrada, inclusive ao carregar na área ou sair da montaria.

**Vale Sul** usa 1024×576 px lógicos. Célula (c,r) centrada em (32c+16,24r+12). Entrada (15,0) com chegada em (15,1). Estradas c15–16 e r8–9 e r16–17, sempre com duas faixas. A travessia automática até cidade, cama e poço encadeia os portais já conhecidos. Fonte em (10,13). Reservar sul das portas, células para manobra e frente de coleta das caixas. Inicialmente só o terreno, a água, os caminhos, a sinalização e os lotes estão disponíveis. Obras ganham andaimes e interior ao serem pagas. A parte sudoeste é uma sugestão de pomar e admite outros usos. A parcela do mirante depende da V10. Não cobrar a expansão de pasto da sede para chegar ao sul.

A verificação da grade de estudo reservou 254 das 768 células, incluindo pomar e mirante completos. As 514 restantes incluem estradas e circulação. Busca ortogonal a partir da entrada alcançou todas as 514 e todas as frentes sul dos dez grupos, com zero sobreposição. Repetir no navegador com os pés do personagem, montaria, obstáculos e capas das árvores antes de validar o mapa jogável.

## R02 · Preços e tempo

Resultados do diagnóstico em Node, 28 noites, 100 de ouro iniciais, sem dinheiro adicional. O roteiro abrevia deslocamentos e usa a ação de água do lago. Sem estimar trabalho humano por esses dados.

| Rota | Caixa | Vigor | Regas | Recargas |
|---|---:|---:|---:|---:|
| Dez parcelas | 1.818 | 806 | 212 | 42 |
| Vinte e duas | 3.566 | 1.658 | 436 | 87 |
| Expansão | 1.798 | 1.020 | 260 | 51 |
| Duas vacas no pasto | 716 | 1.088 | 260 | 51 |
| Duas vacas com ração | 706 | 1.062 | 260 | 51 |
| Dezoito parcelas com obra | 2.178 | 1.208 | 308 | 61 |
| Dezoito parcelas sem obra | 2.578 | 1.182 | 308 | 61 |

- A primeira melhoria de 220, sem minério próprio, compete com o galinheiro de 250 antes da ave. Provar a escolha em D5–D12. O regador maior poupa viagens, a ação em área poupa vigor. Separar os efeitos. Se o ajudante integral ou a recarga remota continuarem sem limite, o preço do aspersor perde sentido.
- Manter inicialmente a expansão de 400 + 16 madeiras com foco no piquete. Nos testes pareados custou 400 e 26 de vigor adicionais para o mesmo cultivo. A V6 deve comparar manter preço, incluir tulha inicial ou permitir uma contratação separada da cerca. Creditar melhorias incluídas aos compradores antigos, sem cobrança dupla.
- A ração custa 1 por unidade no pacote de cinco. Antes de baratear o silo, comparar o valor de gastar vigor no corte com a alternativa de plantar. Uma passada de três porções exige 19 de vigor para 56 porções, equivalente a cerca de 40 de oportunidade usando 2,09 por vigor. Restam 16 por inverno se todo esse trabalho concorrer com o cultivo. Dar valor ao acesso e à alimentação automática, além da economia.
- As dez reformas II e III pedem 30.220 de ouro. Os quatro módulos da casa, 6.300. Somados ao mirante, 38.320 antes de materiais e desconto. A rota anual mista anterior terminou com 26.516 após as oito obras originais. O saldo anterior serve como referência. O aumento de capacidade também aumenta a receita, então medir novamente antes de afirmar que haverá dois anos de progressão.
- Testar margens com matéria-prima comum e premium. Duas lãs comuns valem 150. O pano de emergência de 22 precisa de aviso, enquanto o novo tear oferece uma alternativa comercial. Nunca trocar produção de primeira por um produto de menor valor sem mostrar a diferença.

## R03 · Contratos transversais

- Identificar todos os destinos pelo conjunto área, sala, camada e ID estável. Preservar coordenadas e slots antigos. Em `estado.js:validLand` incluir a área na chave de ocupação, usar limites próprios e separar peças fixas de cultivos. Em `mundo.js:farmNav` incluir área e revisão de layout. `FazendaVisual.location`, prévias, rega, moradores e ações por menu respeitam o mesmo endereço. Anexo interior não é o exterior sul. Retorno de interior registra também a área. Não escrever no editor compartilhado.
- O dia fecha uma vez. Resolver pico e inscrições pendentes de ontem, refeições e cultivos pelo estado de ontem, concluir remessas e encomendas, aplicar entregas de obra e nascimentos reservados, instalar clima e filas de hoje, distribuir água e ajuda, publicar resumo. Uma construção pronta hoje não produz ontem. Guardar o dia absoluto processado, não repetir efeitos ao reabrir. IDs anteriores prevalecem em migração. Erro de validação preserva a última cópia boa.
- Um saldo para toda a propriedade. A mesma unidade não entra em duas filas. Impedir saque repetido por duplo clique, transição ou mochila cheia. Confirmar preço, espaço e origem novamente no despacho. Custo recorrente explícito. Manter uma fila de construção, uma de ferraria e postos independentes de produção. Oferecer projetos futuros bloqueados com motivo até o sistema correspondente estar pronto.
- Direção visual. Preservar escala e contorno de pixel da sede. Animar contato e consequência no alvo, com marca de alcance, gasto e mudança de estado. Obra tem base, estrutura e acabamento. Cada abrigado mantém silhueta entre exterior e interior. Indicar sede, fome, máquina cheia e pedido vencendo por forma e texto, sem depender só de cor. Sem partículas fora da câmera. Controles por toque com confirmação, teclado e mouse com cancelamento. Interface em português e inglês.

## R04 · Validação e ordem

Primeiro corrigir as três divergências de água documentadas e medir uma manhã completa. Entregar V5 por partes jogáveis. V6 habilita a rotina básica e reserva a criação assistida para os níveis II de V7. V7 fornece o sul, V8 libera cultivo e caixas, V9 ativa moinho, viveiro e máquinas. V10 só move objetos depois de existir o endereço persistente. V11 reutiliza esse editor. V12 depende dos produtos e V13 depende da lente, cultivo sazonal e destilador. A V7 define o espaço da cura, a V9 a receita e a V11 as vagas do porão. Uma única regra de maturação.

Em cada etapa, jogar 28 dias sem subsídio, partindo de Estado.novo(). Nas entregas que mudam capacidade, comparar 112 e 224 dias por especialização. Manter clima e sementes de controle. Registrar compras, vendas, dias sem insumo, ociosidade, estoque, energia, horas e dias até ultrapassar a alternativa de forma sustentada. Comparar a rota rural com outra que contabilize vigor, viagem e tempo de mineração. Para a campanha real medir pelo menos uma manhã seca e uma chuvosa com 10 e 22 canteiros, sem teleporte. Salvar no prazo de entrega, atravessar estação e recarregar. Coletar vídeo curto em tela larga e celular. Exigir ausência de bloqueios de caminho, duplicação, perda de lote ou acesso prematuro.

Valores, mapa e tempos são hipóteses de produção. Permanecem em aberto a conveniência do silo, o limite do ajudante, a rentabilidade da estufa III, o preço da montaria e a leitura da nova estrada na escala final. Os preços efetivamente usados e as medições estão no [livro das 55 rotas](../../../prototipo/evidencia/safras.html). A aceitação integral permanece pendente nos pontos identificados no relatório.
