/* Multi-borehole comparison */
(function() {

  // ── Palette: up to 8 boreholes ──────────────────────────────────
  var MBH_COLORS = [
    { stroke:'#1d4ed8', fill:'#3b82f6', light:'#dbeafe', name:'أزرق'    },
    { stroke:'#dc2626', fill:'#ef4444', light:'#fee2e2', name:'أحمر'    },
    { stroke:'#16a34a', fill:'#22c55e', light:'#dcfce7', name:'أخضر'    },
    { stroke:'#d97706', fill:'#f59e0b', light:'#fef3c7', name:'برتقالي' },
    { stroke:'#7c3aed', fill:'#a855f7', light:'#f3e8ff', name:'بنفسجي' },
    { stroke:'#0e7490', fill:'#06b6d4', light:'#cffafe', name:'تركوازي'},
    { stroke:'#be185d', fill:'#ec4899', light:'#fce7f3', name:'وردي'   },
    { stroke:'#374151', fill:'#6b7280', light:'#f3f4f6', name:'رمادي'  },
  ];

  // Internal store of boreholes
  var mbhBoreholes = [];
  var mbhNextId    = 1;

  // ── Init: add 2 default boreholes if empty ──────────────────────
  window.mbhInitIfEmpty = function() {
    if (mbhBoreholes.length === 0) {
      mbhAddBH();
      mbhAddBH();
    }
  };

  // ── Add a new borehole card ──────────────────────────────────────
  window.mbhAddBH = function() {
    if (mbhBoreholes.length >= 8) {
      showJSONToast('⚠️ الحد الأقصى 8 جسات في المقارنة', '#c2410c');
      return;
    }
    var id  = mbhNextId++;
    var col = MBH_COLORS[(id - 1) % MBH_COLORS.length];
    mbhBoreholes.push({ id: id, color: col, name: 'BH-0' + id, layers: [] });
    mbhRebuildCards();
    showJSONToast('✅ تمت إضافة الجسة BH-0' + id, '#1d4ed8');
  };

  // ── Remove a borehole ───────────────────────────────────────────
  window.mbhRemoveBH = function(id) {
    mbhBoreholes = mbhBoreholes.filter(function(b){ return b.id !== id; });
    mbhRebuildCards();
    // clear chart
    var c = document.getElementById('mbhDrawingContainer');
    var svg = document.getElementById('mbhSVG');
    var msg = document.getElementById('mbhEmptyMsg');
    if (svg)  { svg.innerHTML = ''; svg.style.display = 'none'; }
    if (msg)  { msg.style.display = 'flex'; }
    document.getElementById('mbhStatsSection').style.display = 'none';
  };

  // ── Rebuild card UI from mbhBoreholes array ──────────────────────
  function mbhRebuildCards() {
    var wrap = document.getElementById('mbhBHCards');
    if (!wrap) return;
    wrap.innerHTML = '';
    mbhBoreholes.forEach(function(bh) {
      wrap.innerHTML += mbhCardHTML(bh);
    });
    // Restore layer rows
    mbhBoreholes.forEach(function(bh) {
      bh.layers.forEach(function(layer, idx) {
        mbhSetLayerValues(bh.id, idx, layer);
      });
    });
  }

  function mbhCardHTML(bh) {
    var col = bh.color;
    var html = '<div id="mbhCard_' + bh.id + '" style="background:white;border:2px solid ' + col.stroke + ';border-radius:12px;padding:14px;box-shadow:0 2px 8px rgba(0,0,0,.07);">'
      + '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">'
        + '<div style="display:flex;align-items:center;gap:8px;">'
          + '<div style="width:14px;height:14px;border-radius:50%;background:' + col.fill + ';box-shadow:0 0 0 3px ' + col.light + ';flex-shrink:0;"></div>'
          + '<input id="mbhName_' + bh.id + '" type="text" value="' + bh.name + '" placeholder="BH-01" '
            + 'style="font-size:.82rem;font-weight:700;color:#1e3a8a;border:1.5px solid #93c5fd;border-radius:6px;padding:3px 8px;font-family:inherit;width:90px;">'
          + '<span style="font-size:.68rem;color:' + col.stroke + ';background:' + col.light + ';padding:2px 8px;border-radius:10px;font-weight:700;">' + col.name + '</span>'
        + '</div>'
        + '<div style="display:flex;gap:6px;">'
          + '<button onclick="mbhAddLayer(' + bh.id + ')" style="background:' + col.fill + ';color:white;border:none;border-radius:6px;padding:3px 10px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:inherit;">+ طبقة</button>'
          + '<button onclick="mbhRemoveBH(' + bh.id + ')" style="background:#fee2e2;color:#dc2626;border:1px solid #fca5a5;border-radius:6px;padding:3px 8px;font-size:.72rem;font-weight:700;cursor:pointer;font-family:inherit;">✕</button>'
        + '</div>'
      + '</div>'
      // Layer table header
      + '<div style="overflow-x:auto;">'
      + '<table style="width:100%;border-collapse:collapse;font-size:.76rem;" id="mbhTable_' + bh.id + '">'
      + '<thead><tr style="background:' + col.stroke + ';color:white;">'
        + '<th style="padding:5px 6px;text-align:center;border:1px solid rgba(255,255,255,.2);min-width:60px;">من (م)</th>'
        + '<th style="padding:5px 6px;text-align:center;border:1px solid rgba(255,255,255,.2);min-width:60px;">إلى (م)</th>'
        + '<th style="padding:5px 6px;text-align:center;border:1px solid rgba(255,255,255,.2);min-width:55px;">SPT N</th>'
        + '<th style="padding:5px 6px;text-align:center;border:1px solid rgba(255,255,255,.2);min-width:80px;">نوع التربة</th>'
        + '<th style="padding:5px 6px;text-align:center;border:1px solid rgba(255,255,255,.2);min-width:30px;"></th>'
      + '</tr></thead>'
      + '<tbody id="mbhLayers_' + bh.id + '">'
      + '</tbody>'
      + '</table>'
      + '</div>'
      + '<div style="margin-top:6px;font-size:.68rem;color:#6b7280;">💡 أدخل طبقات الجسة مع قراءات SPT</div>'
    + '</div>';
    return html;
  }

  // ── Add a layer row to a borehole ──────────────────────────────
  window.mbhAddLayer = function(bhId) {
    var tbody = document.getElementById('mbhLayers_' + bhId);
    if (!tbody) return;
    var bh    = mbhBoreholes.find(function(b){ return b.id === bhId; });
    var idx   = tbody.querySelectorAll('tr').length;
    var prevTo = idx > 0 ? (parseFloat(tbody.querySelectorAll('tr')[idx-1].querySelector('input[data-f="to"]').value) || 0) : 0;
    var tr = document.createElement('tr');
    tr.style.background = (idx % 2 === 0) ? '#ffffff' : '#f9fafb';
    tr.innerHTML = ''
      + '<td style="border:1px solid #e5e7eb;padding:3px 4px;">'
        + '<input data-bh="' + bhId + '" data-idx="' + idx + '" data-f="from" type="number" step="0.5" min="0" value="' + prevTo + '" '
        + 'style="width:100%;border:1px solid #d1d5db;border-radius:5px;padding:3px 4px;font-size:.76rem;text-align:center;font-family:inherit;">'
      + '</td>'
      + '<td style="border:1px solid #e5e7eb;padding:3px 4px;">'
        + '<input data-bh="' + bhId + '" data-idx="' + idx + '" data-f="to" type="number" step="0.5" min="0" value="' + (prevTo + 1.5) + '" '
        + 'style="width:100%;border:1px solid #d1d5db;border-radius:5px;padding:3px 4px;font-size:.76rem;text-align:center;font-family:inherit;">'
      + '</td>'
      + '<td style="border:1px solid #e5e7eb;padding:3px 4px;">'
        + '<input data-bh="' + bhId + '" data-idx="' + idx + '" data-f="spt" type="number" step="1" min="0" max="200" placeholder="N" '
        + 'style="width:100%;border:1px solid #d1d5db;border-radius:5px;padding:3px 4px;font-size:.76rem;text-align:center;font-family:inherit;">'
      + '</td>'
      + '<td style="border:1px solid #e5e7eb;padding:3px 4px;">'
        + '<select data-bh="' + bhId + '" data-idx="' + idx + '" data-f="type" '
        + 'style="width:100%;border:1px solid #d1d5db;border-radius:5px;padding:3px 2px;font-size:.72rem;font-family:inherit;background:white;">'
          + '<option>Sand</option><option>Clay</option><option>Silt</option>'
          + '<option>Gravel</option><option>Rock</option><option>Fill</option>'
        + '</select>'
      + '</td>'
      + '<td style="border:1px solid #e5e7eb;padding:3px 4px;text-align:center;">'
        + '<button onclick="mbhRemoveLayer(this)" style="background:#fee2e2;color:#dc2626;border:none;border-radius:4px;padding:2px 6px;font-size:.7rem;cursor:pointer;font-family:inherit;">✕</button>'
      + '</td>';
    tbody.appendChild(tr);
  };

  window.mbhRemoveLayer = function(btn) {
    var tr = btn.closest('tr');
    tr.parentNode.removeChild(tr);
  };

  function mbhSetLayerValues(bhId, idx, layer) {
    var tbody = document.getElementById('mbhLayers_' + bhId);
    if (!tbody) return;
    var tr = tbody.querySelectorAll('tr')[idx];
    if (!tr) return;
    var fromI  = tr.querySelector('[data-f="from"]');
    var toI    = tr.querySelector('[data-f="to"]');
    var sptI   = tr.querySelector('[data-f="spt"]');
    var typeS  = tr.querySelector('[data-f="type"]');
    if (fromI) fromI.value = layer.from || 0;
    if (toI)   toI.value   = layer.to   || 0;
    if (sptI)  sptI.value  = layer.spt  !== undefined ? layer.spt : '';
    if (typeS) typeS.value = layer.type || 'Sand';
  }

  // ── Read current data from the cards ───────────────────────────
  function mbhReadAll() {
    return mbhBoreholes.map(function(bh) {
      var nameEl  = document.getElementById('mbhName_' + bh.id);
      var name    = nameEl ? nameEl.value || ('BH-' + bh.id) : ('BH-' + bh.id);
      var tbody   = document.getElementById('mbhLayers_' + bh.id);
      var layers  = [];
      if (tbody) {
        tbody.querySelectorAll('tr').forEach(function(tr) {
          var fromV  = parseFloat((tr.querySelector('[data-f="from"]') || {}).value);
          var toV    = parseFloat((tr.querySelector('[data-f="to"]') || {}).value);
          var sptV   = (tr.querySelector('[data-f="spt"]') || {}).value;
          var typeV  = (tr.querySelector('[data-f="type"]') || {}).value || 'Sand';
          if (!isNaN(fromV) && !isNaN(toV)) {
            layers.push({
              from: fromV,
              to:   toV,
              spt:  sptV !== '' && sptV !== undefined ? parseFloat(sptV) : null,
              type: typeV,
            });
          }
        });
      }
      return { id: bh.id, name: name, color: bh.color, layers: layers };
    });
  }

  // ── Import current BL data as first borehole ───────────────────
  window.mbhImportFromBL = function() {
    if (typeof blGetRows !== 'function') {
      showJSONToast('⚠️ افتح سجل الجسة أولاً وأدخل البيانات', '#c2410c');
      return;
    }
    var blRows = blGetRows();
    if (!blRows.length) {
      showJSONToast('⚠️ لا توجد طبقات في سجل الجسة الحالي', '#c2410c');
      return;
    }
    var bhNameEl = document.getElementById('bl_bhNo');
    var bhName   = bhNameEl ? (bhNameEl.value || 'BH-import') : 'BH-import';

    // Add new borehole slot
    var id  = mbhNextId++;
    var col = MBH_COLORS[(mbhBoreholes.length) % MBH_COLORS.length];
    mbhBoreholes.push({ id: id, color: col, name: bhName, layers: [] });
    mbhRebuildCards();

    // Set name
    var nameEl = document.getElementById('mbhName_' + id);
    if (nameEl) nameEl.value = bhName;

    // Add rows
    blRows.forEach(function(r) {
      mbhAddLayer(id);
      var tbody = document.getElementById('mbhLayers_' + id);
      if (!tbody) return;
      var trs = tbody.querySelectorAll('tr');
      var tr  = trs[trs.length - 1];
      if (!tr) return;
      var fromI = tr.querySelector('[data-f="from"]');
      var toI   = tr.querySelector('[data-f="to"]');
      var sptI  = tr.querySelector('[data-f="spt"]');
      var typeS = tr.querySelector('[data-f="type"]');
      if (fromI) fromI.value = r.from;
      if (toI)   toI.value   = r.to;
      if (sptI)  sptI.value  = r.spt !== null ? r.spt : '';
      if (typeS) typeS.value = r.soilType || 'Sand';
    });

    showJSONToast('✅ تم استيراد ' + blRows.length + ' طبقة من سجل الجسة كـ ' + bhName, '#1d4ed8');
  };

  // ── Demo data ──────────────────────────────────────────────────
  window.mbhLoadDemo = function() {
    mbhBoreholes = [];
    mbhNextId    = 1;
    document.getElementById('mbhBHCards').innerHTML = '';

    var demoData = [
      { name: 'BH-01', layers: [
        {from:0,  to:1.5, spt:5,  type:'Fill'},
        {from:1.5,to:3,   spt:8,  type:'Sand'},
        {from:3,  to:5,   spt:12, type:'Sand'},
        {from:5,  to:7.5, spt:18, type:'Clay'},
        {from:7.5,to:10,  spt:25, type:'Sand'},
        {from:10, to:13,  spt:38, type:'Gravel'},
        {from:13, to:15,  spt:50, type:'Rock'},
      ]},
      { name: 'BH-02', layers: [
        {from:0,  to:1.5, spt:4,  type:'Fill'},
        {from:1.5,to:3,   spt:6,  type:'Clay'},
        {from:3,  to:5,   spt:10, type:'Clay'},
        {from:5,  to:7,   spt:14, type:'Silt'},
        {from:7,  to:10,  spt:22, type:'Sand'},
        {from:10, to:12,  spt:31, type:'Sand'},
        {from:12, to:15,  spt:45, type:'Gravel'},
      ]},
      { name: 'BH-03', layers: [
        {from:0,  to:2,   spt:7,  type:'Sand'},
        {from:2,  to:4,   spt:11, type:'Sand'},
        {from:4,  to:6,   spt:9,  type:'Silt'},
        {from:6,  to:8,   spt:16, type:'Clay'},
        {from:8,  to:11,  spt:28, type:'Sand'},
        {from:11, to:14,  spt:42, type:'Gravel'},
        {from:14, to:15,  spt:55, type:'Rock'},
      ]},
    ];

    demoData.forEach(function(d) {
      var id  = mbhNextId++;
      var col = MBH_COLORS[(id-1) % MBH_COLORS.length];
      mbhBoreholes.push({ id: id, color: col, name: d.name, layers: [] });
    });
    mbhRebuildCards();

    demoData.forEach(function(d, di) {
      var bh = mbhBoreholes[di];
      d.layers.forEach(function(layer) {
        mbhAddLayer(bh.id);
        var tbody = document.getElementById('mbhLayers_' + bh.id);
        if (!tbody) return;
        var trs = tbody.querySelectorAll('tr');
        var tr  = trs[trs.length - 1];
        if (!tr) return;
        var fromI = tr.querySelector('[data-f="from"]');
        var toI   = tr.querySelector('[data-f="to"]');
        var sptI  = tr.querySelector('[data-f="spt"]');
        var typeS = tr.querySelector('[data-f="type"]');
        if (fromI) fromI.value = layer.from;
        if (toI)   toI.value   = layer.to;
        if (sptI)  sptI.value  = layer.spt;
        if (typeS) typeS.value = layer.type;
      });
      var nameEl = document.getElementById('mbhName_' + bh.id);
      if (nameEl) nameEl.value = d.name;
    });

    showJSONToast('✅ تم تحميل 3 جسات تجريبية — اضغط "رسم المقارنة"', '#059669');
  };

  // ── Reset all ──────────────────────────────────────────────────
  window.mbhReset = function() {
    if (!confirm('هل تريد مسح جميع الجسات؟')) return;
    mbhBoreholes = [];
    mbhNextId    = 1;
    document.getElementById('mbhBHCards').innerHTML = '';
    var svg = document.getElementById('mbhSVG');
    var msg = document.getElementById('mbhEmptyMsg');
    if (svg) { svg.innerHTML = ''; svg.style.display = 'none'; }
    if (msg) msg.style.display = 'flex';
    document.getElementById('mbhStatsSection').style.display = 'none';
    showJSONToast('🔄 تم مسح جميع الجسات', '#6b7280');
  };

  // ╔══════════════════════════════════════════════════════════════╗
  // ║   RENDER — Main Drawing Function                             ║
  // ╚══════════════════════════════════════════════════════════════╝
  window.mbhRender = function() {
    var data      = mbhReadAll().filter(function(bh){ return bh.layers.length > 0; });
    if (!data.length) { showJSONToast('⚠️ أضف جسة واحدة على الأقل مع طبقاتها', '#c2410c'); return; }

    var scale     = parseInt(document.getElementById('mbh_scale').value)   || 55;
    var sptMax    = parseInt(document.getElementById('mbh_sptMax').value)   || 60;
    var maxDepth  = parseInt(document.getElementById('mbh_depth').value)    || 20;
    var showN60   = document.getElementById('mbh_valType').value === 'n60';
    var showZones = document.getElementById('mbh_showZones').checked;
    var showProf  = document.getElementById('mbh_showProfile').checked;

    // Get the value (SPT or N60) for a layer
    function getVal(layer) {
      var n = layer.spt;
      if (n === null || isNaN(n)) return null;
      if (!showN60) return n;
      // N60 = N × (Er / 60) — ASTM standard energy-ratio correction
      var erEl = document.getElementById('mbh_hammerEr');
      var er   = erEl ? (parseFloat(erEl.value) || 60) : 60;
      return Math.round(parseFloat(n) * (er / 60) * 10) / 10;
    }

    // ── Layout constants ────────────────────────────────────────
    var marginTop    = 100;
    var marginBottom = 40;
    var marginLeft   = 20;
    var marginRight  = 30;

    var depthColW    = 48;      // depth axis on the left
    var bhColW       = 200;     // each BH column: SPT plot width
    var bhGap        = 40;      // gap between BH columns
    var legendH      = 90;

    var totalW = marginLeft + depthColW + data.length * (bhColW + bhGap) + marginRight;
    var chartH = maxDepth * scale;
    var totalH = marginTop + chartH + marginBottom + legendH;

    // Density zone definitions
    var zones = [
      { from:0,  to:4,  fill:'#f0fff4', label:'V.Loose/V.Soft', title:'0–4' },
      { from:4,  to:10, fill:'#dcfce7', label:'Loose/Soft',     title:'4–10' },
      { from:10, to:30, fill:'#fef9c3', label:'Medium',         title:'10–30' },
      { from:30, to:50, fill:'#ffedd5', label:'Dense/Stiff',    title:'30–50' },
      { from:50, to:sptMax, fill:'#fee2e2', label:'V.Dense/Hard', title:'50+' },
    ];

    var sptSc = bhColW / sptMax;  // px per SPT unit

    // ── SVG start ──────────────────────────────────────────────
    var s = '<svg xmlns="http://www.w3.org/2000/svg" width="' + totalW + '" height="' + totalH + '" style="font-family:Arial,sans-serif;direction:ltr;">\n'
      + '<defs>'
      + '<filter id="mbhShadow"><feDropShadow dx="0" dy="1" stdDeviation="2" flood-color="#1e3a8a" flood-opacity="0.18"/></filter>'
      + '</defs>\n'
      + '<rect width="' + totalW + '" height="' + totalH + '" fill="white"/>\n';

    // ── Title bar ──────────────────────────────────────────────
    s += '<rect x="0" y="0" width="' + totalW + '" height="' + marginTop + '" fill="#1e3a5f"/>\n';
    s += '<text x="' + (totalW/2) + '" y="28" text-anchor="middle" fill="white" font-size="14" font-weight="bold">مقارنة SPT لجسات متعددة — Multi-Borehole SPT Comparison</text>\n';
    s += '<text x="' + (totalW/2) + '" y="46" text-anchor="middle" fill="#93c5fd" font-size="10">' + (showN60 ? 'القيم المعروضة: N60 (مُصحَّحة)' : 'القيم المعروضة: N (خام)') + ' · العمق الكلي: ' + maxDepth + ' م · sptMax: ' + sptMax + '</text>\n';

    // Draw BH name badges in title bar
    data.forEach(function(bh, bi) {
      var bx = marginLeft + depthColW + bi * (bhColW + bhGap);
      s += '<rect x="' + (bx + 4) + '" y="58" width="' + (bhColW - 8) + '" height="28" rx="7" fill="' + bh.color.fill + '" opacity=".85"/>\n';
      s += '<text x="' + (bx + bhColW/2) + '" y="77" text-anchor="middle" fill="white" font-size="11" font-weight="bold">' + mbhEscapeXML(bh.name) + '</text>\n';
    });

    var chartTop = marginTop;

    // ── Depth axis ─────────────────────────────────────────────
    s += '<rect x="' + marginLeft + '" y="' + chartTop + '" width="' + depthColW + '" height="' + chartH + '" fill="#f1f5f9" stroke="#94a3b8" stroke-width=".8"/>\n';
    s += '<text x="' + (marginLeft + depthColW/2) + '" y="' + (chartTop - 8) + '" text-anchor="middle" fill="#1e3a5f" font-size="9" font-weight="bold">العمق</text>\n';
    s += '<text x="' + (marginLeft + depthColW/2) + '" y="' + (chartTop - 1) + '" text-anchor="middle" fill="#1e3a5f" font-size="9">(م)</text>\n';

    // Depth grid lines and labels
    for (var d = 0; d <= maxDepth; d++) {
      var dy = chartTop + d * scale;
      var isMajor = (d % 2 === 0);
      s += '<line x1="' + marginLeft + '" y1="' + dy + '" x2="' + (totalW - marginRight) + '" y2="' + dy + '" stroke="' + (isMajor ? '#cbd5e1' : '#e2e8f0') + '" stroke-width="' + (isMajor ? '.8' : '.4') + '" stroke-dasharray="' + (isMajor ? '' : '3,3') + '"/>\n';
      if (isMajor) {
        s += '<text x="' + (marginLeft + depthColW/2) + '" y="' + (dy + 4) + '" text-anchor="middle" fill="#475569" font-size="9" font-weight="' + (d % 5 === 0 ? 'bold' : 'normal') + '">' + d + '</text>\n';
      }
    }

    // ── Per-borehole columns ───────────────────────────────────
    data.forEach(function(bh, bi) {
      var bx    = marginLeft + depthColW + bi * (bhColW + bhGap);
      var col   = bh.color;
      var sptX  = function(n) { return bx + Math.min(n, sptMax) * sptSc; };

      // Column background
      s += '<rect x="' + bx + '" y="' + chartTop + '" width="' + bhColW + '" height="' + chartH + '" fill="#fafafa" stroke="#e2e8f0" stroke-width=".8"/>\n';

      // Density zone shading
      if (showZones) {
        zones.forEach(function(z) {
          var zx1 = bx + z.from * sptSc;
          var zx2 = bx + Math.min(z.to, sptMax) * sptSc;
          s += '<rect x="' + zx1 + '" y="' + chartTop + '" width="' + (zx2-zx1) + '" height="' + chartH + '" fill="' + z.fill + '" opacity=".6"/>\n';
        });
      }

      // SPT axis ticks and labels (0,10,20,30,40,50,60...)
      for (var n = 0; n <= sptMax; n += 10) {
        var nx = bx + n * sptSc;
        s += '<line x1="' + nx + '" y1="' + chartTop + '" x2="' + nx + '" y2="' + (chartTop + chartH) + '" stroke="#d1d5db" stroke-width=".5" stroke-dasharray="2,3"/>\n';
        s += '<text x="' + nx + '" y="' + (chartTop - 5) + '" text-anchor="middle" fill="#64748b" font-size="8">' + n + '</text>\n';
      }

      // Column title (BH name)
      s += '<text x="' + (bx + bhColW/2) + '" y="' + (chartTop - 20) + '" text-anchor="middle" fill="' + col.stroke + '" font-size="10" font-weight="bold">' + mbhEscapeXML(bh.name) + '</text>\n';

      // Draw layers as colored bars
      bh.layers.forEach(function(layer) {
        var ly1 = chartTop + Math.min(layer.from, maxDepth) * scale;
        var ly2 = chartTop + Math.min(layer.to, maxDepth)   * scale;
        if (ly1 >= chartTop + chartH) return;
        var lh  = Math.max(0, ly2 - ly1);
        var val = getVal(layer);

        // Soil type hatching / fill color
        var soilFill = mbhSoilFill(layer.type);
        s += '<rect x="' + bx + '" y="' + ly1 + '" width="' + bhColW + '" height="' + lh + '" fill="' + soilFill + '" opacity=".12"/>\n';
        // Layer separator
        s += '<line x1="' + bx + '" y1="' + ly2 + '" x2="' + (bx+bhColW) + '" y2="' + ly2 + '" stroke="#94a3b8" stroke-width=".7" stroke-dasharray="4,3"/>\n';

        // SPT bar
        if (val !== null) {
          var bw  = Math.min(val, sptMax) * sptSc;
          var bGrad = mbhSPTGradient(val);
          var bmid = ly1 + lh * 0.5;
          var barH = Math.max(4, Math.min(lh * 0.6, 22));
          s += '<rect x="' + bx + '" y="' + (bmid - barH/2) + '" width="' + bw + '" height="' + barH + '" rx="3" fill="' + col.fill + '" opacity=".85" filter="url(#mbhShadow)"/>\n';
          // N value text inside bar
          if (bw > 24) {
            s += '<text x="' + (bx + bw - 5) + '" y="' + (bmid + 4) + '" text-anchor="end" fill="white" font-size="9" font-weight="bold">' + val + '</text>\n';
          }
          // Value label outside bar if short
          if (bw <= 24) {
            s += '<text x="' + (bx + bw + 5) + '" y="' + (bmid + 4) + '" text-anchor="start" fill="' + col.stroke + '" font-size="9" font-weight="bold">' + val + '</text>\n';
          }
        }

        // Depth label at layer top
        s += '<text x="' + (bx + 4) + '" y="' + (ly1 + 10) + '" fill="#475569" font-size="8">' + layer.from.toFixed(1) + ' m</text>\n';
        // Soil type label
        s += '<text x="' + (bx + bhColW - 4) + '" y="' + (ly1 + lh/2 + 4) + '" text-anchor="end" fill="#64748b" font-size="8" font-style="italic">' + (layer.type || '') + '</text>\n';
      });

      // SPT Profile Line (polyline through midpoint of each layer)
      if (showProf) {
        var pts = [];
        bh.layers.forEach(function(layer) {
          var val = getVal(layer);
          if (val === null) return;
          var midDepth = (layer.from + layer.to) / 2;
          if (midDepth > maxDepth) return;
          var px = bx + Math.min(val, sptMax) * sptSc;
          var py = chartTop + midDepth * scale;
          pts.push(px + ',' + py);
        });
        if (pts.length > 1) {
          s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + col.stroke + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" opacity=".9"/>\n';
          // Dots at each point
          pts.forEach(function(pt) {
            var p = pt.split(',');
            s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="white" stroke="' + col.stroke + '" stroke-width="2"/>\n';
          });
        } else if (pts.length === 1) {
          var p = pts[0].split(',');
          s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="white" stroke="' + col.stroke + '" stroke-width="2"/>\n';
        }
      }

      // Column border
      s += '<rect x="' + bx + '" y="' + chartTop + '" width="' + bhColW + '" height="' + chartH + '" fill="none" stroke="' + col.stroke + '" stroke-width="1.5"/>\n';
    }); // end per-BH

    // ── Legend ─────────────────────────────────────────────────
    var ly = chartTop + chartH + marginBottom;
    s += '<rect x="0" y="' + ly + '" width="' + totalW + '" height="' + legendH + '" fill="#f8fafc" stroke="#e2e8f0" stroke-width=".8"/>\n';
    s += '<text x="12" y="' + (ly + 15) + '" fill="#1e3a5f" font-size="9.5" font-weight="bold">📊 مفتاح الجسات — Boreholes Legend:</text>\n';

    data.forEach(function(bh, bi) {
      var lx = 20 + bi * 130;
      s += '<rect x="' + lx + '" y="' + (ly + 22) + '" width="18" height="12" rx="4" fill="' + bh.color.fill + '"/>\n';
      s += '<text x="' + (lx + 24) + '" y="' + (ly + 32) + '" fill="' + bh.color.stroke + '" font-size="9.5" font-weight="bold">' + mbhEscapeXML(bh.name) + '</text>\n';
    });

    if (showZones) {
      s += '<text x="12" y="' + (ly + 54) + '" fill="#475569" font-size="8.5" font-weight="bold">مناطق الكثافة — Density Zones:</text>\n';
      var zoneLabels = [
        {fill:'#d1fae5', txt:'N<4: Very Loose/Soft', x:12},
        {fill:'#a7f3d0', txt:'4–10: Loose/Soft', x:130},
        {fill:'#fef08a', txt:'10–30: Medium', x:248},
        {fill:'#fed7aa', txt:'30–50: Dense/Stiff', x:346},
        {fill:'#fca5a5', txt:'50+: V.Dense/Hard', x:464},
      ];
      zoneLabels.forEach(function(z) {
        s += '<rect x="' + z.x + '" y="' + (ly + 60) + '" width="10" height="10" rx="2" fill="' + z.fill + '" stroke="#94a3b8" stroke-width=".6"/>\n';
        s += '<text x="' + (z.x + 14) + '" y="' + (ly + 69) + '" fill="#374151" font-size="8">' + z.txt + '</text>\n';
      });
    }

    s += '</svg>';

    // ── Output to DOM ──────────────────────────────────────────
    var container = document.getElementById('mbhDrawingContainer');
    var svgEl     = document.getElementById('mbhSVG');
    var emptyMsg  = document.getElementById('mbhEmptyMsg');

    container.innerHTML = s;
    document.getElementById('mbhStatsSection').style.display = 'block';
    mbhBuildStats(data, showN60);
    showJSONToast('✅ تم رسم مقارنة ' + data.length + ' جسة', '#059669');
  };

  // ── Helper: soil fill color ────────────────────────────────────
  function mbhSoilFill(type) {
    var map = {
      'Sand':'#fcd34d','Clay':'#a78bfa','Silt':'#6ee7b7','Gravel':'#f97316',
      'Rock':'#94a3b8','Fill':'#c4b5fd','Organic':'#86efac'
    };
    return map[type] || '#e2e8f0';
  }

  function mbhSPTGradient(n) {
    if (n < 4)  return '#10b981';
    if (n < 10) return '#22c55e';
    if (n < 30) return '#f59e0b';
    if (n < 50) return '#f97316';
    return '#ef4444';
  }

  function mbhEscapeXML(str) {
    return (str||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  // ── Build statistics comparison table ────────────────────────
  function mbhBuildStats(data, showN60) {
    var el = document.getElementById('mbhStatsContent');
    if (!el) return;

    var getVal = function(layer) {
      var n = layer.spt;
      if (n === null || isNaN(n)) return null;
      if (!showN60) return n;
      // N60 = N × (Er / 60) — same formula as blCalcN60
      var erEl = document.getElementById('mbh_hammerEr');
      var er   = erEl ? (parseFloat(erEl.value) || 60) : 60;
      return Math.round(parseFloat(n) * (er / 60) * 10) / 10;
    };

    var rows = data.map(function(bh) {
      var vals = bh.layers.map(getVal).filter(function(v){ return v !== null; });
      var minV = vals.length ? Math.min.apply(null, vals) : null;
      var maxV = vals.length ? Math.max.apply(null, vals) : null;
      var avgV = vals.length ? (vals.reduce(function(a,b){return a+b;},0)/vals.length).toFixed(1) : null;
      var totalDepth = bh.layers.length ? Math.max.apply(null, bh.layers.map(function(l){return l.to;})) : 0;
      return { bh: bh, min: minV, max: maxV, avg: avgV, depth: totalDepth, count: vals.length };
    });

    var th = function(t) { return '<th style="padding:8px 10px;border:1px solid rgba(255,255,255,.2);text-align:center;font-size:.76rem;white-space:nowrap;">' + t + '</th>'; };
    var td = function(t, extra) { return '<td style="padding:7px 8px;border:1px solid #e5e7eb;text-align:center;font-size:.8rem;' + (extra||'') + '">' + (t !== null && t !== undefined ? t : '—') + '</td>'; };

    var html = '<table style="width:100%;border-collapse:collapse;">'
      + '<thead><tr style="background:linear-gradient(135deg,#1e3a5f,#2d5a87);color:white;">'
      + th('الجسة — BH') + th('العمق الكلي (م)') + th('عدد القراءات') + th('أدنى SPT') + th('أعلى SPT') + th('متوسط SPT') + th('تقييم عام')
      + '</tr></thead><tbody>';

    rows.forEach(function(r, i) {
      var bg = i % 2 === 0 ? '#fff' : '#f9fafb';
      var dot = '<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:' + r.bh.color.fill + ';margin-left:5px;"></span>';
      var rating = '—';
      if (r.avg !== null) {
        var a = parseFloat(r.avg);
        if (a < 4)  rating = '<span style="color:#166534;background:#dcfce7;padding:1px 7px;border-radius:5px;font-weight:700;">ضعيف جداً</span>';
        else if (a < 10) rating = '<span style="color:#15803d;background:#bbf7d0;padding:1px 7px;border-radius:5px;font-weight:700;">ضعيف</span>';
        else if (a < 30) rating = '<span style="color:#b45309;background:#fef9c3;padding:1px 7px;border-radius:5px;font-weight:700;">متوسط</span>';
        else if (a < 50) rating = '<span style="color:#c2410c;background:#ffedd5;padding:1px 7px;border-radius:5px;font-weight:700;">جيد</span>';
        else             rating = '<span style="color:#991b1b;background:#fee2e2;padding:1px 7px;border-radius:5px;font-weight:700;">ممتاز</span>';
      }
      html += '<tr style="background:' + bg + ';">'
        + td(dot + '<strong style="color:' + r.bh.color.stroke + ';">' + mbhEscapeXML(r.bh.name) + '</strong>')
        + td(r.depth.toFixed(1))
        + td(r.count)
        + td(r.min !== null ? '<span style="color:#166534;font-weight:700;">' + r.min + '</span>' : '—')
        + td(r.max !== null ? '<span style="color:#991b1b;font-weight:700;">' + r.max + '</span>' : '—')
        + td(r.avg !== null ? '<span style="color:#c2410c;font-weight:800;font-size:.9rem;">' + r.avg + '</span>' : '—')
        + '<td style="padding:7px 8px;border:1px solid #e5e7eb;text-align:center;">' + rating + '</td>'
        + '</tr>';
    });

    html += '</tbody></table>';
    el.innerHTML = html;
  }

  // ── Export SVG as PNG ─────────────────────────────────────────
  window.mbhExportPNG = function() {
    var container = document.getElementById('mbhDrawingContainer');
    var svgEl = container.querySelector('svg');
    if (!svgEl) { showJSONToast('⚠️ ارسم المقارنة أولاً', '#c2410c'); return; }
    var serializer = new XMLSerializer();
    var svgStr  = serializer.serializeToString(svgEl);
    var svgBlob = new Blob([svgStr], {type:'image/svg+xml;charset=utf-8'});
    var url     = URL.createObjectURL(svgBlob);
    var img     = new Image();
    img.onload  = function() {
      var canvas = document.createElement('canvas');
      canvas.width  = parseInt(svgEl.getAttribute('width'))  || 1000;
      canvas.height = parseInt(svgEl.getAttribute('height')) || 1400;
      var ctx = canvas.getContext('2d');
      ctx.fillStyle = 'white';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      var a = document.createElement('a');
      a.download = 'Multi-BH_SPT_Comparison.png';
      a.href = canvas.toDataURL('image/png');
      a.click();
      showJSONToast('✅ تم تصدير رسم المقارنة كـ PNG', '#0f766e');
    };
    img.src = url;
  };

})(); // end IIFE
// ══ END MULTI-BH COMPARISON MODULE ═══════════════════════════════

  