# Cindar’s Hope · auditoria de maturidade do protótipo web

**Decisão recomendada — entrar em estabilização.** É possível concluir a campanha principal nas três rotas com um guerreiro automatizado. Há um bloqueador confirmado de armazenamento no navegador, divergências de regras e uma lacuna de validação pelos controles. A próxima entrega deve ser uma versão segura para playtest integral.

**Escopo congelado — filhos.** Manter o que existe. Só reabrir diante de perda de progresso, bloqueio da campanha ou regressão grave. A auditoria não altera código, saves do jogador nem status formal das specs. Unity fica fora deste fechamento.

## Painel de decisão

| Prioridade | Área | Evidência | O que falta para fechar |
|---|---|---|---|
| P0 | Gravação no navegador | **Falha reproduzida.** Cinco slots curtos funcionam. Só o primeiro de cinco avançados foi gravado. | Garantir espaço para as campanhas oferecidas, recuperar o progresso e testar a próxima gravação quando os demais slots estiverem cheios. |
| P0 | Campanha e finais | **Concluídos no simulador.** Três partidas novas, todos os andares, 21 missões e verificação após recarga. O trecho posterior também foi exercitado. | Fazer o percurso integrado pelos controles, incluindo retorno, escolha e consequência final. |
| P0 | Regressões | **Suíte vermelha.** 2.211 de 2.233 passaram. 21 falhas repetiram no segundo lote. | Separar defeitos, regras alteradas e cenários inválidos. Corrigir primeiro o que impede jogar, retomar ou receber uma recompensa. |
| P1 | Fazenda e economia | **Implementadas e simuladas.** Produção, remessas, obras, criação e comércio. Nove casos rurais de 28 dias sem queda no indicador de ouro. | Medir renda por tempo ativo, custo de reparos e clareza da reposição de materiais no perfil misto. |
| P1 | Caverna e combate | **Percurso completo com uma configuração.** Os três guerreiros terminaram no nível 76 com espada de aço. | Verificar arqueiro e mago, progressão do equipamento, legibilidade de golpes e custo de recuar. |
| P1 | Cidade, calendário e vínculos | **Cobertura por cenas e períodos.** Há escolhas, agenda, festivais, pedidos e consequências. A campanha autônoma não exercitou a maior parte deles. | Verificar, em uma mesma partida, descoberta, reação, persistência e efeito perceptível na cidade e no final. |
| P1 | Interface e navegação | **Evidência por trecho.** Há percursos no navegador e capturas móveis. | Testar início sem ajuda, deslocamentos reais, avisos, controle por toque, reentrada e telas finais. |
| P2 | Família e apresentação | **Implementação existente congelada.** Casamento, adoção opcional, convívio e sono têm simulações específicas. | Manter testes de regressão. Deixar novas histórias e polimento por personagem para depois. |

P0 impede recomendar a versão para fechamento. P1 é necessário para avaliar qualidade e equilíbrio. P2 pode esperar sem impedir terminar a história. São prioridades propostas, não percentuais de prontidão.

## 1. O que realmente foi concluído

Base Git `09fe476d` com alterações locais, Node 24.21.0. As alterações locais também influenciam os resultados. As partidas usam o [agente da campanha](../../prototipo/testes/lab/campanha.cjs) e o [validador de conclusão](../../prototipo/testes/lab/conclusao.cjs). Limite de 350 iterações por jornada. Os números das colunas de marcos são dias absolutos do jogo.

| Semente e escolha | Água 20 | Memória 50 | Vida 75 | Crise 95 | Andar 100 | Escolha 101 | Recuos | Ouro ao fechar o diário |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 192 · Proteger | 92 | 162 | 268 | 360 | 403 | 408 | 125 | 3.813 |
| 441 · Selar | 92 | 158 | 263 | 359 | 382 | 387 | 121 | 6.759 |
| 713 · Usar | 91 | 159 | 243 | 336 | 360 | 369 | 129 | 3.007 |

Em todas, a recarga confirmou os 101 andares visitados, quatro fragmentos, três guardiões, 21 missões, afinidades e escolha. Nenhuma derrota registrada. O agente adotou o mesmo veredito, preparou o resgate de Pip com Hund e Sael e terminou sem par voluntário. Os finais e as sementes variaram juntos. As diferenças de renda e duração não isolam o efeito da escolha.

