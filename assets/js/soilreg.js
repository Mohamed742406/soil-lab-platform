/* Soil data register (USCS tab): one row per borehole / sample / depth.
   The boring log and the water content table read USCS, WC, LL, PI from it. */
var SR = [];   // rows: {bh, sampleNo, from, to, p4, p200, cu, cc, ll, pl, np, wc, ovr}

function srNum(v) { var x = parseFloat(v); return isNaN(x) ? null : x; }

// Pure USCS classification (same D2487 rules as the Soil Classification tab, no DOM)
function srClassify(r) {
  var fines = srNum(r.p200), p4 = srNum(r.p4), cu = srNum(r.cu), cc = srNum(r.cc);
  var LL = r.np ? 0 : srNum(r.ll), PL = srNum(r.pl);
  var PI = r.np ? 0 : (LL !== null && PL !== null ? LL - PL : null);
  if (fines === null) return '';
  if (fines >= 50) {
    if (LL === null || PI === null) return '';
    var fc = getFinesClassD2487(LL, PI);
    var hi = LL >= 50;
    var llod = srNum(r.llOD);
    if (llod !== null && srNum(r.ll) !== null && !r.np && llod / srNum(r.ll) < 0.75) return hi ? 'OH' : 'OL';   // D2487 Table 1: oven-dried LL / not dried < 0.75
    if (fc === 'M') return hi ? 'MH' : 'ML';
    if (hi) return 'CH';
    return fc === 'CLML' ? 'CL-ML' : 'CL';
  }
  if (p4 === null) return '';
  var G = isGravel(p4, fines), px = G ? 'G' : 'S';
  var wg = isWellGraded(cu, cc, G);
  if (fines < 5) return px + (wg === true ? 'W' : 'P');
  if (LL === null || PI === null) return fines > 12 ? px + 'M/' + px + 'C' : '';
  var f2 = getFinesClassD2487(LL, PI);
  if (fines > 12) return f2 === 'C' ? px + 'C' : (f2 === 'CLML' ? px + 'C-' + px + 'M' : px + 'M');
  return px + (wg === true ? 'W' : 'P') + '-' + px + (f2 === 'M' ? 'M' : 'C');
}

function srSymbol(r) { return (r.ovr && r.ovr.trim()) ? r.ovr.trim() : srClassify(r); }
function srGroup(r) {
  var sym = srSymbol(r), key = sym;
  if (sym === 'OL' || sym === 'OH') {
    var LLv = srNum(r.ll), PLv = srNum(r.pl);
    if (LLv !== null && PLv !== null) {
      var PIv = LLv - PLv, onAbove = getALinePosition(LLv, PIv).position !== 'below';
      key = (onAbove && (sym === 'OH' || PIv >= 4)) ? 'ORGC' : 'ORGS';   // D2487 Table 1 notes N, O, P, Q
    } else key = '';
  }
  var name = key ? uscsGroupName(key, r.p4, r.p200, r.cob) : '';
  // D2487 Note 10: dual symbol with CL-ML fines is written "with silty clay"
  if (name && /^S[WP]-SC$|^G[WP]-GC$/.test(sym) && srNum(r.ll) !== null && srNum(r.pl) !== null && getFinesClassD2487(srNum(r.ll), srNum(r.ll) - srNum(r.pl)) === 'CLML') name = name.replace(' with clay', ' with silty clay');
  return name;
}
function srValues(r) {
  var uscs = srSymbol(r);
  var PI = r.np ? 'N.P' : (srNum(r.ll) !== null && srNum(r.pl) !== null ? String(Math.round(srNum(r.ll) - srNum(r.pl))) : '');
  return { uscs: uscs, wc: r.wc, ll: r.np ? 'N.P' : r.ll, pi: PI };
}

var SR_COLS = [
  ['bh', 'Borehole', 'text', 62], ['sampleNo', 'Sample No.', 'text', 70], ['from', 'From (m)', 'number', 56], ['to', 'To (m)', 'number', 56],
  ['p4', '% pass No.4', 'number', 60], ['p200', '% pass No.200', 'number', 62], ['cu', 'Cu', 'number', 48], ['cc', 'Cc', 'number', 48],
  ['ll', 'LL', 'number', 50], ['llOD', 'LL oven-dried', 'number', 56], ['pl', 'PL', 'number', 50], ['np', 'NP', 'checkbox', 34], ['wc', 'WC %', 'number', 54], ['cob', 'Cobbles / boulders', 'select', 84],
  ['rockDesc', 'Rock description', 'text', 80], ['dens', 'Density g/cm3', 'number', 58], ['ucs', 'UCS kg/cm2', 'number', 58],
  ['cl', 'Chlorides g/l', 'number', 60], ['so4', 'Sulphates g/l', 'number', 60], ['ph', 'pH', 'number', 44]
];

