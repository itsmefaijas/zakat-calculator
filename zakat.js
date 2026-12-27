/* Zakat on wealth. Browser: window.Zakat. Node: require('./zakat.js'). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Zakat = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var RATE = 0.025;
  // Nisab weights in grams: common modern values and an older conversion some scholars use
  var NISAB_GRAMS = { modern: { gold: 85, silver: 595 }, classic: { gold: 87.48, silver: 612.36 } };
  var KARAT = { 24: 1, 22: 22 / 24, 21: 21 / 24, 18: 18 / 24 };
  function n(v) { v = Number(v); return isFinite(v) && v > 0 ? v : 0; }
  /**
   * a: {cash, bank, goldGrams, goldKarat, silverGrams, investments, inventory, receivables, otherAssets, debts,
   *     goldPrice (per gram of 24k), silverPrice (per gram), nisabBasis: 'gold'|'silver', weights: 'modern'|'classic', decimals}
   */
  function calculate(a) {
    var w = NISAB_GRAMS[a.weights] || NISAB_GRAMS.modern, d = a.decimals == null ? 2 : a.decimals, f = Math.pow(10, d);
    var purity = KARAT[a.goldKarat] || 1;
    var goldValue = n(a.goldGrams) * purity * n(a.goldPrice), silverValue = n(a.silverGrams) * n(a.silverPrice);
    (a.goldItems || []).forEach(function (it) { goldValue += n(it.grams) * (KARAT[it.karat] || 1) * n(a.goldPrice); });
    var assets = n(a.cash) + n(a.bank) + goldValue + silverValue + n(a.investments) + n(a.inventory) + n(a.receivables) + n(a.otherAssets);
    var net = Math.max(0, assets - n(a.debts));
    var basis = a.nisabBasis === 'gold' ? 'gold' : 'silver';
    var nisab = basis === 'gold' ? w.gold * n(a.goldPrice) : w.silver * n(a.silverPrice);
    var priced = nisab > 0, due = priced && net >= nisab;
    var round = function (x) { return Math.round(x * f) / f; };
    var other = basis === 'gold' ? w.silver * n(a.silverPrice) : w.gold * n(a.goldPrice);
    return { otherNisab: round(other), goldValue: round(goldValue), silverValue: round(silverValue), assets: round(assets), net: round(net), nisab: round(nisab), basis: basis, priced: priced, due: due, zakat: due ? round(net * RATE) : 0 };
  }

  var UNITS = { gram: 1, tola: 11.6638, ounce: 31.1035, kilo: 1000 };
  /** Price per gram from a price per gram, tola, troy ounce or kilo. */
  function perGram(price, unit) { return n(price) / (UNITS[unit] || 1); }

  /** Approximate date one lunar year (354 days) later, for the next zakat date. */
  function nextDue(isoDate, years) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || ''));
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3] + Math.round(354.367 * (years || 1))));
    return d.toISOString().slice(0, 10);
  }

  /** What is left to give after payments: [{ amount }] */
  function remaining(zakat, payments, decimals) {
    var f = Math.pow(10, decimals == null ? 2 : decimals);
    var paid = (payments || []).reduce(function (t, p) { return t + n(p.amount); }, 0);
    return { paid: Math.round(paid * f) / f, left: Math.round(Math.max(0, n(zakat) - paid) * f) / f };
  }

  /** A calendar reminder file for the zakat date. */
  function reminder(isoDate) {
    var d = String(isoDate).replace(/-/g, '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//zakat-calculator//EN', 'BEGIN:VEVENT', 'UID:zakat-' + d + '@zakat-calculator',
      'DTSTAMP:' + d + 'T000000Z', 'DTSTART;VALUE=DATE:' + d, 'SUMMARY:Zakat date: work out zakat',
      'DESCRIPTION:Open the zakat calculator with today\'s gold and silver prices.', 'BEGIN:VALARM', 'TRIGGER:-P3D', 'ACTION:DISPLAY',
      'DESCRIPTION:Zakat date in 3 days', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n') + '\r\n';
  }

  return { RATE: RATE, NISAB_GRAMS: NISAB_GRAMS, KARAT: KARAT, UNITS: UNITS, calculate: calculate, perGram: perGram, nextDue: nextDue, remaining: remaining, reminder: reminder };
});
