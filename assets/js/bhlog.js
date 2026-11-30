/* Boring log (BH log) */
let blLayers = [];
let blRowCounter = 0;

// ── رموز USCS المقابلة لأنواع التربة ─────────────────────────────
const BL_USCS_MAP = {
  'Sand':    { code:'SP/SW', color:'#f5d98b', pattern:'sand'    },
  'Gravel':  { code:'GP/GW', color:'#d4b483', pattern:'gravel'  },
  'Silt':    { code:'ML',    color:'#c8d8a0', pattern:'silt'    },
  'Clay':    { code:'CL/CH', color:'#a8b899', pattern:'clay'    },
  'Rock':    { code:'ROCK',  color:'#b0b8c8', pattern:'rock'    },
  'Fill':    { code:'FILL',  color:'#e0c8a0', pattern:'fill'    },
  'Organic': { code:'OL/OH', color:'#a3b87a', pattern:'organic' },
};

// ── ألوان صف الجدول حسب نوع التربة ──
const BL_ROW_COLORS = {
  'Sand':    'rgba(254,243,199,0.45)',
  'Gravel':  'rgba(253,230,138,0.35)',
  'Silt':    'rgba(220,252,231,0.45)',
  'Clay':    'rgba(221,214,254,0.35)',
  'Rock':    'rgba(226,232,240,0.55)',
  'Fill':    'rgba(254,243,199,0.35)',
  'Organic': 'rgba(209,250,229,0.45)',
};

// ── حساب N60 (تصحيح طاقة المطرقة) ──────────────────────────────
function blCalcN60(spt) {
  if (spt === null || spt === '' || isNaN(spt)) return null;
  var er  = parseFloat((document.getElementById('bl_hammerEr') || {}).value || 60);
  // CE = Er/60 (energy ratio correction)
  // CB = borehole diameter correction (assume standard 65-115mm → CB=1.0)
  // CS = sampler correction (assume standard split spoon → CS=1.0)
  // CR = rod length correction (assume >10m → CR=1.0, simplified)
  var CE = er / 60;
  var CB = 1.0;
  var CS = 1.0;
  var CR = 1.0;
  var n60 = parseFloat(spt) * CE * CB * CS * CR;
  return Math.round(n60 * 10) / 10;
}

// ── حساب (N1)60 — تصحيح الإجهاد الفوقي ─────────────────────────
function blCalcN1_60(spt, depth) {
  var n60 = blCalcN60(spt);
  if (n60 === null) return null;
  var method = (document.getElementById('bl_cnMethod') || {}).value || 'none';
  if (method === 'none') return n60;
  var sigmaV = depth * 18; // kPa تقريبي (γ=18 kN/m³)
  var pa = 100; // ضغط جوي بـ kPa
  var CN = 1;
  if (method === 'liao') {
    CN = Math.min(1.7, Math.sqrt(pa / Math.max(sigmaV, 10)));
  } else if (method === 'seed') {
    CN = Math.min(2.0, 1 - 1.25 * Math.log10(Math.max(sigmaV, 10) / pa));
  }
  return Math.round(n60 * CN * 10) / 10;
}

// ── تقدير كثافة التربة ──────────────────────────────────────────
function blGetRD(spt, soilType) {
  if (spt === null || isNaN(spt)) return {label:'—', color:'#6b7280', bg:'#f1f5f9'};
  var n = parseFloat(spt);
  var granular = ['Sand','Gravel'].indexOf(soilType) >= 0 || !soilType;
  var cohesive = ['Clay','Silt','Organic'].indexOf(soilType) >= 0;
  if (granular) {
    if (n <= 4)  return {label:'Very Loose',  color:'#065f46', bg:'#d1fae5'};
    if (n <= 10) return {label:'Loose',        color:'#166534', bg:'#dcfce7'};
    if (n <= 30) return {label:'Medium Dense', color:'#92400e', bg:'#fef3c7'};
    if (n <= 50) return {label:'Dense',        color:'#c2410c', bg:'#ffedd5'};
    return            {label:'Very Dense',   color:'#991b1b', bg:'#fee2e2'};
  }
  if (cohesive) {
    if (n <= 2)  return {label:'Very Soft',    color:'#065f46', bg:'#d1fae5'};
    if (n <= 4)  return {label:'Soft',         color:'#166534', bg:'#dcfce7'};
    if (n <= 8)  return {label:'Medium Stiff', color:'#92400e', bg:'#fef3c7'};
    if (n <= 15) return {label:'Stiff',        color:'#c2410c', bg:'#ffedd5'};
    if (n <= 30) return {label:'Very Stiff',   color:'#991b1b', bg:'#fee2e2'};
    return            {label:'Hard',          color:'#7f1d1d', bg:'#fecaca'};
  }
  if (n <= 4)  return {label:'Very Loose',  color:'#065f46', bg:'#d1fae5'};
  if (n <= 10) return {label:'Loose',        color:'#166534', bg:'#dcfce7'};
  if (n <= 30) return {label:'Medium',       color:'#92400e', bg:'#fef3c7'};
  if (n <= 50) return {label:'Dense',        color:'#c2410c', bg:'#ffedd5'};
  return            {label:'Very Dense',   color:'#991b1b', bg:'#fee2e2'};
}

function blUpdateRDCell(id) {
  var tr = document.getElementById('blRow_' + id);
  if (!tr) return;
  var inputs  = tr.querySelectorAll('input');
  var selects = tr.querySelectorAll('select');
  var spt      = inputs[3] && inputs[3].value !== '' ? parseFloat(inputs[3].value) : null;
  var soilType = selects[1] ? selects[1].value : 'Sand';
  var rd = blGetRD(spt, soilType);
  var cell = document.getElementById('blRDCell_' + id);
  if (cell) {
    cell.textContent = rd.label;
    cell.style.color = rd.color;
    cell.style.background = rd.bg;
  }
  // Update N60 cell
  var n60Cell = document.getElementById('blN60Cell_' + id);
  if (n60Cell) {
    var depth = inputs[1] ? parseFloat(inputs[1].value) || 0 : 0;
    var n60 = blCalcN60(spt);
    var cnMethod = (document.getElementById('bl_cnMethod') || {}).value || 'none';
    if (cnMethod !== 'none' && spt !== null) {
      var n1_60 = blCalcN1_60(spt, depth);
      n60Cell.textContent = n1_60 !== null ? n1_60 : '—';
      n60Cell.title = 'N60=' + (n60 || '—') + ' → (N1)60=' + (n1_60 || '—');
    } else {
      n60Cell.textContent = n60 !== null ? n60 : '—';
    }
  }
  // Update row bg color
  var rowColor = BL_ROW_COLORS[soilType] || '';
  tr.style.background = rowColor;
  // Update φ and Su cells
  blUpdatePhiSu(id);
}

// ── تحديث قائمة الصفوف في pull panel ──
function blUpdateRowSelector() {
  var sel = document.getElementById('blTargetRowSelect');
  if (!sel) return;
  var tbody = document.getElementById('blLayersBody');
  var trs = tbody ? tbody.querySelectorAll('tr') : [];
  sel.innerHTML = '<option value="last">آخر صف مضاف</option>';
  trs.forEach(function(tr, i) {
    var inputs = tr.querySelectorAll('input');
    var from = inputs[0] ? inputs[0].value : '?';
    var to   = inputs[1] ? inputs[1].value : '?';
    var opt = document.createElement('option');
    opt.value = i;
    opt.textContent = 'الصف ' + (i+1) + ' — من ' + from + ' إلى ' + to + ' م';
    sel.appendChild(opt);
  });
}

// ── إضافة صف جديد ─────────────────────────────────────────────────
function blAddRow(data) {
  blRowCounter++;
  const id = blRowCounter;
  const d = data || {};
  const tbody = document.getElementById('blLayersBody');
  const soilTypes = Object.keys(BL_USCS_MAP);

  // Auto-depth: "من" = "إلى" السابق
  if (!d.from && !d.to) {
    var autoDepth = (document.getElementById('blAutoDepth') || {}).checked !== false;
    if (autoDepth) {
      var trs = tbody.querySelectorAll('tr');
      if (trs.length > 0) {
        var lastTr = trs[trs.length - 1];
        var lastInputs = lastTr.querySelectorAll('input');
        var lastTo = lastInputs[1] ? parseFloat(lastInputs[1].value) : 0;
        if (!isNaN(lastTo)) {
          d.from = lastTo;
          d.to   = lastTo + 1;
        }
      } else {
        d.from = 0;
        d.to   = 1;
      }
    }
  }

  const tr = document.createElement('tr');
  tr.id = 'blRow_' + id;
  var soilType0 = d.soilType || 'Sand';
  tr.style.cssText = 'transition:background .25s;background:' + (BL_ROW_COLORS[soilType0] || '') + ';';
  tr.onmouseenter = function(){ this.dataset.prevBg = this.style.background; this.style.background='#e0f2fe'; };
  tr.onmouseleave = function(){ this.style.background = BL_ROW_COLORS[this.querySelector('select:nth-child(1)') && this.querySelectorAll('select')[1] ? this.querySelectorAll('select')[1].value : 'Sand'] || ''; };

  const inp = (val, type, placeholder, extra) =>
    `<input type="${type}" value="${val||''}" placeholder="${placeholder||''}" ${extra||''}
      oninput="blRowChange(${id})"
      style="width:100%;border:1.5px solid #d1d5db;border-radius:6px;padding:5px 4px;font-size:.78rem;font-family:inherit;text-align:center;background:white;box-sizing:border-box;">`;

  const uscsOpts = ['SP','SW','SP-SM','SW-SM','SP-SC','SC','SM','SC-SM','GW','GP','GW-GM','GW-GC','GP-GM','GP-GC','GC-GM','SW-SC','GM','GC','ML','CL','CL-ML','MH','CH','OL','OH','Pt','ROCK','FILL','N/P'].map(v=>
    `<option value="${v}" ${(d.uscs||'')==v?'selected':''}>${v}</option>`
  ).join('');

  const typeOpts = soilTypes.map(v=>
    `<option value="${v}" ${(d.soilType||'Sand')==v?'selected':''}>${v}</option>`
  ).join('');

  var initRd = blGetRD(d.spt !== undefined && d.spt !== '' ? parseFloat(d.spt) : null, d.soilType || 'Sand');
  var initN60 = blCalcN60(d.spt !== undefined && d.spt !== '' ? d.spt : null);

  tr.innerHTML = `
    <td style="padding:5px;border:1px solid #e5e7eb;text-align:center;font-weight:700;color:#6b7280;font-size:.75rem;">${id}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.from,'number','0.00','step="0.5" min="0"')}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.to,'number','1.00','step="0.5" min="0"')}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">
      <select id="blUscsSelect_${id}" oninput="blRowChange(${id})" style="width:100%;border:1.5px solid #d1d5db;border-radius:6px;padding:5px 3px;font-size:.74rem;font-family:inherit;background:white;">${uscsOpts}</select>
      <div id="blUscsSug_${id}" class="bl-uscs-suggest" onclick="blApplyUscsSuggestion(${id})">
        <span class="bl-sug-symbol" id="blSugSymbol_${id}">—</span>
        <span class="bl-sug-label" id="blSugLabel_${id}"></span>
        <button class="bl-sug-apply">✓ تطبيق</button>
      </div>
    </td>
    <td style="padding:5px;border:1px solid #e5e7eb;">
      <select oninput="blRowChange(${id}); blAutoUSCS(${id})" style="width:100%;border:1.5px solid #d1d5db;border-radius:6px;padding:5px 3px;font-size:.74rem;font-family:inherit;background:white;">${typeOpts}</select>
    </td>
    <td style="padding:5px;border:1px solid #e5e7eb;">
      <div class="bl-desc-wrap" id="blDescWrap_${id}">
        <input type="text" id="blDesc_${id}" value="${d.desc||''}" placeholder="وصف الطبقة / Layer Description"
          oninput="blRowChange(${id}); blAcShow(${id})"
          onkeydown="blAcKey(event,${id})"
          onfocus="blAcShow(${id})"
          autocomplete="off"
          style="width:100%;border:1.5px solid #d1d5db;border-radius:6px;padding:5px 8px;font-size:.78rem;font-family:inherit;background:white;box-sizing:border-box;">
        <div id="blAcList_${id}" class="bl-ac-list"></div>
      </div>
    </td>
    <td style="padding:5px;border:1px solid #e5e7eb;">
      <input type="number" value="${d.spt||''}" placeholder="—" min="0"
        id="blSptInp_${id}"
        oninput="blRowChange(${id}); blSuggestUSCS(${id})"
        style="width:100%;border:1.5px solid #d1d5db;border-radius:6px;padding:5px 4px;font-size:.78rem;font-family:inherit;text-align:center;background:white;box-sizing:border-box;">
    </td>
    <td style="padding:5px;border:1px solid #e5e7eb;text-align:center;">
      <span id="blN60Cell_${id}" style="display:inline-block;padding:3px 7px;border-radius:8px;font-size:.72rem;font-weight:700;background:#ede9fe;color:#5b21b6;">${initN60 !== null ? initN60 : '—'}</span>
    </td>
    <td style="padding:5px;border:1px solid #e5e7eb;text-align:center;">
      <span id="blRDCell_${id}" style="display:inline-block;padding:3px 7px;border-radius:10px;font-size:.72rem;font-weight:700;white-space:nowrap;color:${initRd.color};background:${initRd.bg};">${initRd.label}</span>
    </td>
    <td style="padding:4px;border:1px solid #e5e7eb;text-align:center;">
      <span id="blPhiCell_${id}" style="display:inline-block;padding:2px 6px;border-radius:8px;font-size:.72rem;font-weight:700;background:#ccfbf1;color:#0f766e;cursor:pointer;" title="اضغط لعرض المعادلات">—</span>
    </td>
    <td style="padding:4px;border:1px solid #e5e7eb;text-align:center;">
      <span id="blSuCell_${id}" style="display:inline-block;padding:2px 6px;border-radius:8px;font-size:.72rem;font-weight:700;background:#fef3c7;color:#92400e;cursor:pointer;" title="اضغط لعرض المعادلات">—</span>
    </td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.wc,'number','—','step="0.1"')}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.ll,'text','N.P')}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.pi,'text','N.P')}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.rec,'number','—','min="0" max="100"')}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.sampleNo,'text','B-1-1')}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.rqd,'number','—','min="0" max="100"')}</td>
    <td style="padding:5px;border:1px solid #e5e7eb;">
      <select oninput="blRowChange(${id})" title="رمز الهاتشنج في اللوج (A4)" style="width:100%;border:1.5px solid #d1d5db;border-radius:6px;padding:5px 3px;font-size:.74rem;font-family:inherit;background:white;">${(typeof blSymbolOptionsHTML === 'function') ? blSymbolOptionsHTML(d.sym) : ''}</select>
    </td>
    <td style="padding:5px;border:1px solid #e5e7eb;">${inp(d.blows,'text','6/9/12','title="ضربات كل 15 سم (D1586 §7.3): الأولى seating، و N = الثانية + الثالثة"')}</td>
    <td style="padding:4px;border:1px solid #e5e7eb;text-align:center;white-space:nowrap;">
      <button onclick="blMoveRow(${id},-1)" title="↑ تحريك للأعلى"
        style="background:#e0f2fe;color:#0369a1;border:none;border-radius:5px;padding:3px 7px;cursor:pointer;font-size:.8rem;margin:1px;">↑</button>
      <button onclick="blMoveRow(${id},1)" title="↓ تحريك للأسفل"
        style="background:#e0f2fe;color:#0369a1;border:none;border-radius:5px;padding:3px 7px;cursor:pointer;font-size:.8rem;margin:1px;">↓</button>
      <button onclick="blCopyRow(${id})" title="نسخ الطبقة"
        style="background:#f0fdf4;color:#166534;border:none;border-radius:5px;padding:3px 7px;cursor:pointer;font-size:.8rem;margin:1px;">⧉</button>
      <button onclick="blDeleteRow(${id})" title="حذف الطبقة"
        style="background:#fee2e2;color:#dc2626;border:none;border-radius:5px;padding:3px 7px;cursor:pointer;font-size:.8rem;margin:1px;">✕</button>
    </td>
  `;
  tbody.appendChild(tr);
  blLiveUpdate();
  blUpdateRowSelector();
}

function blRowChange(id) {
  blUpdateRDCell(id);
  blSuggestUSCS(id);
  blLiveUpdate();
}

function blMoveRow(id, dir) {
  var tbody = document.getElementById('blLayersBody');
  var tr = document.getElementById('blRow_' + id);
  if (!tr) return;
  if (dir === -1 && tr.previousElementSibling) {
    tbody.insertBefore(tr, tr.previousElementSibling);
  } else if (dir === 1 && tr.nextElementSibling) {
    tbody.insertBefore(tr.nextElementSibling, tr);
  }
  blLiveUpdate();
  blUpdateRowSelector();
}

function blCopyRow(id) {
  var tr = document.getElementById('blRow_' + id);
  if (!tr) return;
  var inputs  = tr.querySelectorAll('input');
  var selects = tr.querySelectorAll('select');
  var d = {
    from:     inputs[0] ? inputs[0].value : '',
    to:       inputs[1] ? inputs[1].value : '',
    uscs:     selects[0] ? selects[0].value : '',
    soilType: selects[1] ? selects[1].value : 'Sand',
    desc:     inputs[2] ? inputs[2].value : '',
    spt:      inputs[3] ? inputs[3].value : '',
    wc:       inputs[4] ? inputs[4].value : '',
    ll:       inputs[5] ? inputs[5].value : '',
    pi:       inputs[6] ? inputs[6].value : '',
    rec:      inputs[7] ? inputs[7].value : '',
    sampleNo: inputs[8] ? inputs[8].value : '',
    rqd:      inputs[9] ? inputs[9].value : '',
    blows:    inputs[10] ? inputs[10].value : '',
    sym:      selects[2] ? selects[2].value : 'auto',
  };
  var oldCounter = blRowCounter;
  blAddRow(d);
  var newTr = document.getElementById('blRow_' + blRowCounter);
  if (newTr && tr.nextElementSibling) {
    document.getElementById('blLayersBody').insertBefore(newTr, tr.nextElementSibling);
  }
  blLiveUpdate();
}

// ── حفظ وتحميل JSON ──────────────────────────────────────────────
function blCollectHeaderData() {
  return {
    bhNo:      (document.getElementById('bl_bhNo')      || {}).value || '',
    dateStart: (document.getElementById('bl_dateStart') || {}).value || '',
    dateEnd:   (document.getElementById('bl_dateEnd')   || {}).value || '',
    totalDepth:(document.getElementById('bl_totalDepth')|| {}).value || '',
    geologist: (document.getElementById('bl_geologist') || {}).value || '',
    driller:   (document.getElementById('bl_driller')   || {}).value || '',
    drilRig:   (document.getElementById('bl_drilRig')   || {}).value || '',
    gwl:       (document.getElementById('bl_gwl')       || {}).value || 'NF',
    gwl_dry:   (document.getElementById('bl_gwl_dry')   || {}).value || 'NF',
    gwl_wet:   (document.getElementById('bl_gwl_wet')   || {}).value || 'NF',
    gwl_high:  (document.getElementById('bl_gwl_high')  || {}).value || 'NF',
    north:     (document.getElementById('bl_north')     || {}).value || '',
    east:      (document.getElementById('bl_east')      || {}).value || '',
    elevation: (document.getElementById('bl_elevation') || {}).value || '',
    projNo:    (document.getElementById('bl_projNo')    || {}).value || '',
    bhDiam:    (document.getElementById('bl_bhDiam')    || {}).value || '',
    casing:    (document.getElementById('bl_casing')    || {}).value || '',
    hammerEr:  (document.getElementById('bl_hammerEr')  || {}).value || '60',
    cnMethod:  (document.getElementById('bl_cnMethod')  || {}).value || 'none',
  };
}

function blApplyHeaderData(h) {
  var keys = ['bhNo','dateStart','dateEnd','totalDepth','geologist','driller','drilRig','gwl','gwl_dry','gwl_wet','gwl_high','north','east','elevation','projNo','bhDiam','casing','hammerEr','cnMethod'];
  keys.forEach(function(k) {
    var el = document.getElementById('bl_' + k);
    if (el && h[k] !== undefined) el.value = h[k];
  });
}

