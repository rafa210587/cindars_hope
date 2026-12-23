# Cindar’s Hope — continuidade do protótipo web, etapa 2C

Assuma a continuidade do projeto como designer de combate e desenvolvedor de gameplay. Trabalhe em português brasileiro. Quero que você revise criticamente o plano, investigue o jogo real e execute o que estiver aprovado. A prioridade é tornar a exploração divertida por muitas horas, com liberdade de escolha, sem transformar a fazenda numa obrigação para pagar a próxima luta.

## 1. Onde estamos

Trabalhe no protótipo web em `prototipo/`. A migração para Unity fica para depois. Confira a branch e o estado dos arquivos antes de editar. Outras sessões podem estar trabalhando no mesmo repositório. Preserve suas alterações e as evidências anteriores. Não faça push, merge nem limpeza do diretório.

Comece por estes arquivos, seguindo as regras locais de leitura e execução.

- `AGENTS.md`, `CLAUDE.md` e `docs/project/CURRENT_STATE.md` para as regras do projeto.
- `prototipo/evidencia/MATURIDADE.md`, especialmente as rodadas 24 e 25 e o checklist P0, P1 e P2.
- `prototipo/testes/SIMULACOES.md`, rotina de validação e rodada 25.
- `prototipo/evidencia/game-lab/jogabilidade-25.json` para os dados anteriores e `prototipo/evidencia/mobilidade-resposta.png` para a interface.
- Consulte a spec aplicável em `.specs/a_implementar/`. O checklist P2 adiou habilidades novas. Estou reabrindo a discussão sobre mobilidade. As ideias abaixo são candidatas. Se uma exigir feature sem spec aprovada, apresente uma proposta curta para aprovação e avance nas análises, cenários e correções já autorizados.

Localize as regras em uso antes de propor arquitetura. Os pontos de partida são `prototipo/aventura.js`, `aventura-dados.js`, `grimorio.js`, `app.js` e `controles-campanha.css`. Para comparar jogo e piloto, examine `prototipo/testes/lab/`, especialmente `arena-defesa.cjs`, `luta.cjs`, `preparo.cjs`, `agente.cjs` e `campanha.cjs`. Confira o que mudou desde a rodada 25.

## 2. O que queremos preservar

Cindar’s Hope combina RPG de ação, fazenda e vida social em Vaalara. O jogador pode cultivar, negociar, fazer amizades, agir por interesse ou explorar. Escolhas generosas e egoístas precisam ter vantagens e consequências coerentes. Preserve a personalidade dos moradores, os vínculos, as ausências, os segredos e a fase da história. Descobertas vêm de ações e conversas. Evite antecipar revelações em dicas e interfaces.

Preserve os marcos dos andares 20, 50, 75, 95 e 100–101, a passagem mínima de uma estação por ato e os três finais, Proteger, Usar e Selar. Mantenha os efeitos no pós-jogo. Não abra novas frentes de lore, filhos, festivais, biomas ou arte em lote. Sem dropdowns, excesso de texto ou novos painéis desnecessários.

## 3. Referência da etapa 2B

- Guerreiro usa Avanço de Aço, C01, com alcance de até 46 e recarga de 2,5 s no primeiro grau. Arqueiro usa Tiro de Recuo, D11, até 46 e 4,5 s. Mago usa Passagem de Cinza, M16, recargas de 6, 5 e 4 s. As técnicas respeitam colisão e imobilização.
- Atacar reduz menos o movimento. Esquivar nos últimos 0,22 s antes do impacto libera a recuperação de movimento e vigor. O ataque leve recebe +25% por 1,1 s, com aviso no HUD e destaque no toque. A recarga da arma continua valendo.
- A flecha de madeira passou de 2 para 1. A antiga reserva de 3.600 moedas era estratégia do piloto. Na rota mista o primeiro combate passou do dia 62 para o dia 2. Não atribua tudo ao preço das flechas.
- Culturas dormentes saíram da lista de rega. O jogador pode conservar ou arrancar com orientação. Nas esperas entre atos há sugestões, calendário e acesso a pedido ativo. A pista de Nymirian sobre as placas do Cavaleiro Veilkin do Vazio resolveu uma trava no 95. Preserve a descoberta natural.

Referência de mobilidade contextual, com duas sementes por classe. A coluna de dias indica a decisão final e a chegada ao pós-jogo.

| Classe | Semente | Dias | Recuos / lutas | Usos da técnica | Final |
|---|---:|---:|---:|---:|---|
| Guerreiro | 192 | 300 / 302 | 73 / 749 | 372 | Proteger |
| Guerreiro | 441 | 290 / 292 | 74 / 730 | 373 | Proteger |
| Arqueiro | 192 | 310 / 313 | 145 / 669 | 28 | Usar |
| Arqueiro | 441 | 278 / 281 | 151 / 671 | 32 | Usar |
| Mago | 192 | 231 / 233 | 91 / 543 | 40 | Proteger |
| Mago | 441 | 222 / 224 | 98 / 512 | 43 | Proteger |

As seis rotas chegaram ao 101, concluíram 21 missões e abriram o diário no pós-jogo. O piloto recuava cedo e teve zero derrotas. Selar ficou fora desse recorte. No JSON use as cinco rotas reativas concluídas e a confirmação do mago 192. A tentativa denominada retorno confundiu nomes e não serve como referência. Preserve o registro da interrupção original.

## 4. Etapa 2C — o que investigar e experimentar, por ordem

