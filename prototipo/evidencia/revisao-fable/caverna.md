# Revisão Fable · caverna

# Revisão independente: caverna do protótipo browser

Revisão estática dos trechos e capturas anexos. Não executei o protótipo nem os testes, e as capturas podem anteceder o código atual.

## 1. Chegada ao andar sem zona segura (alta)
- **Observado:** em `cave-1280.webp` e `cave-412.webp` ("primeiro encontro"), o Blackroot Sprout está sobreposto ao jogador, já com ataque em preparo e Vida 99.
- **Evidência:** `go()` fixa `s.x=.50; s.y=.60` para descer, subir e marcos. Os veios evitam esse ponto (raio 38 em `orePositions`), mas os inimigos só passam por `caveFloor.clear`. A graça é de 1,5 s.
- **Reproduzir:** "Ir direto para → Caverna · primeiro encontro", várias vezes; descer e subir.
- **Aceite:** nenhum inimigo dentro do alcance de ataque na chegada; subir chega junto à escada de descida e vice-versa.

## 2. Área de acerto maior que a área desenhada (alta, hipótese)
- **Observado:** o anel vermelho sob o jogador tem cerca de 20 px de raio no mapa.
- **Evidência:** o golpe acerta se `dist(impact,s)<=.075` (`.11` para `kind===9`). Se o `dist` de `aventura.js` for normalizado sem W/H, isso vale ~115 px na horizontal e ~77 px na vertical. `CombateAnimado` e esse `dist` não foram anexados.
- **Reproduzir:** durante o preparo, afastar-se 40 px, depois 90 px, em cada eixo, e anotar o dano.
- **Aceite:** o contorno desenhado coincide com a área de acerto, com o mesmo raio nos dois eixos.

## 3. Rótulo e ação divergentes no centro (média)
- **Observado:** a captura mostra "Preparar combate" sobre o jogador enquanto o aviso E diz "Blackroot Sprout".
- **Evidência:** `hotspots()` remove só `mine` e `corpse`, então o ponto fixo `battle` (.50,.60) permanece. Em `frame`, a seleção compara apenas `area`, e os inimigos também usam `battle`. `nearest()` prioriza o inimigo, mas `hit()` não, então o clique pode abrir o menu em vez de atacar.
- **Reproduzir:** no ponto de chegada com inimigo a menos de 42 px, comparar E e clique.
- **Aceite:** rótulo, aviso e ação apontam para o mesmo alvo por teclado e por mouse.

## 4. Mineração não vinculada ao veio tocado (média)
- **Observado:** `activate()` chama `api.open(area)` e descarta `p.node`.
- **Evidência:** o menu `mine` lista todos os veios do andar, mais o baú, e `case 'mine'` não aparece conferindo distância. Esgotar um veio remoto também remove seu bloqueio (`remaining>0` em `oreAt`).
- **Reproduzir:** abrir o menu num veio e minerar outro, distante.
- **Aceite:** só o veio adjacente é minerável; ação à distância é recusada com motivo e sem gastar vigor.

## 5. Sobreposição do HUD em 412 px (média)
- **Observado:** em `cave-412.webp`, o aviso de combate cobre Vida/Vigor/Mana e corta o aviso E ("…out"). A barra inferior tem rolagem horizontal.
- **Evidência:** o texto expõe um identificador interno: "Normal (atk_whip)".
- **Reproduzir:** janela de 412 px, aguardar um preparo de ataque.
- **Aceite:** vitais e aviso E ficam legíveis durante os avisos, com nome de ataque em português.

## Verificação que faltou
Falta um teste de propriedade sobre seeds × andares (1, 5, 26, 100, 101), em `node --test`:
- `Mundo.path` não vazio da chegada até descida, subida, `>farm`, altar e cada veio.
- Nenhum inimigo dentro do raio de ataque do ponto de chegada.
- Sair, salvar, carregar e reentrar preserva `nodes`, `enemies` e `layout`.

O primeiro item tem motivo concreto: veios vizinhos deixam vãos de 2–3 px, e a malha de navegação tem passo de ~14 px. O clique pode ficar sem rota onde o teclado passa.

Há um caso extra para o mesmo teste: `surface` não limpa `a.charge` como `go()` faz. Vale conferir se a pose de carga segue para a fazenda.
