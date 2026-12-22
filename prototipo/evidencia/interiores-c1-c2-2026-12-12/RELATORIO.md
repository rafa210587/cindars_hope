# C1/C2 · interiores no protótipo

Capturas Chromium em **1280 × 800**, com o personagem em `x=0.50, y=0.81` e o mesmo enquadramento da galeria usada como referência. `antes-*.webp` preserva a captura original da auditoria; `depois-*.webp` mostra o protótipo com os nomes; `sem-nome-*.webp` repete o estado ocultando apenas o rótulo do local.

| Interior | Antes | Depois | Sem nome |
|---|---|---|---|
| Peixaria | [antes](antes-peixaria.webp) | [depois](depois-peixaria.webp) | [sem nome](sem-nome-peixaria.webp) |
| Estalagem | [antes](antes-estalagem.webp) | [depois](depois-estalagem.webp) | [sem nome](sem-nome-estalagem.webp) |
| Casa de Pip | [antes](antes-pip.webp) | [depois](depois-pip.webp) | [sem nome](sem-nome-pip.webp) |

## Direção aplicada

- **Peixaria:** bancadas com peixes de silhueta/cauda legíveis, gelo, balança, caixas, redes diagonais, bóias e cordas. Exposições baixas ficam junto às laterais da entrada; o caminho central permanece visualmente aberto. Reflexos alternam em sete passos discretos.
- **Estalagem:** mesas em três grupos, balcões de recepção destacados e tapete que aponta o salão a partir da porta; o corredor e as portas dos hóspedes continuam visíveis.
- **Pip:** mesa de triagem com cartas, bolsas de entrega e banco de visita, com disposição assimétrica e placa de rotas.
- **Outras casas urbanas:** placas pictográficas por família arquitetônica (comércio, oficina, arquivo, mercado, prédio público, moradia, templo e anexo rural), sem texto de nome.
- **Anexos rurais:** trilhas finas de piso ligam insumo, estação e saída no galinheiro, celeiro, queijaria e vinícola. Os módulos já tinham peças desenhadas por função e em perspectiva; este passe tornou o fluxo de trabalho mais legível.

## Verificação

`validacao-portas.json` registra Chromium sem erros de console e rotas pelo `Mundo.path` desde a soleira até as portas dos quartos: Fishery 1/1, Inn 2/2, Pip 1/1. A checagem também confirmou passagem pelos cômodos públicos da Fishery (3/3), Inn (7/7) e Pip (2/2), e colisão caminhável no lado interno das quatro portas. Os sete pontos de serviço/hóspede da estalagem continuam alcançáveis. IDs, interações, posições dos pontos, portas e layouts não foram alterados. As novas trilhas rurais são renderização do piso; não criam collider.

Não houve teste com três pessoas nem aceite visual humano; a identificação cega continua pendente. O conjunto é evidência de composição e circulação estática, não de movimento de NPC no corredor.
