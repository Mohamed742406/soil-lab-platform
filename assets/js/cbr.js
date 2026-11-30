
(function(){
  function gxM(ch){var d=ch.canvas.ownerDocument,w=d.defaultView,cs=w.getComputedStyle(d.documentElement),p=cs.getPropertyValue('--gxp').trim();
    var dark=d.body&&d.body.classList.contains('dark-mode');
    if(p)return{p:p,bg:cs.getPropertyValue('--gxbg').trim(),tx:'#1f2430'};
    var k=(w.__ELKCH&&w.__ELKCH.cur)||'color';var m=({color:'B',classic:'C',modern:'A',formal:'B'})[k]||'B';
    if(dark)return{p:'1',bg:'#262d3b',tx:'#e6ebf5'};
    return{p:m==='A'?'0':'1',bg:m==='A'?'#eef2f8':m==='B'?'#e3eaf5':'none',tx:'#1f2430'};}
  function fm(y){y=+y;return Math.abs(y)>=1000?y.toFixed(0):Math.abs(y)>=10?y.toFixed(1):y.toFixed(3);}
  function ok(ch){var id=ch.canvas&&ch.canvas.id||'';return /^(cbrPenetrationChart|cbrDensityChart|cbrVsDensityChart|cbrSwellChart|d4318_chart|rpt_)/.test(id);}
  if(window.Chart&&!window.__gxReg){window.__gxReg=1;try{new MutationObserver(function(){try{Object.keys(Chart.instances).forEach(function(i){var c=Chart.instances[i];if(ok(c))c.update('none');});}catch(e){}}).observe(document.body,{attributes:true,attributeFilter:['class']});}catch(e){}Chart.register({id:'gxp',
   beforeUpdate:function(ch){if(!ok(ch))return;var d=ch.canvas.ownerDocument,dk=d.body&&d.body.classList.contains('dark-mode'),o=(ch.config&&ch.config._config&&ch.config._config.options)||(ch.config&&ch.config.options)||{};
    if(dk){var T='#dbe6fa',G='rgba(255,255,255,.12)';Object.keys(o.scales||{}).forEach(function(k){var s=o.scales[k];s.ticks=s.ticks||{};s.ticks.color=T;s.grid=s.grid||{};s.grid.color=G;if(s.title){s.title.color=T;}});
     if(o.plugins&&o.plugins.legend&&o.plugins.legend.labels){o.plugins.legend.labels.color=T;}if(o.plugins&&o.plugins.title){o.plugins.title.color=T;}}},
   beforeDraw:function(ch){if(!ok(ch)||!ch.chartArea)return;var v=gxM(ch).bg;if(!v||v==='none')return;var c=ch.ctx,a=ch.chartArea;c.save();c.fillStyle=v;c.fillRect(a.left,a.top,a.right-a.left,a.bottom-a.top);c.restore();},
   afterDatasetsDraw:function(ch){if(!ok(ch))return;var M=gxM(ch);if(M.p!=='1')return;var c=ch.ctx,bar=ch.config.type==='bar';c.save();c.font='bold 10px Arial';c.fillStyle=M.tx;
    ch.data.datasets.forEach(function(d,i){var m=ch.getDatasetMeta(i);if(m.hidden||d.pointRadius===0||d.showLine&&d.pointRadius==null)return;var n=d.data.length;
     m.data.forEach(function(e,j){var raw=d.data[j],y=(raw&&typeof raw==='object')?raw.y:raw;if(y==null||isNaN(y))return;
      if(n>6){if(j!==n-1)return;c.textAlign='left';c.fillText(fm(y),e.x+11,e.y+3);return;}
      c.textAlign=bar?'center':(i===0?'right':i===1?'left':'center');
      c.fillText(bar?(+y).toFixed(2):fm(y),bar?e.x:(i===0?e.x-6:i===1?e.x+8:e.x),bar?e.y-3:(i===0?e.y-8:i===1?e.y-2:e.y+16));});});c.restore();}});}
})();
/* ASTM D1883 CBR + report */
let cbrCurrentTemplate = 1;
let cbrData = { E1:{}, E2:{}, E3:{} };
let cbrPenChart = null, cbrDensChart = null, cbrVsChart = null, cbrSwChart = null;

// ===== ASTM D1883-16 Standard Constants =====
// §10.2: Standard stresses = 1000 psi (6.9 MPa) @ 0.1" and 1500 psi (10.3 MPa) @ 0.2"
// §6.8:  Piston diameter = 1.954 in (49.63 mm) → Area = 3.0 in² (19.35 cm²)
// §10.3: γd = 62.428 × ρd (lbf/ft³) or 9.8066 × ρd (kN/m³)
const CBR_STD_PSI_01  = 1000;           // psi — standard @ 0.1"  (D1883 §10.2)
const CBR_STD_PSI_02  = 1500;           // psi — standard @ 0.2"  (D1883 §10.2)
const CBR_STD_KPA_01  = 6894.76;        // kPa equivalent of 1000 psi
const CBR_STD_KPA_02  = 10342.14;       // kPa equivalent of 1500 psi
const CBR_STD_MPA_01  = 6.895;          // MPa (D1883 §10.2: 6.9 MPa)
const CBR_STD_MPA_02  = 10.342;         // MPa (D1883 §10.2: 10.3 MPa)
// kg/cm² standard values (equivalent): 1000 psi = 70.31 kg/cm², 1500 psi = 105.46 kg/cm²
const CBR_STD_KGCM2_01 = 70.31;        // kg/cm² @ 0.1"
const CBR_STD_KGCM2_02 = 105.46;       // kg/cm² @ 0.2"
const CBR_PISTON_AREA_IN2  = 3.0;       // in² (from 1.954" dia)
const CBR_PISTON_AREA_CM2  = 19.35;     // cm²  (§6.8 — used for kg mode)
// Keep backward compat alias — pressure inputs in kPa in the table
const CBR_STD_P01 = CBR_STD_KPA_01;
const CBR_STD_P02 = CBR_STD_KPA_02;

// All 11 penetration points per ASTM D1883
const CBR_PENS   = ['025','050','075','100','125','150','175','200','300','400','500'];
const CBR_PEN_MM = [0.635, 1.27, 1.91, 2.54, 3.18, 3.81, 4.45, 5.08, 7.62, 10.16, 12.70];
const CBR_PEN_IN = [0.025, 0.050,0.075,0.100,0.125,0.150,0.175,0.200,0.300,0.400, 0.500];

// ── Column Visibility ────────────────────────────────────────
// unitSystem: 'kN' (default) → pressure in kPa/MPa, standard 6.9/10.3 MPa
//             'kg'           → pressure in kg/cm², standard 70/105 kg/cm²
let cbrUnitSystem = 'kN';

function getCBRUnitSystem() {
  return document.getElementById('cbr_unitSystem')?.value || 'kN';
}

function onCBRUnitSystemChange() {
  cbrUnitSystem = getCBRUnitSystem();
  const isKg = cbrUnitSystem === 'kg';

  // Update badge
  const badge = document.getElementById('cbr_unitBadge');
  if (badge) {
    badge.textContent = isKg ? 'kg' : 'kN';
    badge.style.background = isKg ? '#16a34a' : '#f59e0b';
  }

  // Update ring factor label
  const rfLabel = document.getElementById('cbr_ringFactorLabel');
  if (rfLabel) rfLabel.textContent = isKg ? 'معامل الحلقة (kg/div)' : 'معامل الحلقة (kN/div)';

  // Update formula hint
  const hint = document.getElementById('cbr_formulaText');
  if (hint) {
    hint.textContent = isKg
      ? 'الإجهاد (kg/cm²) = قراءة العداد × معامل الحلقة (kg/div) ÷ مساحة الكباسة (cm²)'
      : 'الضغط (kPa) = قراءة العداد × معامل الحلقة (kN/div) ÷ مساحة الكباسة (m²)';
  }

  // Update penetration table pressure column headers
  ['e1','e2','e3'].forEach(e => {
    const hdr = document.getElementById('cbr_penPressureHeader_'+e);
    if (hdr) hdr.textContent = isKg ? `E${e.slice(1)} ضغط (kg/cm²)` : `E${e.slice(1)} ضغط (kPa)`;
  });

  // Update standard pressure info bar
  const s01 = document.getElementById('cbr_std01Label');
  const s02 = document.getElementById('cbr_std02Label');
  if (s01) s01.innerHTML = isKg
    ? `@ 0.1″ = <b>70 kg/cm² (≈ 1000 psi)</b>`
    : `@ 0.1″ = <b>1000 psi = 6.9 MPa = 6895 kPa</b>`;
  if (s02) s02.innerHTML = isKg
    ? `@ 0.2″ = <b>105 kg/cm² (≈ 1500 psi)</b>`
    : `@ 0.2″ = <b>1500 psi = 10.3 MPa = 10342 kPa</b>`;

  // Update CBR result row labels
  const r01 = document.getElementById('cbr_std01RowLabel');
  const r02 = document.getElementById('cbr_std02RowLabel');
  if (r01) r01.innerHTML = isKg
    ? `CBR @ 0.1″ — 2.54mm <span style="color:#6b7280;font-size:.75rem;">(Standard: 70 kg/cm²)</span>`
    : `CBR @ 0.1″ — 2.54mm <span style="color:#6b7280;font-size:.75rem;">(Standard: 1000 psi = 6.9 MPa)</span>`;
  if (r02) r02.innerHTML = isKg
    ? `CBR @ 0.2″ — 5.08mm <span style="color:#6b7280;font-size:.75rem;">(Standard: 105 kg/cm²)</span>`
    : `CBR @ 0.2″ — 5.08mm <span style="color:#6b7280;font-size:.75rem;">(Standard: 1500 psi = 10.3 MPa)</span>`;

  // Update density row labels
  const gdUnit = document.getElementById('cbr_gdUnit');
  if (gdUnit) gdUnit.textContent = isKg ? 'kN/m³' : 'kN/m³';

  // Recalculate all with new unit
  recalcPressuresFromReadings();
  updateCBRCalculations();
}

function handleCBRTemplateChange(n) {
  cbrCurrentTemplate = parseInt(n);
  ['e1','e2','e3'].forEach((e,i) => {
    const show = (i+1) <= cbrCurrentTemplate;
    document.querySelectorAll('.cbr-col-'+e).forEach(el => el.style.display = show ? '' : 'none');
  });
  updateCBRCalculations();
}

// ── Ring Factor → Auto-pressure ─────────────────────────────
// Supports both kN/div (→ kPa) and kg/div (→ kg/cm²)
function autoCalcPressure(pen, suf) {
  const rf   = parseFloat(document.getElementById('cbr_ringFactor')?.value) || 0;
  const area = parseFloat(document.getElementById('cbr_pistonArea')?.value) || CBR_PISTON_AREA_CM2;
  const r    = parseFloat(document.getElementById('penetration'+pen+suf+'reading')?.value);
  if (rf > 0 && area > 0 && !isNaN(r)) {
    const us = getCBRUnitSystem();
    let stress;
    if (us === 'kg') {
      // kg/div → kg/cm²: stress = reading × rf(kg/div) / area(cm²)
      stress = (r * rf) / area;
    } else {
      // kN/div → kPa: stress = reading × rf(kN/div) / area(m²)
      // area cm² → m²: divide by 10000
      stress = (r * rf) / (area * 1e-4);
    }
    const el = document.getElementById('penetration'+pen+suf+'pressure');
    if (el) el.value = stress.toFixed(us === 'kg' ? 4 : 1);
  }
  updateCBRCalculations();
}

