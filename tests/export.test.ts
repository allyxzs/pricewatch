import { test } from 'node:test';
import assert from 'node:assert/strict';
import { demoState } from '../lib/demo';
import { historyCsv, backupJson } from '../lib/export';
import { mapPool } from '../worker/pool';
import { deliveryStateAfterFailure, MAX_DELIVERY_ATTEMPTS } from '../worker/notify';

test('history CSV is a pt-BR spreadsheet with one row per sample', () => {
  const state = demoState();
  const csv = historyCsv(state);
  const lines = csv.trimEnd().split('\n');
  const samples = state.products.reduce(
    (sum, p) => sum + p.offers.reduce((n, o) => n + o.history.length, 0),
    0,
  );
  assert.equal(lines.length, samples + 1);
  assert.ok(lines[0].startsWith('produto;loja;coletado_em;preco;frete;'));
  assert.match(lines[1], /Sony WH-1000XM5;Amazon;[^;]+;\d+,\d{2};0,00;/);
});

test('history CSV quotes names containing separators', () => {
  const state = demoState();
  state.products[0].name = 'Produto; "especial"';
  assert.ok(historyCsv(state).includes('"Produto; ""especial"""'));
});

test('backup JSON carries a format marker and the full state', () => {
  const state = demoState();
  const parsed = JSON.parse(backupJson(state, new Date('2026-12-14T12:00:00Z')));
  assert.equal(parsed.format, 'pricewatch-backup');
  assert.equal(parsed.version, 1);
  assert.equal(parsed.exportedAt, '2026-12-14T12:00:00.000Z');
  assert.equal(parsed.state.products.length, state.products.length);
});

test('mapPool bounds concurrency and visits every item', async () => {
  let active = 0;
  let peak = 0;
  const seen: number[] = [];
  await mapPool([1, 2, 3, 4, 5, 6, 7, 8], 3, async (item) => {
    active++;
    peak = Math.max(peak, active);
    await new Promise((resolve) => setTimeout(resolve, 5));
    seen.push(item);
    active--;
  });
  assert.equal(peak, 3);
  assert.deepEqual(
    seen.sort((a, b) => a - b),
    [1, 2, 3, 4, 5, 6, 7, 8],
  );
  await mapPool([], 4, async () => assert.fail('must not run'));
});

test('delivery attempts are explicit and telegram never auto-retries', () => {
  assert.equal(MAX_DELIVERY_ATTEMPTS, 5);
  assert.equal(deliveryStateAfterFailure('email', 0), 'pending');
  assert.equal(deliveryStateAfterFailure('email', 3), 'pending');
  assert.equal(deliveryStateAfterFailure('email', 4), 'failed');
  assert.equal(deliveryStateAfterFailure('telegram', 0), 'uncertain');
});