function blSaveJSON() {
  var data = {
    version: 'v24',
    header:  blCollectHeaderData(),
    rows:    blGetRows(),
    pack:    (typeof blPackGet === 'function') ? blPackGet() : undefined,
  };
  var json = JSON.stringify(data, null, 2);
  var blob = new Blob([json], {type: 'application/json'});
  var url  = URL.createObjectURL(blob);
  var a    = document.createElement('a');
  var bhNo = (document.getElementById('bl_bhNo') || {}).value || 'BoringLog';
  a.href     = url;
  a.download = bhNo + '_BoringLog.json';
  a.click();
  URL.revokeObjectURL(url);
  showJSONToast('✅ تم حفظ ملف JSON بنجاح', '#059669');
}

function blLoadJSONFile(event) {
  var file = event.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function(e) {
    try {
      var data = JSON.parse(e.target.result);
      document.getElementById('blLayersBody').innerHTML = '';
      blRowCounter = 0;
      if (data.header) blApplyHeaderData(data.header);
      if (data.rows && Array.isArray(data.rows)) {
        data.rows.forEach(function(r) { blAddRow(r); });
      }
      if (data.pack && typeof blPackSet === 'function') blPackSet(data.pack);
      showJSONToast('✅ تم تحميل الملف بنجاح — ' + (data.rows ? data.rows.length : 0) + ' طبقات', '#059669');
      blGenerate();
    } catch(err) {
      showJSONToast('❌ خطأ في قراءة الملف: ' + err.message, '#dc2626');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function blAutoUSCS(id) {
  const tr = document.getElementById('blRow_' + id);
  if (!tr) return;
  const typeEl = tr.querySelectorAll('select')[1];
  const uscsEl = tr.querySelectorAll('select')[0];
  if (!typeEl || !uscsEl) return;
  // Only auto-set if USCS is at default/generic value (don't override user-set USCS)
  const currentUSCS = uscsEl.value;
  const genericUSCS = ['SP','GP','ML','CL','ROCK','FILL','OL'];
  const map = {
    Sand:'SM', Gravel:'GP', Silt:'ML', Clay:'CL',
    Rock:'ROCK', Fill:'FILL', Organic:'OL'
  };
  // Only update if current USCS is a generic default or matches old soil type
  if (map[typeEl.value] && (genericUSCS.includes(currentUSCS) || currentUSCS === '')) {
    uscsEl.value = map[typeEl.value];
  }
  // update row color
  tr.style.background = BL_ROW_COLORS[typeEl.value] || '';
  // Auto-suggest description based on soil type change
  blAcAutoFill(id);
}

// ══ USCS AUTO-SUGGESTION ENGINE ═════════════════════════════════════

/*
  Logic priority:
  1. Description keywords → detect rock / fill / organic / peat
  2. LL + PI values (if filled) → Atterberg-based clay/silt classification
  3. SPT value → granular density classification
  4. WC value → hints at cohesive vs granular
  Combined → suggest most likely USCS symbol + soil type
*/

const BL_USCS_RULES = [
  // ── Rock & Special ───────────────────────────────────────────────
  { test: function(r) { return r.descLC.match(/granite|basalt|limestone|sandstone|shale|marble|gneiss|weathered|rock|eob|end of boring/); },
    uscs:'ROCK', type:'Rock', conf:'high', reason:'كلمات مفتاحية صخرية في الوصف' },
  { test: function(r) { return r.descLC.match(/fill|debris|rubbish|compacted fill|engineered fill/); },
    uscs:'FILL', type:'Fill', conf:'high', reason:'وصف يحتوي كلمات ردم' },
  { test: function(r) { return r.descLC.match(/peat|organic|fibrous|dark brown.*wet|peat.*soft/); },
    uscs:'Pt', type:'Organic', conf:'high', reason:'مادة عضوية / خث' },

  // ── LL/PI based (Casagrande chart) ───────────────────────────────
  { test: function(r) { return r.ll >= 50 && r.pi >= 0.73*(r.ll-20); },
    uscs:'CH', type:'Clay', conf:'high', reason:'CH — LL≥50, PI فوق خط A' },
  { test: function(r) { return r.ll < 50 && r.ll >= 20 && r.pi >= 0.73*(r.ll-20) && r.pi >= 7; },
    uscs:'CL', type:'Clay', conf:'high', reason:'CL — LL<50, PI فوق خط A' },
  { test: function(r) { return r.ll < 50 && r.pi >= 4 && r.pi < 7 && r.pi >= 0.73*(r.ll-20); },
    uscs:'CL-ML', type:'Clay', conf:'medium', reason:'CL-ML — PI بين 4 و 7' },
  { test: function(r) { return r.ll >= 50 && r.pi < 0.73*(r.ll-20); },
    uscs:'MH', type:'Silt', conf:'high', reason:'MH — LL≥50, PI تحت خط A' },
  { test: function(r) { return r.ll < 50 && r.ll >= 20 && r.pi < 0.73*(r.ll-20) && r.pi < 4; },
    uscs:'ML', type:'Silt', conf:'high', reason:'ML — LL<50, PI تحت خط A' },
  { test: function(r) { return r.ll >= 1 && r.pi < 4 && r.ll < 20; },
    uscs:'ML', type:'Silt', conf:'medium', reason:'ML — LL منخفض جداً' },

  // ── SPT-based granular (when no LL/PI) ───────────────────────────
  // Description keywords help refine
  { test: function(r) { return !r.hasLL && r.spt !== null && r.descLC.match(/gravel|حصى/); },
    uscs:'GP', type:'Gravel', conf:'medium', reason:'SPT + كلمة Gravel في الوصف' },
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt >= 0 && r.spt <= 4 && r.descLC.match(/clay|soft|cohesive/); },
    uscs:'CH', type:'Clay', conf:'low', reason:'SPT≤4 + وصف يشير لطين' },
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt >= 0 && r.spt <= 8 && r.descLC.match(/silt|silty|طمي/); },
    uscs:'ML', type:'Silt', conf:'medium', reason:'SPT≤8 + كلمة Silt في الوصف' },
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt >= 0 && r.spt <= 15 && r.descLC.match(/clay|clayey|طين/); },
    uscs:'CL', type:'Clay', conf:'medium', reason:'SPT≤15 + كلمة Clay في الوصف' },
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt >= 0 && r.descLC.match(/silty sand|رمل طمي/); },
    uscs:'SM', type:'Sand', conf:'high', reason:'SPT + Silty Sand في الوصف' },
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt >= 0 && r.descLC.match(/clayey sand|رمل طيني/); },
    uscs:'SC', type:'Sand', conf:'high', reason:'SPT + Clayey Sand في الوصف' },
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt >= 0 && r.descLC.match(/well.*grad|graded.*sand/); },
    uscs:'SW', type:'Sand', conf:'high', reason:'Well Graded Sand في الوصف' },
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt >= 0 && r.descLC.match(/poorly.*grad/); },
    uscs:'SP', type:'Sand', conf:'high', reason:'Poorly Graded Sand في الوصف' },
  // Pure SPT fallback
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt > 30; },
    uscs:'SP', type:'Sand', conf:'low', reason:'SPT>30 يشير غالباً لرمل متماسك' },
  { test: function(r) { return !r.hasLL && r.spt !== null && r.spt > 0 && r.spt <= 30; },
    uscs:'SM', type:'Sand', conf:'low', reason:'SPT متوسط — Silty Sand كافتراضي' },
];

const BL_CONF_COLORS = {
  high:   { bg:'#dcfce7', border:'#16a34a', text:'#14532d', icon:'🟢' },
  medium: { bg:'#fef9c3', border:'#ca8a04', text:'#78350f', icon:'🟡' },
  low:    { bg:'#fee2e2', border:'#dc2626', text:'#7f1d1d', icon:'🔴' },
};

var blUscsSuggestions = {}; // store suggestions per row id

// ══ φ AND Su ENGINE FROM SPT ═══════════════════════════════════════
/*
  References:
  φ (Granular soils):
    - Peck, Hanson & Thornburn (1974): φ = 28.5 + 0.11×N  (N≤50)
    - Wolff (1989): φ = 27.1 + 0.3×N60 − 0.00054×N60²
    - Kulhawy & Mayne (1990): φ = arctan(N60 / (12.2 + 20.3×σv'/Pa))^0.34  → simplified
    - Meyerhof (1956): φ = 25 + √N  (rough approx)
  Su (Cohesive soils):
    - Terzaghi & Peck (1948): Su = 6.25×N  [kPa]
    - Stroud (1974):           Su = 4.5×N   [kPa]  (UK practice)
    - Hara et al. (1971):      Su = 29×N^0.72 [kPa]
    - NAVFAC DM 7.1:           Su ≈ 5×N to 7.5×N [kPa]
*/

function blCalcPhi(spt, soilType) {
  if (spt === null || isNaN(spt)) return null;
  var n = Math.min(parseFloat(spt), 100);
  var granular = ['Sand','Gravel'].indexOf(soilType) >= 0;
  var cohesive = ['Clay','Silt','Organic'].indexOf(soilType) >= 0;
  if (cohesive) return null; // φ not applicable for cohesive

  // Peck, Hanson & Thornburn (1974) — most widely used
  var phi_peck  = Math.min(48, 28.5 + 0.11 * n);
  // Wolff (1989) using N60
  var n60 = blCalcN60(spt);
  var phi_wolff = n60 !== null
    ? Math.min(48, 27.1 + 0.3 * n60 - 0.00054 * n60 * n60)
    : phi_peck;
  // Meyerhof (1956) rough
  var phi_meyerhof = Math.min(45, 25 + Math.sqrt(n));

  return {
    peck:     Math.round(phi_peck * 10) / 10,
    wolff:    Math.round(phi_wolff * 10) / 10,
    meyerhof: Math.round(phi_meyerhof * 10) / 10,
    avg:      Math.round(((phi_peck + phi_wolff + phi_meyerhof) / 3) * 10) / 10,
  };
}

function blCalcSu(spt, soilType) {
  if (spt === null || isNaN(spt)) return null;
  var granular = ['Sand','Gravel'].indexOf(soilType) >= 0;
  if (granular) return null; // Su not applicable for granular
  var n = Math.max(1, Math.min(parseFloat(spt), 60));

  var su_terzaghi = Math.round(6.25 * n);           // Terzaghi & Peck
  var su_stroud   = Math.round(4.5  * n);           // Stroud (1974)
  var su_hara     = Math.round(29   * Math.pow(n, 0.72)); // Hara et al.
  var su_navfac   = Math.round(6.0  * n);           // NAVFAC midpoint

  return {
    terzaghi: su_terzaghi,
    stroud:   su_stroud,
    hara:     su_hara,
    navfac:   su_navfac,
    avg:      Math.round((su_terzaghi + su_stroud + su_hara + su_navfac) / 4),
    range:    su_stroud + '–' + su_hara,
  };
}

function blUpdatePhiSu(id) {
  var tr = document.getElementById('blRow_' + id);
  if (!tr) return;
  var inputs  = tr.querySelectorAll('input');
  var selects = tr.querySelectorAll('select');
  var sptRaw  = inputs[3] ? inputs[3].value : '';
  var spt     = sptRaw !== '' ? parseFloat(sptRaw) : null;
  var soilType = selects[1] ? selects[1].value : 'Sand';
  var cohesive = ['Clay','Silt','Organic'].indexOf(soilType) >= 0;
  var granular = ['Sand','Gravel'].indexOf(soilType) >= 0;

  var phiCell = document.getElementById('blPhiCell_' + id);
  var suCell  = document.getElementById('blSuCell_' + id);

  if (phiCell) {
    if (spt === null) { phiCell.textContent = '—'; phiCell.title = 'أدخل قيمة SPT'; }
    else if (cohesive) { phiCell.textContent = 'N/A'; phiCell.style.background='#f1f5f9'; phiCell.style.color='#94a3b8'; phiCell.title = 'φ غير منطبق للتربة اللاصقة'; }
    else {
      var phi = blCalcPhi(spt, soilType);
      var n60val = blCalcN60(spt);
      if (phi) {
        phiCell.textContent = phi.avg + '°';
        phiCell.style.background = '#ccfbf1';
        phiCell.style.color = '#0f766e';
        phiCell.title =
          'زاوية الاحتكاك الداخلي\n' +
          'SPT(N) = ' + spt + '  |  N60 = ' + (n60val !== null ? n60val : '—') + '\n' +
          '──────────────────────\n' +
          'Peck et al. (1974):    φ = ' + phi.peck     + '°\n' +
          'Wolff (1989) [N60]:    φ = ' + phi.wolff    + '°\n' +
          'Meyerhof (1956):       φ = ' + phi.meyerhof + '°\n' +
          '──────────────────────\n' +
          'المتوسط:               φ = ' + phi.avg      + '°';
        phiCell.onclick = function() { blShowPhiSuModal(id); };
      }
    }
  }

  if (suCell) {
    if (spt === null) { suCell.textContent = '—'; suCell.title = 'أدخل قيمة SPT'; }
    else if (granular) { suCell.textContent = 'N/A'; suCell.style.background='#f1f5f9'; suCell.style.color='#94a3b8'; suCell.title = 'Su غير منطبق للتربة الحبيبية'; }
    else {
      var su = blCalcSu(spt, soilType);
      var n60valSu = blCalcN60(spt);
      if (su) {
        suCell.textContent = su.avg + ' kPa';
        suCell.style.background = '#fef3c7';
        suCell.style.color = '#92400e';
        suCell.title =
          'مقاومة القص غير المصرّف\n' +
          'SPT(N) = ' + spt + '  |  N60 = ' + (n60valSu !== null ? n60valSu : '—') + '\n' +
          '──────────────────────────────\n' +
          'Terzaghi & Peck (1948): Su = ' + su.terzaghi + ' kPa\n' +
          'Stroud (1974):          Su = ' + su.stroud   + ' kPa\n' +
          'Hara et al. (1971):     Su = ' + su.hara     + ' kPa\n' +
          'NAVFAC DM 7.1:          Su = ' + su.navfac   + ' kPa\n' +
          '──────────────────────────────\n' +
          'المتوسط:                Su = ' + su.avg      + ' kPa\n' +
          'النطاق:                 Su = ' + su.range    + ' kPa';
        suCell.onclick = function() { blShowPhiSuModal(id); };
      }
    }
  }
}

// ── Modal عرض تفاصيل الحسابات ─────────────────────────────────────
function blShowPhiSuModal(id) {
  var tr = document.getElementById('blRow_' + id);
  if (!tr) return;
  var inputs   = tr.querySelectorAll('input');
  var selects  = tr.querySelectorAll('select');
  var sptRaw   = inputs[3] ? inputs[3].value : '';
  var spt      = sptRaw !== '' ? parseFloat(sptRaw) : null;
  var soilType = selects[1] ? selects[1].value : 'Sand';
  var uscs     = selects[0] ? selects[0].value : '';
  var from     = inputs[0] ? inputs[0].value : '?';
  var to       = inputs[1] ? inputs[1].value : '?';
  if (spt === null) return;

  var phi = blCalcPhi(spt, soilType);
  var su  = blCalcSu(spt, soilType);
  var n60 = blCalcN60(spt);
  var cohesive = ['Clay','Silt','Organic'].indexOf(soilType) >= 0;
  var granular = ['Sand','Gravel'].indexOf(soilType) >= 0;

  var phiRows = phi ? [
    { method:'Peck, Hanson & Thornburn (1974)', formula:'φ = 28.5 + 0.11 × N', val: phi.peck + '°', ref:'الأكثر استخداماً في الممارسة الهندسية' },
    { method:'Wolff (1989)',                    formula:'φ = 27.1 + 0.3×N₆₀ − 0.00054×N₆₀²', val: phi.wolff + '°', ref:'يستخدم N60 المُصحَّح' },
    { method:'Meyerhof (1956)',                 formula:'φ = 25 + √N',   val: phi.meyerhof + '°', ref:'تقريب بسيط' },
  ] : [];

  var suRows = su ? [
    { method:'Terzaghi & Peck (1948)', formula:'Su = 6.25 × N', val: su.terzaghi + ' kPa', ref:'المرجع الكلاسيكي' },
    { method:'Stroud (1974)',           formula:'Su = 4.5 × N',  val: su.stroud   + ' kPa', ref:'الممارسة البريطانية' },
    { method:'Hara et al. (1971)',      formula:'Su = 29 × N⁰·⁷²', val: su.hara  + ' kPa', ref:'علاقة قوة' },
    { method:'NAVFAC DM 7.1',           formula:'Su = 6.0 × N',  val: su.navfac  + ' kPa', ref:'الممارسة الأمريكية البحرية' },
  ] : [];

  function makeTable(rows, avg, unit, title, color) {
    if (!rows.length) return '<p style="color:#94a3b8;font-size:.8rem;padding:8px;">N/A — غير منطبق لهذا النوع من التربة</p>';
    return '<div style="margin-bottom:12px;">'
      + '<div style="font-weight:800;font-size:.82rem;color:' + color + ';margin-bottom:6px;">' + title + '</div>'
      + '<table style="width:100%;border-collapse:collapse;font-size:.75rem;">'
      + '<thead><tr>'
      + '<th style="background:#1e3a5f;color:white;padding:5px 8px;text-align:right;">المرجع</th>'
      + '<th style="background:#1e3a5f;color:white;padding:5px 8px;text-align:center;">المعادلة</th>'
      + '<th style="background:#1e3a5f;color:white;padding:5px 8px;text-align:center;">القيمة</th>'
      + '<th style="background:#1e3a5f;color:white;padding:5px 8px;text-align:right;">ملاحظة</th>'
      + '</tr></thead><tbody>'
      + rows.map(function(r, i) {
          return '<tr style="background:' + (i%2===0?'#f8fafc':'white') + ';">'
            + '<td style="padding:5px 8px;border:1px solid #e5e7eb;font-weight:700;color:#1e3a5f;">' + r.method + '</td>'
            + '<td style="padding:5px 8px;border:1px solid #e5e7eb;text-align:center;font-family:monospace;color:#374151;">' + r.formula + '</td>'
            + '<td style="padding:5px 8px;border:1px solid #e5e7eb;text-align:center;font-weight:800;color:' + color + ';font-size:.82rem;">' + r.val + '</td>'
            + '<td style="padding:5px 8px;border:1px solid #e5e7eb;color:#6b7280;font-size:.7rem;">' + r.ref + '</td>'
            + '</tr>';
        }).join('')
      + '</tbody></table>'
      + '<div style="margin-top:6px;background:' + (color==='#0f766e'?'#ccfbf1':'#fef3c7') + ';border-radius:8px;padding:6px 12px;display:flex;justify-content:space-between;align-items:center;">'
      + '<span style="font-size:.75rem;color:#374151;">المتوسط الموصى به:</span>'
      + '<span style="font-size:1rem;font-weight:800;color:' + color + ';">' + avg + ' ' + unit + '</span>'
      + '</div></div>';
  }

  var html = '<div style="padding:18px;font-family:Cairo,Arial,sans-serif;direction:rtl;">'
    + '<div style="background:linear-gradient(135deg,#1e3a5f,#2d5a87);color:white;border-radius:10px;padding:10px 16px;margin-bottom:14px;">'
    + '<div style="font-weight:800;font-size:.95rem;">⚙️ حسابات φ و Su من SPT</div>'
    + '<div style="font-size:.75rem;color:#93c5fd;margin-top:3px;">'
    + 'الطبقة ' + from + '–' + to + ' م  |  ' + uscs + ' (' + soilType + ')  |  SPT = ' + spt + '  |  N60 = ' + (n60 || '—')
    + '</div></div>'
    + '<div style="background:#fef9c3;border:1px solid #f59e0b;border-radius:8px;padding:8px 12px;margin-bottom:12px;font-size:.72rem;color:#78350f;">'
    + '⚠️ <strong>تنبيه:</strong> هذه القيم <strong>تقديرية</strong> مبنية على علاقات إحصائية من SPT. '
    + 'للتصميم الدقيق يُوصى بإجراء اختبارات مباشرة (Triaxial / Direct Shear / Vane Shear).'
    + '</div>'
    + makeTable(phiRows, phi ? phi.avg + '°' : '—', '°', '📐 زاوية الاحتكاك الداخلي φ° (للتربة الحبيبية)', '#0f766e')
    + makeTable(suRows,  su  ? su.avg + ' kPa' : '—', 'kPa', '🔶 مقاومة القص غير المصرّف Su (للتربة اللاصقة)', '#92400e')
    + '</div>';

  // Use existing blReportModal or create quick modal
  var modal = document.getElementById('blReportModal');
  var content = document.getElementById('blReportContent');
  if (modal && content) {
    content.innerHTML = '<div style="overflow-y:auto;max-height:80vh;">' + html + '</div>';
    modal.style.display = 'flex';
    // Update modal title
    var titleEl = modal.querySelector('div[style*="font-weight:800"]');
    if (titleEl) titleEl.textContent = '⚙️ حسابات φ و Su من SPT — الطبقة ' + from + '–' + to + ' م';
  }
}