**O que o agente abrevia.** Ele conhece horários e objetivos, acessa posições, aproxima-se dos inimigos e pula trajetos entre mapas. Antes da primeira rodada de diálogos, [cultiva até ter 3.600 moedas](../../prototipo/testes/lab/preparo.cjs). Nas três partidas isso consumiu 61 dias e deixou 3.626 moedas. Essa demora é do roteiro. O agente já chega tarde para avaliar a primeira trava de calendário. Não converter os dias em duração humana nem exigir que o jogador acumule esse montante.

### Depois da escolha

Os três registros finais do laboratório ainda tinham `branchDone` indefinido. Em cópias isoladas, carreguei cada registro, levei o estado à cidade, acionei `av:aftermath` e `av:ithryndor`, usei o combate do laboratório e conferi gravação e recarga. A segunda coleta no mesmo dia apareceu indisponível nas três rotas.

| Rota | Resultado observado |
|---|---|
| Proteger | Aliança concluída e preservada no dia 408. |
| Selar | Duelo cerimonial de 32 PV vencido e preservado no dia 387. |
| Usar | Chefe de 3.340 PV. Entre tentativas, gravei, recarreguei, voltei à superfície, dormi, preparei o equipamento e retornei. PV restantes de 2.316, 1.608, 1.203, 581 e 0. Conclusão preservada no dia 373. |

O teste extra usa a lógica real e deslocamentos preparados. Ele demonstra que os ramos podem ser concluídos. Faltam verificar se o jogador percebe que ainda há algo a fazer, se a última cena explica as consequências e se os moradores reagem coerentemente. Recomendo tornar o retorno e a verificação de `branchDone` parte da rotina de validação, sem mudar o conteúdo do final por enquanto.

## 2. Bloqueador confirmado — capacidade dos saves

Chrome 159.0.8154.59 em perfis novos e isolados, abrindo o protótipo local. Para cada linha usei o mesmo registro da semente 192 como entrada de cinco campanhas distintas. Chamei [Estado.carregar e Estado.salvar](../../prototipo/estado.js) e li cada slot de volta. A unidade é o comprimento da string serializada em JavaScript.

| Entrada | Caracteres | Slots gravados e lidos | Primeira campanha após as tentativas |
|---|---:|---:|---|
| Início do laboratório, dia 63 | 12.563 | 5 de 5 | Dia 63 |
| Andar 95, dia 360 | 4.304.977 | 1 de 5 | Dia 360 |
| Escolha final, dia 408 | 4.662.214 | 1 de 5 | Dia 408 |

A tentativa de gravar uma cópia adicional diretamente no armazenamento do perfil avançado retornou `QuotaExceededError`. A primeira campanha continuou legível. Não houve perda observada dela. O [teste de cinco saves](../../prototipo/testes/cinco-saves.test.cjs) verifica isolamento e concorrência com um armazenamento em memória. Um registro válido ali pode não caber no navegador. A [interface](../../prototipo/app.js) avisa que a partida continua na aba. Isso deixa o jogador sujeito a perder o progresso ainda não gravado ao fechá-la.

**Aceite proposto.** Exercitar cinco campanhas avançadas distintas, avançar um dia em cada uma, fechar o navegador, reabrir, conferir inventário, decisões, andares e agenda. Forçar falta de espaço e confirmar que o último estado bom é recuperável e o aviso orienta o jogador. Avaliar IndexedDB para os estados grandes, mantendo o último save confirmado até validar a nova escrita. Não descartar andares, vínculos ou campanhas para liberar espaço.

## 3. Regressões e contraprovas

Foram executados os 303 arquivos `*.test.cjs` diretamente em `prototipo/testes`, em dois lotes sem sobreposição. Primeiro 2.204 de 2.226, depois 7 de 7. Sem testes ignorados ou cancelados. O reteste dos 18 arquivos que falharam teve 87 de 108 aprovados. **22 testes falharam na primeira passagem. Isso não equivale a 22 defeitos confirmados.** O recorte anterior de 471 aprovações não representava o conjunto inteiro.

