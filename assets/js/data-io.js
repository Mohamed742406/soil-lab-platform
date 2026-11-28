/* Save / import JSON (all tabs and per tab), toast */
function saveDataJSON() {
    const modal = document.getElementById('saveModal');
    const input = document.getElementById('saveFilenameInput');
    // Pre-fill with project info if available
    const projectName = document.getElementById('gpi_project')?.value?.trim();
    const sampleId    = document.getElementById('gpi_sampleId')?.value?.trim();
    let suggestion = '';
    if (projectName) suggestion += projectName.replace(/\s+/g,'_');
    if (sampleId)    suggestion += (suggestion ? '_' : '') + sampleId;
    if (!suggestion) suggestion = 'elkasaby_data';
    input.value = suggestion;
    updateSavePreview();
    modal.style.display = 'flex';
    setTimeout(() => { input.select(); input.focus(); }, 80);
}

// ── Update filename preview live ─────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('saveFilenameInput')?.addEventListener('input', updateSavePreview);
});
function updateSavePreview() {
    const raw  = document.getElementById('saveFilenameInput')?.value?.trim() || 'elkasaby_data';
    const safe = raw.replace(/[\\/:*?"<>|]/g, '_') || 'elkasaby_data';
    const el   = document.getElementById('saveFilenamePreview');
    if (el) el.textContent = safe + '.json';
}

// ── Collect all form data ─────────────────────────────────────────────
function collectAllData() {
    const data = { _meta: {}, fields: {}, checkboxes: {}, radios: {} };
    data._meta = {
        version: 'v12',
        savedAt: new Date().toISOString(),
        app: 'منظومة القصبي للاختبارات الجيوتقنية والمواد'
    };

    // All inputs (text, number, date, email, tel, textarea)
    document.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=file]), textarea').forEach(el => {
        if (el.id) data.fields[el.id] = el.value;
    });

    // Selects
    document.querySelectorAll('select').forEach(el => {
        if (el.id) data.fields[el.id] = el.value;
    });

    // Checkboxes
    document.querySelectorAll('input[type=checkbox]').forEach(el => {
        if (el.id) data.checkboxes[el.id] = el.checked;
    });

    // Radio buttons — save by name group
    const radioGroups = {};
    document.querySelectorAll('input[type=radio]').forEach(el => {
        if (el.name && el.checked) radioGroups[el.name] = el.value;
    });
    data.radios = radioGroups;

    // Sieve table inputs (they often don't have IDs, use name or positional key)
    const sieveInputs = {};
    document.querySelectorAll('#sectionD6913 table input, #sectionD422 table input, #sectionD4318 table input, #sectionD1557 table input, #sectionD2216 table input, #sectionD854 table input, #sectionCBR table input, #sectionSandCone table input').forEach((el, idx) => {
        const key = el.id || el.name || ('__tbl_' + idx);
        sieveInputs[key] = el.value;
    });
    data._tableInputs = sieveInputs;

    // ── Boring Log — حفظ طبقات اللوج ──
    if (typeof blCollectHeaderData === 'function' && typeof blGetRows === 'function') {
        data.boringLog = {
            header: blCollectHeaderData(),
            rows:   blGetRows(),
        };
    }

    return data;
}

// ── Confirm Save & Download ──────────────────────────────────────────
function confirmSaveJSON() {
    const raw  = document.getElementById('saveFilenameInput')?.value?.trim() || 'elkasaby_data';
    const safe = raw.replace(/[\\/:*?"<>|]/g, '_') || 'elkasaby_data';
    const filename = safe + '.json';

    const data = collectAllData();
    data._meta.filename = filename;
    data._meta.label    = raw;

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Show loaded filename in toolbar
    const badge = document.getElementById('jsonCurrentFile');
    badge.textContent = '📁 ' + filename;
    badge.style.display = 'inline-block';

    document.getElementById('saveModal').style.display = 'none';
    showJSONToast('✅ تم الحفظ: ' + filename, '#10b981');
}

// ── Trigger File Picker for Import ───────────────────────────────────
function importDataJSON() {
    document.getElementById('jsonFileInput').value = '';
    document.getElementById('jsonFileInput').click();
}

// ── Load & Restore JSON File ─────────────────────────────────────────
function loadJSONFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            restoreAllData(data);
            const badge = document.getElementById('jsonCurrentFile');
            badge.textContent = '📁 ' + file.name;
            badge.style.display = 'inline-block';
            showJSONToast('✅ تم الاستيراد: ' + file.name, '#2563eb');
        } catch(err) {
            showJSONToast('❌ خطأ: الملف غير صالح أو تالف', '#dc2626');
        }
    };
    reader.readAsText(file, 'UTF-8');
}