function blSuggestUSCS(id) {
  var tr = document.getElementById('blRow_' + id);
  if (!tr) return;
  var inputs  = tr.querySelectorAll('input');
  var selects = tr.querySelectorAll('select');

  var sptRaw  = inputs[3] ? inputs[3].value : '';
  var spt     = sptRaw !== '' ? parseFloat(sptRaw) : null;
  var wcRaw   = inputs[4] ? inputs[4].value : '';
  var llRaw   = inputs[5] ? inputs[5].value : '';
  var piRaw   = inputs[6] ? inputs[6].value : '';
  var descEl  = document.getElementById('blDesc_' + id);
  var desc    = descEl ? descEl.value : '';

  var ll = (!llRaw || llRaw === 'N.P' || llRaw === 'NP') ? null : parseFloat(llRaw);
  var pi = (!piRaw || piRaw === 'N.P' || piRaw === 'NP') ? null : parseFloat(piRaw);

  var row = {
    spt:     spt,
    ll:      ll    !== null ? ll    : -1,
    pi:      pi    !== null ? pi    : -1,
    hasLL:   ll    !== null && !isNaN(ll),
    hasPI:   pi    !== null && !isNaN(pi),
    descLC:  desc.toLowerCase(),
  };

  // No data at all → hide badge
  var sugBadge = document.getElementById('blUscsSug_' + id);
  if (spt === null && !row.hasLL && !row.descLC.trim()) {
    if (sugBadge) sugBadge.style.display = 'none';
    return;
  }

  // Find first matching rule
  var match = null;
  for (var i = 0; i < BL_USCS_RULES.length; i++) {
    try {
      if (BL_USCS_RULES[i].test(row)) { match = BL_USCS_RULES[i]; break; }
    } catch(e) {}
  }

  if (!match) {
    if (sugBadge) sugBadge.style.display = 'none';
    return;
  }

  // Store suggestion
  blUscsSuggestions[id] = { uscs: match.uscs, type: match.type, conf: match.conf, reason: match.reason };

  // Check if current selection already matches
  var currentUscs = selects[0] ? selects[0].value : '';
  var currentType = selects[1] ? selects[1].value : '';
  if (currentUscs === match.uscs && currentType === match.type) {
    if (sugBadge) sugBadge.style.display = 'none';
    return;
  }

  // Show badge
  var colors = BL_CONF_COLORS[match.conf];
  var symEl   = document.getElementById('blSugSymbol_' + id);
  var lblEl   = document.getElementById('blSugLabel_' + id);
  if (symEl) symEl.textContent = match.uscs;
  if (lblEl) lblEl.textContent = colors.icon + ' ' + match.reason;

  if (sugBadge) {
    sugBadge.style.display     = 'flex';
    sugBadge.style.background  = colors.bg;
    sugBadge.style.borderColor = colors.border;
    var applyBtn = sugBadge.querySelector('.bl-sug-apply');
    if (applyBtn) applyBtn.style.background = colors.border;
  }
}

function blApplyUscsSuggestion(id) {
  var sug = blUscsSuggestions[id];
  if (!sug) return;
  var tr = document.getElementById('blRow_' + id);
  if (!tr) return;
  var selects = tr.querySelectorAll('select');
  if (selects[0]) selects[0].value = sug.uscs;
  if (selects[1]) selects[1].value = sug.type;
  tr.style.background = BL_ROW_COLORS[sug.type] || '';
  var badge = document.getElementById('blUscsSug_' + id);
  if (badge) badge.style.display = 'none';
  blRowChange(id);
  showJSONToast('✅ تم تطبيق التصنيف: ' + sug.uscs + ' (' + sug.type + ')', '#059669');
}

// ══ DESCRIPTION AUTOCOMPLETE ENGINE ════════════════════════════════

// Full USCS descriptions dictionary (English — standard ASTM wording)
const BL_DESC_DICT = {
  'SP': [
    'Poorly Graded Sand, Non-Plastic, Light Brown, Fine Grained, Loose to Medium Dense, Dry.',
    'Poorly Graded Sand, Non-Plastic, Yellowish Brown, Fine to Medium Grained, Angular to Sub-Rounded, Dry, Loose.',
    'Poorly Graded Sand, Non-Plastic, Reddish Brown, Medium to Coarse Grained, Sub-Rounded to Rounded, Moist, Loose to Medium Dense.',
    'Poorly Graded Sand with trace Gravel, Non-Plastic, Light Brown, Dry, Loose.',
    'Poorly Graded Sand, Non-Plastic, White to Grey, Fine Grained, Very Loose, Dry.',
  ],
  'SW': [
    'Well Graded Sand, Non-Plastic, Brown, Fine to Coarse Grained, Angular to Sub-Angular, Dry, Medium Dense.',
    'Well Graded Sand with Gravel, Non-Plastic, Brown, Dry, Medium Dense to Dense.',
    'Well Graded Sand, Non-Plastic, Yellowish Brown, Fine to Coarse Grained, Moist, Dense.',
  ],
  'SM': [
    'Silty Sand, Non-Plastic, Yellowish Brown, Fine to Medium Grained, Angular to Sub-Rounded, Dry, Loose to Medium Dense.',
    'Silty Sand with Gravel, Non-Plastic, Light Brown, Fine to Coarse Grained, Dry, Medium Dense.',
    'Silty Sand, Slightly Plastic, Brown, Fine Grained, Moist, Loose.',
    'Silty Sand, Non-Plastic, Reddish Brown, Fine to Medium Grained, Dry, Medium Dense to Dense.',
    'Silty Sand, Non-Plastic, Grey, Fine Grained, Wet, Very Loose to Loose.',
  ],
  'SC': [
    'Clayey Sand, Low Plasticity, Brown, Fine Grained, Moist, Medium Stiff.',
    'Clayey Sand with Gravel, Low to Medium Plasticity, Reddish Brown, Moist, Stiff.',
    'Clayey Sand, Low Plasticity, Light Brown, Fine to Medium Grained, Moist, Loose to Medium Dense.',
  ],
  'SP-SM': [
    'Poorly Graded Sand with Silt, Non-Plastic, Light Brown, Fine Grained, Dry, Loose.',
    'Poorly Graded Sand with Silt, Non-Plastic, Yellowish Brown, Fine to Medium Grained, Dry, Medium Dense.',
  ],
  'SW-SM': [
    'Well Graded Sand with Silt, Non-Plastic, Brown, Fine to Coarse Grained, Moist, Medium Dense to Dense.',
  ],
  'GW': [
    'Well Graded Gravel with Sand, Non-Plastic, Brown, Angular to Sub-Rounded, Dry, Dense to Very Dense.',
    'Well Graded Gravel, Non-Plastic, Light Brown, Angular, Dry, Dense.',
    'Well Graded Gravel with Sand, Non-Plastic, Reddish Brown, Angular to Sub-Angular, Moist, Dense.',
  ],
  'GP': [
    'Poorly Graded Gravel with Sand, Non-Plastic, Brown, Sub-Rounded, Dry, Medium Dense.',
    'Poorly Graded Gravel, Non-Plastic, Light Grey, Angular, Dry, Loose to Medium Dense.',
    'Poorly Graded Gravel, Non-Plastic, Brown, Mixed Sizes, Angular to Rounded, Dry, Loose.',
  ],
  'GM': [
    'Silty Gravel with Sand, Non-Plastic, Brown, Angular to Sub-Rounded, Dry, Dense.',
    'Silty Gravel, Non-Plastic to Slightly Plastic, Brown, Coarse Grained, Moist, Dense.',
  ],
  'GC': [
    'Clayey Gravel with Sand, Low Plasticity, Brown, Angular to Sub-Angular, Moist, Dense.',
    'Clayey Gravel, Low to Medium Plasticity, Reddish Brown, Coarse, Moist, Stiff.',
  ],
  'ML': [
    'Silt with Sand, Low Plasticity, Light Brown, Fine Grained, Moist, Soft to Medium Stiff.',
    'Inorganic Silt, Low Plasticity, Grey, Fine Grained, Moist, Soft.',
    'Sandy Silt, Low Plasticity, Light Brown, Fine Grained, Moist, Medium Stiff.',
    'Inorganic Silt, Low Plasticity, Light Grey to Brown, Wet, Soft.',
    'Silty Soil, Low Plasticity, Brown, Moist, Soft to Medium Stiff.',
  ],
  'MH': [
    'Elastic Silt, High Plasticity, Grey, Fine Grained, Moist, Soft.',
    'Inorganic Silt with High Plasticity, Light Grey, Moist to Wet, Soft.',
    'Elastic Silt with Clay, High Plasticity, Grey-Brown, Wet, Soft.',
  ],
  'CL': [
    'Sandy Clay, Low Plasticity, Brown, Fine Grained, Moist, Stiff.',
    'Lean Clay, Low Plasticity, Light Brown, Moist, Medium Stiff to Stiff.',
    'Lean Clay with Sand, Low Plasticity, Brown, Moist, Stiff.',
    'Lean Clay, Low Plasticity, Grey-Brown, Moist to Wet, Medium Stiff.',
    'Sandy Clay, Low to Medium Plasticity, Reddish Brown, Moist, Stiff to Very Stiff.',
  ],
  'CL-ML': [
    'Sandy Silt/Clay, Low Plasticity, Brown, Fine Grained, Moist, Stiff.',
    'Silty Clay, Low Plasticity, Light Brown, Moist, Medium Stiff.',
  ],
  'CH': [
    'Fat Clay, High Plasticity, Dark Grey, Fine Grained, Moist to Wet, Soft.',
    'Fat Clay, High Plasticity, Brown to Dark Brown, Moist, Soft to Medium Stiff.',
    'Fat Clay with Sand, High Plasticity, Grey, Moist to Wet, Soft.',
    'Swelling Clay, High Plasticity, Dark Brown to Black, Moist, Stiff.',
    'Fat Clay, High Plasticity, Grey-Brown, Wet, Very Soft to Soft.',
  ],
  'OL': [
    'Organic Silt, Low Plasticity, Dark Brown to Black, Moist, Soft.',
    'Organic Sandy Silt, Low Plasticity, Dark Brown, Wet, Very Soft.',
    'Organic Silt with Clay, Low Plasticity, Dark Grey, Moist, Soft.',
  ],
  'OH': [
    'Organic Clay, High Plasticity, Dark Brown, Wet, Very Soft.',
    'Organic Fat Clay, High Plasticity, Dark Grey to Black, Wet, Very Soft.',
  ],
  'Pt': [
    'Peat, Highly Organic, Dark Brown to Black, Fibrous, Wet, Very Soft, Strong Organic Odor.',
    'Peat with Organic Material, Dark Brown, Fibrous, Saturated, Very Soft.',
  ],
  'ROCK': [
    'Completely Weathered GRANITE, Reddish Brown, Completely Fractured, Medium Dense to Dense.',
    'Highly Weathered Sandstone, Light Brown to Grey, Fractured, Weak.',
    'Moderately Weathered LIMESTONE, Grey, Moderately Fractured, Moderate Strength.',
    'Fresh BASALT, Dark Grey to Black, Slightly Fractured, High Strength.',
    'Weathered SHALE, Grey-Brown, Highly Fractured to Laminated, Weak to Moderate Strength.',
    'Completely Decomposed Granite (CDG), Reddish Brown, Sand-like Structure, Medium Dense.',
    'Highly Weathered GRANITE, Grey, Fractured, Weak to Moderate Strength, End of Boring.',
  ],
  'FILL': [
    'Fill Material, Mixed Soil with Debris, Brown, Loose, Heterogeneous.',
    'Uncontrolled Fill, Sandy with Gravel and Debris, Brown, Very Loose.',
    'Engineered Fill, Compacted Sand and Gravel, Brown, Medium Dense to Dense.',
    'Fill — Silty Sand with Construction Debris, Brown, Loose.',
  ],
  'Sand': [
    'Silty Sand with Gravel, Non-Plastic, Yellowish Brown, Fine to Medium Coarse Grained, Angular to Sub Rounded, Dry, Loose to Medium Dense.',
    'Poorly Graded Sand, Non-Plastic, Light Brown, Fine Grained, Dry, Loose.',
    'Well Graded Sand with Gravel, Non-Plastic, Brown, Medium Dense.',
  ],
  'Gravel': [
    'Poorly Graded Gravel with Sand, Non-Plastic, Brown, Sub-Rounded, Dry, Medium Dense.',
    'Well Graded Gravel with Sand, Non-Plastic, Brown, Angular, Dry, Dense.',
    'Gravelly Sand, Non-Plastic, Light Brown, Dry, Medium Dense.',
  ],
  'Silt': [
    'Sandy Silt, Low Plasticity, Light Brown, Fine Grained, Moist, Medium Stiff.',
    'Inorganic Silt, Low Plasticity, Grey, Fine Grained, Moist, Soft.',
  ],
  'Clay': [
    'Sandy Clay, Low Plasticity, Brown, Fine Grained, Moist, Stiff.',
    'Fat Clay, High Plasticity, Dark Grey, Moist to Wet, Soft.',
    'Lean Clay with Sand, Low Plasticity, Brown, Moist, Stiff.',
  ],
  'Rock': [
    'Completely Weathered GRANITE, Reddish Brown, Completely Fractured, Uncemented, Medium Dense to Dense.',
    'Highly Weathered Sandstone, Light Brown, Fractured, Weak.',
    'Moderately Weathered LIMESTONE, Grey, Fractured, Moderate Strength.',
    'Fresh BASALT, Dark Grey, Slightly Fractured, High Strength, End of Boring.',
  ],
  'Fill': [
    'Uncontrolled Fill, Mixed Soil with Debris, Brown, Very Loose.',
    'Engineered Fill, Compacted Sand and Gravel, Medium Dense.',
    'Fill Material — Sandy with Silt, Brown, Loose, Heterogeneous.',
  ],
  'Organic': [
    'Organic Silt, Low Plasticity, Dark Brown, Moist, Soft.',
    'Peat, Highly Organic, Dark Brown to Black, Fibrous, Wet, Very Soft.',
    'Organic Clay, High Plasticity, Dark Grey, Wet, Very Soft.',
  ],
};

// Common keywords for free-text search
const BL_DESC_KEYWORDS = [
  { k:'loose',       text:'Loose to Medium Dense, Dry, Fine Grained Sand.' },
  { k:'medium dense',text:'Medium Dense, Dry, Fine to Medium Grained Sand.' },
  { k:'dense',       text:'Dense to Very Dense, Coarse Grained Sand/Gravel.' },
  { k:'soft',        text:'Soft, Moist, Low Plasticity Clay.' },
  { k:'stiff',       text:'Stiff to Very Stiff, Moist, Clay.' },
  { k:'hard',        text:'Hard, Dry, High Plasticity Clay.' },
  { k:'granite',     text:'Completely Weathered GRANITE, Reddish Brown, Completely Fractured, Uncemented, Medium Dense to Dense.' },
  { k:'limestone',   text:'Moderately Weathered LIMESTONE, Grey, Moderately Fractured, Moderate Strength.' },
  { k:'basalt',      text:'Fresh BASALT, Dark Grey to Black, Slightly Fractured, High Strength.' },
  { k:'sandstone',   text:'Highly Weathered Sandstone, Light Brown to Grey, Fractured, Weak to Moderate Strength.' },
  { k:'shale',       text:'Weathered SHALE, Grey-Brown, Highly Fractured to Laminated, Weak Strength.' },
  { k:'end of boring', text:'End of Boring at Total Depth.' },
  { k:'eob',         text:'End of Boring at Total Depth.' },
  { k:'water',       text:'Groundwater encountered at this depth.' },
  { k:'debris',      text:'Uncontrolled Fill, Mixed Soil with Debris, Brown, Very Loose.' },
  { k:'peat',        text:'Peat, Highly Organic, Dark Brown to Black, Fibrous, Wet, Very Soft, Strong Organic Odor.' },
];

var blAcActiveIdx = {}; // per row active index

function blAcGetSuggestions(id) {
  var tr = document.getElementById('blRow_' + id);
  if (!tr) return [];
  var descEl = document.getElementById('blDesc_' + id);
  var selects = tr.querySelectorAll('select');
  var uscs     = selects[0] ? selects[0].value : '';
  var soilType = selects[1] ? selects[1].value : '';
  var query    = (descEl ? descEl.value : '').trim().toLowerCase();

  var results = [];
  var seen = new Set();

  function addResult(text, tag) {
    if (!seen.has(text)) {
      seen.add(text);
      results.push({ text: text, tag: tag });
    }
  }

  // 1. Keyword match first
  if (query.length >= 2) {
    BL_DESC_KEYWORDS.forEach(function(kw) {
      if (kw.k.indexOf(query) !== -1 || query.indexOf(kw.k) !== -1) {
        addResult(kw.text, '💡 كلمة مفتاح');
      }
    });
  }

  // 2. Exact USCS match
  if (uscs && BL_DESC_DICT[uscs]) {
    BL_DESC_DICT[uscs].forEach(function(t) { addResult(t, uscs); });
  }

  // 3. Soil type match
  if (soilType && BL_DESC_DICT[soilType]) {
    BL_DESC_DICT[soilType].forEach(function(t) { addResult(t, soilType); });
  }

  // 4. Free-text filter
  if (query.length >= 2) {
    results = results.filter(function(r) {
      return r.text.toLowerCase().indexOf(query) !== -1 || query.length < 3;
    });
    // Also search all dict for query
    if (results.length < 4) {
      Object.keys(BL_DESC_DICT).forEach(function(key) {
        BL_DESC_DICT[key].forEach(function(t) {
          if (t.toLowerCase().indexOf(query) !== -1) {
            addResult(t, key);
          }
        });
      });
      results = results.filter(function(r) {
        return r.text.toLowerCase().indexOf(query) !== -1;
      });
    }
  }

  return results.slice(0, 8);
}

