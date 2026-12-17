# Integração local opcional

Estado inativo. Não há instalação automática, hooks, mudança de roteamento ou comunicação com outras sessões.

## Contrato

O arquivo projeto.json contém versao 10, id estável, base SHA-256, titulo, dados e mundo. A base identifica os caminhos e bytes do protótipo. manifesto.json registra os hashes de origem, os arquivos com adaptações e os hashes publicados. Use verificar para detectar alterações locais. O manifesto não é uma assinatura de procedência.

O carregamento em index.html instala primeiro o isolamento de gravações. DadosNativos.aplicar recebe os catálogos antes de estado.js. MundoNativo.aplicar recebe peças e construções depois de mundo.js e antes de app.js. Para acrescentar um campo, altere o proprietário e seu validador na fonte. Não edite base.js, campanha.js ou os hashes à mão.

- ProjetoNativo.validar(projeto, base, {dados, mundo}) exige estrutura conhecida, IDs válidos e revisão correta.
- DadosNativos.duplicar(base.dados, projeto.dados, grupo, origem, codigo) retorna alterações para itens comuns e receitas. Recusa IDs repetidos.
- MundoNativo.validar(base.mundo, projeto.mundo) verifica referências, posições e lotes. O projeto mantém as rotas e o renderer do protótipo.
- SavesNativos.instalar(id, previa) isola o armazenamento antes de carregar o jogo. A leitura de originais é explícita.
- Vaalara.observar(tipo, fn) devolve a função de cancelamento. Vaalara.publicar(tipo, detalhe) envia eventos locais de extensão. Esses eventos não substituem o dispatch original nem o GameEventBus da Unity.

## Trabalho independente

Parta do mesmo projeto.json e da mesma revisão. Preserve o ancestral. Cada pessoa ou sessão exporta seu próprio JSON. Rode na pasta do pacote com Node 24.

~~~powershell
node publicar.cjs unir projeto.json lado-a.json lado-b.json integrado.json
node publicar.cjs validar integrado.json
node publicar.cjs publicar integrado.json ../Integrado
~~~

Alterações em campos distintos podem ser combinadas. Alteração incompatível no mesmo campo, remoção contra edição e listas em conflito exigem resolução explícita. A ferramenta não faz merge Git. A validação rejeita referências quebradas e não substitui teste da campanha. Faça cópia da gravação antes de mudar de versão.

## Verificação

Confira primeiro o inventário de Módulos, depois o catálogo e os testes existentes. Use um único proprietário por regra. Teste o rascunho sem substituir a campanha publicada. Registre o ID e a revisão, as mudanças, testes e limites. Nenhuma ferramenta aqui autoriza a adoção automática.
