/* Client register, project selector, home page, backup. Data lives in this browser (localStorage). */
(function () {
  var KEY = 'elk_registry_v1', PREV = 'elk_registry_prev';
  var FIX = ['project', 'client', 'location', 'reportNo', 'sampleId', 'engineer', 'testDate', 'reportDate', 'ambTemp', 'humidity', 'remarks'];
  var reg = { v: 1, clients: [], sel: { c: '', p: '' }, lastBackup: 0, used: {} };
  function uid(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&lt;'.replace('lt', 'gt')).replace(/"/g, '&quot;'); }
  function $(id) { return document.getElementById(id); }
  function load() {
    try { var r = JSON.parse(localStorage.getItem(KEY) || 'null'); if (r && r.clients) reg = r; } catch (e) {}
    reg.sel = reg.sel || { c: '', p: '' }; reg.used = reg.used || {};
    ensureLab();
  }
  function ensureLab() { reg.lab = reg.lab || {}; var a = reg.lab.acc = reg.lab.acc || {}; if (a.on === undefined) a.on = false; ['body', 'cert', 'scope', 'from', 'to'].forEach(function (k) { if (a[k] === undefined) a[k] = ''; }); a.fields = a.fields || []; return a; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(reg)); } catch (e) { alert('تعذر الحفظ في المتصفح'); } renderStatus(); }
  function client(id) { return reg.clients.filter(function (c) { return c.id === id; })[0]; }
  function project(c, id) { return c && c.projects.filter(function (p) { return p.id === id; })[0]; }
  function curC() { return client(reg.sel.c); }
  function curP() { return project(curC(), reg.sel.p); }
  function setV(id, v) { var e = $(id); if (e) { e.value = v == null ? '' : v; } }
  function getV(id) { var e = $(id); return e ? e.value : ''; }


  /* ---------- which tests show each field ---------- */
  var TESTS = [['D6913', 'تدرج التربة D6913'], ['D422', 'الهيدروميتر D7928'], ['D4318', 'حدود أتربرج D4318'], ['SoilClass', 'تصنيف التربة D2487'], ['D1557', 'الدمك D1557'], ['D2216', 'المحتوى المائي D2216'], ['D854', 'الكثافة النوعية D854'], ['CBR', 'نسبة التحمل CBR D1883'], ['SandCone', 'الكثافة الحقلية D1556'], ['BoringLog', 'سجل الجسة'], ['MultiBH', 'مقارنة الجسات'], ['D3080', 'القص المباشر D3080M'], ['Report', 'التقرير الكامل']];
  function showsIn(v, tab) { return v === 'all' || v === undefined || (Array.isArray(v) && v.indexOf(tab) >= 0); }
  function visLabel(v) { if (v === 'all' || v === undefined) return 'كل الاختبارات'; if (!v.length) return 'لا يظهر'; return v.length + ' من ' + TESTS.length + ' اختبار'; }
  function visList(v) { return v === 'all' || v === undefined ? TESTS.map(function (t) { return t[0]; }) : v.slice(); }
  function fixedVis(obj, key, dflt) { return obj.vis && obj.vis[key] !== undefined ? obj.vis[key] : dflt; }
  function cfTests(f) { if (f.tests !== undefined) return f.tests; return f.show === false ? [] : 'all'; }
  function visCtl(kind, key, v) {
    return '<details class="elk-vis"><summary>يظهر في: <span>' + visLabel(v) + '</span></summary><div class="elk-vis-l">' +
      '<label><input type="checkbox" data-t="*"' + (v === 'all' || v === undefined ? ' checked' : '') + ' onchange="ELKREG.vis(this,\'' + kind + '\',\'' + key + '\')"> الكل</label>' +
      TESTS.map(function (t) { return '<label><input type="checkbox" data-t="' + t[0] + '"' + (showsIn(v, t[0]) ? ' checked' : '') + ' onchange="ELKREG.vis(this,\'' + kind + '\',\'' + key + '\')"> ' + t[1] + '</label>'; }).join('') +
      '</div></details>';
  }
  function vis(el, kind, key) {
    var box = el.closest('.elk-vis'), t = el.getAttribute('data-t'), cur;
    var boxes = box.querySelectorAll('input[data-t]');
    if (t === '*') { Array.prototype.forEach.call(boxes, function (b) { b.checked = el.checked; }); }
    var sel = [];
    Array.prototype.forEach.call(boxes, function (b) { if (b.getAttribute('data-t') !== '*' && b.checked) sel.push(b.getAttribute('data-t')); });
    var all = sel.length === TESTS.length; box.querySelector('input[data-t="*"]').checked = all;
    var v = all ? 'all' : sel;
    var c = curC(), p = curP();
    if (kind === 'ct') { c.tests = v; }
    box.querySelector('summary span').textContent = visLabel(v);
    save(); applyVis(curTab);
  }
  function clientOn(c, tab) { return !!c && showsIn(c.tests, tab); }
  function markTests() {
    var c = curC(), sub = c && Array.isArray(c.tests);
    TESTS.forEach(function (t) { var b = $('tab' + t[0]); if (b) b.classList.toggle('sb-need', !!(sub && c.tests.indexOf(t[0]) >= 0)); });
  }
  function applyVis(tab) {
    markTests();
    var c = curC(), p = curP();
    setV('gpi_client', clientOn(c, tab) ? c.name : '');
    setV('gpi_project', p ? p.name : '');
    setV('gpi_location', p ? p.location : '');
    setV('gpi_engineer', p ? p.engineer : '');
    setV('gpi_reportNo', p ? p.reportNo : '');
    rebuildCustom(tab);
  }

  /* ---------- fill report fields from the selection ---------- */
  function fillReportFields() {
    var p = curP();
    applyVis(curTab);
    if (p) reg.used[p.id] = Date.now();
    if (typeof syncGlobalInfo === 'function') syncGlobalInfo();
  }
  function rebuildCustom(tab) {
    var box = $('globalCustomFields'); if (!box) return;
    Array.prototype.slice.call(box.querySelectorAll('[data-elk]')).forEach(function (n) { n.remove(); });
    var c = curC(), p = curP(), list = [];
    if (clientOn(c, tab)) {
      [['contact', 'الشخص المسؤول'], ['phone', 'الهاتف'], ['address', 'العنوان']].forEach(function (k) {
        if (c.showFix && c.showFix[k[0]]) list.push({ id: 'cx_' + k[0], name: k[1], value: c[k[0]] });
      });
      c.custom.forEach(function (f) { if (f.show !== false) list.push(f); });
    }
    if (p) p.custom.forEach(function (f) { if (f.show !== false) list.push(f); });
    tfList(tab).forEach(function (x) { if (x.show !== false) list.push({ id: 'tf_' + x.id, name: x.name, value: x.value }); });
    var tv = function (k) { var e = $('tx_' + tab + '_' + k); return e ? e.value : ''; };
    accrRows().forEach(function (x, i) { list.push({ id: 'acc_' + i, name: 'الاعتماد: ' + x[0], value: x[1] }); });
    list.unshift({ id: 'tx_tech', name: 'الفني القائم بالاختبار', value: tv('tech') });
    list.unshift({ id: 'tx_recv', name: 'تاريخ الاستلام', value: tv('recv') });
    list.forEach(function (f) {
      if (!String(f.value || '').trim() || !String(f.name || '').trim()) return;
      var w = document.createElement('div'); w.className = 'gpi-custom-wrap'; w.setAttribute('data-elk', '1');
      w.innerHTML = '<input class="gpi-custom-label" type="text" readonly value="' + esc(f.name) + '">' +
        '<input data-gpi-key="elk_' + esc(f.id) + '" type="text" readonly value="' + esc(f.value) + '">';
      box.appendChild(w);
    });
  }

  /* ---------- selector in every test tab ---------- */
  function renderSelector() {
    var sc = $('elk_selClient'), sp = $('elk_selProject'); if (!sc || !sp) return;
    sc.innerHTML = '<option value="">— اختر العميل —</option>' + reg.clients.map(function (c) {
      return '<option value="' + c.id + '"' + (c.id === reg.sel.c ? ' selected' : '') + '>' + esc(c.name || 'بدون اسم') + '</option>';
    }).join('');
    var c = curC();
    sp.innerHTML = '<option value="">— اختر المشروع —</option>' + (c ? c.projects : []).map(function (p) {
      return '<option value="' + p.id + '"' + (p.id === reg.sel.p ? ' selected' : '') + '>' + esc(p.name || 'بدون اسم') + '</option>';
    }).join('');
    var info = $('elk_pullInfo'), p = curP();
    if (info) info.textContent = p ? 'تُسحب من السجل: الموقع ' + (p.location || '—') + ' | المهندس ' + (p.engineer || '—') + ' | رقم التقرير ' + (p.reportNo || '—') : (reg.clients.length ? 'اختر العميل والمشروع لسحب البيانات تلقائياً.' : 'السجل فارغ. أضف عميلاً من صفحة سجل العملاء، أو اكتب البيانات يدوياً في التفاصيل.');
  }
  function pickClient(id) {
    reg.sel.c = id; var c = client(id); reg.sel.p = c && c.projects.length ? c.projects[0].id : '';
    save(); fillReportFields(); save(); renderAll();
  }
  function pickProject(id) { reg.sel.p = id; save(); fillReportFields(); save(); renderAll(); }
  /* ---------- register page ---------- */
  function cfRows(arr, kind) {
    return arr.map(function (f) {
      return '<div class="elk-cf"><input value="' + esc(f.name) + '" placeholder="اسم الحقل" oninput="ELKREG.cf(\'' + kind + '\',\'' + f.id + '\',\'name\',this.value)">' +
        '<input value="' + esc(f.value) + '" placeholder="القيمة" oninput="ELKREG.cf(\'' + kind + '\',\'' + f.id + '\',\'value\',this.value)">' +
        '<label class="elk-chk"><input type="checkbox"' + (f.show !== false ? ' checked' : '') + ' onchange="ELKREG.cf(\'' + kind + '\',\'' + f.id + '\',\'show\',this.checked)"> يظهر في رأس التقرير</label>' +
        '<button class="elk-x" onclick="ELKREG.cfDel(\'' + kind + '\',\'' + f.id + '\')">حذف</button></div>';
    }).join('');
  }
  function labCard() {
    var a = ensureLab();
    var f = function (k, l, t) { return '<div><label class="elk-lbl">' + l + '</label><input class="elk-in" type="' + (t || 'text') + '" value="' + esc(a[k]) + '" oninput="ELKREG.accSet(\'' + k + '\',this.value)"></div>'; };
    return '<div class="elk-card" id="elkLabCard" style="margin-top:14px"><h2>إعدادات المعمل: الاعتماد (SAC)</h2>' +
      '<label class="elk-chk"><input type="checkbox"' + (a.on ? ' checked' : '') + ' onchange="ELKREG.accSet(\'on\',this.checked)"> إظهار بيانات الاعتماد في التقرير الكامل</label>' +
      '<div class="elk-g3">' + f('body', 'جهة الاعتماد') + f('cert', 'رقم الشهادة') + f('scope', 'نطاق الاعتماد / الاختبارات المغطاة') + f('from', 'سريان من', 'date') + f('to', 'سريان إلى', 'date') + '</div>' +
      '<div class="elk-sub"><div class="elk-lbl">حقول إضافية (تسميها بنفسك)</div>' + a.fields.map(function (x) {
        return '<div class="elk-cf"><input placeholder="اسم الحقل" value="' + esc(x.name) + '" oninput="ELKREG.accF(\'' + x.id + '\',\'name\',this.value)"><input placeholder="القيمة" value="' + esc(x.value) + '" oninput="ELKREG.accF(\'' + x.id + '\',\'value\',this.value)"><button class="elk-b o danger" onclick="ELKREG.accFDel(\'' + x.id + '\')">حذف</button></div>'; }).join('') +
      '<button class="elk-b" onclick="ELKREG.accFAdd()">إضافة حقل</button></div>' +
      '<div class="elk-lbl" style="margin-top:10px">فاضية في الأول. مفيش حاجة بتتطبع إلا لو فعلت الخيار وكتبت البيانات بنفسك. بتتحفظ مع النسخة الاحتياطية.</div></div>';
  }
  function accSet(k, v) { var a = ensureLab(); a[k] = v; save(); rebuildCustom(curTab); if (k === 'on') renderClients(); }
  function accF(id, k, v) { ensureLab().fields.forEach(function (x) { if (x.id === id) x[k] = v; }); save(); rebuildCustom(curTab); }
  function accFAdd() { ensureLab().fields.push({ id: uid('a'), name: '', value: '' }); save(); renderClients(); }
  function accFDel(id) { var a = ensureLab(); a.fields = a.fields.filter(function (x) { return x.id !== id; }); save(); renderClients(); }
  function accrRows() {
    var a = ensureLab(); if (!a.on) return [];
    var rows = [['جهة الاعتماد', a.body], ['رقم الشهادة', a.cert], ['نطاق الاعتماد', a.scope], ['سريان من', a.from], ['سريان إلى', a.to]];
    a.fields.forEach(function (x) { rows.push([x.name, x.value]); });
    return rows.filter(function (x) { return String(x[0] || '').trim() && String(x[1] || '').trim(); });
  }
  function renderClients() {
    var pg = $('pageClients'); if (!pg) return;
    var c = curC(), p = curP();
    var list = '<table class="elk-t"><thead><tr><th>العميل</th><th>المشاريع</th></tr></thead><tbody>' + (reg.clients.length ? reg.clients.map(function (x) {
      return '<tr class="' + (x.id === reg.sel.c ? 'sel' : '') + '" onclick="ELKREG.pickClient(\'' + x.id + '\')"><td>' + esc(x.name || 'بدون اسم') + '</td><td>' + x.projects.length + '</td></tr>';
    }).join('') : '<tr><td colspan="2" class="elk-empty">لا يوجد عملاء بعد. اضغط "عميل جديد".</td></tr>') + '</tbody></table>';
    var det = '';
    if (c) {
      det += '<div class="elk-card"><h2>بيانات العميل</h2><div class="elk-g2">' +
        fld('اسم العميل', c.name, "ELKREG.setC('name',this.value)") + fld('الشخص المسؤول', c.contact, "ELKREG.setC('contact',this.value)", fx(c, 'contact')) +
        fld('الهاتف', c.phone, "ELKREG.setC('phone',this.value)", fx(c, 'phone')) + fld('العنوان', c.address, "ELKREG.setC('address',this.value)", fx(c, 'address')) + '</div>' +
        '<div class="elk-sub"><div class="elk-lbl">الاختبارات التي يحتاجها هذا العميل (تظهر بياناته في تقارير هذه الاختبارات فقط)</div>' + visCtl('ct', 'tests', c.tests).replace('<details class="elk-vis">', '<details class="elk-vis" open>') + '</div>' +
        '<div class="elk-sub"><div class="elk-lbl">حقول إضافية (تكتب اسمها بنفسك)</div>' + cfRows(c.custom, 'c') +
        '<button class="elk-b" onclick="ELKREG.cfAdd(\'c\')">إضافة حقل</button></div>' +
        '<div class="elk-actions"><button class="elk-b o danger" onclick="ELKREG.delClient()">حذف العميل</button></div></div>';
      det += '<div class="elk-card"><h2>مشاريع العميل</h2><table class="elk-t"><thead><tr><th>المشروع</th><th>الموقع</th><th>المهندس</th><th>رقم التقرير</th></tr></thead><tbody>' +
        (c.projects.length ? c.projects.map(function (x) {
          return '<tr class="' + (x.id === reg.sel.p ? 'sel' : '') + '" onclick="ELKREG.pickProject(\'' + x.id + '\')"><td>' + esc(x.name || 'بدون اسم') + '</td><td>' + esc(x.location) + '</td><td>' + esc(x.engineer) + '</td><td>' + esc(x.reportNo) + '</td></tr>';
        }).join('') : '<tr><td colspan="4" class="elk-empty">لا توجد مشاريع.</td></tr>') + '</tbody></table>' +
        '<div class="elk-actions"><button class="elk-b" onclick="ELKREG.newProject()">مشروع جديد</button></div></div>';
      if (p) {
        det += '<div class="elk-card"><h2>بيانات المشروع (تُسحب تلقائياً إلى كل التقارير)</h2><div class="elk-g3">' +
          fld('اسم المشروع', p.name, "ELKREG.setP('name',this.value)") + fld('الموقع', p.location, "ELKREG.setP('location',this.value)") + fld('المهندس', p.engineer, "ELKREG.setP('engineer',this.value)") +
          fld('رقم التقرير', p.reportNo, "ELKREG.setP('reportNo',this.value)") + '</div>' +
          '<div class="elk-sub"><div class="elk-lbl">حقول إضافية للمشروع</div>' + cfRows(p.custom, 'p') +
          '<button class="elk-b" onclick="ELKREG.cfAdd(\'p\')">إضافة حقل</button></div>' +
          '<div class="elk-actions"><button class="elk-b o danger" onclick="ELKREG.delProject()">حذف المشروع</button></div></div>';
      }
    } else det = '<div class="elk-card elk-empty">اختر عميلاً من القائمة أو أضف عميلاً جديداً.</div>';
    pg.innerHTML = '<div class="elk-card elk-active"><b>العمل الحالي:</b> العميل ' + esc(c ? c.name : '—') + ' | المشروع ' + esc(p ? p.name : '—') + ' <span class="elk-lbl">(اختيارك هنا هو الحالي. أي اختبار تفتحه بعد كده بيسحب بيانات العميل والمشروع تلقائيا حسب اختبارات العميل المعلّمة)</span></div><div class="elk-ph"><h1>سجل العملاء</h1><div><button class="elk-b" onclick="ELKREG.newClient()">عميل جديد</button> ' +
      '<button class="elk-b o" onclick="ELKREG.exportBackup()">حفظ نسخة احتياطية</button> <button class="elk-b o" onclick="ELKREG.importPick()">استيراد نسخة</button></div></div>' +
      '<div class="elk-cols"><div class="elk-card"><h2>العملاء (' + reg.clients.length + ')</h2>' + list + '</div><div>' + det + '</div></div>' + labCard();
  }
  function fx(c, k) { return '<label class="elk-chk"><input type="checkbox"' + (c.showFix && c.showFix[k] ? ' checked' : '') + ' onchange="ELKREG.fx(\'' + k + '\',this.checked)"> يظهر في رأس التقرير</label>'; }
  function setFx(k, v) { var c = curC(); if (!c) return; c.showFix = c.showFix || {}; c.showFix[k] = v; save(); applyVis(curTab); }
  function fld(label, val, h, vc) { return '<div><label class="elk-lbl">' + label + '</label><input class="elk-in" value="' + esc(val) + '" oninput="' + h + '">' + (vc || '') + '</div>'; }
  function setC(k, v) { var c = curC(); if (!c) return; c[k] = v; save(); renderSelector(); var rows = document.querySelectorAll('#pageClients .elk-t')[0]; if (k === 'name' && rows) renderListOnly(); }
  function renderListOnly() { var t = document.querySelectorAll('#pageClients .elk-t')[0]; if (!t) return; Array.prototype.forEach.call(t.querySelectorAll('tbody tr.sel td:first-child'), function (td) { var c = curC(); td.textContent = c.name || 'بدون اسم'; }); }
  function setP(k, v) { var p = curP(); if (!p) return; p[k] = v; save(); renderSelector(); if (k !== 'name') return; var tr = document.querySelector('#pageClients .elk-cols > div tr.sel td:first-child'); if (tr) tr.textContent = v || 'بدون اسم'; }
  function target(kind) { return kind === 'c' ? curC() : curP(); }
  function cf(kind, id, k, v) { var t = target(kind); if (!t) return; t.custom.forEach(function (f) { if (f.id === id) f[k] = v; }); save(); }
  function cfAdd(kind) { var t = target(kind); if (!t) return; t.custom.push({ id: uid('f'), name: '', value: '', show: true }); save(); renderClients(); var ins = document.querySelectorAll('#pageClients .elk-cf'); }
  function cfDel(kind, id) { var t = target(kind); if (!t) return; var f = t.custom.filter(function (x) { return x.id === id; })[0]; if (!confirm('حذف الحقل "' + (f && f.name || '') + '" وقيمته؟')) return; t.custom = t.custom.filter(function (x) { return x.id !== id; }); save(); renderClients(); }
  function newClient() { var c = { id: uid('c'), name: 'عميل جديد', contact: '', phone: '', address: '', custom: [], projects: [], tests: 'all' }; reg.clients.push(c); reg.sel.c = c.id; reg.sel.p = ''; save(); renderAll(); }
  function newProject() { var c = curC(); if (!c) return; var p = { id: uid('p'), name: 'مشروع جديد', location: '', engineer: '', reportNo: '', custom: [] }; c.projects.push(p); reg.sel.p = p.id; save(); fillReportFields(); save(); renderAll(); }
  function delClient() { var c = curC(); if (!c || !confirm('حذف العميل "' + c.name + '" وكل مشاريعه من السجل؟ (يمكنك الاسترجاع من نسخة احتياطية فقط)')) return; reg.clients = reg.clients.filter(function (x) { return x !== c; }); reg.sel = { c: '', p: '' }; save(); renderAll(); }
  function delProject() { var c = curC(), p = curP(); if (!p || !confirm('حذف المشروع "' + p.name + '" من السجل؟')) return; c.projects = c.projects.filter(function (x) { return x !== p; }); reg.sel.p = c.projects.length ? c.projects[0].id : ''; save(); fillReportFields(); save(); renderAll(); }

  /* ---------- backup ---------- */
  function exportBackup() {
    var o = { type: 'elkasaby-registry', version: 1, exportedAt: new Date().toISOString(), registry: reg };
    var blob = new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    var d = new Date(); a.download = 'elkasaby-clients-' + d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    reg.lastBackup = Date.now(); save(); renderAll();
  }
  function importPick() { var i = $('elk_importFile'); if (i) { i.value = ''; i.click(); } }
  function importFile(ev) {
    var f = ev.target.files && ev.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var o = JSON.parse(r.result);
        if (!o || o.type !== 'elkasaby-registry' || !o.registry || !Array.isArray(o.registry.clients)) { alert('هذا الملف ليس نسخة احتياطية لسجل العملاء'); return; }
        var n = o.registry.clients.length, pr = o.registry.clients.reduce(function (s, c) { return s + (c.projects || []).length; }, 0);
        if (!confirm('سيتم استبدال السجل الحالي بنسخة فيها ' + n + ' عميل و' + pr + ' مشروع. المتابعة؟')) return;
        try { localStorage.setItem(PREV, JSON.stringify(reg)); } catch (e) {}
        reg = o.registry; ensureLab(); reg.sel = reg.sel || { c: '', p: '' }; reg.used = reg.used || {};
        reg.clients.forEach(function (c) { c.custom = c.custom || []; c.projects = c.projects || []; c.projects.forEach(function (p) { p.custom = p.custom || []; }); });
        save(); renderAll();
      } catch (e) { alert('تعذرت قراءة الملف'); }
    };
    r.readAsText(f);
  }

  /* ---------- home page + status bar ---------- */
  var TABS = [['D6913', 'تدرج التربة D6913'], ['D422', 'الهيدروميتر D7928'], ['D4318', 'حدود أتربرج D4318'], ['SoilClass', 'تصنيف التربة D2487'], ['D1557', 'الدمك D1557'], ['D2216', 'المحتوى المائي D2216'], ['D854', 'الكثافة النوعية D854'], ['CBR', 'نسبة التحمل CBR D1883'], ['SandCone', 'الكثافة الحقلية D1556']];
  function ago(ts) { if (!ts) return 'لم تُحفظ بعد'; var d = Math.floor((Date.now() - ts) / 86400000); return d <= 0 ? 'اليوم' : 'منذ ' + d + ' يوم'; }
  function renderHome() {
    var pg = $('pageHome'); if (!pg) return;
    var np = reg.clients.reduce(function (s, c) { return s + c.projects.length; }, 0);
    var done = TABS.filter(function (t) { var b = $('badge_' + t[0]); return b && b.classList.contains('done'); });
    var c = curC(), p = curP();
    var rows = [];
    reg.clients.forEach(function (x) { x.projects.forEach(function (y) { rows.push({ c: x, p: y, t: reg.used[y.id] || 0 }); }); });
    rows.sort(function (a, b) { return b.t - a.t; });
    pg.innerHTML = '<div class="elk-ph"><h1>لوحة التحكم</h1><div><button class="elk-b" onclick="switchTab(\'D6913\')">فتح الاختبارات</button> <button class="elk-b o" onclick="switchTab(\'Clients\')">سجل العملاء</button> <button class="elk-b o" onclick="ELKVER.panel()">إعدادات</button></div></div>' +
      '<div class="elk-kp"><div><b>' + reg.clients.length + '</b><span>العملاء</span></div><div><b>' + np + '</b><span>المشاريع</span></div><div><b>' + done.length + '</b><span>اختبارات عليها بيانات الآن</span></div><div><b>' + (reg.lastBackup ? ago(reg.lastBackup) : '—') + '</b><span>آخر نسخة احتياطية</span></div></div>' +
      '<div class="elk-cols"><div class="elk-card"><h2>المشاريع (الأحدث استخداماً أولاً)</h2><table class="elk-t"><thead><tr><th>المشروع</th><th>العميل</th><th>رقم التقرير</th><th>آخر استخدام</th></tr></thead><tbody>' +
      (rows.length ? rows.slice(0, 12).map(function (r) { return '<tr onclick="ELKREG.openProject(\'' + r.c.id + '\',\'' + r.p.id + '\')"><td>' + esc(r.p.name) + '</td><td>' + esc(r.c.name) + '</td><td>' + esc(r.p.reportNo) + '</td><td>' + (r.t ? ago(r.t) : '—') + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="elk-empty">لا توجد مشاريع بعد. ابدأ من سجل العملاء.</td></tr>') + '</tbody></table></div>' +
      '<div><div class="elk-card"><h2>المشروع الحالي</h2>' + (p ? '<div class="elk-cur"><b>' + esc(p.name) + '</b><br>العميل: ' + esc(c.name) + '<br>الموقع: ' + esc(p.location || '—') + '<br>رقم التقرير: ' + esc(p.reportNo || '—') + '</div><div class="elk-actions"><button class="elk-b" onclick="switchTab(\'D6913\')">متابعة العمل</button> <button class="elk-b o" onclick="switchTab(\'Clients\')">تغيير</button></div>' : '<div class="elk-empty">لم يُختر مشروع.</div>') + '</div>' +
      '<div class="elk-card"><h2>اختبارات عليها بيانات</h2>' + (done.length ? done.map(function (t) { return '<span class="elk-tag">' + t[1] + '</span>'; }).join(' ') : '<span class="elk-empty">لا توجد بيانات مُدخلة.</span>') + '</div>' +
      '<div class="elk-card"><h2>النسخ الاحتياطي</h2><div>آخر نسخة: ' + ago(reg.lastBackup) + '</div><div class="elk-actions"><button class="elk-b" onclick="ELKREG.exportBackup()">حفظ نسخة الآن</button> <button class="elk-b o" onclick="ELKREG.importPick()">استيراد</button></div></div></div></div>';
  }
  function renderStatus() {
    var s = $('elkStatusTxt'); if (!s) return;
    var c = curC(), p = curP(), old = reg.clients.length && (!reg.lastBackup || Date.now() - reg.lastBackup > 7 * 86400000);
    s.innerHTML = '<span>البيانات محفوظة على هذا الجهاز فقط</span><span>العميل: ' + esc(c ? c.name : '—') + ' | المشروع: ' + esc(p ? p.name : '—') + '</span><span class="' + (old ? 'elk-warn' : '') + '">آخر نسخة احتياطية: ' + ago(reg.lastBackup) + (old ? ' (يُنصح بحفظ نسخة)' : '') + '</span>';
  }
  function renderAll() { markTests(); renderSelector(); renderClients(); renderHome(); renderStatus(); }
  function openProject(cid, pid) { reg.sel.c = cid; reg.sel.p = pid; save(); fillReportFields(); save(); renderAll(); switchTab('D6913'); }


  /* ---------- per-tab test info (sample, dates, lab conditions) ---------- */
  var KEYS = ['sample', 'test', 'report', 'temp', 'hum', 'recv', 'tech'];
  var GPI = { sample: 'gpi_sampleId', test: 'gpi_testDate', report: 'gpi_reportDate', temp: 'gpi_ambTemp', hum: 'gpi_humidity' };
  var LBL = { sample: 'رقم العينة', test: 'تاريخ الاختبار', report: 'تاريخ التقرير', temp: 'حرارة المختبر (C)', hum: 'الرطوبة النسبية (%)', recv: 'تاريخ الاستلام', tech: 'الفني القائم بالاختبار' };
  var TABINFO = {
    D6913: { own: { sample: 'sampleId', test: 'testDate' }, add: ['report', 'temp', 'hum'] },
    D1557: { own: { sample: 'proctor_sampleId', test: 'proctor_testDate', report: 'prc_reportDate' }, add: ['temp', 'hum'] },
    D4318: { own: { sample: 'd4318_sampleId', test: 'd4318_testDate' }, add: ['temp', 'hum'] },
    D854: { own: { temp: 'd854_ambTemp', hum: 'd854_humidity' }, add: ['sample', 'test'] },
    CBR: { own: { sample: 'cbr_sampleId', test: 'cbr_testDate' }, add: ['temp', 'hum'] },
    SandCone: { own: {}, add: ['sample', 'test', 'report'] },
    Report: { own: {}, add: ['report', 'test', 'temp', 'hum'] },
    D2166: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D1586: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D2435: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D2850: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D4767: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D2434: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D5084: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D6951: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D2974: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D4253: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D2573: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D4972: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, C1580: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] },
    D422: { own: {}, add: ['sample', 'test', 'report', 'temp', 'hum'] }, D2216: { own: {}, add: [] }, D3080: { own: {}, add: [] }, BoringLog: { own: {}, add: [] }, MultiBH: { own: {}, add: [] }
  };
  Object.keys(TABINFO).forEach(function (t) { TABINFO[t].add = TABINFO[t].add.concat(['recv', 'tech']); });
  if (window.NT) NT.tabs.forEach(function (t) { TESTS.push([t.code, t.label]); });
  var DUP = ['prc_projectName', 'prc_reportNo', 'prc_client', 'prc_location', 'prc_testedBy', 'cbr_projectName', 'cbr_engineer'];
  var curTab = 'D6913';
  function tabFieldId(tab, k) { var c = TABINFO[tab]; if (!c) return ''; return c.own[k] || (c.add.indexOf(k) >= 0 ? 'tx_' + tab + '_' + k : ''); }
  function tfList(tab) { reg.tabFields = reg.tabFields || {}; return reg.tabFields[tab] = reg.tabFields[tab] || []; }
  function tfRender(tab) {
    var box = $('txcf_' + tab); if (!box) return;
    box.innerHTML = tfList(tab).map(function (x) {
      return '<div class="elk-cf"><input placeholder="اسم الحقل" value="' + esc(x.name) + '" oninput="ELKREG.tfSet(\'' + tab + '\',\'' + x.id + '\',\'name\',this.value)"><input placeholder="القيمة" value="' + esc(x.value) + '" oninput="ELKREG.tfSet(\'' + tab + '\',\'' + x.id + '\',\'value\',this.value)">' +
        '<label class="elk-chk"><input type="checkbox"' + (x.show !== false ? ' checked' : '') + ' onchange="ELKREG.tfSet(\'' + tab + '\',\'' + x.id + '\',\'show\',this.checked)"> يظهر في التقرير</label>' +
        '<button class="elk-b o danger" onclick="ELKREG.tfDel(\'' + tab + '\',\'' + x.id + '\')">حذف</button></div>';
    }).join('') + '<button class="elk-b" onclick="ELKREG.tfAdd(\'' + tab + '\')">إضافة حقل</button>';
  }
  function tfAdd(tab) { tfList(tab).push({ id: uid('t'), name: '', value: '', show: true }); save(); tfRender(tab); }
  function tfSet(tab, id, k, v) { tfList(tab).forEach(function (x) { if (x.id === id) x[k] = v; }); save(); rebuildCustom(tab); }
  function tfDel(tab, id) { reg.tabFields[tab] = tfList(tab).filter(function (x) { return x.id !== id; }); save(); tfRender(tab); rebuildCustom(tab); }
  function injectTabInfo() {
    var today = new Date().toISOString().slice(0, 10);
    Object.keys(TABINFO).forEach(function (tab) {
      var sec = $('section' + tab), cfg = TABINFO[tab]; if (!sec || $('txcard_' + tab)) return;
      var f = cfg.add.map(function (k) {
        var type = (k === 'test' || k === 'report' || k === 'recv') ? 'date' : (k === 'temp' || k === 'hum') ? 'number' : 'text';
        var extra = type === 'number' ? ' step="0.1"' : '';
        return '<div><label class="elk-lbl">' + LBL[k] + '</label><input class="elk-in" id="tx_' + tab + '_' + k + '" type="' + type + '"' + extra + (type === 'date' && k !== 'recv' ? ' value="' + today + '"' : '') + '></div>';
      }).join('');
      var d = document.createElement('div'); d.id = 'txcard_' + tab; d.className = 'elk-card elk-tabinfo';
      d.innerHTML = '<h2>بيانات الاختبار</h2><div class="elk-g3">' + f + '</div><div class="elk-sub"><div class="elk-lbl">حقول إضافية للاختبار (تسميها بنفسك)</div><div id="txcf_' + tab + '"></div></div>';
      sec.insertBefore(d, sec.firstChild); tfRender(tab);
    });
  }
  function hideDup() {
    DUP.forEach(function (id) {
      var el = $(id); if (!el) return;
      var w = el.closest('.cbr-field') || el.parentElement;
      if (w && w.querySelectorAll('input,select,textarea').length === 1) w.style.display = 'none'; else el.style.display = 'none';
    });
  }
  function syncTabInfo(tab) {
    KEYS.forEach(function (k) {
      var id = tabFieldId(tab, k), el = id ? $(id) : null, g = $(GPI[k]);
      if (g) g.value = el ? el.value : '';
    });
    rebuildCustom(tab);
  }
  document.addEventListener('input', function (e) { var id = e.target && e.target.id; if (!id) return; KEYS.forEach(function (k) { if (tabFieldId(curTab, k) === id) syncTabInfo(curTab); }); }, true);
  document.addEventListener('change', function (e) { var id = e.target && e.target.id; if (!id) return; KEYS.forEach(function (k) { if (tabFieldId(curTab, k) === id) syncTabInfo(curTab); }); }, true);

  /* ---------- navigation ---------- */
  var _st = window.switchTab;
  window.switchTab = function (tab) {
    var main = document.querySelector('main');
    var pages = { Home: 'pageHome', Clients: 'pageClients' };
    if (pages[tab]) {
      Array.prototype.forEach.call(main.children, function (el) { if (/^section/.test(el.id)) el.classList.add('hidden'); });
      ['pageHome', 'pageClients'].forEach(function (id) { var e = $(id); if (e) e.style.display = id === pages[tab] ? '' : 'none'; });
      var gp = $('globalProjectPanel'); if (gp) gp.style.display = 'none'; var jt = $('jsonToolbar'); if (jt) jt.style.display = 'none';
      Array.prototype.forEach.call(document.querySelectorAll('#sidebarNav .sb-item'), function (b) { b.classList.remove('sb-active'); });
      var tb = $('tab' + tab); if (tb) tb.classList.add('sb-active');
      if (tab === 'Home') renderHome(); else renderClients();
      window.scrollTo(0, 0);
      return;
    }
    ['pageHome', 'pageClients'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });
    var gp2 = $('globalProjectPanel'); if (gp2) gp2.style.display = 'none'; var jt2 = $('jsonToolbar'); if (jt2) jt2.style.display = '';
    var tb2 = $('tabHome'), tb3 = $('tabClients'); if (tb2) tb2.classList.remove('sb-active'); if (tb3) tb3.classList.remove('sb-active');
    if (window.NT && NT.tabs.some(function (t) { return t.code === tab; })) {
      var mn = document.querySelector('main');
      Array.prototype.forEach.call(mn.children, function (el) { if (/^section/.test(el.id)) el.classList.add('hidden'); });
      var sx = $('section' + tab); if (sx) sx.classList.remove('hidden');
      Array.prototype.forEach.call(document.querySelectorAll('#sidebarNav .sb-item'), function (b) { b.classList.remove('sb-active'); });
      var tbx = $('tab' + tab); if (tbx) tbx.classList.add('sb-active');
      curTab = tab; syncTabInfo(tab); applyVis(tab); window.scrollTo(0, 0); return;
    }
    curTab = tab; var r = _st.apply(this, arguments); syncTabInfo(tab); applyVis(tab); return r;
  };

  /* ---------- keep the interface free of emoji ---------- */
  var EMO = /[\u{1F000}-\u{1FAFF}\u2600-\u27BF\u2B00-\u2BFF\u2300-\u23FF\uFE0F\u200D]/gu;
  function clean(root) {
    var w = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) { var t = n.parentNode && n.parentNode.nodeName; if (t === 'SCRIPT' || t === 'STYLE' || t === 'TEXTAREA' || (n.parentNode && n.parentNode.id === 'RESULT')) return NodeFilter.FILTER_REJECT; return EMO.test(n.nodeValue) ? (EMO.lastIndex = 0, NodeFilter.FILTER_ACCEPT) : (EMO.lastIndex = 0, NodeFilter.FILTER_REJECT); }
    });
    var list = [], n; while ((n = w.nextNode())) list.push(n);
    list.forEach(function (t) { t.nodeValue = t.nodeValue.replace(EMO, '').replace(/^\s{2,}/, ' '); });
  }
  var _ct = null;
  function scheduleClean() { if (_ct) return; _ct = setTimeout(function () { _ct = null; try { obs.disconnect(); clean(); } finally { obs.observe(document.body, { childList: true, subtree: true, characterData: true }); } }, 250); }
  var obs = new MutationObserver(scheduleClean);

  window.ELKREG = { tfAdd: tfAdd, tfSet: tfSet, tfDel: tfDel, accSet: accSet, accF: accF, accFAdd: accFAdd, accFDel: accFDel, accrRows: accrRows, pickClient: pickClient, pickProject: pickProject, setC: setC, setP: setP, cf: cf, cfAdd: cfAdd, cfDel: cfDel,
    newClient: newClient, newProject: newProject, delClient: delClient, delProject: delProject, exportBackup: exportBackup, vis: vis, fx: setFx, importPick: importPick,
    importFile: importFile, openProject: openProject, clean: clean, get: function () { return reg; } };

  document.addEventListener('DOMContentLoaded', function () {
    load();
    var bar = document.createElement('div'); bar.id = 'elkStatus'; bar.className = 'no-print';
    bar.innerHTML = '<div id="elkStatusTxt"></div><div id="elkStatusBtns"></div>';
    document.body.appendChild(bar);
    var sb = $('elkStyleBtn'), ai = $('asIndicator');
    if (sb) $('elkStatusBtns').appendChild(sb);
    if (ai) $('elkStatusBtns').appendChild(ai);
    setTimeout(function () { var a2 = $('asIndicator'); if (a2) $('elkStatusBtns').appendChild(a2); }, 1500);
    if (window.NT) NT.init(); injectTabInfo(); hideDup(); syncTabInfo('D6913');
    renderAll();
    clean(); obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    if (!window.__ELK_NO_HOME) window.switchTab('Home');
  });
})();
