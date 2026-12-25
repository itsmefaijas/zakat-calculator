const test = require('node:test');
const assert = require('node:assert/strict');
const Z = require('../zakat.js');

test('above silver nisab', () => {
  const r = Z.calculate({ cash: 2000, bank: 3000, debts: 1000, goldPrice: 30, silverPrice: 0.4, decimals: 3 });
  assert.equal(r.nisab, 238); assert.equal(r.net, 4000); assert.ok(r.due); assert.equal(r.zakat, 100);
});

test('gold basis and karat', () => {
  const r = Z.calculate({ goldGrams: 100, goldKarat: 22, goldPrice: 300, nisabBasis: 'gold' });
  assert.equal(r.goldValue, 27500); assert.equal(r.nisab, 25500); assert.ok(r.due); assert.equal(r.zakat, 687.5);
  const r2 = Z.calculate({ goldGrams: 90, goldKarat: 18, goldPrice: 300, nisabBasis: 'gold' });
  assert.ok(!r2.due); assert.equal(r2.zakat, 0);
});

test('classic weights, debts, missing prices', () => {
  assert.equal(Z.calculate({ silverPrice: 1, weights: 'classic' }).nisab, 612.36);
  assert.equal(Z.calculate({ cash: 100, debts: 500, silverPrice: 1 }).net, 0);
  const r = Z.calculate({ cash: 99999 });
  assert.ok(!r.priced); assert.ok(!r.due);
});
