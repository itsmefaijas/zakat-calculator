(function () {
  'use strict';
  var Z = window.Zakat, $ = function (id) { return document.getElementById(id); }, KEY = 'zakat-v1';
  var ids = ['cur', 'unit', 'goldPrice', 'silverPrice', 'nisabBasis', 'weights', 'cash', 'bank', 'goldGrams', 'goldKarat', 'silverGrams', 'investments', 'inventory', 'receivables', 'otherAssets', 'debts', 'hawl'];
  var clearable = ['cash', 'bank', 'goldGrams', 'silverGrams', 'investments', 'inventory', 'receivables', 'otherAssets', 'debts'];
  var s = {};
  try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); ids.forEach(function (k) { if (s[k] != null) $(k).value = s[k]; }); } catch (e) {}
  if ($('cur').selectedIndex < 0) $('cur').value = 'AED'; // the rupee is no longer offered: saved values open in AED
  var gold = Array.isArray(s.goldItems) ? s.goldItems : [], pays = Array.isArray(s.payments) ? s.payments : [], last = null;
  function dec() { return Number($('cur').selectedOptions[0].dataset.d); }
  function money(v) { var d = dec(); return ($('cur').value === 'OMR' ? 'RO' : $('cur').value) + ' ' + Number(v).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; }
  function save() { var st = { goldItems: gold, payments: pays }; ids.forEach(function (k) { st[k] = $(k).value; }); try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  function drawGold() {
    var box = $('goldItems'); box.textContent = '';
    gold.forEach(function (g, i) {
      var row = el('div', null, 'gold-item'), w = el('input'), k = el('select'), x = el('button', 'Remove');
      w.type = 'number'; w.min = '0'; w.step = 'any'; w.placeholder = 'grams'; w.value = g.grams; w.setAttribute('aria-label', 'Gold piece ' + (i + 1) + ' grams');
      ['24', '22', '21', '18'].forEach(function (c) { var o = el('option', c + 'k'); o.value = c; if (String(g.karat) === c) o.selected = true; k.appendChild(o); });
      k.setAttribute('aria-label', 'Gold piece ' + (i + 1) + ' karat'); x.type = 'button';
      w.addEventListener('input', function () { g.grams = w.value; render(); });
      k.addEventListener('change', function () { g.karat = Number(k.value); render(); });
      x.addEventListener('click', function () { gold.splice(i, 1); drawGold(); render(); });
      row.appendChild(w); row.appendChild(k); row.appendChild(x); box.appendChild(row);
    });
  }

  function drawPays() {
    var tb = $('payments'); tb.textContent = '';
    pays.forEach(function (p, i) {
      var tr = el('tr'), x = el('button', 'Remove'), td = el('td'); x.type = 'button';
      x.addEventListener('click', function () { pays.splice(i, 1); drawPays(); render(); });
      tr.appendChild(el('td', p.date || '')); tr.appendChild(el('td', p.to || '')); tr.appendChild(el('td', money(p.amount), 'num')); td.appendChild(x); tr.appendChild(td); tb.appendChild(tr);
    });
  }

  function render() {
    save();
    var a = {}; ids.forEach(function (k) { a[k] = $(k).value; });
    a.decimals = dec(); a.goldKarat = Number(a.goldKarat); a.goldItems = gold;
    a.goldPrice = Z.perGram(a.goldPrice, a.unit); a.silverPrice = Z.perGram(a.silverPrice, a.unit);
    var r = last = Z.calculate(a);
    if (!r.priced) { $('status').textContent = 'Enter today\'s ' + r.basis + ' price to check the nisab.'; $('zakat').textContent = ''; }
    else if (r.due) { $('status').textContent = 'Your net wealth is above the nisab, so zakat is due.'; $('zakat').textContent = money(r.zakat); $('zakat').className = 'big due'; }
    else { $('status').textContent = 'Your net wealth is below the nisab, so no zakat is due on it.'; $('zakat').textContent = money(0); $('zakat').className = 'big'; }
    var other = r.basis === 'gold' ? 'silver' : 'gold';
    $('otherNote').textContent = r.otherNisab > 0 ? 'For comparison, the ' + other + ' nisab today is ' + money(r.otherNisab) + '.' : '';
    var rows = [['Gold value', r.goldValue], ['Silver value', r.silverValue], ['Total zakatable assets', r.assets], ['Net after debts', r.net], ['Nisab (' + r.basis + ')', r.nisab], ['Zakat (2.5%)', r.zakat]];
    var tb = $('breakdown'); tb.textContent = '';
    rows.forEach(function (x) { var tr = el('tr'); tr.appendChild(el('td', x[0])); tr.appendChild(el('td', money(x[1]), 'num')); tb.appendChild(tr); });
    var left = Z.remaining(r.zakat, pays, dec());
    $('payStatus').textContent = pays.length ? 'Given ' + money(left.paid) + ' of ' + money(r.zakat) + '. ' + (left.left > 0 ? money(left.left) + ' still to give.' : 'All given.') : 'No payments added yet.';
    var nd = Z.nextDue($('hawl').value);
    $('nextDate').textContent = nd ? 'Next zakat date: about ' + nd + '.' : 'Pick a date to see your next zakat date.';
    $('ics').disabled = !nd;
  }

  function download(name, text, type) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type })); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  }
  function flash(btn, t) { var o = btn.textContent; btn.textContent = t; setTimeout(function () { btn.textContent = o; }, 1500); }

  ids.forEach(function (k) { $(k).addEventListener('input', render); $(k).addEventListener('change', render); });
  $('addGold').addEventListener('click', function () { gold.push({ grams: '', karat: 22 }); drawGold(); render(); });
  $('addPay').addEventListener('click', function () {
    var amt = Number($('payAmt').value); if (!(amt > 0)) { $('payAmt').focus(); return; }
    pays.push({ to: $('payTo').value.trim(), amount: amt, date: $('payDate').value || new Date().toISOString().slice(0, 10) });
    $('payTo').value = ''; $('payAmt').value = ''; drawPays(); render();
  });
  $('payCsv').addEventListener('click', function () {
    var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
    download('zakat-given.csv', ['Date,To,Amount'].concat(pays.map(function (p) { return [q(p.date), q(p.to), p.amount].join(','); })).join('\n') + '\n', 'text/csv');
  });
  $('ics').addEventListener('click', function () { var nd = Z.nextDue($('hawl').value); if (nd) download('zakat-date.ics', Z.reminder(nd), 'text/calendar'); });
  $('copy').addEventListener('click', function () {
    var r = last, lines = ['Zakat summary', 'Total zakatable assets: ' + money(r.assets), 'Net after debts: ' + money(r.net), 'Nisab (' + r.basis + '): ' + money(r.nisab), 'Zakat due: ' + money(r.zakat)];
    var b = $('copy'); if (navigator.clipboard) navigator.clipboard.writeText(lines.join('\n')).then(function () { flash(b, 'Copied'); }, function () { flash(b, 'Copy failed'); });
  });
  $('reset').addEventListener('click', function () { clearable.forEach(function (k) { $(k).value = ''; }); gold = []; drawGold(); render(); });
  drawGold(); drawPays(); render();
})();
