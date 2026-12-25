(function () {
  'use strict';
  var Z = window.Zakat, $ = function (id) { return document.getElementById(id); }, KEY = 'zakat-v1';
  var ids = ['cur', 'goldPrice', 'silverPrice', 'nisabBasis', 'weights', 'cash', 'bank', 'goldGrams', 'goldKarat', 'silverGrams', 'investments', 'inventory', 'receivables', 'otherAssets', 'debts'];
  try { var s = JSON.parse(localStorage.getItem(KEY) || '{}'); ids.forEach(function (k) { if (s[k] != null) $(k).value = s[k]; }); } catch (e) {}
  function dec() { return Number($('cur').selectedOptions[0].dataset.d); }
  function money(v) { var d = dec(); return $('cur').value + ' ' + v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function render() {
    var a = {}, st = {}; ids.forEach(function (k) { a[k] = $(k).value; st[k] = $(k).value; });
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {}
    a.decimals = dec(); a.goldKarat = Number(a.goldKarat);
    var r = Z.calculate(a);
    if (!r.priced) { $('status').textContent = 'Enter today\'s ' + r.basis + ' price to check the nisab.'; $('zakat').textContent = ''; }
    else if (r.due) { $('status').textContent = 'Your net wealth is above the nisab, so zakat is due.'; $('zakat').textContent = money(r.zakat); $('zakat').className = 'big due'; }
    else { $('status').textContent = 'Your net wealth is below the nisab, so no zakat is due on it.'; $('zakat').textContent = money(0); $('zakat').className = 'big'; }
    var rows = [['Gold value', r.goldValue], ['Silver value', r.silverValue], ['Total zakatable assets', r.assets], ['Net after debts', r.net], ['Nisab (' + r.basis + ')', r.nisab], ['Zakat (2.5%)', r.zakat]];
    var tb = $('breakdown'); tb.textContent = '';
    rows.forEach(function (x) { var tr = document.createElement('tr'), a1 = document.createElement('td'), b = document.createElement('td'); a1.textContent = x[0]; b.className = 'num'; b.textContent = money(x[1]); tr.appendChild(a1); tr.appendChild(b); tb.appendChild(tr); });
  }
  ids.forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  $('reset').addEventListener('click', function () { ids.slice(5).forEach(function (k) { if (k !== 'goldKarat') $(k).value = ''; }); render(); });
  render();
})();
