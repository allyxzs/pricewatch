/**
 * Runs `fn` over `items` with at most `limit` in flight, preserving order of
 * completion handling to the caller. A slow store no longer serializes the
 * whole scan, and the limit keeps the collector polite.
 */
export async function mapPool<T>(
  items: T[],
  limit: number,
  fn: (item: T) => Promise<void>,
): Promise<void> {
  let next = 0;
  const workers = Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, async () => {
    while (next < items.length) {
      const item = items[next++];
      await fn(item);
    }
  });
  await Promise.all(workers);
}
