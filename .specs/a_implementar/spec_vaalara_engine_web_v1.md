# spec_vaalara_engine_web_v1 · Vaalara Engine 0.1

Wave web 1 · runtime, dados e editor · P1 · 17/12/2026 · Codex · serial, lock nos trechos abaixo.
Aprovação da proposta de engine reutilizável, editor e segundo jogo na conversa ("manda ver então pra fazer"). Primeiro incremento independente da Unity. Sem dependências de outras specs ou bloqueios. Validação Node e browser. Fora do escopo Unity, saves do RPG, novos sprites, combate e geração de cavernas.

## 9. Auditoria e decisões
system-reuse-audit · rg em prototipo encontrou busca em mundo.js/path e três consumidores HTML de mundo.js (index, previa-modular, giro-interiores). Preservar farmSearch, linked, free e seleção de destino parcial no dono. Reutilizar personagem.png e recortes existentes. Salvar dados do editor em chave própria. Nenhum editor genérico de jogos identificado. Arquivos já modificados exigem alterações pontuais.

## 16. Contratos e sequência
1. prototipo/engine/grade.js expõe buscar(largura,altura,cells,a,b,directions,diagonalLivre,aceita) → {prev,list}. Extrair o laço BFS de mundo.js/path com mesma ordem, testar limites e cantos antes do filtro de aresta. Incluir antes de mundo.js nas três páginas e usar require no Node.
2. engine/jogo.js valida projeto v1 {nome,tema,meta,mapa,versao}, grade quadrada ASCII com um início, recursos alcançáveis suficientes e tema conhecido. criar(projeto) isola a partida, rota(destino) usa buscar, passo(i) aceita vizinho livre e coleta uma vez. engine/modelos.js fornece dois desafios com mapas e objetivos distintos.
3. engine/index.html, estilo.css, editor.js e arte/ compõem prévia isométrica, pintura, teste clicável, edição de meta e título, importar/exportar JSON e persistência local. Usar arte existente do projeto. README explica uso e limites.
4. testes/engine.test.cjs e engine-navegador.cjs com entrada em testes/navegador.cjs. Gate bloqueante integrado em PowerShell (esperado zero falhas e saída 0)
    node --test prototipo/testes/engine.test.cjs prototipo/testes/mundo.test.cjs prototipo/testes/caminho-ruas.test.cjs
    $env:PROTO_ENGINE='1'
    node prototipo/testes/navegador.cjs

## 23. Casos e evidências
"cantos" impede diagonal fechada, "modelos" conclui ambos e preserva dados, "inválidos" rejeita mapa impossível, versão desconhecida e início duplicado. Browser deve carregar Mundo, editar e jogar. Importação inválida preserva rascunho, JSON sem execução, falha de armazenamento visível. Registrar evidência e limites sem presumir aceite humano.

## Distribuição web
engine/empacotar.cjs <destino.html> gera cópia portátil com CSS, scripts e imagens locais incorporados, sem sobrescrever arquivo existente. O editor portátil exporta partida HTML isolada do armazenamento, com projeto embutido como JSON escapado. Verificar no Chrome o início, a coleta e o isolamento do rascunho nessa cópia.

## Evidência · 17/12/2026
Validação web automatizada PASS no escopo. Comandos em prototipo/engine/README.md. Node 22/22, Chrome "Vaalara Engine PASS" e "HTML portátil PASS". O primeiro teste encontrou idle diagonal ausente, corrigido com repouso vertical. O runner carregou Mundo, pintou, recarregou, concluiu 1/1 e 4/4, verificou largura de 390 px e abriu o HTML gerado em memória com título escapado. Capturas revisadas em prototipo/evidencia/engine-editor.png e engine-jogo.png. Sem alteração de Unity. Sem promoção. Aceite humano pendente para edição, movimentos e legibilidade dos dois modelos. Importação de arquivo pelo seletor e a campanha integral não foram exercitadas no navegador.
