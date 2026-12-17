# Manequim da engine web

O módulo `engine/manequim.js` usa as juntas projetadas de `Piloto.pose` e o deslocamento de `Piloto.rootStep`. O jogo controla tempo, posição dos pés, sombra, ordenação no mundo e eventos. A API vive em `ManequimEngine`. O módulo independente do protótipo mantém o nome `Manequim`.

## Personagem de Vale dos Ventos

Carregue como scripts clássicos no mesmo documento, a partir de `prototipo/`, nesta ordem.

1. `piloto-catalogo.js`
2. `arcos-visuais.js`
3. `arsenal-visual.js`
4. `piloto-tecnicas.js`
5. `piloto-corpo.js`
6. `engine/manequim.js`

```js
const desenho = ManequimEngine.desenhar(ctx, {
  x: 84, y: 112, altura: 56,
  dir: 'downright', acao: 'walk', fase: 0.2,
  roupa: 'tunica', penteado: 'coque', capa: true, arma: false,
  paleta: { tecido: '#be4631', manga: '#ffbe48', cabelo: '#38263d', pele: '#d18751' }
})
const [x, y] = desenho.pontos.maoD
```

- `dir` segue `Piloto.dirs`. Use fração de ciclo de 0 a 1 ou `quadro` inteiro, com prioridade sobre a fração. Para parada, passe `acao: 'idle'` e a fase do repouso.
- A altura nominal é 66. O apoio padrão fica três pixels nativos abaixo da origem da pose. `largura` multiplica a escala horizontal.
- Roupas disponíveis incluem túnica, `avental` e `manto`. Use `coque`, `barba`, `capuz` ou omita o penteado. `arma: true` desenha uma espada simples. Para o arsenal completo use a apresentação nativa.
- A paleta aceita `pele`, `cabelo`, `tecido`, `manga`, `calca`, `bota`, `detalhe` e `metal`. Cada valor aceita uma cor hexadecimal ou cinco tons do contorno à luz.
- `pose(op)` expõe as juntas, o passo, os planos de profundidade e os encaixes locais. As funções de desenho devolvem `{quadro, pontos, contato}`. Cada ponto contém X e Y no sistema de destino e a profundidade da junta quando disponível.

## Medidas do ateliê

Importe a tabela JSON por ID e guarde o resultado da normalização enquanto o perfil estiver em uso.

```js
const tabela = {
  npc_brumdar: { legs: 1.27, chest: 1, waist: 1.06, hem: 1.16, arms: 1.16 }
}
const medidas = ManequimEngine.medidas(tabela, 'npc_brumdar')
ManequimEngine.desenhar(ctx, { x: 92, y: 128, dir: 'down', medidas })
```

`medidas(tabela, id)` valida todos os perfis, inclusive os demais IDs. Devolve uma cópia com valor 1 para cada campo ausente. Se o ID estiver ausente, as cinco medidas serão neutras. Aceita somente números finitos de 0,80 a 1,40 inclusive. Chaves extras, números em texto, valores nulos e perfis inválidos causam erro.

| Campo | Parte do desenho |
| --- | --- |
| `legs` | Espessura de coxas e pernas |
| `chest` | Largura do peito |
| `waist` | Largura da cintura e do cinto |
| `hem` | Largura da barra abaixo da cintura |
| `arms` | Espessura de braços e mangas |

A pose, o apoio dos pés, os encaixes e o contato continuam vindo do mesmo quadro. A chave de cache inclui os cinco valores normalizados. Para o ateliê nativo, chame `ManequimEngine.civil(ctx, ator, folha, carregar, {medidas})`. O adaptador passa uma cópia do ator com `previewRig.proportions` para o elenco. Com o módulo opcional `prototipo/manequim.js` carregado, o elenco interpreta as proporções e o desenho especializado de Brumdar recebe o perfil durante a locomoção e o repouso. Os ofícios continuam seguindo o figurino e os limites de cada perfil do elenco. O desenho autoral `desenhar` funciona sem o módulo opcional.