function blAcShow(id) {
  var list = document.getElementById('blAcList_' + id);
  if (!list) return;
  var suggestions = blAcGetSuggestions(id);
  if (!suggestions.length) { list.innerHTML = ''; return; }

  blAcActiveIdx[id] = -1;
  list.innerHTML = suggestions.map(function(s, i) {
    var hint = s.text.length > 80 ? s.text.substring(0,80) + '…' : s.text;
    return '<div class="bl-ac-item" data-idx="' + i + '" data-text="' + s.text.replace(/"/g,'&quot;') + '"'
      + ' onmousedown="blAcPick(' + id + ',' + i + ')" onmouseover="blAcHover(' + id + ',' + i + ')">'
      + '<span class="bl-ac-tag">' + s.tag + '</span>'
      + '<span class="bl-ac-main">' + hint + '</span>'
      + '</div>';
  }).join('');
}

function blAcHover(id, idx) {
  blAcActiveIdx[id] = idx;
  var list = document.getElementById('blAcList_' + id);
  if (!list) return;
  Array.from(list.querySelectorAll('.bl-ac-item')).forEach(function(el, i) {
    el.classList.toggle('bl-ac-active', i === idx);
  });
}

function blAcPick(id, idx) {
  var list = document.getElementById('blAcList_' + id);
  if (!list) return;
  var items = list.querySelectorAll('.bl-ac-item');
  var item = items[idx];
  if (!item) return;
  var text = item.getAttribute('data-text');
  var descEl = document.getElementById('blDesc_' + id);
  if (descEl) { descEl.value = text; blRowChange(id); blSuggestUSCS(id); }
  list.innerHTML = '';
}

function blAcKey(event, id) {
  var list = document.getElementById('blAcList_' + id);
  if (!list || !list.children.length) return;
  var items = list.querySelectorAll('.bl-ac-item');
  var cur = blAcActiveIdx[id] || -1;
  if (event.key === 'ArrowDown') {
    event.preventDefault();
    cur = Math.min(cur + 1, items.length - 1);
    blAcActiveIdx[id] = cur;
    Array.from(items).forEach(function(el, i) { el.classList.toggle('bl-ac-active', i === cur); });
  } else if (event.key === 'ArrowUp') {
    event.preventDefault();
    cur = Math.max(cur - 1, 0);
    blAcActiveIdx[id] = cur;
    Array.from(items).forEach(function(el, i) { el.classList.toggle('bl-ac-active', i === cur); });
  } else if (event.key === 'Enter' && cur >= 0) {
    event.preventDefault();
    blAcPick(id, cur);
  } else if (event.key === 'Escape') {
    list.innerHTML = '';
  }
}

function blAcAutoFill(id) {
  // When soil type changes AND description is empty → auto-suggest first option
  var descEl = document.getElementById('blDesc_' + id);
  if (!descEl || descEl.value.trim()) return; // don't overwrite existing text
  // Just show the suggestions, don't auto-pick
  blAcShow(id);
}

// Close dropdowns on outside click
document.addEventListener('click', function(e) {
  if (!e.target.closest('.bl-desc-wrap')) {
    document.querySelectorAll('.bl-ac-list').forEach(function(el) { el.innerHTML = ''; });
  }
});

function blDeleteRow(id) {
  const tr = document.getElementById('blRow_' + id);
  if (tr) tr.remove();
  blLiveUpdate();
  blUpdateRowSelector();
}

function blClearRows() {
  document.getElementById('blLayersBody').innerHTML = '';
  blRowCounter = 0;
  blLiveUpdate();
  blUpdateRowSelector();
}

function blRenderTableIfEmpty() {
  const tbody = document.getElementById('blLayersBody');
  if (!tbody.children.length) { /* leave empty, user adds */ }
}

// ── قراءة بيانات الجدول ──────────────────────────────────────────
function blGetRows() {
  const rows = [];
  const trs = document.getElementById('blLayersBody').querySelectorAll('tr');
  trs.forEach(function(tr) {
    const inputs = tr.querySelectorAll('input');
    const selects = tr.querySelectorAll('select');
    if (!inputs.length) return;
    var sptVal = inputs[3] && inputs[3].value !== '' ? parseFloat(inputs[3].value) : null;
    // ASTM D1586-11 §7.3: N = blows of the 2nd + 3rd 0.15 m (the first 0.15 m is a seating drive)
    var blowsTxt = inputs[10] ? inputs[10].value : '';
    var bl3 = String(blowsTxt).split(/[\/\-,\s]+/).filter(function(x){return x!=='';}).map(parseFloat);
    if (sptVal === null && bl3.length >= 3 && bl3.slice(0,3).every(function(x){return !isNaN(x);})) sptVal = bl3[1] + bl3[2];
    var soilType = selects[1] ? selects[1].value : 'Sand';
    var toVal = parseFloat(inputs[1].value) || 0;
    rows.push({
      from:     parseFloat(inputs[0].value) || 0,
      to:       toVal,
      uscs:     selects[0] ? selects[0].value : '',
      soilType: soilType,
      desc:     inputs[2].value || '',
      spt:      sptVal,
      n60:      blCalcN60(sptVal),
      rd:       blGetRD(sptVal, soilType),
      wc:       inputs[4] && inputs[4].value !== '' ? inputs[4].value : '',
      ll:       inputs[5] ? inputs[5].value : '',
      pi:       inputs[6] ? inputs[6].value : '',
      rec:      inputs[7] && inputs[7].value !== '' ? inputs[7].value : '',
      sampleNo: inputs[8] ? inputs[8].value : '',
      rqd:      inputs[9] && inputs[9].value !== '' ? inputs[9].value : '',
      blows:    inputs[10] ? inputs[10].value : '',
      sym:      selects[2] ? selects[2].value : 'auto',
      phi: blCalcPhi(sptVal, soilType),
      su:  blCalcSu(sptVal, soilType),
    });
  });
  return rows;
}

// ── مشغّل live update ─────────────────────────────────────────────
function blLiveUpdate() {
  blUpdateSummary();
}

// ── ملخص إحصائي ──────────────────────────────────────────────────
function blUpdateSummary() {
  var rows = blGetRows();
  var panel = document.getElementById('blSummaryPanel');
  var content = document.getElementById('blSummaryContent');
  if (!panel || !content) return;
  if (!rows.length) { panel.style.display = 'none'; return; }
  panel.style.display = 'block';

  var sptVals = rows.filter(function(r){ return r.spt !== null && !isNaN(r.spt); }).map(function(r){ return r.spt; });
  var avgSPT = sptVals.length ? (sptVals.reduce(function(a,b){return a+b;},0) / sptVals.length).toFixed(1) : '—';
  var maxSPT = sptVals.length ? Math.max.apply(null, sptVals) : '—';
  var minSPT = sptVals.length ? Math.min.apply(null, sptVals) : '—';

  // type distribution
  var typeCounts = {};
  var totalThick = 0;
  rows.forEach(function(r){
    var t = r.soilType || 'Sand';
    var thick = Math.max(0, r.to - r.from);
    typeCounts[t] = (typeCounts[t] || 0) + thick;
    totalThick += thick;
  });

  var dominantType = Object.keys(typeCounts).sort(function(a,b){ return typeCounts[b]-typeCounts[a]; })[0] || '—';

  var n60Vals = rows.filter(function(r){ return r.n60 !== null; }).map(function(r){ return r.n60; });
  var avgN60 = n60Vals.length ? (n60Vals.reduce(function(a,b){return a+b;},0)/n60Vals.length).toFixed(1) : '—';

  var cards = [
    { icon:'🔢', label:'عدد الطبقات', value: rows.length, color:'#1e40af' },
    { icon:'📏', label:'العمق الكلي (م)', value: totalThick.toFixed(1), color:'#0369a1' },
    { icon:'📊', label:'متوسط SPT', value: avgSPT, color:'#c2410c' },
    { icon:'⬆️', label:'أقصى SPT', value: maxSPT, color:'#991b1b' },
    { icon:'⬇️', label:'أدنى SPT', value: minSPT, color:'#166534' },
    { icon:'⚙️', label:'متوسط N60', value: avgN60, color:'#5b21b6' },
    { icon:'🏷️', label:'النوع السائد', value: dominantType, color:'#0f766e' },
  ];

  content.innerHTML = cards.map(function(c){
    return '<div style="background:white;border:1.5px solid #e5e7eb;border-radius:10px;padding:10px 14px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.06);">'
      + '<div style="font-size:1.2rem;">' + c.icon + '</div>'
      + '<div style="font-size:1rem;font-weight:800;color:' + c.color + ';margin:3px 0;">' + c.value + '</div>'
      + '<div style="font-size:.68rem;color:#6b7280;font-weight:600;">' + c.label + '</div>'
      + '</div>';
  }).join('');
}

// ── تصدير SVG كـ PNG ─────────────────────────────────────────────
function blExportSVGasPNG() {
  var svgEl = document.getElementById('blSVG') || document.querySelector('#blDrawingContainer svg');
  if (!svgEl) { alert('ارسم اللوج أولاً ثم صدّر'); return; }
  var serializer = new XMLSerializer();
  var svgStr = serializer.serializeToString(svgEl);
  var svgBlob = new Blob([svgStr], {type:'image/svg+xml;charset=utf-8'});
  var url = URL.createObjectURL(svgBlob);
  var img = new Image();
  img.onload = function() {
    var canvas = document.createElement('canvas');
    canvas.width  = svgEl.viewBox.baseVal.width  || parseInt(svgEl.getAttribute('width'))  || 900;
    canvas.height = svgEl.viewBox.baseVal.height || parseInt(svgEl.getAttribute('height')) || 1200;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = 'white';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0);
    URL.revokeObjectURL(url);
    var a = document.createElement('a');
    a.download = ((document.getElementById('bl_bhNo') || {}).value || 'BoringLog') + '_Log.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    showJSONToast('✅ تم تصدير اللوج كصورة PNG', '#0f766e');
  };
  img.src = url;
}