| Grupo | Falhas iniciais | Arquivos em `prototipo/testes` e ação |
|---|---:|---|
| Combate, inimigos e chefes | 17 | `artifice-r22`, `combos-maestria`, `desfechos-ithryndor-r18`, `elites-r19` (3), `ferrao-r28`, `fuga-corredor-r29` (2), `inicio-r18` (2), `mecanicas-fichas-35-42`, `oferenda-r27`, `punhos-r17`, `reacao-a-distancia-r18`, `tentaculo-r31`, `wyrm-r18`. Reproduzir primeiro sinais, dano, recuperação e ações que não disparam. Rever valores antigos separadamente. |
| Mina e navegação | 2 | `economia-vale` e `mithril-ruinas`. Confirmar quando deve existir um lago e se o estado de uma mesma incursão continua preservado. |
| Estalagem e serviços | 2 | `recuo-estalagem` e `servicos-dos-moradores`. Conferir benefício do banho, quarto reservado de Orlan e duração após dormir e recarregar. |
| Criação rural | 1 | `criacao-rural`. Única falha que não repetiu no segundo lote. Fixar o horário ou testar a virada de dia efetiva. |

Quatro investigações delimitam o trabalho antes de alterar regras.

- **Esquiva.** Na reprodução do corredor do andar 100, com os 12 de vigor do teste, a ação devolveu “Vigor insuficiente”. Com 100, gastou 15,33 e deslocou 36,75 unidades, dentro da faixa de 26 a 43 e sem sobreposição. Separar o contrato do custo do teste de passagem. O segundo trajeto ainda precisa de investigação.
- **Ithryndor.** O teste espera 1.988 PV em Usar e encontrou 3.340. A partida nova também produziu 3.340 e foi vencida. Conferir o balanceamento pretendido antes de atualizar o valor esperado.
- **Pesca.** Na semente 713, o andar 26 não gerou lago e a função de pesca devolveu nulo. O teste tentou navegar até esse alvo. Os andares 5, 10, 35 e 40 deram rotas, assim como o 75 na semente 728 escolhida pela busca da marca. Confirmar se o lago é obrigatório ou condicional antes de corrigir o mapa.
- **Manutenção.** Acordar às 6h ou 7h e avançar 16 horas ainda deixa o jogador no mesmo dia. Acordar às 8h cruza a meia-noite. Nas três reproduções o saldo de 2.380 passou a 2.320 exatamente na virada. A cobrança observada está coerente.

## 4. O risco de avaliar o jogo só pela campanha automática

- **Descoberta.** Cada partida final registrou 48 encontros agendados, zero presenciados, zero decisões em `stories`, zero respostas da Memória e zero pedidos da Água. O agente prioriza a missão. Isso mede uma lacuna de cobertura. Não demonstra que o jogador ignora a cidade. O [painel social](../../prototipo/evidencia/repercussoes-cidade/CHECKPOINTS.md) registra 30 moradores com escolhas e 228 variantes de encontro.
- **Primeiras estações.** No [teste anterior de Brasa](../../prototipo/evidencia/semana-perfis/BRASA.md), o perfil misto completou a Água em quatro de cinco sementes. O explorador esperou de 16 a 18 dias no 19, o misto de dois a seis. Manter a estação mínima até observar o que uma pessoa faz durante a espera. O [teste de Semeio](../../prototipo/evidencia/semana-perfis/SEMEIO.md) registra 420 viradas com recarga, mas os roteiros conversaram com dez moradores.
- **Fazenda.** Os nove perfis em três sementes repetiram os indicadores da referência sem quedas monitoradas. Em 28 dias o comerciante terminou com média de 2.936 moedas, o caótico com 1.763 e o fazendeiro com 380. Saldo disponível não inclui o valor de estoques e obras. Conferir lucro, reinvestimento, tempo efetivo e custo de oportunidade antes de alterar preços. As [55 rotas rurais](../../prototipo/evidencia/FAZENDA-V5-V13.md) são evidência de amplitude.
- **Combate.** Das 18 expedições curtas, 16 recuaram por vida baixa, uma esgotou flechas e uma parou no 19 por missão e calendário. Esses agentes não resolvem a história inteira. Na campanha longa houve de 121 a 129 recuos sem KO. Medir o que motiva cada volta e quanto tempo o jogador leva para retomar. Não aumentar ou reduzir a força de todos os inimigos com base nesses resultados.
- **Interface.** Há [percursos anteriores no Chromium](../../prototipo/evidencia/playtest-integral/RELATORIO.md), inclusive com leitura de estado pelo controlador. O [reteste de equipamento](../../prototipo/evidencia/playtest-integral/itens-habilidades-reteste.md) é posterior. Achados antigos não são automaticamente bugs atuais. Falta uma sessão sem orientação, com o HUD, o mapa e o diário que o jogador recebe.