function recalcPressuresFromReadings() {
  ['E1','E2','E3'].forEach(s => CBR_PENS.forEach(p => autoCalcPressure(p,s)));
}

function initCBRDynamicColumns() {
  document.querySelectorAll('input[name="cbrTemplateCount"]').forEach(r =>
    r.addEventListener('change', e => handleCBRTemplateChange(e.target.value))
  );
  handleCBRTemplateChange(1);
}

// ── Curve Correction (D1883 Fig.1 — concave upward) ─────────
function applyCurveCorrection() {
  const type = document.getElementById('cbr_curveType')?.value || 'none';
  const xGrp = document.getElementById('correctionXGroup');
  const resGrp = document.getElementById('correctionResults');
  if (type === 'concave') {
    if (xGrp) xGrp.style.display = 'block';
    if (resGrp) resGrp.style.display = 'block';
  } else {
    if (xGrp) xGrp.style.display = 'none';
    if (resGrp) resGrp.style.display = 'none';
  }
  updateCBRCalculations();
}

// Get corrected pressure at a given penetration (inches) using linear interpolation
// For concave-upward curve: shift X axis by +X (correction offset)
function getCorrectedPressure(suf, targetPen_in) {
  const corrType = document.getElementById('cbr_curveType')?.value || 'none';
  const X = corrType === 'concave' ? (parseFloat(document.getElementById('cbr_correctionX')?.value) || 0) : 0;

  // Build data array from all available pressure inputs
  const raw = CBR_PENS.map((pen, i) => {
    const p = parseFloat(document.getElementById('penetration'+pen+suf+'pressure')?.value);
    return isNaN(p) ? null : { pen: CBR_PEN_IN[i], p };
  }).filter(Boolean);

  if (raw.length < 2) return null;

  // Apply correction: shift penetration by -X (move curve left)
  const corrected = raw.map(pt => ({ pen: pt.pen - X, p: pt.p })).filter(pt => pt.pen >= 0);
  if (corrected.length < 2) return null;

  // Linear interpolation
  for (let i = 0; i < corrected.length - 1; i++) {
    if (targetPen_in >= corrected[i].pen && targetPen_in <= corrected[i+1].pen) {
      const t = (targetPen_in - corrected[i].pen) / (corrected[i+1].pen - corrected[i].pen);
      return corrected[i].p + t * (corrected[i+1].p - corrected[i].p);
    }
  }
  // Extrapolate if beyond range
  if (targetPen_in <= corrected[0].pen) return corrected[0].p;
  return corrected[corrected.length-1].p;
}

// ── Density, Swell, % Compaction ────────────────────────────
function calculateCBRDensityAndSwell() {
  const isImperial = document.getElementById('cbrUnitImperial')?.checked === true;
  const MDD = parseFloat(document.getElementById('cbr_MDD')?.value) || 0;

  // Update table unit labels
  const densLbl = document.getElementById('cbrDensityUnitLabel');
  if (densLbl) densLbl.textContent = isImperial ? 'kg/m³' : 'g/cm³';
  // Update row headers dynamically
  const pcfRow = document.querySelector('[data-cbr-row="pcf"]');
  if (pcfRow) pcfRow.textContent = isImperial ? 'PCF — وزن الوحدة (lb/ft³)' : 'PCF — وزن الوحدة الأمريكي (lb/ft³)';

  ['E1','E2','E3'].forEach(suf => {
    const Mm = parseFloat(document.getElementById('cbrMm'+suf)?.value)||0;
    const Mw = parseFloat(document.getElementById('cbrMw'+suf)?.value)||0;
    const Vm = parseFloat(document.getElementById('cbrVm'+suf)?.value)||0;
    const w  = parseFloat(document.getElementById('cbrWater'+suf)?.value);
    const hi = parseFloat(document.getElementById('cbrHeightInit'+suf)?.value)||0;
    const hf = parseFloat(document.getElementById('cbrHeightFin'+suf)?.value)||0;

    const clear = id => { const el=document.getElementById(id); if(el) el.textContent='-'; };
    if (!Mm||!Mw||!Vm||isNaN(w)||!hi||!hf) {
      ['cbrRhoDry','cbrPCF','cbrKNm3','cbrSwell','cbrComp','cbrDdAtTest'].forEach(id=>clear(id+suf));
      cbrData[suf] = {};
      return;
    }

    const Ms      = Mw - Mm;
    const rhoWet  = Ms / Vm;           // g/cm³
    const rhoDry  = rhoWet / (1 + w/100);
    const PCF     = rhoDry * 62.428;   // lb/ft³
    const kNm3    = rhoDry * 9.8066;   // kN/m³
    const kgm3    = rhoDry * 1000;     // kg/m³
    const swell   = ((hf - hi) / hi) * 100;
    const compPct = MDD > 0 ? (rhoDry / MDD) * 100 : null;

    cbrData[suf] = { Mm,Mw,Vm,w,hi,hf,Ms,rhoWet,rhoDry,PCF,kNm3,kgm3,swell,compPct };

    const set = (id,val) => { const el=document.getElementById(id); if(el) el.textContent=val; };

    // ρd row — show g/cm³ always as main, but add kg/m³ if imperial selected
    if (isImperial) {
      set('cbrRhoDry'+suf, kgm3.toFixed(1)+' kg/m³');
    } else {
      set('cbrRhoDry'+suf, rhoDry.toFixed(3)+' g/cm³');
    }

    set('cbrPCF'+suf,      PCF.toFixed(1));
    set('cbrKNm3'+suf,     isImperial ? PCF.toFixed(1)+' pcf' : kNm3.toFixed(2)+' kN/m³');
    set('cbrSwell'+suf,    swell.toFixed(2));
    set('cbrDdAtTest'+suf, rhoDry.toFixed(3));
    set('cbrComp'+suf,     compPct !== null ? compPct.toFixed(1)+' %' : '—');
  });
}

// ── D1883 Helper Functions ───────────────────────────────────
function updateCBRTestCondition() {
  const isSoaked = document.getElementById('cbr_soaked')?.checked === true;
  const immGrp  = document.getElementById('cbr_immersionGroup');
  const wcGrp   = document.getElementById('cbr_wcSoakGroup');
  if (immGrp) immGrp.style.opacity = isSoaked ? '1' : '0.4';
  if (wcGrp)  wcGrp.style.opacity  = isSoaked ? '1' : '0.4';
}

function updateSurchargeDisplay() {
  const kg  = parseFloat(document.getElementById('cbr_surchargeKg')?.value)||4.54;
  const lbf = kg * 2.20462;
  const el  = document.getElementById('cbr_surchargeLbf');
  if (el) el.textContent = '= ' + lbf.toFixed(1) + ' lbf';
}

// ── CBR % — supports kN (→ kPa std) and kg (→ kg/cm² std) modes ─
function updateCBRPercentage() {
  const us        = getCBRUnitSystem();
  const isKg      = us === 'kg';
  const corrType  = document.getElementById('cbr_curveType')?.value || 'none';
  const X         = corrType === 'concave' ? (parseFloat(document.getElementById('cbr_correctionX')?.value)||0) : 0;
  let anyResult   = false;

  // Select standard values based on unit system
  const std01 = isKg ? CBR_STD_KGCM2_01 : CBR_STD_KPA_01;  // 70 kg/cm² or 6895 kPa
  const std02 = isKg ? CBR_STD_KGCM2_02 : CBR_STD_KPA_02;  // 105 kg/cm² or 10342 kPa
  const pUnit = isKg ? 'kg/cm²' : 'kPa';

  ['E1','E2','E3'].forEach(suf => {
    let p01, p02;

    if (corrType === 'concave' && X > 0) {
      p01 = getCorrectedPressure(suf, 0.100) || 0;
      p02 = getCorrectedPressure(suf, 0.200) || 0;
      const el01 = document.getElementById('correctedP01Text');
      const el02 = document.getElementById('correctedP02Text');
      if (el01) el01.innerHTML = `@ 0.1″+X=${(0.1+X).toFixed(3)}″ → ${p01.toFixed(isKg?4:1)} ${pUnit}`;
      if (el02) el02.innerHTML = `@ 0.2″+X=${(0.2+X).toFixed(3)}″ → ${p02.toFixed(isKg?4:1)} ${pUnit}`;
    } else {
      p01 = parseFloat(document.getElementById('penetration100'+suf+'pressure')?.value)||0;
      p02 = parseFloat(document.getElementById('penetration200'+suf+'pressure')?.value)||0;
    }

    // CBR = (unit stress / standard stress) × 100
    const cbr01 = p01 > 0 ? (p01 / std01) * 100 : null;
    const cbr02 = p02 > 0 ? (p02 / std02) * 100 : null;
    const cbrFinal = (cbr01 !== null || cbr02 !== null) ? Math.max(cbr01??0, cbr02??0) : null;

    cbrData[suf] = {...cbrData[suf],
      p01_raw: p01, p02_raw: p02,
      p01_kPa: isKg ? p01*98.0665 : p01,   // always store kPa internally
      p02_kPa: isKg ? p02*98.0665 : p02,
      p01_psi: isKg ? p01*14.2233 : p01/6.89476,
      p02_psi: isKg ? p02*14.2233 : p02/6.89476,
      cbr01, cbr02, cbrFinal, pUnit
    };

    const set = (id,val) => { const el=document.getElementById(id); if(el) el.textContent=val; };
    set('cbrValue01'+suf, cbr01!==null ? cbr01.toFixed(1) : '-');
    set('cbrValue02'+suf, cbr02!==null ? cbr02.toFixed(1) : '-');
    set('cbrFinal'+suf,   cbrFinal!==null ? cbrFinal.toFixed(1) : '-');

    const sc = document.getElementById('sumCBR_'+suf);
    if (sc) sc.textContent = cbrFinal!==null ? cbrFinal.toFixed(1)+'%' : '-';
    if (cbrFinal!==null) anyResult = true;
  });

  const box = document.getElementById('cbrSummaryBox');
  if (box) box.style.display = anyResult ? 'flex' : 'none';
}

// ── % Compaction result bar ──────────────────────────────────
function calcCompactionPercent() {
  calculateCBRDensityAndSwell();
  const MDD = parseFloat(document.getElementById('cbr_MDD')?.value)||0;
  const box = document.getElementById('cbr_compactionResult');
  if (!box) return;
  if (!MDD) { box.style.display='none'; return; }

  const lines = ['E1','E2','E3'].slice(0,cbrCurrentTemplate).map(suf => {
    const d = cbrData[suf];
    if (!d?.rhoDry) return null;
    const pct = (d.rhoDry/MDD)*100;
    return `E${suf.slice(1)}: ${pct.toFixed(1)}% ${pct>=95?'✅':'⚠️'}`;
  }).filter(Boolean);

  if (lines.length) {
    box.style.display='flex';
    box.innerHTML = `<span>نسبة الدمك / % Compaction: &nbsp;</span><strong>${lines.join(' &nbsp;|&nbsp; ')}</strong><span style="font-size:.72rem;color:#166534;">&nbsp;(المعيار: ≥95%)</span>`;
  } else box.style.display='none';
}