// ── رسم اللوج SVG ─────────────────────────────────────────────────
function blGenerate() {
  const rows  = blGetRows();
  const scale = parseInt(document.getElementById('bl_scale').value) || 60;
  const showN60 = (document.getElementById('blShowN60') || {}).checked;

  if (!rows.length) {
    alert('أضف طبقات أولاً قبل الرسم');
    return;
  }

  const totalDepth = parseFloat(document.getElementById('bl_totalDepth').value) ||
                     Math.max(...rows.map(r=>r.to)) || 10;

  // ── قراءة بيانات المشروع والحفرة ──
  var blProj    = ((document.getElementById('gpi_project')  ||{}).value||'').trim() || '—';
  var blLoc     = ((document.getElementById('gpi_location') ||{}).value||'').trim() || '—';
  var blClient  = ((document.getElementById('gpi_client')   ||{}).value||'').trim() || '—';
  var blBhNo    = (document.getElementById('bl_bhNo').value    ||'—').trim();
  var blProjNo  = (document.getElementById('bl_projNo').value  ||'—').trim();
  var blDStart  = (document.getElementById('bl_dateStart').value||'—').trim();
  var blDEnd    = (document.getElementById('bl_dateEnd').value  ||'—').trim();
  var blGeo     = (document.getElementById('bl_geologist').value||'—').trim();
  var blDriller = (document.getElementById('bl_driller').value  ||'—').trim();
  var blRig     = (document.getElementById('bl_drilRig').value  ||'—').trim();
  var blGwlRaw  = (document.getElementById('bl_gwl').value      ||'NF').trim();
  var blGwlDryRaw  = (document.getElementById('bl_gwl_dry')  ? document.getElementById('bl_gwl_dry').value  : '').trim() || 'NF';
  var blGwlWetRaw  = (document.getElementById('bl_gwl_wet')  ? document.getElementById('bl_gwl_wet').value  : '').trim() || 'NF';
  var blGwlHighRaw = (document.getElementById('bl_gwl_high') ? document.getElementById('bl_gwl_high').value : '').trim() || 'NF';
  var blNorth   = (document.getElementById('bl_north').value    ||'—').trim();
  var blEast    = (document.getElementById('bl_east').value     ||'—').trim();
  var blElev    = (document.getElementById('bl_elevation').value||'—').trim();
  var blGwlNum    = parseFloat(blGwlRaw);
  var blGwlDryNum  = parseFloat(blGwlDryRaw);
  var blGwlWetNum  = parseFloat(blGwlWetRaw);
  var blGwlHighNum = parseFloat(blGwlHighRaw);
  var blBhDiam  = ((document.getElementById("bl_bhDiam")||{}).value||"").trim();
  var blCasing  = ((document.getElementById("bl_casing")||{}).value||"").trim();
  var blHammerEr = ((document.getElementById("bl_hammerEr")||{}).value||"60").trim();
  var blCnMethod = ((document.getElementById("bl_cnMethod")||{}).value||"none").trim();

  // ── أبعاد الرسم ──
  const projHeaderH = 82;
  const legendH     = 100;
  const marginTop   = 100 + projHeaderH;
  const marginLeft  = 20;
  const colSymW     = 80;
  const colSPTW     = 160;
  const colDescW    = 240;
  const colDataW    = 52;
  const colPhiW     = 50;
  const depthColW   = 45;
  const numDataCols = 7; // WC LL PI REC Sample + φ Su
  const totalW      = marginLeft + depthColW + colSymW + colDescW + colSPTW + colPhiW + colPhiW + (5 * colDataW) + 40;
  const totalH      = marginTop + totalDepth * scale + 20 + legendH;

  // ── أعمدة X ──
  const xDepth  = marginLeft;
  const xSym    = xDepth  + depthColW;
  const xDesc   = xSym    + colSymW;
  const xSPT    = xDesc   + colDescW;
  const xWC     = xSPT    + colSPTW;
  const xPhi    = xWC     + colDataW;
  const xSu     = xPhi    + colPhiW;
  const xLL     = xSu     + colPhiW;
  const xPI     = xLL     + colDataW;
  const xREC    = xPI     + colDataW;
  const xSample = xREC    + colDataW;
  const xEnd    = xSample + colDataW;

  // ── حساب مقياس SPT ──
  const sptVals    = rows.filter(r=>r.spt!==null && !isNaN(r.spt)).map(r=>r.spt||0);
  const n60Vals_f  = rows.filter(r=>r.n60!==null && !isNaN(r.n60)).map(r=>r.n60||0);
  const sptDataMax = sptVals.length ? Math.max(...sptVals) : 0;
  const n60DataMax = n60Vals_f.length ? Math.max(...n60Vals_f) : 0;
  const sptMax     = Math.max(60, Math.ceil(Math.max(sptDataMax, n60DataMax) / 10) * 10 + 10);
  const sptOriginX = xSPT + 14;
  const sptPlotW   = colSPTW - 20;
  const sptSc      = sptPlotW / sptMax;
  const sptX = n  => sptOriginX + Math.min(n, sptMax) * sptSc;

  const zoneBottom = marginTop + totalDepth * scale;

  const sptZones = [
    { from:  0, to:  4, fill:'#f0fff4', label:'V.L' },
    { from:  4, to: 10, fill:'#dcfce7', label:'L'   },
    { from: 10, to: 30, fill:'#fef9c3', label:'M'   },
    { from: 30, to: 50, fill:'#ffedd5', label:'D'   },
    { from: 50, to: sptMax, fill:'#fee2e2', label:'V.D' },
  ];

  let svg = '<svg id="blSVG" xmlns="http://www.w3.org/2000/svg" width="' + totalW + '" height="' + totalH + '" style="font-family:Arial,sans-serif;direction:ltr;">\n'
  + '<defs>\n'
  + blDefs()
  + '<linearGradient id="sptG_vl" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#6ee7b7"/><stop offset="100%" stop-color="#10b981"/></linearGradient>'
  + '<linearGradient id="sptG_l"  x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#4ade80"/><stop offset="100%" stop-color="#16a34a"/></linearGradient>'
  + '<linearGradient id="sptG_m"  x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fde68a"/><stop offset="100%" stop-color="#d97706"/></linearGradient>'
  + '<linearGradient id="sptG_d"  x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#c2410c"/></linearGradient>'
  + '<linearGradient id="sptG_vd" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#f87171"/><stop offset="100%" stop-color="#b91c1c"/></linearGradient>'
  + '<filter id="sptShadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="1" dy="0" stdDeviation="2" flood-color="#1d4ed8" flood-opacity="0.35"/></filter>'
  + '</defs>\n'
  + '<rect width="' + totalW + '" height="' + totalH + '" fill="white"/>\n';

  // ══ رأس الجدول ══
  var phY = 5;
  var phW = xEnd - xDepth;
  var phX = xDepth;
  svg += '<rect x="' + phX + '" y="' + phY + '" width="' + phW + '" height="' + (projHeaderH-4) + '" fill="white" stroke="#1e3a5f" stroke-width="1.5" rx="3"/>';
  svg += '<rect x="' + phX + '" y="' + phY + '" width="' + phW + '" height="22" fill="#1e3a5f" rx="3"/>';
  svg += '<rect x="' + phX + '" y="' + (phY+14) + '" width="' + phW + '" height="8" fill="#1e3a5f"/>';
  svg += '<text x="' + (phX + phW/2) + '" y="' + (phY+15) + '" text-anchor="middle" fill="white" font-size="11" font-weight="bold" letter-spacing="2">TEST BORING LOG</text>';
  svg += '<rect x="' + phX + '" y="' + (phY+22) + '" width="' + phW + '" height="14" fill="#2d5a87"/>';
  svg += '<text x="' + (phX + phW/2) + '" y="' + (phY+33) + '" text-anchor="middle" fill="white" font-size="8.5" font-weight="bold">BORING NO.: ' + blEsc(blBhNo) + '    |    PROJECT NO.: ' + blEsc(blProjNo) + '    |    TOTAL DEPTH: ' + blEsc(String(totalDepth)) + ' m    |    Er: ' + blEsc(blHammerEr) + '%</text>';
  var infoY  = phY + 36;
  var infoH  = projHeaderH - 4 - 36;
  var col1W  = Math.floor(phW * 0.5);
  var col2X  = phX + col1W;
  svg += '<line x1="' + col2X + '" y1="' + infoY + '" x2="' + col2X + '" y2="' + (infoY+infoH) + '" stroke="#1e3a5f" stroke-width="0.8"/>';
  var lx = phX + 8;
  var ry = infoY + 12;
  var rStep = 11;
  svg += '<text x="' + lx + '" y="' + ry + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">PROJECT:</text><text x="' + (lx+52) + '" y="' + ry + '" fill="#1e293b" font-size="7.5">' + blEsc(blProj) + '</text>';
  ry += rStep;
  svg += '<text x="' + lx + '" y="' + ry + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">CLIENT:</text><text x="' + (lx+43) + '" y="' + ry + '" fill="#1e293b" font-size="7.5">' + blEsc(blClient) + '</text>';
  ry += rStep;
  svg += '<text x="' + lx + '" y="' + ry + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">LOCATION:</text><text x="' + (lx+58) + '" y="' + ry + '" fill="#1e293b" font-size="7.5">' + blEsc(blLoc) + '</text>';
  ry += rStep;
  svg += '<text x="' + lx + '" y="' + ry + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">NORTH / EAST:</text><text x="' + (lx+80) + '" y="' + ry + '" fill="#1e293b" font-size="7.5">' + blEsc(blNorth) + ' / ' + blEsc(blEast) + '</text>';
  (function(){var cu=getAllGPI().custom;if(cu.length){ry += rStep;svg += '<text x="' + lx + '" y="' + ry + '" fill="#1e293b" font-size="6.5">' + blEsc(cu.map(function(c){return c.label+': '+c.value;}).join('  |  ')) + '</text>';}})();
  var rx2 = col2X + 8;
  var ry2 = infoY + 12;
  svg += '<text x="' + rx2 + '" y="' + ry2 + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">DATE:</text><text x="' + (rx2+35) + '" y="' + ry2 + '" fill="#1e293b" font-size="7.5">' + blEsc(blDStart) + ' – ' + blEsc(blDEnd) + '</text>';
  ry2 += rStep;
  svg += '<text x="' + rx2 + '" y="' + ry2 + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">GEOLOGIST:</text><text x="' + (rx2+62) + '" y="' + ry2 + '" fill="#1e293b" font-size="7.5">' + blEsc(blGeo) + '</text>';
  ry2 += rStep;
  svg += '<text x="' + rx2 + '" y="' + ry2 + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">DRILLER / RIG:</text><text x="' + (rx2+78) + '" y="' + ry2 + '" fill="#1e293b" font-size="7.5">' + blEsc(blDriller) + ' / ' + blEsc(blRig) + '</text>';
  ry2 += rStep;
  var gwlHeaderText = blEsc(blElev) + ' m  |  GWL: ' + blEsc(blGwlRaw)
    + (!isNaN(blGwlDryNum)  ? '  Dry:'  + blGwlDryRaw  + 'm' : '')
    + (!isNaN(blGwlWetNum)  ? '  Wet:'  + blGwlWetRaw  + 'm' : '')
    + (!isNaN(blGwlHighNum) ? '  High:' + blGwlHighRaw + 'm' : '');
  svg += '<text x="' + rx2 + '" y="' + ry2 + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">ELEVATION / GWL:</text><text x="' + (rx2+98) + '" y="' + ry2 + '" fill="#1e293b" font-size="7.5">' + gwlHeaderText + '</text>';
  ry2 += rStep;
  var diamStr = blBhDiam ? blBhDiam + ' mm' : '—';
  var caseStr = blCasing ? blCasing + ' mm' : 'No Casing';
  svg += '<text x="' + rx2 + '" y="' + ry2 + '" fill="#1e3a5f" font-size="7.5" font-weight="bold">BH DIAM / CASING:</text><text x="' + (rx2+100) + '" y="' + ry2 + '" fill="#1e293b" font-size="7.5">' + blEsc(diamStr) + '  /  ' + blEsc(caseStr) + '</text>';

  // الأعمدة العادية (أزرق غامق) — ارتفاع 60px
  svg += '<rect x="' + xDepth  + '" y="' + (marginTop-60) + '" width="' + depthColW + '" height="60" fill="#1e3a5f"/>';
  svg += '<rect x="' + xSym    + '" y="' + (marginTop-60) + '" width="' + colSymW   + '" height="60" fill="#1e3a5f"/>';
  svg += '<rect x="' + xDesc   + '" y="' + (marginTop-60) + '" width="' + colDescW  + '" height="60" fill="#1e3a5f"/>';
  svg += '<rect x="' + xWC     + '" y="' + (marginTop-60) + '" width="' + colDataW  + '" height="60" fill="#1e3a5f"/>';
  svg += '<rect x="' + xPhi    + '" y="' + (marginTop-60) + '" width="' + colPhiW   + '" height="60" fill="#0f766e"/>';
  svg += '<rect x="' + xSu     + '" y="' + (marginTop-60) + '" width="' + colPhiW   + '" height="60" fill="#92400e"/>';
  svg += '<rect x="' + xLL     + '" y="' + (marginTop-60) + '" width="' + colDataW  + '" height="60" fill="#1e3a5f"/>';
  svg += '<rect x="' + xPI     + '" y="' + (marginTop-60) + '" width="' + colDataW  + '" height="60" fill="#1e3a5f"/>';
  svg += '<rect x="' + xREC    + '" y="' + (marginTop-60) + '" width="' + colDataW  + '" height="60" fill="#1e3a5f"/>';
  svg += '<rect x="' + xSample + '" y="' + (marginTop-60) + '" width="' + colDataW  + '" height="60" fill="#1e3a5f"/>';

  // SPT header
  svg += '<rect x="' + xSPT + '" y="' + (marginTop-60) + '" width="' + colSPTW + '" height="38" fill="#9a3412"/>';
  svg += '<rect x="' + xSPT + '" y="' + (marginTop-22) + '" width="' + colSPTW + '" height="22" fill="#7c2d12"/>';
  svg += '<line x1="' + xSPT + '" y1="' + (marginTop-22) + '" x2="' + (xSPT+colSPTW) + '" y2="' + (marginTop-22) + '" stroke="rgba(255,255,255,0.2)" stroke-width="0.8"/>';

  // ══ نصوص رأس الجدول ══
  svg += '<text x="' + (xDepth+depthColW/2)   + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="9" font-weight="bold">Depth</text>';
  svg += '<text x="' + (xDepth+depthColW/2)   + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="9" font-weight="bold">(m)</text>';
  svg += '<text x="' + (xSym+colSymW/2)       + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="9" font-weight="bold">Soil</text>';
  svg += '<text x="' + (xSym+colSymW/2)       + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="9" font-weight="bold">Symbol</text>';
  svg += '<text x="' + (xDesc+colDescW/2)     + '" y="' + (marginTop-37) + '" text-anchor="middle" fill="white" font-size="9" font-weight="bold">Description</text>';
  svg += '<text x="' + (xSPT+colSPTW/2)       + '" y="' + (marginTop-47) + '" text-anchor="middle" fill="white" font-size="9.5" font-weight="bold">SPT ' + (showN60 ? '(N60)' : '(N)') + '  Blows</text>';
  svg += '<text x="' + (xWC+colDataW/2)       + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="8.5" font-weight="bold">WC</text>';
  svg += '<text x="' + (xWC+colDataW/2)       + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="8"   font-weight="bold">(%)</text>';
  svg += '<text x="' + (xPhi+colPhiW/2)       + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="9"   font-weight="bold">φ°</text>';
  svg += '<text x="' + (xPhi+colPhiW/2)       + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="7.5" font-weight="bold">Gran.</text>';
  svg += '<text x="' + (xSu +colPhiW/2)       + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="8.5" font-weight="bold">Su</text>';
  svg += '<text x="' + (xSu +colPhiW/2)       + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="7.5" font-weight="bold">kPa</text>';
  svg += '<text x="' + (xLL+colDataW/2)       + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="8.5" font-weight="bold">LL</text>';
  svg += '<text x="' + (xLL+colDataW/2)       + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="8"   font-weight="bold">(%)</text>';
  svg += '<text x="' + (xPI+colDataW/2)       + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="8.5" font-weight="bold">PI</text>';
  svg += '<text x="' + (xPI+colDataW/2)       + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="8"   font-weight="bold">(%)</text>';
  svg += '<text x="' + (xREC+colDataW/2)      + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="8.5" font-weight="bold">REC</text>';
  svg += '<text x="' + (xREC+colDataW/2)      + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="8"   font-weight="bold">(%)</text>';
  svg += '<text x="' + (xSample+colDataW/2)   + '" y="' + (marginTop-44) + '" text-anchor="middle" fill="white" font-size="8.5" font-weight="bold">Sample</text>';
  svg += '<text x="' + (xSample+colDataW/2)   + '" y="' + (marginTop-32) + '" text-anchor="middle" fill="white" font-size="8"   font-weight="bold">No.</text>';

  // ══ مقياس SPT ══
  var sptTicks = [0, 10, 20, 30, 40, 50, 60].filter(function(v){ return v <= sptMax; });
  sptTicks.forEach(function(n) {
    var sx = sptX(n);
    svg += '<line x1="' + sx + '" y1="' + (marginTop-22) + '" x2="' + sx + '" y2="' + (marginTop-14) + '" stroke="rgba(255,200,160,0.7)" stroke-width="1"/>';
    svg += '<text x="' + sx + '" y="' + (marginTop-6) + '" text-anchor="middle" fill="rgba(255,210,170,0.95)" font-size="7.5" font-weight="bold">' + n + '</text>';
  });

  var sptZoneLabels = [{x:sptX(2),t:'V.Loose'},{x:sptX(7),t:'Loose'},{x:sptX(20),t:'Medium'},{x:sptX(40),t:'Dense'},{x:sptX(55),t:'V.Dense'}];
  sptZoneLabels.forEach(function(lbl){
    if (lbl.x < xSPT + colSPTW - 5) {
      svg += '<text x="' + lbl.x + '" y="' + (marginTop-31) + '" text-anchor="middle" fill="rgba(255,220,200,0.55)" font-size="5.5" font-style="italic">' + lbl.t + '</text>';
    }
  });

  // ══ خطوط العمق ══
  var depthStep = scale >= 80 ? 0.5 : 1;
  for (var d = 0; d <= totalDepth + 0.01; d += depthStep) {
    var y = marginTop + d * scale;
    var isInt = Math.abs(d - Math.round(d)) < 0.01;
    if (isInt) {
      svg += '<line x1="' + xDepth + '" y1="' + y + '" x2="' + xEnd + '" y2="' + y + '" stroke="#94a3b8" stroke-width="0.5" stroke-dasharray="2,3"/>';
      svg += '<text x="' + (xDepth+depthColW-4) + '" y="' + (y+4) + '" text-anchor="end" fill="#1e3a5f" font-size="9" font-weight="bold">' + d.toFixed(0) + '</text>';
      svg += '<line x1="' + xDepth + '" y1="' + y + '" x2="' + (xDepth+8) + '" y2="' + y + '" stroke="#1e3a5f" stroke-width="1"/>';
    } else {
      svg += '<line x1="' + (xDepth+depthColW-4) + '" y1="' + y + '" x2="' + (xDepth+8) + '" y2="' + y + '" stroke="#94a3b8" stroke-width="0.4"/>';
    }
  }

  // ══ خلفيات zones الكثافة في عمود SPT ══
  sptZones.forEach(function(z) {
    var zx1 = sptX(z.from);
    var zx2 = Math.min(sptX(z.to), xSPT + colSPTW - 4);
    if (zx2 > zx1) {
      svg += '<rect x="' + zx1 + '" y="' + marginTop + '" width="' + (zx2-zx1) + '" height="' + (zoneBottom-marginTop) + '" fill="' + z.fill + '" opacity="0.6"/>';
    }
  });

  // ══ خطوط شبكة SPT ══
  sptTicks.forEach(function(n) {
    var sx = sptX(n);
    svg += '<line x1="' + sx + '" y1="' + marginTop + '" x2="' + sx + '" y2="' + zoneBottom + '" stroke="' + (n===0?'#64748b':'#cbd5e1') + '" stroke-width="' + (n===0?'1':'0.65') + '"/>';
  });

  // ══ رسم كل طبقة ══
  rows.forEach(function(row) {
    if (row.from >= row.to) return;
    var y1   = marginTop + row.from * scale;
    var y2   = marginTop + row.to   * scale;
    var h    = y2 - y1;
    var info = BL_USCS_MAP[row.soilType] || BL_USCS_MAP['Sand'];

    svg += '<rect x="' + xSym + '" y="' + y1 + '" width="' + colSymW + '" height="' + h + '" fill="url(#bl_pat_' + row.soilType.toLowerCase() + ')" stroke="#94a3b8" stroke-width="0.5"/>';
    svg += '<rect x="' + xDesc + '" y="' + y1 + '" width="' + colDescW + '" height="' + h + '" fill="' + info.color + '22" stroke="#e2e8f0" stroke-width="0.4"/>';
    var descLines = blWrapText(row.desc, 34);
    var descMidY  = y1 + h/2;
    var lineH     = 11;
    var startY    = descMidY - ((descLines.length-1) * lineH)/2;
    descLines.forEach(function(line, li) {
      svg += '<text x="' + (xDesc+8) + '" y="' + (startY + li*lineH) + '" fill="#1e293b" font-size="8.5">' + blEsc(line) + '</text>';
    });

    svg += '<text x="' + (xSym+colSymW/2) + '" y="' + (y1+h/2+3) + '" text-anchor="middle" fill="#1e293b" font-size="8" font-weight="bold" opacity=".65">' + blEsc(row.uscs) + '</text>';

    if (row.rd && row.rd.label && row.rd.label !== '—') {
      var rdLabel = row.rd.label;
      var rdColor = row.rd.color || '#6b7280';
      var rdBg    = row.rd.bg    || '#f1f5f9';
      var rdW     = Math.min(80, rdLabel.length * 5.5 + 8);
      var rdX     = xDesc + colDescW - rdW - 4;
      var rdY     = y2 - 14;
      if (h > 22) {
        svg += '<rect x="' + rdX + '" y="' + rdY + '" width="' + rdW + '" height="11" rx="3" fill="' + rdBg + '" stroke="' + rdColor + '" stroke-width="0.7" opacity="0.92"/>';
        svg += '<text x="' + (rdX + rdW/2) + '" y="' + (rdY+8) + '" text-anchor="middle" fill="' + rdColor + '" font-size="6.5" font-weight="bold">' + blEsc(rdLabel) + '</text>';
      }
    }

    // SPT bar — normal or N60
    var sptValToPlot = showN60 ? (row.n60 !== null ? row.n60 : row.spt) : row.spt;
    if (sptValToPlot !== null && !isNaN(sptValToPlot)) {
      var midY = y1 + h/2;
      var barH = Math.max(4, h * 0.55);
      var barY = midY - barH/2;
      var barW = Math.min(sptPlotW, sptValToPlot * sptSc);
      var n = sptValToPlot;
      var gradId = n <= 4 ? 'sptG_vl' : n <= 10 ? 'sptG_l' : n <= 30 ? 'sptG_m' : n <= 50 ? 'sptG_d' : 'sptG_vd';
      svg += '<rect x="' + sptOriginX + '" y="' + barY + '" width="' + barW + '" height="' + barH + '" fill="url(#' + gradId + ')" rx="2" opacity="0.88"/>';
      if (barW > 14) {
        var txtX = sptOriginX + barW + 3;
        var displayN = showN60 ? row.n60 : row.spt;
        svg += '<text x="' + txtX + '" y="' + (midY + 3.5) + '" fill="#1e293b" font-size="8" font-weight="bold">' + blEsc(String(displayN)) + (showN60 ? '*' : '') + '</text>';
      }
    }

    var midY = y1 + h/2 + 3;
    var cellStyle = 'text-anchor="middle" fill="#1e293b" font-size="8.5"';
    svg += '<rect x="' + xWC     + '" y="' + y1 + '" width="' + colDataW + '" height="' + h + '" fill="#f0f9ff" stroke="#e2e8f0" stroke-width="0.4"/>';
    svg += '<rect x="' + xPhi    + '" y="' + y1 + '" width="' + colPhiW  + '" height="' + h + '" fill="#f0fdf9" stroke="#e2e8f0" stroke-width="0.4"/>';
    svg += '<rect x="' + xSu     + '" y="' + y1 + '" width="' + colPhiW  + '" height="' + h + '" fill="#fffbeb" stroke="#e2e8f0" stroke-width="0.4"/>';
    svg += '<rect x="' + xLL     + '" y="' + y1 + '" width="' + colDataW + '" height="' + h + '" fill="#f8fafc" stroke="#e2e8f0" stroke-width="0.4"/>';
    svg += '<rect x="' + xPI     + '" y="' + y1 + '" width="' + colDataW + '" height="' + h + '" fill="#f8fafc" stroke="#e2e8f0" stroke-width="0.4"/>';
    svg += '<rect x="' + xREC    + '" y="' + y1 + '" width="' + colDataW + '" height="' + h + '" fill="#f8fafc" stroke="#e2e8f0" stroke-width="0.4"/>';
    svg += '<rect x="' + xSample + '" y="' + y1 + '" width="' + colDataW + '" height="' + h + '" fill="#fffbeb" stroke="#e2e8f0" stroke-width="0.4"/>';
    if (row.wc)       svg += '<text x="' + (xWC+colDataW/2)     + '" y="' + midY + '" ' + cellStyle + '>' + blEsc(String(row.wc))       + '</text>';
    // φ value
    if (row.phi && row.phi.avg) {
      svg += '<text x="' + (xPhi+colPhiW/2) + '" y="' + midY + '" text-anchor="middle" fill="#0f766e" font-size="8" font-weight="bold">' + row.phi.avg + '°</text>';
    } else if (row.su === null && row.phi === null) {
      svg += '<text x="' + (xPhi+colPhiW/2) + '" y="' + midY + '" text-anchor="middle" fill="#94a3b8" font-size="7.5">—</text>';
    } else {
      svg += '<text x="' + (xPhi+colPhiW/2) + '" y="' + midY + '" text-anchor="middle" fill="#94a3b8" font-size="7">N/A</text>';
    }
    // Su value
    if (row.su && row.su.avg) {
      svg += '<text x="' + (xSu+colPhiW/2)  + '" y="' + midY + '" text-anchor="middle" fill="#92400e" font-size="8" font-weight="bold">' + row.su.avg + '</text>';
    } else if (row.phi === null && row.su === null) {
      svg += '<text x="' + (xSu+colPhiW/2)  + '" y="' + midY + '" text-anchor="middle" fill="#94a3b8" font-size="7.5">—</text>';
    } else {
      svg += '<text x="' + (xSu+colPhiW/2)  + '" y="' + midY + '" text-anchor="middle" fill="#94a3b8" font-size="7">N/A</text>';
    }
    if (row.ll)       svg += '<text x="' + (xLL+colDataW/2)     + '" y="' + midY + '" ' + cellStyle + '>' + blEsc(row.ll)               + '</text>';
    if (row.pi)       svg += '<text x="' + (xPI+colDataW/2)     + '" y="' + midY + '" ' + cellStyle + '>' + blEsc(row.pi)               + '</text>';
    if (row.rec)      svg += '<text x="' + (xREC+colDataW/2)    + '" y="' + midY + '" ' + cellStyle + '>' + blEsc(String(row.rec))      + '</text>';
    if (row.sampleNo) svg += '<text x="' + (xSample+colDataW/2) + '" y="' + midY + '" fill="#b45309" font-size="8.5" font-weight="bold" text-anchor="middle">' + blEsc(row.sampleNo) + '</text>';
  });

  // ══ خط Profile SPT أو N60 ══
  var sptPts = rows.filter(function(r){
    var v = showN60 ? r.n60 : r.spt;
    return v !== null && !isNaN(v) && r.from < r.to;
  });
  if (sptPts.length > 1) {
    var pts = sptPts.map(function(r) {
      var v = showN60 ? (r.n60 !== null ? r.n60 : r.spt) : r.spt;
      var py = marginTop + (r.from + r.to)/2 * scale;
      var px = sptX(v);
      return px + ',' + py;
    }).join(' ');
    svg += '<polyline points="' + pts + '" fill="none" stroke="rgba(30,64,175,0.18)" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>';
    svg += '<polyline points="' + pts + '" fill="none" stroke="#1d4ed8" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>';
    // نقاط على الخط
    sptPts.forEach(function(r) {
      var v = showN60 ? (r.n60 !== null ? r.n60 : r.spt) : r.spt;
      var py = marginTop + (r.from + r.to)/2 * scale;
      var px = sptX(v);
      svg += '<circle cx="' + px + '" cy="' + py + '" r="3" fill="#1d4ed8" stroke="white" stroke-width="1"/>';
    });
  }

  // ══ إطار خارجي + خطوط فاصلة ══
  var frameTop = marginTop - 40;
  svg += '<rect x="' + xDepth + '" y="' + frameTop + '" width="' + (xEnd-xDepth) + '" height="' + (totalDepth*scale+40) + '" fill="none" stroke="#1e3a5f" stroke-width="1.5"/>';
  svg += '<line x1="' + xSym    + '" y1="' + frameTop + '" x2="' + xSym    + '" y2="' + zoneBottom + '" stroke="#1e3a5f" stroke-width="1"/>';
  svg += '<line x1="' + xDesc   + '" y1="' + frameTop + '" x2="' + xDesc   + '" y2="' + zoneBottom + '" stroke="#1e3a5f" stroke-width="1"/>';
  svg += '<line x1="' + xSPT    + '" y1="' + frameTop + '" x2="' + xSPT    + '" y2="' + zoneBottom + '" stroke="#1e3a5f" stroke-width="1"/>';
  svg += '<line x1="' + xWC     + '" y1="' + frameTop + '" x2="' + xWC     + '" y2="' + zoneBottom + '" stroke="#1e3a5f" stroke-width="0.8"/>';
  svg += '<line x1="' + xPhi    + '" y1="' + frameTop + '" x2="' + xPhi    + '" y2="' + zoneBottom + '" stroke="#0f766e" stroke-width="0.8"/>';
  svg += '<line x1="' + xSu     + '" y1="' + frameTop + '" x2="' + xSu     + '" y2="' + zoneBottom + '" stroke="#92400e" stroke-width="0.8"/>';
  svg += '<line x1="' + xLL     + '" y1="' + frameTop + '" x2="' + xLL     + '" y2="' + zoneBottom + '" stroke="#1e3a5f" stroke-width="0.8"/>';
  svg += '<line x1="' + xPI     + '" y1="' + frameTop + '" x2="' + xPI     + '" y2="' + zoneBottom + '" stroke="#1e3a5f" stroke-width="0.8"/>';
  svg += '<line x1="' + xREC    + '" y1="' + frameTop + '" x2="' + xREC    + '" y2="' + zoneBottom + '" stroke="#1e3a5f" stroke-width="0.8"/>';
  svg += '<line x1="' + xSample + '" y1="' + frameTop + '" x2="' + xSample + '" y2="' + zoneBottom + '" stroke="#1e3a5f" stroke-width="0.8"/>';

  // ══ رمز منسوب المياه الجوفية ▼ GWL (Multiple Seasonal) ══
  function drawGwlLine(gwlNum, gwlLabel, lineColor, fillColor, triOffset) {
    if (isNaN(gwlNum) || gwlNum < 0 || gwlNum > totalDepth) return;
    var gwlY  = marginTop + gwlNum * scale;
    var triX  = xDepth + depthColW / 2 + triOffset;
    var triSz = 6;
    svg += '<line x1="' + xDepth + '" y1="' + gwlY + '" x2="' + xEnd + '" y2="' + gwlY
         + '" stroke="' + lineColor + '" stroke-width="1.6" stroke-dasharray="8,4" opacity="0.9"/>';
    svg += '<polygon points="'
         + triX           + ',' + (gwlY + triSz) + ' '
         + (triX - triSz) + ',' + (gwlY - triSz * 0.6) + ' '
         + (triX + triSz) + ',' + (gwlY - triSz * 0.6)
         + '" fill="' + fillColor + '" stroke="' + lineColor + '" stroke-width="0.8"/>';
    svg += '<text x="' + triX + '" y="' + (gwlY + triSz + 10)
         + '" text-anchor="middle" fill="' + lineColor + '" font-size="6.5" font-weight="bold">' + gwlLabel + '</text>';
    svg += '<text x="' + triX + '" y="' + (gwlY + triSz + 18)
         + '" text-anchor="middle" fill="' + lineColor + '" font-size="6">' + gwlNum.toFixed(1) + ' m</text>';
  }
  // At-drilling GWL (أزرق — الأساسي)
  drawGwlLine(blGwlNum,    'GWL',  '#0369a1', '#0ea5e9', 0);
  // Dry season GWL (أخضر)
  drawGwlLine(blGwlDryNum, 'DRY',  '#15803d', '#4ade80', -12);
  // Wet season GWL (برتقالي)
  drawGwlLine(blGwlWetNum, 'WET',  '#b45309', '#fb923c', 0);
  // Highest seasonal GWL (بنفسجي — الأعلى)
  drawGwlLine(blGwlHighNum,'HIGH', '#7c3aed', '#c4b5fd', 12);

  // ══ Legend Box في الأسفل ══
  var lgY   = zoneBottom + 14;
  var lgX   = xDepth;
  var lgW   = xEnd - xDepth;
  var lgH   = legendH - 16;
  var lgPad = 10;

  svg += '<rect x="' + lgX + '" y="' + lgY + '" width="' + lgW + '" height="' + lgH
       + '" fill="#f8fafc" stroke="#1e3a5f" stroke-width="1.2" rx="4"/>';
  svg += '<rect x="' + lgX + '" y="' + lgY + '" width="' + lgW + '" height="16" fill="#1e3a5f" rx="4"/>';
  svg += '<rect x="' + lgX + '" y="' + (lgY + 10) + '" width="' + lgW + '" height="6" fill="#1e3a5f"/>';
  svg += '<text x="' + (lgX + lgW / 2) + '" y="' + (lgY + 11)
       + '" text-anchor="middle" fill="white" font-size="9" font-weight="bold" letter-spacing="1">LEGEND  —  مفتاح الرموز</text>';

  var soilItems = [
    { id:'sand',    label:'Sand (رمل)',     fill:'#fef9c3', stroke:'#d97706' },
    { id:'gravel',  label:'Gravel (حصى)',   fill:'#d1fae5', stroke:'#059669' },
    { id:'clay',    label:'Clay (طين)',     fill:'#ede9fe', stroke:'#7c3aed' },
    { id:'silt',    label:'Silt (طمي)',     fill:'#fce7f3', stroke:'#db2777' },
    { id:'rock',    label:'Rock (صخر)',     fill:'#e2e8f0', stroke:'#334155' },
    { id:'fill',    label:'Fill (ردم)',     fill:'#fef3c7', stroke:'#b45309' },
    { id:'organic', label:'Organic (عضوي)', fill:'#d1fae5', stroke:'#065f46' },
  ];
  var itemW  = Math.floor((lgW - lgPad * 2) / soilItems.length);
  var row1Y  = lgY + 26;

  soilItems.forEach(function(item, i) {
    var ix = lgX + lgPad + i * itemW;
    svg += '<rect x="' + ix + '" y="' + row1Y + '" width="20" height="12"'
         + ' fill="url(#bl_pat_' + item.id + ')" stroke="' + item.stroke + '" stroke-width="0.8" rx="1"/>';
    svg += '<text x="' + (ix + 24) + '" y="' + (row1Y + 9)
         + '" fill="#1e293b" font-size="7.2">' + item.label + '</text>';
  });

  var sptLegItems = [
    { label:'Very Loose  N≤4',  fill:'#f0fff4', stroke:'#10b981' },
    { label:'Loose  N≤10',      fill:'#dcfce7', stroke:'#16a34a' },
    { label:'Medium  N≤30',     fill:'#fef9c3', stroke:'#d97706' },
    { label:'Dense  N≤50',      fill:'#ffedd5', stroke:'#c2410c' },
    { label:'V.Dense  N>50',    fill:'#fee2e2', stroke:'#b91c1c' },
  ];
  var row2Y  = row1Y + 20;
  var sptIW  = Math.floor((lgW - lgPad * 2) / sptLegItems.length);

  sptLegItems.forEach(function(item, i) {
    var ix = lgX + lgPad + i * sptIW;
    svg += '<rect x="' + ix + '" y="' + row2Y + '" width="20" height="10"'
         + ' fill="' + item.fill + '" stroke="' + item.stroke + '" stroke-width="0.8" rx="1"/>';
    svg += '<text x="' + (ix + 24) + '" y="' + (row2Y + 8)
         + '" fill="#1e293b" font-size="7">' + item.label + '</text>';
  });

  // ── صف 3: رموز أخرى (GWL / SPT Profile / Sample) ──
  var row3Y = row2Y + 18;
  var misc = [
    function(ix) {
      // GWL line samples (3 colours)
      var gy = row3Y + 6;
      svg += '<line x1="' + ix     + '" y1="' + gy + '" x2="' + (ix+14) + '" y2="' + gy + '" stroke="#0369a1" stroke-width="1.6" stroke-dasharray="5,3"/>';
      svg += '<polygon points="' + (ix+7) + ',' + (gy+6) + ' ' + (ix+3) + ',' + (gy-3) + ' ' + (ix+11) + ',' + (gy-3) + '" fill="#0ea5e9" stroke="#0369a1" stroke-width="0.7"/>';
      svg += '<line x1="' + (ix+16) + '" y1="' + gy + '" x2="' + (ix+28) + '" y2="' + gy + '" stroke="#15803d" stroke-width="1.6" stroke-dasharray="5,3"/>';
      svg += '<polygon points="' + (ix+22) + ',' + (gy+6) + ' ' + (ix+18) + ',' + (gy-3) + ' ' + (ix+26) + ',' + (gy-3) + '" fill="#4ade80" stroke="#15803d" stroke-width="0.7"/>';
      svg += '<line x1="' + (ix+30) + '" y1="' + gy + '" x2="' + (ix+42) + '" y2="' + gy + '" stroke="#b45309" stroke-width="1.6" stroke-dasharray="5,3"/>';
      svg += '<polygon points="' + (ix+36) + ',' + (gy+6) + ' ' + (ix+32) + ',' + (gy-3) + ' ' + (ix+40) + ',' + (gy-3) + '" fill="#fb923c" stroke="#b45309" stroke-width="0.7"/>';
      svg += '<text x="' + (ix+46) + '" y="' + (row3Y+9) + '" fill="#0369a1" font-size="7" font-weight="bold">GWL </text>';
      svg += '<text x="' + (ix+62) + '" y="' + (row3Y+9) + '" fill="#15803d" font-size="7" font-weight="bold">Dry </text>';
      svg += '<text x="' + (ix+78) + '" y="' + (row3Y+9) + '" fill="#b45309" font-size="7" font-weight="bold">Wet</text>';
      svg += '<line x1="' + (ix+97) + '" y1="' + gy + '" x2="' + (ix+111) + '" y2="' + gy + '" stroke="#7c3aed" stroke-width="1.6" stroke-dasharray="5,3"/>';
      svg += '<polygon points="' + (ix+104) + ',' + (gy+6) + ' ' + (ix+100) + ',' + (gy-3) + ' ' + (ix+108) + ',' + (gy-3) + '" fill="#c4b5fd" stroke="#7c3aed" stroke-width="0.7"/>';
      svg += '<text x="' + (ix+115) + '" y="' + (row3Y+9) + '" fill="#7c3aed" font-size="7" font-weight="bold">High</text>';
    },
    function(ix) {
      svg += '<polyline points="' + ix + ',' + (row3Y+10) + ' ' + (ix+8) + ',' + (row3Y+3) + ' ' + (ix+20) + ',' + (row3Y+8)
           + '" fill="none" stroke="#1d4ed8" stroke-width="1.8"/>';
      svg += '<circle cx="' + ix       + '" cy="' + (row3Y+10) + '" r="2.5" fill="#1d4ed8" stroke="white" stroke-width="1"/>';
      svg += '<circle cx="' + (ix+8)   + '" cy="' + (row3Y+3)  + '" r="2.5" fill="#1d4ed8" stroke="white" stroke-width="1"/>';
      svg += '<circle cx="' + (ix+20)  + '" cy="' + (row3Y+8)  + '" r="2.5" fill="#1d4ed8" stroke="white" stroke-width="1"/>';
      svg += '<text x="' + (ix+26) + '" y="' + (row3Y+9) + '" fill="#1e293b" font-size="7.5">SPT Profile (N-value)</text>';
    },
    function(ix) {
      svg += '<rect x="' + ix + '" y="' + (row3Y+1) + '" width="16" height="10" fill="#fffbeb" stroke="#b45309" stroke-width="0.8" rx="1"/>';
      svg += '<text x="' + (ix+4) + '" y="' + (row3Y+9) + '" fill="#b45309" font-size="7" font-weight="bold">S</text>';
      svg += '<text x="' + (ix+20) + '" y="' + (row3Y+9) + '" fill="#1e293b" font-size="7.5">Sample No. — رقم العينة</text>';
    },
  ];

  var miscSpacing = Math.floor((lgW - lgPad * 2) / misc.length);
  misc.forEach(function(fn, i) {
    fn(lgX + lgPad + i * miscSpacing);
  });

  svg += '</svg>';

  document.getElementById('blDrawingContainer').innerHTML =
    '<div style="overflow:auto;">' + svg + '</div>';

  // تحديث الملخص بعد الرسم
  blUpdateSummary();
}