**P0 — Descobrir por que o arqueiro sofre.** Ele recuou em 22,1% das lutas, contra 9,9% do guerreiro e 17,9% do mago. Dos 296 recuos, 276 foram por vida e dois por falta de flechas. Cultivou em 277 de 310 dias e 215 de 278, inclusive em dias de exploração. Verifique se o problema vem de distância, paredes, mira, tempo até voltar a atirar, inimigos, equipamento, estratégia do piloto ou custo da próxima saída. Compare dias exclusivos de financiamento com dias mistos. Não barateie mais itens sem evidência.

**P0 — Fazer a mobilidade gerar decisões.** Antes de adicionar habilidades, jogue com as existentes. Avalie se é possível antecipar o golpe, escolher direção, escapar e responder. Comece pelo arqueiro e compare uma mudança por vez. Prefira aproveitar controles e progressão existentes. O jogador deve conseguir entender o que aconteceu olhando para a cena.

| Classe | Fantasia de combate | Experimento candidato | Risco a testar |
|---|---|---|---|
| Arqueiro | Criar distância e manter a mira | Disparar durante a esquiva ou na saída dela | Disparo duplicado, gasto sem projétil, fuga infinita |
| Guerreiro | Entrar, sustentar pressão e reagir | Avanço encadeado condicionado a acerto ou aparo preciso | Imunidade contínua, atravessar paredes, anular chefes |
| Mago | Antecipar e reposicionar | Teletransporte que deixa ilusão breve no ponto de origem | Travar a IA, perder alvo permanentemente, escapar de toda ameaça |

Compare cada opção com um ajuste mais simples da técnica atual. Escolha a que melhorar a decisão do jogador com menor complexidade. Explique custos, recargas, cancelamento, condição de sucesso, falha e oportunidade de resposta do inimigo. Preserve diferenças entre classes. Não busque igualar o número bruto de usos.

**P1 — Inimigos e variedade.** Revise adversários comuns, grupos, ataques à distância, corredores e chefes. Descubra quais encontros se resolvem repetindo um botão ou recuando por desgaste. Teste sinais visuais claros de preparação, direção do golpe, impacto e recuperação. Avalie como variar posicionamento e oportunidades de reação antes de aumentar dano ou vida. Dê atenção aos andares 70–90, especialmente 73, 84–86 e 89, e à reta 95–101.

**P2 — Só se houver ganho demonstrável.** Considere combinações entre habilidades e ambiente depois de validar o combate básico. Evite efeitos que escondam o impacto ou exijam novos menus. Se os ajustes existentes resolverem, registre o que foi descartado e por quê.

## 5. Como validar

1. Comece pelo Vaalara Game Lab. Execute `node prototipo/testes/lab/arena-defesa.cjs` antes de mudar comportamento. Reproduza o problema com entradas registradas. Amplie o cenário existente quando faltar cobertura. Não crie nem rode unitários avulsos por padrão. Preserve as verificações obrigatórias.
2. Compare antes e depois com as mesmas sementes 192 e 441, classe, equipamento, grau, inimigos e política de decisão. Separe mudanças do jogo das mudanças do piloto. Use os modos de movimento livre e reativo quando a comparação for pertinente. Não forneça respostas ocultas ou recursos gratuitos ao piloto.
3. Cubra área aberta, parede, corredor, grupo, chefe, vigor baixo, imobilização, técnica em recarga e retorno após recuo. Confira alcance, dano recebido, tempo até reagir, custo, consumo real de flechas, colisão, alvos e possíveis abusos. Registre métricas ausentes como pendentes.
4. Repita no navegador pelos controles normais. Para o cenário de mobilidade, em PowerShell use `$env:PROTO_MOBILIDADE='1'`, rode `node prototipo/testes/navegador.cjs` e depois `Remove-Item Env:PROTO_MOBILIDADE`. Verifique teclado, mira, toque, legibilidade e resposta em desktop e tela estreita. Separe cenário preparado, percurso real, emulação de toque e aparelho físico.
5. Se mexer em economia, fazenda ou calendário, repita a virada de estação e o fluxo integrado da rodada 25 em pasta inédita. Compare o custo de sair, os dias só para financiar a mina, o retorno à cidade e a capacidade de escolher outra atividade.
6. Respeite a pausa das campanhas completas até autorização específica para a nova rodada. Quando autorizadas, siga a receita da rodada 25 em `SIMULACOES.md`, em pasta nova, nas três classes e duas sementes, com pós-jogo. Registre finais observados e ausentes. Não force escolhas na campanha livre. Não repita 75 campanhas sem uma pergunta concreta.
7. Considere uma mudança promissora se criar uma escolha perceptível, melhorar a situação reproduzida e preservar risco, progressão e identidade. Uma taxa menor de recuos isoladamente não prova diversão. Separe evidências de automação e avaliação humana.

## 6. Entrega e continuidade

Atualize o painel de maturidade existente com a próxima rodada disponível. Preserve o histórico e registre comandos, versão, sementes, resultados esperados e observados, links de evidência, regressões, amostras incompletas e pendências. Ao terminar, entregue um resumo curto com os seguintes itens.

- O que encontrou, o que mudou de fato e o que continua como proposta.
- Tabela antes e depois por classe, com recuos e causas, lutas, dano, uso das técnicas e impacto econômico quando medidos.
- Quais decisões ficaram mais interessantes, quais ainda são hipóteses e o que precisa de uma pessoa jogando.
- Arquivos alterados, validações executadas, falhas e próximos checkpoints por importância.

Depois da 2C, retome o checklist de fechamento do painel. Priorize os primeiros 30 minutos sem ajuda, uma estação mista até Brasa, descoberta de consequências após dormir e recarregar, continuidade dos atos no mesmo save e os finais. Não abra mais sistemas só para aumentar o escopo.

Comece pelo diagnóstico do arqueiro e por uma comparação jogável curta. Quero sua avaliação independente. Se discordar da solução proposta, mostre o que observou e qual alternativa testaria primeiro.
