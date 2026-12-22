# Revisão externa com Claude Fable 5.2

Quatro intercâmbios na sessão b87a9505-5775-46f0-9e96-a247b5dcf0be. O revisor recebeu reproduções, quantidades e contraprovas do time. A campanha e a coleta dos dados foram executadas pela equipe de playtest. [Rodada inicial](fable-1.md)

## Conclusão da equipe depois da revisão

O andar 40 é um único marco de escada aberta. As caçadas aceitaram morcegos quando pediam outras espécies. A comprovação de bloqueio diz respeito a conteúdos opcionais e a ramos do epílogo. A receita de vinho e sua quantidade foram confirmadas nos testes da fazenda. A cópia recusada por cota no andar 100 conservou exatamente o conteúdo anterior do 95. A falha da gravação atual ainda precisa ficar visível ao jogador.

## Parecer intermediário, sujeito às correções abaixo

Nada aqui foi inspecionado por mim: trabalho só com as medições que você relatou.

## Correção das hipóteses da rodada 1

| Hipótese | Veredito | Correção |
|---|---|---|
| Guardião não nasce | **Refutada** | Existe por via dedicada, e os 40 pisos sem guardião têm escada aberta. O dano real é outro: 14 tipos de minichefe com zero ocorrências quebram a barganha do Rei Sucateiro. |
| Semente dominante, estação irrelevante | **Só o lado da oferta confirmado** | 10/12 seguem idênticas e 4 dão prejuízo por remessa (leio "custam 10, devolvem 2" como moedas). A demanda por receitas, quests e presentes não foi medida. |
| Quest de thralls completa sem thralls | **Não remedida** | Continua aberta. O dado vizinho (5/7 caçadas só aceitam morcegos) sugere o mesmo padrão, mas não a prova. |
| Munição sem consumo | **Não remedida** | Errei ao sugerir "munição como tipo" como saída barata: os 7 tipos têm o mesmo dano 69 e o mesmo estado, então hoje o tipo não carrega decisão alguma. |

## Decisões

| Classe | Item | Decisão | Por quê | Critério de aceite |
|---|---|---|---|---|
| **Bloqueio de campanha (suspeito)** | Cópia paralela falha em 100/101 na seed 713 | Classificar antes de tudo: produto, instrumentação ou ambiente | É o único candidato a bloqueio e o instrumento que valida o fim do jogo | Causa identificada; a mesma seed passa pelos dois caminhos, ou a divergência fica explicada |
| **Bloqueio opcional** | Barganha do Rei Sucateiro | Dar via de spawn aos minichefes ou reescrever a barganha | A promessa é impossível na amostra | A barganha é concluída numa campanha semeada |
| | Ithryndor em Selar/Usar | Validar a posição do centro e garantir linha de visão | Uma seed é comprovadamente insolúvel e o reload a preserva | A mesma bateria de 100 seeds sem centro em parede; a seed sem visada vira regressão |
| | Gravura de Thalindra | Unificar o ID ou criar migração (contrato de ID/save) | A recompensa nunca satisfaz o requisito | A gratificação obtida em jogo satisfaz Thalindra, inclusive em save antigo |
| | 4 bombas sem emissor, 3 ativas sem fonte | Criar a fonte ou retirar da exposição | Conteúdo visível e inalcançável | Cada item obtido por rota jogável, ou ausente da interface |
| **Design (economia)** | 28 armas por 35 moedas, Machado Blackstone incluso | Preço derivado do valor base; exclusivos de craft fora da loja | Anula o craft, a têmpera e a progressão de armas | Nenhum exclusivo de craft comprável; preço coerente com o valor base |
| | Água infinita vendável | Limitar a fonte ou tirar o valor de venda | Com moeda ilimitada, nenhum outro preço importa | Não existe ciclo de venda sem insumo esgotável |
| | Reparo de 0 a 100 por 8 dentro da caverna | Decidir se a durabilidade é um dreno | Hoje é só atrito de menu | O custo e o local do reparo forçam uma escolha observável |
| | Armadura de loja com 0 de defesa | Corrigir o dado | Dreno que não entrega nada | A defesa efetiva muda ao equipar |
| | Sementes, vinho/queijo, flechas | Diferenciar ou cortar | Variedade sem decisão | Cada variante tem ao menos uma situação em que é a melhor escolha |
| **Design (promessa)** | Caçadas só de morcegos, comidas de festival, 4 chefes com golpe genérico, namoro com presente odiado | Alinhar o texto ou o comportamento | Quebra de expectativa, sem travar nada | O comportamento corresponde ao que a interface promete |
| **Dívida** | 23 flags sem consumidor, 21 capítulos completos sem fragmento, 4 nós sem efeito | Auditar: ligar, remover ou documentar | Estado que mente sobre o progresso | Cada um tem consumidor localizado ou é removido |
| **Encerrado** | 53 kits herdados, aliança em Proteger 100/100 | Nenhuma | Intencional; rota de pós-jogo íntegra | Nenhum |

