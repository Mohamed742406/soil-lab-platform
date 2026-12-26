/* ══════════════════════════════════════════════════════════════════════
   ربط التبويبات + جدول منحنى التشبع — منصة التربة
   نفس فكرة المنصة السريعة، على تبويبات المنصة دي:

     • الوزن النوعي Gs: من تبويب D854 → البروكتور (منحنى التشبع)
                        ومن تبويب D854 → الهيدروميتر D7928
     • نسب التدرج:      من تبويب D6913 → تصحيح الحبيبات الكبيرة Pc (D4718)
     • MDD و OMC:       من تبويب الدمك D1557 → CBR والساند كون D1556
     • كود العينة:      كود واحد يتكتب مرة ويتوزّع على كل التبويبات

   القاعدة: الرقم اللي المستخدم كتبه بإيده مانلمسوش. الرقم اللي سحبناه إحنا
   بنحدّثه لما المصدر يتغير. زرار «مزامنة بين التبويبات» بيفرض السحب.

   ملف مستقل — لا يعدّل أي ملف تاني.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var GS_MANUAL_KEY = 'elk_link_gs_manual_v1';
  var METHOD_SIEVE = {
    A: { mm: 4.75, label: 'No.4 (4.75 مم)' },
    B: { mm: 9.5, label: '3/8 بوصة (9.5 مم)' },
    C: { mm: 19, label: '3/4 بوصة (19 مم)' }
  };
  var CODE_FIELDS = ['sampleId', 'proctor_sampleId', 'd4318_sampleId', 'd2216_sampleId', 'cbr_sampleId', 'tx_D422_sample'];

  function $(id) { return document.getElementById(id); }
  function arDigits(s) {
    return String(s).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  }
  function num(v) {
    if (v === null || v === undefined) return NaN;
    var s = arDigits(v).replace(/,/g, '').replace(/[^\d.\-+]/g, '');
    var x = parseFloat(s);
    return isFinite(x) ? x : NaN;
  }
  function txtNum(id) { var e = $(id); return e ? num(e.textContent) : NaN; }
  function valNum(id) { var e = $(id); return e ? num(e.value) : NaN; }
  function valStr(id) { var e = $(id); return e ? String(e.value == null ? '' : e.value).trim() : ''; }

  function setVal(id, v) {
    var e = $(id); if (!e) return false;
    var s = String(v);
    if (String(e.value) === s) { e.dataset.auto = s; return false; }
    e.value = s;
    e.dataset.auto = s;
    try { e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); } catch (x) {}
    return true;
  }
  /* مكتوب بإيده؟ (ولا قيمة افتراضية في الـ HTML ولا رقم سحبناه إحنا) */
  function isManual(id) {
    var e = $(id); if (!e) return false;
    var cur = String(e.value == null ? '' : e.value).trim();
    if (cur === '') return false;
    var auto = e.dataset && e.dataset.auto != null ? String(e.dataset.auto) : '';
    var def = e.defaultValue == null ? '' : String(e.defaultValue);
    return cur !== auto && cur !== def;
  }
  function autoSet(id, v, force) {
    var e = $(id); if (!e) return false;
    if (!force && isManual(id)) return false;
    return setVal(id, v);
  }

  /* سطر صغير تحت الخانة يقول الرقم جاي منين */
  function note(id, anchor, html) {
    if (!anchor || !anchor.parentNode) return;
    var el = $(id);
    if (!el) {
      el = document.createElement('div');
      el.id = id;
      el.className = 'elk-link-note no-print';
      anchor.parentNode.insertBefore(el, anchor.nextSibling);
    }
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  function sampleCode() {
    var g = valStr('gpi_sampleId');
    if (g) return g;
    for (var i = 0; i < CODE_FIELDS.length; i++) { var v = valStr(CODE_FIELDS[i]); if (v) return v; }
    return '';
  }

  /* ── مصادر الأرقام ───────────────────────────────────────────── */
  function gsFromD854() {
    var a = txtNum('d854_G20'); if (isFinite(a) && a > 0) return a;
    var b = txtNum('d854_Gt'); if (isFinite(b) && b > 0) return b;
    return NaN;
  }
  function proctorMethod() {
    var e = $('proctor_method');
    var v = e ? String(e.value || '').trim().toUpperCase() : 'C';
    return METHOD_SIEVE[v] ? v : 'C';
  }
  function unitValue() {
    var r = document.querySelector('input[name="unitSystem"]:checked');
    return r ? r.value : 'g_cm3';
  }
  function gradationData() {
    try { if (typeof getGradationDataFromDOM === 'function') return getGradationDataFromDOM(); } catch (e) {}
    return null;
  }
  /* نسبة المار من أي منخل: من نتائج التدرج نفسها، وبعدها من الأرقام الجاهزة */
  function passAt(g, mm) {
    try {
      var R = (typeof results !== 'undefined') ? results : (window.results || null);
      if (R && R.unified && R.unified.length) {
        var row = null;
        R.unified.forEach(function (x) { if (x && Math.abs(x.opening - mm) < 0.02) row = x; });
        if (row && isFinite(row.passPct)) return row.passPct;
      }
    } catch (e) {}
    if (!g) return NaN;
    if (Math.abs(mm - 4.75) < 0.01 && isFinite(g.percentPassingNo4)) return g.percentPassingNo4;
    if (Math.abs(mm - 2.0) < 0.01 && isFinite(g.percentPassingNo10)) return g.percentPassingNo10;
    if (Math.abs(mm - 0.425) < 0.01 && isFinite(g.percentPassingNo40)) return g.percentPassingNo40;
    if (Math.abs(mm - 0.075) < 0.01 && isFinite(g.percentPassingNo200)) return g.percentPassingNo200;
    return NaN;
  }
  /* MDD و OMC من تبويب الدمك — الكثافة ترجع g/cm³ عشان CBR والساند كون بيطلبوها كده */
  function proctorData() {
    var omc = txtNum('omcResult'), mdd = txtNum('mddResult');
    var u = $('mddUnit') ? String($('mddUnit').textContent || '') : '';
    if (isFinite(mdd)) {
      if (/kg/i.test(u)) mdd = mdd / 1000;
      else if (/kN/i.test(u)) mdd = mdd / 9.8066;
    }
    return { omc: omc, mdd: mdd, unit: u };
  }

  /* ── Gs اليدوي: لكل عينة على حدة ─────────────────────────────── */
  function manualMap() {
    try { var o = JSON.parse(localStorage.getItem(GS_MANUAL_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; }
  }
  function isGsManual() { return !!manualMap()[sampleCode() || '*']; }
  function setGsManual(on) {
    var m = manualMap(), k = sampleCode() || '*';
    if (on) m[k] = 1; else delete m[k];
    try { localStorage.setItem(GS_MANUAL_KEY, JSON.stringify(m)); } catch (e) {}
  }

  /* ── 1) Gs من D854 → البروكتور والهيدروميتر ───────────────────── */
  function applyGs(force) {
    var src = gsFromD854(), n = 0;
    if (force) setGsManual(false);
    if (isFinite(src) && src > 0 && (!isGsManual() || force)) {
      if (autoSet('Gs_input', src.toFixed(2), force)) n++;
      if (autoSet('d422Gs', src.toFixed(2), force)) n++;
    }
    var gsEl = $('Gs_input');
    var wrap = gsEl && gsEl.parentNode ? gsEl.parentNode : null;
    var cur = valNum('Gs_input');
    var html;
    if (isGsManual()) {
      html = '<b>Gs = ' + (isFinite(cur) ? cur.toFixed(2) : '—') + '</b> — قيمة يدوية' +
        (isFinite(src) ? ' · <a href="#" onclick="ELKLINK.pullGs();return false;">اسحب من D854 (' + src.toFixed(2) + ')</a>' : '');
    } else if (isFinite(src)) {
      html = '<b style="color:#2e7d4f">Gs = ' + src.toFixed(2) + '</b> — مسحوبة أوتوماتيك من تبويب D854 (نفس كود العينة)' +
        ' · <a href="#" onclick="ELKLINK.manualGs();return false;">أدخلها يدوي</a>';
    } else {
      html = 'منحنى التشبع محتاج Gs — احسب الوزن النوعي في تبويب D854 وبتتسحب لوحدها، أو اكتبها هنا.';
    }
    note('gsLinkNote', wrap, html);

    var hEl = $('d422Gs');
    if (hEl && hEl.parentNode) {
      note('gsHydroNote', hEl.parentNode, isFinite(src)
        ? '<b style="color:#2e7d4f">Gs = ' + src.toFixed(2) + '</b> — مسحوبة من تبويب D854'
        : 'Gs الهيدروميتر بتتسحب أوتوماتيك من تبويب D854.');
    }
    return n;
  }

  /* ── 2) التدرج → تصحيح D4718 في البروكتور ─────────────────────── */
  function applyGradation(force) {
    var g = gradationData();
    var pcEl = $('PCpercent');
    var wrap = pcEl && pcEl.parentNode ? pcEl.parentNode : null;
    if (!g || !isFinite(g.percentPassingNo200)) {
      note('pcLinkNote', wrap, 'مفيش تدرج محسوب — احسب التدرج في تبويب D6913 و Pc هتتسحب لوحدها.');
      return 0;
    }
    var m = proctorMethod(), sv = METHOD_SIEVE[m];
    var pass = passAt(g, sv.mm);
    if (!isFinite(pass)) {
      note('pcLinkNote', wrap, 'التدرج مش فيه نسبة مار على منخل ' + sv.label + ' — اكتب Pc بإيدك (الطريقة ' + m + ').');
      return 0;
    }
    var pc = Math.round((100 - pass) * 10) / 10;
    var n = 0;
    if (autoSet('PCpercent', pc.toFixed(1), force)) n++;
    if (autoSet('prc_oversizePc', pc.toFixed(1), force)) n++;
    if (autoSet('prc_testFraction', (100 - pc).toFixed(1), force)) n++;
    var html = isManual('PCpercent')
      ? 'Pc = ' + valStr('PCpercent') + '% مكتوبة بإيدك · اللي جاي من التدرج = ' + pc.toFixed(1) + '% (المار من ' + sv.label + ' = ' + pass.toFixed(1) + '%)'
      : '<b style="color:#2e7d4f">Pc = ' + pc.toFixed(1) + '%</b> — مسحوبة من تدرج العينة: المار من ' + sv.label + ' = ' +
        pass.toFixed(1) + '% ← المحجوز Pc = ' + pc.toFixed(1) + '% (الطريقة ' + m + ')';
    note('pcLinkNote', wrap, html);
    return n;
  }

  /* ── 3) MDD و OMC من الدمك → CBR والساند كون ──────────────────── */
  function applyProctor(force) {
    var p = proctorData(), n = 0;
    if (isFinite(p.mdd) && p.mdd > 0) {
      if (autoSet('cbr_MDD', p.mdd.toFixed(3), force)) n++;
      if (autoSet('sc_mdd', p.mdd.toFixed(3), force)) n++;
    }
    if (isFinite(p.omc) && p.omc > 0) {
      if (autoSet('cbr_OMC', p.omc.toFixed(1), force)) n++;
      if (autoSet('sc_omc', p.omc.toFixed(1), force)) n++;
    }
    var cbrEl = $('cbr_MDD');
    if (cbrEl && cbrEl.parentNode) {
      note('cbrLinkNote', cbrEl.parentNode, isFinite(p.mdd)
        ? '<b style="color:#2e7d4f">MDD = ' + p.mdd.toFixed(3) + ' g/cm³</b> — مسحوبة من تبويب الدمك D1557 (و OMC = ' + (isFinite(p.omc) ? p.omc.toFixed(1) : '—') + '%)'
        : 'MDD و OMC بيتسحبوا أوتوماتيك من تبويب الدمك D1557.');
    }
    var scEl = $('sc_mdd');
    if (scEl && scEl.parentNode) {
      note('scLinkNote', scEl.parentNode, isFinite(p.mdd)
        ? '<b style="color:#2e7d4f">MDD = ' + p.mdd.toFixed(3) + ' g/cm³</b> — مسحوبة من تبويب الدمك D1557'
        : 'MDD و OMC بيتسحبوا أوتوماتيك من تبويب الدمك D1557.');
    }
    return n;
  }

  /* ── 4) كود العينة الواحد → كل التبويبات ──────────────────────── */
  function applyCode(force) {
    var code = sampleCode();
    if (!code) return 0;
    var n = 0, g = $('gpi_sampleId');
    if (g && !String(g.value || '').trim()) {
      g.value = code;
      try { g.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
      n++;
    }
    CODE_FIELDS.forEach(function (id) { if (autoSet(id, code, force)) n++; });
    return n;
  }

  /* ── جدول قيم منحنى التشبع على الشاشة ──────────────────────────
     نفس معادلة الخط المرسوم:  ρd = ρw / (w/100 + 1/Gs)  */
  function renderZav() {
    var tbl = $('zavTable'), box = $('zavBox');
    if (!tbl) return;
    var gs = valNum('Gs_input');
    if (!(gs > 0)) { if (box) box.style.display = 'none'; return; }

    var u = unitValue(), unit = 'g/cm³', dec = 3, factor = 1;
    if (u === 'kg_m3') { unit = 'kg/m³'; dec = 1; factor = 1000; }
    else if (u === 'kN_m3') { unit = 'kN/m³'; dec = 2; factor = 9.8066; }

    var omc = txtNum('omcResult');
    var pts = (window.proctorResults && window.proctorResults.points) ? window.proctorResults.points : [];
    var wMax = 30;
    pts.forEach(function (p) { if (isFinite(p.w) && p.w + 4 > wMax) wMax = Math.ceil(p.w) + 4; });
    if (wMax > 44) wMax = 44;

    var head = '<thead><tr><th>نسبة المية w %</th><th>أقصى كثافة جافة عند التشبع 100% (' + unit + ')</th><th>Gs المستخدم</th></tr></thead>';
    var body = '';
    for (var w = 2; w <= wMax + 0.001; w += 2) {
      var rd = (1 / ((w / 100) + (1 / gs))) * factor;
      var hl = isFinite(omc) && Math.abs(w - omc) <= 1;
      body += '<tr' + (hl ? ' class="hl"' : '') + '>' +
        '<td>' + w.toFixed(1) + (hl ? ' <b>(OMC)</b>' : '') + '</td>' +
        '<td>' + rd.toFixed(dec) + '</td>' +
        '<td>' + gs.toFixed(2) + '</td></tr>';
    }
    tbl.innerHTML = head + '<tbody>' + body + '</tbody>';

    var src = gsFromD854();
    var nt = $('zavNote');
    if (nt) {
      nt.innerHTML = isFinite(src) && !isGsManual()
        ? 'محسوبة من الوزن النوعي Gs = <b>' + gs.toFixed(2) + '</b> المسحوب من تبويب D854 — دي أقصى كثافة ممكنة عند كل نسبة مية (كل الفراغات مية، مفيش هوا).'
        : 'محسوبة من الوزن النوعي Gs = <b>' + gs.toFixed(2) + '</b>' + (isGsManual() ? ' (قيمة يدوية)' : '') + ' — دي أقصى كثافة ممكنة عند كل نسبة مية.';
    }
    if (box) box.style.display = 'block';
  }

  /* ── تشغيل كل الربط ───────────────────────────────────────────── */
  function syncAll(force) {
    var n = 0;
    try { n += applyCode(force); } catch (e) {}
    try { n += applyGs(force); } catch (e) {}
    try { n += applyGradation(force); } catch (e) {}
    try { n += applyProctor(force); } catch (e) {}
    try {
      var ct = '';
      try { if (typeof currentTab !== 'undefined' && currentTab) ct = currentTab; } catch (e) {}
      if (ct === 'SoilClass' && typeof autoReadDataForClassification === 'function') autoReadDataForClassification();
    } catch (e) {}
    try { renderZav(); } catch (e) {}
    return n;
  }

  function recalcProctor() {
    try {
      if (window.proctorResults && window.proctorResults.points && window.proctorResults.points.length &&
          typeof calculateProctor === 'function') calculateProctor();
    } catch (e) {}
  }
  function recalcOthers() {
    try { if (typeof calcCompactionPercent === 'function') calcCompactionPercent(); } catch (e) {}
    try { if (typeof calcAllSandCone === 'function') calcAllSandCone(); } catch (e) {}
  }

  /* الزرار: بيفرض السحب حتى لو فيه رقم مكتوب بإيد المستخدم */
  function forceSync() {
    var n = syncAll(true);
    setGsManual(false);
    syncAll(true);
    recalcProctor();
    recalcOthers();
    var msg = n ? 'اتزامنت ' + n + ' خانة من التبويبات' : 'مفيش أرقام جديدة تتسحب — المصادر فاضية';
    try {
      if (typeof showJSONToast === 'function') showJSONToast(msg, '#3a5a8c');
      else if (window.SAMPLES && typeof SAMPLES.toast === 'function') SAMPLES.toast(msg);
    } catch (e) {}
  }

  /* ── مراقبة المصادر: أي رقم يتغير في تبويب مصدر يتسحب لوحده ────── */
  function signature() {
    var g = gradationData();
    return [
      sampleCode(),
      txtNum('d854_G20'), txtNum('d854_Gt'),
      g ? [g.percentPassingNo4, g.percentPassingNo200].join(',') : '',
      passAt(g, METHOD_SIEVE[proctorMethod()].mm),
      txtNum('omcResult'), txtNum('mddResult'),
      $('mddUnit') ? String($('mddUnit').textContent || '') : '',
      proctorMethod(), unitValue()
    ].join('|');
  }
  var lastSig = null;
  function tick() {
    var s;
    try { s = signature(); } catch (e) { return; }
    if (s === lastSig) return;
    lastSig = s;
    syncAll(false);
  }

  /* ── التهيئة ─────────────────────────────────────────────────── */
  function boot() {
    injectCss();
    syncAll(false);
    renderZav();

    /* Gs مكتوبة بإيد → تتسجل يدوية وتتحدث معاها رسمة التشبع */
    var gsEl = $('Gs_input');
    if (gsEl) {
      gsEl.addEventListener('input', function () {
        var auto = gsEl.dataset && gsEl.dataset.auto != null ? String(gsEl.dataset.auto) : '';
        var cur = String(gsEl.value || '').trim();
        if (cur === '' || cur === auto) setGsManual(false);   /* سحبها إحنا — مش يدوية */
        else setGsManual(true);
        renderZav();
      });
      gsEl.addEventListener('change', function () { recalcProctor(); renderZav(); });
    }

    /* بيانات تجريبية أو إعادة تعيين: نرجّع الأرقام المسحوبة زي الأول */
    var secP = $('sectionD1557');
    if (secP) {
      secP.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
        if (!b) return;
        var oc = String(b.getAttribute('onclick') || '');
        if (!/loadProctorDemo|resetProctor/.test(oc)) return;
        /* بعد ما المثال/التعيين يخلص: نرجّع الأرقام المسحوبة مكانها */
        setTimeout(function () {
          setGsManual(false);
          ['PCpercent', 'prc_oversizePc', 'prc_testFraction', 'Gs_input'].forEach(function (id) {
            var el = $(id); if (el) { delete el.dataset.auto; el.value = ''; }
          });
          lastSig = null; syncAll(false); renderZav();
        }, 500);
      }, true);
    }
    ['PCpercent', 'prc_oversizePc', 'cbr_MDD', 'cbr_OMC', 'sc_mdd', 'sc_omc'].forEach(function (id) {
      var e = $(id);
      if (e) e.addEventListener('input', function (ev) { if (ev.isTrusted) delete e.dataset.auto; });
    });
    /* بعد أي حساب في التبويبات: حدّث الجدول والملاحظات */
    ['D1557', 'D854', 'D6913', 'D4318'].forEach(function (t) {
      var sec = $('section' + t);
      if (sec) sec.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('button') : null;
        if (b) setTimeout(function () { tick(); recalcOthers(); }, 250);
      }, true);
    });

    /* مع كل تبديل تبويب */
    if (typeof window.switchTab === 'function' && !window.__elklinkHooked) {
      window.__elklinkHooked = 1;
      var orig = window.switchTab;
      window.switchTab = function (tab) {
        var r = orig.apply(this, arguments);
        setTimeout(function () { try { lastSig = null; tick(); renderZav(); } catch (e) {} }, 200);
        return r;
      };
    }
    setInterval(tick, 1500);
  }

  var CSS = [
    '.elk-link-note{font-size:.76rem;line-height:1.7;margin:6px 0 0;padding:5px 9px;border-radius:6px;background:#eef3fb;border:1px solid #cfdcee;color:#2f4b75;font-weight:600}',
    '.elk-link-note a{color:#3a5a8c;font-weight:800;text-decoration:underline}',
    '#zavBox .zav-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px}',
    '#zavBox .zav-head h3{margin:0;font-size:1.05rem;font-weight:800;color:#2f4b75}',
    '#zavTable{width:100%;border-collapse:collapse;font-size:.86rem}',
    '#zavTable th{background:#3a5a8c;color:#fff;padding:7px 8px;border:1px solid #3a5a8c;font-weight:700;text-align:center}',
    '#zavTable td{border:1px solid #d7e0ec;padding:6px 8px;text-align:center;color:#2f4b75}',
    '#zavTable tr:nth-child(even) td{background:#f6f9fd}',
    '#zavTable tr.hl td{background:#fff6e6;font-weight:800;color:#b05a00}',
    '#zavTable tr.hl td b{font-size:.78rem}',
    '#zavNote{font-size:.78rem;color:#5a6b85;margin:2px 0 8px;line-height:1.7}',
    '.elk-sync-btn{background:linear-gradient(135deg,#2e7d4f,#2e7d4f);color:#fff;border:none;border-radius:8px;padding:7px 16px;font-size:.8rem;font-weight:700;cursor:pointer;font-family:inherit;display:flex;align-items:center;gap:6px;box-shadow:0 2px 6px rgba(0,0,0,.2);transition:all .2s}',
    '.elk-sync-btn:hover{transform:translateY(-1px)}',
    'body.dark-mode .elk-link-note{background:#2a303c;border-color:#3d4556;color:#cfe0fb}',
    'body.dark-mode #zavTable td{border-color:#3d4556;color:#e3e9f2}',
    'body.dark-mode #zavTable tr:nth-child(even) td{background:#252b36}',
    'body.dark-mode #zavTable tr.hl td{background:#3a2c18;color:#e8bd7a}',
    'body.dark-mode #zavNote{color:#c5d2e6}',
    'body.dark-mode #zavBox .zav-head h3{color:#cfe0fb}'
  ].join('\n');
  function injectCss() {
    if ($('elklinkStyles')) return;
    var st = document.createElement('style'); st.id = 'elklinkStyles'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  window.ELKLINK = {
    sync: forceSync,
    refresh: function () { lastSig = null; tick(); renderZav(); },
    renderZav: renderZav,
    manualGs: function () { setGsManual(true); syncAll(false); renderZav(); },
    pullGs: function () { setGsManual(false); syncAll(false); recalcProctor(); renderZav(); },
    signature: signature
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