// ── Charts ────────────────────────────────────────────────────
function drawCBRPenetrationChart() {
  const ctx = document.getElementById('cbrPenetrationChart')?.getContext('2d');
  if (!ctx) return;
  if (cbrPenChart) { cbrPenChart.destroy(); cbrPenChart = null; }

  const isImperial = document.getElementById('cbrUnitImperial')?.checked === true;
  const COLORS = ['#3b82f6','#10b981','#f97316'];
  const NAMES  = ['E1 — 56 ضربة','E2 — 25 ضربة','E3 — 10 ضربات'];
  const corrType = document.getElementById('cbr_curveType')?.value || 'none';
  const X = corrType==='concave' ? (parseFloat(document.getElementById('cbr_correctionX')?.value)||0) : 0;

  // D1883 §1.8: pressure unit depends on selected ring unit system
  const us = getCBRUnitSystem();
  const isKg = us === 'kg';

  // Pressure display conversion
  // If kg mode: values are already in kg/cm² — for chart show kg/cm²
  // If kN mode + imperial display: convert kPa → psi
  // If kN mode + metric display: keep kPa
  let pConv, pUnit;
  if (isKg) {
    pConv = 1;       // already kg/cm²
    pUnit = 'kg/cm²';
  } else if (isImperial) {
    pConv = 1/6.89476;  // kPa → psi
    pUnit = 'psi';
  } else {
    pConv = 1;       // kPa
    pUnit = 'kPa';
  }
  // Convert penetration: mm → inches if imperial
  const xConv = isImperial ? (1/25.4) : 1;
  const xUnit = isImperial ? 'in' : 'mm';
  const stdP01 = isImperial ? 1000*pConv : 1000; // 145.04 psi or 1000 kPa
  const stdP02 = isImperial ? 1500*pConv : 1500;

  const datasets = [];
  let yMaxData = 0;

  ['E1','E2','E3'].forEach((suf,i) => {
    if (i >= cbrCurrentTemplate) return;

    const rawPts = CBR_PENS.map((pen,j) => {
      const p = parseFloat(document.getElementById('penetration'+pen+suf+'pressure')?.value);
      if (isNaN(p)) return null;
      const py = p * pConv;
      const px = CBR_PEN_MM[j] * xConv;
      if (py > yMaxData) yMaxData = py;
      return { x: px, y: py };
    }).filter(Boolean);

    if (!rawPts.length) return;

    datasets.push({
      label: NAMES[i], data: rawPts,
      borderColor: COLORS[i], backgroundColor: COLORS[i]+'25',
      borderWidth: 2.5, pointRadius: 5, pointHoverRadius: 8,
      fill: false, tension: 0.35, spanGaps: false
    });

    // Corrected curve
    if (corrType === 'concave' && X > 0) {
      const corrPts = CBR_PENS.map((pen,j) => {
        const p = parseFloat(document.getElementById('penetration'+pen+suf+'pressure')?.value);
        const newX = CBR_PEN_IN[j] - X;
        if (isNaN(p) || newX < 0) return null;
        return { x: newX * (isImperial ? 1 : 25.4), y: p * pConv };
      }).filter(Boolean);
      if (corrPts.length) {
        datasets.push({
          label: NAMES[i]+' (مصحح)',
          data: corrPts, borderColor: COLORS[i], backgroundColor:'transparent',
          borderWidth:2, borderDash:[6,3], pointRadius:3, fill:false, tension:0.3
        });
      }
    }
  });

  // Y axis max — use actual data max + 20%, minimum reasonable
  const yMaxDefault = isKg ? 200 : (isImperial ? 400 : 2800);
  const yMax = yMaxData > 0 ? Math.ceil((yMaxData * 1.20) / 50) * 50 : yMaxDefault;
  const xMax = isImperial ? 0.55 : 14;

  // D1883 §10.2 Standard reference lines — using actual data yMax to prevent scale inflation
  // Standard reference values for current unit
  const std01_display = isKg ? CBR_STD_KGCM2_01 : (isImperial ? CBR_STD_PSI_01 : CBR_STD_KPA_01);
  const std02_display = isKg ? CBR_STD_KGCM2_02 : (isImperial ? CBR_STD_PSI_02 : CBR_STD_KPA_02);
  const std01_label   = isKg ? `★ 0.1" std (70 kg/cm²)` : (isImperial ? `★ 0.1" std (1000 psi)` : `★ 0.1" std (6895 kPa = 1000 psi)`);
  const std02_label   = isKg ? `★ 0.2" std (105 kg/cm²)` : (isImperial ? `★ 0.2" std (1500 psi)` : `★ 0.2" std (10342 kPa = 1500 psi)`);

  if (datasets.length > 0 && yMaxData > 0) {
    // x coordinates for 0.1" and 0.2" in current x-unit
    const std01x = isImperial ? 0.100 : 2.54;
    const std02x = isImperial ? 0.200 : 5.08;
    // Vertical lines at standard penetrations
    datasets.push({
      label: std01_label,
      data:[{x:std01x, y:0},{x:std01x, y:yMax}],
      borderColor:'#dc2626', borderDash:[5,4], borderWidth:1.5,
      pointRadius:0, fill:false, tension:0
    });
    datasets.push({
      label: std02_label,
      data:[{x:std02x, y:0},{x:std02x, y:yMax}],
      borderColor:'#f59e0b', borderDash:[5,4], borderWidth:1.5,
      pointRadius:0, fill:false, tension:0
    });
    // Horizontal reference at standard stress values
    if (std01_display <= yMax) {
      datasets.push({
        label: isKg ? '— 70 kg/cm² level' : (isImperial ? '— 1000 psi level' : '— 6895 kPa level'),
        data:[{x:0,y:std01_display},{x:xMax,y:std01_display}],
        borderColor:'#dc262640', borderDash:[3,6], borderWidth:1,
        pointRadius:0, fill:false, tension:0
      });
    }
    if (std02_display <= yMax) {
      datasets.push({
        label: isKg ? '— 105 kg/cm² level' : (isImperial ? '— 1500 psi level' : '— 10342 kPa level'),
        data:[{x:0,y:std02_display},{x:xMax,y:std02_display}],
        borderColor:'#f59e0b40', borderDash:[3,6], borderWidth:1,
        pointRadius:0, fill:false, tension:0
      });
    }
  } else {
    datasets.push({
      label:'أدخل بيانات الاختراق — Enter penetration data',
      data:[{x:0,y:0},{x:xMax,y:0}],
      borderColor:'#e2e8f0', borderWidth:1, pointRadius:0, fill:false
    });
  }

  const xLabel = isImperial
    ? 'الاختراق — Penetration (inches) | D1883 §9.3'
    : 'الاختراق — Penetration (mm) | D1883 §9.3';
  const yLabel = isKg
    ? 'الإجهاد على الكباسة — Stress on Piston (kg/cm²)'
    : (isImperial
        ? 'الإجهاد على الكباسة — Stress on Piston (psi) | D1883 §10.1'
        : 'الإجهاد على الكباسة — Stress on Piston (kPa) | D1883 §10.1');

  const xTickLabels_mm = {
    0:'0', 0.635:'0.025"', 1.27:'0.05"', 1.91:'0.075"',
    2.54:'0.1"', 3.18:'0.125"', 3.81:'0.15"', 4.45:'0.175"',
    5.08:'0.2"', 7.62:'0.3"', 10.16:'0.4"', 12.70:'0.5"'
  };
  const xTickLabels_in = {
    0:'0', 0.025:'0.025"', 0.05:'0.05"', 0.075:'0.075"',
    0.1:'0.1"', 0.125:'0.125"', 0.15:'0.15"', 0.175:'0.175"',
    0.2:'0.2"', 0.3:'0.3"', 0.4:'0.4"', 0.5:'0.5"'
  };
  const xTickLabels = isImperial ? xTickLabels_in : xTickLabels_mm;

  cbrPenChart = new Chart(ctx, {
    type: 'line',
    data: { datasets },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      parsing: false,
      scales: {
        x: {
          type: 'linear', min: 0, max: xMax,
          title: { display:true, text: xLabel, font:{size:12,weight:'bold'}, color:'#374151' },
          grid: { color:'rgba(0,0,0,0.07)' },
          ticks: {
            callback: v => {
              // round to avoid floating point issues
              const key = Object.keys(xTickLabels).find(k => Math.abs(parseFloat(k)-v) < 0.001);
              return key !== undefined ? xTickLabels[key] : '';
            },
            maxTicksLimit: 13
          }
        },
        y: {
          min: 0, max: yMax,
          title: { display:true, text: yLabel, font:{size:12,weight:'bold'}, color:'#374151' },
          grid: { color:'rgba(0,0,0,0.07)' }
        }
      },
      plugins: {
        legend: { position:'top', labels:{ font:{size:11}, boxWidth:14, usePointStyle:true } },
        tooltip: {
          callbacks: {
            label: c => {
              const xv = c.parsed.x;
              const yv = c.parsed.y;
              const xIn = isImperial ? xv.toFixed(3)+'"' : (xv/25.4).toFixed(3)+'"';
              const xMm = isImperial ? (xv*25.4).toFixed(2)+'mm' : xv.toFixed(2)+'mm';
              return `${c.dataset.label}: ${yv.toFixed(1)} ${pUnit} @ ${xIn} (${xMm})`;
            }
          }
        }
      }
    }
  });
}

function drawCBRDensityChart() {
  const ctr = document.getElementById('cbrDensityChartContainer');
  const ctx = document.getElementById('cbrDensityChart')?.getContext('2d');
  if (!ctx) return;
  const isImperial = document.getElementById('cbrUnitImperial')?.checked === true;

  // Build 3 mold data points — always show all available specimens
  const specData = [
    { suf:'E3', blows:10, color:'#f97316' },
    { suf:'E2', blows:25, color:'#10b981' },
    { suf:'E1', blows:56, color:'#3b82f6' }
  ];

  const availablePts = specData.map(s => {
    const d = cbrData[s.suf];
    if (!d?.rhoDry) return null;
    const yVal = isImperial ? d.PCF : d.rhoDry;
    return { x: s.blows, y: yVal, color: s.color, label: s.blows+' blows' };
  }).filter(Boolean);

  if (!availablePts.length) { ctr.style.display='none'; return; }
  ctr.style.display = 'block';
  if (cbrDensChart) { cbrDensChart.destroy(); cbrDensChart = null; }

  const yLabel = isImperial ? 'وزن الوحدة الجاف — Dry Unit Weight (pcf)' : 'الكثافة الجافة — Dry Density (g/cm³)';

  // Line connecting points + individual colored points per specimen
  const lineDataset = {
    label: isImperial ? 'γd (pcf)' : 'ρd (g/cm³)',
    data: availablePts.map(p=>({x:p.x, y:p.y})),
    borderColor: '#6366f1',
    backgroundColor: '#6366f122',
    borderWidth: 2.5,
    pointRadius: availablePts.map(() => 8),
    pointBackgroundColor: availablePts.map(p => p.color),
    pointBorderColor: availablePts.map(p => p.color),
    fill: true, tension: 0.3
  };

  // MDD reference line if available
  const MDD = parseFloat(document.getElementById('cbr_MDD')?.value)||0;
  const mddDatasets = [];
  if (MDD > 0) {
    const mddY = isImperial ? MDD * 62.428 : MDD;
    mddDatasets.push({
      label: isImperial ? `MDD = ${(MDD*62.428).toFixed(1)} pcf` : `MDD = ${MDD} g/cm³`,
      data:[{x:5,y:mddY},{x:60,y:mddY}],
      borderColor:'#dc2626', borderDash:[6,3], borderWidth:2,
      pointRadius:0, fill:false
    });
  }

  cbrDensChart = new Chart(ctx, {
    type: 'line',
    data: { datasets: [lineDataset, ...mddDatasets] },
    options: {
      responsive: true, maintainAspectRatio: false, parsing: false,
      scales: {
        x: {
          type:'linear', min:5, max:60,
          title: { display:true, text:'عدد الضربات لكل طبقة — Blows per Layer', font:{weight:'bold',size:12} },
          ticks: { callback: v => [10,25,56].includes(v) ? v+' ضربة' : '' }
        },
        y: { title: { display:true, text: yLabel, font:{weight:'bold',size:12} } }
      },
      plugins: {
        legend: { position:'top', labels:{ font:{size:11}, usePointStyle:true } },
        tooltip: {
          callbacks: {
            label: c => {
              const unit = isImperial ? 'pcf' : 'g/cm³';
              return `${c.dataset.label}: ${c.parsed.y.toFixed(isImperial?1:3)} ${unit} @ ${c.parsed.x} blows`;
            }
          }
        }
      }
    }
  });
}

