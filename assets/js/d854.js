/* ASTM D854 specific gravity + report */
function getWaterDensity(T) {
  const a0 = 1.000340382;
  const a1 = 7.77e-6;
  const a2 = 4.95e-6;
  return a0 - a1 * T - a2 * T * T;
}

// معامل التصحيح إلى 20°C: K = ρw / 0.9982063 [web:384]
function getTemperatureCoefficient(T) {
  const rho_w = getWaterDensity(T);
  const rho20 = 0.9982063;
  return rho_w / rho20;
}

// ===============================
// D854 mode selector (W1 أو Mp+Vp)
// ===============================
let d854Mode = 'W1'; // الوضع الافتراضي: إدخال W1 مباشرة

function setD854Mode(mode) {
  d854Mode = mode;

  const W1g = document.getElementById('d854_W1_group');
  const Mpg = document.getElementById('d854_Mp_group');
  const Vpg = document.getElementById('d854_Vp_group');

  if (mode === 'W1') {
    W1g.classList.remove('hidden');
    Mpg.classList.add('hidden');
    Vpg.classList.add('hidden');
  } else {
    W1g.classList.add('hidden');
    Mpg.classList.remove('hidden');
    Vpg.classList.remove('hidden');
  }
}

// Demo لطريقة إدخال W₁ مباشرة
function loadD854Demo_W1() {
    if (typeof demoProject === 'function') demoProject();
  setD854Mode('W1');

  document.getElementById('d854_T').value     = 23;
  document.getElementById('d854_W1_in').value = 660.0;
  document.getElementById('d854_Mpws').value  = 722.0;
  document.getElementById('d854_Ms').value    = 99.0;
}

// Demo لطريقة إدخال Mp + Vp حسب المواصفة
function loadD854Demo_MpVp() {
    if (typeof demoProject === 'function') demoProject();
  setD854Mode('MpVp');

  document.getElementById('d854_T').value     = 23;
  document.getElementById('d854_Mp').value    = 623.0;
  document.getElementById('d854_Vp').value    = 37.0;
  document.getElementById('d854_Mpws').value  = 722.0;
  document.getElementById('d854_Ms').value    = 99.0;
}

// هنا تضيف دالة إعادة التعيين
function resetD854() {
  // رجّع وضع الإدخال إلى W1
  setD854Mode('W1');

  // مسح خانات الإدخال
  ['d854_T','d854_W1_in','d854_Mp','d854_Vp','d854_Mpws','d854_Ms']
    .forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });

  // مسح نتائج الجدول
  ['d854_W1','d854_W2','d854_Ws','d854_Ww','d854_Gt','d854_G20']
    .forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '';
    });
}

// الحساب الرئيسي لاختبار D854 (يدعم W1 مباشر أو Mp+Vp)
function calculateD854() {
  const T = parseFloat(document.getElementById('d854_T').value);
  if (isNaN(T)) {
    alert('من فضلك أدخل درجة الحرارة T.');
    return;
  }

  let W1;

  if (d854Mode === 'W1') {
    // إدخال W1 مباشرة (أمثلة الجداول)
    W1 = parseFloat(document.getElementById('d854_W1_in').value);
    if (isNaN(W1)) {
      alert('من فضلك أدخل قيمة W₁.');
      return;
    }
  } else {
    // حساب W1 من Mp و Vp حسب ASTM D854 [web:477][web:480]
    const Mp = parseFloat(document.getElementById('d854_Mp').value);
    const Vp = parseFloat(document.getElementById('d854_Vp').value);
    if (isNaN(Mp) || isNaN(Vp)) {
      alert('من فضلك أدخل قيم Mₚ و Vₚ.');
      return;
    }
    const rho_w = getWaterDensity(T);   // كثافة الماء عند T
    W1 = Mp + Vp * rho_w;               // W1 = Mp + Vp·ρw(T)
  }

  const W2 = parseFloat(document.getElementById('d854_Mpws').value);
  const Ws = parseFloat(document.getElementById('d854_Ms').value);

  if (isNaN(W2) || isNaN(Ws)) {
    alert('من فضلك أدخل W₂ و Wₛ.');
    return;
  }

  const Ww  = (W1 + Ws) - W2;
  const Gt  = Ws / Ww;
  const K   = getTemperatureCoefficient(T);
  const G20 = K * Gt;

  document.getElementById('d854_W1').textContent  = W1.toFixed(2);
  document.getElementById('d854_W2').textContent  = W2.toFixed(2);
  document.getElementById('d854_Ws').textContent  = Ws.toFixed(2);
  document.getElementById('d854_Ww').textContent  = Ww.toFixed(2);
  document.getElementById('d854_Gt').textContent  = Gt.toFixed(3);
  document.getElementById('d854_G20').textContent = G20.toFixed(3);
}

