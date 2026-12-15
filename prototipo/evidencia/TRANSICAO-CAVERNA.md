# Mina e circulação urbana · 15 de dezembro de 2026

## Como repetir

Na raiz do projeto, em PowerShell, com perfil temporário do Chrome e resolução de 1320 × 900, execute

```powershell
$env:PROTO_RENDER_NATIVO='1'
$env:PROTO_ATLAS_LUNAR='1'
$env:PROTO_MEDIR_ATLAS='andares'
node prototipo/testes/navegador.cjs
node --test prototipo/testes/desvios-cidade.test.cjs prototipo/testes/transicao-caverna.test.cjs
```

O ensaio começa com uma cópia de teste na boca da mina, mundo 91, expedição 1. Usa E para entrar, posiciona a cópia nos patamares, abre a interface com E e aciona os botões de subir, descer e sair. Aumenta a proteção contra ataques apenas nessa cópia. O deslocamento entre escadas fica fora da medição. Cada amostra de chegada dura 1,6 s, cada amostra do menu dura 0,6 s. Os tempos são intervalos entre quadros do navegador.

## Primeiro uso após o ajuste de iluminação e interface

O teste mede a chegada ao patamar por 750 ms antes de acionar o menu. Antes, o intervalo de 130 ms entre o posicionamento e a tecla E deixava parte do desenho da escada dentro da amostra do menu. Ao separar as fases, foi possível reproduzir a pausa durante a chegada mesmo sem abrir o painel.

| Etapa | Medição anterior | Última execução com aceleração |
| --- | ---: | ---: |
| Entrada após iniciar o navegador | 200 ms | 33 ms |
| Primeiro patamar | Incluído parcialmente no menu | 17 ms |
| Primeiro menu da escada | 184 ms | 17 ms |
| Descida para 2 e depois 3 | 17 e 34 ms | 17 e 34 ms |
| Volta para 2 e depois 1 | 17 e 18 ms | 17 e 17 ms |
| Saída e reentrada | 17 e 17 ms | 17 e 17 ms |
| Nova descida para 2 | 18 ms | 17 ms |

A primeira entrada teve média de 58,7 FPS e percentil 95 de 16,8 ms na última rodada. Outras rodadas registraram 50 ms na entrada e 17–18 ms no primeiro menu. Houve variação no exterior. A última rodada teve um pico de 117 ms antes de entrar. Em uma execução, um intervalo de 951 ms atravessou a entrada. O evento longo já havia começado 287 ms antes da interação. Não foi possível isolar sua causa. Com `$env:FASE='aproximacao'`, o teste também observa 3,5 s adicionais parado no exterior. Nessa rodada não houve intervalo acima de 50 ms nessa janela e a primeira entrada marcou 33 ms. O jogo não espera esse tempo.

O cinto usa o mesmo perfil radial em uma textura compartilhada. A camada de recarga só aparece enquanto há tempo restante. O teste confere o estilo dos dois estados em uma cópia do botão. O altar apresentou erro médio de 0,090 por canal de 0 a 255 em relação ao gradiente original. A luz do marco foi comparada em dois instantes para verificar a pulsação. A luz do jogador é preparada em segundo plano quando possível e acompanha a câmera em resolução de tela.

## Histórico da primeira otimização

Antes da mudança, a entrada teve picos de 184 e 217 ms, incluindo 19–23 ms na preparação do andar e 17–18 ms no desenho inicial do fundo. O primeiro teste de escadas chamava a ação diretamente e não media a abertura do menu.

Antes do ajuste de iluminação, a entrada chegou a 234 ms e o primeiro menu a 250 ms em outra execução acelerada. O rastreamento capturou esperas no processo gráfico em RasterDecoderImpl::DoEndRasterCHROMIUM::Flush. Uma execução de controle sem aceleração registrou 33 ms na entrada e 17 ms ao abrir o menu. O diagnóstico não prova uma causa específica no driver. A versão entregue conserva a aceleração padrão.

## Conferências

- Os andares 1 a 4, 11, 26, 41, 56, 71, 86 e 100 produzidos pelo worker coincidiram com a geração local em JSON. O 101 aguarda a ficha do jogador no instante da primeira entrada. O teste também confere identidade dos andares revisitados e o layout efetivamente desenhado.
- O fundo do andar 2 manteve 2304 × 1536 pixels. O erro absoluto médio por canal RGBA foi de 0,216 em 255 entre as duas rasterizações. A comparação cobre o fundo estático. Luzes pulsantes, efeitos e personagens continuam no ciclo de desenho.
- A previsão é temporária. Um andar visitado tem prioridade, inclusive se o resultado chegar depois da entrada. A troca de mundo ou expedição invalida o resultado antigo. Não há campos novos de save.
- Na cidade, nove trajetos sobre a colisão real verificam a chegada, a posição a cada passo e a velocidade máxima. Um corredor sintético testa a liberação de um destino ocupado. O teste não percorre todas as agendas da cidade.
