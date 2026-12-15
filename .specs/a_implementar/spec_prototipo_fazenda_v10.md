# V10 · Uma propriedade desenhada pelo jogador

> Aprovada por Rafa em 14/12/2026 para implementação sequencial no navegador. [Implementação, resultados e limites](../../prototipo/evidencia/FAZENDA-V5-V13.md) · [Diário V10](../../prototipo/evidencia/safras-progressivas/v10.json). Aceite integral pendente.

Revisão 1 · 14/12/2026 · **Proposta para navegador, aprovada por Rafa para implementação.** Custos e metas a validar. Ordem de execucao 10. Depende de [V7](spec_prototipo_fazenda_v7.md), [V8](spec_prototipo_fazenda_v8.md) e [V9](spec_prototipo_fazenda_v9.md). Bloqueia o editor de móveis da [V11](spec_prototipo_fazenda_v11.md).

# /speckit.specify

## Resultado esperado

Ao sair da cama, o produtor pode seguir um caminho próprio até uma fileira de prensas, cruzar uma porteira e colher no pomar. Outro jogador pode preferir um terreiro arborizado, galpão ao lado da entrada e piquetes largos. Ambos conservam as rotas, o horário da produção e os direitos de construção. O editor de campanha nunca altera o mapa de outro perfil.

**Evidência inicial.** Hoje [fazenda-visual.js](../../prototipo/fazenda-visual.js) separa as bases sólidas, portas de anexos e desenhos. [mundo.js](../../prototipo/mundo.js) calcula a navegação com o estado corrente. Alterar só o desenho deixaria portas invisíveis e colisões fantasmas. [estado.js](../../prototipo/estado.js) valida o solo livre em pixels de 1500 × 1000. O mapa novo exige identidade de área. A [avaliação econômica](../../prototipo/evidencia/TEMPORADA-LIVRE.md) mostra que vender espaço comum como fonte de lucro já perdeu apelo depois da enxada livre.

### AC10.1 · Dois terrenos e uma propriedade

- **farm** preserva os limites, coordenadas em pixels, áreas irregulares e a entrada sul. Reutilizar a grade dos canteiros de 32 × 24. **south** usa 32 colunas × 24 linhas, células de 32 × 24 pixels, origem noroeste em (0,0), limites inclusivos. O centro da célula no sul é (32c+16,24r+12). Nunca converter os centros da fazenda original com o deslocamento do sul. O estado de uma célula é identificado por área, coluna, linha e camada.
- No sul manter as duas colunas 15–16 e as linhas 8–9 e 16–17 livres em toda a extensão. Preservar a rota de regresso e o pomar sudoeste. A estrada admite apenas revestimento passável. Acesso à área sul gratuito. Manter todos os lotes V7 disponíveis por padrão.
- **Parcela do mirante** no sudeste, colunas 18–29 e linhas 18–22, soma 60 células brutas. Obra opcional `southTerrace`, 1.800 ouro + 30 madeiras, três noites. Na contratação mostrar os 60 quadrados e descontar visualmente corredores e obstáculos do total útil. Antes da entrega, mostrar a divisa e o prazo. Depois, remover a divisa temporária e admitir cultivo, árvores, máquinas ou galpão. Garantir uma rota de serviço pela face norte. A compra não cria sementes, irrigação nem produtividade. O jogador continua podendo concluir todas as cadeias fora dessa reserva.
- A parcela custa 1.890 em ouro equivalente com madeira avaliada em 3 na remessa, ou 31,50 por célula bruta. Um módulo hipotético com 24 plantas efetivas precisaria de 78,75 de margem incremental por planta para se pagar. Se houver área livre equivalente, a compra é conveniência. Proibir promessas de retorno baseadas em duplicar a mesma colheita em dois terrenos.

### AC10.2 · O que mover

| Objeto | Regra de implantação | Regra de mudança |
|---|---|---|
| Moinho 4×4, galpão 6×5, estábulo 5×4 | Dimensões V7, porta voltada à estrada por corredor contínuo | Mudar no sul preservando postos e montaria. Estábulo requer saída navegável com o volume da montaria. |
| Queijaria e vinícola | Âncora e retângulo V7, incluindo a reserva de ampliação | Podem migrar de farm a south ou voltar. Interior conserva ID e a saída segue a nova porta. |
| Galinheiro e celeiro com silo | Lote dentro do setor pecuário. Todo o conjunto precisa caber e cada porta precisa chegar ao cercado correto | Reposicionar em farm com abrigo vazio de visitantes, rebanho recolhido e trajeto testado até cocho, pasto, silo e porteira. Não exigir vender animais. |
| Apiário 1×1, composteira 2×1 e máquinas | Área externa ou piso de galpão conforme categoria V9 | Mover vazios e ociosos. A flor elegível é recalculada ao iniciar o próximo ciclo. Sem deslocamento de animais, pilhas ou lotes. |
| Casa, estufa, lago, poço, nascente, viveiro, piquete principal e pontes | Infraestrutura presa à topografia | Admitir acabamentos compatíveis. Permitir ampliar o pasto pelo sistema de cercas V6. Não transportar água, corredores ou o corpo da casa. |

