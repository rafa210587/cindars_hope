# Vaalara Engine 0.1

Abra index.html no navegador para editar o mapa local. Para gerar um editor portátil com a opção **Exportar jogo**, execute na raiz do repositório com Node.js e escolha um arquivo novo.

```powershell
node prototipo/engine/empacotar.cjs Vaalara.html
```

1. Abra Vaalara.html e escolha um dos modelos ou **Novo**. Defina o nome, o ambiente e a quantidade de recursos necessária.
2. Escolha a peça e clique ou arraste sobre o piso. **Chão** limpa uma casa. **Início** move o personagem. Água e pinheiros bloqueiam a caminhada.
3. Use **Jogar** e clique em um recurso. O personagem coleta ao passar pela casa. **Editar** descarta somente a partida de teste.
4. **Exportar JSON** guarda o projeto para importar depois. Há um único rascunho automático por origem do navegador, sujeito às permissões locais. Exporte antes de trocar de modelo.
5. **Exportar jogo** no editor portátil baixa um HTML jogável com imagens e código incorporados. Abra-o diretamente no navegador. A partida recomeça ao recarregar.

## Contrato v1

JSON com versao 1, nome de até 48 caracteres, tema bosque ou areia, meta inteira positiva e mapa de nove strings de nove símbolos. Ponto representa chão, @ início único, T árvore, ~ água e * recurso. A importação, o teste e a exportação exigem meta alcançável.

grade.js contém a busca usada também por mundo.js. jogo.js mantém a partida independente do DOM. modelos.js contém os exemplos. editor.js cuida da interface, do desenho e da reprodução. Os dois temas compartilham a mecânica de coleta. Ainda não há NPCs, combate, interiores, múltiplas cenas nem importação da campanha de Cindar's Hope.

Arte local reutilizada de Assets/_Game/Art/Generated/World (trees, tiles, props e foliage) e do atlas prototipo/arte/personagem.png com personagem-quadros.js. A projeção do tabuleiro usa deslocamentos de 47 × 24 por eixo e personagem de 60 px.

## Verificação

```powershell
node --test prototipo/testes/engine.test.cjs prototipo/testes/mundo.test.cjs prototipo/testes/caminho-ruas.test.cjs
$env:PROTO_PORTATIL=(Resolve-Path Vaalara.html).Path
$env:PROTO_ENGINE='1'
node prototipo/testes/navegador.cjs
```

