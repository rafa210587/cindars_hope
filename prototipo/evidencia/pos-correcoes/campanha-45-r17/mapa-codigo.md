# Mapas de código do protótipo e do Unity

O piloto usa Graphify 0.9.127. A extração de código roda no PC com Tree-sitter. O modo `--code-only` e a variável `GRAPHIFY_BACKEND=none` mantêm a análise local. O executável fica em `Library/GraphifyEnv/Scripts/`. Os dois HTMLs entregues incluem a biblioteca vis-network 9.1.6, conferida pelo SHA-384 publicado no próprio HTML do Graphify, para abrir sem internet.

- [Mapa interativo do protótipo](../../../../Library/MapaCodigo/Web/graphify-out/graph.html)
- [Mapa interativo do Unity](../../../../Library/MapaCodigo/Unity/graphify-out/graph.html)
- [Índice de símbolos do Unity](../../../../Library/MapaCodigo/Unity/graphify-out/graph.json)

Na auditoria do ataque desarmado, o mapa do protótipo ligou `strike()` à ficha de atributos, aos comandos de combate e à verificação de alcance usada ao selecionar uma criatura. No Unity, a consulta de `PlayerAttackController.ConvertUnarmedToWeapon()` encontrou o fallback em `PlayerAttackController.cs`. Conferimos os valores no código e executamos o teste de combate. Ligações marcadas como inferidas exigem essa conferência.

O mapa atualizado do protótipo contém 856 nós e 2.173 ligações em 38 comunidades. O índice inicial cobriu 64 arquivos. Dezesseis arquivos de dados ou sem símbolos reconhecidos ficaram sem representação de seus conteúdos, incluindo os catálogos de aventura e aldeia. No Unity o índice inicial cobriu 1.635 arquivos e produziu 21.241 nós e 53.835 ligações. O HTML mostra 687 comunidades para facilitar a navegação. A serialização de cenas, prefabs e ScriptableObjects exige inspeção direta dos assets.

## Atualizar a partir da raiz do projeto

```powershell
$env:GRAPHIFY_BACKEND='none'
$env:GRAPHIFY_QUERY_LOG_DISABLE='1'
$env:PYTHONUTF8='1'
$graphify=(Resolve-Path Library/GraphifyEnv/Scripts/graphify.exe).Path
& $graphify extract prototipo --code-only --max-workers 2 --exclude testes --exclude evidencia --exclude ferramentas --exclude arte --exclude referencias --exclude retratos --out Library/MapaCodigo/Web
& $graphify extract Assets/_Game/Scripts --code-only --max-workers 2 --out Library/MapaCodigo/Unity
foreach ($map in @('Web','Unity')) {
  Push-Location "Library/MapaCodigo/$map/graphify-out"
  try { & $graphify export html --graph graph.json } finally { Pop-Location }
}
```

Após exportar novamente o HTML, rode `python tools/codex/Incorporar-GraphifyOffline.py` para reincluir a cópia local do vis-network. A exportação padrão do Graphify referencia a CDN. Os arquivos gerados ficam na pasta regenerável `Library`. Se ela for limpa, recrie o ambiente com `uv venv Library/GraphifyEnv` e `uv pip install --python Library/GraphifyEnv/Scripts/python.exe graphifyy==0.9.127` antes dos comandos acima. Se a biblioteca visual também precisar ser reposta, execute `Invoke-WebRequest https://unpkg.com/vis-network@9.1.6/standalone/umd/vis-network.min.js -OutFile Library/MapaCodigo/vis-network-9.1.6.min.js`. O incorporador verifica o hash antes de usar o JavaScript. [Documentação do Graphify](https://github.com/Graphify-Labs/graphify)