## Prioridade para a próxima campanha

1. **Save paralelo.** Sem isso, a medição do fim do jogo não é reprodutível.
2. **Fontes e vazamentos de moeda:** água, loja de armas e reparo. Balancear sementes antes disso é trabalho perdido.
3. **Drenos que não entregam:** armadura, flechas e nós.
4. **Fazenda:** sementes e vinho/queijo, só depois de medir a demanda.
5. **Promessas opcionais:** Rei Sucateiro, Thalindra, bombas, ativas e caçadas.
6. **Ithryndor e chefes.**

## Afirmações fortes que a evidência não sustenta

- **"A campanha é concluível":** foi uma única run manual, num navegador, com um save longo, e a cópia paralela falhou.
- **"Os 40 pisos sem guardião são defeito":** a escada abre, o denominador não foi informado e pode ser intencional.
- **"Os minichefes são inalcançáveis":** zero em 505 mapas de 5 seeds prova a ausência no gerador, não em eventos roteirizados.
- **"Ithryndor é invencível em 62 seeds":** a insolubilidade só foi demonstrada em uma, e 30 s é a janela do teste.
- **"Sem efeito", "sem consumidor", "sem fonte", "sem emissor":** são ausências de busca; chaves dinâmicas escapam.
- **"Existe uma semente ou rota dominante":** falta medir a demanda e as restrições de máquina e desbloqueio.
- **"As flechas são idênticas em jogo":** o catálogo é igual, mas os efeitos no impacto e o consumo não foram medidos.
- **"O reparo é sempre trivial":** foi uma espada, uma vez.
- **"O namoro com presente odiado acontece em jogo normal":** o estado foi preparado.
- **"A economia quebra na prática":** a compra das 28 armas está medida, mas a campanha real só registrou poção, cura e a recuperação por 50.

## Conciliação das contraprovas

## Parecer revisado

**Correções minhas:** era o andar 40, um único piso sem guardião e com escada aberta, não quarenta. As caçadas não exigem morcegos: aceitam espécie indevida, ou seja, falso positivo de contagem.

**Confirmado por reprodução:**
- A libertação se completa com 3 mortes genéricas.
- A gravura dá 0/1 com a recompensa real e 1/1 com o item canônico.
- A munição dá 69 nos 7 tipos e sem flecha, com zero consumo; os óleos não têm ação.

**Separação:**
- **Bloqueio de campanha:** nenhum demonstrado. O save principal grava e recarrega em 100/101.
- **Origem técnica:** o segundo slot falha por `QuotaExceededError`, isto é, por tamanho do save contra a cota do navegador, não pela seed.
- **Perda de dados:** não demonstrada. O risco é a gravação recusada, e falta verificar se o slot anterior sobrevive e se o jogador é avisado.
- **Bloqueio opcional:** gravura de Thalindra, barganha do Rei Sucateiro e Ithryndor em Selar/Usar.
- **Limite da evidência:** o andar 101 veio de snapshot. Jogado pelo controle, só até além do guardião do 10.

## Três entregas verificáveis

1. **Save:** com a cota estourada, a falha é visível e o slot anterior recarrega intacto; os dois slots gravam em 100/101.
2. **Contadores e IDs:** caçadas e libertação rejeitam alvo indevido; a recompensa real satisfaz Thalindra (1/1).
3. **Munição:** o disparo sem flecha falha; o consumo e a diferença entre tipos e óleos são mensuráveis, ou os itens saem da exposição.

## Compra regular e efeito no equilíbrio

**Economia primeiro; tuning de encontros depois.**

Os novos dados fecham o que era hipótese: a quebra ocorre em jogo real, a partir de ouro 0.

1. **Fonte:** a uva silvestre rende 52 por unidade sem insumo; 40 de vigor geram 1040 no dia 1. É o primeiro corte.
2. **Vazamento:** o Blackstone custa 35, menos que uma uva. Tire-o da loja antes de mexer em encontros.
3. **Inversão:** se o vinho de 120 consome as cinco uvas de 260, processar destrói valor. Falta confirmar a receita.

Ajustar encontros agora seria calibrar contra um jogador com arma de fim de jogo no nível 1: qualquer medida de dificuldade sairia contaminada.

**Save:** a perda de dados está descartada nesse caso, pois a cópia do 95 ficou intacta byte a byte. Resta a recusa de gravar no 100, que é origem técnica e de aviso ao jogador.