## 5. Ordem de fechamento

| Checkpoint | Importância | Critério verificável de saída |
|---|---|---|
| ☐ 1. Saves longos | Crítica | Passar o teste de capacidade e recuperação da seção 2 antes de pedir uma partida longa a alguém. |
| ☐ 2. Regras e regressões | Crítica | Atribuir causa e decisão a cada uma das 22 falhas. Repetir os 303 arquivos sem falhas inexplicadas. Preservar os casos de borda e eliminar dependência do horário aleatório. |
| ☐ 3. Primeira semana pelos controles | Crítica | Em perfil vazio, sem ler o estado interno, localizar Dagna, cultivar, vender, entrar e voltar da mina, reparar, salvar e retomar. Registrar onde houve ajuda, engano ou abandono em computador e tela estreita. |
| ☐ 4. Campanha mista contínua | Crítica | Levar um único save da abertura ao pós-escolha. Em cada marco, registrar o que o jogador sabia, como encontrou o próximo objetivo, quanto esperou, uma reação da cidade e se ela sobreviveu à recarga. Verificar que casamento e filhos continuam opcionais. |
| ☐ 5. Custos e liberdade | Alta | Comparar guerreiro, arqueiro e mago nas mesmas sementes. Variar uma decisão por vez entre altruísmo e oportunismo. Medir munição, manutenção, saídas, tempo efetivo e recursos líquidos. Verificar caminhos viáveis para cada perfil. |
| ☐ 6. Fecho narrativo | Alta | Repetir as três decisões a partir de um mesmo save anterior à escolha, incluindo o encontro posterior e a volta à cidade. Comparar reações, perdas, sobrevivência, sigilo e avisos de decisão definitiva. |
| ☐ 7. Candidata a playtest | Alta | Reexecutar a referência, as regressões e os controles essenciais em tela estreita. Registrar problemas conhecidos, escopo aceito e versão reproduzível. Só então reavaliar a ida para Unity. |

### O que considero excesso agora

**Congelar** novos arcos dos filhos, parentes, novos casamentos, mais festivais, variantes de diálogo, receitas, prédios, espécies, classes e andares. O conteúdo existente continua disponível. Não há evidência para apagá-lo.

**Reduzir primeiro a fricção.** Se uma pista passa despercebida, testar horário, localização e clareza da fala existente antes de escrever outra cena. Se a volta à mina se repete, separar retorno necessário de viagem sem decisão. Se uma tela atrapalha o objetivo, ajustar a ordem da informação antes de criar outro menu.

**Manter** escolhas com custo e benefício, calendário, descoberta por conversa, consequências visíveis e caminhos sem romance. Corrigir incompatibilidades com essas promessas tem prioridade sobre expandir volume.

## 6. Reprodução e limites

Rodar na raiz em pasta de saída nova. Os arquivos grandes ficam em `Library/maturidade-web` nesta máquina. Os registros `inicio.json`, `antes-do-dragao.json` e `final.json` contêm o campo `bruto` usado como entrada dos testes de armazenamento. Não usar os slots pessoais do jogador.

```powershell
node prototipo/testes/lab/campanha.cjs 192 protect Library/maturidade-web/192
node prototipo/testes/lab/campanha.cjs 441 seal Library/maturidade-web/441
node prototipo/testes/lab/campanha.cjs 713 use Library/maturidade-web/713
node prototipo/testes/simular.cjs --sementes 192,441,713 --comparar prototipo/evidencia/simulacoes/referencia.json --saida Library/maturidade-web/referencia.json
node --test --test-concurrency=3 --test-reporter=tap "prototipo/testes/*.test.cjs"
```

A última linha reúne os dois lotes desta auditoria. Os TAP locais são `testes.tap`, `complemento.tap` e `reteste.tap`. O complemento reuniu aparar espelhado, bando 95 e golpes perigosos. O teste de capacidade e as verificações posteriores à escolha foram experimentos avulsos. As atividades neste relatório são do protótipo web. Não houve execução de Unity nem playtest humano nesta rodada.