// ── تعريف الباترنز SVG ───────────────────────────────────────────
function blDefs() {
  return `
  <!-- رمل Sand: نقاط -->
  <pattern id="bl_pat_sand" x="0" y="0" width="12" height="12" patternUnits="userSpaceOnUse">
    <rect width="12" height="12" fill="#fef9c3"/>
    <circle cx="3"  cy="3"  r="1.2" fill="#d97706" opacity=".7"/>
    <circle cx="9"  cy="3"  r="1.0" fill="#d97706" opacity=".6"/>
    <circle cx="6"  cy="7"  r="1.3" fill="#b45309" opacity=".6"/>
    <circle cx="2"  cy="10" r="1.0" fill="#d97706" opacity=".5"/>
    <circle cx="10" cy="10" r="1.1" fill="#d97706" opacity=".6"/>
  </pattern>
  <!-- حصى Gravel: مضلعات -->
  <pattern id="bl_pat_gravel" x="0" y="0" width="16" height="12" patternUnits="userSpaceOnUse">
    <rect width="16" height="12" fill="#fde68a"/>
    <ellipse cx="4"  cy="4"  rx="3"   ry="2.5" fill="none" stroke="#92400e" stroke-width=".9"/>
    <ellipse cx="12" cy="4"  rx="2.5" ry="2"   fill="none" stroke="#92400e" stroke-width=".9"/>
    <ellipse cx="8"  cy="9"  rx="3.2" ry="2"   fill="none" stroke="#92400e" stroke-width=".9"/>
  </pattern>
  <!-- طمي Silt: خطوط متموجة -->
  <pattern id="bl_pat_silt" x="0" y="0" width="20" height="8" patternUnits="userSpaceOnUse">
    <rect width="20" height="8" fill="#ecfccb"/>
    <path d="M0,2 Q5,0 10,2 Q15,4 20,2" stroke="#65a30d" stroke-width=".8" fill="none"/>
    <path d="M0,6 Q5,4 10,6 Q15,8 20,6" stroke="#65a30d" stroke-width=".8" fill="none"/>
  </pattern>
  <!-- طين Clay: خطوط أفقية -->
  <pattern id="bl_pat_clay" x="0" y="0" width="20" height="6" patternUnits="userSpaceOnUse">
    <rect width="20" height="6" fill="#d1fae5"/>
    <line x1="0" y1="3" x2="20" y2="3" stroke="#6b7280" stroke-width=".7"/>
  </pattern>
  <!-- صخر Rock: خطوط متقاطعة -->
  <pattern id="bl_pat_rock" x="0" y="0" width="14" height="14" patternUnits="userSpaceOnUse">
    <rect width="14" height="14" fill="#e2e8f0"/>
    <line x1="0" y1="0"  x2="14" y2="14" stroke="#94a3b8" stroke-width=".7"/>
    <line x1="0" y1="7"  x2="7"  y2="14" stroke="#94a3b8" stroke-width=".7"/>
    <line x1="7" y1="0"  x2="14" y2="7"  stroke="#94a3b8" stroke-width=".7"/>
  </pattern>
  <!-- ردم Fill: خطوط مائلة -->
  <pattern id="bl_pat_fill" x="0" y="0" width="10" height="10" patternUnits="userSpaceOnUse">
    <rect width="10" height="10" fill="#fef3c7"/>
    <line x1="0" y1="10" x2="10" y2="0" stroke="#d97706" stroke-width=".9"/>
    <line x1="-5" y1="10" x2="5"  y2="0" stroke="#d97706" stroke-width=".9" opacity=".4"/>
    <line x1="5"  y1="10" x2="15" y2="0" stroke="#d97706" stroke-width=".9" opacity=".4"/>
  </pattern>
  <!-- عضوي Organic: خطوط متموجة + نقاط -->
  <pattern id="bl_pat_organic" x="0" y="0" width="20" height="10" patternUnits="userSpaceOnUse">
    <rect width="20" height="10" fill="#d9f0b0"/>
    <path d="M0,3 Q5,1 10,3 Q15,5 20,3" stroke="#4d7c0f" stroke-width=".8" fill="none"/>
    <path d="M0,7 Q5,5 10,7 Q15,9 20,7" stroke="#4d7c0f" stroke-width=".8" fill="none"/>
    <circle cx="3"  cy="5"  r="0.9" fill="#4d7c0f" opacity=".5"/>
    <circle cx="10" cy="2"  r="0.8" fill="#4d7c0f" opacity=".4"/>
    <circle cx="17" cy="5"  r="0.9" fill="#4d7c0f" opacity=".5"/>
  </pattern>`;
}

