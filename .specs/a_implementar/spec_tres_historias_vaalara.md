# Protótipo web · Três histórias jogáveis

Escopo aprovado pelo jogador com “Manda ver” para o piloto de [intimidade](../../docs/refinements/a_implementar/ref_intimidade_familia_vaalara.md). Usar as conversas, pedidos, vínculos e save atuais.

- Pip escolhe como pedir companhia após a encomenda. Reencontro e pertencimento após a carta. Exclusivamente familiar.
- Tibbet reage à escolha da sacristia. Se exposto, decide o limite da reparação e exige que o jogador respeite a vontade dele diante de Corvus.
- Liora pode seguir amiga, adiar ou corresponder. Namoro, compromisso e cerimônia por decisão explícita, memória da canção e consequência na crise conforme a campanha. Sem mudar o destino definido pela história.
- Registrar decisões uma vez e retomar em outro dia. Preservar saves antigos e o limite de parceiros. Falas em português e inglês na interface de diálogo atual. Sem novas janelas. Manter missões prioritárias e excluir ausentes.
- Validar ramificações, recusa, persistência, ausência e partida antiga por testes Node e realizar smoke no navegador. Fora do piloto ficam simulação de moradia, filhos e alteração do combate ou dos finais.

## Evidência do piloto

Implementado no protótipo web em historias-vaalara.js, integrado a aldeia.js, dimensoes-sociais.js, estado.js e index.html. Cada resposta consome uma etapa daquele arco no dia. O próximo encontro não exige que o jogador faça uma visita em data fixa. A lembrança da crise ocorre entre a conclusão de O Carcereiro e a de Vel-Karaum. O casamento usa o compromisso existente mais o registro dos votos. A memória do aniversário retorna a cada 112 dias.

- Oito testes de histórias em testes/historias-vaalara.test.cjs passaram. Incluem escolha adiada, recusa, lembrança da cerimônia, reparação com e sem correção, ausência e persistência.
- Smoke pelo runner navegador.cjs com PROTO_CONVERSA=stories passou com partida temporária preparada após a encomenda. A escolha de Pip foi lida no balão e no registro. Tibbet e Liora tiveram cobertura funcional por Node. A avaliação visual e de ritmo das três histórias pelo jogador permanece pendente.
- Suíte completa do protótipo com 1.903 aprovações de 1.925 testes. Os 22 casos que falharam também falharam em repetições com cópia local isolada sem a integração do piloto. A falha de manutenção rural oscilou em nova execução. Nenhuma correção fora do escopo.
- Estado de validação restrito ao piloto web. Sem promoção global ou aceite humano. Unity fora do escopo.
