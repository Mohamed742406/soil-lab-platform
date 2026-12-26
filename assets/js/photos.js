/* ══════════════════════════════════════════════════════════════════════
   صورة الفورمة الورقية (الدرفت) — صورة لكل تبويب لوحده
   • الصورة بتتحفظ في IndexedDB (مش في السجل) عشان حجمها كبير، وفهرس صغير
     في localStorage بيقول أي عينة عندها صورة وأي تبويب.
   • كمبيوتر: لوحة ثابتة على جنب التبويب فيها الصورة، بتكبر بالضغط عليها،
     وبتحجز مساحتها جنب خانات الإدخال.
   • موبايل: زرار عائم يفتح الصورة فوق الشاشة وهو بيدخل الأرقام.
   • مفيش أي قراءة أوتوماتيك للأرقام — الصورة للعين بس.

   ملف مستقل — لا يعدّل أي ملف تاني.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var DB = 'elk_draft_photos', STORE = 'ph', IDX_KEY = 'elk_draft_photos_idx_v1';
  var DOCK_KEY = 'elk_photo_dock_state';
  var TABS = ['D6913', 'D422', 'D4318', 'SoilClass', 'D1557', 'D2216', 'D854', 'CBR', 'SandCone', 'D3080'];
  var TAB_LABEL = {
    D6913: 'التدرج D6913', D422: 'الهيدروميتر D7928', D4318: 'أتربرج D4318', SoilClass: 'التصنيف D2487',
    D1557: 'الدمك D1557', D2216: 'المحتوى المائي D2216', D854: 'الكثافة النوعية D854',
    CBR: 'CBR D1883', SandCone: 'الساند كون D1556', D3080: 'القص المباشر D3080'
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function cleanCode(v) {
    v = String(v == null ? '' : v).trim();
    return (v === '\u2014' || v === '-' || v === '') ? '' : v;
  }
  function code() {
    /* 1) الشريط اللي محمد شايفه في التبويب الحالي (سجل العينات) */
    var t = tab(), sec = t ? $('section' + t) : null;
    var sc = (sec || document).querySelector('.sr-strip-code');
    var v = sc ? cleanCode(sc.textContent) : '';
    if (v) return v;
    /* 2) الخانة العامة المخفية */
    var g = $('gpi_sampleId');
    v = g ? cleanCode(g.value) : '';
    if (v) return v;
    /* 3) خانة كود العينة جوه التبويب نفسه */
    var ids = ['sampleId', 'proctor_sampleId', 'd4318_sampleId', 'd2216_sampleId', 'cbr_sampleId',
      'tx_D422_sample', 'tx_D854_sample', 'tx_SandCone_sample', 'ds_sample', 'tx_D2166_sample'];
    for (var i = 0; i < ids.length; i++) { var e = $(ids[i]); if (e) { v = cleanCode(e.value); if (v) return v; } }
    /* 4) أي شريط ظاهر على الشاشة */
    var all = document.querySelectorAll('.sr-strip-code');
    for (var j = 0; j < all.length; j++) {
      var el = all[j];
      if (!el.offsetParent) continue;
      v = cleanCode(el.textContent); if (v) return v;
    }
    return '';
  }
  function tab() {
    try { if (typeof currentTab !== 'undefined' && currentTab) return currentTab; } catch (e) {}
    return window.currentTab || '';
  }
  function key(c, t) { return c + '|' + t; }

  /* ── فهرس صغير في localStorage ── */
  function idx() { try { var o = JSON.parse(localStorage.getItem(IDX_KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } }
  function idxSet(o) { try { localStorage.setItem(IDX_KEY, JSON.stringify(o)); } catch (e) {} }

  /* ── التخزين في IndexedDB ── */
  function dbOpen() {
    return new Promise(function (res) {
      try {
        if (!window.indexedDB) return res(null);
        var r = indexedDB.open(DB, 1);
        r.onupgradeneeded = function () { try { r.result.createObjectStore(STORE); } catch (e) {} };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { res(null); };
        r.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function dbPut(k, rec) {
    return dbOpen().then(function (db) {
      return new Promise(function (res) {
        if (!db) return res(false);
        try {
          var t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(rec, k);
          t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); }; t.onabort = function () { res(false); };
        } catch (e) { res(false); }
      });
    });
  }
  function dbGet(k) {
    return dbOpen().then(function (db) {
      return new Promise(function (res) {
        if (!db) return res(null);
        try {
          var q = db.transaction(STORE, 'readonly').objectStore(STORE).get(k);
          q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); };
        } catch (e) { res(null); }
      });
    });
  }
  function dbDel(k) {
    return dbOpen().then(function (db) {
      return new Promise(function (res) {
        if (!db) return res(false);
        try {
          var t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(k);
          t.oncomplete = function () { res(true); }; t.onerror = function () { res(false); };
        } catch (e) { res(false); }
      });
    });
  }

  /* ── ضغط الصورة قبل الحفظ ── */
  function compress(file, maxSide, q) {
    return new Promise(function (res) {
      try {
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          try {
            var w = img.naturalWidth || img.width, h = img.naturalHeight || img.height;
            var s = Math.min(1, maxSide / Math.max(w, h));
            w = Math.round(w * s); h = Math.round(h * s);
            var c = document.createElement('canvas'); c.width = w; c.height = h;
            c.getContext('2d').drawImage(img, 0, 0, w, h);
            var data = c.toDataURL('image/jpeg', q);
            URL.revokeObjectURL(url);
            res({ data: data, w: w, h: h });
          } catch (e) { URL.revokeObjectURL(url); res(null); }
        };
        img.onerror = function () { URL.revokeObjectURL(url); res(null); };
        img.src = url;
      } catch (e) { res(null); }
    });
  }

  function toast(msg, color) {
    try { if (typeof showJSONToast === 'function') { showJSONToast(msg, color || '#3a5a8c'); return; } } catch (e) {}
    var t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = 'position:fixed;bottom:44px;left:50%;transform:translateX(-50%);background:' + (color || '#3a5a8c') +
      ';color:#fff;padding:10px 22px;border-radius:24px;font:700 .84rem Cairo,sans-serif;z-index:2147483000;box-shadow:0 6px 22px rgba(0,0,0,.28)';
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2800);
  }

  /* ── فتح ملف الصورة ── */
  /* mode: 'file' = من الجهاز · 'camera' = تصوير بالكاميرا (capture) */
  function pick(mode) {
    if (!code()) { toast('اكتب كود العينة الأول (من شريط السجل فوق التبويب) وبعدها علّق صورة الفورمة', '#b05a00'); return; }
    var inp = $('elkPhotoInput');
    if (!inp) {
      inp = document.createElement('input');
      inp.type = 'file'; inp.id = 'elkPhotoInput'; inp.accept = 'image/*';
      /* مخفي بالعين بس مش display:none — سفاري على الآيفون بيرفض يفتح الكاميرا/الملفات من input مخفي */
      inp.setAttribute('aria-hidden', 'true');
      inp.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;opacity:0;pointer-events:none;';
      inp.addEventListener('change', onPick);
      document.body.appendChild(inp);
    }
    if (mode === 'camera') inp.setAttribute('capture', 'environment');
    else inp.removeAttribute('capture');
    inp.value = '';
    inp.click();
  }
  /* الموبايل: الكاميرا على طول. الكمبيوتر: اختيار ملف، ولو عايز الكاميرا زرار لوحده */
  function pickDefault() { pick(isMobile() ? 'camera' : 'file'); }
  function onPick(ev) {
    var f = ev.target.files && ev.target.files[0];
    if (!f) return;
    var c = code(), t = tab();
    if (!c) { toast('مفيش كود عينة', '#b05a00'); return; }
    if (TABS.indexOf(t) < 0) { toast('التبويب ده مش تبويب اختبار', '#b05a00'); return; }
    toast('بضغط الصورة…');
    compress(f, 1700, 0.72).then(function (res) {
      if (!res || !res.data) { toast('الصورة مش اتقريت — جرب صورة تانية', '#b05a00'); return; }
      return dbPut(key(c, t), { code: c, tab: t, data: res.data, w: res.w, h: res.h, ts: Date.now(), name: f.name || '' })
        .then(function (ok) {
          if (!ok) { toast('المتصفح مش قادر يحفظ الصورة — جرّب صورة أصغر', '#b05a00'); return; }
          var o = idx(); o[key(c, t)] = { ts: Date.now(), name: f.name || '', w: res.w, h: res.h };
          idxSet(o);
          toast('اتعلقت صورة فورمة ' + (TAB_LABEL[t] || t) + ' بالعينة ' + c, '#2e7d4f');
          render();
          try { if (window.SAMPLES && SAMPLES.render) SAMPLES.render(); } catch (e) {}
        });
    });
  }

  function has(c, t) { return !!idx()[key(c, t)]; }
  function countFor(c) {
    var o = idx(), n = 0, tabs = [];
    Object.keys(o).forEach(function (k) {
      var p = k.split('|');
      if (p[0] === c) { n++; tabs.push(p[1]); }
    });
    return { n: n, tabs: tabs };
  }
  function tabsWithPhoto(c) { return countFor(c).tabs; }

  /* ── الصورة المكبرة ── */
  function modal(title, src) {
    var m = $('elkPhotoModal');
    if (!m) {
      m = document.createElement('div'); m.id = 'elkPhotoModal'; m.className = 'elk-ph-modal no-print';
      m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
      document.body.appendChild(m);
    }
    m.innerHTML = '<div class="elk-ph-mbox"><div class="elk-ph-mhead"><b>' + esc(title) + '</b>' +
      '<button onclick="document.getElementById(\'elkPhotoModal\').remove()">إغلاق</button></div>' +
      '<div class="elk-ph-mbody"><img src="' + src + '" alt=""></div></div>';
  }

  function view(c, t) {
    dbGet(key(c, t)).then(function (rec) {
      if (!rec || !rec.data) { toast('مفيش صورة محفوظة للتبويب ده', '#b05a00'); return; }
      modal('صورة الفورمة — ' + (TAB_LABEL[t] || t) + ' · العينة ' + c, rec.data);
    });
  }

  /* كل صور العينة في نافذة واحدة */
  function viewSample(c) {
    var tabs = tabsWithPhoto(c);
    if (!tabs.length) { toast('مفيش صور فورمة للعينة ' + c, '#b05a00'); return; }
    Promise.all(tabs.map(function (t) { return dbGet(key(c, t)).then(function (r) { return { t: t, r: r }; }); }))
      .then(function (arr) {
        var m = $('elkPhotoModal');
        if (!m) { m = document.createElement('div'); m.id = 'elkPhotoModal'; m.className = 'elk-ph-modal no-print'; document.body.appendChild(m); }
        m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
        var body = arr.filter(function (x) { return x.r && x.r.data; }).map(function (x) {
          return '<div class="elk-ph-msheet"><div class="elk-ph-msheet-h"><b>' + esc(TAB_LABEL[x.t] || x.t) + '</b>' +
            '<button onclick="ELKPHOTO.del(\'' + esc(c) + '\',\'' + x.t + '\')">حذف</button></div>' +
            '<img src="' + x.r.data + '" alt=""></div>';
        }).join('');
        m.innerHTML = '<div class="elk-ph-mbox wide"><div class="elk-ph-mhead"><b>صور الفورمة — العينة ' + esc(c) + '</b>' +
          '<button onclick="document.getElementById(\'elkPhotoModal\').remove()">إغلاق</button></div>' +
          '<div class="elk-ph-mbody">' + body + '</div></div>';
      });
  }

  function del(c, t) {
    c = c || code(); t = t || tab();
    if (!c || !t) return;
    if (!confirm('حذف صورة فورمة ' + (TAB_LABEL[t] || t) + ' للعينة ' + c + '؟')) return;
    dbDel(key(c, t)).then(function () {
      var o = idx(); delete o[key(c, t)]; idxSet(o);
      var mm = $('elkPhotoModal'); if (mm) mm.remove();
      render();
      try { if (window.SAMPLES && SAMPLES.render) SAMPLES.render(); } catch (e) {}
      toast('اتحذفت صورة ' + (TAB_LABEL[t] || t), '#3a5a8c');
    });
  }

  /* ── اللوحة جنب خانات الإدخال ── */
  function dockState() { try { return localStorage.getItem(DOCK_KEY) || 'open'; } catch (e) { return 'open'; } }
  function setDockState(v) { try { localStorage.setItem(DOCK_KEY, v); } catch (e) {} }

  /* ── عرض مساحة الصور (العمود) — بيتسحب ويتحفظ ── */
  var PW_KEY = 'elk_photo_panel_w';
  function defaultPanelW() { return window.innerWidth <= 1399 ? 380 : 460; }
  function panelW() {
    var v = parseInt(localStorage.getItem(PW_KEY) || '', 10);
    if (!v || v < 300 || v > 900) v = defaultPanelW();
    return Math.min(v, Math.round(window.innerWidth * 0.62));
  }
  function setPanelW(v) {
    v = Math.max(300, Math.min(900, Math.min(Math.round(v), Math.round(window.innerWidth * 0.62))));
    try { localStorage.setItem(PW_KEY, String(v)); } catch (e) {}
    document.body.style.setProperty('--elk-ph-w', v + 'px');
    return v;
  }
  function applyPanelW() {
    if (isMobile()) return;
    document.body.style.setProperty('--elk-ph-w', panelW() + 'px');
  }
  function bindGrab(dock) {
    if (!dock || dock.__elkGrab) return;
    dock.__elkGrab = 1;
    dock.addEventListener('pointerdown', function (e) {
      var tg = e.target;
      if (!tg || String(tg.className || '').indexOf('elk-ph-grab') < 0) return;
      e.preventDefault();
      var startX = e.clientX, startW = panelW();
      function mv(ev) { setPanelW(startW + (ev.clientX - startX)); }
      function up() { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); }
      document.addEventListener('pointermove', mv);
      document.addEventListener('pointerup', up);
    });
    dock.addEventListener('dblclick', function (e) {
      var tg = e.target;
      if (!tg || String(tg.className || '').indexOf('elk-ph-grab') < 0) return;
      setPanelW(defaultPanelW());
    });
  }
  function isMobile() { return window.matchMedia('(max-width: 980px)').matches; }

  function ensureNodes() {
    if (!$('elkPhotoDock')) {
      var d = document.createElement('div'); d.id = 'elkPhotoDock'; d.className = 'no-print';
      document.body.appendChild(d);
    }
    if ($('elkPhotoDock')) bindGrab($('elkPhotoDock'));
    if (!$('elkPhotoSheet')) {
      var s = document.createElement('div'); s.id = 'elkPhotoSheet'; s.className = 'no-print';
      document.body.appendChild(s);
    }
  }

  function syncUnderBtn() {
    var bar = $('elkPhotoBar');
    if (!bar) return;
    var r = bar.getBoundingClientRect();
    var under = r.top < 74 && r.bottom > 74;
    if (under !== bar.classList.contains('elk-under-btn')) bar.classList.toggle('elk-under-btn', under);
  }

  function hideAll() {
    ['elkPhotoDock', 'elkPhotoFab', 'elkPhotoSheet', 'elkPhotoBar'].forEach(function (id) { var e = $(id); if (e) e.style.display = 'none'; });
    document.body.classList.remove('elk-photo-dock');
  }

  function render() {
    try {
      ensureNodes();
      var t = tab(), c = code();
      if (TABS.indexOf(t) < 0) { hideAll(); return; }
      var k = c ? key(c, t) : '';
      var info = c ? idx()[k] : null;

      if (isMobile()) {
        document.body.classList.remove('elk-photo-dock');
        var dock0 = $('elkPhotoDock'); if (dock0) dock0.style.display = 'none';
        var fab0 = $('elkPhotoFab'); if (fab0) fab0.style.display = 'none';
        var sheet0 = $('elkPhotoSheet'); if (sheet0) sheet0.style.display = 'none';

        /* الزرار ثابت جوه تبويب إدخال البيانات — مش عايم على الشاشة */
        var sec = $('section' + t);
        if (!sec) { var b0 = $('elkPhotoBar'); if (b0) b0.style.display = 'none'; return; }
        var bar = $('elkPhotoBar');
        if (!bar) {
          bar = document.createElement('div');
          bar.id = 'elkPhotoBar'; bar.className = 'elk-ph-bar no-print';
          document.body.appendChild(bar);
        }
        var strip = sec.querySelector('.sr-strip');
        if (strip && strip.parentNode === sec) { if (bar.previousElementSibling !== strip || bar.parentNode !== sec) sec.insertBefore(bar, strip.nextSibling); }
        else if (bar.parentNode !== sec) { sec.insertBefore(bar, sec.firstChild); }
        bar.style.display = 'block';
        bar.innerHTML = '<div class="elk-ph-bh"><b>صورة الفورمة الورقية — ' + esc(TAB_LABEL[t] || t) + '</b>' +
            (c ? '<span class="elk-ph-bcode">' + esc(c) + '</span>' : '') + '</div>' +
          (c ? '' : '<div class="elk-ph-bnote">اكتب كود العينة في شريط السجل فوق، وبعدها علّق صورة الفورمة.</div>') +
          '<div class="elk-ph-brow">' +
            '<button class="elk-ph-bup" onclick="ELKPHOTO.pick(\'camera\')">صوّر بالكاميرا</button>' +
            '<button class="elk-ph-bup ghost" onclick="ELKPHOTO.pick(\'file\')">ارفع صورة من الجهاز</button>' +
          '</div>' +
          (info ? '<div class="elk-ph-bimg"><img src="" alt="" onclick="ELKPHOTO.view(\'' + esc(c) + '\',\'' + t + '\')"></div>' +
            '<div class="elk-ph-btb"><button onclick="ELKPHOTO.view(\'' + esc(c) + '\',\'' + t + '\')">تكبير الصورة</button>' +
            '<button class="danger" onclick="ELKPHOTO.del(\'' + esc(c) + '\',\'' + t + '\')">حذف الصورة</button></div>' : '');
        if (info) {
          dbGet(k).then(function (rec) {
            var im = bar.querySelector('.elk-ph-bimg img');
            if (im && rec && rec.data) im.src = rec.data;
          });
        }
        syncUnderBtn();
        return;
      }

      /* كمبيوتر */
      var fab2 = $('elkPhotoFab'); if (fab2) fab2.style.display = 'none';
      var sh = $('elkPhotoSheet'); if (sh) sh.style.display = 'none';
      /* لو الشاشة اتكبّرت من موبايل لسطح مكتب: الشريط اللي جوه التبويب يتشال، اللوحة الجانبية بس */
      var bar2 = $('elkPhotoBar'); if (bar2) { bar2.style.display = 'none'; }
      var dk = $('elkPhotoDock');
      if (!dk) return;
      applyPanelW();
      bindGrab(dk);
      dk.style.display = 'block';

      if (!c) {
        document.body.classList.add('elk-photo-dock');
        dk.className = 'elk-ph-dock empty';
        dk.innerHTML = '<div class="elk-ph-h">صورة الفورمة الورقية</div>' +
          '<div class="elk-ph-empty">اكتب كود العينة في شريط السجل فوق التبويب، وبعدها علّق صورة الفورمة بتاعة ' +
          esc(TAB_LABEL[t] || t) + '.</div>' +
          '<div class="elk-ph-grab" title="اسحب لتغيير عرض مساحة الصور"></div>';
        return;
      }
      if (!info) {
        document.body.classList.add('elk-photo-dock');
        dk.className = 'elk-ph-dock empty';
        dk.innerHTML = '<div class="elk-ph-h">صورة الفورمة — ' + esc(TAB_LABEL[t] || t) + '</div>' +
          '<div class="elk-ph-empty">مفيش صورة معلّقة بالعينة <b>' + esc(c) + '</b> على التبويب ده.</div>' +
          '<button class="elk-ph-up" onclick="ELKPHOTO.pick(\'file\')">ارفع صورة من الجهاز</button>' +
          '<button class="elk-ph-up ghost" onclick="ELKPHOTO.pick(\'camera\')">صوّر بالكاميرا</button>' +
          '<div class="elk-ph-grab" title="اسحب لتغيير عرض مساحة الصور"></div>';
        return;
      }
      if (dockState() === 'min') {
        document.body.classList.remove('elk-photo-dock');
        dk.className = 'elk-ph-dock min';
        dk.innerHTML = '<button class="elk-ph-mini" onclick="ELKPHOTO.dock(\'open\')" title="عرض صورة الفورمة">صورة الفورمة</button>';
        return;
      }
      document.body.classList.add('elk-photo-dock');
      dk.className = 'elk-ph-dock open';
      dk.innerHTML = '<div class="elk-ph-h"><b>صورة الفورمة — ' + esc(TAB_LABEL[t] || t) + '</b>' +
        '<button onclick="ELKPHOTO.dock(\'min\')" title="تصغير">تصغير</button></div>' +
        '<div class="elk-ph-code">العينة ' + esc(c) + '</div>' +
        '<div class="elk-ph-img"><img src="" alt=""></div>' +
        '<div class="elk-ph-grab" title="اسحب لتغيير عرض مساحة الصور"></div>' +
        '<div class="elk-ph-foot">' +
        '<button class="wide" onclick="ELKPHOTO.pick(\'camera\')">صوّر بالكاميرا</button>' +
        '<button class="wide" onclick="ELKPHOTO.pick(\'file\')">ارفع صورة من الجهاز</button>' +
        '<button onclick="ELKPHOTO.view(\'' + esc(c) + '\',\'' + t + '\')">تكبير</button>' +
        '<button class="danger" onclick="ELKPHOTO.del(\'' + esc(c) + '\',\'' + t + '\')">حذف</button></div>';
      dbGet(k).then(function (rec) {
        var im = dk.querySelector('.elk-ph-img img');
        if (im && rec && rec.data) {
          im.src = rec.data;
          im.onclick = function () { modal('صورة الفورمة — ' + (TAB_LABEL[t] || t) + ' · العينة ' + c, rec.data); };
        }
      });
    } catch (e) {}
  }

  /* صورة الفورمة جوه التبويب نفسه بس (اللوحة/الزرار) — مفيش زرار في شريط بيانات العينة */

  var CSS = [
    /* لوحة الكمبيوتر */
    '.elk-ph-dock{position:fixed;left:0;top:48px;bottom:0;z-index:9985;width:var(--elk-ph-w,440px);background:#fff;border-right:1px solid #cfdcee;box-shadow:6px 0 18px rgba(20,35,60,.10);display:flex;flex-direction:column;overflow:hidden;font-family:Cairo,sans-serif}',
    '.elk-ph-dock.empty{padding:0 12px 12px}',
    '.elk-ph-grab{position:absolute;top:0;bottom:0;right:0;width:10px;cursor:col-resize;background:transparent;z-index:3}',
    '.elk-ph-grab:hover{background:rgba(58,90,140,.14)}',
    '.elk-ph-grab:after{content:"";position:absolute;top:50%;right:3px;transform:translateY(-50%);width:3px;height:46px;border-radius:3px;background:#c3d2e6}',
    '.elk-ph-dock.min{width:auto;padding:6px}',
    '.elk-ph-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 11px;background:#eef3fb;border-bottom:1px solid #cfdcee;font-size:.8rem;color:#2f4b75;font-weight:800}',
    '.elk-ph-h button{background:#fff;color:#2f4b75;border:1px solid #cfdcee;border-radius:6px;padding:3px 9px;font:700 .72rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-code{font-size:.7rem;color:#8b93a1;padding:5px 11px 0;direction:ltr;text-align:right}',
    '.elk-ph-img{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:10px;background:#f4f7fb}',
    '.elk-ph-img img{max-width:100%;max-height:100%;width:auto;height:auto;object-fit:contain;display:block;border-radius:8px;cursor:zoom-in;border:1px solid #e3e9f2;background:#fff}',
    '.elk-ph-foot{display:flex;flex-wrap:wrap;gap:6px;padding:7px 9px;border-top:1px solid #e8eef7}',
    '.elk-ph-foot button{flex:1 1 40%;background:#eef3fb;color:#2f4b75;border:1px solid #cfdcee;border-radius:7px;padding:6px;font:700 .74rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-foot button.danger{background:#fff;color:#b42318;border-color:#f3c2c2}',
    '.elk-ph-foot button.wide{flex:1 1 100%}',
    '.elk-ph-empty{font-size:.76rem;color:#6f6552;line-height:1.7;padding:10px 0 8px}',
    '.elk-ph-up{width:100%;background:#3a5a8c;color:#fff;border:none;border-radius:8px;padding:9px;font:700 .8rem Cairo,sans-serif;cursor:pointer;margin-top:6px}',
    '.elk-ph-up.ghost{background:#fff;color:#3a5a8c;border:1px solid #cfdcee}',
    '.elk-ph-mini{background:#eef3fb;color:#2f4b75;border:1px solid #cfdcee;border-radius:8px;padding:8px 12px;font:700 .78rem Cairo,sans-serif;cursor:pointer}',
    '@media(min-width:981px){body.elk-photo-dock #mainContent{padding-left:calc(var(--elk-ph-w,440px) + 24px)!important;box-sizing:border-box!important}body.elk-photo-dock #mainContent>*{max-width:100%}}',
    '@media(max-width:1399px){body.elk-photo-dock{--elk-ph-w:380px}}',
    /* موبايل */
    '#elkPhotoFab{display:none!important}',
    '.elk-ph-bar{background:#f5f8fd;border:1px solid #cfdcee;border-right:4px solid #3a5a8c;border-radius:8px;padding:10px 12px;margin:0 0 12px;font-family:Cairo,sans-serif;scroll-margin-top:86px}',
    '.elk-ph-bh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:.8rem;color:#2f4b75;margin-bottom:8px}',
    '.elk-ph-bar.elk-under-btn .elk-ph-bh{padding-right:112px}',
    '.elk-ph-bcode{direction:ltr;background:#fff;border:1px solid #cfdcee;border-radius:6px;padding:1px 8px;font-weight:800}',
    '.elk-ph-bnote{font-size:.74rem;color:#b05a00;line-height:1.7;margin-bottom:8px}',
    '.elk-ph-brow{display:flex;gap:8px;flex-wrap:wrap}',
    '.elk-ph-bup{flex:1 1 45%;min-height:42px;background:#3a5a8c;color:#fff;border:none;border-radius:8px;padding:10px;font:700 .8rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-bup.ghost{background:#fff;color:#3a5a8c;border:1px solid #cfdcee}',
    '.elk-ph-bimg{width:100%;height:42vh;min-height:230px;max-height:60vh;margin-top:8px;background:#f4f7fb;border:1px solid #cfdcee;border-radius:8px;display:flex;align-items:center;justify-content:center;overflow:hidden}',
    '.elk-ph-bimg img{max-width:100%;max-height:100%;object-fit:contain;cursor:zoom-in;background:#fff}',
    '.elk-ph-btb{display:flex;gap:6px;margin-top:8px}',
    '.elk-ph-btb button{background:#eef3fb;color:#2f4b75;border:1px solid #cfdcee;border-radius:7px;padding:8px 12px;font:700 .76rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-btb button.danger{background:#fff;color:#b42318;border-color:#f3c2c2}',
    'body.dark-mode .elk-ph-bar{background:#252b36;border-color:#3d4556;border-right-color:#cfe0fb}',
    'body.dark-mode .elk-ph-bh{color:#cfe0fb}',
    'body.dark-mode .elk-ph-bcode{background:#161a21;border-color:#566073;color:#eef0f3}',
    '.elk-ph-ic{display:inline-block;width:14px;height:11px;border:2px solid #fff;border-radius:3px;position:relative}',
    '.elk-ph-ic:before{content:"";position:absolute;left:3px;top:2px;width:5px;height:5px;border:1.6px solid #fff;border-radius:50%}',
    '#elkPhotoSheet{position:fixed;left:0;right:0;bottom:30px;z-index:9984;background:#fff;border-top:2px solid #cfdcee;border-radius:14px 14px 0 0;box-shadow:0 -8px 24px rgba(15,23,42,.2);flex-direction:column;overflow:hidden}',
    '.elk-ph-shead{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:7px 11px;border-bottom:1px solid #e8eef7;font-size:.78rem;color:#2f4b75;font-weight:800;flex-wrap:wrap}',
    '.elk-ph-sbtns{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}',
    '.elk-ph-sbtns button{background:#eef3fb;color:#2f4b75;border:1px solid #cfdcee;border-radius:6px;padding:4px 8px;font:700 .7rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-sbody{flex:1;overflow:auto;padding:6px}',
    '.elk-ph-sbody img{width:100%;border-radius:8px;display:block}',
    /* نافذة التكبير */
    '.elk-ph-modal{position:fixed;inset:0;background:rgba(15,23,42,.74);z-index:2147482000;display:flex;align-items:center;justify-content:center;padding:14px}',
    '.elk-ph-mbox{background:#fff;border-radius:12px;max-width:96vw;max-height:94vh;display:flex;flex-direction:column;overflow:hidden}',
    '.elk-ph-mbox.wide{width:min(96vw,1000px)}',
    '.elk-ph-mhead{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;background:#f6f8fb;border-bottom:1px solid #e5e9f0;font-size:.84rem;color:#2f4b75}',
    '.elk-ph-mhead button{background:#eef3fb;color:#2f4b75;border:1px solid #cfdcee;border-radius:7px;padding:5px 11px;font:700 .76rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-mbody{overflow:auto;padding:10px}',
    '.elk-ph-mbody img{max-width:100%;max-height:76vh;display:block;margin:0 auto;border-radius:8px}',
    '.elk-ph-msheet{border:1px solid #e3e9f2;border-radius:10px;margin-bottom:10px;overflow:hidden}',
    '.elk-ph-msheet-h{display:flex;align-items:center;justify-content:space-between;padding:6px 10px;background:#eef3fb;font-size:.78rem;color:#2f4b75;font-weight:800}',
    '.elk-ph-msheet-h button{background:#fff;color:#b42318;border:1px solid #f3c2c2;border-radius:6px;padding:3px 9px;font:700 .72rem Cairo,sans-serif;cursor:pointer}',
    /* علامة في سجل العينات */
    '.sr-phchip{display:inline-block;margin-right:5px;background:#eef3fb;border:1px solid #cfdcee;color:#3a5a8c;border-radius:9px;padding:0 7px;font-size:.64rem;font-weight:800;cursor:pointer;white-space:nowrap}',
    'body.dark-mode .elk-ph-dock,body.dark-mode #elkPhotoSheet,body.dark-mode .elk-ph-mbox{background:#212631;border-color:#3d4556}',
    'body.dark-mode .elk-ph-h,body.dark-mode .elk-ph-shead,body.dark-mode .elk-ph-mhead,body.dark-mode .elk-ph-msheet-h{background:#2a303c;border-color:#3d4556;color:#cfe0fb}',
    'body.dark-mode .elk-ph-empty,body.dark-mode .elk-ph-code{color:#c5d2e6}',
    'body.dark-mode .elk-ph-foot button,body.dark-mode .elk-ph-sbtns button,body.dark-mode .elk-ph-h button{background:#2a303c;border-color:#3d4556;color:#cfe0fb}'
  ].join('\n');
  function injectCss() {
    if ($('elkPhotoStyles')) return;
    var st = document.createElement('style'); st.id = 'elkPhotoStyles'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function boot() {
    injectCss();
    ensureNodes();
    render();

    /* مع تبديل التبويب أو تغيير كود العينة */
    document.addEventListener('change', function (e) {
      if (e.target && e.target.id === 'gpi_sampleId') render();
    }, true);
    document.addEventListener('input', function (e) {
      if (e.target && e.target.id === 'gpi_sampleId') render();
    }, true);
    if (typeof window.switchTab === 'function' && !window.__elkPhotoHooked) {
      window.__elkPhotoHooked = 1;
      var orig = window.switchTab;
      window.switchTab = function () {
        var r = orig.apply(this, arguments);
        window.__elkSheetOpen = false;
        setTimeout(render, 60);
        return r;
      };
    }
    window.addEventListener('resize', function () { render(); });
    window.addEventListener('scroll', syncUnderBtn, { passive: true });
    setInterval(function () {
      var t = tab(), c = code();
      if (t !== window.__elkPhLastTab || c !== window.__elkPhLastCode) {
        window.__elkPhLastTab = t; window.__elkPhLastCode = c;
        render();
      }
    }, 1200);
  }

  window.ELKPHOTO = {
    render: render,
    pick: pick,
    pickDefault: pickDefault,
    view: view,
    viewSample: viewSample,
    del: del,
    dock: function (v) { setDockState(v); render(); },
    has: has,
    count: function (c) { return countFor(c).n; },
    tabs: tabsWithPhoto,
    label: function (t) { return TAB_LABEL[t] || t; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
