# Contato e oclusão

Para espada e escudo, rode `node prototipo/testes/auditar-articulados.cjs` e confira os dois extremos da marcha de perfil. Para sacar e guardar, acompanhe a mesma peça desde o suporte até o punho e na volta. Pause antes e depois da transferência, inclusive ao interromper a ação. Confira duplicação, perda de contato, ordem de camadas e saltos entre poses. A correia na posição certa ainda pode deixar a lâmina atravessar o rosto. Valide no desenho equipado e repita no destino quando a pose for exportada.

Use piloto-corpo.js para resolver articulações e piloto-tecnicas.js para identificar a família. Confira `HeroiEquipado.geometry` e `ArsenalVisual.impactTime`. O desenho e o teste de contato precisam compartilhar a mesma fase, direção, altura e origem.

- Escudo no antebraço esquerdo anatômico. Calcule a correia em relação ao cotovelo e ao pulso. Varie o tamanho sem deslocar o braço. No perfil distante o tronco oculta parte do escudo. Verifique guarda, repouso, caminhada e dano.
- Espada grande e machado grande usam ambas as mãos. Fixe primeiro o eixo do cabo, defina dois encaixes com distância constante e resolva os cotovelos com solveArm e sharedGrip. Se o braço esticar, aproxime o cabo do tórax. Respeite o bloqueio do escudo também na prévia.
- Adagas ocupam as duas mãos e alternam a liderança. Confira os dois lados em vídeo lento. Na lança mantenha o eixo entre as mãos durante a extensão. No mangual o cabo lidera o movimento e a extremidade segue com atraso.
- Arco pronto ou vindo das costas. A mão de apoio segura a empunhadura e a mão de tração acompanha a corda até o rosto. Projete a flecha do encaixe de saída em arqueiro-corpo.js e arsenal-visual.js. A besta tem recarga própria.
- Para uma arma nova, teste um alvo dentro do alcance e outro imediatamente fora. Compare o primeiro quadro de contato ao primeiro dano. Para projéteis separe soltura, voo e colisão. Confirme que o efeito não acerta antes do projétil.

**Exemplo** — Na diagonal norte, se a espada passa sobre o cabelo junto com o punho, oculte apenas a parte distante da mão conforme a profundidade. Desenhar a arma inteira atrás da cabeça esconde a ponta. Compare também a diagonal oposta e o quadro de recuperação.