Os lotes iniciais de nova construção podem ser escolhidos sem sobretaxa. Cada obra mantém um ponto sugerido. Um ponto livre deve acomodar a base do nível máximo e a faixa de manutenção, mesmo no nível I. Permitir rotação só quando arte, máscara e porta tiverem a direção correspondente. No primeiro conjunto, fachadas voltadas ao sul e peças baixas com duas orientações. Nenhum espelhamento de texto. Se nenhuma alternativa legal existir, descrever o obstáculo e indicar o lote sugerido quando possível.

### AC10.3 · Oficina de paisagismo

| Peça | Custo proposto por unidade | Comportamento |
|---|---|---|
| Terra batida, tábuas, pedra | 2 ouro, 1 madeira ou 1 pedra respectivamente | Caminho conecta vizinhos, evita semeadura acidental, mantém velocidade original. Pontes prontas não recebem piso. |
| Cerca decorativa e porteira | 1 e 3 madeiras | Ocupam arestas. Porteira abre por interação, fica aberta enquanto houver corpo no vão. Cercado de produção usa exclusivamente a conta de trechos V6. |
| Poste de luz | 45 ouro + 2 madeiras | Acende ao anoitecer. Iluminação visual, sem alterar relógio nem crescimento. |
| Banco, vaso, jardineira | 30 ouro + 3 madeiras, 15 ouro, 25 ouro + 2 madeiras | Banco 2×1 e jardineira 2×1. Vaso 1×1. Flores decorativas ficam fora da produção de mel. |
| Árvore ornamental | 55 ouro | 1×1 com reserva de copa 3×3. Sem madeira nem fruta. Mover pela oficina. |
| Pintura de fachada ou telhado | 80 ouro por paleta e edifício | Prévia diurna e noturna. Liberar nova aplicação da cor comprada no mesmo prédio sem cobrança. |

Peças móveis ficam no depósito de decoração quando guardadas. Não podem ser vendidas, enviadas, usadas como material ou duplicadas. Um lote de dez caminhos de tábua consome dez madeiras. Guardar e reinstalar usa as dez peças existentes. Em lote misto, usar peças guardadas primeiro e exibir o custo do restante. Confirmar troca de piso recolhe a peça antiga. Desfazer durante a prévia não altera saldo. Não permitir reembolso de obra por mover, pintar ou guardar.

### AC10.4 · Experiência de edição

1. Em **M → Fazenda → Organizar**, escolher terreno atual, categoria e construir, mover, guardar ou pintar. Ao tocar um objeto, realçar seu contorno e sua entrada. Exibir nome, tamanho, posto ativo e motivo de eventual bloqueio. Sair sem confirmar cancela. Impedir início durante ferramenta em uso, conversa, pesca ou travessia de porta.
2. Câmera deslocável e zoom com grade discreta. Mouse arrasta, teclas movem uma célula, R gira quando permitido, Enter confirma e Esc cancela. No toque, o primeiro gesto posiciona e os botões grandes giram, confirmam ou cancelam. Painel ancorado fora do alvo, compatível com 412 × 780 e 1152 × 760. Não deixar o atalho de inventário atuar em segundo plano.
3. Fantasma semitransparente com pegada contínua, seta para a porta e desenho hachurado na célula impedida. Mostrar o primeiro impedimento e traçar uma rota sugerida. Cor nunca é o único indício. Caminhos e cercas aceitam arrasto com prévia de cantos e custo acumulado, ignorando células repetidas. Um ponto inválido invalida o lote inteiro.
4. Mudança de prédio custa 60 ouro + 4 madeiras, sem desconto, uma noite na fila de construção. O prédio antigo funciona até a mudança, com as novas cargas de produção suspensas. Não iniciar com processo ocupado ou saída pendente. Ambos os lotes ficam reservados. Ao amanhecer, revalidar. Se houver bloqueio persistente, manter o original, mostrar o motivo, oferecer novo destino gratuito ou devolução integral dos materiais e ouro efetivamente pagos. Se faltar espaço para devolver, manter o crédito pendente, sem repetição. Liquidar após liberar espaço. Recolher o rebanho na transição sem duplicar alimentação. O lote desocupado recebe piso coerente e permite nova implantação depois da troca.
5. Animar estacas e cordas na demarcação, rastro de poeira ao pousar uma peça, encaixe de tábuas, brilho breve na nova pintura e andaime na mudança. Corrigir a imagem de fundo do lote antigo. Sombra e copa usam profundidade pelo pé e desvanecem quando encobrem o personagem. À noite a silhueta da porta deve continuar legível. Modo de movimento reduzido usa quadros estáticos e realce curto.

# /speckit.plan

### Estado e invariantes

