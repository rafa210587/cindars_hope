# Mapa de implementação

Caminhos relativos a prototipo/. Confirme os símbolos atuais antes de editar.

| Arquivo | Papel |
|---|---|
| mundo-dados.js | InterioresMundo contém as plantas urbanas. A casa rural é separada. |
| interiores-programa.js | ProgramaInteriores descreve identidade, privacidade e ações. |
| mundo.js | Mundo.interiorGeo({house}) fornece frame, rectangles, paredes, janelas e furniture. Um ID errado pode cair na planta da estalagem. Valide a chave antes. |
| interiores-urbanos.js | Dimensões, formas de apoio e drawFixture. Confira a função pelo nome e o tipo real. |
| enderecos-cidade.js | EnderecosCidade.byId liga a porta à calçada. Use a escala da pintura da cidade. |
| oficina-interiores.js | scenes prepara cópias e categorias. paint desenha os modos, câmera, mobiliário comum, piso, luzes e herói. |
| oficina-bairros.js | catalog associa chave urbana, hash, rótulo, paleta, cômodo e motivo. kit fornece extensões por perfil. |
| previa-modular.html e previa-modular.js | Ordem de scripts, opções, rotas rua-, estado das caixas, reset e desenho. |
| testes/arte-vaalara.cjs e testes/navegador.cjs | Validação real em navegador e capturas locais. |

## Receita para um perfil

- Use o sufixo exato de House_ como key. Escolha hash único em minúsculas com hífen, livre entre as rotas internas e externas. O cômodo de destaque precisa existir em rectangles. Confira se o motivo possui desenho em icon.
- Defina três cores hexadecimais na ordem tecido, fio de contraste e reboco. Ajuste surface, mat, banner ou shelf quando necessário. Para móveis use custom com retorno verdadeiro só se a peça foi desenhada por completo. Para objetos sobre a mesa use tabletop. Para acessórios de outras peças use stock. Confira os retornos antecipados.
- Verifique os nomes, as ocorrências repetidas, as fixtures e os assentos suplementares. Um balcão pode incluir livros e lanternas. Ao desligá-lo confira se todos desaparecem. Para variantes restrinja por chave, cômodo ou nome. Não espalhe condições por índices numéricos da lista.
- Verifique a passagem das bancadas para a rua sem mover interações. Se a própria planta conflitar com o desenho, registre o conflito separadamente. Não altere paredes físicas, serviços, dados de progressão, personagem ou salvamento para acomodar a arte.
- Use a mesma escala em Original e Montagem. O modo sem peças serve para detectar resíduos. Confira base do móvel, recorte da parede, limites da luz e oclusões. Evite gerar superfícies, imagens ou listas de planta no loop de desenho sem necessidade.
