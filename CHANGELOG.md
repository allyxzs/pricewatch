# Changelog

## 0.2.0 — 2026-12-14

Leitura honesta do histórico e correções medidas.

- Estatísticas por produto: menor/maior preço já visto, mediana do período,
  percentual abaixo da mediana e selo **Menor já visto** no card — para
  comparar com o preço real observado, não com o “de” inflado.
- Histórico de verdade até 90 dias: amostras brutas dos últimos 7 dias mais
  um fechamento diário até 90 dias (antes, 180 amostras horárias cobriam só
  ~7 dias e o gráfico de 90 dias era truncado em silêncio).
- Exportação em **Preferências**: histórico em CSV pt-BR (planilha) e backup
  completo em JSON.
- Busca sem acento, filtros **Acompanhando**/**Sem preço** e ordenação por
  proximidade da meta ou maior queda vs. mediana.
- Correções: cotação com data futura não conta mais como fresca nem dispara
  alerta; meta digitada como `1.500` é aceita (milhar pt-BR); frete `0,00`
  é frete grátis; JSON-LD idêntico repetido não é ambiguidade;
  `LimitedAvailability`/`OnlineOnly` contam como disponíveis e
  `PreOrder`/`BackOrder`/`InStoreOnly` registram amostra sem qualificar;
  parâmetros de campanha (`utm_*`, `gclid`, `ref`, `tag`…) não duplicam
  oferta; token de sessão com segmento extra é recusado; login bem-sucedido
  limpa a janela de tentativas; erro de coleta não é gravado em produto
  pausado no meio da varredura; plural e rótulo “% abaixo da meta” no card.
- Worker coleta até 4 ofertas em paralelo por produto (transação por oferta
  mantida) e as tentativas de entrega viraram constante explícita (5).
- 43 testes unitários (eram 28), 5 fluxos Playwright e novo teste de
  integração do histórico de 90 dias.

## 0.1.0 — 2026-11-24

Primeira versão para uso pessoal.

- Painel responsivo em português e demonstração sem serviços externos.
- Lista de desejos, metas, pausa, filtros, busca local e comparação manual de ofertas.
- Histórico por loja e meta com frete informado opcional.
- PostgreSQL, API autenticada e worker BullMQ.
- Coletor JSON-LD experimental para domínios de quatro lojas brasileiras.
- Caixa de saída para Resend e Telegram, deduplicação e intervalo de 24h.
- Testes de domínio, integração PostgreSQL e navegador.
- README visual, capturas da aplicação, documentação técnica e CI.