function srRender() {
  var el = document.getElementById('srBody'); if (!el) return;
  var cell = 'padding:3px;border:1px solid #e5e7eb;';
  el.innerHTML = SR.map(function (r, i) {
    var tds = SR_COLS.map(function (c) {
      var k = c[0];
      if (c[2] === 'select') return '<td style="' + cell + '"><select onchange="srSet(' + i + ',\'' + k + '\',this.value)" style="width:' + c[3] + 'px;font-size:.72rem;">' + [['', '-'], ['cobbles', 'cobbles'], ['boulders', 'boulders'], ['both', 'both']].map(function (o) { return '<option value="' + o[0] + '"' + (r[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></td>';
      if (c[2] === 'checkbox') return '<td style="' + cell + 'text-align:center;"><input type="checkbox" ' + (r.np ? 'checked' : '') + ' onchange="srSet(' + i + ',\'np\',this.checked)"></td>';
      return '<td style="' + cell + '"><input type="' + c[2] + '" step="any" value="' + blEsc(r[k] === undefined || r[k] === null ? '' : r[k]) + '" oninput="srSet(' + i + ',\'' + k + '\',this.value)" style="width:' + c[3] + 'px;border:1px solid #d1d5db;border-radius:4px;padding:3px;font-size:.74rem;text-align:center;"></td>';
    }).join('');
    tds += '<td style="' + cell + 'text-align:center;font-weight:800;color:#1e3a5f;min-width:60px;" id="sr_uscs_' + i + '">' + blEsc(srSymbol(r) || '—') + '</td>';
    tds += '<td style="' + cell + 'font-size:.7rem;min-width:170px;text-align:left;" id="sr_name_' + i + '">' + blEsc(srGroup(r) || '—') + '</td>';
    tds += '<td style="' + cell + '"><input type="text" value="' + blEsc(r.ovr || '') + '" placeholder="auto" oninput="srSet(' + i + ',\'ovr\',this.value)" style="width:54px;border:1px solid #d1d5db;border-radius:4px;padding:3px;font-size:.74rem;text-align:center;"></td>';
    tds += '<td style="' + cell + '"><button onclick="srPull(' + i + ')" title="اسحب من التبويبات الحالية" style="background:#e0f2fe;border:none;border-radius:4px;padding:2px 6px;cursor:pointer;">⬇</button> <button onclick="srDel(' + i + ')" style="background:#fee2e2;border:none;border-radius:4px;padding:2px 6px;cursor:pointer;">✕</button></td>';
    return '<tr>' + tds + '</tr>';
  }).join('');
}

function srSet(i, k, v) {
  if (!SR[i]) return;
  SR[i][k] = v;
  var c = document.getElementById('sr_uscs_' + i); if (c) c.textContent = srSymbol(SR[i]) || '—';
  var n = document.getElementById('sr_name_' + i); if (n) n.textContent = srGroup(SR[i]) || '—';
}
function srAdd(r) { SR.push(Object.assign({ bh: '', sampleNo: '', from: '', to: '', p4: '', p200: '', cu: '', cc: '', ll: '', pl: '', np: false, llOD: '', cob: '', wc: '', ovr: '', rockDesc: '', dens: '', ucs: '', cl: '', so4: '', ph: '' }, r || {})); srRender(); }
function srDel(i) { SR.splice(i, 1); srRender(); }
function srClear() { if (confirm('مسح كل صفوف السجل؟')) { SR = []; srRender(); } }

// Fill one row from the results currently shown in the other tabs (D6913/D422 gradation, D4318, D2216)
function srPull(i) {
  var r = SR[i]; if (!r) return;
  try {
    var g = getGradationDataFromDOM();
    if (g.percentPassingNo4 !== null) r.p4 = +g.percentPassingNo4.toFixed(1);
    if (g.percentPassingNo200 !== null) r.p200 = +g.percentPassingNo200.toFixed(1);
    if (g.Cu !== null) r.cu = +g.Cu.toFixed(2);
    if (g.Cc !== null) r.cc = +g.Cc.toFixed(2);
  } catch (e) {}
  try {
    var a = getAtterbergDataFromDOM();
    r.np = !!a.isNonPlastic;
    if (a.LL !== null) r.ll = a.LL;
    if (a.PL !== null) r.pl = a.PL;
  } catch (e) {}
  var w = (document.getElementById('d2216_result_avg') || {}).textContent || '';
  var wn = parseFloat(w); if (!isNaN(wn)) r.wc = wn;
  srRender();
}

function srFind(bh, layer) {
  bh = String(bh || '').trim().toLowerCase();
  if (!bh) return null;
  var rows = SR.filter(function (r) { return String(r.bh || '').trim().toLowerCase() === bh; });
  var sn = String(layer.sampleNo || '').trim().toLowerCase();
  if (sn) { var m = rows.find(function (r) { return String(r.sampleNo || '').trim().toLowerCase() === sn; }); if (m) return m; }
  var f = srNum(layer.from), t = srNum(layer.to);
  if (f === null || t === null) return null;
  return rows.find(function (r) { var d = srNum(r.from); return d !== null && d >= f && d < t; }) || null;
}

// Return a copy of a borehole whose layers take USCS / WC / LL / PI from the register where a row matches
function srApplyToBorehole(b) {
  var useReg = (document.getElementById('blp_useReg') || {}).checked !== false;
  if (!useReg || !SR.length) return b;
  var rows = b.rows.map(function (l) {
    var r = srFind(b.header.bhNo, l); if (!r) return l;
    var v = srValues(r), c = Object.assign({}, l);
    if (v.uscs) c.uscs = v.uscs;
    if (v.wc !== '' && v.wc !== null && v.wc !== undefined) c.wc = v.wc;
    if (v.ll !== '' && v.ll !== undefined) c.ll = v.ll;
    if (v.pi !== '') c.pi = v.pi;
    if (!c.sampleNo && r.sampleNo) c.sampleNo = r.sampleNo;
    return c;
  });
  return { header: b.header, rows: rows };
}

// Write register values into the layer table on screen
function srPullToLayers() {
  var bh = (document.getElementById('bl_bhNo') || {}).value || '';
  var n = 0;
  document.getElementById('blLayersBody').querySelectorAll('tr').forEach(function (tr) {
    var ins = tr.querySelectorAll('input'), sels = tr.querySelectorAll('select');
    var layer = { sampleNo: ins[8] ? ins[8].value : '', from: ins[0].value, to: ins[1].value };
    var r = srFind(bh, layer); if (!r) return;
    var v = srValues(r); n++;
    if (v.uscs && sels[0]) { var ok = Array.prototype.some.call(sels[0].options, function (o) { return o.value === v.uscs; }); if (ok) sels[0].value = v.uscs; }
    if (ins[4] && v.wc !== '') ins[4].value = v.wc;
    if (ins[5]) ins[5].value = v.ll || '';
    if (ins[6]) ins[6].value = v.pi || '';
    if (!ins[8].value && r.sampleNo) ins[8].value = r.sampleNo;
  });
  alert(n ? ('تم تحديث ' + n + ' طبقة من السجل') : 'مفيش صفوف في السجل مطابقة لرقم الجسة والعينة/العمق');
  if (typeof blLiveUpdate === 'function') blLiveUpdate();
}

function srSave() {
  var blob = new Blob([JSON.stringify({ version: 'sr1', rows: SR }, null, 2)], { type: 'application/json' });
  var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'soil_register.json'; a.click();
}
function srLoadFile(ev) {
  var f = ev.target.files[0]; if (!f) return;
  var rd = new FileReader();
  rd.onload = function (e) { try { var d = JSON.parse(e.target.result); SR = d.rows || []; srRender(); } catch (x) { alert('ملف غير صالح: ' + x.message); } };
  rd.readAsText(f); ev.target.value = '';
}

function srLoadDemo() {
  SR = [];
  var rows = [
    // BH1: values match the boring log demo layers (sample numbers)
    { bh: 'BH1', sampleNo: 'B-1-1', from: 0.5, to: 2,   p4: 82, p200: 14, cu: '', cc: '', np: true, wc: 3.2 },
    { bh: 'BH1', sampleNo: 'B-1-2', from: 2,   to: 3.5, p4: 38, p200: 18, cu: '', cc: '', ll: 38, pl: 21, wc: 5.1 },
    { bh: 'BH1', sampleNo: 'B-1-3', from: 3.5, to: 5,   p4: 100, p200: 78, cu: '', cc: '', ll: 42, pl: 21, wc: 14.8 },
    { bh: 'BH2', sampleNo: 'B-2-2', from: 1,   to: 4,   p4: 96, p200: 3,  cu: 3.1, cc: 1.2, np: true, wc: 2.6 },
    { bh: 'BH2', sampleNo: 'B-2-3', from: 4,   to: 6,   p4: 100, p200: 88, cu: '', cc: '', ll: 29, pl: 23, wc: 9.3 },
    { bh: 'BH1', sampleNo: 'BX-1-1', from: 5,   to: 6.5, rockDesc: 'Granite', dens: 2.61, ucs: 410, wc: 6.4 },
    { bh: 'BH1', sampleNo: 'BX-1-2', from: 6.5, to: 8,   rockDesc: 'Granite', dens: 2.64, ucs: 780, wc: 1.1 },
    { bh: 'BH2', sampleNo: 'BX-2-1', from: 6,   to: 8,   rockDesc: 'Limestone', dens: 2.58, ucs: 520, wc: 0.8 }
  ];
  rows[1].cl = 0.1465; rows[1].so4 = 0.058; rows[1].ph = 7.8;
  rows[3].cl = 0.0820; rows[3].so4 = 0.031; rows[3].ph = 8.1;
  rows.forEach(function (r) { srAdd(r); });
}
