# Estudo visual do Gurd

A câmera do protótipo mostra cinco desenhos na mesma passada. A posição central é a do jogador. As outras quatro são cópias laterais da pose com figurinos distintos. O teste troca a captura individual de oclusão da cidade e da mina por pintura direta no canvas para caberem os cinco corpos. A câmera e o cenário continuam em Mundo. As mudanças são locais ao navegador de teste.

A usa cabeça e corpo desenhados para a grade da Oficina. B combina a cabeça e o torso do atlas de caminhada do Gurd com os membros de A. C adapta esse mesmo atlas ao corpo articulado com os membros do elenco. O último herói é um estudo de acabamento em pixel art mais detalhado.

Na raiz, com Node, Chrome ou Edge e FFmpeg em Library/revisao-codecs/imageio_ffmpeg/binaries, execute

```powershell
node prototipo/testes/auditar-articulados.cjs
node prototipo/testes/estilos-gurd/capturar.cjs andar
node prototipo/testes/estilos-gurd/capturar.cjs trabalho
node prototipo/testes/estilos-gurd/capturar.cjs luta
node prototipo/testes/estilos-gurd/montar.cjs andar trabalho luta
```

A montagem verifica 160 quadros contínuos em oito direções na fazenda, 144 quadros com picareta e 272 de golpes em quatro direções na mina com mundo 713, andar 20. Confere sincronismo e coordenadas. Os vídeos a 20 fps desaceleram a passada para revisão. Picareta e golpes usam poses programadas sem dano, IA ou coleta. Os resultados ficam em prototipo/historico/npcs/estilos-gurd. Nenhum desenho é registrado no jogo por padrão.
