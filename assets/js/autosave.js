/* Auto-save */
(function() {
  var AS_KEY      = 'elkasaby_autosave_v27';
  var AS_META_KEY = 'elkasaby_autosave_meta_v27';
  var AS_INTERVAL = 30000; // 30 seconds
  var _asTimer    = null;
  var _asDirty    = false;
  var _asEnabled  = true;

  // ── indicator badge ──────────────────────────────────────────────
  function asCreateIndicator() {
    if (document.getElementById('asIndicator')) return;
    var ind = document.createElement('div');
    ind.id = 'asIndicator';
    ind.style.cssText = [
      'position:fixed;bottom:16px;right:16px;z-index:9998;',
      'display:flex;align-items:center;gap:6px;',
      'background:rgba(30,58,95,0.92);color:white;',
      'border-radius:20px;padding:5px 12px;font-size:.7rem;',
      'font-family:Cairo,sans-serif;font-weight:600;',
      'box-shadow:0 2px 10px rgba(0,0,0,.3);',
      'transition:all .3s;cursor:pointer;user-select:none;',
      'border:1px solid rgba(255,255,255,0.15);',
    ].join('');
    ind.title = 'حفظ تلقائي — اضغط لاستعادة أو حذف';
    ind.onclick = asShowPanel;
    ind.innerHTML = '<span id="asDot" style="width:7px;height:7px;border-radius:50%;background:#10b981;flex-shrink:0;"></span>'
                  + '<span id="asText">💾 Auto-Save: جاهز</span>';
    document.body.appendChild(ind);
  }

  function asSetStatus(text, dotColor) {
    var t = document.getElementById('asText');
    var d = document.getElementById('asDot');
    if (t) t.textContent = '💾 ' + text;
    if (d) d.style.background = dotColor || '#10b981';
  }

  // ── collect all app data ─────────────────────────────────────────
  function asCollectData() {
    var data = { timestamp: Date.now(), tabs: {}, globalInfo: {} };

    // Global project info
    var gpiIds = ['gpi_project','gpi_client','gpi_location','gpi_reportNo',
                  'gpi_sampleId','gpi_engineer','gpi_testDate','gpi_reportDate',
                  'gpi_ambTemp','gpi_humidity','gpi_remarks'];
    gpiIds.forEach(function(id) {
      var el = document.getElementById(id);
      if (el) data.globalInfo[id] = el.value;
    });

    // All input fields and selects (by tab section)
    var sections = document.querySelectorAll('[id^="section"]');
    sections.forEach(function(sec) {
      var tabId = sec.id.replace('section','');
      var fields = {};
      sec.querySelectorAll('input[id], select[id], textarea[id]').forEach(function(el) {
        if (el.type === 'checkbox') {
          fields[el.id] = el.checked;
        } else {
          fields[el.id] = el.value;
        }
      });
      if (Object.keys(fields).length) data.tabs[tabId] = fields;
    });

    // Boring Log rows (special handling)
    try {
      if (typeof blGetRows === 'function' && typeof blCollectHeaderData === 'function') {
        data.boringLog = {
          header: blCollectHeaderData(),
          rows:   blGetRows(),
        };
      }
    } catch(e) {}

    // Multi-BH boreholes
    try {
      if (typeof mbhGetState === 'function') {
        data.multiBH = mbhGetState();
      }
    } catch(e) {}

    // Custom global fields
    try {
      var customFields = [];
      document.querySelectorAll('#globalCustomFields [data-field-key]').forEach(function(el) {
        var key = el.getAttribute('data-field-key');
        var val = el.querySelector('input') ? el.querySelector('input').value : '';
        var lbl = el.querySelector('[data-label]') ? el.querySelector('[data-label]').textContent : '';
        customFields.push({ key: key, label: lbl, value: val });
      });
      data.customFields = customFields;
    } catch(e) {}

    return data;
  }

  // ── save to localStorage ─────────────────────────────────────────
  function asSave(manual) {
    if (!_asEnabled) return;
    try {
      var data = asCollectData();
      var json = JSON.stringify(data);

      // Check size (localStorage limit ~5MB)
      if (json.length > 4 * 1024 * 1024) {
        asSetStatus('⚠️ البيانات كبيرة جداً', '#f59e0b');
        return;
      }

      localStorage.setItem(AS_KEY, json);
      localStorage.setItem(AS_META_KEY, JSON.stringify({
        timestamp: data.timestamp,
        size: json.length,
        tabCount: Object.keys(data.tabs).length,
      }));

      _asDirty = false;
      var timeStr = new Date(data.timestamp).toLocaleTimeString('ar-EG', {hour:'2-digit',minute:'2-digit'});
      asSetStatus('محفوظ ' + timeStr, '#10b981');

      if (manual) showJSONToast('✅ تم الحفظ التلقائي بنجاح', '#059669');
    } catch(e) {
      asSetStatus('❌ خطأ في الحفظ', '#ef4444');
      console.warn('AutoSave error:', e);
    }
  }

  // ── restore from localStorage ────────────────────────────────────
  function asRestore(data) {
    if (!data) return;

    // Restore global info
    if (data.globalInfo) {
      Object.keys(data.globalInfo).forEach(function(id) {
        var el = document.getElementById(id);
        if (el) { el.value = data.globalInfo[id]; }
      });
      try { if (typeof syncGlobalInfo === 'function') syncGlobalInfo(); } catch(e) {}
    }

    // Restore tab fields
    if (data.tabs) {
      Object.keys(data.tabs).forEach(function(tabId) {
        var fields = data.tabs[tabId];
        Object.keys(fields).forEach(function(id) {
          var el = document.getElementById(id);
          if (!el) return;
          if (el.type === 'checkbox') { el.checked = fields[id]; }
          else { el.value = fields[id]; }
        });
      });
    }

    // Restore Boring Log
    if (data.boringLog && typeof blApplyHeaderData === 'function' && typeof blAddRow === 'function') {
      try {
        var blBody = document.getElementById('blLayersBody');
        if (blBody) blBody.innerHTML = '';
        if (typeof blRowCounter !== 'undefined') window.blRowCounter = 0;
        if (data.boringLog.header) blApplyHeaderData(data.boringLog.header);
        if (data.boringLog.rows && data.boringLog.rows.length) {
          data.boringLog.rows.forEach(function(r) { blAddRow(r); });
        }
      } catch(e) { console.warn('AutoSave BL restore error:', e); }
    }

    asSetStatus('✅ تم الاستعادة', '#3b82f6');

    // علامة منخل الفصل تتحدّث بعد الاستعادة كمان (القيم بترجع من الحفظ من غير حدث تغيير)
    try {
      if (typeof updateSeparatorDisplay === 'function') updateSeparatorDisplay();
      var sep2El2 = document.getElementById('separator2Sieve');
      var sep2Disp2 = document.getElementById('selectedSeparator2Display');
      if (sep2El2 && sep2Disp2 && sep2El2.options[sep2El2.selectedIndex]) {
        sep2Disp2.textContent = sep2El2.options[sep2El2.selectedIndex].text;
      }
      if (typeof updateFinalTable === 'function') updateFinalTable();
    } catch (e) { console.warn('AutoSave separator refresh', e); }
  }

  // ── check if autosave exists on load ────────────────────────────
  function asCheckOnLoad() {
    try {
      var meta = localStorage.getItem(AS_META_KEY);
      if (!meta) return;
      var m = JSON.parse(meta);
      var age = Date.now() - m.timestamp;
      var ageMin = Math.round(age / 60000);
      var ageStr = ageMin < 60
        ? ageMin + ' دقيقة'
        : Math.round(ageMin / 60) + ' ساعة';

      var sizeKB = Math.round(m.size / 1024);

      // Show restore banner
      var banner = document.createElement('div');
      banner.id = 'asRestoreBanner';
      banner.style.cssText = [
        'position:fixed;top:0;left:0;right:0;z-index:99997;',
        'background:#1f2430;',
        'color:white;padding:10px 20px;',
        'display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;',
        'font-family:Cairo,sans-serif;font-size:.8rem;',
        'box-shadow:0 3px 12px rgba(0,0,0,.35);',
      ].join('');
      banner.innerHTML = [
        '<div style="display:flex;align-items:center;gap:10px;">',
          '<span style="font-size:1.2rem;">💾</span>',
          '<div>',
            '<div style="font-weight:700;font-size:.88rem;">يوجد حفظ تلقائي سابق — Auto-Save Found</div>',
            '<div style="font-size:.7rem;color:#c7d2e5;">منذ ' + ageStr + ' · الحجم: ' + sizeKB + ' KB</div>',
          '</div>',
        '</div>',
        '<div style="display:flex;gap:8px;">',
          '<button id="asRestoreBtn" style="background:#3a5a8c;color:white;border:none;border-radius:7px;',
              'padding:6px 16px;font-size:.8rem;font-weight:700;cursor:pointer;font-family:inherit;">',
            '✅ استعادة البيانات',
          '</button>',
          '<button id="asDiscardBtn" style="background:rgba(255,255,255,.12);color:white;border:1px solid rgba(255,255,255,.25);',
              'border-radius:7px;padding:6px 16px;font-size:.8rem;font-weight:700;cursor:pointer;font-family:inherit;">',
            '🗑️ تجاهل',
          '</button>',
        '</div>',
      ].join('');
      document.body.prepend(banner);

      document.getElementById('asRestoreBtn').onclick = function() {
        try {
          var raw = localStorage.getItem(AS_KEY);
          if (raw) asRestore(JSON.parse(raw));
          showJSONToast('✅ تم استعادة البيانات المحفوظة', '#059669');
        } catch(e) {
          showJSONToast('❌ خطأ في الاستعادة: ' + e.message, '#dc2626');
        }
        banner.remove();
      };
      document.getElementById('asDiscardBtn').onclick = function() {
        localStorage.removeItem(AS_KEY);
        localStorage.removeItem(AS_META_KEY);
        banner.remove();
        asSetStatus('جاهز (بدون استعادة)', '#6b7280');
      };

    } catch(e) { console.warn('AutoSave check error:', e); }
  }

  // ── panel (manual manage) ────────────────────────────────────────
  function asShowPanel() {
    var meta = null;
    try { meta = JSON.parse(localStorage.getItem(AS_META_KEY) || 'null'); } catch(e) {}

    var timeStr = meta ? new Date(meta.timestamp).toLocaleString('ar-EG') : '—';
    var sizeKB  = meta ? Math.round(meta.size / 1024) : 0;

    var overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99998;display:flex;align-items:center;justify-content:center;';
    overlay.innerHTML = [
      '<div style="background:white;border-radius:16px;padding:28px;width:380px;max-width:92vw;',
          'font-family:Cairo,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.3);">',
        '<div style="display:flex;align-items:center;gap:10px;margin-bottom:18px;">',
          '<div style="background:#3a5a8c;border-radius:50%;',
              'width:42px;height:42px;display:flex;align-items:center;justify-content:center;font-size:1.2rem;">💾</div>',
          '<div>',
            '<div style="font-weight:800;font-size:.95rem;color:#111827;">إدارة الحفظ التلقائي</div>',
            '<div style="font-size:.72rem;color:#6b7280;">Auto-Save Manager</div>',
          '</div>',
        '</div>',
        '<div style="background:#f8fafc;border-radius:10px;padding:12px;margin-bottom:16px;font-size:.78rem;line-height:1.8;">',
          '<div>📅 آخر حفظ: <strong>' + timeStr + '</strong></div>',
          '<div>📦 الحجم: <strong>' + sizeKB + ' KB</strong></div>',
          '<div>⏱️ الحفظ التلقائي: كل <strong>30 ثانية</strong></div>',
        '</div>',
        '<div style="display:flex;flex-direction:column;gap:8px;">',
          '<button id="asPanelSave" style="background:#3a5a8c;color:white;border:none;',
              'border-radius:8px;padding:10px;font-size:.85rem;font-weight:700;cursor:pointer;font-family:inherit;">',
            '💾 حفظ الآن',
          '</button>',
          '<button id="asPanelRestore" style="background:#3a5a8c;color:white;border:none;',
              'border-radius:8px;padding:10px;font-size:.85rem;font-weight:700;cursor:pointer;font-family:inherit;"' + (!meta ? ' disabled' : '') + '>',
            '🔄 استعادة آخر حفظ',
          '</button>',
          '<button id="asPanelClear" style="background:#fee2e2;color:#dc2626;border:1px solid #fca5a5;',
              'border-radius:8px;padding:10px;font-size:.85rem;font-weight:700;cursor:pointer;font-family:inherit;"' + (!meta ? ' disabled' : '') + '>',
            '🗑️ حذف الحفظ التلقائي',
          '</button>',
          '<button id="asPanelClose" style="background:#f1f5f9;color:#4b5563;border:1.5px solid #d1d5db;',
              'border-radius:8px;padding:10px;font-size:.85rem;font-weight:700;cursor:pointer;font-family:inherit;">',
            '✕ إغلاق',
          '</button>',
        '</div>',
      '</div>',
    ].join('');
    document.body.appendChild(overlay);

    overlay.querySelector('#asPanelSave').onclick    = function() { asSave(true); overlay.remove(); };
    overlay.querySelector('#asPanelClose').onclick   = function() { overlay.remove(); };
    overlay.querySelector('#asPanelClear').onclick   = function() {
      localStorage.removeItem(AS_KEY);
      localStorage.removeItem(AS_META_KEY);
      asSetStatus('تم حذف الحفظ', '#6b7280');
      showJSONToast('🗑️ تم حذف الحفظ التلقائي', '#6b7280');
      overlay.remove();
    };
    overlay.querySelector('#asPanelRestore').onclick = function() {
      try {
        var raw = localStorage.getItem(AS_KEY);
        if (raw) { asRestore(JSON.parse(raw)); showJSONToast('✅ تم استعادة البيانات', '#059669'); }
      } catch(e) { showJSONToast('❌ ' + e.message, '#dc2626'); }
      overlay.remove();
    };

    overlay.addEventListener('click', function(e) { if (e.target === overlay) overlay.remove(); });
  }

  // ── dirty-tracking: mark dirty on any input change ────────────────
  function asMarkDirty() {
    _asDirty = true;
    asSetStatus('يكتب...', '#f59e0b');
    // debounce: save 3s after last change
    clearTimeout(_asTimer);
    _asTimer = setTimeout(function() { if (_asDirty) asSave(false); }, 3000);
  }

  // ── periodic auto-save ────────────────────────────────────────────
  function asStartInterval() {
    setInterval(function() {
      if (_asEnabled) asSave(false);
    }, AS_INTERVAL);
  }

  // ── init ──────────────────────────────────────────────────────────
  document.addEventListener('DOMContentLoaded', function() {
    asCreateIndicator();
    asCheckOnLoad();
    asStartInterval();

    // Listen to all input/change events
    document.addEventListener('input',  asMarkDirty, true);
    document.addEventListener('change', asMarkDirty, true);
  });

  // Save before page unload
  window.addEventListener('beforeunload', function() {
    if (_asDirty) asSave(false);
  });

  // Expose for manual use
  window.asManualSave    = function() { asSave(true); };
  window.asShowPanel     = asShowPanel;
  window.asForceRestore  = function() {
    try {
      var raw = localStorage.getItem(AS_KEY);
      if (raw) asRestore(JSON.parse(raw));
    } catch(e) {}
  };

})();
// ══ END AUTO-SAVE SYSTEM ═════════════════════════════════════════════
