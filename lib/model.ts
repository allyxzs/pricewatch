export type Kind = 'headphones' | 'console' | 'coffee' | 'phone' | 'monitor' | 'generic';
export type Sample = { at: string; price: number; shipping: number | null; available: boolean };
export type Offer = {
  id: string;
  store: string;
  url: string;
  price: number;
  shipping: number | null;
  available: boolean;
  checkedAt: string | null;
  error: string | null;
  history: Sample[];
};
export type Product = {
  id: string;
  name: string;
  kind: Kind;
  target: number;
  includeShipping: boolean;
  paused: boolean;
  offers: Offer[];
};
export type Settings = {
  email: string;
  emailEnabled: boolean;
  telegramChatId: string;
  telegramEnabled: boolean;
};
export type Alert = {
  id: string;
  productId: string;
  name: string;
  price: number;
  at: string;
  channel: string;
  status: string;
};
export type State = { products: Product[]; settings: Settings; alerts: Alert[] };
export const money = (cents: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(cents / 100);
export function cost(
  offer: Pick<Offer, 'price' | 'shipping'>,
  includeShipping: boolean,
): number | null {
  return includeShipping
    ? offer.shipping === null
      ? null
      : offer.price + offer.shipping
    : offer.price;
}
export const FRESH_MS = 7 * 60 * 60 * 1000;
/** Small tolerance for clock differences between the database and this process. */
export const CLOCK_SKEW_MS = 5 * 60 * 1000;
/**
 * A quote is fresh only inside a bounded window. A future-dated check (clock
 * skew beyond the tolerance, restored backup, bad import) must never count as
 * "just collected" forever.
 */
export function isFresh(checkedAt: string | null, now = Date.now()): boolean {
  if (!checkedAt) return false;
  const age = now - Date.parse(checkedAt);
  return Number.isFinite(age) && age >= -CLOCK_SKEW_MS && age <= FRESH_MS;
}
/** An offer that may participate in comparisons and alert decisions. */
export function offerUsable(p: Product, o: Offer, now = Date.now()): boolean {
  return (
    o.available && !o.error && isFresh(o.checkedAt, now) && cost(o, p.includeShipping) !== null
  );
}
export function bestOffer(p: Product, now = Date.now()): Offer | undefined {
  return p.offers
    .filter((o) => offerUsable(p, o, now))
    .sort((a, b) => cost(a, p.includeShipping)! - cost(b, p.includeShipping)!)[0];
}
export function status(
  p: Product,
  now = Date.now(),
): 'hit' | 'near' | 'above' | 'paused' | 'unknown' {
  if (p.paused) return 'paused';
  const offer = bestOffer(p, now);
  if (!offer) return 'unknown';
  const value = cost(offer, p.includeShipping)!;
  return value <= p.target ? 'hit' : value <= p.target * 1.1 ? 'near' : 'above';
}
export const statusLabels = {
  hit: 'Meta atingida',
  near: 'Quase lá',
  above: 'Acompanhando',
  paused: 'Pausado',
  unknown: 'Sem preço válido',
};
/**
 * Parses a pt-BR amount into integer cents. Accepts "1.500,00", "1500,00",
 * "1500.00" and grouped thousands without cents ("1.500" = R$ 1.500,00,
 * because in pt-BR the dot groups thousands and the comma is the decimal
 * separator). Ambiguous three-decimal input such as "1,999" is rejected.
 */
export function cents(input: string): number {
  const raw = input.trim().replace(/^R\$\s*/, '');
  let normalized: string;
  if (raw.includes(',')) normalized = raw.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(raw)) normalized = raw.replace(/\./g, '');
  else normalized = raw;
  if (!/^\d+(\.\d{1,2})?$/.test(normalized))
    throw new Error('Informe um valor válido, como 1.500,00.');
  const value = Math.round(Number(normalized) * 100);
  if (!Number.isSafeInteger(value) || value <= 0 || value > 100_000_000)
    throw new Error('O valor deve estar entre R$ 0,01 e R$ 1.000.000,00.');
  return value;
}
/** Shipping accepts an explicit zero ("0", "0,00") meaning free shipping. */
export function shippingCents(input: string): number {
  const raw = input.trim().replace(/^R\$\s*/, '');
  if (/^0([.,]0{1,2})?$/.test(raw)) return 0;
  const value = cents(input);
  if (value > 10_000_000) throw new Error('O frete deve ser de no máximo R$ 100.000,00.');
  return value;
}
/** Accent- and case-insensitive text for searching the wishlist. */
export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
export type HistoryStats = {
  samples: number;
  min: number;
  minAt: string;
  max: number;
  median: number;
  /** Current best usable cost, when there is one. */
  current: number | null;
  /** Percent the current cost sits below the historical median (negative = above). */
  belowMedianPct: number | null;
  /** True when the current cost matches or beats every recorded sample. */
  recordLow: boolean;
  firstAt: string;
  lastAt: string;
};
/**
 * Statistics over the recorded history (available samples with a known cost,
 * never future-dated). Helps tell a real drop from an inflated "discount":
 * compare the current price with the median actually observed.
 */
export function historyStats(p: Product, now = Date.now()): HistoryStats | null {
  const points: { at: number; value: number }[] = [];
  for (const offer of p.offers)
    for (const sample of offer.history) {
      const at = Date.parse(sample.at);
      const value = sample.available ? cost(sample, p.includeShipping) : null;
      if (value !== null && Number.isFinite(at) && at <= now + CLOCK_SKEW_MS)
        points.push({ at, value });
    }
  if (!points.length) return null;
  points.sort((a, b) => a.at - b.at);
  const values = points.map((point) => point.value).sort((a, b) => a - b);
  const mid = Math.floor(values.length / 2);
  const median = values.length % 2 ? values[mid] : Math.round((values[mid - 1] + values[mid]) / 2);
  const minPoint = points.reduce((best, point) => (point.value < best.value ? point : best));
  const best = bestOffer(p, now);
  const current = best ? cost(best, p.includeShipping) : null;
  return {
    samples: points.length,
    min: values[0],
    minAt: new Date(minPoint.at).toISOString(),
    max: values[values.length - 1],
    median,
    current,
    belowMedianPct: current !== null && median > 0 ? ((median - current) / median) * 100 : null,
    recordLow: current !== null && current <= values[0],
    firstAt: new Date(points[0].at).toISOString(),
    lastAt: new Date(points[points.length - 1].at).toISOString(),
  };
}