// ── Restore All Data from JSON ────────────────────────────────────────
function restoreAllData(data) {
    if (!data || typeof data !== 'object') return;

    // Regular fields
    if (data.fields) {
        Object.entries(data.fields).forEach(([id, val]) => {
            const el = document.getElementById(id);
            if (!el) return;
            if (el.tagName === 'SELECT') {
                el.value = val;
            } else {
                el.value = val;
            }
            // Fire change/input events so the app re-calculates
            el.dispatchEvent(new Event('input',  { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        });
    }

    // Checkboxes
    if (data.checkboxes) {
        Object.entries(data.checkboxes).forEach(([id, checked]) => {
            const el = document.getElementById(id);
            if (el && el.type === 'checkbox') {
                el.checked = checked;
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }

    // Radios
    if (data.radios) {
        Object.entries(data.radios).forEach(([name, val]) => {
            const el = document.querySelector(`input[type=radio][name="${name}"][value="${val}"]`);
            if (el) {
                el.checked = true;
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }

    // Table inputs
    if (data._tableInputs) {
        // Restore by ID or name first
        Object.entries(data._tableInputs).forEach(([key, val]) => {
            if (key.startsWith('__tbl_')) return; // positional — handle below
            const el = document.getElementById(key) || document.querySelector(`[name="${key}"]`);
            if (el) {
                el.value = val;
                el.dispatchEvent(new Event('input',  { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
        // Positional table inputs
        const allTblInputs = Array.from(document.querySelectorAll(
            '#sectionD6913 table input, #sectionD422 table input, #sectionD4318 table input, #sectionD1557 table input, #sectionD2216 table input, #sectionD854 table input, #sectionCBR table input, #sectionSandCone table input'
        ));
        allTblInputs.forEach((el, idx) => {
            const key = el.id || el.name || ('__tbl_' + idx);
            if (key.startsWith('__tbl_') && data._tableInputs[key] !== undefined) {
                el.value = data._tableInputs[key];
                el.dispatchEvent(new Event('input',  { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }

    // ── استعادة Boring Log rows من الحفظ العام ──
    if (data.boringLog && typeof blApplyHeaderData === 'function' && typeof blAddRow === 'function') {
        try {
            var blBody = document.getElementById('blLayersBody');
            if (blBody) blBody.innerHTML = '';
            if (typeof blRowCounter !== 'undefined') window.blRowCounter = 0;
            if (data.boringLog.header) blApplyHeaderData(data.boringLog.header);
            if (data.boringLog.rows && data.boringLog.rows.length) {
                data.boringLog.rows.forEach(function(r) { blAddRow(r); });
                setTimeout(function(){ if (typeof blGenerate === 'function') blGenerate(); }, 200);
            }
        } catch(e) { console.warn('Boring Log restore error:', e); }
    }
}

// ══════════════════════════════════════════════════════════════════════
// TAB-SPECIFIC SAVE / IMPORT  — حفظ واستيراد التبويب المستقل
// ══════════════════════════════════════════════════════════════════════

// Map each tab to its section container ID and field selectors
const TAB_SECTION_MAP = {
    D2166: { sectionId: 'sectionD2166', label: 'المقاومة غير المحصورة D2166' },
    D1586: { sectionId: 'sectionD1586', label: 'اختبار SPT D1586' },
    D2435: { sectionId: 'sectionD2435', label: 'الانضغاط (التماسك) D2435' },
    D2850: { sectionId: 'sectionD2850', label: 'ثلاثي المحاور UU D2850' },
    D4767: { sectionId: 'sectionD4767', label: 'ثلاثي المحاور CU D4767' },
    D2434: { sectionId: 'sectionD2434', label: 'النفاذية D2434' },
    D5084: { sectionId: 'sectionD5084', label: 'نفاذية الجدار المرن D5084' },
    D6951: { sectionId: 'sectionD6951', label: 'مخروط DCP D6951' },
    D2974: { sectionId: 'sectionD2974', label: 'المحتوى العضوي D2974' },
    D4253: { sectionId: 'sectionD4253', label: 'الكثافة النسبية D4253/D4254' },
    D2573: { sectionId: 'sectionD2573', label: 'الريشة الحقلية D2573' },
    D4972: { sectionId: 'sectionD4972', label: 'pH التربة D4972' },
    C1580: { sectionId: 'sectionC1580', label: 'الكبريتات C1580' },
    D6913:    { sectionId: 'sectionD6913',    label: 'تدرج التربة D6913'    },
    D422:     { sectionId: 'sectionD422',     label: 'الهيدروميتر D7928'     },
    D4318:    { sectionId: 'sectionD4318',    label: 'حدود أتربرج D4318'    },
    SoilClass:{ sectionId: 'sectionSoilClass',label: 'تصنيف التربة D2487'          },
    D1557:    { sectionId: 'sectionD1557',    label: 'الدمك المعدل D1557'   },
    D2216:    { sectionId: 'sectionD2216',    label: 'المحتوى المائي D2216' },
    D854:     { sectionId: 'sectionD854',     label: 'الكثافة النوعية D854' },
    CBR:      { sectionId: 'sectionCBR',      label: 'نسبة التحمل CBR D1883'      },
    SandCone: { sectionId: 'sectionSandCone', label: 'الساند كون D1556'     },
};

// Currently targeted tab for modal
let _tabSaveTarget = null;

// ── Collect data for ONE section only ────────────────────────────────
function collectTabData(tabId) {
    const cfg = TAB_SECTION_MAP[tabId];
    if (!cfg) return null;
    const section = document.getElementById(cfg.sectionId);
    if (!section) return null;

    const data = {
        _meta: {
            version: 'v12-tab',
            tabId,
            label: cfg.label,
            savedAt: new Date().toISOString(),
            app: 'منظومة القصبي للاختبارات الجيوتقنية والمواد'
        },
        fields:     {},
        checkboxes: {},
        radios:     {},
        _tableInputs: {}
    };

    // Regular inputs + textareas inside this section
    section.querySelectorAll('input:not([type=radio]):not([type=checkbox]):not([type=file]), textarea, select').forEach(el => {
        if (el.id) data.fields[el.id] = el.value;
    });

    // Checkboxes
    section.querySelectorAll('input[type=checkbox]').forEach(el => {
        if (el.id) data.checkboxes[el.id] = el.checked;
    });

    // Radios
    const radioGroups = {};
    section.querySelectorAll('input[type=radio]').forEach(el => {
        if (el.name && el.checked) radioGroups[el.name] = el.value;
    });
    data.radios = radioGroups;

    // Table inputs (positional fallback)
    section.querySelectorAll('table input, table select').forEach((el, idx) => {
        const key = el.id || el.name || ('__tbl_' + idx);
        data._tableInputs[key] = el.value;
    });

    return data;
}

// ── Open tab-save modal ───────────────────────────────────────────────
function saveTabJSON(tabId, tabName) {
    _tabSaveTarget = tabId;
    const cfg = TAB_SECTION_MAP[tabId];

    // Pre-fill name
    const projectName = document.getElementById('gpi_project')?.value?.trim() || '';
    const sampleId    = document.getElementById('gpi_sampleId')?.value?.trim() || '';
    let suggestion    = tabId;
    if (projectName) suggestion += '_' + projectName.replace(/\s+/g,'_');
    if (sampleId)    suggestion += '_' + sampleId;

    document.getElementById('tabSaveFilenameInput').value = suggestion;
    document.getElementById('tabSaveModalTitle').textContent = 'حفظ: ' + (cfg?.label || tabName);
    document.getElementById('tabSaveInfo').innerHTML =
        '✅ سيُحفظ هذا التبويب فقط: <strong>' + (cfg?.label || tabName) + '</strong><br>' +
        '📌 بيانات المشروع العامة مشمولة أيضاً لأغراض التعريف.';
    updateTabSavePreview();

    const modal = document.getElementById('tabSaveModal');
    modal.style.display = 'flex';
    setTimeout(() => { document.getElementById('tabSaveFilenameInput').select(); document.getElementById('tabSaveFilenameInput').focus(); }, 80);
}

function updateTabSavePreview() {
    const raw  = document.getElementById('tabSaveFilenameInput')?.value?.trim() || 'tab_data';
    const safe = raw.replace(/[\\/:*?"<>|]/g,'_') || 'tab_data';
    const el   = document.getElementById('tabSaveFilenamePreview');
    if (el) el.textContent = safe + '.json';
}

// ── Confirm & download tab JSON ───────────────────────────────────────
function confirmTabSaveJSON() {
    if (!_tabSaveTarget) return;
    const raw      = document.getElementById('tabSaveFilenameInput')?.value?.trim() || 'tab_data';
    const safe     = raw.replace(/[\\/:*?"<>|]/g,'_') || 'tab_data';
    const filename = safe + '.json';

    const data = collectTabData(_tabSaveTarget);
    if (!data) { showJSONToast('❌ خطأ: لم يُعثر على قسم التبويب', '#dc2626'); return; }
    data._meta.filename = filename;
    data._meta.filelabel = raw;

    // Also include global project info for reference
    const gpiFields = ['gpi_project','gpi_client','gpi_location','gpi_reportNo',
                       'gpi_sampleId','gpi_engineer','gpi_testDate','gpi_reportDate',
                       'gpi_ambTemp','gpi_humidity','gpi_remarks'];
    data._globalInfo = {};
    gpiFields.forEach(id => {
        const el = document.getElementById(id);
        if (el) data._globalInfo[id] = el.value;
    });

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    // Update badge in tab bar
    const badge = document.getElementById('tabBadge_' + _tabSaveTarget);
    if (badge) { badge.textContent = '📁 ' + filename; badge.style.display = 'inline-block'; }

    document.getElementById('tabSaveModal').style.display = 'none';
    showJSONToast('✅ تم حفظ ' + (TAB_SECTION_MAP[_tabSaveTarget]?.label || _tabSaveTarget) + ': ' + filename, '#10b981');
    _tabSaveTarget = null;
}

// ── Trigger file picker for tab import ───────────────────────────────
function importTabJSON(tabId) {
    _tabSaveTarget = tabId;
    const inp = document.getElementById('tabJsonFileInput');
    inp.value = '';
    inp.click();
}

// ── Load & restore tab JSON file ─────────────────────────────────────
function loadTabJSONFile(event) {
    const file = event.target.files[0];
    if (!file) return;
    const tabId = _tabSaveTarget;
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);

            // Warn if wrong tab
            if (data._meta?.tabId && data._meta.tabId !== tabId) {
                const ok = confirm(
                    '⚠️ تحذير: هذا الملف محفوظ من تبويب "' + (TAB_SECTION_MAP[data._meta.tabId]?.label || data._meta.tabId) + '".\n' +
                    'التبويب الحالي هو "' + (TAB_SECTION_MAP[tabId]?.label || tabId) + '".\n\n' +
                    'هل تريد الاستيراد على أي حال؟'
                );
                if (!ok) return;
            }

            restoreTabData(tabId, data);

            // Also restore global info if present
            if (data._globalInfo) {
                Object.entries(data._globalInfo).forEach(([id, val]) => {
                    const el = document.getElementById(id);
                    if (el) { el.value = val; el.dispatchEvent(new Event('input', {bubbles:true})); }
                });
            }

            // Update badge
            const badge = document.getElementById('tabBadge_' + tabId);
            if (badge) { badge.textContent = '📁 ' + file.name; badge.style.display = 'inline-block'; }

            showJSONToast('✅ تم الاستيراد في ' + (TAB_SECTION_MAP[tabId]?.label || tabId) + ': ' + file.name, '#2563eb');
        } catch(err) {
            showJSONToast('❌ خطأ: الملف غير صالح أو تالف', '#dc2626');
        }
    };
    reader.readAsText(file, 'UTF-8');
}

// ── Restore data into ONE section only ───────────────────────────────
function restoreTabData(tabId, data) {
    if (!data || typeof data !== 'object') return;
    const cfg = TAB_SECTION_MAP[tabId];
    if (!cfg) return;
    const section = document.getElementById(cfg.sectionId);
    if (!section) return;

    // Fields
    if (data.fields) {
        Object.entries(data.fields).forEach(([id, val]) => {
            const el = section.querySelector('#' + CSS.escape(id)) || document.getElementById(id);
            if (!el) return;
            el.value = val;
            el.dispatchEvent(new Event('input',  { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        });
    }

    // Checkboxes
    if (data.checkboxes) {
        Object.entries(data.checkboxes).forEach(([id, checked]) => {
            const el = section.querySelector('#' + CSS.escape(id)) || document.getElementById(id);
            if (el && el.type === 'checkbox') {
                el.checked = checked;
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }

    // Radios
    if (data.radios) {
        Object.entries(data.radios).forEach(([name, val]) => {
            const el = section.querySelector(`input[type=radio][name="${name}"][value="${val}"]`);
            if (el) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); }
        });
    }

    // Table inputs
    if (data._tableInputs) {
        const allTbl = Array.from(section.querySelectorAll('table input, table select'));
        Object.entries(data._tableInputs).forEach(([key, val]) => {
            if (!key.startsWith('__tbl_')) {
                const el = section.querySelector('#' + CSS.escape(key)) ||
                           section.querySelector(`[name="${key}"]`);
                if (el) {
                    el.value = val;
                    el.dispatchEvent(new Event('input',  { bubbles: true }));
                    el.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
        });
        // Positional
        allTbl.forEach((el, idx) => {
            const key = el.id || el.name || ('__tbl_' + idx);
            if (key.startsWith('__tbl_') && data._tableInputs[key] !== undefined) {
                el.value = data._tableInputs[key];
                el.dispatchEvent(new Event('input',  { bubbles: true }));
                el.dispatchEvent(new Event('change', { bubbles: true }));
            }
        });
    }
}

// ── Wire up tab-save preview listener ────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('tabSaveFilenameInput')?.addEventListener('input', updateTabSavePreview);
    // Close tab modal on backdrop click
    document.getElementById('tabSaveModal')?.addEventListener('click', function(e) {
        if (e.target === this) this.style.display = 'none';
    });
});

/* ═══════════════════════════════════════════════════════════════════
   SAND CONE TEST — ASTM D1556  اختبار الكثافة الحقلية بالساند كون
   ═══════════════════════════════════════════════════════════════════ */
/* ═══════════════════════════════════════════════════════════════════
   SAND CONE TEST — ASTM D1556  اختبار الكثافة الحقلية بالساند كون
   Multi-Point (up to 5) + Single-Page Report
   ═══════════════════════════════════════════════════════════════════ */

// ── State: 5 point objects ────────────────────────────────────────
function showJSONToast(msg, color) {
    const t = document.createElement('div');
    t.textContent = msg;
    t.style.cssText = `
        position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(20px);
        background:${color};color:white;padding:11px 28px;border-radius:30px;
        font-size:.88rem;font-weight:700;font-family:'Cairo',sans-serif;
        box-shadow:0 6px 24px rgba(0,0,0,.25);z-index:99999;
        opacity:0;transition:all .35s;pointer-events:none;
    `;
    document.body.appendChild(t);
    requestAnimationFrame(() => {
        t.style.opacity = '1';
        t.style.transform = 'translateX(-50%) translateY(0)';
    });
    setTimeout(() => {
        t.style.opacity = '0';
        t.style.transform = 'translateX(-50%) translateY(20px)';
        setTimeout(() => t.remove(), 400);
    }, 3500);
}

// ══════════════════════════════════════════════════════════════════════
// AUTO-SAVE SYSTEM — الحفظ التلقائي بـ localStorage
// يحفظ تلقائياً كل 30 ثانية وعند أي تغيير في البيانات
// يستعيد البيانات تلقائياً عند فتح الصفحة إذا وُجد حفظ سابق
// ══════════════════════════════════════════════════════════════════════
