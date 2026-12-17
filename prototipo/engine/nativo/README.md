# Vaalara 10 · montagem nativa do RPG web

Consulte [o guia de uso](guia.md), [os contratos de colaboração](colaboracao.md) e [os resultados](evidencia/RELATORIO.md). A integração está isolada em prototipo/engine/nativo. A skill é um modelo inativo. Nenhuma sessão tem de usá-la.

## Montar e comparar

Rode na pasta deste README com Node 24, um navegador Chromium e pastas de saída novas fora do protótipo. O argumento opcional após o destino em construir.cjs é um arquivo de projeto da mesma revisão. O gerador recusa sobrescrita. O lançador de Windows depende do compilador .NET Framework 4 e de Edge ou Chrome.

~~~powershell
$saida = Join-Path $env:TEMP 'Vaalara-nova'
$ref = Join-Path $env:TEMP 'Vaalara-fonte'
node construir.cjs $saida
node "$saida/publicar.cjs" verificar
node "$saida/referencia.cjs" $saida $ref
$env:VAALARA_REFERENCIA = $ref
node --test *.test.cjs
node comparar.cjs $saida evidencia
node mundo-navegador.cjs "$saida/editor.html" evidencia/mapas
node saves-navegador.cjs
node paridade.cjs $saida
~~~

A cópia de referência restaura o conteúdo de origem pelos hashes do manifesto. Os arquivos originais adaptados ficam em referencia-fonte com extensão .orig. Os demais são iguais nos dois lados. Os testes, seus utilitários e fixtures vêm do repositório. A verificação de integridade detecta mudanças locais e não autentica pacotes de terceiros. Use somente código confiável.

paridade.cjs executa os testes em árvores temporárias com leitura restrita e retorna código 1 se houver falhas em qualquer lado. O JSON preserva falhas comuns e divergências separadamente. A opção --retestar-falhas reutiliza os resultados aprovados de uma execução da mesma base. Use apenas quando as demais suítes, ferramentas e entradas continuarem idênticas. Para outra revisão, faça a execução completa.

## Verificar uma derivação

Os exemplos em evidencia estão vinculados ao ID e hash distribuídos. Uma nova montagem sem arquivo de projeto recebe outro ID. Para outra base, exporte seus próprios JSONs. Preserve o ID do ancestral no trabalho em paralelo.

~~~powershell
node "$saida/publicar.cjs" unir "$saida/projeto.json" lado-a.json lado-b.json integrado.json
node "$saida/publicar.cjs" derivar integrado.json "$saida-derivado"
node comparar.cjs $saida evidencia "$saida-derivado"
~~~

O último comando verifica especificamente a amostra Vale dos Ventos, o item de cedro, o fertilizante, o poste, o galinheiro e um início de partida por toque emulado. Não aplique essas expectativas a um projeto arbitrário.

## Ponte da Unity

~~~powershell
node ponte-unity.cjs $saida comparacao-unity.json ../../../Assets/_Game/Data sugestao.json
node "$saida/publicar.cjs" validar sugestao.json
~~~

A comparação lê IDs, valor base e empilhamento de itens, quantidade produzida e nível de oficina das receitas correspondentes. A sugestão é um projeto separado. A operação não lê cenas, não atualiza assets e não garante equivalência de regras, renderização ou saves C#. Confira os valores antes de publicar um derivado.