function drawCBRvsDensityChart() {
  const ctr = document.getElementById('cbrVsDensityChartContainer');
  const ctx = document.getElementById('cbrVsDensityChart')?.getContext('2d');
  if (!ctx) return;
  const isImperial = document.getElementById('cbrUnitImperial')?.checked === true;

  const allPts = ['E3','E2','E1'].map((s,i)=>{
    const d=cbrData[s];
    if (!d?.rhoDry || d?.cbrFinal==null) return null;
    const xVal = isImperial ? d.PCF : d.rhoDry;
    return { x:xVal, y:d.cbrFinal, blows:[10,25,56][i] };
  }).filter(Boolean);

  if (!allPts.length){ctr.style.display='none';return;}
  ctr.style.display='block';
  if (cbrVsChart) { cbrVsChart.destroy(); cbrVsChart = null; }

  const xLabel = isImperial ? 'وزن الوحدة الجاف — Dry Unit Weight (pcf)' : 'الكثافة الجافة — Dry Density (g/cm³)';

  cbrVsChart = new Chart(ctx,{
    type:'line',
    data:{datasets:[{
      label: isImperial ? 'CBR% vs γd (pcf)' : 'CBR% vs ρd (g/cm³)',
      data: allPts.map(p=>({x:p.x,y:p.y})),
      borderColor:'#10b981', backgroundColor:'#10b98118',
      pointRadius:9, pointBorderWidth:2,
      pointBackgroundColor:['#f97316','#10b981','#3b82f6'].slice(0,allPts.length),
      fill:true, tension:0.35
    }]},
    options:{
      responsive:true, maintainAspectRatio:false, parsing:false,
      scales:{
        x:{ type:'linear', title:{display:true, text: xLabel, font:{weight:'bold',size:12}} },
        y:{ beginAtZero:false, title:{display:true, text:'CBR %', font:{weight:'bold',size:12}} }
      },
      plugins:{
        legend:{position:'top'},
        tooltip:{
          callbacks:{
            label: c => {
              const u = isImperial ? 'pcf' : 'g/cm³';
              const pt = allPts.find(p=>Math.abs(p.x-c.parsed.x)<0.01);
              return `CBR=${c.parsed.y.toFixed(1)}% @ ${c.parsed.x.toFixed(isImperial?1:3)} ${u}${pt?' ('+pt.blows+' blows)':''}`;
            }
          }
        }
      }
    }
  });
}

function drawCBRSwellChart() {
  const ctr = document.getElementById('cbrSwellChartContainer');
  const ctx = document.getElementById('cbrSwellChart')?.getContext('2d');
  if (!ctx) return;
  const sufOrder=['E3','E2','E1']; const blows=[10,25,56];
  const pts=blows.map((b,i)=>{const d=cbrData[sufOrder[i]]; return d?.swell!=null?{b,s:d.swell}:null;}).filter(Boolean);
  if (!pts.length){ctr.style.display='none';return;}
  ctr.style.display='block';
  if (cbrSwChart) { cbrSwChart.destroy(); cbrSwChart = null; }
  cbrSwChart = new Chart(ctx,{
    type:'bar',
    data:{
      labels:pts.map(p=>p.b+' ضربة'),
      datasets:[{label:'Swell %',data:pts.map(p=>parseFloat(p.s.toFixed(2))),
        backgroundColor:['#fbbf24','#f97316','#ef4444'].slice(0,pts.length),
        borderColor:['#d97706','#ea580c','#dc2626'].slice(0,pts.length),borderWidth:2}]
    },
    options:{
      responsive:true, maintainAspectRatio:false,
      scales:{y:{beginAtZero:true,title:{display:true,text:'Swell %',font:{weight:'bold',size:12}}}},
      plugins:{legend:{display:false},
        tooltip:{callbacks:{label: c=>`Swell = ${c.parsed.y.toFixed(2)} %`}}
      }
    }
  });
}

// ── Main Trigger ─────────────────────────────────────────────
function updateCBRCalculations() {
  calculateCBRDensityAndSwell();
  updateCBRPercentage();
  calcCompactionPercent();
  drawCBRPenetrationChart();
  drawCBRDensityChart();
  drawCBRvsDensityChart();
  drawCBRSwellChart();
}

function updateCBRUnitsDisplay() {
  // Recalculate everything with new unit system
  calculateCBRDensityAndSwell();
  updateCBRPercentage();
  calcCompactionPercent();
  // Redraw all charts with correct units
  drawCBRPenetrationChart();
  drawCBRDensityChart();
  drawCBRvsDensityChart();
  drawCBRSwellChart();
}function calculateCBRAll()       { updateCBRCalculations(); }

// ── Demo Data (all 11 D1883 points) ─────────────────────────
const CBR_DEMO = {
  E1:{stress:56,Mm:4050,Mw:6510,Vm:2310,w:12.0,hi:127.0,hf:128.6,
      p025:{r:88, p:58 }, p050:{r:175,p:245}, p075:{r:272,p:381},
      p100:{r:365,p:511}, p125:{r:455,p:637}, p150:{r:547,p:766},
      p175:{r:641,p:898}, p200:{r:737,p:1031},p300:{r:980,p:1372},
      p400:{r:1150,p:1610},p500:{r:1270,p:1778}},
  E2:{stress:25,Mm:4050,Mw:6370,Vm:2310,w:12.5,hi:127.0,hf:129.5,
      p025:{r:74, p:49 }, p050:{r:147,p:206}, p075:{r:223,p:312},
      p100:{r:301,p:421}, p125:{r:378,p:529}, p150:{r:456,p:638},
      p175:{r:533,p:746}, p200:{r:611,p:855}, p300:{r:820,p:1148},
      p400:{r:950,p:1330},p500:{r:1050,p:1470}},
  E3:{stress:10,Mm:4050,Mw:6210,Vm:2310,w:13.0,hi:127.0,hf:130.8,
      p025:{r:63, p:42 }, p050:{r:126,p:176}, p075:{r:190,p:266},
      p100:{r:252,p:353}, p125:{r:315,p:441}, p150:{r:379,p:530},
      p175:{r:442,p:619}, p200:{r:506,p:708}, p300:{r:690,p:966},
      p400:{r:820,p:1148},p500:{r:910,p:1274}}
};

function loadDemoCBR() {
    if (typeof demoProject === 'function') demoProject();
  const g = id => document.getElementById(id);
  if(g('cbr_projectName')) g('cbr_projectName').value='Demo Project';
  if(g('cbr_sampleId'))    g('cbr_sampleId').value='B-1-3';
  if(g('cbr_engineer'))    g('cbr_engineer').value='م. محمد القصبي';
  if(g('cbr_testDate'))    g('cbr_testDate').value=new Date().toISOString().slice(0,10);
  if(g('cbr_ringNo'))      g('cbr_ringNo').value='R-04';
  if(g('cbr_ringFactor'))  g('cbr_ringFactor').value='0.0025'; /* ASSUMED demo ring factor kN/div, so demo dial readings agree with demo kPa */
  if(g('cbr_pistonArea'))  g('cbr_pistonArea').value='19.35';
  // Initialize unit system UI state
  onCBRUnitSystemChange();
  if(g('cbr_MDD'))         g('cbr_MDD').value='1.920';
  if(g('cbr_OMC'))         g('cbr_OMC').value='12.0';
  if(g('cbr_immersionHrs')) g('cbr_immersionHrs').value='96';
  if(g('cbr_surchargeKg')) g('cbr_surchargeKg').value='4.54';
  updateSurchargeDisplay();
  // Water content after soaking top 1"
  if(g('cbr_wcSoakE1')) g('cbr_wcSoakE1').value='12.8';
  if(g('cbr_wcSoakE2')) g('cbr_wcSoakE2').value='13.2';
  if(g('cbr_wcSoakE3')) g('cbr_wcSoakE3').value='13.6';
  // Set soaked
  const soakedEl=g('cbr_soaked'); if(soakedEl) soakedEl.checked=true;

  // All 11 penetration keys
  const penKey = {
    p025:'025', p050:'050', p075:'075', p100:'100', p125:'125',
    p150:'150', p175:'175', p200:'200', p300:'300', p400:'400', p500:'500'
  };

  for (let suf in CBR_DEMO) {
    const d = CBR_DEMO[suf];
    const s = (id,v) => { const el=g(id); if(el) el.value=v; };
    s('cbrStress'+suf,d.stress); s('cbrMm'+suf,d.Mm); s('cbrMw'+suf,d.Mw);
    s('cbrVm'+suf,d.Vm); s('cbrWater'+suf,d.w);
    s('cbrHeightInit'+suf,d.hi); s('cbrHeightFin'+suf,d.hf);
    for (let pk in penKey) {
      const pen=penKey[pk];
      if (d[pk]) {
        s('penetration'+pen+suf+'reading',  Math.round(d[pk].p*19.35e-4/0.0025));
        s('penetration'+pen+suf+'pressure', d[pk].p);
      }
    }
  }
  g('cbr_template_3').checked=true;
  handleCBRTemplateChange('3');
  updateCBRCalculations();
}

function resetCBRForm() {
  const sec=document.getElementById('sectionCBR');
  if(sec) {
    sec.querySelectorAll('input[type=number],input[type=text],input[type=date]').forEach(el=>{
      if(el.id!=='cbr_pistonArea' && el.id!=='cbr_immersionHrs' && el.id!=='cbr_surchargeKg') el.value='';
    });
    const pistonEl=document.getElementById('cbr_pistonArea');
    if(pistonEl) pistonEl.value='19.35';
    const immEl=document.getElementById('cbr_immersionHrs');
    if(immEl) immEl.value='96';
    const srchEl=document.getElementById('cbr_surchargeKg');
    if(srchEl) srchEl.value='4.54';
    sec.querySelectorAll('span[id]').forEach(el=>{if(/cbr|Cbr/.test(el.id)) el.textContent='-';});
  }
  // Reset radios
  const soakedEl=document.getElementById('cbr_soaked');
  if(soakedEl) soakedEl.checked=true;
  document.getElementById('cbr_template_1').checked=true;
  const corrEl=document.getElementById('cbr_curveType');
  if(corrEl) corrEl.value='none';
  handleCBRTemplateChange('1');
  [cbrPenChart,cbrDensChart,cbrVsChart,cbrSwChart].forEach(c=>{if(c){c.destroy();}});
  cbrPenChart=cbrDensChart=cbrVsChart=cbrSwChart=null;
  ['cbrDensityChartContainer','cbrVsDensityChartContainer','cbrSwellChartContainer','cbr_compactionResult','cbrSummaryBox']
    .forEach(id=>{const el=document.getElementById(id); if(el) el.style.display='none';});
  cbrData={E1:{},E2:{},E3:{}};
  updateSurchargeDisplay();
}

