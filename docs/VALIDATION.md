# Validação da versão 0.2.0

Verificada em 14 de dezembro de 2026 (a 0.1.0, em 24 de novembro de 2026).

| Verificação                                        | Resultado                                                                                            |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| TypeScript em modo estrito                         | Aprovado                                                                                             |
| Build de produção Next.js                          | Aprovada                                                                                             |
| Formatação Prettier                                | Aprovada                                                                                             |
| Testes unitários                                   | 43 aprovados                                                                                         |
| Integração PostgreSQL e API HTTP                   | 13 casos; SQL do histórico verificado em PostgreSQL WASM (PGlite) nesta rodada, suíte completa na CI |
| Fluxos de navegador Chromium                       | 5 aprovados                                                                                          |
| Erros de execução do navegador durante as capturas | Nenhum observado                                                                                     |

## Cobertura exercitada

- Limites de preço inclusivos, centavos, frete e preços antigos.
- Repetição de ofertas abaixo da meta, rearme e intervalo de 24h.
- Disponibilidade, moedas e parsing de JSON-LD não ambíguo.
- Hosts permitidos e classificação de endereços de rede.
- Sessões assinadas, origem, login/logout e cookie HttpOnly.
- CRUD HTTP, limites do corpo, validação de preferências e URLs duplicadas.
- Oito avaliações concorrentes gerando apenas um evento por canal.
- Repetição de envio de e-mail com chave estável e incerteza no Telegram.
- Cancelamento de alertas pendentes e exclusão em cascata.
- Cadastro, edição, simulação, persistência local, pausa e remoção pela interface.
- Filtros, busca, adição de ofertas, preferências e navegação móvel sem overflow horizontal.
- Frete desconhecido impedindo alerta de preço total também na demonstração.
- Cotação futura recusada, milhar pt-BR sem centavos, frete `0,00`, JSON-LD repetido, disponibilidades schema.org e normalização de parâmetros de campanha.
- Estatísticas de histórico (menor/maior/mediana/recorde), busca sem acento, exportação CSV/JSON, pool de coleta com concorrência limitada e tentativas de entrega explícitas.
- Histórico de 90 dias: 180 amostras horárias cobriam ~7,5 dias; a consulta nova serviu 251 pontos cobrindo ~89 dias no PostgreSQL WASM de verificação.

## Limites da validação

Na rodada 0.2.0 não havia PostgreSQL/Docker no executor: a consulta de histórico foi verificada contra o schema real em PostgreSQL WASM (PGlite) com 90 dias de amostras horárias, e a suíte de integração completa (incluindo o novo caso de 90 dias) roda na CI com PostgreSQL 17. O navegador foi Chromium headless sobre a build de produção em modo demonstração. As capturas presentes no README vieram dessa aplicação em execução.

Os provedores de envio foram substituídos por respostas controladas. Nenhum e-mail ou Telegram real foi enviado. Não houve coleta validada em páginas comerciais reais nem execução da agenda contra um Redis real. Esses caminhos requerem validação operacional com a infraestrutura e as páginas escolhidas pelo proprietário.

As capturas demonstram a interface, não atestam ofertas reais ou compatibilidade comercial das lojas. Não foi realizada auditoria externa de segurança ou acessibilidade.
