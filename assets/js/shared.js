/* Shared: global project info, tabs, sidebar, dark mode, lock, report badge helpers */

  // ============================================================
  // GLOBAL PROJECT INFO — بيانات المشروع المشتركة
  // ============================================================

  // Custom fields counter
  let gpiCustomCount = 0;

  // Returns value of a global project field (fixed or custom)
  function getGPI(key) {
    const el = document.getElementById('gpi_' + key);
    if (el) return el.value.trim() || '—';
    // search custom fields
    const customs = document.querySelectorAll('[data-gpi-key]');
    for (const c of customs) {
      if (c.dataset.gpiKey === key) return c.value.trim() || '—';
    }
    return '—';
  }

  // Returns object with ALL global project info (fixed + custom)
  function getAllGPI() {
    const data = {
      project    : getGPI('project'),
      client     : getGPI('client'),
      location   : getGPI('location'),
      reportNo   : getGPI('reportNo'),
      sampleId   : getGPI('sampleId'),
      engineer   : getGPI('engineer'),
      testDate   : getGPI('testDate'),
      reportDate : getGPI('reportDate'),
      remarks    : getGPI('remarks'),
      custom     : []
    };
    document.querySelectorAll('[data-gpi-key]').forEach(el => {
      const label = el.closest('.gpi-custom-wrap')?.querySelector('.gpi-custom-label')?.value?.trim() || el.dataset.gpiKey;
      const value = el.value.trim();
      if (value) data.custom.push({ label, value });
    });
    return data;
  }

  // ── Custom Fields HTML Helpers ───────────────────────────────
  // Returns <tr> rows for info-table style reports (CBR, D854)
  function gpiCustomTableRows() {
    const customs = getAllGPI().custom;
    if (!customs.length) return '';
    let html = '';
    for (let i = 0; i < customs.length; i += 2) {
      const a = customs[i];
      const b = customs[i + 1];
      html += `<tr>
        <td class="lbl">${a.label}</td><td class="val">${a.value}</td>
        ${b ? `<td class="lbl">${b.label}</td><td class="val">${b.value}</td>`
             : `<td class="lbl"></td><td class="val"></td>`}
      </tr>`;
    }
    return html;
  }

  // Returns <div class="pf"> items for pi-grid style reports (D4318, Gradation)
  function gpiCustomPiItems(valClass) {
    const vc = valClass || 'val';
    const customs = getAllGPI().custom;
    if (!customs.length) return '';
    // Group into rows of 4
    let html = '';
    for (let i = 0; i < customs.length; i += 4) {
      const chunk = customs.slice(i, i + 4);
      const items = chunk.map(c => `<div class="pf"><label>${c.label}</label><div class="${vc}">${c.value}</div></div>`).join('');
      const empties = Array(4 - chunk.length).fill('<div class="pf"></div>').join('');
      html += `<div class="pi pi4">${items}${empties}</div>`;
    }
    return html;
  }

  // Returns <div class="ic"> items for Proctor info-grid style
  function gpiCustomIcItems() {
    const customs = getAllGPI().custom;
    if (!customs.length) return '';
    return customs.map(c => `<div class="ic"><span class="ic-lbl">${c.label}</span><span class="ic-val">${c.value}</span></div>`).join('');
  }
  // ─────────────────────────────────────────────────────────────

  function syncGlobalInfo() {
    const st = document.getElementById('gpi_syncStatus');
    if (st) { st.textContent = '✅ محفوظ'; setTimeout(() => { if(st) st.textContent=''; }, 1500); }
  }

  function clearGlobalInfo() {
    if (!confirm('مسح جميع بيانات المشروع؟')) return;
    ['project','client','location','reportNo','sampleId','engineer','testDate','reportDate','ambTemp','humidity','remarks']
      .forEach(k => { const el=document.getElementById('gpi_'+k); if(el) el.value=''; });
    document.getElementById('globalCustomFields').innerHTML = '';
    gpiCustomCount = 0;
  }

  function toggleGlobalPanel() {
    const body = document.getElementById('globalPanelBody');
    const btn  = document.getElementById('globalPanelToggleBtn');
    if (body.style.display === 'none') {
      body.style.display = '';
      btn.textContent = '▲ طيّ';
    } else {
      body.style.display = 'none';
      btn.textContent = '▼ توسيع';
    }
  }

  function addGlobalCustomField() {
    gpiCustomCount++;
    const id = 'gpi_custom_' + gpiCustomCount;
    const container = document.getElementById('globalCustomFields');
    const wrap = document.createElement('div');
    wrap.className = 'gpi-custom-wrap';
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;position:relative;';
    wrap.innerHTML = `
      <div style="display:flex;align-items:center;gap:4px;margin-bottom:2px;">
        <input class="gpi-custom-label" type="text" placeholder="اسم الحقل..."
          style="flex:1;border:1.5px solid #fbbf24;border-radius:5px;padding:3px 7px;font-size:.7rem;font-weight:700;color:#92400e;background:#fffbeb;">
        <button onclick="this.closest('.gpi-custom-wrap').remove();syncGlobalInfo();"
          style="background:#fef2f2;border:1px solid #fca5a5;color:#dc2626;border-radius:5px;padding:2px 7px;cursor:pointer;font-size:.75rem;font-weight:700;">✕</button>
      </div>
      <input id="${id}" data-gpi-key="custom_${gpiCustomCount}" type="text"
        placeholder="القيمة..."
        oninput="syncGlobalInfo()"
        style="width:100%;border:1.5px solid #fbbf24;border-radius:7px;padding:6px 10px;font-size:.78rem;background:white;">
    `;
    container.appendChild(wrap);
  }

  // Set today's date as default for test & report date
  window.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().slice(0, 10);
    const td = document.getElementById('gpi_testDate');
    const rd = document.getElementById('gpi_reportDate');
    if (td && !td.value) td.value = today;
    if (rd && !rd.value) rd.value = today;
  });

  // ============================================================
  // TAB SWITCHING
  // ============================================================
  let currentTab = 'D6913';