## Extensão da arte

Use `desenharCamada(ctx, nome, modelo)` para pintar em coordenadas locais. A ordem é `costas`, `pernas`, `bracos`, `roupa`, `maos`, `cabeca` e `frente`. Os braços mais próximos passam sobre a roupa. A profundidade da arma depende da pose.

```js
const texturas = {
  cabeca: {
    imagem: atlas,
    socket: 'cabeca',
    recorte: [0, 0, 26, 28, 13, 14],
    vistas: { up: [26, 0, 26, 28, 13, 14] }
  }
}
```

O recorte informa X, Y, largura, altura e o pivô local X e Y. A textura de cabeça substitui o rosto genérico e a das mãos substitui a espada. Os demais recortes complementam os volumes. Há encaixes para cabeça, peito, cintura, escudo, arma e os dois lados de ombro, cotovelo, mão, joelho e pé.

Cada contexto guarda até 96 quadros em resolução nativa. Mudar posição ou zoom reutiliza a pintura. Mantenha estáveis as referências de imagens e funções. Ao trocar o conteúdo da mesma textura, roupa ou função, incremente `revisao`. Para arte dinâmica use `semCache: true`. Para descartar todas as pinturas use `ManequimEngine.limpar(ctx)`.

## Apresentação nativa

- `nativo(ctx, base, opt, frame, op)` delega a `Oficina.paint` em `piloto-arte.js`, inclusive roupas, escudo, arma, efeitos e adereços originais. Carregue as dependências do recurso em uso, como `piloto-elementos.js` e os gestos rurais. Preserve `opt` entre quadros ou forneça uma chave visual estável em `op.identidade` e incremente `op.revisao` ao mudar o traje.
- `civil(ctx, ator, folha, carregar, op)` recebe o corpo de `HabitantesAnimados.body`, a folha do morador e a função de resolução de imagens. Reutiliza `workPose` e `ElencoArticulado.options` para manter o ciclo, contato, porte e acessórios. A lista de scripts para a bancada está em `manequim-navegador.cjs`.
- Em Node, injete os módulos e a fábrica Canvas 2D por `require('./manequim').criar({Piloto, Oficina, HabitantesAnimados, ElencoArticulado, superficie})`.

## Evidência de 17/12/2026

Execute a partir da raiz do projeto.

```powershell
node --test prototipo/testes/elenco.test.cjs prototipo/testes/habitantes.test.cjs prototipo/testes/corpos-mundo.test.cjs prototipo/testes/prontidao-companheiros.test.cjs prototipo/testes/arsenal-visual.test.cjs prototipo/engine/manequim.test.cjs
node prototipo/testes/piloto-empunhadura.cjs
node prototipo/engine/manequim-navegador.cjs
```

Passaram 53 testes. Os 30 perfis cobriram oito rumos, 20 quadros de passo, 12 de repouso e seis fases de cada rotina de trabalho e pós-trabalho. A verificação de aliados comparou encaixes e pose pintada em 480 combinações de roupa e direção. O piloto passou por 70.080 quadros, 11.712 deles com empunhadura compartilhada. Os testes das medidas comparam os dois extremos nas três roupas, os pontos retornados, a reutilização de pinturas e o repasse da prévia ao elenco.

O Chromium reproduziu os ciclos em Canvas com troca de direção e transição para repouso. Acrescente `--imagem` para obter a placa como URL de dados PNG. A conferência visual do quarto índice de passo cobriu oito vistas do viajante a 56 e 115 pixels. A primeira placa revelou que a capa escondia os pés nas costas. A placa final mostra as botas sob a barra encurtada. A comparação com as folhas de células de 96 pixels incluiu Mara, Pip, Alaric, Dagna, Sylveth, Mella, Renko e Thalindra em caminhada e ofício.

Essa conferência visual é amostral. A revisão humana do movimento de todo o elenco e a integração específica de Brumdar e Gurd pertencem à frente do protótipo original. A bancada isolada da engine preserva o carregamento independente das duas implementações.