// ── Professional 2-Page Report ───────────────────────────────
async function generateCBRReport() {
  // ── Ensure all calculations are up to date before reading cbrData ──
  recalcPressuresFromReadings();   // recalc pressure from dial readings × ring factor
  updateCBRCalculations();         // then recalc density, CBR%, charts

  const isImperial  = document.getElementById('cbrUnitImperial')?.checked === true;
  const ringUS      = getCBRUnitSystem();
  const isSoaked    = document.getElementById('cbr_soaked')?.checked !== false;
  const g           = id => document.getElementById(id)?.value || '—';
  const _rc = id => (document.getElementById(id)?.value?.trim() || '');
  const _dc = id => _rc(id) || '—';
  const proj      = _dc('gpi_project')    || _dc('cbr_projectName');
  const sampleId  = _dc('gpi_sampleId')   || _dc('cbr_sampleId');
  const engineer  = _dc('gpi_engineer')   || _dc('cbr_engineer');
  const testDate  = _dc('gpi_testDate')   || _dc('cbr_testDate');
  const ambTemp   = _rc('gpi_ambTemp') || '';
  const humidity  = _rc('gpi_humidity') || '';
  const ringNo      = g('cbr_ringNo');
  const rf          = g('cbr_ringFactor');
  const area        = g('cbr_pistonArea');
  const calibDt     = g('cbr_calibDate');
  const MDD         = g('cbr_MDD');
  const OMC         = g('cbr_OMC');
  const proctorStd  = document.getElementById('cbr_proctorStd')?.value || 'D1557';
  const immHrs      = g('cbr_immersionHrs');
  const srchKg      = g('cbr_surchargeKg');
  const srchLbf     = srchKg !== '—' ? (parseFloat(srchKg)*2.20462).toFixed(1) : '—';
  const n           = cbrCurrentTemplate;
  const suffs       = ['E1','E2','E3'].slice(0, n);
  const blowsMap    = {E1:56, E2:25, E3:10};
  const now         = new Date().toLocaleString('en-GB');
  const unitSystem  = `${isImperial ? 'Imperial (psi/pcf)' : 'Metric SI (kPa/g·cm⁻³)'} | Ring: ${ringUS}/div → ${ringUS==='kg' ? 'kg/cm²' : 'kPa'}`;

  // ── Build table rows ──────────────────────────────────────────
  let densityRows = '', cbrRows = '', penRows = '';

  suffs.forEach(suf => {
    const d   = cbrData[suf] || {};
    const rd  = d.rhoDry  != null ? d.rhoDry.toFixed(3)           : '—';
    const kn  = d.kNm3    != null ? d.kNm3.toFixed(2)             : '—';
    const pcf = d.PCF     != null ? d.PCF.toFixed(1)              : '—';
    const sw  = d.swell   != null ? d.swell.toFixed(2)            : '—';
    const cp  = d.compPct != null ? d.compPct.toFixed(1) + '%'    : '—';
    const wcs = g('cbr_wcSoak'+suf);

    // Primary density display per D1883 §10.3 / §11.3.3
    const dryWt_primary = isImperial
      ? (d.PCF != null ? d.PCF.toFixed(1) + ' lbf/ft³' : '—')
      : (d.rhoDry != null ? d.rhoDry.toFixed(3) + ' g/cm³' : '—');
    const dryWt_SI = `${rd} g/cm³ | ${kn} kN/m³ | ${pcf} pcf`;

    densityRows += `<tr>
      <td style="font-weight:700">${blowsMap[suf]} blows (${suf})</td>
      <td>${dryWt_primary}</td>
      <td style="font-size:.72rem;color:#475569">${dryWt_SI}</td>
      <td>${sw} %</td>
      <td>${cp}</td>
      <td>${wcs} %</td>
    </tr>`;

    // CBR per D1883 §10.2 — standard: 1000 psi (6.9 MPa) & 1500 psi (10.3 MPa)
    // Read pressure directly from inputs as authoritative source (covers both ring-calc and manual entry)
    const us = getCBRUnitSystem();
    const isKgReport = us === 'kg';
    const p01raw = parseFloat(document.getElementById('penetration100'+suf+'pressure')?.value) || 0;
    const p02raw = parseFloat(document.getElementById('penetration200'+suf+'pressure')?.value) || 0;
    // Convert to kPa and psi for display
    const p01kPa_val = isKgReport ? p01raw * 98.0665 : p01raw;
    const p02kPa_val = isKgReport ? p02raw * 98.0665 : p02raw;
    const p01psi_val = isKgReport ? p01raw * 14.2233 : p01raw / 6.89476;
    const p02psi_val = isKgReport ? p02raw * 14.2233 : p02raw / 6.89476;
    // CBR standards
    const std01 = isKgReport ? 70 : 6895;
    const std02 = isKgReport ? 105 : 10342;
    const cbr01_val = p01raw > 0 ? (p01kPa_val / std01) * 100 : null;
    const cbr02_val = p02raw > 0 ? (p02kPa_val / std02) * 100 : null;
    const cbrFin_val = (cbr01_val !== null || cbr02_val !== null) ? Math.max(cbr01_val??0, cbr02_val??0) : null;

    const p01kPa = p01raw > 0 ? p01kPa_val.toFixed(1) : '—';
    const p02kPa = p02raw > 0 ? p02kPa_val.toFixed(1) : '—';
    const p01psi = p01raw > 0 ? p01psi_val.toFixed(1) : '—';
    const p02psi = p02raw > 0 ? p02psi_val.toFixed(1) : '—';
    const c01    = cbr01_val  !== null ? cbr01_val.toFixed(1)  : '—';
    const c02    = cbr02_val  !== null ? cbr02_val.toFixed(1)  : '—';
    const cf     = cbrFin_val !== null ? cbrFin_val.toFixed(1) : '—';
    const useP   = (cbr02_val !== null && cbr01_val !== null && cbr02_val > cbr01_val)
                   ? '<span style="color:#dc2626;font-size:.7rem">★ Uses 0.2″</span>' : '';
    // Update cbrData with fresh values for summary
    if (p01raw > 0 || p02raw > 0) {
      cbrData[suf] = {...(cbrData[suf]||{}),
        p01_kPa: p01kPa_val, p02_kPa: p02kPa_val,
        p01_psi: p01psi_val, p02_psi: p02psi_val,
        cbr01: cbr01_val, cbr02: cbr02_val, cbrFinal: cbrFin_val
      };
    }

    cbrRows += `<tr>
      <td style="font-weight:700">${blowsMap[suf]} blows (${suf})</td>
      <td>${p01psi} psi<br><span style="font-size:.68rem;color:#6b7280">(${p01kPa} kPa)</span></td>
      <td>${c01} %</td>
      <td>${p02psi} psi<br><span style="font-size:.68rem;color:#6b7280">(${p02kPa} kPa)</span></td>
      <td>${c02} %</td>
      <td style="font-weight:900;color:#1d4ed8;font-size:1.1em">${cf} % ${useP}</td>
    </tr>`;

  }); // end suffs.forEach (density + CBR rows)

  // ── Penetration table — side-by-side columns per specimen ──
  // One row per penetration depth, columns: Depth | E1 reading | E1 kPa | E2 reading | E2 kPa | ...
  const pens = [
    ['025','0.025″','0.64'], ['050','0.050″','1.27'],
    ['075','0.075″','1.91'], ['100','0.100″','2.54'],
    ['125','0.125″','3.18'], ['150','0.150″','3.81'],
    ['175','0.175″','4.45'], ['200','0.200″','5.08'],
    ['300','0.300″','7.62'], ['400','0.400″','10.16'],
    ['500','0.500″','12.70']
  ];
  const isKgMode = ringUS === 'kg';
  const pLabel = isKgMode ? 'kg/cm²' : 'kPa';

  // Build header row for penetration table
  let penHeader = `<tr>
    <th rowspan="2">Pen. (in)</th>
    <th rowspan="2">Pen. (mm)</th>`;
  suffs.forEach(suf => {
    penHeader += `<th colspan="2" style="background:linear-gradient(135deg,${suf==='E1'?'#1e3a5f,#2d5a87':suf==='E2'?'#065f46,#047857':'#7c2d12,#b45309'});">
      ${suf} — ${blowsMap[suf]} blows</th>`;
  });
  penHeader += `</tr><tr>`;
  suffs.forEach(() => {
    penHeader += `<th>Dial Reading<br>(div)</th><th>${pLabel}<br>Pressure</th>`;
  });
  penHeader += `</tr>`;

  pens.forEach(([pen, inStr, mmStr]) => {
    const isSt = pen === '100' || pen === '200';
    const rowBg = isSt ? 'background:#fef9c3;' : '';
    const fw    = isSt ? 'font-weight:700;' : '';
    let row = `<tr style="${rowBg}">
      <td style="${fw}">${inStr}${isSt?' ★':''}</td>
      <td style="${fw}">${mmStr}${isSt?' ★':''}</td>`;
    suffs.forEach(suf => {
      const rEl  = document.getElementById('penetration'+pen+suf+'reading');
      const pEl  = document.getElementById('penetration'+pen+suf+'pressure');
      const rVal = rEl?.value || '—';
      const pVal = pEl?.value || '—';
      const pNum = parseFloat(pVal);
      const pDisplay = (!isNaN(pNum) && pVal !== '—') ? pNum.toFixed(isKgMode ? 4 : 1) : '—';
      row += `<td style="${fw}">${rVal}</td>
              <td style="${fw}${isSt?'color:#1d4ed8;':''}">${pDisplay}</td>`;
    });
    row += `</tr>`;
    penRows += row;
  });

  // ── Summary cards ──────────────────────────────────────────────
  const summaryHtml = suffs.map(suf => {
    const d  = cbrData[suf] || {};
    const cf = d.cbrFinal != null ? d.cbrFinal.toFixed(1) : '—';
    const rd = d.rhoDry   != null ? d.rhoDry.toFixed(3)   : '—';
    const sw = d.swell    != null ? d.swell.toFixed(2)     : '—';
    const cp = d.compPct  != null ? d.compPct.toFixed(1)   : '—';
    const pcf = d.PCF     != null ? d.PCF.toFixed(1)       : '—';
    return `<div style="flex:1;text-align:center;padding:10px 6px;border-left:1px solid #bfdbfe;">
      <div style="font-size:1.9rem;font-weight:900;color:#1d4ed8;line-height:1">${cf}%</div>
      <div style="font-size:.7rem;font-weight:700;color:#1e40af;margin-top:3px">CBR — ${blowsMap[suf]} blows (${suf})</div>
      <div style="font-size:.65rem;color:#475569;margin-top:3px;line-height:1.5">
        ρd = ${rd} g/cm³ | γd = ${pcf} pcf<br>
        Swell = ${sw}% | Comp = ${cp}%
      </div>
    </div>`;
  }).join('');

  // ── Ensure all charts are rendered & visible for capture ────
  const hiddenContainers = ['cbrDensityChartContainer','cbrVsDensityChartContainer','cbrSwellChartContainer'];
  const prevDisplay = {};
  hiddenContainers.forEach(id => {
    const el = document.getElementById(id);
    if (el) { prevDisplay[id] = el.style.display; el.style.display = 'block'; }
  });

  // Show loading indicator
  const modal   = document.getElementById('cbrReportModal');
  const content = document.getElementById('cbrReportContent');
  modal.style.display = 'block';
  content.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:60vh;gap:18px;color:#1e3a5f;">
    <div style="font-size:2.5rem;">⏳</div>
    <div style="font-size:1.1rem;font-weight:700;">Generating Report...</div>
    <div style="font-size:.85rem;color:#64748b;">Rendering charts — Please wait</div>
  </div>`;

  // Force all charts to redraw — call twice to ensure hidden charts get rendered
  updateCBRCalculations();
  await new Promise(resolve => setTimeout(resolve, 200));
  updateCBRCalculations();

  // Force Chart.js instances to resize now that containers are visible
  // Set explicit pixel dimensions on the canvas elements before resize
  const chartSizes = {
    'cbrPenetrationChart': {w: 900, h: 380},
    'cbrDensityChart':     {w: 700, h: 320},
    'cbrVsDensityChart':   {w: 700, h: 320},
    'cbrSwellChart':       {w: 700, h: 320},
  };
  Object.entries(chartSizes).forEach(([id, {w, h}]) => {
    const c = document.getElementById(id);
    if (c) { c.style.width = w+'px'; c.style.height = h+'px'; }
  });

  [cbrPenChart, cbrDensChart, cbrVsChart, cbrSwChart].forEach(ch => {
    if (ch) { try { ch.resize(); ch.update('none'); } catch(e){} }
  });

  // Wait generously for all Chart.js animations to complete
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await new Promise(resolve => setTimeout(resolve, 1200));

  // ── Capture charts as base64 images ─────────────────────────
  function getCanvasImg(id, targetW = 900, targetH = 320) {
    const canvas = document.getElementById(id);
    if (!canvas || canvas.width === 0 || canvas.height === 0) return null;
    try {
      const offscreen = document.createElement('canvas');
      // Use max of actual size vs target — never downscale
      offscreen.width  = Math.max(canvas.width,  targetW);
      offscreen.height = Math.max(canvas.height, targetH);
      const ctx2 = offscreen.getContext('2d');
      ctx2.fillStyle = '#ffffff';
      ctx2.fillRect(0, 0, offscreen.width, offscreen.height);
      // Scale to fill the offscreen canvas
      ctx2.drawImage(canvas, 0, 0, offscreen.width, offscreen.height);
      return offscreen.toDataURL('image/png');
    } catch(e) { return null; }
  }

  // ── Collect chart data directly (no canvas capture — renders fresh in iframe) ──
  const isKg_chart = ringUS === 'kg';
  const pConv_chart = isKg_chart ? 1 : 1;
  const pUnit_chart = isKg_chart ? 'kg/cm²' : 'kPa';
  const xUnit_chart = 'mm';

  // Penetration datasets
  const penColors = ['#2563eb','#059669','#d97706'];
  const penNames  = [`E1 — 56 blows`, `E2 — 25 blows`, `E3 — 10 blows`];
  const penDatasets = [];
  let penYmax = 0;
  suffs.forEach((suf, i) => {
    const pts = CBR_PENS.map((pen, j) => {
      const p = parseFloat(document.getElementById('penetration'+pen+suf+'pressure')?.value);
      if (isNaN(p) || p <= 0) return null;
      if (p > penYmax) penYmax = p;
      return { x: CBR_PEN_MM[j], y: p };
    }).filter(Boolean);
    if (pts.length) penDatasets.push({ label: penNames[i], data: pts, color: penColors[i] });
  });
  const penYMax = penYmax > 0 ? Math.ceil((penYmax * 1.18) / 100) * 100 : 3000;
  // Standard lines
  const std01x = 2.54, std02x = 5.08;
  const std01y = isKg_chart ? 70 : 6895;
  const std02y = isKg_chart ? 105 : 10342;

  // Density datasets
  const densSpecData = suffs.map((suf,i) => {
    const d = cbrData[suf] || {};
    return d.rhoDry ? { blows: blowsMap[suf], val: d.rhoDry, color: penColors[i] } : null;
  }).filter(Boolean);
  const mddVal = parseFloat(document.getElementById('cbr_MDD')?.value) || 0;

  // Swell datasets — only include when soaked test (unsoaked = no swell data)
  const swellData = isSoaked ? suffs.map((suf,i) => {
    const d = cbrData[suf] || {};
    return d.swell != null ? { blows: blowsMap[suf], val: parseFloat(d.swell.toFixed(2)), color: penColors[i] } : null;
  }).filter(Boolean) : [];

  // CBR vs Density
  const cbrVsDensData = suffs.map((suf,i) => {
    const d = cbrData[suf] || {};
    // use freshly computed cbrFinal from inputs
    const p01r = parseFloat(document.getElementById('penetration100'+suf+'pressure')?.value)||0;
    const p02r = parseFloat(document.getElementById('penetration200'+suf+'pressure')?.value)||0;
    const p01k = isKg_chart ? p01r*98.0665 : p01r;
    const p02k = isKg_chart ? p02r*98.0665 : p02r;
    const c01  = p01r > 0 ? (p01k/(isKg_chart?6895:6895))*100 : null;
    const c02  = p02r > 0 ? (p02k/(isKg_chart?10342:10342))*100 : null;
    const cf   = (c01||c02) ? Math.max(c01??0,c02??0) : null;
    return (d.rhoDry && cf != null) ? { x: d.rhoDry, y: cf, color: penColors[i], blows: blowsMap[suf] } : null;
  }).filter(Boolean);

  // Serialize chart data for iframe
  const chartJSON = JSON.stringify({ penDatasets, penYMax, std01x, std02x, std01y, std02y, pUnit: pUnit_chart,
    densSpecData, mddVal, swellData, cbrVsDensData, suffs, blowsMap });

  // ── Restore hidden containers ─────────────────────────────────
  hiddenContainers.forEach(id => {
    const el = document.getElementById(id);
    if (el && prevDisplay[id] !== undefined) el.style.display = prevDisplay[id];
  });
  Object.keys(chartSizes).forEach(id => {
    const c = document.getElementById(id);
    if (c) { c.style.width = ''; c.style.height = ''; }
  });
  [cbrPenChart, cbrDensChart, cbrVsChart, cbrSwChart].forEach(ch => {
    if (ch) { try { ch.resize(); } catch(e){} }
  });
  const reportHTML = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="UTF-8">
<title>CBR Report — ${proj}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap');
*{font-family:'Cairo',sans-serif;margin:0;padding:0;box-sizing:border-box;}
body{background:#f1f5f9;color:#111;font-size:9.5px;}
.page{width:210mm;height:297mm;margin:0 auto 20px;background:white;
  padding:6mm 9mm 8mm;box-shadow:0 4px 20px rgba(0,0,0,.18);
  page-break-after:always;position:relative;overflow:hidden;}
.page:first-of-type{display:flex;flex-direction:column}.page:first-of-type .footer{margin-top:auto}
.page:last-child{page-break-after:avoid;}

/* Header */
.hdr{display:flex;justify-content:space-between;align-items:flex-start;border:2px solid #111;padding:6px 10px;margin-bottom:0;}
.hdr-left{display:flex;flex-direction:column;justify-content:center;}
.hdr-company{font-size:1.2rem;font-weight:900;letter-spacing:0.03em;color:#111;}
.hdr-sub{font-size:.68rem;color:#444;margin-top:1px;}
.hdr-right{text-align:right;}
.hdr-page{font-size:.78rem;font-weight:700;color:#111;}
.hdr-title{font-size:1rem;font-weight:900;text-align:center;background:#f3f4f6;border:2px solid #111;border-top:0;padding:5px;margin-bottom:0;letter-spacing:.04em;}

/* Info table */
.info-table{width:100%;border-collapse:collapse;border:1.5px solid #111;margin-bottom:0;}
.info-table td{border:1px solid #555;padding:3px 6px;font-size:.73rem;}
.info-table .lbl{font-weight:700;white-space:nowrap;width:130px;background:#f9fafb;}
.info-table .val{min-width:110px;}

/* Section headers */
.sec-hdr{background:#e5e7eb;border:1.5px solid #111;border-top:0;
  padding:3px 8px;font-size:.78rem;font-weight:900;letter-spacing:.02em;margin-bottom:0;}
.sec-hdr-inline{display:flex;align-items:center;gap:6px;}

/* Data table */
.data-table{width:100%;border-collapse:collapse;border:1.5px solid #111;border-top:0;}
.data-table th{background:#e5e7eb;border:1px solid #555;padding:3px 3px;
  text-align:center;font-size:.66rem;font-weight:800;line-height:1.2;}
.data-table td{border:1px solid #888;padding:3px 4px;text-align:center;
  font-size:.69rem;vertical-align:middle;line-height:1.3;}
.data-table tr:nth-child(even) td{background:#fafafa;}
.data-table td.hl{background:#fef9c3;font-weight:700;}
.data-table td.cbr-val{background:#dbeafe;font-weight:900;font-size:.85rem;color:#1d4ed8;}

/* Summary box */
.summary-box{border:2px solid #1d4ed8;border-radius:6px;background:linear-gradient(135deg,#eff6ff,#dbeafe);
  display:flex;align-items:stretch;margin:5px 0;}
.sum-card{flex:1;text-align:center;padding:7px 6px;border-right:1px solid #93c5fd;}
.sum-card:last-child{border-right:none;}
.sum-cbr{font-size:1.6rem;font-weight:900;color:#1d4ed8;line-height:1;}
.sum-lbl{font-size:.62rem;font-weight:700;color:#1e40af;margin-top:2px;}
.sum-detail{font-size:.58rem;color:#475569;margin-top:3px;line-height:1.4;}

/* Note boxes */
.note{border-right:4px solid #3b82f6;background:#eff6ff;border-radius:0 6px 6px 0;
  padding:4px 8px;margin:5px 0;font-size:.63rem;color:#1e40af;line-height:1.4;}
.warn{border-right:4px solid #f59e0b;background:#fffbeb;border-radius:0 6px 6px 0;
  padding:4px 8px;margin:5px 0;font-size:.63rem;color:#92400e;line-height:1.4;}

/* Chart container */
.chart-wrap{border:1.5px solid #111;border-top:0;}
.chart-hdr{background:#e5e7eb;border-bottom:1px solid #555;padding:3px 8px;font-size:.7rem;font-weight:700;}
.chart-img{width:100%;display:block;}
.chart-placeholder{height:160px;display:flex;align-items:center;justify-content:center;
  background:#f8fafc;color:#94a3b8;font-size:.78rem;flex-direction:column;gap:6px;}
.chart-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:0;border-top:0;}

/* Signatures */
.sign-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px;}
.sign-box{border:1.5px dashed #94a3b8;border-radius:6px;padding:10px;
  text-align:center;color:#64748b;font-size:.68rem;line-height:1.8;}

/* Footer */
.footer{border-top:1px solid #cbd5e1;padding-top:3px;margin-top:6px;
  display:flex;justify-content:space-between;font-size:.58rem;color:#94a3b8;}

/* Page 1 bottom padding to leave room for footer */
.page-1-footer-spacer{height:8mm;}

/* Condition pills */
.pill{display:inline-block;border-radius:20px;padding:2px 8px;font-size:.62rem;font-weight:700;margin:1px 2px;}
.p-blue{background:#dbeafe;color:#1d4ed8;border:1px solid #93c5fd;}
.p-amber{background:#fef3c7;color:#92400e;border:1px solid #fcd34d;}
.p-green{background:#dcfce7;color:#166534;border:1px solid #86efac;}
.p-gray{background:#f1f5f9;color:#475569;border:1px solid #cbd5e1;}
.p-red{background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;}

@media print{
  body{background:white;}
  .page{margin:0;box-shadow:none;padding:6mm 9mm 9mm;height:297mm;overflow:hidden;}
  .no-print{display:none!important;}
  @page{size:A4 portrait;margin:0;}
}
</style>
</head>
<body>

<!-- ═══════════════════════════════════════ PAGE 1 ═══════════════════════════════════════ -->
<div class="page">

  <!-- Report Title with page number -->
  <div style="display:flex;justify-content:space-between;align-items:center;border:2px solid #111;padding:5px 12px;margin-bottom:0;">
    <div style="font-size:1.05rem;font-weight:900;letter-spacing:.04em;">CBR TEST REPORT (ASTM D1883–16)</div>
    <div style="font-size:.78rem;font-weight:700;white-space:nowrap;">Page 1 of 2</div>
  </div>

  <!-- 1. Project Info -->
  <div class="sec-hdr">1. PROJECT INFORMATION</div>
  <table class="info-table">
    <tr>
      <td class="lbl">Project Name</td><td class="val">${proj}</td>
      <td class="lbl">Report No.</td><td class="val">${_dc('gpi_reportNo')}</td>
    </tr>
    <tr>
      <td class="lbl">Client / Contractor</td><td class="val">${_dc('gpi_client')}</td>
      <td class="lbl">Report Date</td><td class="val">${now}</td>
    </tr>
    <tr>
      <td class="lbl">Location</td><td class="val">${_dc('gpi_location')}</td>
      <td class="lbl">Test Date</td><td class="val">${testDate}</td>
    </tr>
    <tr>
      <td class="lbl">Sample ID</td><td class="val">${sampleId}</td>
      <td class="lbl">Engineer</td><td class="val">${engineer}</td>
    </tr>
    ${(ambTemp||humidity) ? `<tr>
      <td class="lbl">🌡️ Lab Temp.</td><td class="val">${ambTemp ? ambTemp+' °C' : '—'}</td>
      <td class="lbl">💧 Humidity</td><td class="val">${humidity ? humidity+' %' : '—'}</td>
    </tr>` : ''}
    <tr>
      <td class="lbl">Condition</td>
      <td class="val"><span class="${isSoaked?'pill p-blue':'pill p-amber'}">${isSoaked?'💧 Soaked':'🏜️ Unsoaked'}</span></td>
      <td class="lbl">Proctor Reference</td>
      <td class="val">${proctorStd} | MDD = ${MDD} g/cm³ | OMC = ${OMC}%</td>
    </tr>
    <tr>
      <td class="lbl">Immersion Period</td><td class="val">${immHrs} hrs (Standard: 96±2 hrs)</td>
      <td class="lbl">Surcharge Weight</td><td class="val">${srchKg} kg (${srchLbf} lbf)</td>
    </tr>
    <tr>
      <td class="lbl">Specimens</td>
      <td colspan="3" class="val">${n} molds — ${['E1 (56 blows/layer)','E2 (25 blows/layer)','E3 (10 blows/layer)'].slice(0,n).join(' | ')}</td>
    </tr>
    ${gpiCustomTableRows()}
  </table>

  <!-- 2. Equipment Traceability -->
  <div class="sec-hdr" style="margin-top:5px;">2. EQUIPMENT TRACEABILITY (ISO 17025)</div>
  <table class="info-table">
    <tr>
      <td class="lbl">CBR Machine ID</td><td class="val">—</td>
      <td class="lbl">Load Ring Coefficient</td><td class="val">${rf} ${ringUS}/div</td>
    </tr>
    <tr>
      <td class="lbl">Piston Area</td><td class="val">${area} cm² (3.0 in²) — dia. 1.954″ (49.63mm)</td>
      <td class="lbl">Zero Correction</td><td class="val">Applied: ${document.getElementById('cbr_curveType')?.value !== 'none' ? '☑ Yes' : '☐ No'}</td>
    </tr>
    <tr>
      <td class="lbl">Ring No.</td><td class="val">${ringNo}</td>
      <td class="lbl">Calibration Date</td><td class="val">${calibDt}</td>
    </tr>
    <tr>
      <td class="lbl">Unit System</td>
      <td colspan="3" class="val">${unitSystem}</td>
    </tr>
  </table>

  <!-- Standard Pressures note -->
  <div style="background:#f0fdf4;border:1px solid #86efac;border-radius:4px;padding:3px 8px;margin:4px 0;font-size:.67rem;color:#166534;">
    <strong>Standard Stresses:</strong>
    @ 0.1″ (2.54mm) = <strong>${ringUS==='kg' ? '70 kg/cm²' : '1000 psi = 6895 kPa'}</strong>
    &nbsp;|&nbsp; @ 0.2″ (5.08mm) = <strong>${ringUS==='kg' ? '105 kg/cm²' : '1500 psi = 10342 kPa'}</strong>
    &nbsp;|&nbsp; CBR (%) = Unit Stress ÷ Standard Stress × 100
  </div>

  <!-- 3. Unit Weight, Swell & Compaction -->
  <div class="sec-hdr" style="margin-top:3px;">3. UNIT WEIGHT, SWELL &amp; COMPACTION</div>
  <table class="data-table">
    <thead><tr>
      <th>Specimen</th>
      <th>Dry Unit Weight (Primary)</th>
      <th style="font-size:.65rem;">All Units<br>g/cm³ | kN/m³ | pcf</th>
      <th>Swell %</th>
      <th>% Compaction</th>
      <th>w% Top 1″<br>After Soak</th>
    </tr></thead>
    <tbody>${densityRows || '<tr><td colspan="6" style="color:#94a3b8;padding:12px;">No data entered</td></tr>'}</tbody>
  </table>

  <!-- Density & Swell charts — 2 columns -->
  <div id="rpt_densSwellGrid" style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:5px;">
    <div style="border:1.5px solid #555;border-radius:4px;overflow:hidden;">
      <div class="chart-hdr" style="border:none;border-bottom:1px solid #777;">Dry Density vs Blows per Layer</div>
      <div style="background:white;padding:4px;height:370px;"><canvas id="rpt_densChart"></canvas></div>
    </div>
    <div id="rpt_swellChartWrapper" style="border:1.5px solid #555;border-radius:4px;overflow:hidden;">
      <div class="chart-hdr" style="border:none;border-bottom:1px solid #777;">Swell % vs Blows per Layer</div>
      <div style="background:white;padding:4px;height:370px;"><canvas id="rpt_swellChart"></canvas></div>
    </div>
  </div>

  <div class="footer">
    <span>ASTM D1883-16 | Std: 1000 psi @ 0.1″ | 1500 psi @ 0.2″</span>
    <span>Page 1 of 2</span>
  </div>
</div>

<!-- ═══════════════════════════════════════ PAGE 2 ═══════════════════════════════════════ -->
<div class="page">

  <!-- Page 2 Title with page number -->
  <div style="display:flex;justify-content:space-between;align-items:center;border:2px solid #111;padding:5px 12px;margin-bottom:0;">
    <div style="font-size:.95rem;font-weight:900;letter-spacing:.03em;">PENETRATION DATA &amp; CBR RESULTS</div>
    <div style="font-size:.78rem;font-weight:700;white-space:nowrap;">Page 2 of 2</div>
  </div>

  <!-- Penetration Data Table -->
  <div class="sec-hdr" style="margin-top:0;">PENETRATION TEST DATA — 11 Points</div>
  <p style="font-size:.62rem;color:#6b7280;padding:3px 6px;border:1px solid #e2e8f0;border-top:0;margin-bottom:0;">
    Rate = 0.05 in/min (1.27 mm/min) | ★ = Standard points for CBR | Piston: ${area} cm² (3.0 in²)
  </p>
  <table class="data-table">
    <thead>${penHeader}</thead>
    <tbody>${penRows || '<tr><td colspan="8" style="color:#94a3b8;padding:10px;">No data entered</td></tr>'}</tbody>
  </table>

  <!-- CBR Results -->
  <div class="sec-hdr" style="margin-top:3px;">CBR VALUE CALCULATION</div>
  <table class="data-table">
    <thead><tr>
      <th>Specimen</th>
      <th>Stress @ 0.1″ (2.54mm)</th>
      <th>CBR @ 0.1″<br>(Std: 1000 psi)</th>
      <th>Stress @ 0.2″ (5.08mm)</th>
      <th>CBR @ 0.2″<br>(Std: 1500 psi)</th>
      <th>Final CBR ✅</th>
    </tr></thead>
    <tbody>${cbrRows || '<tr><td colspan="6" style="color:#94a3b8;padding:12px;">No data entered</td></tr>'}</tbody>
  </table>

  <!-- Summary Banner -->
  <div class="summary-box" style="margin:4px 0;">${summaryHtml || '<div style="flex:1;text-align:center;color:#94a3b8;padding:14px;">No results</div>'}</div>

  <!-- Stress-Penetration Chart (main) — inline Canvas -->
  <div class="sec-hdr" style="margin-top:3px;">LOAD-PENETRATION CURVES</div>
  <div style="border:1.5px solid #555;border-radius:4px;overflow:hidden;margin-bottom:3px;">
    <div class="chart-hdr">Stress vs Penetration | Unit: ${pUnit_chart} vs mm | Standard lines: 2.54mm (0.1″) &amp; 5.08mm (0.2″)</div>
    <div style="background:white;padding:4px;height:170px;"><canvas id="rpt_penChart"></canvas></div>
  </div>

  <!-- Acceptance -->
  <div class="warn" style="margin:3px 0;font-size:.63rem;padding:3px 8px;">
    ⚠️ <b>Acceptance Criteria:</b>
    Swell ≤ 2% (base) | Compaction ≥ 95% MDD | CBR ≥ 80% (upper base) | CBR ≥ 30% (sub-base) | CBR ≥ 8% (subgrade)
  </div>

  <!-- Signatures -->
  <div style="border:1.5px solid #334155;border-radius:6px;overflow:hidden;margin-top:3px;">
    <div style="background:#1e3a8a;color:white;padding:4px 12px;font-size:.72rem;font-weight:800;letter-spacing:.04em;">
      AUTHORIZATION &amp; APPROVAL — ISO/IEC 17025:2017
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:0;">
      <div style="padding:5px 12px;border-right:1px solid #cbd5e1;">
        <div style="font-size:.72rem;font-weight:800;color:#1e3a8a;border-bottom:1px solid #e2e8f0;padding-bottom:2px;margin-bottom:5px;text-align:center;">
          📋 Quality Manager
        </div>
        <div style="display:flex;align-items:flex-end;gap:6px;margin-bottom:4px;font-size:.65rem;color:#374151;font-weight:600;">
          <span style="white-space:nowrap;">Name:</span>
          <div style="flex:1;border-bottom:1px solid #94a3b8;min-height:12px;"></div>
        </div>
        <div style="display:flex;align-items:flex-end;gap:6px;margin-bottom:4px;font-size:.65rem;color:#374151;font-weight:600;">
          <span style="white-space:nowrap;">Signature:</span>
          <div style="flex:1;border-bottom:1px solid #94a3b8;min-height:12px;"></div>
        </div>
        <div style="display:flex;align-items:flex-end;gap:6px;font-size:.65rem;color:#374151;font-weight:600;">
          <span style="white-space:nowrap;">Date:</span>
          <div style="flex:1;border-bottom:1px solid #94a3b8;min-height:12px;"></div>
        </div>
      </div>
      <div style="padding:5px 12px;">
        <div style="font-size:.72rem;font-weight:800;color:#1e3a8a;border-bottom:1px solid #e2e8f0;padding-bottom:2px;margin-bottom:5px;text-align:center;">
          ⚙️ Technical Manager
        </div>
        <div style="display:flex;align-items:flex-end;gap:6px;margin-bottom:4px;font-size:.65rem;color:#374151;font-weight:600;">
          <span style="white-space:nowrap;">Name:</span>
          <div style="flex:1;border-bottom:1px solid #94a3b8;min-height:12px;"></div>
        </div>
        <div style="display:flex;align-items:flex-end;gap:6px;margin-bottom:4px;font-size:.65rem;color:#374151;font-weight:600;">
          <span style="white-space:nowrap;">Signature:</span>
          <div style="flex:1;border-bottom:1px solid #94a3b8;min-height:12px;"></div>
        </div>
        <div style="display:flex;align-items:flex-end;gap:6px;font-size:.65rem;color:#374151;font-weight:600;">
          <span style="white-space:nowrap;">Date:</span>
          <div style="flex:1;border-bottom:1px solid #94a3b8;min-height:12px;"></div>
        </div>
      </div>
    </div>
  </div>

  <div class="footer">
    <span>ASTM D1883-16 | California Bearing Ratio Test</span>
    <span>Page 2 of 2</span>
  </div>
</div>

<!-- Print button -->
<div class="no-print" style="text-align:center;padding:16px;background:#f1f5f9;">
  <button onclick="window.print()" style="background:linear-gradient(135deg,#1d4ed8,#3b82f6);
    color:white;padding:11px 30px;border:none;border-radius:8px;
    font-size:1rem;font-weight:700;cursor:pointer;">
    🖨️ Print Report
  </button>
</div>

<script>
/* Chart.js will be injected from parent after iframe load */
window._drawReportCharts = function() {
  var D = window._rptData;
  if (!window.Chart || !D) return;
  try{ELKCT.reg(Chart);}catch(e){}
  Chart.defaults.font.family = "Cairo,Segoe UI,sans-serif";
  Chart.defaults.font.size = 11;
  Chart.defaults.color = "#222";
  
  var G="#d1d5db",A="#374151";
  var EC=["#4472C4","#ED7D31","#A9D18E","#FFC000","#5B9BD5"];
  var EB=["#2e5496","#c55a11","#70ad47","#bf9000","#2e75b6"];
  // HTML legend under a chart (the canvas legend does not lay out inside the report iframe)
  function addLegend(cv, items) {
    if (!cv || !items.length) return;
    var par = cv.parentNode, box = par.parentNode;
    par.style.height = (parseInt(par.style.height, 10) - 18) + 'px';
    var lg = document.createElement('div');
    lg.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px 12px;justify-content:center;align-items:center;padding:2px 6px;border-top:1px solid #ccc;background:#f8fafc;font-size:9px;color:#222;height:18px;overflow:hidden';
    lg.innerHTML = items.map(function (it) { return '<span style="display:inline-flex;align-items:center;gap:4px;white-space:nowrap">' + (it.dash ? '<i style="display:inline-block;width:16px;border-top:2px dashed ' + it.c + '"></i>' : '<i style="display:inline-block;width:10px;height:10px;border-radius:' + (it.sq ? '2px' : '50%') + ';background:' + it.c + ';border:1px solid ' + (it.b || it.c) + '"></i>') + it.t + '</span>'; }).join('');
    box.appendChild(lg);
  }
  var dC=document.getElementById("rpt_densChart");
  if (dC && D.densSpecData && D.densSpecData.length) {
    addLegend(dC, D.densSpecData.map(function(p,i){return {t:p.blows+" blows",c:EC[i],b:EB[i]};}).concat(D.mddVal>0?[{t:"MDD = "+D.mddVal,c:"#FF0000",dash:true}]:[]));
    var mddDs=D.mddVal>0?[{label:"MDD="+D.mddVal,data:[{x:5,y:D.mddVal},{x:65,y:D.mddVal}],borderColor:"#FF0000",borderDash:[6,4],borderWidth:1.5,pointRadius:0,fill:false}]:[];
    new Chart(dC,{type:"line",data:{datasets:[{label:"Dry Density",data:D.densSpecData.map(function(p){return{x:p.blows,y:p.val};}),borderColor:"#4472C4",backgroundColor:"#4472C415",borderWidth:2.5,pointRadius:9,pointBackgroundColor:D.densSpecData.map(function(_,i){return EC[i];}),pointBorderColor:D.densSpecData.map(function(_,i){return EB[i];}),pointBorderWidth:1.5,fill:true,tension:0.3}].concat(mddDs)},options:{responsive:true,maintainAspectRatio:false,parsing:false,scales:{x:{type:"linear",min:5,max:65,title:{display:true,text:"Blows per Layer",color:A,font:{size:10,weight:"bold"}},ticks:{color:A,callback:function(v){return [10,25,56].indexOf(v)>=0?v+" blows":"";}},grid:{color:G},border:{color:"#888"}},y:{title:{display:true,text:"Dry Density (g/cm3)",color:A,font:{size:10,weight:"bold"}},ticks:{color:A},grid:{color:G},border:{color:"#888"}}},plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return c.dataset.label+": "+c.parsed.y.toFixed(3);}}}}}});
  }
  var sC=document.getElementById("rpt_swellChart");
  var hasRealSwell = D.swellData && D.swellData.length && D.swellData.some(function(p){return p.val > 0;});
  var swellWrapper = document.getElementById("rpt_swellChartWrapper");
  var densSwellGrid = document.getElementById("rpt_densSwellGrid");
  if (!hasRealSwell) {
    // Hide swell chart, expand density chart to full width
    if (swellWrapper) swellWrapper.style.display = "none";
    if (densSwellGrid) densSwellGrid.style.gridTemplateColumns = "1fr";
  } else if (sC) {
    addLegend(sC, D.swellData.map(function(p,i){return {t:p.blows+" blows",c:EC[i],b:EB[i],sq:true};}));
    new Chart(sC,{type:"bar",data:{labels:D.swellData.map(function(p){return p.blows+" blows";}),datasets:[{label:"Swell %",data:D.swellData.map(function(p){return p.val;}),backgroundColor:D.swellData.map(function(_,i){return EC[i];}),borderColor:D.swellData.map(function(_,i){return EB[i];}),borderWidth:1.5,barPercentage:0.55}]},options:{responsive:true,maintainAspectRatio:false,scales:{x:{ticks:{color:A},grid:{display:false},border:{color:"#888"}},y:{beginAtZero:true,title:{display:true,text:"Swell %",color:A,font:{size:10,weight:"bold"}},ticks:{color:A},grid:{color:G},border:{color:"#888"}}},plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return "Swell = "+c.parsed.y.toFixed(2)+"%";}}}}}});
  }
  var pC=document.getElementById("rpt_penChart");
  if (pC && D.penDatasets && D.penDatasets.length) {
    addLegend(pC, D.penDatasets.map(function(d,i){return {t:d.label,c:EC[i],b:EB[i]};}).concat([{t:"0.1in std (2.54 mm)",c:"#FF0000",dash:true},{t:"0.2in std (5.08 mm)",c:"#FF8C00",dash:true}]));
    var pds=D.penDatasets.map(function(d,i){return{label:d.label,data:d.data,borderColor:EC[i],backgroundColor:EC[i]+"22",borderWidth:2.5,pointRadius:5,pointBackgroundColor:EC[i],fill:false,tension:0.3};});
    pds.push({label:"0.1in std",borderColor:"#FF0000",data:[{x:D.std01x,y:0},{x:D.std01x,y:D.penYMax}],borderDash:[5,4],borderWidth:1.5,pointRadius:0,fill:false,tension:0});
    pds.push({label:"0.2in std",borderColor:"#FF8C00",data:[{x:D.std02x,y:0},{x:D.std02x,y:D.penYMax}],borderDash:[5,4],borderWidth:1.5,pointRadius:0,fill:false,tension:0});
    new Chart(pC,{type:"line",data:{datasets:pds},options:{responsive:true,maintainAspectRatio:false,parsing:false,scales:{x:{type:"linear",min:0,max:14,title:{display:true,text:"Penetration (mm)",color:A,font:{size:10,weight:"bold"}},ticks:{color:A},grid:{color:G},border:{color:"#888"}},y:{min:0,max:D.penYMax,title:{display:true,text:"Stress",color:A,font:{size:10,weight:"bold"}},ticks:{color:A},grid:{color:G},border:{color:"#888"}}},plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return c.dataset.label+": "+c.parsed.y.toFixed(1);}}}}}});
  }
  var cdC=document.getElementById("rpt_cbrDensChart");
  // rpt_cbrDensChart removed from page 2 layout — chart shown in main tab only
  if (false && cdC && D.cbrVsDensData && D.cbrVsDensData.length) {
    new Chart(cdC,{type:"line",data:{datasets:[{label:"CBR% vs Density",data:D.cbrVsDensData.map(function(p){return{x:p.x,y:p.y};}),borderColor:"#4472C4",backgroundColor:"#4472C415",borderWidth:2,pointRadius:9,pointBackgroundColor:D.cbrVsDensData.map(function(_,i){return EC[i];}),fill:true,tension:0.3}]},options:{responsive:true,maintainAspectRatio:false,parsing:false,scales:{x:{type:"linear",title:{display:true,text:"Dry Density (g/cm3)",color:A,font:{size:10}},ticks:{color:A},grid:{color:G},border:{color:"#888"}},y:{beginAtZero:false,title:{display:true,text:"CBR %",color:A,font:{size:10}},ticks:{color:A},grid:{color:G},border:{color:"#888"}}},plugins:{legend:{display:false},tooltip:{callbacks:{label:function(c){return "CBR="+c.parsed.y.toFixed(1)+"%";}}}}}});
  }
};
<\/script>

</body>
</html>`;

  // ── Restore hidden containers ─────────────────────────────────
  hiddenContainers.forEach(id => {
    const el = document.getElementById(id);
    if (el && prevDisplay[id] !== undefined) el.style.display = prevDisplay[id];
  });
  // Restore canvas natural sizing
  Object.keys(chartSizes).forEach(id => {
    const c = document.getElementById(id);
    if (c) { c.style.width = ''; c.style.height = ''; }
  });
  [cbrPenChart, cbrDensChart, cbrVsChart, cbrSwChart].forEach(ch => {
    if (ch) { try { ch.resize(); } catch(e){} }
  });

  const iframe  = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:82vh;border:none;border-radius:0 0 12px 12px;';
  content.innerHTML = '';
  content.appendChild(iframe);
  // Blob URL — يعمل على file:// وhttp:// بدون قيود
  const _cbrBlob = new Blob([elkBW(reportHTML)], { type: 'text/html; charset=utf-8' });
  const _cbrUrl  = URL.createObjectURL(_cbrBlob);
  iframe.src = _cbrUrl;

  // Directly inject chart data + Chart.js into iframe after load
  iframe.onload = function() {
    try {
      var iwin = iframe.contentWindow;
      if (!iwin) return;
      iwin._rptData = { penDatasets, penYMax, std01x, std02x, std01y, std02y,
        pUnit: pUnit_chart, densSpecData, mddVal, swellData, cbrVsDensData,
        suffs, blowsMap };
      if (window.Chart) iwin.Chart = window.Chart;
      if (typeof iwin._drawReportCharts === 'function') iwin._drawReportCharts();
    } catch(e) { console.warn('Chart inject:', e); }
    setTimeout(() => URL.revokeObjectURL(_cbrUrl), 5000);
  };
}

// ── Init ─────────────────────────────────────────────────────
if (document.getElementById('sectionCBR')) {
  initCBRDynamicColumns();
  // Initialize unit system UI on page load
  setTimeout(() => onCBRUnitSystemChange(), 50);
}

// ===== PROCTOR D1557 REPORT GENERATOR =====
