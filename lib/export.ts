import { cost, type State } from './model';

const csvCell = (value: string | number) => {
  const text = String(value);
  return /[";\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
const reais = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');

/**
 * Price history as a pt-BR spreadsheet CSV (semicolon separator, decimal
 * comma), one row per recorded sample across every product and store.
 */
export function historyCsv(state: State): string {
  const rows = [
    'produto;loja;coletado_em;preco;frete;custo_comparado;disponivel;meta;meta_com_frete',
  ];
  for (const product of state.products)
    for (const offer of product.offers)
      for (const sample of offer.history) {
        const compared = cost(sample, product.includeShipping);
        rows.push(
          [
            csvCell(product.name),
            csvCell(offer.store),
            sample.at,
            reais(sample.price),
            sample.shipping === null ? '' : reais(sample.shipping),
            compared === null ? '' : reais(compared),
            sample.available ? 'sim' : 'nao',
            reais(product.target),
            product.includeShipping ? 'sim' : 'nao',
          ].join(';'),
        );
      }
  return rows.join('\n') + '\n';
}

/** Full state backup as JSON, with an explicit format marker and version. */
export function backupJson(state: State, exportedAt = new Date()): string {
  return (
    JSON.stringify(
      { format: 'pricewatch-backup', version: 1, exportedAt: exportedAt.toISOString(), state },
      null,
      2,
    ) + '\n'
  );
}