/* ══ Dark Mode ══ */
function toggleDarkMode() {
    const isDark = document.body.classList.toggle('dark-mode');
    document.getElementById('darkModeIcon').textContent  = isDark ? '☀️' : '🌙';
    document.getElementById('darkModeLabel').textContent = isDark ? 'نهاري' : 'ليلي';
    const btn = document.getElementById('darkModeBtn');
    btn.style.background = isDark
        ? 'rgba(251,191,36,0.25)' : 'rgba(255,255,255,0.12)';
    btn.style.borderColor = isDark
        ? 'rgba(251,191,36,0.5)'  : 'rgba(255,255,255,0.25)';
    try { localStorage.setItem('labcore_darkmode', isDark ? '1' : '0'); } catch(e){}
}

/* ══ Lock / Unlock ══ */
var _isLocked = false;
function toggleLock() {
    _isLocked = !_isLocked;
    document.body.classList.toggle('locked-mode', _isLocked);
    const icon  = document.getElementById('lockIcon');
    const label = document.getElementById('lockLabel');
    const btn   = document.getElementById('lockBtn');
    if (_isLocked) {
        icon.textContent  = '🔒';
        label.textContent = 'مقفول';
        btn.style.background  = 'rgba(124,58,237,0.35)';
        btn.style.borderColor = 'rgba(167,139,250,0.6)';
        btn.style.boxShadow   = '0 0 0 3px rgba(124,58,237,0.25)';
        showJSONToast('🔒 تم قفل التبويب — النتائج محمية من التعديل', '#7c3aed');
    } else {
        icon.textContent  = '🔓';
        label.textContent = 'قفل';
        btn.style.background  = 'rgba(255,255,255,0.12)';
        btn.style.borderColor = 'rgba(255,255,255,0.25)';
        btn.style.boxShadow   = 'none';
        showJSONToast('🔓 تم فتح القفل — يمكنك التعديل الآن', '#059669');
    }
}

/* ── استعادة الوضع الليلي عند التحميل ── */
(function(){
    try {
        if (localStorage.getItem('labcore_darkmode') === '1') {
            document.body.classList.add('dark-mode');
            setTimeout(function(){
                var icon = document.getElementById('darkModeIcon');
                var lbl  = document.getElementById('darkModeLabel');
                var btn  = document.getElementById('darkModeBtn');
                if (icon) icon.textContent  = '☀️';
                if (lbl)  lbl.textContent   = 'نهاري';
                if (btn)  { btn.style.background='rgba(251,191,36,0.25)'; btn.style.borderColor='rgba(251,191,36,0.5)'; }
            }, 100);
        }
    } catch(e){}
})();

/* ══ Sidebar collapse ══ */
function toggleSidebar() {
    const sb = document.getElementById('sidebarNav');
    const icon = document.getElementById('collapseIcon');
    sb.classList.toggle('collapsed');
    icon.textContent = sb.classList.contains('collapsed') ? '▶' : '◀';
}

/* ══ Badge status updater ══
   يُستدعى بعد أي احتساب — يحوّل البادج من رمادي إلى أخضر ✅ */
function updateSidebarBadge(tabId, status) {
    /* status: 'empty' | 'partial' | 'done' | 'active' */
    const badge = document.getElementById('badge_' + tabId);
    if (!badge) return;
    badge.className = 'sb-badge';
    if (status === 'done')    badge.classList.add('done');
    if (status === 'active')  badge.classList.add('active');
}

