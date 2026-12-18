# Estúdio web 31–50
17/12/2026. Escopo aprovado pelo Rafa na conversa, iniciar pela 46. Projeto web em prototipo/engine/ventos/** (já não rastreado na entrada), pacote novo fora do jogo. Preservar versões anteriores, trabalho paralelo, saves e Unity. Sem instalação ou alteração de fluxo de outras sessões.

## Objetivo e critérios
Recriar Cindar’s Hope web a partir do projeto vazio usando somente controles, sem importar campanha ou embutir scripts específicos. Provas distintas de reconstrução integral, exportação independente, equivalência de mapas, conteúdo, visual, sistemas e saves, e outro RPG com mecânica inédita. Referências do jogo são leitura. Manter divergências explícitas até aceitação. Não confundir inventário, exemplo jogável ou recompilação nativa com equivalência.

## Arquitetura e responsáveis
- Titular começa em blocos30.js 46. Funções e eventos nomeados, fila temporal, listas e estados no replay. Rejeitar recursão e limitar execução. 31 mapas livres e transições no motor, mapas20, jogar. 39–40 rotinas, horários, relações e conversas. 45 geração e snapshots isolados conforme FASE9F. 47–49 HUD, efeitos, áudio, diagnóstico e persistência. 50 integração de módulos, autoria e provas em Chrome com navegador.cjs e publicador existente.
- Mundo 32–35 em paisagem, casas30, fisica30 e ambiente50.js. Terreno, rios, desnível, clima, iluminação, Lua, plantas, volumes, mobiliário. Respeitar exterior isométrico e planta frontal.
- Personagens 36–38 em artes30.js. Anatomia, direções, estados, equipamentos e camadas. Não quebrar clipes e encaixes antigos.
- RPG 41–44 em rpg50.js. Combate em tempo real, inimigos, habilidades e progressão, itens, equipamentos, economia, cultivos e animais por dados.
- Módulos novos opcionais em p com API validar(p), editar(api), iniciar(p,s), agir(p,s,cmd). Editor usa mudar com validação e rollback. MotorRotas controla comandos e estado em s, comunicação por eventos e histórico determinístico. Sem eval de conteúdo. Integração comum exclusivamente pelo titular. Desfazer por remoção dos módulos opcionais de projetos novos em cópia.
- Testes por módulo *.test.cjs, suíte Node do README, diffs de autoria, comparação com referência, Chrome isolado, HTML local e manifesto. Não promover por contagem de testes. Documentar arquivos, comandos e pendências na entrega. Sem mudança de status Unity.

## Continuidade da prova de equivalência em 17/12/2026

Rafa autorizou a câmera frontal da referência para a cópia, preservando o padrão isométrico dos demais projetos. Estúdio 51 mantém a autoria em controles, importação de dados e ferramentas dentro de prototipo/engine/ventos. Mapa guarda a projeção opcional. Alterações de tabelas e atlas usam a transação de edição com desfazer. A opção de conversão web v2 é desligada por padrão. MotorRotas valida os dados e aceita a origem convertida apenas no início do histórico. O usuário revisa os limites antes da substituição no menu. A gravação anterior fica sujeita ao mecanismo de reserva já existente. Remover o vínculo ao estoque ou alterar o mapa pode invalidar a assinatura da campanha. Manter projetos e partidas anteriores em separado. Evidência e pendências em prototipo/engine/ventos/RELATORIO51.md. Status parcial, sem promoção ou ativação para outras sessões.
