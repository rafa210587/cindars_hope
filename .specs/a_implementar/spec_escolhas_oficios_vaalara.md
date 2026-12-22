# Protótipo web · Escolhas de Brumdar, Eiran, Hess e Tovin

Pedido aprovado na conversa para ampliar as histórias jogáveis com liberdade moral e consequências viáveis. Continuação de [três histórias](spec_tres_historias_vaalara.md) e do [refinamento social](../../docs/refinements/a_implementar/ref_intimidade_familia_vaalara.md).

- Continuar as escolhas dos pedidos concluídos. Preservar autoria do martelo, destino do filhote, medida da correia e proteção anterior dos prontuários. Não exigir romance, exposição ou absolvição para prosseguir.
- Permitir agir em público, em confiança ou por interesse próprio. Outra pessoa reage quando recebe algo concreto. Oferecer uma segunda decisão e uma lembrança posterior. Variar confiança, respeito, mágoa e ganho material conforme o interesse de cada um.
- Consequências locais. Sem moralidade global, serviços removidos, bloqueios de campanha ou recompensa repetível. Preservar rotas antigas e conversas prioritárias, inclusive situações de ausência. Textos PT e EN no diálogo existente.
- Testar caminhos, alternativas anteriores, calendário, persistência, repetição e serviços. Validar uma sequência no navegador. Escopo exclusivo do protótipo web.

## Implementação e evidência

O conteúdo está em [escolhas-oficios.js](../../prototipo/escolhas-oficios.js). A interface e a persistência usam HistoriasVaalara. O módulo de dimensões sociais aplica a resposta individual de cada interlocutor. O jogador pode interromper a conversa antes de escolher. A próxima pessoa participa a partir do dia seguinte, sem prazo. A resposta final fica disponível quando o jogador volta ao primeiro morador em outro dia.

| Pedido concluído | Próxima pessoa | Escolha por interesse e consequência possível |
|---|---|---|
| Brumdar 3 | Dagna | Receber 45 de adiantamento pela marca própria. Assumir as trocas rende 20 e respeito. A gravação também pode ser corrigida. |
| Eiran 3 | Savra | Receber 35 pela rota. Vender moldes por mais 25 ou retirar os rastreadores. A trilha do filhote solto e a do estábulo são distintas. |
| Hess 2 | Mirela | Receber 25 pela bilheteria. A imitação paga mais 25 e fere Hess. A aula abre outra relação com Mirela. |
| Tovin 3 | Mara | Receber 50 pelo silêncio. Aceitar a primeira diária de 20 ou transformar o próprio recibo em prova. Os nomes dos pacientes continuam protegidos. |

Os valores são propostas de balanceamento. Cada pagamento ocorre uma vez. Contratos, turnos e mudanças na oficina aparecem nas conversas, sem novos sistemas de trabalho, simulação de deslocamento ou mudança física no cenário. A mágoa pode afetar intimidade pelas regras sociais já existentes.

### Validação restrita ao protótipo

- Passaram 98 testes focados, incluindo 29 novos. Os 24 desfechos foram exercitados a partir dos dois antecedentes possíveis de cada arco. O teste cobre recarga, efeito no interlocutor, pagamentos únicos e conservação dos serviços desbloqueados.
- O cenário PROTO_CONVERSA=oficios em testes/navegador.cjs passou com a rota do filhote solto preparada, diálogo de Eiran, venda da rota e confirmação do saldo. Restam avaliação visual dos demais caminhos e playtest de equilíbrio.
- A suíte global ainda tem falhas. Reapareceram os 22 casos conhecidos no piloto anterior e a rega de Alihana falhou no conjunto. Os cinco testes de agricultura lunar passaram na repetição isolada. Sem promoção global. Unity fora do escopo.
