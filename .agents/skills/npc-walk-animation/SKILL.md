---
name: npc-walk-animation
description: Gera, revisa e integra walk sheets de NPC compatíveis com NpcWalkAnimator. Usar também no ateliê web para calibrar proporções por NPC, vestir o manequim e revisar encaixes de armadura. Usar ao criar ou corrigir caminhada 5x5, fidelidade ao sprite-base e transição idle/walk.
---

# Skill: Animação de Caminhada de NPC

O pipeline existente usa folhas 5x5 e NpcWalkAnimator; esse formato é contrato deste consumidor.

**Regra central: validar identidade, movimento e tamanho no jogo como critérios separados.**

## Quando usar
- Criar/regerar folha de caminhada de um NPC ou revisar a integração existente.

## Checklist essencial
- [ ] Sprite-base real aberto; cores, cabelo, roupa e props preservados.
- [ ] Layout compatível com o consumidor; passada avaliada por direção.
- [ ] Alpha, cortes, baseline e escala comparados com a base.
- [ ] Playback e observação em jogo reportados separadamente da análise estática.

## Procedimento
1. Abra a base do NPC em `Assets/_Game/Resources/NpcSprites/`; o label do roster não substitui a arte aprovada.
2. Para gerar, use o brief e o canal solicitado: [pixel-art-prompt-authoring](../pixel-art-prompt-authoring/SKILL.md), ou [chatgpt-web-sprite-gen](../chatgpt-web-sprite-gen/SKILL.md) quando o canal for web.
3. Confira [sprite-animation-review](../sprite-animation-review/SKILL.md) para key poses, contato, direções e playback.
4. Para normalizar/importar, leia [contrato e wiring NPC](references/npc-pipeline.md).
5. Use [visual-asset-review](../visual-asset-review/SKILL.md) se precisar investigar alpha ou drift da base.

## Validação
A folha deve preservar cores de pele e roupa, cabelo/penteado, proporções e acessórios da base.
Tiras revelam poses/cortes, mas não comprovam timing. Confira movimento real também em frente/costas,
inclusive quando mantos ocultarem os pés. Não reprove holds intencionais por repetirem um desenho.
Gates conforme SPEC_VALIDATION_MATRIX_MASTER; se C# mudou e .NET for aplicável, usar
`Invoke-UnityGeneratedProjectsBuild.ps1`. Asset-only não exige .NET; conferir evidência vigente sem repetir builds.

## Quando NÃO usar
- Retratos ou sprites estáticos de mundo: usar o workflow do tipo de imagem.

## Quando parar e reportar
Sem playback/Unity acessível, registre os gates pendentes. Não declare slice materializado por compile.
Se geração falhar, preserve a fila e siga o tratamento limitado do canal usado; não faça retry infinito.

## Saída esperada
Folha/base examinadas, origem, diagnóstico por direção, paths de saída e evidência de import/movimento/escala.

## Identidade e escala

Antes de desenhar, confira a ficha individual e a tabela de `tools/aseprite/RACE_TRAITS_REFERENCE.md`. Registre pele, olhos, orelhas, silhueta, acessórios e porte relativo ao fazendeiro. Confirme o ID da folha, inclusive no carregamento HD. Não substitua um personagem pela folha de outro. Para a Memória da Fonte, preserve pele azul, olhos violetas, orelhas pontudas e estatura humana. Verifique rosto e mãos equipados. Compare o elenco no mesmo chão e escala de câmera, sem normalizar a altura por personagem.

## Provador web e ajuste fino por NPC

Abra `prototipo/testes/atelie-movimento.html` para calibrar a silhueta articulada. Selecione o NPC, Folha original e Caminhar. Pause no apoio e compare na mesma fase. Use Repousar para separar problemas de corte dos de passada. Os 30 perfis usam medidas próprias. Escolha Protagonista e teste a mesma armadura nas duas linhas. Nas diagonais, verifique as 20 fases, sobretudo quando a barra cobre a bota traseira. Para aferir a separação em tela, compare os pés projetados por Piloto.pose e, no Brumdar, por Manequim.rig. Uma figura com os pés sobrepostos na diagonal falha mesmo com as duas juntas presentes. Compare também com Restaurar NPC.

1. Compare a altura com os pés na mesma linha e a cabeça na mesma escala. Meça a largura em peito, cintura, barra do traje, braço e coxa. Comece pela razão entre a largura desejada e a atual multiplicada pelo ajuste atual. Não estique o sprite inteiro. Um tronco em sino abre da cintura até a barra. Use a referência de cada personagem.
2. Reveja frente, costas, perfis e diagonais no apoio e na passagem dos pés. Inspecione mangas logo abaixo das ombreiras, encaixe da luva, largura do cinto, barra sobre a coxa e separação das botas. Se um defeito ocorrer só numa vista, corrija a máscara, profundidade ou encaixe dessa vista. Não engrosse todo o elenco para esconder um corte.
3. No Brumdar, isole peças e mostre juntas. Alterne ferreiro, túnica e armadura. Ajuste o contorno do peitoral entre peito e cintura e da saia entre cintura e barra. Ancore ombreiras, braçadeiras e joelheiras às respectivas juntas. Preserve a forma de fivelas, rebites e brasões. Use variantes locais para chifres, caudas ou assimetria que o ajuste de largura não resolve. Confira que não surgem membros estampados na roupa.
4. Exporte o JSON antes de fechar. Reimporte e confronte os cinco valores de cada ID. O ateliê usa `chest`, `waist`, `hem`, `arms` e `legs` entre 0,80 e 1,40, com 1 neutro. A engine lê o objeto por `ManequimEngine.medidas(tabela,id)`. Para publicar no jogo web, incorpore somente os perfis revistos em `profiles` de `prototipo/manequim.js`. O arquivo do ateliê é uma prévia local e nunca altera o save.
5. Rode `node --test prototipo/testes/elenco.test.cjs prototipo/testes/habitantes.test.cjs prototipo/testes/corpos-mundo.test.cjs prototipo/testes/prontidao-companheiros.test.cjs`. Teste o personagem na câmera de jogo em movimento, repouso e ofício. Registre separadamente compatibilidade de dados, movimento observado, comparação estética e ações equipadas.
