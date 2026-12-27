/* ══════════════════════════════════════════════════════════════════════
   شريط الصفحة — إخفاء / إظهار القائمة الجانبية
   • كمبيوتر / شاشة واسعة: القائمة تتخفي بالكامل وصفحة الاختبار تاخد العرض
     كله، والاختيار بيتحفظ ويتفضل زي ما هو لما يرجع.
   • موبايل: القائمة درج، والزرار بيفتحه ويقفله (الدرج ما بيفضلش مفتوح).
   ملف مستقل — لا يعدّل أي ملف تاني.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var KEY = 'elk_side_hidden';

  function $(id) { return document.getElementById(id); }
  function sidebar() { return $('sidebarNav'); }

  function isDrawer() {
    var s = sidebar();
    if (!s) return false;
    return getComputedStyle(s).position === 'fixed';
  }

  function storedHidden() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function store(v) {
    try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) {}
  }

  function tabTitle() {
    var a = document.querySelector('#sidebarNav .sb-item.sb-active .sb-label');
    return a ? String(a.textContent || '').trim() : '';
  }

  function label() {
    var t = $('elkSideToggleLabel');
    if (t) {
      if (isDrawer()) {
        t.textContent = document.body.classList.contains('elk-nav-open') ? 'إغلاق القائمة' : 'القائمة';
      } else {
        t.textContent = document.body.classList.contains('elk-side-hidden') ? 'إظهار القائمة' : 'إخفاء القائمة';
      }
    }
    var p = $('elkPageBarTitle');
    if (p) p.textContent = tabTitle();
  }

  function drawerCloseBtn() {
    var s = sidebar();
    if (!s) return;
    var b = $('elkDrawerClose');
    if (isDrawer()) {
      if (!b) {
        b = document.createElement('button');
        b.id = 'elkDrawerClose';
        b.type = 'button';
        b.textContent = 'إغلاق القائمة';
        b.addEventListener('click', function () {
          document.body.classList.remove('elk-nav-open');
          label();
        });
        s.insertBefore(b, s.firstChild);
      }
    } else if (b && b.parentNode) {
      b.parentNode.removeChild(b);
    }
  }

  function apply() {
    if (isDrawer()) {
      document.body.classList.remove('elk-side-hidden');
      document.documentElement.classList.remove('elk-side-early');
    } else {
      document.body.classList.toggle('elk-side-hidden', storedHidden());
      document.documentElement.classList.toggle('elk-side-early', storedHidden());
      document.body.classList.remove('elk-nav-open');
    }
    drawerCloseBtn();
    label();
  }

  function toggle() {
    if (isDrawer()) {
      var open = document.body.classList.toggle('elk-nav-open');
      if (open) {
        var s = sidebar();
        if (s) { try { s.scrollTop = 0; } catch (e) {} }
      }
    } else {
      var v = !storedHidden();
      store(v);
      document.body.classList.toggle('elk-side-hidden', v);
    }
    label();
  }

  window.ELKNAV = { toggle: toggle, refresh: apply, label: label };

  function boot() {
    apply();
    if (typeof window.switchTab === 'function' && !window.__elkNavHooked) {
      window.__elkNavHooked = 1;
      var orig = window.switchTab;
      window.switchTab = function () {
        var r = orig.apply(this, arguments);
        document.body.classList.remove('elk-nav-open');
        setTimeout(label, 40);
        return r;
      };
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('resize', apply);
})();