// ── Word wrap helper ──────────────────────────────────────────────
function blWrapText(text, maxChars) {
  if (!text) return [''];
  var words = text.split(' ');
  var lines = [];
  var cur = '';
  words.forEach(function(w) {
    // إذا الكلمة أطول من maxChars وحدها — قسّمها
    if (w.length > maxChars) {
      if (cur) { lines.push(cur.trim()); cur = ''; }
      for (var i = 0; i < w.length; i += maxChars) {
        lines.push(w.substring(i, i + maxChars));
      }
      return;
    }
    if ((cur + ' ' + w).trim().length > maxChars) {
      if (cur) lines.push(cur.trim());
      cur = w;
    } else {
      cur = (cur + ' ' + w).trim();
    }
  });
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

function blEsc(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── إعادة تعيين ───────────────────────────────────────────────────
function blReset() {
  if (!confirm('هل تريد مسح جميع بيانات سجل الجسة؟')) return;
  blClearRows();
  ['bl_bhNo','bl_dateStart','bl_dateEnd','bl_totalDepth','bl_geologist',
   'bl_driller','bl_gwl','bl_north','bl_east','bl_elevation','bl_projNo',
   'bl_bhDiam','bl_casing','bl_gwl_dry','bl_gwl_wet','bl_gwl_high'].forEach(function(id){
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  document.getElementById('bl_drilRig').value = 'Rotary';
  var dEl = document.getElementById('bl_bhDiam'); if (dEl) dEl.value = '';
  var cEl = document.getElementById('bl_casing'); if (cEl) cEl.value = '';
  var erEl = document.getElementById('bl_hammerEr'); if (erEl) erEl.value = '60';
  var cnEl = document.getElementById('bl_cnMethod'); if (cnEl) cnEl.value = 'none';
  document.getElementById('blDrawingContainer').innerHTML =
    `<div id="blEmptyMsg" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#9ca3af;font-size:.88rem;padding:60px 20px;">
      <svg width="60" height="60" viewBox="0 0 24 24" fill="none" opacity=".3"><rect x="3" y="5" width="18" height="4" rx="1" fill="#6b7280"/><rect x="3" y="10" width="18" height="4" rx="1" fill="#6b7280" opacity=".6"/><rect x="3" y="15" width="18" height="4" rx="1" fill="#6b7280" opacity=".3"/></svg>
      <span>أدخل بيانات الطبقات ثم اضغط <strong style="color:#f97316;">📐 رسم اللوج</strong></span>
    </div>`;
  var sp = document.getElementById('blSummaryPanel'); if (sp) sp.style.display = 'none';
}

// ── بيانات تجريبية ────────────────────────────────────────────────
function blLoadDemo() {
  if (typeof blLoadPackDemo === 'function') { blLoadPackDemo(); setTimeout(blGenerate, 100); return; }
  blLoadDemoLegacy();
}
function blLoadDemoLegacy() {
    if (typeof demoProject === 'function') demoProject();
  blClearRows();
  document.getElementById('bl_bhNo').value        = 'BH-39';
  document.getElementById('bl_dateStart').value   = '2025-11-19';
  document.getElementById('bl_dateEnd').value     = '2025-11-19';
  document.getElementById('bl_totalDepth').value  = '10';
  document.getElementById('bl_geologist').value   = 'Eng. Mahmoud';
  document.getElementById('bl_driller').value     = 'Gamal';
  document.getElementById('bl_drilRig').value     = 'Rotary';
  document.getElementById('bl_gwl').value         = 'NF';
  var blGwlDryEl  = document.getElementById('bl_gwl_dry');  if (blGwlDryEl)  blGwlDryEl.value  = '';
  var blGwlWetEl  = document.getElementById('bl_gwl_wet');  if (blGwlWetEl)  blGwlWetEl.value  = '';
  var blGwlHighEl = document.getElementById('bl_gwl_high'); if (blGwlHighEl) blGwlHighEl.value = '';
  document.getElementById('bl_projNo').value      = 'ST-SM-326';
  document.getElementById('bl_elevation').value   = '—';

  const layers = [
    { from:0, to:1,  uscs:'SM', soilType:'Sand',  desc:'Silty Sand with Gravel, Non-Plastic, Yellowish Brown, Fine to Medium Coarse Grained, Angular to Sub Rounded, dry, Loose to Medium Dense.', spt:8,  wc:'', ll:'N.P', pi:'N.P', rec:'', sampleNo:'B-1-1' },
    { from:1, to:2,  uscs:'SM', soilType:'Sand',  desc:'',  spt:11, wc:'', ll:'',    pi:'N.P', rec:'', sampleNo:'B-1-2' },
    { from:2, to:3,  uscs:'SM', soilType:'Sand',  desc:'',  spt:10, wc:'', ll:'',    pi:'',    rec:'', sampleNo:'' },
    { from:3, to:4,  uscs:'SM', soilType:'Sand',  desc:'',  spt:18, wc:'', ll:'',    pi:'',    rec:'', sampleNo:'' },
    { from:4, to:5,  uscs:'SM', soilType:'Sand',  desc:'',  spt:19, wc:'', ll:'',    pi:'',    rec:'', sampleNo:'' },
    { from:5, to:6,  uscs:'SM', soilType:'Sand',  desc:'',  spt:25, wc:'', ll:'',    pi:'',    rec:'', sampleNo:'' },
    { from:6, to:7,  uscs:'SM', soilType:'Sand',  desc:'',  spt:25, wc:'', ll:'',    pi:'',    rec:'', sampleNo:'' },
    { from:7, to:8,  uscs:'SM', soilType:'Sand',  desc:'',  spt:29, wc:'', ll:'',    pi:'',    rec:'', sampleNo:'' },
    { from:8, to:9,  uscs:'ROCK', soilType:'Rock', desc:'Completely Weathered, Completely Fractured GRANITE, Reddish Brown, Medium Dense to Dense, uncemented', spt:28, wc:'', ll:'', pi:'', rec:'', sampleNo:'B-1-4' },
    { from:9, to:10, uscs:'ROCK', soilType:'Rock', desc:'End of Boring.', spt:33, wc:'', ll:'N.P', pi:'N.P', rec:'', sampleNo:'B-1-5' },
  ];
  layers.forEach(function(l){ blAddRow(l); });
  setTimeout(blGenerate, 100);
}

// ── طباعة التقرير ─────────────────────────────────────────────────
function blPrintReport() {
  const rows = blGetRows();
  if (!rows.length) { alert('أضف طبقات أولاً'); return; }
  blGenerate();

  const proj    = document.getElementById('gpi_project')?.value  || '—';
  const client  = document.getElementById('gpi_client')?.value   || '—';
  const loc     = document.getElementById('gpi_location')?.value || '—';
  const eng     = document.getElementById('gpi_engineer')?.value || '—';
  const bhNo    = document.getElementById('bl_bhNo').value       || '—';
  const dStart  = document.getElementById('bl_dateStart').value  || '—';
  const dEnd    = document.getElementById('bl_dateEnd').value    || '—';
  const depth   = document.getElementById('bl_totalDepth').value || '—';
  const geo     = document.getElementById('bl_geologist').value  || '—';
  const driller = document.getElementById('bl_driller').value    || '—';
  const rig     = document.getElementById('bl_drilRig').value    || '—';
  const gwl     = document.getElementById('bl_gwl').value        || 'NF';
  const north   = document.getElementById('bl_north').value      || '—';
  const east    = document.getElementById('bl_east').value       || '—';
  const elev    = document.getElementById('bl_elevation').value  || '—';
  const projNo  = document.getElementById('bl_projNo').value     || '—';
  const erVal   = document.getElementById('bl_hammerEr')?.value  || '60';
  const cnVal   = document.getElementById('bl_cnMethod')?.value  || 'none';

  // ── Get the full SVG element from the drawing container ──
  const svgEl = document.getElementById('blSVG') || document.querySelector('#blDrawingContainer svg');
  const fullSVGHTML = svgEl ? svgEl.outerHTML : '';

  // Extract SVG width/height for page-slicing
  const svgW = svgEl ? (parseInt(svgEl.getAttribute('width')) || 900) : 900;
  const svgH = svgEl ? (parseInt(svgEl.getAttribute('height')) || 1200) : 1200;

  const scaleVal = parseInt((document.getElementById('bl_scale') || {}).value || '60');
  const totalDepthNum = parseFloat(depth) || rows.reduce(function(mx,r){ return Math.max(mx, parseFloat(r.to)||0); }, 0);

  // ── Summary ──
  var sptVals = rows.filter(function(r){ return r.spt !== null && !isNaN(r.spt); }).map(function(r){ return r.spt; });
  var n60ValsRpt = rows.filter(function(r){ return r.n60 !== null && !isNaN(r.n60); }).map(function(r){ return r.n60; });
  var avgSPT  = sptVals.length ? (sptVals.reduce(function(a,b){return a+b;},0)/sptVals.length).toFixed(1) : '—';
  var maxSPT  = sptVals.length ? Math.max.apply(null,sptVals) : '—';
  var minSPT  = sptVals.length ? Math.min.apply(null,sptVals) : '—';
  var avgN60  = n60ValsRpt.length ? (n60ValsRpt.reduce(function(a,b){return a+b;},0)/n60ValsRpt.length).toFixed(1) : '—';
  var printDate = new Date().toLocaleDateString('en-GB', {year:'numeric',month:'short',day:'numeric'});

  // ── Multi-page logic ──
  // Header height in SVG coords: marginTop = 182 (projHeaderH 82 + 100)
  const svgMarginTop  = 182;
  // How many px of DATA fit per print page (A4 landscape-ish at 96dpi minus header area)
  const PRINT_PAGE_DATA_PX = 820;   // usable data height per page in SVG px
  const metersPerPage = PRINT_PAGE_DATA_PX / scaleVal;

  const numPages = Math.max(1, Math.ceil(totalDepthNum / metersPerPage));

  // Build header HTML (compact, shared across pages)
  const headerHTML = '<div class="header-box">'
    + '<div class="header-title">TEST BORING LOG</div>'
    + '<div class="header-sub">BORING NO.: ' + bhNo + ' &nbsp;|&nbsp; Er = ' + erVal + '% &nbsp;|&nbsp; CN: ' + cnVal
    + ' &nbsp;|&nbsp; Depth: ' + totalDepthNum.toFixed(1) + ' m &nbsp;|&nbsp; GWL: ' + gwl + '</div>'
    + '<div class="info-grid">'
    + '<div class="info-col">'
    + '<div class="info-row"><span class="info-label">PROJECT NAME:</span><span class="info-value">' + proj + '</span></div>'
    + '<div class="info-row"><span class="info-label">LOCATION:</span><span class="info-value">' + loc + '</span></div>'
    + '<div class="info-row"><span class="info-label">OWNER:</span><span class="info-value">' + client + '</span></div>'
    + '<div class="info-row"><span class="info-label">PROJECT NO.:</span><span class="info-value">' + projNo + '</span></div>'
    + '<div class="info-row"><span class="info-label">NORTH / EAST:</span><span class="info-value">' + north + ' / ' + east + '</span></div>'
    + '</div>'
    + '<div class="info-col divider-v">'
    + '<div class="info-row"><span class="info-label">DATE STARTED:</span><span class="info-value">' + dStart + '</span></div>'
    + '<div class="info-row"><span class="info-label">DATE FINISHED:</span><span class="info-value">' + dEnd + '</span></div>'
    + '<div class="info-row"><span class="info-label">GEOLOGIST / DRILLER:</span><span class="info-value">' + geo + ' / ' + driller + '</span></div>'
    + '<div class="info-row"><span class="info-label">DRILL RIG:</span><span class="info-value">' + rig + '</span></div>'
    + '<div class="info-row"><span class="info-label">ELEVATION:</span><span class="info-value">' + elev + ' m</span></div>'
    + '</div>'
    + '</div>'
    + '</div>';

  const summaryHTML = '<div class="summary-row">'
    + '<div class="sum-card">📊 Layers: <b>' + rows.length + '</b></div>'
    + '<div class="sum-card">📈 Avg SPT: <b>' + avgSPT + '</b></div>'
    + '<div class="sum-card">⬆️ Max SPT: <b>' + maxSPT + '</b></div>'
    + '<div class="sum-card">⬇️ Min SPT: <b>' + minSPT + '</b></div>'
    + '<div class="sum-card">⚙️ Avg N60: <b>' + avgN60 + '</b> (Er=' + erVal + '%)</div>'
    + '<div class="sum-card">📄 Pages: <b>' + numPages + '</b></div>'
    + '<div class="sum-card">🖨️ Printed: <b>' + printDate + '</b></div>'
    + '</div>';

  // ── Build page slices ──
  // Each page clips the SVG using viewBox to show a depth band.
  // Page 1 shows the full header band (0 → svgMarginTop) + first data band.
  // Subsequent pages show a thin column-header repeat + next data band.
  // We achieve this by setting viewBox and using a fixed display size.
  const DISPLAY_W = 880; // CSS px width of displayed SVG per page
  const svgAspect = svgW / DISPLAY_W;

  var pagesHTML = '';

  for (var p = 0; p < numPages; p++) {
    var depthFrom = p * metersPerPage;                     // meters
    var depthTo   = Math.min((p + 1) * metersPerPage, totalDepthNum);

    // SVG y-coordinates for this depth band
    // Include the column-header strip (20px above svgMarginTop) on every page
    var HEADER_STRIP = 22; // height of the column label row just above data
    var vbYstart = (p === 0)
      ? 0
      : (svgMarginTop - HEADER_STRIP + depthFrom * scaleVal);
    var vbYend   = (p === 0)
      ? (svgMarginTop + depthTo * scaleVal + 8)
      : (svgMarginTop - HEADER_STRIP + depthTo * scaleVal + 8);

    var vbH = vbYend - vbYstart;
    var displayH = Math.round(vbH / svgAspect);

    // Replace the SVG's width/height/viewBox attrs for this page slice
    // We inject a wrapper that clips via viewBox
    var pageSliceSVG = fullSVGHTML
      .replace(/width="[^"]*"/, 'width="' + DISPLAY_W + '"')
      .replace(/height="[^"]*"/, 'height="' + displayH + '"')
      .replace(/<svg /, '<svg viewBox="0 ' + vbYstart + ' ' + svgW + ' ' + vbH + '" preserveAspectRatio="xMinYMin meet" ');

    var pageLabel = numPages > 1 ? (' &nbsp;|&nbsp; صفحة ' + (p+1) + ' / ' + numPages + ' (عمق ' + depthFrom.toFixed(1) + '–' + depthTo.toFixed(1) + ' م)') : '';

    var isLast = (p === numPages - 1);
    pagesHTML += '<div class="log-page' + (isLast ? '' : ' page-break') + '">'
      + (p === 0 ? headerHTML + summaryHTML : '<div class="page-cont-label">BH: ' + bhNo + ' — Continuation' + pageLabel + '</div>')
      + '<div class="log-section">' + pageSliceSVG + '</div>'
      + '<div class="footer">'
      + '<span>🔧 Drill Rig: ' + rig + ' &nbsp;|&nbsp; Driller: ' + driller + '</span>'
      + '<span>👷 Engineer: ' + eng + ' &nbsp;|&nbsp; Page ' + (p+1) + '/' + numPages + '</span>'
      + '<span>Elkasaby Geotechnical &amp; Materials Testing System &nbsp;|&nbsp; ' + printDate + '</span>'
      + '</div>'
      + '</div>';
  }

  const reportHTML = '<!DOCTYPE html>\n<html><head><meta charset="UTF-8">'
    + '<title>Boring Log \u2014 ' + bhNo + '</title>'
    + '<style>'
    + '* { margin:0;padding:0;box-sizing:border-box; }'
    + 'body { font-family:Arial,sans-serif; font-size:9pt; background:white; color:#111; }'
    + '.log-page { width:100%; max-width:' + (DISPLAY_W + 20) + 'px; margin:0 auto; padding:10px 10px 6px; }'
    + '.page-break { page-break-after:always; break-after:page; border-bottom:2px dashed #94a3b8; margin-bottom:10px; padding-bottom:6px; }'
    + '.header-box { border:2px solid #1e3a5f; margin-bottom:5px; }'
    + '.header-title { background:#1e3a5f; color:white; text-align:center; padding:7px; font-size:13pt; font-weight:bold; letter-spacing:1px; }'
    + '.header-sub { background:#2d5a87; color:white; text-align:center; padding:3px; font-size:8.5pt; }'
    + '.info-grid { display:grid; grid-template-columns:1fr 1fr; border-top:1px solid #1e3a5f; }'
    + '.info-col { padding:5px 8px; }'
    + '.info-row { display:flex; gap:4px; margin-bottom:2px; font-size:8pt; }'
    + '.info-label { font-weight:bold; min-width:120px; color:#1e3a5f; }'
    + '.info-value { flex:1; }'
    + '.divider-v { border-left:1px solid #1e3a5f; }'
    + '.summary-row { display:flex; gap:8px; margin:4px 0 5px; flex-wrap:wrap; }'
    + '.sum-card { border:1px solid #e5e7eb; border-radius:5px; padding:3px 9px; font-size:7.5pt; background:#f8fafc; }'
    + '.sum-card b { color:#1e3a5f; }'
    + '.log-section { overflow:hidden; }'
    + '.footer { margin-top:5px; border-top:1px solid #1e3a5f; padding-top:3px; display:flex; justify-content:space-between; font-size:6.5pt; color:#374151; }'
    + '.page-cont-label { background:#1e3a5f; color:white; padding:5px 10px; font-size:8pt; font-weight:bold; margin-bottom:4px; border-radius:4px; }'
    + '@media print { body { -webkit-print-color-adjust:exact; print-color-adjust:exact; } .no-print { display:none !important; } }'
    + '</style>'
    + '</head><body>'
    + pagesHTML
    + '<div class="no-print" style="text-align:center;padding:12px;background:#f1f5f9;margin-top:8px;">'
    + '<button onclick="window.print()" style="background:linear-gradient(135deg,#1e3a5f,#2d5a87);color:white;padding:8px 24px;border:none;border-radius:8px;font-size:.9rem;font-weight:700;cursor:pointer;margin-left:8px;">🖨️ طباعة / Print</button>'
    + '</div>'
    + '</body></html>';

  const modal   = document.getElementById('blReportModal');
  const content = document.getElementById('blReportContent');
  modal.style.display = 'flex';
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:82vh;border:none;border-radius:0 0 12px 12px;';
  content.innerHTML = '';
  content.appendChild(iframe);
  iframe.srcdoc = reportHTML;
}

// ── سحب البيانات من التبويبات ─────────────────────────────────────
var blPulledData = {};

function blPullFromTabs() {
  var panel  = document.getElementById('blPullPanel');
  var status = document.getElementById('blPullStatus');
  var applyBtn = document.getElementById('blApplyBtn');
  var rowSel = document.getElementById('blPullRowSelector');
  panel.style.display = 'block';
  panel.scrollIntoView({ behavior:'smooth', block:'start' });

  var lines = [];
  var data  = {};

  // ── 1. Atterberg D4318 ────────────────────────────────────────────
  var llEl = document.getElementById('d4318_LL_val');
  var plEl = document.getElementById('d4318_PL_val');
  var piEl = document.getElementById('d4318_PI_val');
  var llV  = llEl ? llEl.textContent.trim() : '—';
  var plV  = plEl ? plEl.textContent.trim() : '—';
  var piV  = piEl ? piEl.textContent.trim() : '—';

  var llOK = llV !== '—' && llV !== '';
  var piOK = piV !== '—' && piV !== '';
  var plOK = plV !== '—' && plV !== '';

  if (llOK || piOK || plOK) {
    lines.push('<span style="color:#5b21b6;font-weight:700;">📐 D4318 — حدود أترابيرج:</span>');
    lines.push('&nbsp;&nbsp;• LL = <strong>' + llV + '</strong> %');
    lines.push('&nbsp;&nbsp;• PL = <strong>' + plV + '</strong> %');
    lines.push('&nbsp;&nbsp;• PI = <strong>' + piV + '</strong> %');
    data.ll = llOK ? llV : 'N.P';
    data.pl = plOK ? plV : 'N.P';
    data.pi = piOK ? piV : 'N.P';
  } else {
    lines.push('<span style="color:#9ca3af;">📐 D4318: لا توجد قيم محسوبة — اذهب لتبويب أتربيرج وأجر الحساب أولاً.</span>');
    data.ll = '';
    data.pl = '';
    data.pi = '';
  }

  // ── 2. محتوى المياه D2216 ─────────────────────────────────────────
  var wcEl = document.getElementById('d2216_result_avg');
  var wcV  = wcEl ? wcEl.textContent.trim() : '—';
  var wcOK = wcV !== '—' && wcV !== '' && wcV !== 'NaN%';

  if (wcOK) {
    lines.push('<span style="color:#0369a1;font-weight:700;">💧 D2216 — محتوى الرطوبة:</span>');
    lines.push('&nbsp;&nbsp;• WC (avg) = <strong>' + wcV + '</strong>');
    data.wc = parseFloat(wcV) || '';
  } else {
    lines.push('<span style="color:#9ca3af;">💧 D2216: لا توجد قيم محسوبة.</span>');
    data.wc = '';
  }

  // ── 3. تصنيف USCS ────────────────────────────────────────────────
  var uscsEl  = document.getElementById('sc_uscs_symbol');
  var uscs2El = document.getElementById('uscs_symbol');
  var uscsV   = '';
  if (uscsEl  && uscsEl.textContent.trim()  !== '—') uscsV = uscsEl.textContent.trim();
  if (!uscsV && uscs2El && uscs2El.textContent.trim() !== '—') uscsV = uscs2El.textContent.trim();

  var aashtoEl = document.getElementById('sc_aashto_group');
  var aashtoV  = aashtoEl ? aashtoEl.textContent.trim() : '—';
  var uscsDescEl = document.getElementById('uscs_description');
  var uscsDesc   = '';
  if (uscsDescEl && uscsDescEl.textContent.trim() !== '—') uscsDesc = uscsDescEl.textContent.trim();
  var finesEl = document.getElementById('uscs_passNo200');
  var finesV  = finesEl ? finesEl.textContent.trim() : '—';

  if (uscsV) {
    lines.push('<span style="color:#047857;font-weight:700;">🏷️ SoilClass — التصنيف:</span>');
    lines.push('&nbsp;&nbsp;• USCS = <strong>' + uscsV + '</strong>' + (uscsDesc ? ' — ' + uscsDesc : ''));
    if (aashtoV && aashtoV !== '—') lines.push('&nbsp;&nbsp;• AASHTO = <strong>' + aashtoV + '</strong>');
    if (finesV  && finesV  !== '—') lines.push('&nbsp;&nbsp;• مار من 200 = <strong>' + finesV + '</strong>');
    data.uscs   = uscsV;
    data.aashto = aashtoV !== '—' ? aashtoV : '';
    data.fines  = finesV  !== '—' ? finesV  : '';
    data.desc   = uscsDesc;
  } else {
    lines.push('<span style="color:#9ca3af;">🏷️ SoilClass: لا يوجد تصنيف محسوب.</span>');
    data.uscs   = '';
    data.aashto = '';
    data.fines  = '';
    data.desc   = '';
  }

  // ── 4. قيم D6913 الغربلة ─────────────────────────────────────────
  var cuEl = document.getElementById('uscs_Cu');
  var ccEl = document.getElementById('uscs_Cc');
  var cuV  = cuEl ? cuEl.textContent.trim() : '—';
  var ccV  = ccEl ? ccEl.textContent.trim() : '—';

  if ((cuV && cuV !== '—') || (ccV && ccV !== '—')) {
    lines.push('<span style="color:#92400e;font-weight:700;">⚖️ D6913 — معاملات التدرج:</span>');
    if (cuV !== '—') lines.push('&nbsp;&nbsp;• Cu = <strong>' + cuV + '</strong>');
    if (ccV !== '—') lines.push('&nbsp;&nbsp;• Cc = <strong>' + ccV + '</strong>');
    data.cu = cuV !== '—' ? cuV : '';
    data.cc = ccV !== '—' ? ccV : '';
  } else {
    data.cu = '';
    data.cc = '';
  }

  blPulledData = data;
  status.innerHTML = lines.join('<br>');

  var hasData = data.ll || data.wc || data.uscs || data.pi;
  applyBtn.style.display = hasData ? 'inline-block' : 'none';
  if (rowSel) rowSel.style.display = hasData ? 'block' : 'none';

  // تحديث قائمة الصفوف
  blUpdateRowSelector();

  if (!hasData) {
    status.innerHTML += '<br><br><span style="color:#dc2626;font-weight:700;">⚠️ لم يتم العثور على بيانات محسوبة في أي تبويب.</span>';
  } else {
    status.innerHTML += '<br><br><span style="color:#059669;font-weight:700;">✅ تم قراءة البيانات. اختر الصف ثم اضغط "تطبيق".</span>';
  }
}

// ── تطبيق البيانات المسحوبة على الصف المحدد ──────────────────────
function blApplyPulledData() {
  var tbody = document.getElementById('blLayersBody');
  var trs  = tbody.querySelectorAll('tr');
  if (!trs.length) {
    alert('أضف طبقة أولاً في الجدول ثم اضغط تطبيق.');
    return;
  }

  var sel = document.getElementById('blTargetRowSelect');
  var targetRow;
  if (sel && sel.value !== 'last') {
    var idx = parseInt(sel.value);
    targetRow = trs[idx] || trs[trs.length - 1];
  } else {
    targetRow = trs[trs.length - 1];
  }

  var inputs  = targetRow.querySelectorAll('input');
  var selects = targetRow.querySelectorAll('select');
  var d = blPulledData;

  if (d.uscs && selects[0]) {
    var uscsOpt = Array.from(selects[0].options).find(function(o){ return o.value === d.uscs; });
    if (uscsOpt) selects[0].value = d.uscs;
  }

  if (d.uscs && selects[1]) {
    var typeMap = {
      'SP':'Sand','SW':'Sand','SM':'Sand','SC':'Sand',
      'SP-SM':'Sand','SW-SM':'Sand','SC-SM':'Sand','SP-SC':'Sand','SW-SC':'Sand',
      'GW':'Gravel','GP':'Gravel','GM':'Gravel','GC':'Gravel',
      'GP-GM':'Gravel','GW-GM':'Gravel','GW-GC':'Gravel','GP-GC':'Gravel',
      'ML':'Silt','MH':'Silt',
      'CL':'Clay','CH':'Clay','CL-ML':'Clay',
      'OL':'Organic','OH':'Organic','Pt':'Organic',
      'ROCK':'Rock','FILL':'Fill'
    };
    var typeVal = typeMap[d.uscs] || '';
    if (typeVal) selects[1].value = typeVal;
  }

  if (d.desc && inputs[2]) inputs[2].value = d.desc;
  if (d.wc !== '' && inputs[4]) inputs[4].value = d.wc;
  if (d.ll && inputs[5]) inputs[5].value = d.ll;
  if (d.pi && inputs[6]) inputs[6].value = d.pi;

  document.getElementById('blPullPanel').style.display = 'none';

  var container = document.getElementById('blDrawingContainer');
  if (container && container.querySelector('svg')) blGenerate();

  showJSONToast('✅ تم تطبيق البيانات على الصف المحدد!', '#059669');
}

// ══ STORED CLASSIFICATION RESULTS ENGINE ══════════════════════════
// ══ END BORING LOG ENGINE ══

// ══ STORED CLASSIFICATION RESULTS ENGINE ══════════════════════════
var scStoredResults  = [];
var scResultCounter  = 0;

function scSaveCurrentResult() {
  var from  = parseFloat(document.getElementById('scDepthFrom').value);
  var to    = parseFloat(document.getElementById('scDepthTo').value);
  if (isNaN(from) || isNaN(to) || to <= from) {
    alert('❌ تحقق من قيم العمق: "إلى" يجب أن يكون أكبر من "من".');
    return;
  }

  var uscsEl   = document.getElementById('sc_uscs_symbol');
  var uscsV    = uscsEl ? uscsEl.textContent.trim() : '—';
  if (!uscsV || uscsV === '—') {
    alert('⚠️ لا يوجد تصنيف محسوب. احسب التصنيف أولاً ثم احفظ.');
    return;
  }

  var aashtoV  = (document.getElementById('sc_aashto_group') || {}).textContent || '—';
  var giV      = (document.getElementById('sc_aashto_gi')    || {}).textContent || '—';
  var llV      = (document.getElementById('sc_LL')           || {}).textContent || '—';
  var piV      = (document.getElementById('sc_PI')           || {}).textContent || '—';
  var finesV   = (document.getElementById('sc_fines')        || {}).textContent || '—';
  var descV    = (document.getElementById('sc_uscs_desc')    || {}).textContent || '';
  var wcEl     = document.getElementById('d2216_result_avg');
  var wcV      = wcEl ? wcEl.textContent.trim() : '—';
  if (!wcV || wcV === 'NaN%') wcV = '—';

  scResultCounter++;
  scStoredResults.push({
    id: scResultCounter,
    from: from, to: to,
    uscs: uscsV, aashto: aashtoV, gi: giV,
    ll: llV, pi: piV, wc: wcV, fines: finesV, desc: descV
  });
  scRenderStoredTable();
  showJSONToast('✅ تم حفظ نتيجة العمق ' + from + '–' + to + ' م', '#059669');
}

function scDeleteStoredResult(id) {
  scStoredResults = scStoredResults.filter(function(r) { return r.id !== id; });
  scRenderStoredTable();
}

function scClearAllResults() {
  if (!scStoredResults.length) return;
  if (!confirm('هل تريد مسح جميع نتائج التصنيف المحفوظة؟')) return;
  scStoredResults = [];
  scRenderStoredTable();
}

function scApplyToLog(id) {
  var r = scStoredResults.find(function(x) { return x.id === id; });
  if (!r) return;

  var tbody = document.getElementById('blLayersBody');
  var trs   = tbody.querySelectorAll('tr');
  var targetRow = null;

  // ابحث عن صف بنفس الأعماق
  trs.forEach(function(tr) {
    var inp = tr.querySelectorAll('input');
    if (!inp.length) return;
    var fv = parseFloat(inp[0].value);
    var tv = parseFloat(inp[1].value);
    if (Math.abs(fv - r.from) < 0.01 && Math.abs(tv - r.to) < 0.01) targetRow = tr;
  });

  if (!targetRow) {
    // أضف صف جديد بالأعماق المطلوبة
    blAddRow({ from: r.from, to: r.to });
    trs      = tbody.querySelectorAll('tr');
    targetRow = trs[trs.length - 1];
  }

  var inputs  = targetRow.querySelectorAll('input');
  var selects = targetRow.querySelectorAll('select');

  // USCS symbol → select[0]
  if (r.uscs && selects[0]) {
    var uscsOpt = Array.from(selects[0].options).find(function(o){ return o.value === r.uscs; });
    if (uscsOpt) selects[0].value = r.uscs;
  }
  // Soil type → select[1]
  if (r.uscs && selects[1]) {
    var typeMap = {
      'SP':'Sand','SW':'Sand','SM':'Sand','SC':'Sand','SP-SM':'Sand','SW-SM':'Sand','SC-SM':'Sand','SP-SC':'Sand','SW-SC':'Sand',
      'GW':'Gravel','GP':'Gravel','GM':'Gravel','GC':'Gravel','GP-GM':'Gravel','GW-GM':'Gravel','GW-GC':'Gravel','GP-GC':'Gravel',
      'ML':'Silt','MH':'Silt',
      'CL':'Clay','CH':'Clay','CL-ML':'Clay','OH':'Clay',
      'OL':'Organic','OH':'Organic','Pt':'Organic',
      'ROCK':'Rock','FILL':'Fill'
    };
    var tv = typeMap[r.uscs];
    if (tv && selects[1]) selects[1].value = tv;
  }
  // Description → inputs[2]
  if (r.desc && inputs[2]) inputs[2].value = r.desc;
  // WC → inputs[4]
  var wcNum = parseFloat(r.wc);
  if (!isNaN(wcNum) && inputs[4]) inputs[4].value = wcNum;
  // LL → inputs[5]
  if (r.ll && r.ll !== '—' && inputs[5]) inputs[5].value = r.ll;
  // PI → inputs[6]
  if (r.pi && r.pi !== '—' && inputs[6]) inputs[6].value = r.pi;

  // انتقل لتبويب اللوج
  switchTab('BoringLog');
  showJSONToast('✅ تم تطبيق عمق ' + r.from + '–' + r.to + ' م على اللوج', '#1d4ed8');
}

function scRenderStoredTable() {
  var inner = document.getElementById('scStoredTableInner');
  if (!inner) return;

  if (!scStoredResults.length) {
    inner.innerHTML = '<p style="text-align:center;color:#9ca3af;padding:20px;font-size:.82rem;">لا توجد نتائج محفوظة — احسب التصنيف واضغط <strong style="color:#059669;">💾 حفظ نتيجة هذا العمق</strong></p>';
    return;
  }

  var th = function(t) {
    return '<th style="padding:8px 6px;border:1px solid rgba(255,255,255,0.15);text-align:center;white-space:nowrap;font-size:.74rem;">' + t + '</th>';
  };
  var td = function(t, extra) {
    return '<td style="padding:6px 5px;border:1px solid #e5e7eb;text-align:center;' + (extra||'') + '">' + t + '</td>';
  };

  var html = '<div style="overflow-x:auto;">'
    + '<table style="width:100%;border-collapse:collapse;font-size:.78rem;">'
    + '<thead><tr style="background:linear-gradient(135deg,#065f46,#059669);color:white;">'
    + th('#') + th('من (م)') + th('إلى (م)') + th('USCS') + th('AASHTO')
    + th('GI') + th('LL %') + th('PI %') + th('WC %') + th('% فاينز')
    + th('وصف الطبقة') + th('تطبيق على اللوج') + th('حذف')
    + '</tr></thead><tbody>';

  scStoredResults.forEach(function(r, i) {
    var bg = i % 2 === 0 ? '#ffffff' : '#f0fdf4';
    html += '<tr style="background:' + bg + ';">';
    html += td('<span style="font-weight:700;color:#6b7280;">' + r.id + '</span>');
    html += td('<strong>' + r.from + '</strong>');
    html += td('<strong>' + r.to  + '</strong>');
    html += td('<span style="background:#dbeafe;color:#1d4ed8;font-weight:700;padding:2px 8px;border-radius:6px;font-size:.8rem;">' + r.uscs + '</span>');
    html += td('<span style="background:#dcfce7;color:#166534;font-weight:700;padding:2px 8px;border-radius:6px;font-size:.76rem;">' + r.aashto + '</span>');
    html += td(r.gi);
    html += td(r.ll !== '—' ? '<span style="color:#c2410c;font-weight:600;">' + r.ll + '</span>' : '—');
    html += td(r.pi !== '—' ? '<span style="color:#7c3aed;font-weight:600;">' + r.pi + '</span>' : '—');
    html += td(r.wc !== '—' ? '<span style="color:#0369a1;font-weight:600;">' + r.wc + '</span>' : '—');
    html += td(r.fines !== '—' ? r.fines : '—');
    html += '<td style="padding:6px 8px;border:1px solid #e5e7eb;font-size:.72rem;color:#374151;max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="' + r.desc + '">' + (r.desc || '—') + '</td>';
    html += '<td style="padding:6px 5px;border:1px solid #e5e7eb;text-align:center;">'
      + '<button onclick="scApplyToLog(' + r.id + ')" style="background:linear-gradient(135deg,#2563eb,#1d4ed8);color:white;border:none;border-radius:6px;padding:5px 12px;cursor:pointer;font-size:.75rem;font-weight:700;font-family:inherit;white-space:nowrap;">🔗 تطبيق</button>'
      + '</td>';
    html += '<td style="padding:6px 5px;border:1px solid #e5e7eb;text-align:center;">'
      + '<button onclick="scDeleteStoredResult(' + r.id + ')" style="background:#fee2e2;color:#dc2626;border:none;border-radius:6px;padding:5px 10px;cursor:pointer;font-size:.8rem;font-weight:700;font-family:inherit;">✕</button>'
      + '</td>';
    html += '</tr>';
  });

  html += '</tbody></table></div>';
  html += '<div style="padding:8px 12px;background:#f0fdf4;font-size:.7rem;color:#166534;border-top:1px solid #bbf7d0;">'
    + '💡 اضغط <strong>🔗 تطبيق</strong> لأي عمق لنقل نتائجه مباشرة إلى سجل الجسة (BoringLog) — إن لم يوجد الصف سيُضاف تلقائياً.'
    + '</div>';
  inner.innerHTML = html;
}
// ══ END STORED CLASSIFICATION RESULTS ENGINE ══════════════════

// ══ BEARING CAPACITY FROM SPT — MEYERHOF ══════════════════════════
function blCalcBearingCapacity() {
  var rows   = blGetRows();
  if (!rows.length) { alert('أضف طبقات الجسة أولاً'); return; }

  var Df    = parseFloat(document.getElementById('bc_Df').value)  || 1.5;
  var B     = parseFloat(document.getElementById('bc_B').value)   || 1.5;
  var gwl   = parseFloat(document.getElementById('bc_gwl').value);
  var shape = (document.getElementById('bc_shape') || {}).value   || 'square';
  if (isNaN(gwl)) gwl = 99;

  // Ground water correction factor Fw
  // If GWL >= Df + B → Fw = 1.0 (no effect)
  // If GWL <= Df    → Fw = 0.5 (fully submerged)
  // Interpolate linearly
  var Fw;
  if (gwl >= Df + B)      Fw = 1.0;
  else if (gwl <= Df)     Fw = 0.5;
  else                    Fw = 0.5 + 0.5 * (gwl - Df) / B;
  Fw = Math.round(Fw * 100) / 100;

  // Shape factor for Nc (cohesive)
  // Strip Nc=5.14, Square/Circle Nc=6.14, Rectangular interpolated
  var Nc;
  if (shape === 'strip')                       Nc = 5.14;
  else if (shape === 'square')                 Nc = 6.14;
  else /* rect: approximate intermediate */   Nc = 5.14 + 1.0 * Math.min(1, B / Math.max(B, 1)); // simplification

  // Meyerhof granular allowable (settlement ≤25mm)
  function qa_granular(N) {
    if (N === null || isNaN(N)) return null;
    var qa;
    if (B <= 1.2) {
      qa = 12 * N * Fw;
    } else {
      var term = (B + 0.3) / B;
      qa = 8 * N * term * term * Fw;
    }
    return Math.round(qa);
  }

  // Meyerhof cohesive allowable
  // Su = 6.25 × N (kPa) — Terzaghi & Peck
  // q_ult = Su × Nc  (general shear)
  // q_a = q_ult / FS   (FS = 3)
  function qa_cohesive(N) {
    if (N === null || isNaN(N)) return null;
    var Su   = 6.25 * N;
    var qult = Su * Nc;
    return Math.round(qult / 3);
  }

  // Density / consistency label from N
  function densityLabel(N, granular) {
    if (N === null || isNaN(N)) return '—';
    if (granular) {
      if (N < 4)  return '<span style="color:#166534;background:#dcfce7;padding:1px 6px;border-radius:4px;font-size:.72rem;">Very Loose</span>';
      if (N < 10) return '<span style="color:#14532d;background:#bbf7d0;padding:1px 6px;border-radius:4px;font-size:.72rem;">Loose</span>';
      if (N < 30) return '<span style="color:#713f12;background:#fef08a;padding:1px 6px;border-radius:4px;font-size:.72rem;">Medium Dense</span>';
      if (N < 50) return '<span style="color:#c2410c;background:#ffedd5;padding:1px 6px;border-radius:4px;font-size:.72rem;">Dense</span>';
      return          '<span style="color:#991b1b;background:#fee2e2;padding:1px 6px;border-radius:4px;font-size:.72rem;">Very Dense</span>';
    } else {
      if (N < 2)  return '<span style="color:#166534;background:#dcfce7;padding:1px 6px;border-radius:4px;font-size:.72rem;">Very Soft</span>';
      if (N < 4)  return '<span style="color:#14532d;background:#bbf7d0;padding:1px 6px;border-radius:4px;font-size:.72rem;">Soft</span>';
      if (N < 8)  return '<span style="color:#713f12;background:#fef08a;padding:1px 6px;border-radius:4px;font-size:.72rem;">Medium Stiff</span>';
      if (N < 15) return '<span style="color:#c2410c;background:#ffedd5;padding:1px 6px;border-radius:4px;font-size:.72rem;">Stiff</span>';
      if (N < 30) return '<span style="color:#991b1b;background:#fee2e2;padding:1px 6px;border-radius:4px;font-size:.72rem;">Very Stiff</span>';
      return          '<span style="color:#7c2d12;background:#fecaca;padding:1px 6px;border-radius:4px;font-size:.72rem;">Hard</span>';
    }
  }

  // Color coding for qa
  function qaColor(qa) {
    if (qa === null) return '#94a3b8';
    if (qa < 50)  return '#dc2626';
    if (qa < 100) return '#ea580c';
    if (qa < 200) return '#d97706';
    if (qa < 300) return '#16a34a';
    return               '#0f766e';
  }

  // Build table
  var th = function(t, w) {
    return '<th style="padding:8px 6px;border:1px solid rgba(255,255,255,.15);text-align:center;white-space:nowrap;font-size:.74rem;' + (w ? 'min-width:' + w + 'px;' : '') + '">' + t + '</th>';
  };
  var td = function(t, extra) {
    return '<td style="padding:6px 5px;border:1px solid #e5e7eb;text-align:center;font-size:.78rem;' + (extra||'') + '">' + (t === null || t === undefined || t === '' ? '—' : t) + '</td>';
  };

  var html = '<div style="overflow-x:auto;">'
    + '<div style="padding:8px 12px;background:#1e3a5f;color:white;border-radius:8px 8px 0 0;font-size:.78rem;font-weight:700;display:flex;flex-wrap:wrap;gap:12px;align-items:center;">'
    + '<span>🏗️ نتائج قدرة التحمل التقديرية</span>'
    + '<span style="background:rgba(255,255,255,.15);padding:2px 10px;border-radius:6px;">Df = ' + Df + ' م</span>'
    + '<span style="background:rgba(255,255,255,.15);padding:2px 10px;border-radius:6px;">B = ' + B + ' م</span>'
    + '<span style="background:rgba(255,255,255,.15);padding:2px 10px;border-radius:6px;">Shape: ' + shape + '</span>'
    + '<span style="background:rgba(255,255,255,.15);padding:2px 10px;border-radius:6px;">GWL = ' + (gwl >= 99 ? 'NF' : gwl + ' م') + '</span>'
    + '<span style="background:rgba(255,255,255,.15);padding:2px 10px;border-radius:6px;">Fw = ' + Fw + '</span>'
    + '</div>'
    + '<table style="width:100%;border-collapse:collapse;">'
    + '<thead><tr style="background:linear-gradient(135deg,#854d0e,#a16207);color:white;">'
    + th('#') + th('من (م)', 55) + th('إلى (م)', 55)
    + th('USCS', 55) + th('نوع', 70) + th('SPT (N)', 65) + th('N60', 55)
    + th('Density / Consistency', 130)
    + th('S<sub>u</sub> (kPa)<br><small>clay/silt</small>', 75)
    + th('φ° (avg)<br><small>sand/gravel</small>', 80)
    + th('q<sub>allow</sub> (kPa)<br><small style="font-weight:400;">Meyerhof</small>', 90)
    + th('تصنيف قدرة التحمل', 120)
    + '</tr></thead><tbody>';

  var rowCount = 0;
  rows.forEach(function(r, idx) {
    var bg = idx % 2 === 0 ? '#ffffff' : '#fffbeb';
    var cohesive  = ['Clay','Silt','Organic'].indexOf(r.type) >= 0;
    var granular  = ['Sand','Gravel','Rock'].indexOf(r.type)  >= 0;
    var N  = r.spt;
    var n60 = r.n60;
    var qa = null;
    var suVal = null;
    var phiVal = null;

    if (N !== null && !isNaN(N)) {
      if (granular)  qa = qa_granular(N);
      else           qa = qa_cohesive(N);
      if (cohesive)  suVal  = Math.round(6.25 * N);
      if (granular) {
        var phiObj = blCalcPhi(N, r.type);
        if (phiObj) phiVal = phiObj.avg + '°';
      }
    }

    var qaQual = '—';
    if (qa !== null) {
      if (qa < 50)  qaQual = '<span style="color:#dc2626;font-weight:700;">ضعيفة جداً</span>';
      else if (qa < 100) qaQual = '<span style="color:#ea580c;font-weight:700;">ضعيفة</span>';
      else if (qa < 200) qaQual = '<span style="color:#d97706;font-weight:700;">متوسطة</span>';
      else if (qa < 300) qaQual = '<span style="color:#16a34a;font-weight:700;">جيدة</span>';
      else               qaQual = '<span style="color:#0f766e;font-weight:700;">ممتازة</span>';
    }

    html += '<tr style="background:' + bg + ';">';
    html += td(idx + 1);
    html += td('<strong>' + r.from + '</strong>');
    html += td('<strong>' + r.to   + '</strong>');
    html += td(r.uscs  ? '<span style="background:#dbeafe;color:#1d4ed8;font-weight:700;padding:1px 7px;border-radius:5px;">' + r.uscs + '</span>' : '—');
    html += td(r.type  || '—');
    html += td(N !== null ? '<strong style="color:#c2410c;">' + N + '</strong>' : '—');
    html += td(n60 !== null && !isNaN(n60) ? n60 : '—');
    html += '<td style="padding:6px 5px;border:1px solid #e5e7eb;text-align:center;font-size:.76rem;">' + densityLabel(N, granular) + '</td>';
    html += td(suVal  !== null ? '<span style="color:#7c3aed;font-weight:700;">' + suVal  + '</span>' : (cohesive ? '—' : 'N/A'));
    html += td(phiVal !== null ? '<span style="color:#0f766e;font-weight:700;">' + phiVal + '</span>' : (granular ? '—' : 'N/A'));
    html += td(qa !== null
      ? '<span style="background:' + (qa < 100 ? '#fee2e2' : qa < 200 ? '#fef9c3' : '#dcfce7') + ';color:' + qaColor(qa) + ';font-weight:800;font-size:.85rem;padding:2px 10px;border-radius:7px;">' + qa + '</span>'
      : '—');
    html += '<td style="padding:6px 8px;border:1px solid #e5e7eb;text-align:center;">' + qaQual + '</td>';
    html += '</tr>';
    rowCount++;
  });

  html += '</tbody></table>';

  // Summary bar: min qa
  var qaVals = rows.map(function(r) {
    var cohesive = ['Clay','Silt','Organic'].indexOf(r.type) >= 0;
    var granular = ['Sand','Gravel','Rock'].indexOf(r.type)  >= 0;
    var N = r.spt;
    if (N === null || isNaN(N)) return null;
    if (granular) return qa_granular(N);
    return qa_cohesive(N);
  }).filter(function(v) { return v !== null; });

  var minQa  = qaVals.length ? Math.min.apply(null, qaVals) : null;
  var maxQa  = qaVals.length ? Math.max.apply(null, qaVals) : null;
  var avgQa  = qaVals.length ? Math.round(qaVals.reduce(function(a,b){return a+b;},0)/qaVals.length) : null;

  html += '<div style="display:flex;gap:10px;flex-wrap:wrap;padding:8px 12px;background:#fefce8;border-top:2px solid #fcd34d;">'
    + '<span style="font-size:.78rem;font-weight:700;color:#92400e;">ملخص قدرة التحمل:</span>'
    + (minQa !== null ? '<span style="background:#fee2e2;color:#991b1b;font-weight:700;padding:3px 10px;border-radius:6px;font-size:.78rem;">الأدنى: ' + minQa + ' kPa</span>' : '')
    + (avgQa !== null ? '<span style="background:#fef9c3;color:#713f12;font-weight:700;padding:3px 10px;border-radius:6px;font-size:.78rem;">المتوسط: ' + avgQa + ' kPa</span>' : '')
    + (maxQa !== null ? '<span style="background:#dcfce7;color:#14532d;font-weight:700;padding:3px 10px;border-radius:6px;font-size:.78rem;">الأعلى: ' + maxQa + ' kPa</span>' : '')
    + '<span style="font-size:.7rem;color:#92400e;font-style:italic;">⚠️ استنادًا لـ Meyerhof (1956) · هبوط ≤ 25mm · للتصميم الأولي فقط</span>'
    + '</div>'
    + '</div>';

  var el = document.getElementById('blBCResults');
  el.innerHTML = html;
  el.style.display = 'block';
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  showJSONToast('✅ تم حساب قدرة التحمل لـ ' + rowCount + ' طبقة (Meyerhof)', '#854d0e');
}
// ══ END BEARING CAPACITY ══════════════════════════════════════════

// ╔══════════════════════════════════════════════════════════════════╗
// ║   MULTI-BH SPT COMPARISON MODULE                                ║
// ║   مقارنة جسات متعددة — SPT Profiles on One Chart               ║
// ╚══════════════════════════════════════════════════════════════════╝

