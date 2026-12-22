# Reconciliação do ouro na rodada 2

O saldo inicial de **32 moedas** veio do save orgânico da R1. O save final da R2 tem **78 moedas**. O diário da R2 contém 1.709 registros, dos quais 1.697 incluem saldo. Todas as 264 variações entre saldos consecutivos foram reconciliadas. O saldo líquido da rodada foi **+46**. [Livro-caixa por linha do diário](livro-caixa-r2.json)

| Movimento | No parecer do Fable | No diário completo | Diferença |
|---|---:|---:|---:|
| Vendas de mercadorias | +1.549 | +1.630 | +81 |
| Flechas e sementes | −1.150 | −1.250 | −100 |
| Compra do arco e da adaga | 0 | −145 | −145 |
| Sete visitas para reparo | 0 | −110 | −110 |
| Quatro magias aprendidas | 0 | −100 | −100 |
| Resgate do corpo anterior | 0 | +21 | +21 |
| **Saldo líquido** | **+399** | **+46** | **−353** |

O recorte de vendas tinha 178 transações. O diário contém 187. Em cinco das 62 compras de flechas, a mensagem mais recente já anunciava que o personagem havia equipado o arco. O saldo registrou o débito de 20 moedas em cada uma. As armas custaram 55 e 90. Os débitos por visita de reparo foram 35, 17, 22, 9, 9, 9 e 9. A automação reparou os equipamentos disponíveis na mesma visita, por isso esses sete débitos são totais por visita.

Na linha 85 do diário, o personagem recuperou as 71 moedas que já estavam no corpo salvo na R1, com taxa de 50. O saldo passou de 185 para 206. A diferença de 353 fica integralmente explicada pelos movimentos acima. O saldo entre dois registros é uma medida líquida, assim eventos que se anulassem entre amostras não seriam detectáveis por esta análise. [Diário original](eventos.jsonl) · [Save inicial](../campanha-45/partida-final.json) · [Save final](partida-final.json)
