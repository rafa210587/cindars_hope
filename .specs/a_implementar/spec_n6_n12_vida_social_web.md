# N6 a N12 · Continuidade social de Cindar’s Hope

Escopo expressamente solicitado após N5 pelo autor para o protótipo web. Seguir [N1](../../docs/refinements/a_implementar/ref_n1_continuidade_cindars_hope.md) e [auditoria do elenco](../../docs/validation/prototipo_paridade_narrativa_reconciliation_audit_matrix.md). Concluir os elos do conteúdo existente. Sem novos sistemas sociais, festivais, moradores, expansão de filhos ou Unity.

- N6. Conferir objetivo, segredo, pista, escolha e retorno de cada um dos 30 moradores. Registrar lacunas comprovadas.
- N7. Rever os 72 vínculos dirigidos, reações, privacidade, ausências e consequências locais de decisões opostas. Permitir progresso sem reconciliação obrigatória.
- N8. Revisar 67 eventos, horários, conflitos, aniversários, convites, oito festivais e noites das luas. Dar continuidade aos festivais conforme ano, fase e escolha.
- N9. Conferir namoro e casamento, trabalho, vínculos e falas pessoais após decisões e crise. Preservar a rota sem casal.
- N10. Dar acesso contextual a registros opcionais do mundo, da tecnologia e das luas conforme descobertas, sem impor data única.
- N11. Repercutir escolhas no segundo ano e após os três finais entre moradores, na família e no calendário.
- N12. Executar playtest integrado por recortes no Game Lab e navegador com recarga. Comparar escolhas, ausências e calendário. Registrar o que foi observado e os limites no painel. Campanhas completas pausadas.

## Rodada 14 · evidência de integração

Implementação web com aprovação por recortes técnicos. Sem promoção para aceite humano. [Painel](../../prototipo/evidencia/MATURIDADE.md) e [levantamento anterior às mudanças](../../prototipo/evidencia/ELENCO-N6.md).

- `node prototipo/testes/auditar-escolhas.cjs` inventariou 80 cenas, 162 opções, 28 arcos de ofício e 30 moradores. Uma referência a uma flag não comprova que a fala foi lida.
- `node prototipo/testes/lab/vida-social.cjs` reproduziu quatro divergências. Mara ainda procurava Dário, Liora cantava após a perda, uma conexão secreta influenciava amizade pública e Pip ausente reagia ao fiado. Após as correções, os quatro casos passaram. As rotas privada e pública de Yael e as duas decisões de Zrix voltaram em conversa com recarga. Três noites e onze documentos verificados. A verificação de elenco arma as primeiras alternativas e confere uma resposta por pessoa nos turnos reais. Os 72 vínculos têm extremos válidos. A partir de amizade alta e pedidos concluídos, Sylveth avançou por confissão, presentes e conversas até a cerimônia e recarga.
- `node prototipo/testes/lab/calendario-anual.cjs` verificou 67 momentos e 224 datas com semente 17. Antes, as festas repetiam três leituras. Depois, oito festivais distinguiram seis contextos cada, incluindo o segundo ano e três finais.
- `node prototipo/testes/lab/parceiros-desfecho.cjs` verificou 60 respostas e 36 recargas. `node prototipo/testes/simular-familia.cjs` e `node prototipo/testes/simular-presenca-familia.cjs` passaram nas doze rotas de família. A expansão dos filhos continua congelada.
- `node prototipo/testes/lab/continuidade.cjs --n5` repetiu 48 pós-jogos. Valem as limitações de arena e pontos de controle do N5.
- `node prototipo/testes/navegador.cjs --calendario-vinculos` passou. Aniversário esquecido, ficha sem spoilers, convite aceito, remarcado e recusado, troca de ano, conversa de Pip sobre a pedra, observação de Senya, recargas e grafo de autoria.

Não foram executados testes unitários avulsos, Unity ou campanhas longas. Faltam avaliação humana do ritmo, localização integral, encontro espontâneo das pistas, efeitos de todas as combinações de perdas e conquista dos demais pares desde amizade zero. Os registros escritos e o andamento de relações foram decisões de autoria desta rodada.
