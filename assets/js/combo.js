/* ══════════════════════════════════════════════════════════════════════
   التقرير المجمع — منصة التربة
   بيجمع تقرير كل تبويب (زي ما بيطلع من التبويب نفسه بالظبط) في ملف واحد،
   ومحمد بيعلّم أي اختبارات تطلع قبل الطباعة.

   الطريقة: كل تبويب عنده دالة تقرير جاهزة (openGradationReport،
   generateProctorReport، ...). بنستدعيها ونمسك الـ HTML اللي بتطلعه
   (سواء بيفتحه في نافذة blob أو في iframe srcdoc)، وبعدها ندمج الصفحات
   في مستند واحد، مع عزل CSS كل تقرير جوه قسمه عشان التصميمات متتداخلش.

   ملف مستقل — لا يعدّل أي ملف تاني.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var SEL_KEY = 'elk_combo_sel_v1';

  var TESTS = [
    { id: 'D6913',    label: 'التدرج الحبيبي D6913 (ومعاه الهيدروميتر D7928)', fn: 'openGradationReport' },
    { id: 'D4318',    label: 'حدود أتربرج D4318',            fn: 'generateD4318Report' },
    { id: 'D1557',    label: 'الدمك D1557 / D698',           fn: 'generateProctorReport' },
    { id: 'D2216',    label: 'المحتوى المائي D2216',         fn: 'd2216Report' },
    { id: 'D854',     label: 'الكثافة النوعية D854',         fn: 'generateD854Report' },
    { id: 'CBR',      label: 'نسبة التحمل CBR D1883',        fn: 'generateCBRReport' },
    { id: 'SandCone', label: 'الكثافة الحقلية D1556',        fn: 'generateSandConeReport' },
    { id: 'D3080',    label: 'القص المباشر D3080',           fn: 'dsReport' },
    { id: 'BoringLog',label: 'سجل الجسات',                   fn: 'blPrintReport' }
  ];

  var MODALS = ['proctorReportModal', 'd854ReportModal', 'sandConeReportModal', 'cbrReportModal', 'rptModal', 'blReportModal', 'elkReportModal'];

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function toast(msg, color) {
    try { if (typeof showJSONToast === 'function') { showJSONToast(msg, color || '#3a5a8c'); return; } } catch (e) {}
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:44px;left:50%;transform:translateX(-50%);background:' + (color || '#3a5a8c') +
      ';color:#fff;padding:10px 22px;border-radius:24px;font:700 .84rem Cairo,sans-serif;z-index:2147483000;box-shadow:0 6px 22px rgba(0,0,0,.28)';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2600);
  }

  /* ── الاختيار: محفوظ في المتصفح ── */
  function sel() {
    var o = null;
    try { o = JSON.parse(localStorage.getItem(SEL_KEY) || 'null'); } catch (e) {}
    if (!o || typeof o !== 'object') { o = {}; TESTS.forEach(function (t) { o[t.id] = 1; }); }
    return o;
  }
  function selSet(o) { try { localStorage.setItem(SEL_KEY, JSON.stringify(o)); } catch (e) {} }
  function hasData(id) {
    var sec = $('section' + id);
    if (!sec) return false;
    try {
      if (id === 'D1557' && window.proctorResults && proctorResults.points && proctorResults.points.length) return true;
      if (id === 'D6913') { try { if (typeof results !== 'undefined' && results.unified && results.unified.length) return true; } catch (e) {} }
      if (id === 'D3080') { try { var st = (typeof dsReadState === 'function') ? dsReadState() : null; if (st && st.samples && st.samples.some(function (s) { return s && s.data && s.data.length; })) return true; } catch (e) {} }
      return Array.prototype.some.call(sec.querySelectorAll('input[type="number"],textarea'), function (el) {
        return String(el.value || '').trim() !== '' && String(el.value).trim() !== '0';
      });
    } catch (e) { return false; }
  }

  /* ── مَسك HTML أي تقرير من دوال التبويبات ── */
  function capture(fnName) {
    return new Promise(function (resolve) {
      var got = null, blobs = [], alerts = [];
      var oCreate = URL.createObjectURL, oOpen = window.open, oAlert = window.alert;
      var desc = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, 'srcdoc');
      try { URL.createObjectURL = function (b) { try { if (b instanceof Blob) blobs.push(b); } catch (e) {} return oCreate.call(URL, b); }; } catch (e) {}
      try { window.open = function () { return { document: { write: function () {}, close: function () {} }, focus: function () {}, close: function () {}, print: function () {} }; }; } catch (e) {}
      try { window.alert = function (m) { alerts.push(String(m || '')); }; } catch (e) {}
      try {
        Object.defineProperty(HTMLIFrameElement.prototype, 'srcdoc', {
          configurable: true, get: desc.get,
          set: function (v) { if (got == null) got = v; try { desc.set.call(this, v); } catch (e) {} }
        });
      } catch (e) {}
      function restore() {
        try { URL.createObjectURL = oCreate; } catch (e) {}
        try { window.open = oOpen; } catch (e) {}
        try { window.alert = oAlert; } catch (e) {}
        try { Object.defineProperty(HTMLIFrameElement.prototype, 'srcdoc', desc); } catch (e) {}
      }
      try { if (typeof window[fnName] === 'function') window[fnName](); } catch (e) {}
      setTimeout(function () {
        restore();
        if (got != null) { resolve({ html: String(got), alerts: alerts }); return; }
        if (blobs.length) {
          try {
            var r = new FileReader();
            r.onload = function () { resolve({ html: String(r.result || ''), alerts: alerts }); };
            r.onerror = function () { resolve({ html: '', alerts: alerts }); };
            r.readAsText(blobs[0]);
            return;
          } catch (e) {}
        }
        resolve({ html: '', alerts: alerts });
      }, 450);
    });
  }

  /* ── عزل CSS كل تقرير جوه قسمه ── */
  function scopeCss(css, root) {
    css = String(css || '').replace(/@import[^;]+;/g, '');
    function scopeSel(sel) {
      return sel.split(',').map(function (part) {
        var p = part.trim();
        if (!p) return '';
        if (p.indexOf(':root') >= 0) return p.replace(/:root/g, root);
        if (/^html\b/.test(p)) return p.replace(/^html/, root);
        if (/^body\b/.test(p)) return p.replace(/^body/, root);
        if (p === '*') return root + ' *';
        if (/^(html|body)\s/.test(p)) return p.replace(/^(html|body)/, root);
        return root + ' ' + p;
      }).filter(Boolean).join(',');
    }
    function parseBlock(text) {
      var res = '', i = 0;
      while (i < text.length) {
        while (i < text.length && /\s/.test(text[i])) i++;
        if (i >= text.length) break;
        if (text.substr(i, 2) === '/*') { var ce = text.indexOf('*/', i + 2); i = ce < 0 ? text.length : ce + 2; continue; }
        if (text[i] === '@') {
          var nm = (/^@[a-zA-Z-]+/.exec(text.slice(i)) || ['@'])[0].toLowerCase();
          var brace = text.indexOf('{', i), semi = text.indexOf(';', i);
          if (semi >= 0 && (brace < 0 || semi < brace)) { i = semi + 1; continue; }
          if (brace < 0) break;
          var depth = 0, j = brace;
          for (; j < text.length; j++) {
            if (text[j] === '{') depth++;
            else if (text[j] === '}') { depth--; if (!depth) { j++; break; } }
          }
          var inner = text.slice(brace + 1, j - 1);
          if (nm === '@media' || nm === '@supports' || nm === '@layer') {
            res += text.slice(i, brace + 1) + parseBlock(inner) + '}';
          } else if (nm === '@font-face') {
            res += text.slice(i, j);
          }
          /* @page و @keyframes: منسيبهمش جوه الأقسام */
          i = j; continue;
        }
        var b = text.indexOf('{', i); if (b < 0) break;
        var selText = text.slice(i, b).trim();
        var d2 = 0, k = b;
        for (; k < text.length; k++) {
          if (text[k] === '{') d2++;
          else if (text[k] === '}') { d2--; if (!d2) { k++; break; } }
        }
        res += scopeSel(selText) + text.slice(b, k);
        i = k;
      }
      return res;
    }
    return parseBlock(css);
  }

  function cleanBody(bodyHtml) {
    var d = document.createElement('div');
    d.innerHTML = String(bodyHtml || '');
    Array.prototype.forEach.call(d.querySelectorAll('.no-print'), function (e) { e.remove(); });
    return { html: d.innerHTML, pages: d.querySelectorAll('.page').length };
  }

  function splitDoc(html) {
    var css = [];
    String(html).replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, function (m, c) { css.push(c); return m; });
    var m = String(html).match(/<body[^>]*>([\s\S]*)<\/body>/i);
    return { css: css.join('\n'), body: m ? m[1] : String(html) };
  }

  function hasPage(body) {
    return /<[a-z]+[^>]*class\s*=\s*["'][^"']*\bpage\b/i.test(body);
  }

  function buildDoc(segs, title, skipped) {
    var css = [], body = [];
    segs.forEach(function (s, i) {
      var id = 'rpseg' + i;
      css.push(scopeCss(s.css, '#' + id));
      var b = s.body;
      if (!hasPage(b)) b = '<div class="elkwrap">' + b + '</div>';
      body.push('<div class="rpseg" id="' + id + '" data-t="' + esc(s.name) + '">' + b + '</div>');
    });
    var note = '';
    if (skipped && skipped.length) {
      note = '<div class="elkskip">اتخطى (مفيش بيانات): ' + esc(skipped.join(' · ')) + '</div>';
    }
    return '<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="UTF-8"><title>' + esc(title) + '</title>'
      + '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">'
      + '<style>body{margin:0;background:#e8ecf0}'
      + '.rpseg{display:block}'
      + '#elkbar,#elkStyleBtn,#elkch,.pbtn,.no-print,.rpseg .no-print,.rpseg #elkbar,.rpseg #elkStyleBtn,.rpseg #elkch,.rpseg .pbtn{display:none!important;visibility:hidden!important;height:0!important;overflow:hidden!important}'
      + '.rpseg .page{width:210mm;min-height:297mm;margin:0 auto 10px;background:#fff;box-sizing:border-box}'
      + '.rpseg .elkwrap{width:210mm;min-height:297mm;margin:0 auto 10px;background:#fff;box-sizing:border-box;padding:12mm 10mm}'
      + '.elkskip{font:700 12px Cairo,sans-serif;color:#b05a00;background:#fff7e6;border:1px solid #f0d9a8;border-radius:8px;padding:8px 12px;margin:10px auto;max-width:210mm}'
      + '@media print{@page{size:A4;margin:0}.rpseg{break-before:page}.rpseg:first-of-type{break-before:auto}'
      + '.rpseg .page,.rpseg .elkwrap{margin:0;break-after:page}.rpseg .page:last-child{break-after:auto}'
      + '.elkskip{display:none!important}body{background:#fff}}</style>'
      + '<style>' + css.join('\n') + '</style></head><body>' + note + body.join('')
      + '<script>(function(){var ps=document.querySelectorAll(".page");for(var i=0;i<ps.length;i++){var p=ps[i];'
      + 'var hs=p.querySelectorAll(".elkhf-hdr");for(var j=hs.length-1;j>0;j--)hs[j].parentNode.removeChild(hs[j]);'
      + 'var fs=p.querySelectorAll(".elkhf-ftr");for(var k=0;k<fs.length-1;k++)fs[k].parentNode.removeChild(fs[k]);}})();<\/script>'
      + '</body></html>';
  }

  /* ── تشغيل التقرير المجمع ── */
  function build() {
    var o = sel(), chosen = TESTS.filter(function (t) { return o[t.id]; });
    if (!chosen.length) { toast('علّم اختبار واحد على الأقل', '#b05a00'); return; }
    var skipped = [];
    var run = chosen.filter(function (t) {
      if (!hasData(t.id)) { skipped.push(t.label); return false; }
      return true;
    });
    if (!run.length) { toast('مفيش بيانات في الاختبارات المعلّمة — املأ تبويب واحد على الأقل', '#b05a00'); return; }

    toast('بيجهز التقرير المجمع…');
    var segs = [], chain = Promise.resolve();
    run.forEach(function (t) {
      chain = chain.then(function () {
        return capture(t.fn).then(function (res) {
          var html = res && res.html ? res.html : '';
          if (!html) { skipped.push(t.label); return; }
          var d = splitDoc(html);
          var c = cleanBody(d.body);
          if (!c.pages) { skipped.push(t.label); return; }
          segs.push({ name: t.label, css: d.css, body: c.html });
        });
      });
    });
    chain.then(function () {
      MODALS.forEach(function (id) { var m = $(id); if (m) m.style.display = 'none'; });
      if (!segs.length) { toast('مفيش تقرير جاهز للاختبارات المعلّمة', '#b05a00'); return; }
      var title = (typeof rpV === 'function' && (rpV('rp_title') || '')) || 'التقرير المجمع';
      var doc = buildDoc(segs, title, skipped);
      showCombo(doc);
      toast('التقرير المجمع جاهز — ' + segs.length + ' اختبار', '#2e7d4f');
    });
  }

  function showCombo(doc) {
    var m = $('comboModal');
    if (!m) {
      m = document.createElement('div'); m.id = 'comboModal';
      m.style.cssText = 'display:none;position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:9997;padding:18px';
      m.innerHTML = '<div style="background:#fff;border-radius:12px;max-width:96vw;height:94vh;margin:0 auto;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,.35)">'
        + '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:#2f4b75;color:#fff;font:800 .92rem Cairo,sans-serif">'
        + '<span>التقرير المجمع</span>'
        + '<div style="display:flex;gap:8px">'
        + '<button onclick="ELKCOMBO.print()" style="background:#2e7d4f;color:#fff;border:none;border-radius:7px;padding:6px 14px;font:700 .8rem Cairo,sans-serif;cursor:pointer">طباعة / PDF</button>'
        + '<button onclick="document.getElementById(\'comboModal\').style.display=\'none\'" style="background:#fff;color:#2f4b75;border:none;border-radius:7px;padding:6px 12px;font:700 .8rem Cairo,sans-serif;cursor:pointer">إغلاق</button>'
        + '</div></div><div id="comboBody" style="flex:1;overflow:auto;background:#e8ecf0"></div></div>';
      document.body.appendChild(m);
    }
    m.style.display = 'block';
    var body = $('comboBody');
    body.innerHTML = '';
    var f = document.createElement('iframe');
    f.id = 'comboFrame';
    f.style.cssText = 'width:100%;height:100%;border:none;background:#e8ecf0';
    body.appendChild(f);
    f.srcdoc = doc;
  }

  /* ── واجهة الاختيار في تبويب التقرير ── */
  function ui() {
    var sec = $('sectionReport');
    if (!sec || $('comboCard')) return;
    var o = sel();
    var card = document.createElement('div');
    card.id = 'comboCard';
    card.className = 'no-print';
    card.style.cssText = 'background:#fff;border:1px solid #f6f7f9;border-radius:10px;padding:14px;margin-bottom:14px;border-right:4px solid #3a5a8c';
    var boxes = TESTS.map(function (t) {
      var d = hasData(t.id);
      return '<label style="display:flex;align-items:center;gap:6px;font-size:.82rem;font-weight:700;color:#2f4b75;background:' + (d ? '#eef3fb' : '#f7f8fa') + ';border:1px solid ' + (d ? '#cfdcee' : '#e5e9f0') + ';border-radius:7px;padding:6px 10px;cursor:pointer">'
        + '<input type="checkbox" data-combo="' + t.id + '"' + (o[t.id] ? ' checked' : '') + ' onchange="ELKCOMBO.toggle(this)" style="width:15px;height:15px;accent-color:#3a5a8c">'
        + '<span>' + esc(t.label) + '</span>'
        + (d ? '<span style="font-size:.66rem;color:#2e7d4f;font-weight:800">فيه بيانات</span>' : '<span style="font-size:.66rem;color:#8b93a1;font-weight:700">فاضي</span>')
        + '</label>';
    }).join('');
    card.innerHTML = '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px">'
      + '<div style="font-weight:800;color:#2f4b75;font-size:.92rem">التقرير المجمع — اختار الاختبارات اللي تطلع</div>'
      + '<div style="display:flex;gap:6px"><button onclick="ELKCOMBO.all(1)" style="background:#eef3fb;color:#2f4b75;border:1px solid #cfdcee;border-radius:6px;padding:4px 10px;font:700 .74rem Cairo,sans-serif;cursor:pointer">علّم الكل</button>'
      + '<button onclick="ELKCOMBO.all(0)" style="background:#fff;color:#2f4b75;border:1px solid #cfdcee;border-radius:6px;padding:4px 10px;font:700 .74rem Cairo,sans-serif;cursor:pointer">شيل الكل</button></div></div>'
      + '<div style="font-size:.76rem;color:#6f6552;margin-bottom:10px;line-height:1.7">تقرير كل تبويب بيطلع زي ما هو من التبويب نفسه (نفس التصميم والصفحات)، واللي مش متعلّم مش بيطبع. الاختيار محفوظ في المتصفح.</div>'
      + '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px">' + boxes + '</div>'
      + '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">'
      + '<button onclick="ELKCOMBO.build()" style="background:#3a5a8c;color:#fff;border:none;border-radius:7px;padding:8px 18px;font:800 .84rem Cairo,sans-serif;cursor:pointer">افتح التقرير المجمع</button>'
      + '<span id="comboNote" style="font-size:.76rem;color:#6f6552;align-self:center"></span></div>';
    sec.insertBefore(card, sec.firstChild);
    note();
  }
  function note() {
    var el = $('comboNote'); if (!el) return;
    var o = sel(), n = TESTS.filter(function (t) { return o[t.id]; }).length;
    el.textContent = 'متعلّم ' + n + ' من ' + TESTS.length;
  }

  window.ELKCOMBO = {
    build: build,
    print: function () {
      var f = $('comboFrame');
      if (!f) return;
      try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {}
    },
    toggle: function (cb) { var o = sel(); o[cb.getAttribute('data-combo')] = cb.checked ? 1 : 0; selSet(o); note(); },
    all: function (on) {
      var o = sel();
      TESTS.forEach(function (t) { o[t.id] = on ? 1 : 0; });
      selSet(o);
      Array.prototype.forEach.call(document.querySelectorAll('[data-combo]'), function (cb) { cb.checked = !!on; });
      note();
    },
    refresh: function () { var c = $('comboCard'); if (c) c.remove(); ui(); }
  };

  function boot() {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot2);
    else boot2();
  }
  function boot2() {
    setTimeout(ui, 500);
    setTimeout(ui, 1800);
    var orig = window.switchTab;
    if (typeof orig === 'function' && !window.__elkComboHooked) {
      window.__elkComboHooked = 1;
      window.switchTab = function (tab) {
        var r = orig.apply(this, arguments);
        if (tab === 'Report') setTimeout(function () { ui(); }, 200);
        return r;
      };
    }
  }
  boot();
})();