// Hide results عند تحميل الصفحة

// ===== D854 SPECIFIC GRAVITY PROFESSIONAL REPORT =====
function generateD854Report() {

  // ── Collect project info ──────────────────────────────────────
  const _r854 = id => (document.getElementById(id)?.value?.trim() || '');
  const _rd854= id => _r854(id) || '—';
  const proj      = _rd854('gpi_project')    || _rd854('cbr_project')    || _rd854('projectName');
  const sampleId  = _rd854('gpi_sampleId')   || _rd854('cbr_sampleId')   || _rd854('sampleID');
  const engineer  = _rd854('gpi_engineer')   || _rd854('cbr_engineer')   || _rd854('engineerName');
  const testDate  = _rd854('gpi_testDate')   || _rd854('cbr_testDate')   || new Date().toLocaleDateString('en-GB');
  const repNo     = _rd854('gpi_reportNo')   || _rd854('cbr_reportNo');
  const client    = _rd854('gpi_client');
  const location  = _rd854('gpi_location');
  const ambTemp   = _r854('gpi_ambTemp')  || _r854('d854_ambTemp')  || '';
  const humidity  = _r854('gpi_humidity') || _r854('d854_humidity') || '';
  const gpiCustomRows = gpiCustomTableRows();

  // ── Collect D854 inputs ───────────────────────────────────────
  const T_val    = document.getElementById('d854_T')?.value     || '';
  const W1_val   = document.getElementById('d854_W1_in')?.value || '';
  const Mp_val   = document.getElementById('d854_Mp')?.value    || '';
  const Vp_val   = document.getElementById('d854_Vp')?.value    || '';
  const Mpws_val = document.getElementById('d854_Mpws')?.value  || '';
  const Ms_val   = document.getElementById('d854_Ms')?.value    || '';
  const mode     = d854Mode; // 'W1' or 'MpVp'
  const ambTemp_val  = document.getElementById('d854_ambTemp')?.value  || '—';
  const humidity_val = document.getElementById('d854_humidity')?.value || '—';

  // ── Collect D854 results ──────────────────────────────────────
  const W1_res  = document.getElementById('d854_W1')?.textContent  || '—';
  const W2_res  = document.getElementById('d854_W2')?.textContent  || '—';
  const Ws_res  = document.getElementById('d854_Ws')?.textContent  || '—';
  const Ww_res  = document.getElementById('d854_Ww')?.textContent  || '—';
  const Gt_res  = document.getElementById('d854_Gt')?.textContent  || '—';
  const G20_res = document.getElementById('d854_G20')?.textContent || '—';

  // ── Compute K factor from temperature for display ─────────────
  const T = parseFloat(T_val);
  const K_val = !isNaN(T) ? getTemperatureCoefficient(T).toFixed(5) : '—';
  const rhoW_val = !isNaN(T) ? getWaterDensity(T).toFixed(6) : '—';

  // ── Acceptance check per ASTM D854 §10 ───────────────────────
  const G20_num = parseFloat(G20_res);
  let acceptStatus = '—', acceptColor = '#94a3b8';
  if (!isNaN(G20_num)) {
    if (G20_num >= 2.60 && G20_num <= 2.80) {
      acceptStatus = '✅ Within typical range (2.60 – 2.80)';
      acceptColor = '#16a34a';
    } else if (G20_num >= 2.40 && G20_num < 2.60) {
      acceptStatus = '⚠️ Low — verify (organic or lightweight minerals)';
      acceptColor = '#d97706';
    } else if (G20_num > 2.80 && G20_num <= 3.00) {
      acceptStatus = '⚠️ High — verify (heavy minerals)';
      acceptColor = '#d97706';
    } else {
      acceptStatus = '❌ Outside normal range — recheck';
      acceptColor = '#dc2626';
    }
  }

  // ── Date ──────────────────────────────────────────────────────
  const today = new Date().toLocaleDateString('en-GB', {day:'2-digit',month:'long',year:'numeric'});

  const reportHTML = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="UTF-8">
<title>Specific Gravity Report — ASTM D854</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
*{font-family:'Cairo',sans-serif;margin:0;padding:0;box-sizing:border-box;}
body{background:#f1f5f9;color:#111;font-size:8.5px;}
.page{width:210mm;min-height:297mm;margin:0 auto 20px;background:white;
  padding:5mm 8mm 5mm;box-shadow:0 4px 20px rgba(0,0,0,.18);}

/* ── Header ── */
.rpt-title-bar{display:flex;justify-content:space-between;align-items:center;
  border:2px solid #111;padding:4px 10px;
  background:linear-gradient(135deg,#fef3c7,#fde68a);}
.rpt-title{font-size:.88rem;font-weight:900;letter-spacing:.02em;color:#111;}
.rpt-page{font-size:.68rem;font-weight:700;color:#555;}

/* ── Section header ── */
.sec{background:#e5e7eb;border:1.5px solid #111;border-top:0;
  padding:1.5px 8px;font-size:.68rem;font-weight:900;margin-bottom:0;}

/* ── Info table ── */
.info-tbl{width:100%;border-collapse:collapse;border:1.5px solid #111;}
.info-tbl td{border:1px solid #555;padding:2px 6px;font-size:.66rem;line-height:1.3;}
.info-tbl .lbl{font-weight:700;background:#f9fafb;width:130px;white-space:nowrap;}

/* ── Data table ── */
.dtbl{width:100%;border-collapse:collapse;border:1.5px solid #111;border-top:0;}
.dtbl th{background:#e5e7eb;border:1px solid #555;padding:2px 4px;
  text-align:center;font-size:.63rem;font-weight:800;}
.dtbl td{border:1px solid #bbb;padding:1.5px 6px;font-size:.66rem;vertical-align:middle;line-height:1.3;}
.dtbl td.center{text-align:center;}
.dtbl td.formula{color:#475569;font-size:.57rem;display:block;margin-top:0;}
.dtbl td.result{background:#fef9c3;font-weight:800;text-align:center;font-size:.78rem;color:#1d4ed8;}
.dtbl td.final{background:linear-gradient(135deg,#dbeafe,#eff6ff);font-weight:900;
  text-align:center;font-size:.88rem;color:#1e3a8a;border:2px solid #3b82f6;}

/* ── Summary card ── */
.summary-strip{display:flex;border:1.5px solid #b45309;border-radius:5px;
  background:linear-gradient(135deg,#fef3c7,#fde68a);margin:4px 0;overflow:hidden;}
.sum-item{flex:1;text-align:center;padding:4px 3px;border-right:1px solid #d97706;}
.sum-item:last-child{border-right:none;}
.sum-val{font-size:1.25rem;font-weight:900;color:#1e3a8a;line-height:1;}
.sum-lbl{font-size:.55rem;font-weight:700;color:#713f12;margin-top:1px;}
.sum-sub{font-size:.52rem;color:#92400e;}

/* ── Acceptance box ── */
.accept-box{border-radius:4px;padding:3px 8px;margin:3px 0;font-size:.63rem;font-weight:700;}

/* ── Signatures ── */
.sign-grid{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:5px;}
.sign-box{border:1.5px solid #94a3b8;border-radius:4px;padding:5px 8px;background:#fafafa;}
.sign-title{display:block;font-size:.68rem;font-weight:800;color:#1e3a8a;
  border-bottom:1px solid #cbd5e1;padding-bottom:2px;margin-bottom:4px;text-align:center;}
.sign-row{display:flex;align-items:flex-end;gap:4px;margin-bottom:3px;
  font-size:.62rem;color:#374151;font-weight:600;}
.sign-row span{white-space:nowrap;}
.sign-line{flex:1;border-bottom:1px solid #94a3b8;min-height:13px;}

/* ── Footer ── */
.footer{border-top:1px solid #cbd5e1;padding-top:2px;margin-top:5px;
  display:flex;justify-content:space-between;font-size:.52rem;color:#94a3b8;}

@media print{
  body{background:white;}
  .page{margin:0;box-shadow:none;padding:4mm 8mm 4mm;
    width:210mm;height:297mm;overflow:hidden;}
  .no-print{display:none!important;}
  @page{size:A4 portrait;margin:0;}
}
</style>
</head>
<body>

<div class="page">

  <!-- Title Bar -->
  <div class="rpt-title-bar">
    <div class="rpt-title">⚖️ SPECIFIC GRAVITY OF SOIL SOLIDS — TEST REPORT (ASTM D854)</div>
    <div class="rpt-page">Page 1 of 1</div>
  </div>

  <!-- 1. Project Information -->
  <div class="sec">1. PROJECT INFORMATION</div>
  <table class="info-tbl" style="margin-bottom:0;">
    <tr>
      <td class="lbl">Project Name</td><td>${proj}</td>
      <td class="lbl">Report No.</td><td>${repNo}</td>
    </tr>
    <tr>
      <td class="lbl">Client</td><td>${client}</td>
      <td class="lbl">Report Date</td><td>${today}</td>
    </tr>
    <tr>
      <td class="lbl">Location</td><td>${location}</td>
      <td class="lbl">Test Date</td><td>${testDate}</td>
    </tr>
    <tr>
      <td class="lbl">Sample ID</td><td>${sampleId}</td>
      <td class="lbl">Engineer</td><td>${engineer}</td>
    </tr>
    <tr>
      <td class="lbl">Standard</td><td>ASTM D854 — Standard Test Methods for Specific Gravity of Soil Solids by Water Pycnometer</td>
      <td class="lbl">Method</td><td>${mode === 'W1' ? 'Direct W₁ entry' : 'Pycnometer M<sub>p</sub> + V<sub>p</sub>'}</td>
    </tr>
    ${gpiCustomRows}
  </table>

  <!-- 2. Equipment & Apparatus -->
  <div class="sec" style="margin-top:3px;">2. EQUIPMENT & APPARATUS (ISO 17025)</div>
  <table class="info-tbl" style="margin-bottom:0;">
    <tr>
      <td class="lbl">Apparatus Type</td>
      <td>Water Pycnometer (Flask) — Volumetric Flask or Specific Gravity Bottle</td>
      <td class="lbl">Calibration Date</td><td>—</td>
    </tr>
    <tr>
      <td class="lbl">Balance Precision</td><td>0.01 g (ASTM D854 §6.1)</td>
      <td class="lbl">Thermometer Precision</td><td>0.1 °C</td>
    </tr>
    <tr>
      <td class="lbl">Vacuum Pump / Boiling</td>
      <td colspan="3">Applied for air removal per ASTM D854 §9 (de-airing)</td>
    </tr>
    <tr>
      <td class="lbl">🌡️ Lab Ambient Temp.</td>
      <td>${ambTemp ? ambTemp+' °C' : '—'}</td>
      <td class="lbl">💧 Relative Humidity</td>
      <td>${humidity ? humidity+' %' : '—'}</td>
    </tr>
  </table>

  <!-- 3. Test Input Data -->
  <div class="sec" style="margin-top:3px;">3. TEST INPUT DATA</div>
  <table class="dtbl">
    <thead><tr>
      <th style="text-align:left;width:55%;">Parameter</th>
      <th>Symbol</th>
      <th>Value</th>
      <th>Unit</th>
    </tr></thead>
    <tbody>
      <tr>
        <td>Test Temperature</td>
        <td class="center">T</td>
        <td class="center">${T_val || '—'}</td>
        <td class="center">°C</td>
      </tr>
      <tr style="${mode === 'W1' ? '' : 'display:none;'}">
        <td>Mass of Flask + Water to Mark (direct entry)</td>
        <td class="center">W₁</td>
        <td class="center">${W1_val || '—'}</td>
        <td class="center">g</td>
      </tr>
      <tr style="${mode === 'MpVp' ? '' : 'display:none;'}">
        <td>Dry Mass of Pycnometer</td>
        <td class="center">M<sub>p</sub></td>
        <td class="center">${Mp_val || '—'}</td>
        <td class="center">g</td>
      </tr>
      <tr style="${mode === 'MpVp' ? '' : 'display:none;'}">
        <td>Volume of Pycnometer</td>
        <td class="center">V<sub>p</sub></td>
        <td class="center">${Vp_val || '—'}</td>
        <td class="center">mL</td>
      </tr>
      <tr>
        <td>Mass of Pycnometer + Soil + Water to Mark</td>
        <td class="center">M<sub>pws,T</sub></td>
        <td class="center">${Mpws_val || '—'}</td>
        <td class="center">g</td>
      </tr>
      <tr>
        <td>Dry Mass of Soil</td>
        <td class="center">M<sub>s</sub> (W<sub>s</sub>)</td>
        <td class="center">${Ms_val || '—'}</td>
        <td class="center">g</td>
      </tr>
    </tbody>
  </table>

  <!-- 4. Calculation Results -->
  <div class="sec" style="margin-top:3px;">4. CALCULATION RESULTS — ASTM D854 Equations</div>
  <table class="dtbl">
    <thead><tr>
      <th style="text-align:left;width:50%;">Parameter / Equation</th>
      <th>Symbol</th>
      <th>Result</th>
      <th>Unit</th>
    </tr></thead>
    <tbody>
      <tr>
        <td>Mass of Flask + Water to Mark<br>
          <span class="formula">${mode === 'MpVp' ? `W₁ = Mₚ + Vₚ × ρw(T) = ${Mp_val} + ${Vp_val} × ${rhoW_val}` : 'Direct entry'}</span></td>
        <td class="center">W₁</td>
        <td class="result">${W1_res}</td>
        <td class="center">g</td>
      </tr>
      <tr>
        <td>Mass of Flask + Soil + Water to Mark</td>
        <td class="center">W₂ = M<sub>pws,T</sub></td>
        <td class="result">${W2_res}</td>
        <td class="center">g</td>
      </tr>
      <tr>
        <td>Dry Mass of Soil</td>
        <td class="center">W<sub>s</sub></td>
        <td class="result">${Ws_res}</td>
        <td class="center">g</td>
      </tr>
      <tr>
        <td>Mass of Equal Volume of Water as Soil Solids<br>
          <span class="formula">W<sub>w</sub> = (W₁ + W<sub>s</sub>) − W₂</span></td>
        <td class="center">W<sub>w</sub></td>
        <td class="result">${Ww_res}</td>
        <td class="center">g</td>
      </tr>
      <tr>
        <td>Water Density at Test Temperature T<br>
          <span class="formula">ρ<sub>w</sub>(${T_val}°C) — from ASTM D854 Table 2</span></td>
        <td class="center">ρ<sub>w</sub>(T)</td>
        <td class="result">${rhoW_val}</td>
        <td class="center">g/mL</td>
      </tr>
      <tr>
        <td>Temperature Correction Factor<br>
          <span class="formula">K = ρ<sub>w</sub>(T) / ρ<sub>w</sub>(20°C) = ${rhoW_val} / 0.9982063</span></td>
        <td class="center">K</td>
        <td class="result">${K_val}</td>
        <td class="center">—</td>
      </tr>
      <tr>
        <td>Specific Gravity at Test Temperature<br>
          <span class="formula">G<sub>s(T)</sub> = W<sub>s</sub> / W<sub>w</sub></span></td>
        <td class="center">G<sub>s(T)</sub></td>
        <td class="result">${Gt_res}</td>
        <td class="center">—</td>
      </tr>
      <tr>
        <td style="font-weight:800;">Specific Gravity at 20°C (Reported Value)<br>
          <span class="formula">G<sub>s(20)</sub> = K × G<sub>s(T)</sub></span></td>
        <td class="center" style="font-weight:800;">G<sub>s(20°C)</sub></td>
        <td class="final">${G20_res}</td>
        <td class="center" style="font-weight:800;">—</td>
      </tr>
    </tbody>
  </table>

  <!-- 5. Summary & Acceptance -->
  <div class="summary-strip">
    <div class="sum-item">
      <div class="sum-val">${Gt_res}</div>
      <div class="sum-lbl">G<sub>s</sub> at T = ${T_val}°C</div>
      <div class="sum-sub">Uncorrected Value</div>
    </div>
    <div class="sum-item">
      <div class="sum-val">${K_val}</div>
      <div class="sum-lbl">K Factor</div>
      <div class="sum-sub">Temperature Correction</div>
    </div>
    <div class="sum-item">
      <div class="sum-val" style="font-size:2.1rem;">${G20_res}</div>
      <div class="sum-lbl">G<sub>s(20°C)</sub> — Reported</div>
      <div class="sum-sub">ASTM D854 §10 Result</div>
    </div>
    <div class="sum-item">
      <div class="sum-val" style="font-size:.85rem;margin-top:6px;color:${acceptColor};">${acceptStatus.split(' ').slice(0,1).join('')}</div>
      <div class="sum-lbl">Range Check</div>
      <div class="sum-sub" style="color:${acceptColor};font-size:.62rem;">${acceptStatus.split(' ').slice(1).join(' ')}</div>
    </div>
  </div>

  <!-- Acceptance note -->
  <div class="accept-box" style="background:${G20_num>=2.60&&G20_num<=2.80?'#f0fdf4':'#fffbeb'};border:1.5px solid ${G20_num>=2.60&&G20_num<=2.80?'#86efac':'#fcd34d'};">
    <span style="color:${acceptColor};">${acceptStatus}</span>
    &nbsp;|&nbsp; <span style="color:#374151;font-weight:400;">Typical Gs range for natural soils: 2.60 – 2.80 (ASTM D854 §10 / Holtz & Kovacs)</span>
  </div>

  <!-- 5. Authorization -->
  <div class="sec" style="margin-top:3px;">5. AUTHORIZATION & APPROVAL — ISO/IEC 17025:2017</div>
  <div style="border:1px solid #e2e8f0;border-top:0;padding:3px 10px;font-size:.63rem;color:#6b7280;">
    Prepared by: ${engineer}&nbsp;&nbsp;&nbsp;|&nbsp;&nbsp;&nbsp;Remarks: _______________________________________________
  </div>
  <div class="sign-grid">
    <div class="sign-box">
      <span class="sign-title">📋 Quality Manager</span>
      <div class="sign-row"><span>Name:</span><div class="sign-line"></div></div>
      <div class="sign-row"><span>Signature:</span><div class="sign-line"></div></div>
      <div class="sign-row"><span>Date:</span><div class="sign-line"></div></div>
    </div>
    <div class="sign-box">
      <span class="sign-title">⚙️ Technical Manager</span>
      <div class="sign-row"><span>Name:</span><div class="sign-line"></div></div>
      <div class="sign-row"><span>Signature:</span><div class="sign-line"></div></div>
      <div class="sign-row"><span>Date:</span><div class="sign-line"></div></div>
    </div>
  </div>

  <div class="footer">
    <span>ASTM D854 — Specific Gravity of Soil Solids by Water Pycnometer</span>
    <span style="font-weight:800;color:#111;">Page 1 of 1</span>
    <span>FM-ATT-D854-01 · Rev.01 · ${new Date().toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</span>
  </div>

</div>

<!-- Print button -->
<div class="no-print" style="text-align:center;padding:16px;background:#f1f5f9;">
  <button onclick="window.print()" style="background:linear-gradient(135deg,#a16207,#d97706);
    color:white;padding:11px 30px;border:none;border-radius:8px;
    font-size:1rem;font-weight:700;cursor:pointer;">
    🖨️ Print Report
  </button>
</div>

</body>
</html>`;

  // ── Inject into modal ─────────────────────────────────────────
  const modal   = document.getElementById('d854ReportModal');
  const content = document.getElementById('d854ReportContent');
  modal.style.display = 'block';

  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:82vh;border:none;border-radius:0 0 12px 12px;';
  content.innerHTML = '';
  content.appendChild(iframe);
  // srcdoc — يعمل على file:// وhttp:// بدون قيود security origin
  iframe.srcdoc = reportHTML;
}

/* ═══════════════════════════════════════════════════════════════════
   JSON SAVE / IMPORT FUNCTIONS — وظائف الحفظ والاستيراد
   ═══════════════════════════════════════════════════════════════════ */

// ── Open Save Modal ──────────────────────────────────────────────────
