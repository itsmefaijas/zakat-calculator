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
    var assets = n(a.cash) + n(a.bank) + goldValue + silverValue + n(a.investments) + n(a.inventory) + n(a.receivables) + n(a.otherAssets);
    var net = Math.max(0, assets - n(a.debts));
    var basis = a.nisabBasis === 'gold' ? 'gold' : 'silver';
    var nisab = basis === 'gold' ? w.gold * n(a.goldPrice) : w.silver * n(a.silverPrice);
    var priced = nisab > 0, due = priced && net >= nisab;
    var round = function (x) { return Math.round(x * f) / f; };
    return { goldValue: round(goldValue), silverValue: round(silverValue), assets: round(assets), net: round(net), nisab: round(nisab), basis: basis, priced: priced, due: due, zakat: due ? round(net * RATE) : 0 };
  }
  return { RATE: RATE, NISAB_GRAMS: NISAB_GRAMS, KARAT: KARAT, calculate: calculate };
});
