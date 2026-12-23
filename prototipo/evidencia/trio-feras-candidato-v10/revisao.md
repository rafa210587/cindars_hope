# Campeão orc · candidato v10 (piloto, aguardando aprovação)

A v9 continua no jogo, sem alteração. Cópia com hashes em `Library/TrioV9Congelada`.

## O que mudou
- Golpe de lâmina, só L e NO. As cinco poses do catálogo foram mantidas e o braço pintado gira no ombro, com pernas fixas. Quadros 1, 9 (contato) e 16 idênticos à v9. Não há desenho novo à mão. NO vem do espelho de NE.
- Marcha, oito direções. Saíram as costuras escuras verticais do recorte dos braços e as lascas ao lado da saia. Fases, pés e ritmo são os mesmos.

## Conferido
- `auditar.lua`: PASS no golpe. 16 poses por direção, sem ilhas ou bordas tocadas, seis direções restantes iguais à v9. Na marcha, 16 poses por direção e nenhuma ilha.
- Simulador, caverna do mundo 713, relógio fixo, L e NO. Mesmas poses e tempos nos dois lados. As 16 células do golpe aparecem. Fora de marcha e golpe os quadros são idênticos byte a byte.

## Em aberto
- 3→4, 5→6, 8→9 e 12→13 ainda trocam de pose do catálogo. O salto ficou menor, mas existe.
- Faltam as outras seis direções do golpe, o especial, as reações, a wyvern e o golem. O golem tem costuras menores do mesmo tipo.
- A marcha foi capturada no jogo só em L e NO. As outras seis foram vistas apenas em prancha ou medidas.
- Dano e escolha da IA não foram testados. Unity não foi usada.

## Repetir
```powershell
$env:TRIO_CANDIDATO='prototipo/evidencia/trio-feras-candidato-v10/fontes'
node prototipo/testes/piloto-protagonista.cjs --jogo --hitboxes --trio-feras --candidato --campeao --direcoes=0,5
```
Use `--controle` sem a variável para gravar o lado v9.
