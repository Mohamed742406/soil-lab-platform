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
  /* ══════════════════════════════════════════════════════════════════
     زووم الصورة — بيشتغل في مكانه جوه الكارت وفي العارض الكبير
     • إصبعين (pinch) / عجلة الماوس / دبل كليك + سحب للتحرك
     • الصورة ما بتخرجش بره حدود الكارت (overflow:hidden)
     ══════════════════════════════════════════════════════════════════ */
  function zoomer(stage, img, opts) {
    opts = opts || {};
    var mode = opts.mode || 'center';          /* center: العارض — topleft: الكارت */
    var MAX = opts.max || 8;
    var st = { s: 1, tx: 0, ty: 0 };
    var pts = new Map(), pinch = null, pan = null, moved = false, lastTap = 0, lastPt = null;

    function frame(e) {
      var r = stage.getBoundingClientRect();
      return mode === 'center'
        ? { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2 }
        : { x: e.clientX - r.left, y: e.clientY - r.top };
    }
    function dist(a, b) { var dx = a.x - b.x, dy = a.y - b.y; return Math.sqrt(dx * dx + dy * dy) || 1; }
    function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }

    function clamp() {
      var bw = img.offsetWidth || 1, bh = img.offsetHeight || 1;
      var sw = stage.clientWidth, sh = stage.clientHeight;
      var ex = bw * st.s, ey = bh * st.s;
      if (mode === 'center') {
        var mx = Math.max(0, (ex - sw) / 2), my = Math.max(0, (ey - sh) / 2);
        st.tx = Math.min(mx, Math.max(-mx, st.tx));
        st.ty = Math.min(my, Math.max(-my, st.ty));
      } else {
        st.tx = Math.min(0, Math.max(sw - ex, st.tx));
        st.ty = Math.min(0, Math.max(sh - ey, st.ty));
      }
    }
    function apply() {
      clamp();
      img.style.transform = 'translate(' + st.tx.toFixed(2) + 'px,' + st.ty.toFixed(2) + 'px) scale(' + st.s.toFixed(3) + ')';
      stage.classList.toggle('zoomed', st.s > 1.02);
      if (opts.onChange) opts.onChange(st.s);
    }
    function zoomTo(s, px, py) {
      s = Math.min(MAX, Math.max(1, s));
      var k = s / st.s;
      st.tx = px - (px - st.tx) * k;
      st.ty = py - (py - st.ty) * k;
      st.s = s;
      apply();
    }
    function reset() { st.s = 1; st.tx = 0; st.ty = 0; apply(); }

    stage.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      pts.set(e.pointerId, frame(e));
      moved = false;
      if (pts.size === 1) {
        pan = { p: frame(e), t: { x: st.tx, y: st.ty } };
        pinch = null;
      } else if (pts.size === 2) {
        var a = [];
        pts.forEach(function (v) { a.push(v); });
        pinch = { d: dist(a[0], a[1]), s: st.s, m: mid(a[0], a[1]), t: { x: st.tx, y: st.ty } };
        pan = null; moved = true;
      }
    });

    stage.addEventListener('pointermove', function (e) {
      if (!pts.has(e.pointerId)) return;
      pts.set(e.pointerId, frame(e));
      if (pinch && pts.size >= 2) {
        var a = [];
        pts.forEach(function (v) { a.push(v); });
        var d = dist(a[0], a[1]), m = mid(a[0], a[1]);
        var s = Math.min(MAX, Math.max(1, pinch.s * (d / pinch.d)));
        var k = s / pinch.s;
        st.s = s;
        st.tx = m.x - (pinch.m.x - pinch.t.x) * k;
        st.ty = m.y - (pinch.m.y - pinch.t.y) * k;
        apply(); moved = true;
        if (e.cancelable) e.preventDefault();
        return;
      }
      if (pan && pts.size === 1 && st.s > 1.02) {
        var p = frame(e);
        var dx = p.x - pan.p.x, dy = p.y - pan.p.y;
        if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
        st.tx = pan.t.x + dx;
        st.ty = pan.t.y + dy;
        apply();
        if (e.cancelable) e.preventDefault();
      }
    });

    function endPointer(e) {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = null;
      if (pts.size === 0) pan = null;
      try { stage.releasePointerCapture(e.pointerId); } catch (_) {}
    }
    stage.addEventListener('pointerup', endPointer);
    stage.addEventListener('pointercancel', endPointer);

    /* منع تمرير الصفحة وقت الزوم بإصبعين */
    stage.addEventListener('touchmove', function (e) {
      if (pts.size >= 2 && e.cancelable) e.preventDefault();
    }, { passive: false });

    /* دبل كليك / دبل تاتش */
    stage.addEventListener('click', function (e) {
      var p = frame(e), now = Date.now();
      if (now - lastTap < 330 && lastPt && Math.abs(p.x - lastPt.x) < 40 && Math.abs(p.y - lastPt.y) < 40) {
        lastTap = 0;
        if (st.s > 1.05) reset(); else zoomTo(Math.min(MAX, 2.8), p.x, p.y);
        return;
      }
      lastTap = now; lastPt = p;
    });

    if (opts.wheel) {
      stage.addEventListener('wheel', function (e) {
        if (e.cancelable) e.preventDefault();
        var p = frame(e);
        zoomTo(st.s * Math.exp(-e.deltaY * 0.0022), p.x, p.y);
      }, { passive: false });
    } else if (opts.wheelSmart) {
      /* في الكارت: العجلة تكبّر، ولو هنصغّر أقل من الحجم الأصلي تسيب الصفحة تتمرر */
      stage.addEventListener('wheel', function (e) {
        if (e.ctrlKey) { if (e.cancelable) e.preventDefault(); return; }
        var zoomOut = e.deltaY > 0;
        if (zoomOut && st.s <= 1.001) return;            /* سيب تمرير الصفحة */
        if (e.cancelable) e.preventDefault();
        var p = frame(e);
        zoomTo(st.s * Math.exp(-e.deltaY * 0.0016), p.x, p.y);
      }, { passive: false });
    }

    return {
      reset: reset,
      zoomTo: zoomTo,
      state: function () { return st; },
      moved: function () { return moved; },
      apply: apply
    };
  }

  /* ── العارض الكبير ── */
  function pvNode() {
    var v = $('elkPhotoViewer');
    if (v) return v;
    v = document.createElement('div');
    v.id = 'elkPhotoViewer';
    v.className = 'elk-pv no-print';
    v.setAttribute('role', 'dialog');
    v.innerHTML =
      '<div class="elk-pv-bar">' +
        '<b id="elkPvTitle">صورة الفورمة</b>' +
        '<span id="elkPvPct" class="elk-pv-pct">100%</span>' +
        '<span class="elk-pv-acts">' +
          '<button type="button" data-pv="out" title="تصغير">−</button>' +
          '<button type="button" data-pv="in" title="تكبير">+</button>' +
          '<button type="button" data-pv="fit" title="إرجاع للحجم الأصلي">الحجم الأصلي</button>' +
          '<button type="button" data-pv="close" class="elk-pv-x">إغلاق ✕</button>' +
        '</span>' +
      '</div>' +
      '<div class="elk-pv-stage" id="elkPvStage"><img id="elkPvImg" alt="" draggable="false"></div>' +
      '<div class="elk-pv-hint">إصبعين أو عجلة الماوس للزوم · اسحب للتحرك · دبل كليك يكبّر ويرجّع</div>';
    document.body.appendChild(v);
    v.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-pv]') : null;
      if (!b) return;
      var a = b.getAttribute('data-pv');
      if (a === 'close') pvClose();
      else if (a === 'fit') v.__zoom && v.__zoom.reset();
      else if (a === 'in') v.__zoom && v.__zoom.zoomTo(v.__zoom.state().s * 1.6, 0, 0);
      else if (a === 'out') v.__zoom && v.__zoom.zoomTo(v.__zoom.state().s / 1.6, 0, 0);
    });
    return v;
  }

  function pvOpen(title, src) {
    var v = pvNode();
    var img = $('elkPvImg');
    $('elkPvTitle').textContent = title || 'صورة الفورمة';
    img.style.transform = '';
    img.src = src;
    if (!v.__zoom) {
      v.__zoom = zoomer($('elkPvStage'), img, {
        mode: 'center', max: 8, wheel: true,
        onChange: function (s) { var p = $('elkPvPct'); if (p) p.textContent = Math.round(s * 100) + '%'; }
      });
    }
    v.classList.add('on');
    document.body.classList.add('elk-pv-open');
    v.__zoom.reset();
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' || e.keyCode === 27) pvClose();
  });

  function pvClose() {
    var v = $('elkPhotoViewer');
    if (v) v.classList.remove('on');
    document.body.classList.remove('elk-pv-open');
  }

  function modal(title, src) { pvOpen(title, src); }

  /* ── فتح الصورة في تاب متصفح لوحده بالحجم الكامل ── */
  function dataUrlToBlob(u) {
    try {
      var m = /^data:([^;,]+)?(;base64)?,/.exec(u);
      if (!m) return null;
      var mime = m[1] || 'image/jpeg';
      var body = u.slice(m[0].length);
      var bin = m[2] ? atob(body) : decodeURIComponent(body);
      var arr = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      return new Blob([arr], { type: mime });
    } catch (e) { return null; }
  }
  function tabFallback(url) {
    var a = $('elkPhTabLink');
    if (!a) return;
    a.href = url;
    a.style.display = 'block';
  }
  /* ── فتح الصورة في تاب متصفح لوحده (صفحة photo.html بنفس الأصل) ── */
  function photoPageUrl(c, t) {
    return 'photo.html?c=' + encodeURIComponent(c) + '&t=' + encodeURIComponent(t);
  }
  function tabFallback(url) {
    var a = $('elkPhTabLink');
    if (!a) return;
    a.href = url;
    a.style.display = 'block';
  }
  function openTab(c, t) {
    c = c || code(); t = t || tab();
    if (!c || !t) return;
    var url = photoPageUrl(c, t);
    var w = null;
    try { w = window.open(url, '_blank'); } catch (e) { w = null; }
    if (!w) {
      tabFallback(url);
      toast('المتصفح منع التاب — استخدم الرابط تحت الصورة', '#b05a00');
    }
  }

  /* ── الزوم في مكانه على الصورة اللي جوه الكارت ── */
  function attachInlineZoom(box, img, onOpen) {
    if (!box || !img || box.__elkZoom) return;
    box.__elkZoom = 1;
    var z = zoomer(box, img, {
      mode: 'topleft', max: 8, wheelSmart: true,
      onChange: function (s) {
        var pct = box.querySelector('.elk-ph-zpct');
        if (pct) {
          pct.textContent = Math.round(s * 100) + '%';
          pct.classList.toggle('on', s > 1.02);
        }
      }
    });
    box.__elkZoomer = z;
    var badge = document.createElement('button');
    badge.type = 'button';
    badge.className = 'elk-ph-zpct';
    badge.textContent = '100%';
    badge.title = 'إرجاع الصورة لحجمها';
    badge.addEventListener('click', function (e) { e.stopPropagation(); z.reset(); });
    box.appendChild(badge);
    var tapTimer = null;
    img.addEventListener('click', function () {
      if (z.moved()) return;
      if (z.state().s > 1.02) return;
      if (tapTimer) { clearTimeout(tapTimer); tapTimer = null; return; }   /* دبل تاتش = زوم */
      tapTimer = setTimeout(function () {
        tapTimer = null;
        if (onOpen) onOpen();
      }, 330);
    });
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
    if (!confirm('مسح صورة الفورمة (' + (TAB_LABEL[t] || t) + ') للعينة ' + c + '؟ مش هتقدر ترجعها بعد المسح.')) return;
    dbDel(key(c, t)).then(function () {
      var o = idx(); delete o[key(c, t)]; idxSet(o);
      var mm = $('elkPhotoModal'); if (mm) mm.remove();
      render();
      try { if (window.SAMPLES && SAMPLES.render) SAMPLES.render(); } catch (e) {}
      toast('اتمسحت صورة ' + (TAB_LABEL[t] || t), '#3a5a8c');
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
      d.style.display = 'none';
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

  /* ══ شريط صورة الفورمة — جوه صفحة الاختبار نفسها، بيتحرك مع الصفحة ══ */
  var FOLD_KEY = 'elk_photo_fold';
  function folded() { try { return localStorage.getItem(FOLD_KEY) === '1'; } catch (e) { return false; } }
  function setFold(v) { try { localStorage.setItem(FOLD_KEY, v ? '1' : '0'); } catch (e) {} }

  function barNode() {
    var b = $('elkPhotoBar');
    if (!b) {
      b = document.createElement('div');
      b.id = 'elkPhotoBar'; b.className = 'elk-ph-bar no-print';
    }
    return b;
  }
  function splitBtnHtml() {
    return '<button class="elk-ph-split" onclick="ELKPHOTO.split()">' + (splitOn() ? 'إلغاء التقسيم' : 'تقسيم الشاشة') + '</button>';
  }
  function splitRowHtml() {
    return '<div class="elk-ph-btb">' + splitBtnHtml() + '</div>';
  }
  function browHtml() {
    return '<div class="elk-ph-brow">' +
      '<button class="elk-ph-bup" onclick="ELKPHOTO.pick(\'camera\')">صوّر بالكاميرا</button>' +
      '<button class="elk-ph-bup ghost" onclick="ELKPHOTO.pick(\'file\')">ارفع صورة من الجهاز</button>' +
      '</div>';
  }

  function render() {
    try {
      injectCss();
      var t = tab(), c = code();

      /* مفيش لوحة عايمة ولا صورة مثبّتة — كل حاجة جوه التبويب */
      document.body.classList.remove('elk-photo-dock');
      ['elkPhotoDock', 'elkPhotoFab', 'elkPhotoSheet'].forEach(function (id) {
        var e = $(id); if (e) e.style.display = 'none';
      });

      var b = barNode();
      if (TABS.indexOf(t) < 0) { b.style.display = 'none'; document.body.classList.add('elk-no-photo-bar'); applySplit(); return; }
      var sec = $('section' + t);
      if (!sec) { b.style.display = 'none'; document.body.classList.add('elk-no-photo-bar'); applySplit(); return; }
      document.body.classList.remove('elk-no-photo-bar');

      var strip = sec.querySelector('.sr-strip');
      if (strip && strip.parentNode === sec) {
        if (b.parentNode !== sec || b.previousElementSibling !== strip) sec.insertBefore(b, strip.nextSibling);
      } else if (b.parentNode !== sec) {
        sec.insertBefore(b, sec.firstChild);
      }
      b.style.display = 'block';

      var k = c ? key(c, t) : '';
      var info = c ? idx()[k] : null;
      var fold = folded();

      var head = '<div class="elk-ph-bh"><b>صورة الفورمة — ' + esc(TAB_LABEL[t] || t) + '</b>' +
        (c ? '<span class="elk-ph-bcode">' + esc(c) + '</span>' : '') +
        (info ? '<button class="elk-ph-fold" onclick="ELKPHOTO.fold()">' + (fold ? 'عرض' : 'إخفاء') + '</button>' : '') +
        '</div>';

      if (!c) {
        b.innerHTML = head +
          '<div class="elk-ph-bnote">اكتب كود العينة في شريط السجل فوق، وبعدها علّق صورة الفورمة.</div>' + browHtml() + splitRowHtml();
        return;
      }
      if (!info) {
        b.innerHTML = head + browHtml() + splitRowHtml();
        return;
      }
      b.innerHTML = head + browHtml() +
        '<div class="elk-ph-bimg' + (fold ? ' off' : '') + '"><img src="" alt="" draggable="false"></div>' +
        '<div class="elk-ph-btb">' + splitBtnHtml() +
        '<button class="elk-ph-tab" onclick="ELKPHOTO.openTab(\'' + esc(c) + '\',\'' + t + '\')">افتح في تاب</button>' +
        '<button onclick="ELKPHOTO.view(\'' + esc(c) + '\',\'' + t + '\')">تكبير الصورة</button>' +
        '<button class="danger" onclick="ELKPHOTO.del(\'' + esc(c) + '\',\'' + t + '\')">مسح الصورة</button></div>' +
        '<a id="elkPhTabLink" class="elk-ph-tablink" target="_blank" rel="noopener" style="display:none">المتصفح منع فتح التاب — اضغط هنا لفتح الصورة في تاب جديد</a>';
      dbGet(k).then(function (rec) {
        var box = b.querySelector('.elk-ph-bimg');
        var im = box ? box.querySelector('img') : null;
        if (!im || !rec || !rec.data) return;
        var tapOpen = function () { openTab(c, t); };
        im.onload = function () { attachInlineZoom(box, im, tapOpen); };
        im.src = rec.data;
        attachInlineZoom(box, im, tapOpen);
      });
      applySplit();
    } catch (e) {}
  }

  /* صورة الفورمة جوه التبويب نفسه بس (اللوحة/الزرار) — مفيش زرار في شريط بيانات العينة */

  /* ══════════════════════════════════════════════════════════════════
     تقسيم الشاشة: الصورة في نص والحقول في النص التاني + فاصل بيتسحب
     ══════════════════════════════════════════════════════════════════ */
  var SPLIT_ON = 'elk_split_on', SPLIT_W = 'elk_split_w', SPLIT_H = 'elk_split_h';
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function splitOn() { return lsGet(SPLIT_ON, '0') === '1'; }
  function splitW() { var v = parseFloat(lsGet(SPLIT_W, '45')); return isNaN(v) ? 45 : Math.min(70, Math.max(28, v)); }
  function splitH() { var v = parseFloat(lsGet(SPLIT_H, '42')); return isNaN(v) ? 42 : Math.min(70, Math.max(26, v)); }

  function splitBarNode() {
    var b = $('elkSplitBar');
    if (b) return b;
    b = document.createElement('div');
    b.id = 'elkSplitBar';
    b.className = 'no-print';
    b.innerHTML = '<span></span>';
    document.body.appendChild(b);
    b.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      try { b.setPointerCapture(e.pointerId); } catch (_) {}
      var mob = window.matchMedia('(max-width: 768px)').matches;
      var start = mob ? splitH() : splitW();
      var p0 = mob ? e.clientY : e.clientX;
      var H = window.innerHeight || 1, W = window.innerWidth || 1;
      function mv(ev) {
        var d = (mob ? ev.clientY : ev.clientX) - p0;
        var v = start + (mob ? (d / H) * 100 : (d / W) * 100);
        v = Math.min(70, Math.max(mob ? 26 : 28, v));
        lsSet(mob ? SPLIT_H : SPLIT_W, String(v));
        applySplit();
      }
      function up() {
        document.removeEventListener('pointermove', mv);
        document.removeEventListener('pointerup', up);
        document.removeEventListener('pointercancel', up);
      }
      document.addEventListener('pointermove', mv);
      document.addEventListener('pointerup', up);
      document.addEventListener('pointercancel', up);
    });
    return b;
  }

  function applySplit() {
    var on = splitOn();
    document.body.classList.toggle('elk-split-on', on);
    var root = document.documentElement;
    root.style.setProperty('--elk-split-w', String(splitW()));
    root.style.setProperty('--elk-split-h', String(splitH()));
    var pb = $('elkPageBar');
    root.style.setProperty('--elk-pb-h', ((pb ? pb.offsetHeight : 56) || 56) + 'px');
    var bar = splitBarNode();
    bar.style.display = on ? 'block' : 'none';
    var btn = document.querySelector('.elk-ph-split');
    if (btn) btn.textContent = on ? 'إلغاء التقسيم' : 'تقسيم الشاشة';
  }

  function toggleSplit() {
    lsSet(SPLIT_ON, splitOn() ? '0' : '1');
    applySplit();
    setTimeout(applySplit, 80);
  }

  /* الكيبورد ميغطيش الحقل اللي بيتكتب فيه */
  document.addEventListener('focusin', function (e) {
    if (!splitOn()) return;
    var t = e.target;
    if (!t || !/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName)) return;
    setTimeout(function () {
      try {
        var bar = $('elkSplitBar');
        var top = bar ? bar.getBoundingClientRect().bottom + 12 : 12;
        var r = t.getBoundingClientRect();
        var bottomLimit = window.innerHeight - 12;
        if (r.top < top || r.bottom > bottomLimit) {
          var dy = r.top - top - 24;
          window.scrollBy({ top: dy, behavior: 'smooth' });
        }
      } catch (err) { try { t.scrollIntoView(); } catch (e2) {} }
    }, 320);
  });

  window.addEventListener('resize', function () { if (splitOn()) setTimeout(applySplit, 120); });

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
    '.elk-ph-bar{background:#f5f8fd;border:1px solid #cfdcee;border-right:4px solid #3a5a8c;border-radius:8px;padding:9px 12px;margin:0 0 12px;font-family:Cairo,sans-serif;position:static!important}',
    '.elk-ph-bh{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;font-size:.8rem;color:#2f4b75;margin-bottom:8px}',
    '.elk-ph-bh b{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.elk-ph-bh .elk-ph-bcode,.elk-ph-bh .elk-ph-fold{flex:0 0 auto}',
    '.elk-ph-bar.elk-under-btn .elk-ph-bh{padding-right:112px}',
    '.elk-ph-fold{background:#fff;color:#2f4b75;border:1px solid #cfdcee;border-radius:6px;padding:3px 9px;font:700 .68rem Cairo,sans-serif;cursor:pointer;margin-right:auto;white-space:nowrap}',
    '.elk-ph-bcode{direction:ltr;background:#fff;border:1px solid #cfdcee;border-radius:6px;padding:1px 8px;font-weight:800}',
    '.elk-ph-bnote{font-size:.74rem;color:#b05a00;line-height:1.7;margin-bottom:8px}',
    '.elk-ph-brow{display:flex;gap:8px;flex-wrap:wrap;margin-top:2px}',
    '.elk-ph-bup{flex:1 1 45%;min-height:38px;background:#3a5a8c;color:#fff;border:none;border-radius:8px;padding:8px;font:700 .8rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-bup.ghost{background:#fff;color:#3a5a8c;border:1px solid #cfdcee}',
    '.elk-ph-bimg{width:100%;height:150px;max-height:150px;min-height:0;margin-top:8px;background:#f4f7fb;border:1px solid #cfdcee;border-radius:8px;display:block;overflow:hidden;position:relative!important;touch-action:pan-y}',
    '.elk-ph-bimg.off{display:none!important}',
    '.elk-ph-bimg.zoomed{touch-action:none}',
    '.elk-ph-bimg img{position:absolute;top:0;left:0;width:100%!important;height:auto!important;max-width:none!important;max-height:none!important;display:block;transform-origin:0 0;will-change:transform;cursor:zoom-in;-webkit-user-select:none;user-select:none}',
    '.elk-ph-bimg.zoomed img{cursor:grab}',
    '.elk-ph-zpct{display:none;position:absolute;bottom:6px;left:6px;z-index:3;background:rgba(15,23,42,.82);color:#fff;border:1px solid rgba(255,255,255,.35);border-radius:20px;padding:2px 9px;font:700 .68rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-zpct.on{display:block}',
    '.elk-ph-btb{display:flex;gap:6px;margin-top:6px}',
    '.elk-ph-btb button{flex:1 1 auto;background:#eef3fb;color:#2f4b75;border:1px solid #cfdcee;border-radius:7px;padding:7px 12px;font:700 .76rem Cairo,sans-serif;cursor:pointer}',
    '.elk-ph-btb button.danger{background:#fff;color:#b42318;border-color:#f3c2c2}',
    '.elk-ph-btb button.elk-ph-tab{background:#3a5a8c;color:#fff;border-color:#3a5a8c}',
    '.elk-ph-tablink{display:block;margin-top:6px;font:700 .74rem Cairo,sans-serif;color:#3a5a8c;text-decoration:underline}',
    '@media(min-width:620px) and (max-width:980px){.elk-ph-bimg{height:200px;max-height:200px}}',
    '@media(min-width:981px){.elk-ph-bimg{height:250px;max-height:250px}}',
    /* العارض الكبير */
    '.elk-pv{position:fixed;inset:0;z-index:2147482600;background:rgba(8,12,20,.96);display:none;flex-direction:column;font-family:Cairo,sans-serif;direction:rtl}',
    '.elk-pv.on{display:flex}',
    '.elk-pv-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;background:#111827;color:#fff;border-bottom:1px solid #263043}',
    '.elk-pv-bar b{flex:1 1 100px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:.86rem}',
    '.elk-pv-pct{font:700 .78rem Cairo,sans-serif;color:#cfe0fb;background:#1f2937;border-radius:20px;padding:2px 10px}',
    '.elk-pv-acts{display:flex;gap:6px;flex-wrap:wrap}',
    '.elk-pv-acts button{background:#1f2937;color:#eef0f3;border:1px solid #3d4556;border-radius:8px;padding:8px 12px;font:700 .8rem Cairo,sans-serif;cursor:pointer;min-height:40px}',
    '.elk-pv-acts button.elk-pv-x{background:#fff!important;color:#111!important;border-color:#fff!important}',
    '.elk-pv-stage{flex:1;min-height:0;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;touch-action:none;background:#0b0f16}',
    '.elk-pv-stage img{max-width:100%;max-height:100%;width:auto;height:auto;display:block;transform-origin:center center;will-change:transform;cursor:zoom-in;-webkit-user-select:none;user-select:none}',
    '.elk-pv-stage.zoomed img{cursor:grab}',
    '.elk-pv-hint{color:#9aa6bd;font-size:.7rem;text-align:center;padding:6px 10px 10px}',
    'body.elk-pv-open{overflow:hidden!important}',
    '@media print{.elk-pv{display:none!important}}',
    '.elk-ph-btb button.elk-ph-split{background:#eef3fb;color:#2f4b75;border-color:#3a5a8c;font-weight:800}',
    /* ══ وضع تقسيم الشاشة ══ */
    '#elkSplitBar{display:none;position:fixed;z-index:262;background:#3a5a8c;touch-action:none}',
    '#elkSplitBar span{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:36px;height:4px;border-radius:2px;background:rgba(255,255,255,.85)}',
    'body.elk-split-on #elkBanner{display:none!important}',
    'body.elk-split-on #elkPageBar{position:fixed!important;top:0!important;left:0!important;right:0!important;z-index:265!important;margin:0!important;border-radius:0!important}',
    'body.elk-split-on #elkPhotoBar{position:fixed!important;z-index:260;background:#fff;margin:0!important;border-radius:0!important;display:flex!important;flex-direction:column;gap:6px;padding:8px 10px;overflow:hidden;box-shadow:0 2px 10px rgba(0,0,0,.18)}',
    'body.elk-split-on #elkPhotoBar .elk-ph-bh,body.elk-split-on #elkPhotoBar .elk-ph-brow,body.elk-split-on #elkPhotoBar .elk-ph-btb,body.elk-split-on #elkPhotoBar .elk-ph-bnote{flex:0 0 auto;margin-top:0;margin-bottom:0}',
    'body.elk-split-on #elkPhotoBar .elk-ph-bimg{flex:1 1 auto;height:auto!important;max-height:none!important;min-height:60px;margin-top:0}',
    'body.dark-mode.elk-split-on #elkPhotoBar{background:#212631}',
    'body.elk-split-on #elkPhotoBar .elk-ph-btb{gap:4px}',
    'body.elk-split-on #elkPhotoBar .elk-ph-btb button{flex:1 1 auto;font-size:.66rem;padding:6px 5px;min-height:32px;line-height:1.15;white-space:nowrap}',
    'body.elk-split-on #elkPhotoBar .elk-ph-brow button{min-height:32px;font-size:.72rem;padding:6px}',
    '@media(min-width:769px){',
    ' body.elk-split-on #elkPhotoBar{top:var(--elk-pb-h,56px);left:0;right:auto;bottom:36px;width:calc(var(--elk-split-w,45) * 1%)}',
    ' body.elk-split-on #elkSplitBar{top:var(--elk-pb-h,56px);bottom:36px;left:calc(var(--elk-split-w,45) * 1%);width:14px;cursor:col-resize}',
    ' body.elk-split-on #elkSplitBar span{width:4px;height:36px}',
    ' body.elk-split-on #mainContent{padding-top:calc(var(--elk-pb-h,56px) + 10px)!important;padding-left:calc(var(--elk-split-w,45) * 1% + 24px)!important;padding-right:14px!important}',
    ' body.elk-split-on.elk-no-photo-bar #mainContent{padding-top:calc(var(--elk-pb-h,56px) + 10px)!important;padding-left:14px!important}',
    '}',
    '@media(max-width:768px){',
    ' body.elk-split-on #elkPhotoBar{top:var(--elk-pb-h,56px);left:0;right:0;bottom:auto;height:calc(var(--elk-split-h,42) * 1vh)}',
    ' body.elk-split-on #elkSplitBar{left:0;right:0;top:calc(var(--elk-pb-h,56px) + var(--elk-split-h,42) * 1vh);height:14px;cursor:row-resize}',
    ' body.elk-split-on #mainContent{padding-top:calc(var(--elk-pb-h,56px) + var(--elk-split-h,42) * 1vh + 24px)!important;padding-left:8px!important;padding-right:8px!important}',
    ' body.elk-split-on.elk-no-photo-bar #mainContent{padding-top:calc(var(--elk-pb-h,56px) + 10px)!important}',
    '}',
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
    applySplit();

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
    openTab: openTab,
    split: toggleSplit,
    viewSample: viewSample,
    del: del,
    dock: function () { render(); },
    fold: function (v) { setFold(typeof v === 'boolean' ? v : !folded()); render(); },
    has: has,
    count: function (c) { return countFor(c).n; },
    tabs: tabsWithPhoto,
    label: function (t) { return TAB_LABEL[t] || t; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
