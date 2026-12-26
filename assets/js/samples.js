/* ══════════════════════════════════════════════════════════════════════
   سجل العينات — منظومة القصبي للاختبارات الجيوتقنية والمواد
   نفس طريقة منصة الحاسبات السريعة (quick-lab-platform):
   كود عينة واحد مشترك بين التبويبات · حفظ قراءات التبويب في السجل ·
   فتح عينة قديمة يرجّع قراءاتها في تبويباتها · عينة جديدة تفرّغ الشاشة
   من غير ما تمسح أي حاجة محفوظة.

   ملف واحد يُحمَّل بعد باقي assets/js — لا يعدّل أي ملف آخر.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var ALL_TESTS = [
    ['D6913', 'تدرج التربة', 'D6913'],
    ['D422', 'الهيدروميتر', 'D7928'],
    ['D4318', 'حدود أتربرج', 'D4318'],
    ['SoilClass', 'تصنيف التربة', 'D2487'],
    ['D1557', 'الدمك', 'D1557·D698'],
    ['D2216', 'المحتوى المائي', 'D2216'],
    ['D854', 'الكثافة النوعية', 'D854'],
    ['CBR', 'نسبة التحمل', 'D1883'],
    ['SandCone', 'الكثافة الحقلية', 'D1556'],
    ['BoringLog', 'سجل الجسة', 'BH Log'],
    ['MultiBH', 'مقارنة جسات', 'Multi-BH'],
    ['D3080', 'القص المباشر', 'D3080M'],
    ['Report', 'التقرير الكامل', 'Report']
  ];
  var TYPES = ['عينة مضطربة', 'عينة غير مضطربة', 'عينة جوفية (Core)', 'مياه جوفية'];
  var DB_NAME = 'elk_sample_log', DB_VER = 1, STORE = 'samples', LS_KEY = 'elk_samples_v1';
  var SCHEME_KEY = 'elk_sample_scheme';

  var _cache = [], _db = null, _lsMode = false, _currentId = null, _dirty = false;
  var filter = { q: '', st: '', test: '', from: '', to: '', sort: 'new' };
  var openId = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pad2(n) { return String(n).padStart(2, '0'); }
  function stamp(d) { d = d || new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
  function hhmm(ts) { var d = new Date(ts || Date.now()); return pad2(d.getHours()) + ':' + pad2(d.getMinutes()); }
  function fmtDate(v) { if (!v) return '—'; var p = String(v).split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : v; }
  function fmtTime(ts) { if (!ts) return ''; var d = new Date(ts); return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + ' · ' + hhmm(ts); }
  function uid() { return 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function toast(msg, color) {
    if (typeof window.showJSONToast === 'function') { try { window.showJSONToast(msg, color || '#3a5a8c'); return; } catch (e) {} }
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%);background:' + (color || '#3a5a8c') +
      ';color:#fff;padding:11px 26px;border-radius:26px;font-size:.85rem;font-weight:700;font-family:Cairo,sans-serif;z-index:99999;box-shadow:0 6px 24px rgba(0,0,0,.25)';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800);
  }
  function tabExists(id) { return !!$('section' + id); }
  var TESTS = ALL_TESTS.filter(function (t) { return tabExists(t[0]); });
  function labelOf(id) { var x = ALL_TESTS.filter(function (y) { return y[0] === id; })[0]; return x ? x[1] : id; }
  function stdOf(id) { var x = ALL_TESTS.filter(function (y) { return y[0] === id; })[0]; return x ? x[2] : ''; }
  function testIn(s, tab) { return (s.tests || []).indexOf(tab) >= 0; }
  function hasRec(s, tab) { return !!(s.f && s.f[tab]); }

  /* ════════════ storage: IndexedDB + localStorage fallback ════════════ */
  function lsRead() { try { var r = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
  function lsWrite(list) { try { localStorage.setItem(LS_KEY, JSON.stringify(list)); return true; } catch (e) { toast('مساحة التخزين امتلأت — صدّر نسخة واحذف عينات قديمة', '#b05a00'); return false; } }
  function dbOpen() {
    return new Promise(function (resolve) {
      if (!window.indexedDB) { _lsMode = true; return resolve(null); }
      var req;
      try { req = indexedDB.open(DB_NAME, DB_VER); } catch (e) { _lsMode = true; return resolve(null); }
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE)) {
          var st = db.createObjectStore(STORE, { keyPath: 'id' });
          st.createIndex('u', 'u');
        }
      };
      req.onsuccess = function (e) { resolve(e.target.result); };
      req.onerror = function () { _lsMode = true; resolve(null); };
    });
  }
  function dbAll() {
    if (_lsMode || !_db) return Promise.resolve(lsRead());
    return new Promise(function (resolve) {
      try {
        var tx = _db.transaction(STORE, 'readonly').objectStore(STORE).getAll();
        tx.onsuccess = function () { resolve(tx.result || []); };
        tx.onerror = function () { resolve(lsRead()); };
      } catch (e) { resolve(lsRead()); }
    });
  }
  function dbPut(rec) {
    if (_lsMode || !_db) {
      var all = lsRead().filter(function (r) { return r.id !== rec.id; }); all.push(rec); return Promise.resolve(lsWrite(all));
    }
    return new Promise(function (resolve) {
      try {
        var tx = _db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).put(rec);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { _lsMode = true; var a = lsRead().filter(function (r) { return r.id !== rec.id; }); a.push(rec); resolve(lsWrite(a)); };
      } catch (e) { resolve(false); }
    });
  }
  function dbDelete(id) {
    if (_lsMode || !_db) return Promise.resolve(lsWrite(lsRead().filter(function (r) { return r.id !== id; })));
    return new Promise(function (resolve) {
      try {
        var tx = _db.transaction(STORE, 'readwrite'); tx.objectStore(STORE).delete(id);
        tx.oncomplete = function () { resolve(true); }; tx.onerror = function () { resolve(false); };
      } catch (e) { resolve(false); }
    });
  }

  /* ════════════ packing (LZW, same as the quick platform) ════════════ */
  function lzwEnc(s) {
    if (!s) return '';
    var dict = new Map(), code = 256, out = [], i;
    for (i = 0; i < 256; i++) dict.set(String.fromCharCode(i), i);
    var w = '';
    for (var k = 0; k < s.length; k++) {
      var c = s[k], wc = w + c;
      if (dict.has(wc)) w = wc;
      else { out.push(dict.get(w)); dict.set(wc, code++); w = c; }
    }
    if (w) out.push(dict.get(w));
    return out.map(function (x) { return String.fromCharCode(x); }).join('');
  }
  function lzwDec(s) {
    if (!s) return '';
    var dict = [], i, code = 256;
    for (i = 0; i < 256; i++) dict[i] = String.fromCharCode(i);
    var w = dict[s.charCodeAt(0)], out = w;
    for (i = 1; i < s.length; i++) {
      var c = s.charCodeAt(i), entry;
      if (dict[c] !== undefined) entry = dict[c]; else entry = w + w[0];
      out += entry; dict[code++] = w + entry[0]; w = entry;
    }
    return out;
  }
  function pack(str) { if (!str) return ''; try { var e = lzwEnc(str); if (lzwDec(e) === str) return 'z' + e; } catch (x) {} return 'r' + str; }
  function unpack(s) { if (!s) return ''; try { return s[0] === 'z' ? lzwDec(s.slice(1)) : s.slice(1); } catch (e) { return ''; } }

  /* ════════════ capture / apply one tab ════════════ */
  function sectionOf(tab) { return $('section' + tab); }
  function captureForm(tab) {
    var sec = sectionOf(tab); if (!sec) return '';
    var parts = [];
    Array.prototype.forEach.call(sec.querySelectorAll('input[id],select[id],textarea[id]'), function (el) {
      if (el.type === 'file') return;
      var v;
      if (el.type === 'checkbox' || el.type === 'radio') v = el.checked ? '1' : '0';
      else v = el.value;
      if (v === '' || v == null) return;
      parts.push(el.id + '\u0001' + String(v).replace(/[\u0001\u0002\u0003]/g, ' '));
    });
    return parts.join('\u0002');
  }
  function applyForm(tab, str) {
    var sec = sectionOf(tab); if (!sec || !str) return 0;
    var n = 0;
    str.split('\u0002').forEach(function (pair) {
      var i = pair.indexOf('\u0001'); if (i < 0) return;
      var id = pair.slice(0, i), v = pair.slice(i + 1);
      var el = sec.querySelector('#' + (window.CSS && CSS.escape ? CSS.escape(id) : id));
      if (!el) return;
      if (el.type === 'checkbox' || el.type === 'radio') el.checked = (v === '1');
      else el.value = v;
      try { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
      n++;
    });
    return n;
  }
  /* back to the values written in the HTML itself (reference: resetForm) */
  function resetForm(tab) {
    var sec = sectionOf(tab); if (!sec) return 0;
    var n = 0;
    Array.prototype.forEach.call(sec.querySelectorAll('input[id],select[id],textarea[id]'), function (el) {
      if (el.type === 'file') return;
      try {
        if (el.type === 'checkbox' || el.type === 'radio') el.checked = el.defaultChecked;
        else if (el.tagName === 'SELECT') {
          var opt = Array.prototype.filter.call(el.options, function (o) { return o.defaultSelected; })[0] || el.options[0];
          el.value = opt ? opt.value : '';
        } else el.value = (el.defaultValue !== undefined ? el.defaultValue : '');
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        n++;
      } catch (e) {}
    });
    return n;
  }
  var CALC = {
    D6913: ['calculate'], D422: ['calculate'], D4318: ['calculate'], SoilClass: ['calculate'],
    D1557: ['calculate', 'calcAll'], D2216: ['calculate'], D854: ['calculate'],
    CBR: ['initCBR', 'calculate'], SandCone: ['calculate'], D3080: ['calculate']
  };
  function recalc(tab) {
    (CALC[tab] || []).forEach(function (fn) {
      try { if (typeof window[fn] === 'function') window[fn](); } catch (e) {}
    });
    try { if (typeof window.syncGlobalInfo === 'function') window.syncGlobalInfo(); } catch (e) {}
  }

  /* ════════════ meta fields of the sample ════════════ */
  function gpi(id) { var e = $(id); return e ? String(e.value || '').trim() : ''; }
  function setGpi(id, v) {
    var e = $(id); if (!e) return;
    e.value = (v == null ? '' : v);
    try { e.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) {}
  }
  function curTabId() {
    try { if (typeof currentTab !== 'undefined' && currentTab) return currentTab; } catch (e) {}
    return window.currentTab || 'D6913';
  }
  function applyMeta(rec) {
    setGpi('gpi_sampleId', rec.code || '');
    setGpi('gpi_client', rec.client || '');
    setGpi('gpi_project', rec.project || '');
    setGpi('gpi_location', rec.site || '');
    setGpi('gpi_testDate', rec.date || '');
    if (rec.tech) setGpi('gpi_engineer', rec.tech);
    try { if (typeof window.syncGlobalInfo === 'function') window.syncGlobalInfo(); } catch (e) {}
  }
  function metaFromScreen() {
    return {
      code: gpi('gpi_sampleId'),
      client: gpi('gpi_client'),
      project: gpi('gpi_project'),
      site: gpi('gpi_location'),
      date: gpi('gpi_testDate') || gpi('gpi_reportDate') || stamp(),
      tech: gpi('gpi_engineer')
    };
  }

  /* ════════════ code scheme: ST-S-26-358 / -1 ════════════ */
  function scheme() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(SCHEME_KEY) || 'null'); } catch (e) {}
    if (!s || !s.prefix) s = { prefix: 'ST-S', year: String(new Date().getFullYear()).slice(-2) };
    return s;
  }
  function dayOfYear(d) { var s = new Date(d.getFullYear(), 0, 0); return Math.floor((d - s) / 86400000); }
  function nextCode(dateStr) {
    var d = dateStr ? new Date(dateStr) : new Date();
    if (isNaN(d.getTime())) d = new Date();
    var sc = scheme(), base = sc.prefix + '-' + sc.year + '-' + dayOfYear(d), n = 0;
    _cache.forEach(function (s) { if (s.code === base || (s.code || '').indexOf(base + '-') === 0) n++; });
    return n === 0 ? base : base + '-' + n;
  }
  function byCode(code) { return _cache.filter(function (s) { return s.code === code; })[0]; }
  function byId(id) { return _cache.filter(function (s) { return s.id === id; })[0]; }

  /* ════════════ status (reference: محسوب / ناقص / مش مطلوب) ════════════ */
  function testState(s, tab) {
    if (!testIn(s, tab)) return 'na';          /* مش مطلوب */
    return hasRec(s, tab) ? 'ok' : 'miss';     /* محسوب / ناقص */
  }
  function requiredCount(s) { return (s.tests || []).filter(function (t) { return t !== 'Report'; }).length; }
  function computedCount(s) {
    return (s.tests || []).filter(function (t) { return t !== 'Report' && hasRec(s, t); }).length;
  }
  function sampleState(s) {
    if (s.rep || hasRec(s, 'Report')) return 'rep';
    var need = requiredCount(s), got = computedCount(s);
    if (!need) return 'recv';
    if (got >= need) return 'done';
    return got ? 'test' : 'recv';
  }
  var STATE = {
    recv: { label: 'مستلمة', color: '#6b7280' },
    test: { label: 'قيد الإدخال', color: '#b05a00' },
    done: { label: 'تم الإدخال', color: '#3a5a8c' },
    rep: { label: 'تقرير صادر', color: '#2e7d4f' }
  };
  /* علامة صورة الفورمة المعلّقة بالعينة (لكل تبويب صورة لوحده) */
  function phChip(code) {
    try {
      if (!window.ELKPHOTO || !ELKPHOTO.count) return '';
      var n = ELKPHOTO.count(code);
      if (!n) return '';
      return ' <span class="sr-phchip" title="صور الفورمة المعلّقة — اضغط للعرض" onclick="event.stopPropagation();ELKPHOTO.viewSample(\'' + esc(code) + '\')">صورة ' + n + '</span>';
    } catch (e) { return ''; }
  }
  function phBtn(code, tab) {
    try {
      if (!window.ELKPHOTO || !ELKPHOTO.has) return '';
      if (!ELKPHOTO.has(code, tab)) return '';
      return '<button class="elk-b o" onclick="ELKPHOTO.view(\'' + esc(code) + '\',\'' + tab + '\')">صورة الفورمة</button> ';
    } catch (e) { return ''; }
  }
  function stChip(s) { var x = STATE[sampleState(s)]; return '<span class="sr-chip" style="color:' + x.color + ';border-color:' + x.color + '22;background:' + x.color + '14">' + x.label + '</span>'; }
  function pill(kind) {
    if (kind === 'ok') return '<span class="sr-pill ok">محسوب</span>';
    if (kind === 'miss') return '<span class="sr-pill miss">ناقص</span>';
    return '<span class="sr-pill na">مش مطلوب</span>';
  }
  function testsPills(s) {
    var list = (s.tests || []).filter(function (t) { return t !== 'Report'; });
    if (!list.length) return '<span class="sr-sub">مفيش اختبارات مطلوبة</span>';
    return list.map(function (t) {
      var st = testState(s, t);
      return '<span class="sr-tpill ' + st + '" title="' + esc(labelOf(t) + ' ' + stdOf(t)) + '">' + esc(stdOf(t) || t) + '</span>';
    }).join(' ');
  }
  function progress(s) {
    var need = requiredCount(s); if (!need) return 0;
    return Math.round(computedCount(s) / need * 100);
  }
  function lastSaved(s) {
    var ts = 0; Object.keys(s.f || {}).forEach(function (k) { ts = Math.max(ts, s.f[k] && s.f[k].u || 0); });
    return ts;
  }

  /* ════════════ save the sample shown on screen (reference: saveCurrentSample) ════════════ */
  function saveCurrent(tab, silent) {
    tab = tab || curTabId();
    var meta = metaFromScreen();
    if (!meta.code && _currentId) { var cur = byId(_currentId); if (cur && cur.code) meta.code = cur.code; }
    if (!meta.code) {
      if (!silent) { toast('اكتب كود العينة الأول في خانة «كود العينة»', '#b05a00'); var el = $('gpi_sampleId'); if (el) el.focus(); }
      return false;
    }
    var raw = captureForm(tab);
    if (!raw) { if (!silent) toast('التبويب فاضي — مفيش قراءات تتحفظ', '#b05a00'); return false; }

    var rec = null, updating = false;
    if (_currentId) {
      var open = byId(_currentId);
      if (open && open.code !== meta.code) {
        var asNew = true;
        if (!silent) asNew = confirm('كود العينة اتغير من "' + open.code + '" إلى "' + meta.code + '".\n\nموافق = تحفظ كعينة جديدة في السجل.\nإلغاء = تعدّل العينة المفتوحة وتخلي كودها "' + meta.code + '".');
        if (!asNew) rec = open;
      } else if (open) rec = open;
    }
    if (!rec) {
      var same = byCode(meta.code);
      if (same && !silent) {
        if (!confirm('كود العينة "' + meta.code + '" موجود بالفعل في السجل.\nتحفظ عليه (تحديث)؟')) return false;
        rec = same;
      } else if (same) rec = same;
    }
    var isNew = !rec;
    if (!rec) rec = { id: uid(), createdAt: Date.now(), tests: [], f: {} };
    rec.code = meta.code;
    if (meta.client) rec.client = meta.client;
    if (meta.project) rec.project = meta.project;
    if (meta.site) rec.site = meta.site;
    if (meta.tech) rec.tech = meta.tech;
    rec.date = meta.date || rec.date || stamp();
    rec.f = rec.f || {};
    rec.f[tab] = { p: pack(raw), u: Date.now(), n: raw.split('\u0002').length };
    if ((rec.tests || []).indexOf(tab) < 0) rec.tests.push(tab);
    if (tab === 'Report') rec.rep = true;
    rec.u = Date.now();
    if (isNew) _cache.unshift(rec);
    else { var i = _cache.findIndex(function (x) { return x.id === rec.id; }); if (i >= 0) _cache[i] = rec; }
    _currentId = rec.id; _dirty = false;
    dbPut(rec);
    refreshStrip(); if ($('pageSamples') && $('pageSamples').style.display !== 'none') renderPage();
    if (!silent) toast('تم حفظ ' + (isNew ? 'العينة ' : 'تحديث العينة ') + rec.code + ' في السجل', '#2e7d4f');
    return true;
  }

  /* ════════════ open a saved sample (reference: openSample) ════════════ */
  function openSample(id, quiet) {
    var s = byId(id); if (!s) return;
    _currentId = s.id;
    var tabs = Object.keys(s.f || {});
    TESTS.forEach(function (t) {
      if (t[0] === 'Report') return;
      if (tabs.indexOf(t[0]) >= 0 || (s.tests || []).indexOf(t[0]) >= 0) resetForm(t[0]);
    });
    tabs.forEach(function (t) { applyForm(t, unpack(s.f[t].p)); recalc(t); });
    var first = tabs[0] || (s.tests || [])[0] || 'D6913';
    if (typeof window.switchTab === 'function') window.switchTab(first);
    applyMeta(s);
    _dirty = false;
    refreshStrip(); renderPage();
    if (!quiet) toast(tabs.length ? 'فتحت العينة ' + s.code + ' — ' + tabs.length + ' تبويب رجعت قراءاته' : 'العينة ' + s.code + ' لسه من غير قراءات محفوظة', tabs.length ? '#2e7d4f' : '#3a5a8c');
  }
  function openTest(id, tab) {
    var s = byId(id); if (!s) return;
    closeModal();
    if (!s.f || !s.f[tab]) {
      _currentId = s.id; applyMeta(s);
      if (typeof window.switchTab === 'function') window.switchTab(tab);
      refreshStrip();
      toast('العينة ' + s.code + ' مفتوحة على «' + labelOf(tab) + '» — ابدأ الإدخال واحفظ', '#3a5a8c');
      return;
    }
    openSample(id, true);
    if (typeof window.switchTab === 'function') window.switchTab(tab);
    toast('رجعت قراءات «' + labelOf(tab) + '» للعينة ' + s.code, '#2e7d4f');
  }

  /* ════════════ new sample: clear the screen, keep the register ════════════ */
  function newSample() {
    if (!confirm('عينة جديدة؟ قراءات التبويبات الحالية هتتفرغ (العينات المحفوظة في السجل مش هتتأثر).')) return;
    TESTS.forEach(function (t) { if (t[0] !== 'Report') resetForm(t[0]); });
    setGpi('gpi_sampleId', ''); setGpi('gpi_client', ''); setGpi('gpi_project', '');
    setGpi('gpi_location', ''); setGpi('gpi_engineer', ''); setGpi('gpi_testDate', stamp());
    _currentId = null; _dirty = false;
    if (typeof window.switchTab === 'function') window.switchTab(curTabId());
    refreshStrip();
    toast('جاهز لعينة جديدة — اكتب الكود وابدأ القراءات', '#3a5a8c');
  }

  /* ════════════ duplicate / delete / export / import ════════════ */
  function toggleRep(id) {
    var s = byId(id); if (!s) return;
    s.rep = !s.rep; s.u = Date.now(); dbPut(s); open(id); renderPage();
    toast(s.rep ? 'العينة ' + s.code + ' اتسجلت «تقرير صادر»' : 'اتشال تسجيل «تقرير صادر» من ' + s.code, '#2e7d4f');
  }
  function duplicate(id) {
    var s = byId(id); if (!s) return;
    var copy = JSON.parse(JSON.stringify(s));
    copy.id = uid(); copy.createdAt = Date.now(); copy.u = Date.now();
    var base = (s.code || 'ST-S') + '-C', n = 1, code = base;
    while (byCode(code)) { n++; code = base + n; }
    copy.code = code;
    _cache.unshift(copy); dbPut(copy);
    renderPage(); toast('اتعملت نسخة: ' + code, '#3a5a8c');
  }
  function del(id) {
    var s = byId(id); if (!s) return;
    if (!confirm('حذف العينة ' + s.code + ' وكل قراءاتها من السجل؟')) return;
    _cache = _cache.filter(function (x) { return x.id !== id; });
    if (_currentId === id) _currentId = null;
    if (openId === id) openId = null;
    dbDelete(id); closeModal(); renderPage(); refreshStrip();
    toast('اتحذفت العينة ' + s.code, '#3a5a8c');
  }
  function exportReg() {
    if (!_cache.length) { toast('مفيش عينات للتصدير', '#b05a00'); return; }
    var blob = new Blob([JSON.stringify({ app: 'elkasaby-soil', type: 'elkasaby-samples', version: 2, exportedAt: new Date().toISOString(), items: _cache }, null, 1)], { type: 'application/json' });
    var a = document.createElement('a'), d = new Date();
    a.href = URL.createObjectURL(blob);
    a.download = 'سجل-العينات-' + d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    toast('تم تصدير ' + _cache.length + ' عينة', '#2e7d4f');
  }
  function importPick() {
    var i = $('srImportFile');
    if (!i) {
      i = document.createElement('input'); i.type = 'file'; i.id = 'srImportFile'; i.accept = '.json'; i.style.display = 'none';
      document.body.appendChild(i); i.addEventListener('change', importFile);
    }
    i.value = ''; i.click();
  }
  function importFile(ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var data;
      try { data = JSON.parse(String(r.result)); } catch (e) { toast('الملف مش JSON صالح', '#b05a00'); ev.target.value = ''; return; }
      var items = Array.isArray(data) ? data : (data.items || data.samples || []);
      if (!items.length) { toast('الملف مفيهوش عينات', '#b05a00'); ev.target.value = ''; return; }
      var added = 0, upd = 0;
      items.forEach(function (it) {
        if (!it || !it.code) return;
        var old = byCode(it.code);
        if (old) { it.id = old.id; var i = _cache.findIndex(function (x) { return x.id === old.id; }); _cache[i] = it; upd++; dbPut(it); }
        else { it.id = it.id || uid(); _cache.push(it); added++; dbPut(it); }
      });
      renderPage(); ev.target.value = '';
      toast('استيراد: ' + added + ' جديدة و ' + upd + ' محدّثة', '#2e7d4f');
    };
    r.readAsText(f);
  }

  /* ════════════ register page ════════════ */
  function visibleRows() {
    var q = filter.q.trim().toLowerCase();
    var list = _cache.filter(function (s) {
      if (filter.st && sampleState(s) !== filter.st) return false;
      if (filter.test) { var st = testState(s, filter.test); if (st === 'na') return false; }
      if (filter.from && (s.date || '') < filter.from) return false;
      if (filter.to && (s.date || '') > filter.to) return false;
      if (q) {
        var hay = [s.code, s.client, s.project, s.site, s.bh, s.type].join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });
    var byU = function (a, b) { return (a.u || 0) - (b.u || 0); };
    var byC = function (a, b) { return String(a.code || '').localeCompare(String(b.code || ''), 'ar', { numeric: true }); };
    var dateOrder = function (desc) {
      return function (a, b) {
        var da = String(a.date || ''), db = String(b.date || '');
        if (!da && !db) return desc ? -byU(a, b) : byU(a, b);
        if (!da) return 1; if (!db) return -1;
        if (da !== db) return desc ? (da < db ? 1 : -1) : (da < db ? -1 : 1);
        return (desc ? -byU(a, b) : byU(a, b)) || byC(a, b);
      };
    };
    var cmp = { new: dateOrder(true), old: dateOrder(false), code: byC, saved: function (a, b) { return -byU(a, b) || byC(a, b); } }[filter.sort] || dateOrder(true);
    return list.slice().sort(cmp);
  }
  function kpis() {
    var c = { all: _cache.length, recv: 0, test: 0, done: 0, rep: 0 };
    _cache.forEach(function (s) { c[sampleState(s)]++; });
    return c;
  }
  function renderPage() {
    var pg = $('pageSamples'); if (!pg) return;
    var c = kpis(), list = visibleRows();

    var trs = list.map(function (s) {
      return '<tr class="' + (s.id === openId ? 'sel' : '') + '" onclick="SAMPLES.open(\'' + s.id + '\')">' +
        '<td><b class="sr-code">' + esc(s.code) + '</b>' + (s.id === _currentId ? ' <span class="sr-demo">مفتوحة</span>' : '') + phChip(s.code) + '</td>' +
        '<td>' + fmtDate(s.date) + '</td>' +
        '<td>' + esc(s.client || '—') + '<div class="sr-sub">' + esc(s.project || '') + '</div></td>' +
        '<td>' + esc((s.bh || '—') + (s.from ? ' · ' + s.from + '–' + s.to + ' م' : '')) + '</td>' +
        '<td>' + testsPills(s) + '<div class="sr-bar"><i style="width:' + progress(s) + '%"></i></div>' +
        '<div class="sr-sub">محسوب ' + computedCount(s) + ' من ' + requiredCount(s) + (lastSaved(s) ? ' · آخر حفظ ' + fmtTime(lastSaved(s)) : '') + '</div></td>' +
        '<td>' + stChip(s) + '</td>' +
        '<td class="sr-act" onclick="event.stopPropagation()">' +
        '<button class="elk-b o" onclick="SAMPLES.openSample(\'' + s.id + '\')">فتح</button> ' +
        '<button class="elk-b o" onclick="SAMPLES.duplicate(\'' + s.id + '\')">نسخة</button>' +
        '</td></tr>';
    }).join('');

    var selTest = '<option value="">كل الاختبارات</option>' + TESTS.filter(function (t) { return t[0] !== 'Report'; }).map(function (t) {
      return '<option value="' + t[0] + '"' + (filter.test === t[0] ? ' selected' : '') + '>' + t[1] + ' ' + t[2] + '</option>';
    }).join('');
    var selSt = '<option value="">كل الحالات</option>' + Object.keys(STATE).map(function (k) {
      return '<option value="' + k + '"' + (filter.st === k ? ' selected' : '') + '>' + STATE[k].label + '</option>';
    }).join('');
    var selSort = [['new', 'الأحدث أولاً'], ['old', 'الأقدم أولاً'], ['code', 'الكود'], ['saved', 'آخر حفظ']].map(function (o) {
      return '<option value="' + o[0] + '"' + (filter.sort === o[0] ? ' selected' : '') + '>' + o[1] + '</option>';
    }).join('');

    pg.innerHTML =
      '<div class="elk-ph"><div class="sr-ph-t">' +
      '<button class="sr-menu" onclick="SAMPLES.menu()" aria-label="القائمة"><span class="sr-menu-ic"></span>القائمة</button>' +
      '<h1>سجل العينات</h1></div><div class="sr-hb">' +
      '<button class="elk-b" onclick="SAMPLES.saveHere()">حفظ العينة الحالية</button> ' +
      '<button class="elk-b o" onclick="SAMPLES.newSample()">عينة جديدة</button> ' +
      '<button class="elk-b o" onclick="SAMPLES.exportReg()">تصدير</button> ' +
      '<button class="elk-b o" onclick="SAMPLES.importPick()">استيراد</button>' +
      '</div></div>' +
      '<div class="elk-kp"><div><b>' + c.all + '</b><span>إجمالي العينات</span></div>' +
      '<div><b>' + c.recv + '</b><span>مستلمة — من غير قراءات</span></div>' +
      '<div><b>' + c.test + '</b><span>قيد الإدخال</span></div>' +
      '<div><b>' + (c.done + c.rep) + '</b><span>تم الإدخال / تقرير صادر</span></div></div>' +
      '<div class="elk-card"><div class="sr-filters">' +
      '<input class="elk-in sr-q" placeholder="ابحث: كود / عميل / مشروع / جسة" value="' + esc(filter.q) + '" oninput="SAMPLES.setF(\'q\',this.value)">' +
      '<select class="elk-in" onchange="SAMPLES.setF(\'st\',this.value)">' + selSt + '</select>' +
      '<select class="elk-in" onchange="SAMPLES.setF(\'test\',this.value)">' + selTest + '</select>' +
      '<select class="elk-in" onchange="SAMPLES.setF(\'sort\',this.value)">' + selSort + '</select>' +
      '<input class="elk-in" type="date" value="' + esc(filter.from) + '" onchange="SAMPLES.setF(\'from\',this.value)" title="من تاريخ">' +
      '<button class="elk-b o" onclick="SAMPLES.clearF()">مسح الفلتر</button>' +
      '</div></div>' +
      '<div class="elk-card"><div class="sr-thead"><h2>العينات (' + list.length + ')</h2>' +
      '<span class="sr-hint">كود واحد للعينة، وقراءات كل تبويب محفوظة عليه — «فتح» يرجّعها في تبويباتها</span></div>' +
      '<div class="sr-wrap"><table class="elk-t sr-t"><thead><tr>' +
      '<th>كود العينة</th><th>التاريخ</th><th>العميل / المشروع</th><th>الموقع / الجسة</th>' +
      '<th>الاختبارات المطلوبة</th><th>الحالة</th><th>إجراءات</th>' +
      '</tr></thead><tbody>' + (trs || '<tr><td colspan="7" class="elk-empty">لا توجد عينات. احفظ قراءات أي تبويب من زر «حفظ العينة الحالية».</td></tr>') +
      '</tbody></table></div>' + cardsHtml(list) + '</div>';
  }

  function cardsHtml(list) {
    return '<div class="sr-cards">' + (list.map(function (s) {
      return '<div class="sr-card" onclick="SAMPLES.open(\'' + s.id + '\')">' +
        '<div class="sr-card-h"><b class="sr-code">' + esc(s.code) + '</b>' + phChip(s.code) + stChip(s) + '</div>' +
        '<div class="sr-card-r"><span>' + fmtDate(s.date) + '</span><span>' + esc(s.client || '—') + ' · ' + esc(s.project || '') + '</span></div>' +
        '<div class="sr-card-r"><span>' + esc((s.bh || '—') + (s.from ? ' · ' + s.from + '–' + s.to + ' م' : '')) + '</span><span>' + esc(s.type || '') + '</span></div>' +
        '<div class="sr-card-t">' + testsPills(s) + '</div>' +
        '<div class="sr-bar"><i style="width:' + progress(s) + '%"></i></div>' +
        '<div class="sr-card-f"><span class="sr-sub">محسوب ' + computedCount(s) + ' من ' + requiredCount(s) + '</span>' +
        '<button class="elk-b o" onclick="event.stopPropagation();SAMPLES.openSample(\'' + s.id + '\')">فتح</button></div></div>';
    }).join('') || '<div class="elk-empty">لا توجد عينات.</div>') + '</div>';
  }

  /* ════════════ detail sheet ════════════ */
  function detailHtml(s) {
    var rows = TESTS.filter(function (t) { return testIn(s, t[0]); }).map(function (t) {
      var st = testState(s, t[0]), rec = (s.f || {})[t[0]];
      var when = rec ? '<div class="sr-sub">' + fmtTime(rec.u) + ' · ' + (rec.n || 0) + ' خانة</div>' : '';
      var act = phBtn(s.code, t[0]) + '<button class="elk-b o" onclick="SAMPLES.openTest(\'' + s.id + '\',\'' + t[0] + '\')">' + (rec ? 'فتح القراءات' : 'بدء الإدخال') + '</button>' +
        (rec ? ' <button class="elk-b o danger" onclick="SAMPLES.clearTest(\'' + s.id + '\',\'' + t[0] + '\')">مسح</button>' : '');
      return '<tr><td>' + t[1] + '</td><td class="sr-std">' + t[2] + '</td><td>' + pill(st) + when + '</td><td class="sr-act">' + act + '</td></tr>';
    }).join('');
    return '<div class="sr-sheet-h"><div><div class="sr-sheet-t">العينة <span class="sr-code">' + esc(s.code) + '</span> ' + stChip(s) + '</div>' +
      '<div class="sr-sheet-s">قراءات كل تبويب محفوظة على العينة دي — فتحها يرجّعها زي ما اتسابت</div></div>' +
      '<button class="elk-x" onclick="SAMPLES.closeModal()">إغلاق</button></div>' +
      '<div class="sr-dbody"><div class="elk-g3 sr-fields">' +
      fld('كود العينة', s.code) + fld('التاريخ', fmtDate(s.date)) + fld('الفني', s.tech || '—') +
      fld('العميل', s.client || '—') + fld('المشروع', s.project || '—') + fld('الموقع', s.site || '—') +
      '</div>' +
      '<div class="elk-sub"><div class="elk-lbl">الاختبارات المطلوبة وقراءاتها</div>' +
      '<table class="elk-t sr-t"><thead><tr><th>الاختبار</th><th>المواصفة</th><th>الحالة</th><th></th></tr></thead><tbody>' +
      (rows || '<tr><td colspan="4" class="elk-empty">مفيش اختبارات مطلوبة على العينة دي.</td></tr>') + '</tbody></table></div></div>' +
      '<div class="sr-foot"><button class="elk-b" onclick="SAMPLES.openSample(\'' + s.id + '\')">فتح العينة (كل قراءاتها)</button>' +
      '<button class="elk-b o" onclick="SAMPLES.toggleRep(\'' + s.id + '\')">' + (s.rep ? 'إلغاء «تقرير صادر»' : 'تسجيل أن التقرير صدر') + '</button>' +
      '<button class="elk-b o" onclick="SAMPLES.duplicate(\'' + s.id + '\')">نسخة</button>' +
      '<button class="elk-b o danger" onclick="SAMPLES.del(\'' + s.id + '\')">حذف</button></div>';
  }
  function fld(l, v) { return '<div><label class="elk-lbl">' + l + '</label><div class="sr-val">' + esc(v) + '</div></div>'; }
  function open(id) { var s = byId(id); if (!s) return; openId = id; sheet().innerHTML = '<div class="sr-sheet">' + detailHtml(s) + '</div>'; }
  function clearTest(id, tab) {
    var s = byId(id); if (!s || !s.f || !s.f[tab]) return;
    if (!confirm('مسح قراءات «' + labelOf(tab) + '» المحفوظة على العينة ' + s.code + '؟')) return;
    delete s.f[tab]; s.u = Date.now(); dbPut(s); open(id); renderPage();
  }

  /* ════════════ sheets ════════════ */
  function sheet() {
    var box = $('srModal');
    if (!box) { box = document.createElement('div'); box.id = 'srModal'; box.className = 'sr-modal'; document.body.appendChild(box); }
    box.style.display = 'flex'; box.scrollTop = 0;
    return box;
  }
  function closeModal() { var b = $('srModal'); if (b) b.style.display = 'none'; }
  function close() { openId = null; closeModal(); renderPage(); }

  function newSampleSheet() {
    var iso = stamp();
    var box = sheet();
    box.innerHTML = '<div class="sr-sheet">' +
      '<div class="sr-sheet-h"><div><div class="sr-sheet-t">عينة جديدة</div>' +
      '<div class="sr-sheet-s">تسجيل العينة بكودها واختباراتها — وقراءات كل تبويب تتحفظ عليها</div></div>' +
      '<button class="elk-x" onclick="SAMPLES.closeModal()">إغلاق</button></div>' +
      '<div class="sr-grid">' +
      '<div><label class="elk-lbl">كود العينة</label><input id="srCode" class="elk-in sr-codein" value="' + esc(nextCode(iso)) + '"></div>' +
      '<div><label class="elk-lbl">التاريخ</label><input id="srDate" class="elk-in" type="date" value="' + iso + '" onchange="SAMPLES.recode(this.value)"></div>' +
      '<div><label class="elk-lbl">العميل</label><input id="srClient" class="elk-in" placeholder="اسم العميل"></div>' +
      '<div><label class="elk-lbl">المشروع</label><input id="srProject" class="elk-in" placeholder="اسم المشروع"></div>' +
      '<div><label class="elk-lbl">الموقع</label><input id="srSite" class="elk-in" placeholder="الموقع"></div>' +
      '<div><label class="elk-lbl">الفني</label><input id="srTech" class="elk-in" placeholder="اسم الفني"></div>' +
      '</div>' +
      '<div class="elk-sub"><div class="elk-lbl">الاختبارات المطلوبة (الباقي بيتحسب «مش مطلوب» ومش بيوقف العينة)</div>' +
      '<div class="sr-ticks">' + TESTS.map(function (t, i) {
        return '<label class="sr-tick"><input type="checkbox" value="' + t[0] + '"' + (i < 3 ? ' checked' : '') + '><span>' + t[1] + '</span><i>' + t[2] + '</i></label>';
      }).join('') + '</div></div>' +
      '<div class="sr-foot"><button class="elk-b" onclick="SAMPLES.create()">تسجيل العينة وبدء الإدخال</button>' +
      '<button class="elk-b o" onclick="SAMPLES.closeModal()">إلغاء</button>' +
      '<span class="sr-hint">الكود بنظام المعمل (ST-S-سنة-رقم اليوم) وتقدر تعدله.</span></div></div>';
  }
  function recode(dateStr) { var e = $('srCode'); if (e) e.value = nextCode(dateStr); }
  function create() {
    var v = function (id) { var e = $(id); return e ? e.value.trim() : ''; };
    var tests = Array.prototype.slice.call(document.querySelectorAll('.sr-ticks input:checked')).map(function (b) { return b.value; });
    var code = v('srCode') || nextCode(v('srDate'));
    var s = byCode(code);
    if (!s) { s = { id: uid(), createdAt: Date.now(), f: {}, tests: [] }; _cache.unshift(s); }
    s.code = code; s.date = v('srDate') || stamp();
    s.client = v('srClient'); s.project = v('srProject'); s.site = v('srSite'); s.tech = v('srTech');
    tests.forEach(function (t) { if (s.tests.indexOf(t) < 0) s.tests.push(t); });
    s.u = Date.now();
    dbPut(s); closeModal(); openId = s.id; _currentId = s.id;
    applyMeta(s);
    var first = tests.filter(function (t) { return t !== 'Report'; })[0] || 'D6913';
    if (typeof window.switchTab === 'function') window.switchTab(first);
    refreshStrip(); renderPage();
    toast('اتسجلت العينة ' + code + ' — ابدأ القراءات واحفظ من الشريط', '#2e7d4f');
  }

  /* ════════════ strip inside every test tab ════════════ */
  function refreshStrip() {
    var code = gpi('gpi_sampleId');
    if (!code && _currentId) { var cu = byId(_currentId); if (cu) code = cu.code || ''; }
    var s = code ? byCode(code) : (_currentId ? byId(_currentId) : null);
    var mark = '', cls = '';
    if (_dirty) { mark = '— فيه تغييرات مش محفوظة' + (code ? ' · ' + code : ''); cls = 'warn'; }
    else if (s && !_dirty) { mark = 'محفوظة في السجل · آخر حفظ ' + hhmm(lastSaved(s) || s.u); cls = 'ok'; }
    else if (code) { mark = 'العينة ' + code + ' مش في السجل لسه'; cls = 'warn'; }
    else { mark = 'مفيش كود عينة — اكتبه في «بيانات الاختيار»'; cls = ''; }
    Array.prototype.forEach.call(document.querySelectorAll('.sr-strip-mark'), function (el) {
      el.textContent = mark; el.className = 'sr-strip-mark ' + cls;
    });
    Array.prototype.forEach.call(document.querySelectorAll('.sr-strip-code'), function (el) {
      el.textContent = code || '—';
    });
  }
  function markDirty() { if (!_dirty) { _dirty = true; refreshStrip(); } }
  function injectStrips() {
    TESTS.forEach(function (t) {
      if (t[0] === 'Report') return;
      var sec = sectionOf(t[0]); if (!sec || sec.querySelector('.sr-strip')) return;
      var d = document.createElement('div'); d.className = 'sr-strip no-print';
      d.innerHTML = '<b>سجل العينات</b>' +
        '<span class="sr-strip-code">—</span>' +
        '<span class="sr-strip-mark">—</span>' +
        '<button class="elk-b" onclick="SAMPLES.saveHere()">حفظ في السجل</button>' +
        '<button class="elk-b o" onclick="SAMPLES.newSample()">عينة جديدة</button>' +
        '<button class="elk-b o" onclick="switchTab(\'Samples\')">فتح السجل</button>';
      sec.insertBefore(d, sec.firstChild);
    });
  }

  /* ════════════ sidebar + routing ════════════ */
  function injectNav() {
    if ($('tabSamples')) return;
    var anchor = $('tabClients'); if (!anchor) return;
    var b = document.createElement('button');
    b.id = 'tabSamples'; b.className = 'sb-item'; b.setAttribute('onclick', "switchTab('Samples')");
    b.innerHTML = '<span class="sb-label">سجل العينات</span>';
    anchor.parentNode.insertBefore(b, anchor.nextSibling);
    var pg = document.createElement('div'); pg.id = 'pageSamples'; pg.style.display = 'none';
    var holder = $('pageClients'); if (holder) holder.parentNode.insertBefore(pg, holder.nextSibling);
  }
  function hookSwitch() {
    if (window.__srHooked) return; window.__srHooked = 1;
    var orig = window.switchTab;
    window.switchTab = function (tab) {
      var pg = $('pageSamples');
      if (tab === 'Samples') {
        document.body.classList.add('sr-samples-on');
        TESTS.forEach(function (t) { var sec = sectionOf(t[0]); if (sec) sec.classList.add('hidden'); });
        var hm = $('pageHome'), cl = $('pageClients');
        if (hm) hm.style.display = 'none'; if (cl) cl.style.display = 'none';
        var gp = $('globalProjectPanel'); if (gp) gp.style.display = 'none';
        var jt = $('jsonToolbar'); if (jt) jt.style.display = 'none';
        Array.prototype.forEach.call(document.querySelectorAll('#sidebarNav .sb-item'), function (x) { x.classList.remove('sb-active'); });
        var nb = $('tabSamples'); if (nb) nb.classList.add('sb-active');
        if (pg) pg.style.display = 'block';
        window.scrollTo(0, 0); renderPage(); return;
      }
      if (pg) pg.style.display = 'none';
      document.body.classList.remove('sr-samples-on');
      var nb2 = $('tabSamples'); if (nb2) nb2.classList.remove('sb-active');
      var r = orig.apply(this, arguments);
      /* keep the open sample's code visible after moving between tabs */
      try {
        if (_currentId && tab !== 'Samples') {
          var s0 = byId(_currentId);
          if (s0 && s0.code && !gpi('gpi_sampleId')) setGpi('gpi_sampleId', s0.code);
          refreshStrip();
        }
      } catch (e) {}
      return r;
    };
  }

  /* ════════════ hooks: platform saves + dirty tracking ════════════ */
  function hookSaves() {
    if (window.__srSaveHooked) return; window.__srSaveHooked = 1;
    var cts = window.confirmTabSaveJSON;
    if (typeof cts === 'function') {
      window.confirmTabSaveJSON = function () {
        var r = cts.apply(this, arguments);
        try { saveCurrent(curTabId(), true); } catch (e) {}
        return r;
      };
    }
    var as = window.asManualSave;
    if (typeof as === 'function') {
      window.asManualSave = function () { var r = as.apply(this, arguments); try { saveCurrent(curTabId(), true); } catch (e) {} return r; };
    }
    document.addEventListener('input', function (e) {
      var n = e.target; if (!n || !n.closest) return;
      if (n.closest('.sr-strip') || n.closest('#pageSamples') || n.closest('.sr-sheet') || n.closest('#srModal')) return;
      if (n.closest('[id^="section"]')) markDirty();
    }, true);
    document.addEventListener('change', function (e) {
      var n = e.target; if (!n || !n.id) return;
      if (n.id === 'gpi_sampleId') refreshStrip();
    }, true);
    setInterval(refreshStrip, 3000);
  }

  /* ════════════ demo rows ════════════ */
  function loadDemo() {
    var now = Date.now(), mk = function (tabs) { var f = {}; tabs.forEach(function (t, i) { f[t] = { p: pack('demo' + t + '\u00011'), u: now - (i + 1) * 3600000, n: 8 }; }); return f; };
    var demo = [
      { id: 'demo1', code: 'ST-S-26-358', date: '2026-12-24', client: 'مثال تجريبي', project: 'مشروع تجريبي', site: 'جدة', bh: 'BH-2', from: '1.50', to: '2.00', type: 'عينة مضطربة', tech: 'م. مثال', tests: ['D6913', 'D4318', 'D2216'], f: mk(['D6913', 'D4318']), u: now },
      { id: 'demo2', code: 'ST-S-26-357', date: '2026-12-23', client: 'مثال تجريبي', project: 'مشروع تجريبي', site: 'جدة', bh: 'BH-1', from: '3.00', to: '3.50', type: 'عينة مضطربة', tech: 'م. مثال', tests: ['D6913', 'D422', 'SoilClass'], f: mk(['D6913', 'D422', 'SoilClass']), u: now - 86400000 },
      { id: 'demo3', code: 'ST-S-26-356', date: '2026-12-22', client: 'مثال تجريبي', project: 'مشروع تجريبي', site: 'جدة', bh: 'TP-4', from: '0.30', to: '0.60', type: 'عينة مضطربة', tech: 'م. مثال', tests: ['CBR', 'D1557', 'Report'], f: mk(['CBR', 'D1557', 'Report']), u: now - 172800000 },
      { id: 'demo4', code: 'ST-S-26-355', date: '2026-12-22', client: 'مثال تجريبي', project: 'مشروع تجريبي', site: 'جدة', bh: 'BH-3', from: '6.00', to: '6.60', type: 'عينة جوفية (Core)', tests: ['D3080', 'D2216'], f: {}, u: now - 180000000 }
    ];
    var added = 0;
    demo.forEach(function (d) { if (!byCode(d.code)) { _cache.push(d); dbPut(d); added++; } });
    renderPage();
    toast(added ? 'اتضاف ' + added + ' عينة كمثال تجريبي' : 'المثال التجريبي موجود بالفعل', '#3a5a8c');
  }

  /* ════════════ CSS ════════════ */
  var CSS = [
    '.sr-hb{display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
    '.sr-ph-t{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '.sr-menu{display:none;align-items:center;gap:7px;background:#2f4b75;color:#fff;border:1px solid #fff;border-radius:10px;padding:8px 12px;font:700 .85rem Cairo,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.25)}',
    '.sr-menu-ic{display:inline-block;width:16px;height:2px;background:#fff;box-shadow:0 5px 0 #fff,0 -5px 0 #fff;margin:5px 0}',
    '.sr-filters{display:grid;grid-template-columns:2fr 1fr 1.1fr .9fr .9fr auto;gap:8px;align-items:center}',
    '.sr-q{min-width:0}',
    '.sr-thead{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap;margin-bottom:8px}',
    '.sr-thead h2{border:0!important;padding:0!important;margin:0!important}',
    '.sr-hint{font-size:.72rem;color:#6f6552}',
    '.sr-wrap{overflow-x:auto}',
    '.sr-t th{white-space:nowrap}.sr-t td{vertical-align:middle}',
    '.sr-code{color:#2f4b75;font-weight:800;letter-spacing:.02em;direction:ltr;display:inline-block}',
    '.sr-demo{font-size:.62rem;background:#eef3fb;border:1px solid #cfdcee;color:#3a5a8c;border-radius:8px;padding:0 6px;font-weight:700}',
    '.sr-sub{font-size:.7rem;color:#8b7f6a;margin-top:2px}',
    '.sr-chip{display:inline-block;border:1px solid;border-radius:12px;padding:1px 9px;font-size:.7rem;font-weight:800;white-space:nowrap}',
    '.sr-pill{display:inline-block;border-radius:10px;padding:0 7px;font-size:.66rem;font-weight:800}',
    '.sr-pill.ok{background:#e7f4ec;color:#2e7d4f}.sr-pill.miss{background:#fdf1e3;color:#b05a00}.sr-pill.na{background:#f1f3f6;color:#8b93a1}',
    '.sr-tpill{display:inline-block;direction:ltr;border-radius:9px;padding:0 6px;margin:1px;font-size:.64rem;font-weight:800;border:1px solid}',
    '.sr-tpill.ok{background:#e7f4ec;color:#2e7d4f;border-color:#bfdccb}',
    '.sr-tpill.miss{background:#fdf1e3;color:#b05a00;border-color:#eed3ad}',
    '.sr-tpill.na{background:#f1f3f6;color:#8b93a1;border-color:#dfe3e9}',
    '.sr-bar{height:4px;background:#eaecf0;border-radius:3px;margin-top:5px;width:96px;overflow:hidden}',
    '.sr-bar i{display:block;height:100%;background:#3a5a8c;border-radius:3px}',
    '.sr-act{white-space:nowrap;text-align:left}.sr-act .elk-b{padding:4px 10px;font-size:.7rem}',
    '.sr-std{font-size:.7rem;color:#6f6552;direction:ltr;text-align:right}',
    '.sr-fields{margin-bottom:4px}',
    '.sr-val{border:1px solid #dde3ec;background:#f8fafc;border-radius:5px;padding:6px 9px;font-size:.8rem;color:#2f4b75;font-weight:700;min-height:31px}',
    '.sr-modal{display:none;position:fixed;inset:0;background:rgba(20,28,44,.55);z-index:9998;align-items:flex-start;justify-content:center;padding:24px 12px;overflow:auto}',
    '.sr-sheet{background:#fff;border-radius:12px;width:760px;max-width:100%;box-shadow:0 24px 60px rgba(0,0,0,.3);font-family:Cairo,sans-serif}',
    '.sr-sheet-h{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:14px 18px;border-bottom:1px solid #e5e9f0;background:#f6f8fb;border-radius:12px 12px 0 0}',
    '.sr-sheet-t{font-size:1.05rem;font-weight:800;color:#2f4b75}',
    '.sr-sheet-s{font-size:.75rem;color:#6f6552;margin-top:2px}',
    '.sr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:14px 18px 4px}',
    '.sr-codein{direction:ltr;text-align:right;font-weight:800;color:#2f4b75}',
    '.sr-ticks{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px}',
    '.sr-tick{display:flex;align-items:center;gap:6px;border:1px solid #dde3ec;border-radius:6px;padding:6px 8px;font-size:.78rem;color:#2f4b75;cursor:pointer;background:#fff}',
    '.sr-tick input{margin:0}.sr-tick i{font-style:normal;margin-right:auto;font-size:.64rem;color:#9a8f7a;direction:ltr}',
    '.sr-foot{display:flex;gap:10px;align-items:center;padding:14px 18px;border-top:1px solid #e5e9f0;background:#f9fafc;border-radius:0 0 12px 12px;flex-wrap:wrap}',
    '.sr-dbody{padding:14px 18px 2px}',
    '.sr-strip{display:flex;align-items:center;gap:10px;background:#f2f6fc;border:1px solid #c9d7ea;border-right:4px solid #3a5a8c;border-radius:6px;padding:8px 12px;margin-bottom:12px;font-size:.76rem;color:#2f4b75;flex-wrap:wrap}',
    '.sr-strip b{font-size:.8rem}',
    '.sr-strip-code{font-weight:800;direction:ltr;background:#fff;border:1px solid #cfdcee;border-radius:6px;padding:1px 8px}',
    '.sr-strip-mark{font-size:.72rem;color:#6f6552}',
    '.sr-strip-mark.ok{color:#2e7d4f;font-weight:800}',
    '.sr-strip-mark.warn{color:#b05a00;font-weight:800}',
    '.sr-strip .elk-b:first-of-type{margin-right:auto}',
    '.sr-cards{display:none}',
    '.sr-card{border:1px solid #dde3ec;border-radius:8px;padding:10px 12px;margin-bottom:10px;background:#fff}',
    '.sr-card-h{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}',
    '.sr-card-r{display:flex;justify-content:space-between;gap:8px;font-size:.76rem;color:#4b5a75;margin-top:3px}',
    '.sr-card-r span:last-child{color:#8b7f6a}',
    '.sr-card-t{margin-top:7px;text-align:right}',
    '.sr-card-f{display:flex;align-items:center;justify-content:space-between;margin-top:8px}',
    '@media(max-width:900px){.sr-filters{grid-template-columns:1fr 1fr}.sr-grid{grid-template-columns:1fr 1fr}.sr-ticks{grid-template-columns:1fr 1fr}}',
    '@media(max-width:640px){.sr-filters{grid-template-columns:1fr}.sr-grid{grid-template-columns:1fr}.sr-ticks{grid-template-columns:1fr}',
    '.sr-t th,.sr-t td{padding:6px 5px;font-size:.72rem}.sr-bar{width:60px}.sr-hint{display:none}',
    '.elk-kp{grid-template-columns:1fr 1fr}.sr-wrap{display:none}.sr-cards{display:block}.sr-modal{padding:66px 10px 18px}',
    '#pageSamples .elk-ph{flex-direction:column;align-items:stretch;gap:8px}#pageSamples .elk-ph h1{font-size:1.1rem;line-height:1.2}',
    '#pageSamples .sr-hb{display:grid;grid-template-columns:1fr 1fr;gap:6px}#pageSamples .sr-hb .elk-b{padding:8px 6px;font-size:.72rem;text-align:center}',
    '.sr-strip .elk-b{padding:5px 9px;font-size:.7rem}}',
    '@media(max-width:900px){body.sr-samples-on #elkMenuBtn{display:none!important}}',
    '@media(max-width:768px){#pageSamples .sr-menu{display:inline-flex}}',
    'body.dark-mode .sr-sheet{background:#212631;color:#eef0f3}',
    'body.dark-mode .sr-sheet-h,body.dark-mode .sr-foot{background:#2a303c;border-color:#3d4556}',
    'body.dark-mode .sr-sheet-t,body.dark-mode .sr-code{color:#cfe0fb}',
    'body.dark-mode .sr-val{background:#161a21;border-color:#566073;color:#eef0f3}',
    'body.dark-mode .sr-tick{background:#212631;border-color:#3d4556;color:#e1e7f0}',
    'body.dark-mode .sr-strip{background:#2a303c;border-color:#3d4556;border-right-color:#cfe0fb;color:#e1e7f0}',
    'body.dark-mode .sr-strip-code{background:#161a21;border-color:#566073;color:#eef0f3}',
    'body.dark-mode .sr-strip-mark{color:#c5d2e6}',
    'body.dark-mode .sr-card{background:#212631;border-color:#3d4556}',
    'body.dark-mode .sr-card-r{color:#c5d2e6}',
    'body.dark-mode .sr-tpill.ok{background:#1e3a2b;border-color:#2f5a41;color:#a9dcbc}',
    'body.dark-mode .sr-tpill.miss{background:#3a2c18;border-color:#5c4526;color:#e8bd7a}',
    'body.dark-mode .sr-tpill.na{background:#2a303c;border-color:#3d4556;color:#9aa4b4}'
  ].join('\n');
  function injectCss() {
    if ($('srStyles')) return;
    var st = document.createElement('style'); st.id = 'srStyles'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* ════════════ boot ════════════ */
  function boot() {
    injectCss(); injectNav(); hookSwitch(); injectStrips(); hookSaves();
    dbOpen().then(function (db) { _db = db; return dbAll(); })
      .then(function (rows) {
        var list = rows || [];
        if (_cache.length) {
          /* a save may land before the database finishes opening — keep it */
          list.forEach(function (r) { if (!_cache.some(function (x) { return x.id === r.id; })) _cache.push(r); });
        } else { _cache = list; }
        if ($('pageSamples') && $('pageSamples').style.display !== 'none') renderPage();
        refreshStrip();
      }).catch(function () { refreshStrip(); });
  }
  function saveHere() { saveCurrent(curTabId(), false); }
  function menu() { document.body.classList.toggle('elk-nav-open'); }

  window.SAMPLES = {
    open: open, close: close, closeModal: closeModal, del: del, duplicate: duplicate, toggleRep: toggleRep,
    openSample: openSample, openTest: openTest, clearTest: clearTest,
    menu: menu,
    newSample: newSample, newSampleSheet: newSampleSheet, create: create, recode: recode,
    saveHere: saveHere, saveCurrent: saveCurrent, refreshStrip: refreshStrip,
    exportReg: exportReg, importPick: importPick, loadDemo: loadDemo,
    setF: function (k, v) { filter[k] = v; renderPage(); },
    clearF: function () { filter = { q: '', st: '', test: '', from: '', to: '', sort: 'new' }; renderPage(); },
    render: renderPage, _cache: function () { return _cache; }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
