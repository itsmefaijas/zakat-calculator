/* Theme switch and small motion helpers (design system v3). No tracking, nothing is sent. */
(function () {
  var HERO = true, KEY = 'zakat-calculator-theme', DEF = 'auto', root = document.documentElement, mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function pick() { var s = saved() || DEF; if (s === 'auto') s = mq && mq.matches ? 'dark' : 'light'; return s; }
  function apply(t) { root.setAttribute('data-theme', t); var m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', t === 'dark' ? '#060e0a' : '#041b12'); paint(); }
  apply(pick());
  if (mq && mq.addEventListener) mq.addEventListener('change', function () { if (!saved() && DEF === 'auto') apply(pick()); });
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  var btn;
  function label() { var ar = (root.getAttribute('lang') || '').slice(0, 2) === 'ar', dark = root.getAttribute('data-theme') === 'dark'; return dark ? (ar ? 'الوضع الفاتح' : 'Switch to light theme') : (ar ? 'الوضع الداكن' : 'Switch to dark theme'); }
  function paint() { if (!btn) return; var dark = root.getAttribute('data-theme') === 'dark'; btn.innerHTML = dark ? SUN : MOON; btn.setAttribute('aria-label', label()); btn.title = label(); }
  function toggle(ev) {
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(KEY, next); } catch (e) { /* storage off */ }
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduce) { apply(next); return; }
    var x = ev && ev.clientX || innerWidth - 40, y = ev && ev.clientY || 30, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = document.startViewTransition(function () { apply(next); });
    vt.ready.then(function () { root.animate({ clipPath: ['circle(0 at ' + x + 'px ' + y + 'px)', 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'] }, { duration: 520, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' }); }).catch(function () {});
  }
  function ready() {
    var top = document.querySelector('.top') || document.querySelector('header');
    if (top && !top.querySelector('.theme-toggle')) {
      btn = document.createElement('button'); btn.type = 'button'; btn.className = 'theme-toggle'; btn.addEventListener('click', toggle);
      var tools = top.querySelector('.top-tools');
      if (!tools) { tools = document.createElement('div'); tools.className = 'top-tools'; var kids = [].slice.call(top.children).filter(function (el) { return /^(BUTTON|SELECT|A|NAV|LABEL)$/.test(el.tagName) || (el.tagName === 'DIV' && el.querySelector('button,select,a')); }); kids.forEach(function (k) { tools.appendChild(k); }); top.appendChild(tools); }
      tools.insertBefore(btn, tools.firstChild); paint();
      new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ['lang'] });
      var onScroll = function () { top.classList.toggle('is-scrolled', scrollY > 8); }; addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    var h1 = document.querySelector('.top h1'), main = document.querySelector('main');
    if (HERO && h1 && main && !document.querySelector('.pg-hero')) {
      var hero = document.createElement('div'); hero.className = 'pg-hero'; hero.setAttribute('aria-hidden', 'true');
      var ti = document.createElement('div'); ti.className = 'pg-hero-title'; hero.appendChild(ti);
      if (main.className) { hero.className += ' pg-hero-out'; main.parentNode.insertBefore(hero, main); } else main.insertBefore(hero, main.firstChild);
      var sync = function () { ti.textContent = h1.textContent.trim(); }; sync();
      new MutationObserver(sync).observe(h1, { childList: true, characterData: true, subtree: true });
    }
    [].forEach.call(document.querySelectorAll('.total'), function (el) {
      new MutationObserver(function () { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }).observe(el, { childList: true, characterData: true, subtree: true });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
