# Do estudo ao jogo

## Antes de integrar

1. Execute `scripts/ficha.cjs` pelo caminho indicado no guia. A ficha reúne dados de `prototipo/aventura-dados.js`, escala, famílias, ações visuais e direção artística de `evidencia/refino-13/previas/dados.js`. Um campo nulo indica informação ausente nessa fonte. Procure movimentos nomeados em `aventura.js`. O fator de marcha multiplica a velocidade da IA e não equivale a pixels por segundo.
2. Confira quais ações o seletor realmente dispara. Registre o ID de cada etapa do combo, mira, condição de interrupção e estado posterior. Verifique as unidades de tempo antes de converter. Preserve IDs, snapshots e saves. Mudanças de mecânica seguem o fluxo do projeto.
3. Preserve as pranchas anteriores. Para o lote de dez, a ordem dos IDs de `evidencia/amostra-10/isometrico.js` deve coincidir com `criaturas-isometricas.js`. As folhas 0–9 são individuais, 10–11 completam os chefes, 12–13 contêm passadas de frente e 14–15 contêm gestos de costas. Cada folha traz 5 × 5 células. A montagem atual é específica deste lote. Para outra leva, defina outra tabela antes de empacotar.

## Montagem do atlas

Partindo da raiz com o servidor local de `prototipo/` em 127.0.0.1 porta 8785, execute os modos em processos separados. Só execute os dois primeiros quando for reconstruir a arte desse lote. Eles escrevem arquivos. A extração normal reaproveita mapas existentes. Use `sample10isoPackForce` se a fonte mudou e a intenção for reconstruir todos.

```powershell
$env:PROTO_LOCAL_HTTP='1'
$env:PROTO_REVIEW13='sample10isoPack'
node prototipo/testes/navegador.cjs
# Examine as folhas numeradas antes de prosseguir.
$env:PROTO_REVIEW13='sample10isoGame'
node prototipo/testes/navegador.cjs
```

- Examine cada `isofolhaN.png`. Conte cinco componentes por linha e procure partes perdidas, halos, escala oscilante ou contato entrando no quadro vizinho. Valide também no fundo claro e escuro.
- `testes/atlas-isometrico.cjs` grava `arte/isometricas.webp`. São 20 × 20 células de 128 px, com pivô em (64,106). O adaptador usa canvas de 160 px com pivô em (80,134). Compare a altura do tronco em vistas equivalentes. Um membro esticado não deve encolher o corpo.
- O jogo deve funcionar sem a pasta de evidências. Carregue o adaptador antes de `criaturas-animadas.js`. Confira carregamento tardio e retorno à arte anterior quando a espécie ou ação estiver ausente. No primeiro lote o ataque de emergência do arqueiro usa essa alternativa.
- `combate-animado.js` recebe a fase de preparação em segundos e a idade de soltura em milissegundos. Uma próxima preparação enfileirada não pode apagar o contato anterior. Para depurar, registre ID, direção, índice da célula, relógio, evento, etapa e posição do alvo na mesma captura.

## Verificação por risco

```powershell
node --test prototipo/testes/criaturas-isometricas.test.cjs
$env:PROTO_LOCAL_HTTP='0'
$env:PROTO_REVIEW13='combatIso'
node prototipo/testes/navegador.cjs
Remove-Item Env:PROTO_REVIEW13,Env:PROTO_LOCAL_HTTP
```

O teste Node cobre índices, separação das fases, direção, ritmo e casos de combo. O navegador usa encontros controlados e detecta preparação e soltura desenhadas no mundo por ID. Nenhum deles sozinho prova qualidade artística, todas as habilidades ou coincidência com dano.

Para validar uma habilidade, registre o último quadro antes da soltura, a primeira imagem após ela e o evento de dano ou colisão quando aplicável. Confira acerto, erro, interrupção e repetição. Repita com alvo acima e abaixo, em diagonal, e na escala real. Para chefes, inclua mudança de fase e janela de exposição. Compare uma criatura fora do lote. Relate o que foi observado, as lacunas e os arquivos que permitem repetir o teste.

Para Unity, trate a importação como etapa separada. Use Point, compressão None, mipmaps desligados e confira o pivô na convenção do importador.
