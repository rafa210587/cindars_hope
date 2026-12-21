# Game Lab · campanha Unity

Pedido aprovado em 20/12/2026. Amadurecer agentes por regras no PlayMode usando APIs reais da Unity. Escopo em Assets/_Game/Tests/PlayMode/Composition, documentação, evidências e workflow do Lab. Preservar balanceamento, saves reais e regras de campanha. Aprendizado adaptativo fora desta rodada.

O critério integrado é registrar o percurso partindo de um save isolado, decisões por objetivos, ações, resultado e persistência em PlayMode. Diferenciar ações físicas de simulações de domínio, confirmar o final somente se houver evidência da campanha completa. Localizar bloqueios do conteúdo jogável e não fabricar vitórias ou eventos de conclusão.

Correção de integração identificada no fluxo existente em FonteRuntimeService.Epilogue.cs. A sequência publica a chegada a Ithryndor, mas a Fonte nunca disponibiliza a escolha. Aceitar somente o encontro canônico após o desbloqueio de 101 e integração da Esperança, preservar decisões resolvidas e testar com a sequência em PlayMode.

## Evidência de 20/12/2026 · SCOPED_PASS para o cenário híbrido

[Comando de reprodução](../../prototipo/testes/SIMULACOES.md#campanha-híbrida-em-unity-playmode), [jornada](../../prototipo/evidencia/game-lab/unity/jornada.txt) e [resultados](../../prototipo/evidencia/game-lab/unity/resultados.json). Unity 6000.5.7f1, PlayMode com Direct3D 11. Rodadas campanha6 e campanha7 em Library/GameLab, cada uma com dois casos aprovados, exit 0 e ScanUnityLogs aprovado. Hashes locais em Library/GameLab/campanha-inputs.csv. O YAML e o trecho PowerShell do workflow foram analisados localmente. O runner remoto não foi acionado.

O Atlas conduziu a primeira interação física no templo. A oferta inicial estava ausente e o agente aceitou a missão via QuestService. O sinal de conversa deixou a missão pronta para entrega. O mesmo slot temporário continuou nas vinte entregas de domínio até o pós-jogo. Sementes cindars_world_seed_001 e lab_001. As duas execuções percorreram 9.475 células em 101 mapas e registraram 329 abates simulados. O final foi recusado antes dos três guardiões e aceito em Ithryndor. Proteger preservou o ramo aliado. O agente verificou as 21 entregas e o final no JSON e conferiu pós-jogo, Esperança e ramo após LoadGame.

Falhas intermediárias incluíram caminhada interrompida, tentativa de interação durante a transição, despedida de Corvus ainda aberta, recusa ao salvar e diário herdado entre cenários. A versão final replaneja a caminhada, aguarda a cena, encerra a despedida e faz uma jornada única sem reutilizar missões concluídas.

Não há validação completa pelos controles. A presença física de Vaelrion e Nymirian, aquisição de equipamentos, munição, IA dos chefes, salvamento das cavernas e a ligação da derrota física do Ancião à sequência do andar 101 continuam pendentes. O Lab conduz os serviços de progressão diretamente nesses trechos. A verificação não mede dificuldade nem prova que um humano consegue terminar. O documento legado da FASE9F estava ausente, com a regra preservada no ADR-0005 e na auditoria de implementação. Nenhum arquivo de geração de caverna foi alterado. Sem commits ou publicação.
