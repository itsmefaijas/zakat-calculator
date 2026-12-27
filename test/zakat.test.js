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

test('several gold items of different karats', () => {
  const r = Z.calculate({ goldItems: [{ grams: 10, karat: 22 }, { grams: 12, karat: 18 }, { grams: 'x', karat: 24 }], goldPrice: 24, decimals: 2 });
  assert.equal(r.goldValue, 10 * 22 / 24 * 24 + 12 * 18 / 24 * 24);
});

test('other nisab is shown, price units convert', () => {
  const r = Z.calculate({ goldPrice: 30, silverPrice: 0.4, decimals: 3 });
  assert.equal(r.nisab, 238); assert.equal(r.otherNisab, 2550);
  assert.equal(Z.perGram(311.035, 'ounce'), 10);
  assert.ok(Math.abs(Z.perGram(116.638, 'tola') - 10) < 1e-9);
});

test('next zakat date, payments and reminder', () => {
  assert.equal(Z.nextDue('2027-01-01'), '2027-12-21');
  assert.equal(Z.nextDue('bad'), null);
  assert.deepEqual(Z.remaining(100, [{ amount: 30 }, { amount: '20.5' }, { amount: -5 }], 3), { paid: 50.5, left: 49.5 });
  assert.ok(Z.reminder('2027-12-21').includes('DTSTART;VALUE=DATE:20271221'));
});
