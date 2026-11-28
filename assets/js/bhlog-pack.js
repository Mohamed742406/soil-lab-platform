/* Boring log: A4 log sheets (sample-style), water content summary table, layer symbol types, borehole pack */

// ───────────────────────── Layer symbol types ─────────────────────────
// key, Arabic label, English label
const BL_SYMBOLS = [
  { key: 'auto',          ar: 'تلقائي (حسب النوع / USCS)', en: 'Auto' },
  { key: 'topsoil',       ar: 'تربة سطحية',        en: 'Topsoil' },
  { key: 'fill',          ar: 'ردم',               en: 'Fill' },
  { key: 'organic',       ar: 'تربة عضوية / Peat', en: 'Organic soil' },
  { key: 'clay',          ar: 'طين',               en: 'Clay' },
  { key: 'silty_clay',    ar: 'طين طميي',          en: 'Silty clay' },
  { key: 'silt',          ar: 'طمي',               en: 'Silt' },
  { key: 'sandy_silt',    ar: 'طمي رملي',          en: 'Sandy silt' },
  { key: 'sand',          ar: 'رمل',               en: 'Sand' },
  { key: 'silty_sand',    ar: 'رمل طميي',          en: 'Silty sand' },
  { key: 'clayey_sand',   ar: 'رمل طيني',          en: 'Clayey sand' },
  { key: 'gravel',        ar: 'حصى',               en: 'Gravel' },
  { key: 'sandy_gravel',  ar: 'حصى رملي',          en: 'Sandy gravel' },
  { key: 'cobbles',       ar: 'كوبلز / بولدرز',    en: 'Cobbles and boulders' },
  { key: 'weathered',     ar: 'صخر متجوي',         en: 'Weathered rock' },
  { key: 'rock',          ar: 'صخر (عام)',          en: 'Rock' },
  { key: 'granite',       ar: 'جرانيت',            en: 'Granite' },
  { key: 'basalt',        ar: 'بازلت',             en: 'Basalt' },
  { key: 'limestone',     ar: 'حجر جيري',          en: 'Limestone' },
  { key: 'sandstone',     ar: 'حجر رملي',          en: 'Sandstone' },
  { key: 'shale',         ar: 'طفلة / مارل',       en: 'Shale / Marl' },
  { key: 'gypsum',        ar: 'جبس',               en: 'Gypsum' },
  { key: 'no_recovery',   ar: 'بدون استرجاع',      en: 'No recovery' },
  { key: 'cavity',        ar: 'فجوة',              en: 'Cavity' }
];

function blSymbolOptionsHTML(sel) {
  sel = sel || 'auto';
  return BL_SYMBOLS.map(function (s) {
    return '<option value="' + s.key + '"' + (s.key === sel ? ' selected' : '') + '>' + s.ar + (s.key === 'auto' ? '' : ' — ' + s.en) + '</option>';
  }).join('');
}

// Resolve the symbol used for drawing a layer row
function blResolveSymbol(row) {
  if (row.sym && row.sym !== 'auto') return row.sym;
  var u = String(row.uscs || '').toUpperCase().replace(/\s/g, '');
  var map = {
    'SM': 'silty_sand', 'SC': 'clayey_sand', 'SC-SM': 'clayey_sand', 'SP-SM': 'silty_sand', 'SW-SM': 'silty_sand',
    'SP-SC': 'clayey_sand', 'SW-SC': 'clayey_sand', 'SP': 'sand', 'SW': 'sand',
    'GP': 'gravel', 'GW': 'gravel', 'GM': 'sandy_gravel', 'GC': 'sandy_gravel', 'GW-GM': 'gravel', 'GW-GC': 'gravel',
    'GP-GM': 'gravel', 'GP-GC': 'gravel',
    'ML': 'silt', 'MH': 'silt', 'CL': 'clay', 'CH': 'clay', 'CL-ML': 'silty_clay',
    'OL': 'organic', 'OH': 'organic', 'PT': 'organic', 'ROCK': 'rock', 'FILL': 'fill'
  };
  if (map[u]) return map[u];
  var t = { 'Sand': 'sand', 'Gravel': 'gravel', 'Silt': 'silt', 'Clay': 'clay', 'Rock': 'rock', 'Fill': 'fill', 'Organic': 'organic' };
  return t[row.soilType] || 'sand';
}