/* ── فحص تلقائي للبيانات عند التبديل ── */
function autoCheckBadges() {
    const checks = {
        D6913:     () => document.querySelector('#sectionD6913 input[type="number"]')
                            && [...document.querySelectorAll('#sectionD6913 input[type="number"]')].some(i=>i.value),
        D422:      () => [...document.querySelectorAll('#sectionD422 input[type="number"]')].some(i=>i.value),
        D4318:     () => [...document.querySelectorAll('#sectionD4318 input[type="number"]')].some(i=>i.value),
        SoilClass: () => document.getElementById('scResult') && document.getElementById('scResult').textContent.trim().length > 2,
        D1557:     () => [...document.querySelectorAll('#sectionD1557 input[type="number"]')].some(i=>i.value),
        D2216:     () => [...document.querySelectorAll('#sectionD2216 input[type="number"]')].some(i=>i.value),
        D854:      () => [...document.querySelectorAll('#sectionD854 input[type="number"]')].some(i=>i.value),
        CBR:       () => [...document.querySelectorAll('#sectionCBR input[type="number"]')].some(i=>i.value),
        SandCone:  () => document.getElementById('sc_mdd') && document.getElementById('sc_mdd').value,
    };
    Object.keys(checks).forEach(function(t) {
        if (t === currentTab) return; /* التبويب الحالي يبقى active */
        try {
            updateSidebarBadge(t, checks[t]() ? 'done' : 'empty');
        } catch(e) {}
    });
}
setInterval(autoCheckBadges, 4000);

function switchTab(tab) {
    currentTab = tab;

    // ── 1. تحديث الـ Sidebar items ──
    const ALL_TABS = ['D6913','D422','D4318','SoilClass','D1557','D2216','D854','CBR','SandCone','BoringLog','MultiBH','D3080','Report'];
    ALL_TABS.forEach(function(t) {
        const btn = document.getElementById('tab' + t);
        if (!btn) return;
        if (t === tab) {
            btn.classList.add('sb-active');
            const badge = document.getElementById('badge_' + t);
            if (badge) { badge.classList.add('active'); badge.classList.remove('done'); }
        } else {
            btn.classList.remove('sb-active');
        }
    });

    // ── 2. إظهار / إخفاء الأقسام ──
    document.getElementById('sectionD6913').classList.toggle('hidden', tab !== 'D6913');
    document.getElementById('sectionD422').classList.toggle('hidden', tab !== 'D422');
    document.getElementById('sectionD4318').classList.toggle('hidden', tab !== 'D4318');
    document.getElementById('sectionSoilClass').classList.toggle('hidden', tab !== 'SoilClass');
    document.getElementById('sectionD1557').classList.toggle('hidden', tab !== 'D1557');
    document.getElementById('sectionD2216').classList.toggle('hidden', tab !== 'D2216');
    document.getElementById('sectionD854').classList.toggle('hidden', tab !== 'D854');
    document.getElementById('sectionCBR').classList.toggle('hidden', tab !== 'CBR');
    document.getElementById('sectionSandCone').classList.toggle('hidden', tab !== 'SandCone');
    document.getElementById('sectionBoringLog').classList.toggle('hidden', tab !== 'BoringLog');
    document.getElementById('sectionMultiBH').classList.toggle('hidden', tab !== 'MultiBH');
    document.getElementById('sectionD3080').classList.toggle('hidden', tab !== 'D3080');
    document.getElementById('sectionReport').classList.toggle('hidden', tab !== 'Report');

    // ── 3. تهيئة التبويبات الخاصة ──
    if (tab === 'CBR') {
        setTimeout(() => { if (typeof initCBR === 'function') initCBR(); }, 100);
    }
    if (tab === 'SoilClass' && typeof autoReadDataForClassification === 'function') {
        autoReadDataForClassification();
    }
    if (tab === 'BoringLog') {
        setTimeout(() => { blRenderTableIfEmpty(); }, 80);
    }
    if (tab === 'MultiBH') {
        setTimeout(() => { mbhInitIfEmpty(); }, 80);
    }
}
        // =============================================
        // D6913 SIEVE DATA DEFINITIONS
        // =============================================
        // ── Full sieve library ──────────────────────────────────────
        function toggleSection(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.toggle('hidden');
}

// دالة فتح/إغلاق دليل متغيرات الهيدروميتر


/* One shared demo project so every tab's example data shows the same project block */
function demoProject() {
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v; };
  set('gpi_project', 'Demo Project'); set('gpi_client', 'Demo Client'); set('gpi_location', 'Demo Site');
  set('gpi_reportNo', 'DEMO-001');
  var d = new Date().toISOString().slice(0, 10);
  set('gpi_testDate', d); set('gpi_reportDate', d);
}
