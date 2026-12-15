# Roteiro de validação

Execute a partir da raiz no PowerShell. Antes de rodar confirme os nomes dos testes, o destino das evidências e as permissões do navegador. Use o runner do projeto e respeite trabalho concorrente.

## Cobertura e regressão

```powershell
node --check prototipo/oficina-bairros.js
node --check prototipo/oficina-interiores.js
node --check prototipo/previa-modular.js
node --test --test-isolation=none prototipo/testes/circulacao-servicos.test.cjs prototipo/testes/mundo.test.cjs prototipo/testes/cidade-componentes.test.cjs
```

Compare as chaves urbanas de InterioresMundo com os endereços de OficinaInteriores.scenes(), excluindo o lar rural pelo índice zero. Verifique unicidade, cômodo de destaque e correspondência entre móveis e controles. O catálogo adicional não inclui as quatro casas urbanas anteriores.

## Navegador

```powershell
$env:PROTO_ARTE_VAALARA='ver'
$env:PROTO_CENA='alquimia,padaria,templo'
node prototipo/testes/navegador.cjs
```

Use os hashes reais separados por vírgula. Para todos os perfis adicionais obtenha o filtro do catálogo.

```powershell
$env:PROTO_CENA = node -e "console.log(require('./prototipo/oficina-bairros').map(p=>p.id).join(','))"
node prototipo/testes/navegador.cjs
```

Para a rodada integral limpe PROTO_CENA no processo de teste. Evite filtros inválidos que executam zero cenas. Confira código de saída, erros do navegador, arquivos atuais e quantidade de cenas. A prévia direta usa prototipo/previa-modular.html#alquimia, por exemplo.

## Inspeção individual

Abra evidencia/referencia-<hash>.png, modular-<hash>.png e base-<hash>.png gerados pelo runner. Confira a atualidade pela execução, revisão e horário. Preserve o quadro inteiro na escala de jogo. Amplie detalhes suspeitos sem suavização. Para material aprovado siga as convenções de evidência da spec e sobrescreva a comparação estável em cada rodada.

| Critério | Condição observável |
|---|---|
| Planta | Todas as áreas aparecem. Nenhuma tábua invade o vazio. A entrada tem soleira e passagem legível. |
| Identidade | A atividade é reconhecível pelas peças. Tecidos e detalhes variam sem ruído repetitivo. |
| Escala | Herói, assento, cama, tampo e portas compartilham a projeção. Cabeças e paredes não se confundem. |
| Camadas | Retire uma peça repetida e depois a categoria. Confira vizinhos, sombras e objetos apoiados. Restaure e mude de cena. |
| Navegação | Seletor e URL correspondem ao endereço. Voltar ao exterior e entrar recuperam o mesmo interior. |
| Movimento | Compare quadros em tempos distintos para cada animação alegada. Confira suporte imóvel e ausência de cintilação no piso. |

Registre uma linha por endereço com hash, evidência, observação concreta, resultado PASS, FAIL ou NOT RUN e pendência. Uma imagem estática não demonstra circulação, animação ou funcionamento de portas. Para movimento do herói e passagem de NPCs use testes próprios no jogo autorizado. Não atribua aprovação do usuário.