// Monochrome hatch patterns (print style)
function blSymbolPatternsSVG() {
  var K = '#222', g = 'stroke="' + K + '" fill="none" stroke-width="0.7"';
  function P(id, w, h, body) { return '<pattern id="blsp_' + id + '" x="0" y="0" width="' + w + '" height="' + h + '" patternUnits="userSpaceOnUse"><rect width="' + w + '" height="' + h + '" fill="#fff"/>' + body + '</pattern>'; }
  function dot(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + (r || 0.7) + '" fill="' + K + '"/>'; }
  function ln(x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" ' + g + '/>'; }
  function circ(x, y, r) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" ' + g + '/>'; }
  var sandDots = dot(2, 2) + dot(8, 3) + dot(5, 7) + dot(11, 9) + dot(2, 11) + dot(7, 12);
  var o = '';
  o += P('topsoil', 12, 10, ln(0, 5, 12, 5) + dot(3, 2, 0.6) + dot(9, 8, 0.6) + ln(2, 9, 4, 7) + ln(8, 3, 10, 1));
  o += P('fill', 8, 8, ln(0, 8, 8, 0) + ln(0, 0, 8, 8));
  o += P('organic', 14, 8, '<path d="M0,3 Q3.5,0 7,3 T14,3" ' + g + '/><path d="M0,7 Q3.5,4 7,7 T14,7" ' + g + '/>');
  o += P('clay', 12, 5, ln(0, 2.5, 12, 2.5));
  o += P('silty_clay', 12, 8, ln(0, 2, 12, 2) + ln(0, 6, 12, 6) + dot(4, 4) + dot(10, 4));
  o += P('silt', 12, 6, ln(0, 1.5, 4, 1.5) + ln(6, 4.5, 10, 4.5));
  o += P('sandy_silt', 12, 8, ln(0, 2, 4, 2) + ln(6, 6, 10, 6) + dot(8, 2) + dot(2, 6));
  o += P('sand', 12, 14, sandDots);
  o += P('silty_sand', 12, 14, sandDots + ln(0, 4.5, 3, 4.5) + ln(6, 10, 9, 10));
  o += P('clayey_sand', 12, 14, sandDots + ln(0, 5, 12, 5) + ln(0, 12.5, 12, 12.5));
  o += P('gravel', 16, 14, circ(4, 4, 3) + circ(12, 5, 2.4) + circ(8, 11, 3));
  o += P('sandy_gravel', 16, 14, circ(4, 4, 3) + circ(12, 5, 2.4) + circ(8, 11, 3) + dot(1, 10) + dot(14, 12) + dot(10, 1));
  o += P('cobbles', 24, 20, circ(7, 6, 5.5) + circ(18, 8, 4.5) + circ(10, 16, 4.5));
  o += P('weathered', 12, 12, ln(0, 6, 4, 6) + ln(6, 2, 10, 2) + ln(6, 10, 11, 10) + dot(2, 10) + dot(9, 6));
  o += P('rock', 14, 14, ln(0, 0, 14, 14) + ln(0, 7, 7, 14) + ln(7, 0, 14, 7));
  o += P('granite', 12, 12, ln(3, 1.5, 3, 4.5) + ln(1.5, 3, 4.5, 3) + ln(9, 7.5, 9, 10.5) + ln(7.5, 9, 10.5, 9) + dot(9, 2) + dot(2, 9));
  o += P('basalt', 10, 10, '<path d="M1,3 L4,3 L2.5,0.5 Z" fill="' + K + '"/><path d="M6,9 L9,9 L7.5,6.5 Z" fill="' + K + '"/>');
  o += P('limestone', 16, 10, '<rect x="0" y="0" width="16" height="5" ' + g + '/><rect x="-8" y="5" width="16" height="5" ' + g + '/><rect x="8" y="5" width="16" height="5" ' + g + '/>');
  o += P('sandstone', 12, 12, dot(3, 3, 0.9) + dot(9, 4, 0.9) + dot(6, 9, 0.9) + ln(0, 6, 3, 6) + ln(9, 11, 12, 11));
  o += P('shale', 12, 6, ln(0, 1.5, 12, 1.5) + ln(0, 4.5, 5, 4.5) + ln(7, 4.5, 12, 4.5));
  o += P('gypsum', 12, 12, ln(0, 12, 12, 0) + ln(2, 2, 5, 2) + ln(7, 10, 10, 10));
  o += P('no_recovery', 20, 20, ln(0, 0, 20, 20) + ln(0, 20, 20, 0));
  o += P('cavity', 10, 10, '<rect width="10" height="10" fill="#fff"/><rect x="1" y="1" width="8" height="8" fill="none" stroke="' + K + '" stroke-width="0.5" stroke-dasharray="2 2"/>');
  return '<defs>' + o + '</defs>';
}

// ───────────────────────── Pack store ─────────────────────────
var blPack = [];            // [{header, rows}]
var blPackSettings = { footer: '', company: '' };

function blPackGet() { return { boreholes: blPack, settings: blPackSettings, register: (typeof SR !== 'undefined') ? SR : [] }; }
function blPackSet(p) {
  if (!p) return;
  blPack = Array.isArray(p.boreholes) ? p.boreholes : [];
  blPackSettings = p.settings || { footer: '', company: '' };
  if (Array.isArray(p.register) && typeof srRender === 'function') { SR = p.register; srRender(); }
  var f = document.getElementById('blp_footer'); if (f) f.value = blPackSettings.footer || '';
  var c = document.getElementById('blp_company'); if (c) c.value = blPackSettings.company || '';
  blPackRender();
}

function blPackReadSettings() {
  var f = document.getElementById('blp_footer'), c = document.getElementById('blp_company');
  blPackSettings = { footer: f ? f.value : '', company: c ? c.value : '' };
}

function blPackSnapshot() {
  var rows = blGetRows().map(function (r) {
    return { from: r.from, to: r.to, uscs: r.uscs, soilType: r.soilType, desc: r.desc, spt: r.spt, wc: r.wc,
             ll: r.ll, pi: r.pi, rec: r.rec, sampleNo: r.sampleNo, rqd: r.rqd, sym: r.sym, blows: r.blows };
  });
  return { header: blCollectHeaderData(), rows: rows };
}

function blPackAddCurrent() {
  var snap = blPackSnapshot();
  if (!snap.rows.length) { alert('أضف طبقات الأول'); return; }
  var no = (snap.header.bhNo || '').trim();
  if (!no) { alert('اكتب رقم الجسة (Boring No.) الأول'); return; }
  var i = blPack.findIndex(function (b) { return (b.header.bhNo || '').trim() === no; });
  if (i >= 0) blPack[i] = snap; else blPack.push(snap);
  blPackRender();
}

function blPackLoad(i) {
  var b = blPack[i]; if (!b) return;
  document.getElementById('blLayersBody').innerHTML = '';
  blRowCounter = 0;
  blApplyHeaderData(b.header);
  b.rows.forEach(function (r) { blAddRow(Object.assign({}, r)); });
  blLiveUpdate();
}

function blPackDelete(i) { blPack.splice(i, 1); blPackRender(); }

function blPackRender() {
  var el = document.getElementById('blp_list'); if (!el) return;
  if (!blPack.length) { el.innerHTML = '<div style="color:#6b7280;font-size:.78rem;padding:6px;">المجموعة فاضية. املا بيانات جسة واضغط "أضف الجسة الحالية".</div>'; return; }
  el.innerHTML = blPack.map(function (b, i) {
    var depth = parseFloat(b.header.totalDepth) || Math.max.apply(null, b.rows.map(function (r) { return parseFloat(r.to) || 0; }).concat([0]));
    return '<div style="display:flex;align-items:center;gap:8px;padding:4px 8px;border:1px solid #e5e7eb;border-radius:6px;margin-bottom:4px;background:#fff;font-size:.8rem;">'
      + '<b style="min-width:80px;">' + blEsc(b.header.bhNo) + '</b><span>' + b.rows.length + ' طبقة</span><span>العمق ' + depth + ' م</span>'
      + '<span style="flex:1"></span>'
      + '<button onclick="blPackLoad(' + i + ')" style="background:#e0f2fe;color:#0369a1;border:none;border-radius:5px;padding:3px 10px;cursor:pointer;font-family:inherit;">تحميل للتعديل</button>'
      + '<button onclick="blPackDelete(' + i + ')" style="background:#fee2e2;color:#dc2626;border:none;border-radius:5px;padding:3px 8px;cursor:pointer;">✕</button></div>';
  }).join('');
}

// All boreholes to print: the pack plus the one on screen if it is not stored under the same number
function blPackSources() {
  var out = blPack.slice();
  var snap = blPackSnapshot();
  if (snap.rows.length) {
    var no = (snap.header.bhNo || '').trim();
    var i = out.findIndex(function (b) { return (b.header.bhNo || '').trim() === no; });
    if (i >= 0) out[i] = snap; else out.push(snap);   // on-screen version wins
  }
  return out.map(function (b) { return (typeof srApplyToBorehole === 'function') ? srApplyToBorehole(b) : b; });
}

// ───────────────────────── Helpers ─────────────────────────
function blpCtx() {
  blPackReadSettings();
  var g = function (id) { return (document.getElementById(id) || {}).value || ''; };
  return {
    custom: (typeof getAllGPI==='function'?getAllGPI().custom:[]), project: g('gpi_project'), client: g('gpi_client'), location: g('gpi_location'),
    testDate: g('gpi_testDate') || g('gpi_reportDate'),
    footer: blPackSettings.footer, company: blPackSettings.company
  };
}
function blpFmtDate(s) {
  var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
  return m ? (m[3] + '/' + m[2] + '/' + m[1]) : (s || '');
}
function blpNum(v) { var x = parseFloat(v); return isNaN(x) ? null : x; }
function blpTotalDepth(b) {
  return blpNum(b.header.totalDepth) || Math.max.apply(null, b.rows.map(function (r) { return blpNum(r.to) || 0; }).concat([0]));
}

// ───────────────────────── Boring log page (A4, SVG) ─────────────────────────
var BLP = { W: 794, H: 1123, X0: 36, X1: 758, Y0: 36, Y1: 1087, bodyTop: 310, bodyBot: 1017, scale: 56, perPage: 12 };
BLP.cols = [
  ['depth', 66], ['sym', 90], ['uscs', 42], ['desc', 178], ['spt', 40], ['wc', 36], ['ll', 36], ['pi', 36],
  ['rqd', 38], ['rec', 38], ['smp', 50], ['curve', 72]
];

function blpColX() {
  var x = BLP.X0, out = {};
  BLP.cols.forEach(function (c) { out[c[0]] = { x: x, w: c[1] }; x += c[1]; });
  out.end = x;
  return out;
}

function blpWrap(text, maxChars) { return blWrapText(text, maxChars); }

function blpLogPageSVG(b, ctx, page, pages) {
  var C = blpColX(), H = b.header, rows = b.rows.slice().sort(function (p, q) { return (blpNum(p.from) || 0) - (blpNum(q.from) || 0); });
  var total = blpTotalDepth(b);
  var d0 = page * BLP.perPage, d1 = d0 + BLP.perPage;
  var cfN = (ctx.custom || []).length, cfCols = cfN > 18 ? 4 : 3, cfF = cfCols === 4 ? 8.5 : 10, cfRH = cfF + 3.5, cfRows = Math.ceil(cfN / cfCols);
  var cfExtra = cfN ? Math.max(0, Math.round(cfRows * cfRH + 12 - 20)) : 0;
  BLP.bodyTop = 310 + cfExtra; BLP.scale = (707 - cfExtra - 35) / 12;
  var cfL = [];
  if (cfN) {
    var cfW = 690 / cfCols, cfPer = Math.floor((cfW - 4) / (cfF * 0.48));
    ctx.custom.forEach(function (c, i) {
      var b = String(c.label || ''); if (b.length > 16) b = b.slice(0, 15) + '…'; var t = String(c.value || ''), room = Math.max(3, cfPer - b.length - 2);
      if (t.length > room) t = t.slice(0, room - 1) + '…';
      cfL.push({ x: 46 + (i % cfCols) * cfW, y: 246 + Math.floor(i / cfCols) * cfRH, lines: [{ b: b, t: t }] });
    });
  }
  var yOf = function (d) { return BLP.bodyTop + (d - d0) * BLP.scale; };
  var e = blEsc, s = '';
  var ARIAL = 'font-family="Arial, Helvetica, sans-serif"', TIMES = 'font-family="\'Times New Roman\', Times, serif"';

  s += '<svg xmlns="http://www.w3.org/2000/svg" width="' + BLP.W + '" height="' + BLP.H + '" viewBox="0 0 ' + BLP.W + ' ' + BLP.H + '">';
  s += blSymbolPatternsSVG();
  s += '<rect width="' + BLP.W + '" height="' + BLP.H + '" fill="#fff"/>';
  s += '<rect x="' + BLP.X0 + '" y="' + BLP.Y0 + '" width="' + (BLP.X1 - BLP.X0) + '" height="' + (BLP.Y1 - BLP.Y0) + '" fill="none" stroke="#000" stroke-width="2"/>';

  // title
  s += '<text x="397" y="82" text-anchor="middle" ' + ARIAL + ' font-size="24" font-weight="700">TEST BORING LOG</text>';
  s += '<text x="397" y="100" text-anchor="middle" ' + ARIAL + ' font-size="13" font-weight="700">BORING NO: <tspan ' + TIMES + '>' + e(H.bhNo || '') + '</tspan></text>';

  // header block
  var trunc = function (t, n) { t = String(t || ''); return t.length > n ? t.slice(0, n - 1) + '…' : t; };
  var gw = String(H.gwl || '').trim();
  var gwd = (!gw || /^nf$/i.test(gw)) ? 'Not Encountered' : (isNaN(parseFloat(gw)) ? gw : parseFloat(gw).toFixed(2) + ' m');
  var elevN = blpNum(H.elevation), gwN = blpNum(gw);
  var gwlTxt = (elevN !== null && gwN !== null) ? (elevN - gwN).toFixed(2) : '-';
  var rowsL = [['PROJECT', ctx.project], ['CLIENT', ctx.client], ['LOCATION', ctx.location], ['PROJECT NO', H.projNo], ['GWD', gwd], ['GWL', gwlTxt]];
  var rowsM = [null, null, ['ELEVATION', H.elevation], ['NORTH', H.north], ['EAST', H.east], ['PAGE', null]];
  var rowsR = [['DATE STARTED', blpFmtDate(H.dateStart)], ['DATE FINISHED', blpFmtDate(H.dateEnd)], ['DRILL RIG', H.drilRig],
               ['DRILLER', H.driller], ['GEOLOGIST', H.geologist], ['TOTAL DEPTH', total ? total.toFixed(2) + ' M' : '']];
  for (var i = 0; i < 6; i++) {
    var y = 126 + i * 20;
    s += '<text x="46" y="' + y + '" ' + ARIAL + ' font-size="12" font-weight="700">' + rowsL[i][0] + '</text>';
    s += '<text x="132" y="' + y + '" ' + ARIAL + ' font-size="12" font-weight="700">:</text>';
    s += '<text x="141" y="' + y + '" ' + TIMES + ' font-size="12">' + e(trunc(rowsL[i][1] || (rowsL[i][0] === 'GWL' ? '-' : ''), 52)) + '</text>';
    if (rowsM[i]) {
      s += '<text x="338" y="' + y + '" ' + ARIAL + ' font-size="12" font-weight="700">' + rowsM[i][0] + '</text>';
      if (rowsM[i][0] === 'PAGE') {
        s += '<text x="378" y="' + y + '" ' + TIMES + ' font-size="12">' + (page + 1) + '</text><text x="394" y="' + y + '" ' + ARIAL + ' font-size="12" font-weight="700">OF</text><text x="416" y="' + y + '" ' + TIMES + ' font-size="12">' + pages + '</text>';
      } else {
        s += '<text x="402" y="' + y + '" ' + ARIAL + ' font-size="12" font-weight="700">:</text>';
        s += '<text x="411" y="' + y + '" ' + TIMES + ' font-size="12">' + e(trunc(rowsM[i][1], 12)) + '</text>';
      }
    }
    s += '<text x="470" y="' + y + '" ' + ARIAL + ' font-size="12" font-weight="700">' + rowsR[i][0] + '</text>';
    s += '<text x="566" y="' + y + '" ' + ARIAL + ' font-size="12" font-weight="700">:</text>';
    s += '<text x="575" y="' + y + '" ' + TIMES + ' font-size="12">' + e(trunc(rowsR[i][1], 22)) + '</text>';
  }
  if (cfL && cfL.length) {
      cfL.forEach(function (c) { c.lines.forEach(function (l, k) { s += '<text x="' + c.x + '" y="' + (c.y + k * (cfF + 1.5)) + '" ' + TIMES + ' font-size="' + cfF + '"><tspan font-weight="700">⁨' + e(l.b) + '⁩: </tspan>⁨' + e(l.t) + '⁩</text>'; }); });
    }

  // column header band
  var bandTop = 258 + cfExtra, bandBot = BLP.bodyTop; BLP.bandTop = bandTop;
  s += '<line x1="' + BLP.X0 + '" y1="' + bandTop + '" x2="' + BLP.X1 + '" y2="' + bandTop + '" stroke="#000" stroke-width="1"/>';
  s += '<line x1="' + BLP.X0 + '" y1="' + bandBot + '" x2="' + BLP.X1 + '" y2="' + bandBot + '" stroke="#000" stroke-width="1"/>';
  var hdr = function (k, lines, size, fs) {
    var c = C[k], cy = (bandTop + bandBot) / 2 - (lines.length - 1) * (size + 1) / 2 + size / 3;
    lines.forEach(function (t, j) {
      s += '<text x="' + (c.x + c.w / 2) + '" y="' + (cy + j * (size + 1)) + '" text-anchor="middle" ' + ARIAL + ' font-size="' + size + '"' + (fs || '') + '>' + t + '</text>';
    });
  };
  hdr('depth', ['ELEV/', 'DEPTH'], 9);
  hdr('sym', ['SOIL SYMBOLS,', 'SAMPLERS', 'AND TEST DATA'], 9);
  hdr('uscs', ['USCS'], 9);
  hdr('desc', ['Description'], 12);
  hdr('spt', ['SPT', '(N)'], 11);
  hdr('wc', ['WC', '(%)'], 8.5); hdr('ll', ['LL', '(%)'], 8.5); hdr('pi', ['PI', '(%)'], 8.5);
  hdr('rqd', ['RQD', '(%)'], 8.5); hdr('rec', ['REC', '(%)'], 8.5);
  hdr('smp', ['Sample', 'No.'], 9);
  var cv = C.curve;
  s += '<text x="' + (cv.x + cv.w / 2) + '" y="' + (bandTop + 11) + '" text-anchor="middle" ' + ARIAL + ' font-size="8.5">C U R V E</text>';
  s += '<text x="' + (cv.x + cv.w / 2) + '" y="' + (bandTop + 21) + '" text-anchor="middle" ' + ARIAL + ' font-size="8.5">(S.P.T.)</text>';
  s += '<line x1="' + cv.x + '" y1="' + (bandTop + 25) + '" x2="' + BLP.X1 + '" y2="' + (bandTop + 25) + '" stroke="#000" stroke-width="0.8"/>';
  [20, 40, 60, 80].forEach(function (v, j) {
    var cx = cv.x + j * 18 + 9;
    s += '<text transform="translate(' + (cx + 3) + ',' + (bandBot - 3) + ') rotate(-90)" ' + ARIAL + ' font-size="8.5">' + v + '</text>';
  });

  // vertical column lines
  BLP.cols.forEach(function (c) {
    if (c[0] === 'depth') return;
    s += '<line x1="' + C[c[0]].x + '" y1="' + bandTop + '" x2="' + C[c[0]].x + '" y2="' + BLP.bodyBot + '" stroke="#000" stroke-width="1"/>';
  });
  s += '<line x1="' + BLP.X1 + '" y1="' + bandTop + '" x2="' + BLP.X1 + '" y2="' + BLP.bodyBot + '" stroke="#000" stroke-width="1"/>';
  for (var j = 1; j < 4; j++) s += '<line x1="' + (cv.x + j * 18) + '" y1="' + (bandTop + 25) + '" x2="' + (cv.x + j * 18) + '" y2="' + BLP.bodyBot + '" stroke="#000" stroke-width="0.6"/>';
  s += '<line x1="' + C.sym.x + '" y1="' + BLP.bodyBot + '" x2="' + BLP.X1 + '" y2="' + BLP.bodyBot + '" stroke="#000" stroke-width="1"/>';

  // depth ruler
  var rx = C.depth.x + 14;
  var yTop = Math.max(BLP.bodyTop, yOf(Math.max(d0, 0))), yEnd = yOf(Math.min(d1, total));
  s += '<line x1="' + rx + '" y1="' + yTop + '" x2="' + rx + '" y2="' + yEnd + '" stroke="#000" stroke-width="1"/>';
  for (var dd = Math.ceil(d0 * 2) / 2; dd <= Math.min(d1, total) + 1e-9; dd += 0.5) {
    var yy = yOf(dd), major = Math.abs(dd - Math.round(dd)) < 1e-9;
    s += '<line x1="' + rx + '" y1="' + yy + '" x2="' + (rx + (major ? 8 : 4)) + '" y2="' + yy + '" stroke="#000" stroke-width="1"/>';
    if (major) s += '<text x="' + (rx + 12) + '" y="' + (yy + (dd === d0 ? 11 : 3.5)) + '" ' + ARIAL + ' font-size="10">' + Math.round(dd) + '</text>';
  }

  // layers
  var symX = C.sym.x + 8, symW = 46, smpX1 = symX + symW + 6, smpX2 = smpX1 + 9;
  var prevKey = null, sptPts = [];
  rows.forEach(function (r) {
    var f = blpNum(r.from) || 0, t = blpNum(r.to) || 0;
    if (t <= f) return;
    var a = Math.max(f, d0), z = Math.min(t, d1);
    var key = blResolveSymbol(r) + '|' + (r.uscs || '');
    if (z <= a) { prevKey = key; return; }
    var y1 = yOf(a), y2 = yOf(z), h = y2 - y1, sym = blResolveSymbol(r);
    s += '<rect x="' + symX + '" y="' + y1 + '" width="' + symW + '" height="' + h + '" fill="url(#blsp_' + sym + ')" stroke="#000" stroke-width="0.8"/>';
    s += '<rect x="' + smpX1 + '" y="' + y1 + '" width="9" height="' + h + '" fill="#fff" stroke="#000" stroke-width="0.6"/>';
    s += '<rect x="' + smpX2 + '" y="' + y1 + '" width="9" height="' + h + '" fill="#fff" stroke="#000" stroke-width="0.6"/>';
    // sampler marks: SPT = filled bar, other sample = hollow box, at top of the layer
    if (f >= d0 && (r.spt !== null && r.spt !== '' && !isNaN(parseFloat(r.spt)))) {
      s += '<rect x="' + (smpX1 + 1.5) + '" y="' + y1 + '" width="6" height="' + Math.min(h, 0.45 * BLP.scale) + '" fill="#000"/>';
    } else if (f >= d0 && r.sampleNo) {
      s += '<rect x="' + (smpX2 + 1.5) + '" y="' + y1 + '" width="6" height="' + Math.min(h, 0.45 * BLP.scale) + '" fill="#fff" stroke="#000" stroke-width="0.8"/>';
    }
    // layer change line across USCS and Description
    if (prevKey !== null && prevKey !== key && f >= d0) {
      s += '<line x1="' + C.uscs.x + '" y1="' + y1 + '" x2="' + C.spt.x + '" y2="' + y1 + '" stroke="#000" stroke-width="0.8"/>';
    }
    prevKey = key;
    // USCS
    var uy = y1 + Math.min(h / 2, 28) + 3;
    if (r.uscs && r.uscs !== 'N/P') s += '<text x="' + (C.uscs.x + C.uscs.w / 2) + '" y="' + uy + '" text-anchor="middle" ' + ARIAL + ' font-size="9">' + e(r.uscs) + '</text>';
    // description (top of the layer)
    var desc = String(r.desc || '').trim();
    if (/^end of boring\.?$/i.test(desc)) desc = '';
    if (desc) {
      var fs = 9, lh = 11, mc = 36, lines = blpWrap(desc, mc), cap = Math.max(1, Math.floor((h - 2) / lh));
      if (lines.length > cap) { fs = 7.5; lh = 9; mc = 44; lines = blpWrap(desc, mc); cap = Math.max(1, Math.floor((h - 2) / lh)); }
      if (lines.length > cap) { lines = lines.slice(0, cap); lines[cap - 1] = lines[cap - 1].replace(/.{0,2}$/, '') + '…'; }
      lines.forEach(function (ln2, k) {
        s += '<text x="' + (C.desc.x + 5) + '" y="' + (y1 + 11 + k * lh) + '" ' + ARIAL + ' font-size="' + fs + '" style="unicode-bidi:plaintext">' + e(ln2) + '</text>';
      });
    }
    // data cells
    var put = function (k, v) {
      if (v === null || v === undefined || v === '') return;
      s += '<text x="' + (C[k].x + C[k].w / 2) + '" y="' + uy + '" text-anchor="middle" ' + ARIAL + ' font-size="9">' + e(v) + '</text>';
    };
    var sptN = (r.spt !== null && r.spt !== '' && !isNaN(parseFloat(r.spt))) ? parseFloat(r.spt) : null;
    if (f >= d0) {
      put('spt', sptN);
      if (r.blows && sptN !== null) s += '<text x="' + (C.spt.x + C.spt.w / 2) + '" y="' + (uy + 10) + '" text-anchor="middle" ' + ARIAL + ' font-size="6.5">(' + e(String(r.blows).replace(/[\s,\-]+/g, '/')) + ')</text>'; put('wc', r.wc); put('ll', r.ll); put('pi', r.pi); put('rqd', r.rqd); put('rec', r.rec); put('smp', r.sampleNo);
      if (sptN !== null) sptPts.push({ x: cv.x + Math.min(sptN, 80) / 80 * cv.w, y: uy - 3 });
    }
  });

  // SPT curve
  if (sptPts.length) {
    if (sptPts.length > 1) s += '<polyline points="' + sptPts.map(function (p) { return p.x.toFixed(1) + ',' + p.y.toFixed(1); }).join(' ') + '" fill="none" stroke="#000" stroke-width="1"/>';
    sptPts.forEach(function (p) { s += '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="2" fill="#000"/>'; });
  }

  // end of boring
  if (total >= d0 && total <= d1) {
    var ye = yOf(total);
    s += '<line x1="' + C.uscs.x + '" y1="' + ye + '" x2="' + C.spt.x + '" y2="' + ye + '" stroke="#000" stroke-width="1"/>';
    s += '<text x="' + (C.desc.x + 5) + '" y="' + (ye + 13) + '" ' + ARIAL + ' font-size="9">End of Boring.</text>';
  }

  // footer
  var notes = String(ctx.footer || '').split(/\r?\n/).filter(function (l) { return l.trim(); });
  notes.slice(0, 3).forEach(function (l, k) {
    s += '<text x="50" y="' + (1040 + k * 14) + '" ' + ARIAL + ' font-size="10.5" font-style="italic">' + e(l) + '</text>';
  });
  if (ctx.company) s += '<text x="700" y="1052" text-anchor="end" ' + TIMES + ' font-size="19" font-weight="700">' + e(ctx.company) + '</text>';
  s += '<g id="elkqr"></g>';
  s += '</svg>';
  return s;
}

function blBuildLogPagesHTML(sources, ctx) {
  var html = '';
  sources.forEach(function (b) {
    var total = blpTotalDepth(b), pages = Math.max(1, Math.ceil(total / BLP.perPage - 1e-9));
    for (var p = 0; p < pages; p++) html += '<div class="pg">' + blpLogPageSVG(b, ctx, p, pages) + '</div>';
  });
  return html;
}

// ───────────────────────── Water content summary table ─────────────────────────
function blBuildWCTableHTML(sources, ctx) {
  var rows = [];
  sources.forEach(function (b) {
    var n = 0;
    b.rows.forEach(function (r) {
      var w = blpNum(r.wc);
      if (w === null) return;
      n++;
      rows.push({ bh: b.header.bhNo || '', smp: r.sampleNo || ('S' + n), depth: (blpNum(r.from) || 0).toFixed(2), wc: w.toFixed(1) });
    });
  });
  var date = blpFmtDate(ctx.testDate) || blpFmtDate((sources[0] && sources[0].header.dateStart) || '');
  var per = 30, html = '', e = blEsc;
  var projNo = (sources[0] && sources[0].header.projNo) || '';
  if (!rows.length) rows.push({ bh: '', smp: '', depth: '', wc: '' });
  for (var i = 0; i < rows.length; i += per) {
    var chunk = rows.slice(i, i + per);
    html += '<div class="pg wcp"><h1>WATER CONTENT TEST RESULTS</h1>'
      + '<table class="info"><tr><td class="l">CLIENT</td><td>' + e(ctx.client) + '</td><td class="l">PROJ. #</td><td class="v">' + e(projNo) + '</td></tr>'
      + '<tr><td class="l">LOCATION</td><td>' + e(ctx.location) + '</td><td class="l">DATE</td><td class="v">' + e(date) + '</td></tr></table>'
      + '<table class="data"><tr><th>BOREHOLE NO.</th><th>SAMPLE NO.</th><th>DEPTH (M)</th><th>WATER CONTENT (%)</th></tr>'
      + chunk.map(function (r) { return '<tr><td>' + e(r.bh) + '</td><td>' + e(r.smp) + '</td><td>' + e(r.depth) + '</td><td>' + e(r.wc) + '</td></tr>'; }).join('')
      + '</table></div>';
  }
  return html;
}

function blpDoc(title, body, extra) {
  var css = '@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;background:#888;font-family:Arial,Helvetica,sans-serif}'
    + '.bar{position:sticky;top:0;background:#1f2430;color:#fff;padding:8px 14px;text-align:center;z-index:5}.bar button{font:inherit;padding:5px 18px;margin:0 6px;cursor:pointer;background:#3b4252;color:#f3f0e8;border:1px solid #5b6577;border-radius:6px}'
    + '.pg{width:794px;height:1123px;background:#fff;margin:12px auto;page-break-after:always;break-after:page;overflow:hidden;position:relative}'
    + '.pg svg{display:block}'
    + '.wcp{padding:0 56px}.wcp h1{text-align:center;font-size:25px;text-decoration:underline;margin:66px 0 34px;letter-spacing:.5px}'
    + 'table{border-collapse:collapse;width:100%}table.info{margin-bottom:34px;border:2px solid #000}table.info td{border:1.5px solid #000;padding:7px 6px;font-size:13px;height:30px}'
    + 'table.info td.l{font-weight:700;width:90px}table.info td.v{width:120px}'
    + 'table.data{border:2px solid #000}table.data th{border:1.5px solid #000;font-size:11.5px;padding:8px 4px;height:30px}table.data td{border:1px solid #000;border-left:1.5px solid #000;border-right:1.5px solid #000;text-align:center;font-weight:700;font-size:12px;height:22px}'
    + 'table.data td.tl{text-align:left;padding-left:8px}.ucs td{height:28px}.avg{border:2px solid #000;border-top:none;display:flex;font-weight:700}.avg div{padding:8px;font-size:15px}.avg .a{flex:1;text-align:center;border-right:2px solid #000}.avg .v{width:150px;text-align:center;font-size:22px}'
    + 'h2.ss{border:2px solid #000;text-align:center;font-size:22px;margin:0 0 26px;padding:3px}table.chem{border:2px solid #000}table.chem td{border:1.5px solid #000;padding:11px 8px;font-size:13px}table.chem th{border:1.5px solid #000;font-size:17px;padding:12px}table.chem td.k{font-weight:700;width:50%}table.chem td.c{text-align:center;font-weight:700}'
    + '.blv{display:none}body[data-st=classic] .blv-classic,body[data-st=slate] .blv-slate,body[data-st=earth] .blv-earth,body[data-st=navy] .blv-navy,body[data-st=bw] .blv-bw{display:block}.bar select{font:inherit;padding:4px 8px;margin:0 6px}@media print{body{background:#fff}.bar{display:none}.pg{margin:0;box-shadow:none}}' + (extra || '');
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><title>' + blEsc(title) + '</title><style>' + css + '</style></head><body data-st="' + blpStyleKey() + '">'
    + '<div class="bar">' + blEsc(title) + ' <span class="stbtns"><style>.stbtns button{margin:0 2px}.stbtns button.on{background:#fff!important;color:#111!important;font-weight:800;outline:2px solid #ecca8f}</style>' + [['classic','الشكل الحالي'],['slate','Slate'],['navy','Navy'],['earth','Earth'],['bw','كلاسيك أبيض وأسود']].map(function (a) { return '<button type="button" data-k="' + a[0] + '"' + (blpStyleKey()===a[0]?' class="on"':'') + ' onclick="document.body.setAttribute(\'data-st\',\'' + a[0] + '\');try{localStorage.setItem(\'elk_bl_style\',\'' + a[0] + '\')}catch(e){}[].forEach.call(document.querySelectorAll(\'.stbtns button\'),function(x){x.className=x===this?\'on\':\'\'},this)">' + a[1] + '</button>'; }).join('') + '</span> <button onclick="window.print()">🖨 طباعة / حفظ PDF</button></div>' + body + '</body></html>';
}

function blpOpen(title, body) {
  var w = window.open('', '_blank');
  if (!w) { alert('المتصفح منع النافذة الجديدة — اسمح بالـ pop-ups'); return; }
  w.document.open(); w.document.write(ELKVER.svgMarks(blpDoc(title, body))); w.document.close();
}

function blOpenLogPack() {
  var src = blPackSources();
  if (!src.length) { alert('أضف طبقات الأول'); return; }
  blpOpen('Test Boring Log', blBuildLogPagesHTML(src, blpCtx()));
}

function blOpenWCTable() {
  var src = blPackSources();
  if (!src.length) { alert('أضف طبقات الأول'); return; }
  blpOpen('Water Content Test Results', blBuildWCTableHTML(src, blpCtx()));
}

// ───────────────────────── Demo ─────────────────────────
function blLoadPackDemo() {
  var g = function (id, v) { var el = document.getElementById(id); if (el && !el.value) el.value = v; };
  g('gpi_project', 'Demo Project'); g('gpi_client', 'Demo Client'); g('gpi_location', 'Demo Site');
  var f = document.getElementById('blp_footer');
  if (f && !f.value) f.value = 'Drilling in soil performed by tricone bit.\nCoring in rock using double tube barrel.';
  var mk = function (no, rows) {
    return { header: { bhNo: no, dateStart: '2025-06-05', dateEnd: '2025-06-05', totalDepth: '8', geologist: 'Eng. Demo', driller: 'Driller', drilRig: 'Rotary',
                       gwl: 'NF', north: '', east: '', elevation: '', projNo: 'P-001' }, rows: rows };
  };
  blPack = [
    mk('BH1', [
      { from: 0, to: 0.5, uscs: 'N/P', soilType: 'Fill', sym: 'topsoil', desc: 'Topsoil with roots, brown.', spt: '', wc: '', ll: '', pi: '', rec: '', sampleNo: '', rqd: '' },
      { from: 0.5, to: 2, uscs: 'SM', soilType: 'Sand', sym: 'auto', desc: 'Silty sand with gravel, non-plastic, yellowish brown, fine to medium grained, dry, loose to medium dense.', spt: '', blows: '3/4/4', wc: 3.2, ll: 'N.P', pi: 'N.P', rec: '', sampleNo: 'B-1-1', rqd: '' },
      { from: 2, to: 3.5, uscs: 'GC', soilType: 'Gravel', sym: 'sandy_gravel', desc: 'Clayey gravel with sand, brown, medium dense.', spt: '', blows: '7/10/11', wc: 5.1, ll: 38, pi: 17, rec: '', sampleNo: 'B-1-2', rqd: '' },
      { from: 3.5, to: 5, uscs: 'CL', soilType: 'Clay', sym: 'auto', desc: 'Lean clay, stiff, reddish brown.', spt: 14, wc: 14.8, ll: 42, pi: 21, rec: '', sampleNo: 'B-1-3', rqd: '' },
      { from: 5, to: 6.5, uscs: 'ROCK', soilType: 'Rock', sym: 'weathered', desc: 'Completely weathered granite, highly fractured, reddish brown.', spt: '', blows: '20/35/15', wc: 6.4, ll: '', pi: '', rec: 62, sampleNo: 'BX-1-1', rqd: 19 },
      { from: 6.5, to: 8, uscs: 'ROCK', soilType: 'Rock', sym: 'granite', desc: 'Granite rock, light brown to pinkish, medium to coarse grained, moderately weathered.', spt: '', wc: 1.1, ll: '', pi: '', rec: 85, sampleNo: 'BX-1-2', rqd: 38 }
    ]),
    mk('BH2', [
      { from: 0, to: 1, uscs: 'FILL', soilType: 'Fill', sym: 'fill', desc: 'Fill: sand and gravel with construction debris.', spt: 6, wc: 2.0, ll: '', pi: '', rec: '', sampleNo: 'B-2-1', rqd: '' },
      { from: 1, to: 4, uscs: 'SP', soilType: 'Sand', sym: 'sand', desc: 'Poorly graded sand, light brown, dry, medium dense.', spt: 18, wc: 2.6, ll: 'N.P', pi: 'N.P', rec: '', sampleNo: 'B-2-2', rqd: '' },
      { from: 4, to: 6, uscs: 'ML', soilType: 'Silt', sym: 'silt', desc: 'Silt, low plasticity, light grey.', spt: 12, wc: 9.3, ll: 29, pi: 6, rec: '', sampleNo: 'B-2-3', rqd: '' },
      { from: 6, to: 8, uscs: 'ROCK', soilType: 'Rock', sym: 'limestone', desc: 'Limestone, white to cream, slightly weathered.', spt: '', wc: 0.8, ll: '', pi: '', rec: 92, sampleNo: 'BX-2-1', rqd: 55 }
    ])
  ];
  blPackRender();
  if (typeof srLoadDemo === 'function') srLoadDemo();
  blPackLoad(0);
}

// ───────────────────────── Description helper (ASTM D2488-17e1 terms) ─────────────────────────
function blDescAppend() {
  var g = function (id) { return ((document.getElementById(id) || {}).value || '').trim(); };
  var parts = [];
  if (g('bld_color')) parts.push(g('bld_color'));
  if (g('bld_ang')) parts.push(g('bld_ang') + ' particles');
  if (g('bld_moist')) parts.push(g('bld_moist'));
  if (g('bld_cons')) parts.push(g('bld_cons'));
  if (g('bld_cem')) parts.push(g('bld_cem') + ' cementation');
  if (g('bld_hcl')) parts.push(g('bld_hcl') + ' reaction with HCl');
  if (g('bld_struct')) parts.push(g('bld_struct'));
  if (!parts.length) return;
  var n = parseInt(g('bld_row'), 10) || 1;
  var trs = document.getElementById('blLayersBody').querySelectorAll('tr');
  var tr = trs[n - 1];
  if (!tr) { alert('مفيش طبقة رقم ' + n); return; }
  var d = tr.querySelectorAll('input')[2];
  var cur = (d.value || '').trim().replace(/[.,]\s*$/, '');
  d.value = (cur ? cur + ', ' : '') + parts.join(', ') + '.';
  d.dispatchEvent(new Event('input', { bubbles: true }));
}

// ───────────────────────── Rock UCS / density table and chemical results ─────────────────────────
function blpRegRows() { return (typeof SR !== 'undefined') ? SR : []; }
function blpHeadGrid(ctx, projNo, date) {
  var e = blEsc;
  return '<table class="info"><tr><td class="l">CLIENT</td><td>' + e(ctx.client) + '</td><td class="l">PROJ. #</td><td class="v">' + e(projNo) + '</td></tr>'
    + '<tr><td class="l">LOCATION</td><td>' + e(ctx.location) + '</td><td class="l">DATE</td><td class="v">' + e(date) + '</td></tr>' + (ctx.custom||[]).map(function(c){return '<tr><td class="l">'+e(c.label)+'</td><td colspan="3">'+e(c.value)+'</td></tr>';}).join('') + '</table>';
}
function blpProjDate(ctx) {
  var src = blPackSources();
  return { projNo: (src[0] && src[0].header.projNo) || '', date: blpFmtDate(ctx.testDate) || blpFmtDate((src[0] && src[0].header.dateStart) || '') };
}
function blBuildUCSTableHTML(ctx) {
  var rows = blpRegRows().filter(function (r) { return String(r.ucs) !== '' || String(r.dens) !== ''; });
  var pd = blpProjDate(ctx), e = blEsc, html = '', per = 24;
  if (!rows.length) rows = [{ bh: '', sampleNo: '', from: '', rockDesc: '', dens: '', ucs: '' }];
  var vals = rows.map(function (r) { return blpNum(r.ucs); }).filter(function (v) { return v !== null; });
  var avg = vals.length ? (vals.reduce(function (a, b) { return a + b; }, 0) / vals.length) : null;
  for (var i = 0; i < rows.length; i += per) {
    var chunk = rows.slice(i, i + per), last = i + per >= rows.length;
    html += '<div class="pg wcp"><h1 style="margin-bottom:6px;font-size:21px">UNCONFINED COMPRESSIVE STRENGTH</h1><div style="text-align:center;font-weight:700;font-size:12px;text-decoration:underline;margin-bottom:40px">AND DENSITY TEST OF ROCK SAMPLES</div>'
      + blpHeadGrid(ctx, pd.projNo, pd.date)
      + '<table class="data ucs"><tr><th>BORE HOLE NO.</th><th>SAMPLE NO.</th><th>DEPTH (M)</th><th>ROCK DESCRIPTION</th><th>DENSITY gm/cm&sup3;</th><th>COMP. STRENGTH Kg/cm&sup2;</th></tr>'
      + chunk.map(function (r) {
          var d = blpNum(r.from), dn = blpNum(r.dens), u = blpNum(r.ucs);
          return '<tr><td>' + e(r.bh) + '</td><td>' + e(r.sampleNo) + '</td><td>' + (d === null ? '' : d.toFixed(1)) + '</td><td>' + e(r.rockDesc) + '</td><td>' + (dn === null ? '' : dn.toFixed(2)) + '</td><td>' + (u === null ? '' : Math.round(u)) + '</td></tr>';
        }).join('')
      + '</table>'
      + (last ? '<div class="avg"><div class="a">AVERAGE COMPRESSIVE STRENGTH (Kg/cm2)</div><div class="v">' + (avg === null ? '' : avg.toFixed(1)) + '</div></div>' : '')
      + '</div>';
  }
  return html;
}
function blBuildChemHTML(ctx) {
  var rows = blpRegRows().filter(function (r) { return String(r.cl) !== '' || String(r.so4) !== '' || String(r.ph) !== ''; });
  var pd = blpProjDate(ctx), e = blEsc;
  if (!rows.length) rows = [{ bh: '', sampleNo: '', from: '', cl: '', so4: '', ph: '' }];
  var f = function (v, n) { var x = blpNum(v); return x === null ? '' : x.toFixed(n); };
  return rows.map(function (r) {
    return '<div class="pg wcp"><h1 style="text-decoration:underline;font-weight:400;margin-bottom:30px">CHEMICAL TEST RESULTS</h1>'
      + blpHeadGrid(ctx, pd.projNo, pd.date) + '<h2 class="ss">SOIL SAMPLE</h2>'
      + '<table class="chem"><tr><th>DESCRIPTION</th><th>TEST RESULTS</th></tr>'
      + '<tr><td class="k">BOREHOLE NO.</td><td class="c">' + e(r.bh) + '</td></tr>'
      + '<tr><td class="k">SAMPLE NO.</td><td class="c">' + e(r.sampleNo) + '</td></tr>'
      + '<tr><td class="k">DEPTH &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;m</td><td class="c">' + f(r.from, 2) + '</td></tr>'
      + '<tr><td class="k">Chlorides &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;gm/l</td><td class="c">' + f(r.cl, 4) + '</td></tr>'
      + '<tr><td class="k">Sulphates &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;gm/l</td><td class="c">' + f(r.so4, 4) + '</td></tr>'
      + '<tr><td class="k">pH</td><td class="c">' + f(r.ph, 1) + '</td></tr></table></div>';
  }).join('');
}
function blOpenUCSTable() { blpOpen('UCS and Density of Rock Samples', blBuildUCSTableHTML(blpCtx())); }
function blOpenChemTable() { blpOpen('Chemical Test Results', blBuildChemHTML(blpCtx())); }
function blOpenAllReports() {
  var src = blPackSources();
  if (!src.length) { alert('أضف طبقات الأول'); return; }
  var ctx = blpCtx();
  blpOpen('Boring logs and test results', blBuildLogPagesHTML(src, ctx) + blBuildWCTableHTML(src, ctx) + blBuildUCSTableHTML(ctx) + blBuildChemHTML(ctx));
}

// ── Borehole log alternative looks (default 'classic' = unchanged) ──
var BLP_STYLES = {
  classic: null,
  navy: { name: 'Navy', ink: '#1f3a66', line: '#3b5a8c', text: '#0f1f3a', frame: '#1f3a66', band: '#e3ebf8',
          bg: { clay: '#dfe9f7', sand: '#fbf3d4', gravel: '#e4efdc', rock: '#e7e7ec', org: '#e8ecd8', none: '#ffffff' }, zebra: null },
  earth: { name: 'Earth', ink: '#5a3f27', line: '#8a6a4a', text: '#2b1d12', frame: '#7a4a24', band: '#f1e4cb',
          bg: { clay: '#d9c3a5', sand: '#f2dfae', gravel: '#cdbb98', rock: '#c9c2b6', org: '#b9b98a', none: '#ffffff' }, zebra: 'tint' },
  slate: { name: 'Slate', ink: '#4a5560', line: '#9aa4ae', text: '#1c2630', frame: '#2c3a47', band: '#d9dee3',
          bg: { clay: '#c9d6e2', sand: '#f4e6b8', gravel: '#c8dcc4', rock: '#d0cfd4', org: '#d6dcc0', none: '#ffffff' }, zebra: 'gray' }
};
function blpStyleKey() { try { var v = localStorage.getItem('elk_bl_style'); return (v === 'slate' || v === 'earth' || v === 'navy' || v === 'bw') ? v : 'classic'; } catch (e) { return 'classic'; } }
function blpGroupOf(id) {
  if (/^(clay|silty_clay|silt|sandy_silt)$/.test(id)) return 'clay';
  if (/^(sand|silty_sand|clayey_sand)$/.test(id)) return 'sand';
  if (/^(gravel|sandy_gravel|cobbles)$/.test(id)) return 'gravel';
  if (/^(topsoil|fill|organic)$/.test(id)) return 'org';
  if (/^(no_recovery|cavity)$/.test(id)) return 'none';
  return 'rock';
}
function blpRestyle(svg, k) {
  var S = BLP_STYLES[k]; if (!S) return svg;
  var X0 = BLP.X0, X1 = BLP.X1, Y0 = BLP.Y0, W = X1 - X0, bt = BLP.bandTop, bb = BLP.bodyTop;
  // pattern ink and tinted backgrounds
  svg = svg.replace(/<pattern id="blsp_(\w+)"([^>]*)><rect width="(\d+)" height="(\d+)" fill="#fff"\/>/g, function (m, id, a, w, h) {
    return '<pattern id="blsp_' + id + '"' + a + '><rect width="' + w + '" height="' + h + '" fill="' + S.bg[blpGroupOf(id)] + '"/>';
  });
  var defsEnd = svg.indexOf('</defs>');
  svg = svg.slice(0, defsEnd).split('#222').join(S.ink) + svg.slice(defsEnd);
  svg = svg.split('stroke="#000"').join('stroke="' + S.line + '"');
  svg = svg.replace('<svg ', '<svg fill="' + S.text + '" ');
  // pull out the title and rebuild the header
  svg = svg.replace(/<text x="397" y="82"[^>]*>TEST BORING LOG<\/text>/, '').replace(/<text x="397" y="100"[^>]*>BORING NO: <tspan[^>]*>([^<]*)<\/tspan><\/text>/, function (m, no) { svg_no = no; return ''; });
  var no = (typeof svg_no !== 'undefined') ? svg_no : '';
  var F = 'font-family="Arial, Helvetica, sans-serif"', pre = '';
  var frame = '<rect x="' + X0 + '" y="' + Y0 + '" width="' + W + '" height="' + (BLP.Y1 - Y0) + '" fill="none" stroke="' + S.frame + '" stroke-width="2"' + (k === 'earth' ? ' rx="10"' : (k === 'slate' ? ' rx="3"' : '')) + '/>';
  svg = svg.replace(/<rect x="36" y="36" width="722" height="1051"[^>]*\/>/, '');
  if (k === 'navy') {
    pre += '<rect x="' + X0 + '" y="' + Y0 + '" width="' + W + '" height="70" fill="#1f3a66"/><rect x="' + X0 + '" y="' + (Y0 + 70) + '" width="' + W + '" height="4" fill="#f0a500"/>';
    pre += '<text x="397" y="70" text-anchor="middle" ' + F + ' font-size="26" font-weight="700" fill="#fff" letter-spacing="1.5">TEST BORING LOG</text>';
    pre += '<text x="397" y="92" text-anchor="middle" ' + F + ' font-size="13" font-weight="700" fill="#ffd27a">BORING NO: ' + no + '</text>';
  } else if (k === 'earth') {
    pre += '<path d="M' + (X0 + 1) + ',' + (Y0 + 72) + ' L' + (X0 + 1) + ',' + (Y0 + 10) + ' Q' + (X0 + 1) + ',' + (Y0 + 1) + ' ' + (X0 + 10) + ',' + (Y0 + 1) + ' L' + (X1 - 10) + ',' + (Y0 + 1) + ' Q' + (X1 - 1) + ',' + (Y0 + 1) + ' ' + (X1 - 1) + ',' + (Y0 + 10) + ' L' + (X1 - 1) + ',' + (Y0 + 72) + ' Z" fill="#7a4a24"/>';
    pre += '<text x="' + (X0 + 18) + '" y="80" ' + F + ' font-size="25" font-weight="700" fill="#fff6e6">TEST BORING LOG</text>';
    pre += '<rect x="' + (X1 - 190) + '" y="58" width="172" height="26" rx="13" fill="#f1e4cb"/><text x="' + (X1 - 104) + '" y="76" text-anchor="middle" ' + F + ' font-size="13" font-weight="700" fill="#5a3f27">BORING NO: ' + no + '</text>';
  } else {
    pre += '<rect x="' + X0 + '" y="' + Y0 + '" width="8" height="70" fill="#18a086"/><rect x="' + (X0 + 8) + '" y="' + Y0 + '" width="' + (W - 8) + '" height="70" fill="#2c3a47"/>';
    pre += '<text x="' + (X0 + 24) + '" y="79" ' + F + ' font-size="24" font-weight="700" fill="#fff" letter-spacing="2">TEST BORING LOG</text>';
    pre += '<text x="' + (X1 - 16) + '" y="78" text-anchor="end" ' + F + ' font-size="15" font-weight="700" fill="#7fe0cc">' + no + '</text>';
  }
  // header info panel + column band + zebra (placed behind the lines and text)
  var back = '';
  back += '<rect x="' + (X0 + 6) + '" y="' + (Y0 + 78) + '" width="' + (W - 12) + '" height="124" rx="4" fill="' + (k === 'navy' ? '#f4f7fc' : (k === 'earth' ? '#faf4e6' : '#f2f4f6')) + '"/>';
  back += '<rect x="' + X0 + '" y="' + bt + '" width="' + W + '" height="' + (bb - bt) + '" fill="' + S.band + '"/>';
  if (S.zebra) {
    var re = /<rect x="[\d.]+" y="([\d.]+)" width="46" height="([\d.]+)" fill="url\(#blsp_(\w+)\)"/g, m, i = 0, C = blpColX();
    while ((m = re.exec(svg))) {
      var grp = blpGroupOf(m[3]);
      if (S.zebra === 'tint') back += '<rect x="' + C.uscs.x + '" y="' + m[1] + '" width="' + (X1 - C.uscs.x) + '" height="' + m[2] + '" fill="' + S.bg[grp] + '" fill-opacity="0.28"/>';
      else if (i % 2 === 0) back += '<rect x="' + C.uscs.x + '" y="' + m[1] + '" width="' + (X1 - C.uscs.x) + '" height="' + m[2] + '" fill="#e6eaee" fill-opacity="0.8"/>';
      i++;
    }
  }
  var at = svg.indexOf('<rect width="794"'); at = svg.indexOf('/>', at) + 2;
  svg = svg.slice(0, at) + back + pre + frame + svg.slice(at);
  // header labels take the frame colour
  svg = svg.split('font-size="12" font-weight="700"').join('font-size="12" font-weight="700" fill="' + S.frame + '"');
  return svg;
}
var svg_no;
var blpLogPageSVG0 = blpLogPageSVG;
blpLogPageSVG = function (b, ctx, page, pages) {
  var base = blpLogPageSVG0(b, ctx, page, pages);
  return ['classic', 'slate', 'earth', 'navy', 'bw'].map(function (k) {
    var v = k === 'classic' ? base : (k === 'bw' ? blpGray(base) : blpRestyle(base, k));
    return '<div class="blv blv-' + k + '">' + v.split('blsp_').join('blsp_' + k + '_') + '</div>';
  }).join('');
};

function blpGray(svg) {
  var g = function (r, gg, b) { var y = Math.round(0.299 * r + 0.587 * gg + 0.114 * b); if (y > 235) y = 255; else if (y < 60) y = 0; var h = ('0' + y.toString(16)).slice(-2); return '#' + h + h + h; };
  svg = svg.replace(/#([0-9a-fA-F]{6})\b/g, function (m, h) { return g(parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)); });
  svg = svg.replace(/#([0-9a-fA-F])([0-9a-fA-F])([0-9a-fA-F])(?![0-9a-fA-F])/g, function (m, a, b, c) { return g(parseInt(a + a, 16), parseInt(b + b, 16), parseInt(c + c, 16)); });
  svg = svg.replace(/rgba?\((\d+),\s*(\d+),\s*(\d+)[^)]*\)/g, function (m, r, gg, b) { return g(+r, +gg, +b); });
  svg = svg.replace(/<svg /, '<svg style="filter:grayscale(1)" ');
  return svg;
}
