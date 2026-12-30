import test from 'node:test';
import assert from 'node:assert/strict';
import { assets, intervals, priceSeries } from './demoData.js';

test('fixture assets have positive finite prices and distinct symbols', () => {
  assert.equal(new Set(assets.map(a => a.symbol)).size, assets.length);
  assert.ok(assets.every(a => Number.isFinite(a.price) && a.price > 0));
});
test('each range produces deterministic, finite sample values', () => {
  for (const [range, count] of Object.entries(intervals)) {
    const series = priceSeries(assets[0], range);
    assert.equal(series.length, count);
    assert.deepEqual(series, priceSeries(assets[0], range));
    assert.ok(series.every(point => Number.isFinite(point.price) && point.price > 0));
  }
});
test('asset selection changes fixture series', () => {
  assert.notDeepEqual(priceSeries(assets[0]), priceSeries(assets[1]));
});