- Criar `prototipo/implantacao-rural.js` com `catalog(id,level)`, `resolve(s,id)`, `preview(s,command)`, `apply(s,command)`, `finishMove(s,day)`, `validate(s)`. A prévia devolve motivo, células, portas, custo e revisão. Reusar a planta V7 e as camadas V8/V9. Nunca copiar preços, largura de portas ou tempos de produção no editor.
- Guardar em `village.layout` versão 1, revisão inteira, substituições de posição por ID de instalação, peças colocadas com identidade inteira crescente, contagens guardadas e paletas compradas. Posições são `{area,col,row,turn}`. Guardar mudanças pagas na fila única `village.construction` com tipo, origem, destino, custos pagos e dia. `farmArea` ausente significa `farm`. Salvar apenas IDs, coordenadas finitas e contagens inteiras. Caches, fantasma, rotas e reservas derivadas não entram no save.
- Migração preguiçosa mantém a posição V7 exata na ausência de substituição. Não arredondar portas antigas, reconstruir abrigos, reposicionar plantações ou duplicar recursos. Uma atualização interrompida retoma a obra pela chave original. Rejeitar IDs desconhecidos, contagens negativas, porta fora do lote, fronteira errada, sobreposição e duas reservas para o mesmo destino antes da troca da cópia de save. Preservar o último save válido.
- Integrar em `aldeia.js` por comandos `v:layout:*` em `Estado.dispatch`, com revalidação do comando contra o estado atual. Transação única para custo, depósito, ocupação e rota. Prévia sem escrita. Se o saldo, o alvo ou a revisão mudarem, recalcular o orçamento e solicitar nova confirmação. Não avançar produção manualmente. Edição local de perfil nunca grava em `fazenda-componentes-dados.js`.

### Algoritmo de implantação

1. Construir cópia esparsa da ocupação por área com camada de solo, objetos, arestas, reservas de crescimento/obra e corredores. Em `preview`, retirar apenas a peça em movimento. Verificar limites, setor, propriedade, piso, categoria, máquina ocupada, ator, árvore adulta, rega, trilho de água e áreas de V6–V9.
2. Simular o destino com portas e áreas de uso. Usar a mesma malha de `mundo.js` para testar conectividade da entrada até cama, obras, poço, baú, portões, retorno, colheita e cada estação ativa. Para o gado e a montaria usar suas máscaras reais. Incluir estado de porteira transitável no percurso autorizado e testar também a contenção com ela fechada. Nunca aceitar corredor apenas diagonal entre cantos sólidos.
3. Em `fazenda-visual.js`, derivar base, aparência, `spots`, `portaAnexo`, saída e profundidade de `resolve`. Atualizar `interiores-fazenda.js`, `rebanho.js`, `pastagem.js` e `terreno-livre.js` para usar a mesma ocupação. Em `mundo.js` incluir área, revisão e identidade da campanha na invalidação da malha. Evitar depender do último caractere de uma chave numérica. Invalidar rotas pendentes quando a mudança concluir. Garantir atualização da área antiga e da nova.
4. Em `app.js`, `index.html` e `previa-modular.html` integrar o painel, legenda localizada, teclado, toque e foco. Recalcular caminhos apenas quando o alvo mudar de célula ou houver revisão nova. Em `estado.js`, validar no carregamento e antes de salvar. Restabelecer o personagem na última entrada válida da área se o amanhecer o deixar dentro de uma obra, sem teleportá-lo entre regiões.

# /speckit.tasks

| Ordem | Entrega | Prova exigida |
|---|---|---|
| T10.1 · AC10.1–2 | Migrar V7–V9, registrar áreas, lotes e obra | `legacyDoor` preserva a porta original da queijaria em (790,744). `terrace60` aceita exatamente 60 células brutas ao terceiro amanhecer e zero antes. |
| T10.2 · AC10.2–4 | Ocupação, rota de cada corpo, grade e orçamento | `blockedRoute` recusa o último acesso ao poço. `gateWidth` recusa corredor que prende montaria. `doubleTile` cobra dez tábuas por dez posições distintas mesmo voltando sobre a trilha. |
| T10.3 · AC10.2–4 | Aplicar troca e chegada, limpar o fundo, reabrir entradas | `moveWine` entra, sai, salva e recarrega no destino. `moveInterrupted` restaura o prédio e reembolsa exatamente uma vez. `profileIsolation` mantém intacto o outro perfil. |
| T10.4 · AC10.1–4 | Ensaiar caminhada, áudio, sobreposição, toque e custos reais | Dois mapas com o mesmo conjunto de obras e disposições distintas. Capturar os mesmos pontos antes e depois, à noite e de dia. Medir ida e volta à remessa e registrar custo da parcela contra área livre por 28 dias. |

Criar `prototipo/testes/implantacao-rural.test.cjs` e executar `node --test prototipo/testes/implantacao-rural.test.cjs prototipo/testes/terreno-livre.test.cjs prototipo/testes/pastagem.test.cjs`. Esperado `fail 0`. Adicionar cenário de navegador com `PROTO_IMPLANTACAO_FAZENDA=1` em `prototipo/testes/navegador.cjs`. Esperado `PASS · implantação, rotas e mudança`. Registrar vídeo da troca de lote e percurso contínuo, com as capturas e o diário. Testes futuros, sem resultado atribuído.
