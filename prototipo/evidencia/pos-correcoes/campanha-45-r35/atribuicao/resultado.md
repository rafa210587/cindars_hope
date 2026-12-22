# Abates entre espécies no andar 79

As duas mortes que separavam as **279 mortes observadas** e os **277 abates registrados para o jogador** na R34 aconteceram na incursão 188. A terceira entrada no andar 79 gerou uma disputa entre Mindbound Thrall e Drow Arcane Adept, com a semente 1.492.271.417.

| Criatura morta | Instância | Tempo ativo no fim da janela | Abates, XP e ouro antes e depois |
|---|---|---:|---|
| Drow Arcane Adept | 188-79-e5 | 40min44,180s | 9.025 abates, 14.969 XP, 224.628 moedas |
| Mindbound Thrall | 188-79-e53 | 40min54,383s | 9.025 abates, 14.969 XP, 224.628 moedas |

A equipe reconstituiu a seleção das espécies no Chromium a partir do save da R34 anterior à descida. Para isolar o golpe fatal, cada caso usou uma cópia separada com dois rivais adjacentes, a vítima com um PV e o jogador fora do alcance. As duas mortes conservaram o ouro, a experiência, os itens da mochila e as entregas. Nenhuma sorteou material para o baú. Na campanha original, o observador registrava a identidade da vítima. O ID individual de quem desferiu o golpe só foi registrado na reprodução controlada.

No controle positivo, o protagonista deu o golpe final no mesmo Adept e ganhou **402 XP**, passando do nível 74 ao 75. A mochila cheia encaminhou um couro e duas fibras para as entregas. O mesmo teste verificou o registro e a persistência da autoria das mortes por rivais. Foi um ensaio controlado em Chromium, fora do relógio da campanha.

O combate agora guarda no snapshot quem matou o rival. O sumário remove essas mortes da distribuição de duelos quando recebe a atribuição do registro ou do snapshot. Reclassificando os dois eventos antigos, a R34 fica com **107 duelos elegíveis**, mediana de **9,162 s** e percentil 90 de **21,762 s**. Os jogos salvos anteriormente continuam legíveis. O registro original da R34 foi preservado, e `chromium.json` documenta a reconciliação.
