# Vaalara 10 · Estúdio de campanha

Extraia a pasta inteira. Abra editor.html no Chrome ou Edge. No Windows, Vaalara.exe abre o editor e Vaalara.exe --jogar abre a campanha, se o lançador estiver incluído. O executável local não tem assinatura digital. Ele usa o navegador instalado e precisa dos arquivos da pasta.

## Criar um jogo

1. Na aba Projeto, dê um nome ao rascunho. Escolha Catálogos para modificar os registros. Para criar um novo item comum ou receita, duplique um modelo, dê um código próprio e vincule o registro a uma loja ou receita. A mudança fica no rascunho. Exporte o projeto para ter uma cópia fora do navegador.
2. Em Mundo, selecione uma região e arraste uma peça editável ou digite sua posição. Construções rurais iniciais valem para campanhas novas. Endereços e fachadas urbanas fixas preservam as rotas nativas. Confira entrada, saída, interação e oclusão na câmera de jogo. A validação estrutural não garante circulação em todas as configurações.
3. Use Testar edição. Volte pelo navegador para continuar. Jogar campanha abre a versão publicada. As gravações do teste são separadas das publicadas. O atalho Ctrl+Shift+S na campanha abre a gestão de gravações. A aba Gravações abre o mesmo painel. Use exportação e importação de arquivos quando o navegador separar o armazenamento entre páginas, perfis ou pastas. A reserva local não protege contra limpeza do navegador.
4. Use Oficinas para consultar poses, cenários e outros recursos de referência do protótipo. Criação livre abre o editor em grade com modelos independentes da versão 4. Projetos em grade e campanhas nativas têm esquemas diferentes.
5. Para fazer uma campanha independente, exporte o JSON, localize o arquivo no terminal e rode os comandos abaixo na pasta extraída, com Node 24. Use pastas novas. Abra o index.html resultante para jogar.

~~~powershell
node publicar.cjs verificar
node publicar.cjs validar projeto-editado.json
node publicar.cjs derivar projeto-editado.json ../MinhaCampanha
~~~

Use publicar em vez de derivar para manter o ID ao atualizar o mesmo projeto. O novo arquivo de projeto deve pertencer à mesma revisão da base. Crie uma nova pasta para cada publicação. O arquivo exportado contém apenas mudanças e a identidade da base. Compartilhe a pasta publicada completa para distribuir o jogo.

## Alcance

A engine executa os módulos JavaScript e a mídia da versão empacotada do protótipo, incluindo os sistemas de combate, cavernas, companheiros e agricultura. O editor expõe campos de conteúdo validados. Novos tipos de habilidade, algoritmos, modelos de inimigos e alterações estruturais continuam exigindo programação. Uma atualização posterior do protótipo exige uma nova montagem.

Este pacote é independente da Unity. A ponte opcional compara IDs e alguns valores de itens e receitas. Nenhum dado da Unity é alterado. A importação não converte cenas, componentes ou saves C#.
