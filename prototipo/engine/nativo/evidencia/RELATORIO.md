# Vaalara 10 · evidência de 17/12/2026

Revisão do protótipo 6cceddfa739d475bb8097d53ebc227a35a74178bc8473e831e444cfd9effb819. As sessões continuam livres para alterar a fonte. Os dados abaixo correspondem à montagem identificada pelo hash.

## Resultado por etapa

| Etapa | Resultado observado |
| --- | --- |
| 5 | 208 módulos JS do protótipo no inventário de origem. 1.741 arquivos de origem. 14 arquivos receberam adaptações na distribuição. |
| 6 | 31 áreas e 2.508 peças. Chrome percorreu as prévias e aplicou posição de poste, mesa, peça do galinheiro e obra rural. [Fazenda](mapas/mundo-farm.png), [cidade](mapas/mundo-town.png) e [pousada](mapas/mundo-inn.png). |
| 7 | 26 catálogos com 2.218 registros. Criação de itens comuns e receitas por cópia. Sistemas avançados preservados pelo runtime original. [Catálogos](dados.png). |
| 8 | O jogo inicia em index.html. A junção de [A](lado-a.json) e [B](lado-b.json) gerou [o projeto](integrado-final.json). A derivação recebeu outro ID e o Chrome confirmou o título, os itens e o mundo alterados. [Toque emulado](derivado-mobile.png). |
| 9 | 25 testes próprios passaram. Chrome comparou estado inicial e 41 cenários com gravação e recarga. Cinco capturas PNG idênticas por SHA-256 com tempo, aleatoriedade e quadro controlados. [Comparação](comparacao.json). |
| 10 | CLI de validação, publicação, derivação e junção. Verificação do lançador Windows com --verificar retornou zero. Todos os 1.778 arquivos do ZIP conferidos. Guia e colaboração inativos para outras sessões. |

## Regressão ampliada

[Resultados por suíte](suites.json). As 247 suítes produziram os mesmos totais e os mesmos casos de falha na referência e na distribuição. Houve 1495 aprovações em 1507 testes de cada lado, sem testes pulados. O comando retornou 1. Após completar as fixtures de inimigos da Unity, as dez suítes com falhas foram reexecutadas nas duas árvores. Nenhum teste original foi modificado.

- **mithril-ruinas.test.cjs** · 55 e 71 conservam os snapshots de referência; 56 e 70 conservam mapa, encontros e posições
- **inicio-r18.test.cjs** · abertura de enemy_cave_mite_queen sinaliza no chefe, preserva a remessa de lacaios ao recarregar e não atinge o jogador
- **inicio-r18.test.cjs** · abertura de enemy_fungal_patriarch sinaliza no chefe, preserva a remessa de lacaios ao recarregar e não atinge o jogador
- **desfechos-ithryndor-r18.test.cjs** · Proteger termina em aliança, Selar oferece duelo cerimonial e Usar desperta o dragão completo
- **anciao-fases-r16.test.cjs** · dormir restaura só a fase corrente do Ancião vivo da expedição ativa
- **anciao-fases-r16.test.cjs** · andar 100 novo tem três fases, mergulho e pouso vulnerável sem repetir a invocação ao reabrir
- **fases-guardioes-r20.test.cjs** · o primeiro ataque após dano real usa o kit do limiar nos dois marcos
- **fases-guardioes-r20.test.cjs** · esquiva evita portal, confusão e fenda; fenda sem defesa causa dano e reposiciona
- **elites-r19.test.cjs** · elites das vagas usam hash canônico, um afixo e +25% PV, apenas na primeira geração a partir do 6
- **elites-r19.test.cjs** · Blindado tem 50% de postura adicional e defesa calculada a partir da ficha da criatura
- **economia-vale.test.cjs** · o mapa conduz da escada à margem nos poços, lagos e santuário reais
- **picareta-progressao.test.cjs** · sem espaço, sem vigor ou dois graus abaixo não cobra nem registra a retirada

O controle complementar da picareta encontrou prata de grau 3 na semente 713 no andar 27 e confirmou a recusa sem cobrança. O teste legado procura no 26 e continua falhando. Os resultados iguais não garantem que as regras estejam corretas. Investigar essas falhas no jogo é uma tarefa separada de sua reprodução.

## Limites

- [Ponte com Unity](unity-final.json) com 317 de 317 IDs de itens e 58 de 62 IDs de receitas. Houve 32 diferenças em 750 campos comparáveis. O [projeto opcional](unity-aplicavel.json) passou na validação e não foi aplicado à campanha entregue.
- Chrome em perfil temporário sem áudio audível. Toque emulado a 390 × 844. Sem validação física de controle, celular ou áudio. O lançador foi verificado sem abrir a janela interativa.
- Não foi percorrida toda combinação de entradas, escolhas, dispositivos ou objetos. O modo livre usa o esquema do Estúdio 4. O modo nativo mantém dependências específicas do jogo. Não há equivalência integral demonstrada com Unity nem instalação para outras sessões.
