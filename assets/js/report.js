/* Full geotechnical report: cover, contents, text sections, auto tables from the boring pack and the soil register,
   direct shear result, labelled formulas, annex (logs, WC, UCS, chemical, direct shear). Printable as one file. */

var RP_RES_DEFAULT = 'النتائج الواردة في هذا التقرير تخص أماكن الجسات والعينات المختبرة فقط. إذا ظهر عند التنفيذ اختلاف في ظروف التربة عما هو موصوف هنا، يجب إخطار مهندس التربة لمراجعة النتائج.';

function rpV(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
function rpC(id) { var e = document.getElementById(id); return e ? !!e.checked : true; }
function rpNum(v) { var x = parseFloat(v); return isNaN(x) ? null : x; }

// Typical classifications. NOT from the standards the user sent: labelled in the report.
function rpDensity(N) {                    // Terzaghi and Peck, non-cohesive soil (typical)
  if (N === null) return '';
  return N < 4 ? 'Very loose' : N < 10 ? 'Loose' : N < 30 ? 'Medium dense' : N < 50 ? 'Dense' : 'Very dense';
}
function rpRQDClass(q) {                   // Deere and Miller (typical)
  if (q === null) return '';
  return q > 90 ? 'Excellent' : q > 75 ? 'Good' : q > 50 ? 'Fair' : q > 25 ? 'Poor' : 'Very poor';
}
// Earth pressure coefficients: Rankine (Ka, Kp) and Jaky (Ko). Textbook formulas, not from the supplied standards.
function rpEarthK(phiDeg) {
  var f = phiDeg * Math.PI / 180;
  return { ka: Math.pow(Math.tan(Math.PI / 4 - f / 2), 2), ko: 1 - Math.sin(f), kp: Math.pow(Math.tan(Math.PI / 4 + f / 2), 2) };
}


// ───────────── design parameters: every value comes from a tab; only nu and E are typed (no tab holds them) ─────────────
function rpFix(x, n) { return (x === null || x === undefined || isNaN(x)) ? '' : x.toFixed(n); }
function rpDPRows(dsRes) {
  var rows = [], G = 9.80665;   // 1 g/cm3 = 9.80665 kN/m3 (standard gravity)
  var reg = (typeof SR !== 'undefined') ? SR : [];
  var di = (typeof dsInfo === 'function') ? dsInfo() : null;
  var hasDS = !!(dsRes && dsRes.env);
  var gs = (function () { var e = document.getElementById('d854_G20'); var v = e ? parseFloat(e.textContent) : NaN; return isNaN(v) ? null : v; })();
  var gam = null, gd = null;
  if (di) {
    var m = rpNum(di.mass), H = rpNum(di.H), D = rpNum(di.D), w = rpNum(di.wc);
    if (m !== null && H && D) {
      var vol = (di.shape === 'square' ? D * D : Math.PI * D * D / 4) * H / 1000;   // cm3
      gam = m / vol * G; if (w !== null) gd = gam / (1 + w / 100);
    }
  }
  if (hasDS || gs !== null || gam !== null) rows.push({ name: (di && di.desc) || 'Soil', gam: gam, gd: gd, phi: hasDS ? dsRes.env.phi : null, c: hasDS ? dsRes.env.c : null, gs: gs, ucs: null, nu: rpV('rp_nu_soil'), E: rpV('rp_E_soil') });
  var rk = reg.filter(function (r) { return String(r.rockDesc || '') !== ''; });
  var dn = rk.map(function (r) { return rpNum(r.dens); }).filter(function (x) { return x !== null; });
  var uc = rk.map(function (r) { return rpNum(r.ucs); }).filter(function (x) { return x !== null; });
  if (dn.length || uc.length) rows.push({ name: rk[0].rockDesc, gam: dn.length ? dn.reduce(function (a, b) { return a + b; }, 0) / dn.length * G : null, gd: null, phi: null, c: null, gs: null,
    ucs: uc.length ? uc.reduce(function (a, b) { return a + b; }, 0) / uc.length * 0.0980665 : null, nu: rpV('rp_nu_rock'), E: rpV('rp_E_rock') });   // 1 kgf/cm2 = 0.0980665 MPa
  return rows;
}
function rpStats(a, n) {
  if (!a.length) return null;
  var mn = Math.min.apply(null, a), mx = Math.max.apply(null, a), av = a.reduce(function (x, y) { return x + y; }, 0) / a.length;
  return [mn.toFixed(n), mx.toFixed(n), av.toFixed(n)];
}

// ───────────── pagination ─────────────
var RP_PAGE_H = 960;
function rpEstP(t) { var n = 0; String(t).split('\n').forEach(function (l) { n += Math.max(1, Math.ceil(l.length / 88)); }); return n * 22 + 10; }

function rpPaginate(blocks, firstPageNo) {
  var pages = [[]], used = 0, secPage = {};
  function newPage() { pages.push([]); used = 0; }
  blocks.forEach(function (b) {
    if (b.t === 'h') {
      if (used + 90 > RP_PAGE_H) newPage();
      if (b.sec) secPage[b.sec] = firstPageNo + pages.length - 1;
      pages[pages.length - 1].push(b); used += 48; return;
    }
    if (b.t === 'tbl') {
      var i = 0, headH = 30 + (b.cap ? 26 : 0);
      if (used + headH + b.rows[0].h > RP_PAGE_H) newPage();
      while (i < b.rows.length) {
        var chunk = [], hh = headH;
        while (i < b.rows.length && used + hh + b.rows[i].h <= RP_PAGE_H) { chunk.push(b.rows[i]); hh += b.rows[i].h; i++; }
        if (!chunk.length) { chunk.push(b.rows[i]); hh += b.rows[i].h; i++; }
        pages[pages.length - 1].push({ t: 'tblpart', head: b.head, rows: chunk, cap: b.cap }); used += hh + 16;
        if (i < b.rows.length) newPage();
      }
      return;
    }
    var h = b.t === 'sub' ? 36 : (b.t === 'note' ? rpEstP(b.text) - 6 : rpEstP(b.text || ''));
    if (used + h > RP_PAGE_H && used > 0) newPage();
    pages[pages.length - 1].push(b); used += h;
  });
  return { pages: pages.filter(function (p) { return p.length; }), secPage: secPage };
}

function rpBlockHTML(b) {
  var e = blEsc;
  if (b.t === 'h') return '<h2 class="rph2">' + e(b.text) + '</h2>';
  if (b.t === 'sub') return '<h3 class="rph3">' + e(b.text) + '</h3>';
  if (b.t === 'p') return '<p class="rpp">' + e(b.text).replace(/\n/g, '<br>') + '</p>';
  if (b.t === 'note') return '<p class="rpn">' + e(b.text) + '</p>';
  if (b.t === 'tblpart') return (b.cap ? '<div class="rpcap">' + e(b.cap) + '</div>' : '') + '<table class="rpt"><tr>' + b.head.map(function (x) { return '<th>' + e(x) + '</th>'; }).join('') + '</tr>' + b.rows.map(function (r) { return r.html; }).join('') + '</table>';
  return b.html || '';
}
function rpTR(cells, left) {
  return '<tr>' + cells.map(function (c, i) { return '<td' + (left && left.indexOf(i) >= 0 ? ' class="l"' : '') + '>' + blEsc(c === null || c === undefined ? '' : String(c)) + '</td>'; }).join('') + '</tr>';
}

var RP_CSS = '.rp{padding:0}.rph{display:flex;justify-content:space-between;border-bottom:2px solid #1e3a5f;margin:34px 50px 0;padding-bottom:6px;font-size:11px;color:#1e3a5f;font-weight:700}'
  + '.rpb{padding:18px 50px 0;direction:rtl;text-align:right}.rpf{position:absolute;bottom:26px;left:0;right:0;text-align:center;font-size:11px;color:#333}'
  + '.rph2{font-size:17px;margin:14px 0 8px;color:#1e3a5f;border-bottom:1px solid #94a3b8;padding-bottom:3px}.rph3{font-size:14px;margin:12px 0 6px}'
  + '.rpp{font-size:13.5px;line-height:1.65;margin:0 0 8px;text-align:justify}.rpn{font-size:10.5px;color:#444;margin:3px 0 10px;direction:ltr;text-align:left}.rpcap{font-size:12px;font-weight:700;margin:10px 0 4px}'
  + 'table.rpt{border-collapse:collapse;width:100%;margin-bottom:12px;direction:ltr}table.rpt th{background:#e5e7eb;border:1px solid #333;font-size:10.5px;padding:4px 3px}'
  + 'table.rpt td{border:1px solid #333;font-size:10.5px;padding:3px 4px;text-align:center}table.rpt td.l{text-align:left}'
  + '.rpcover{display:flex;flex-direction:column;align-items:center;justify-content:center;height:100%;text-align:center;direction:rtl;padding:0 70px}'
  + '.rpcover h1{font-size:30px;margin:0 0 30px;color:#1e3a5f;text-decoration:none}.rpcover .l{font-size:16px;margin:6px 0}.rptoc{direction:rtl;padding:60px 70px}'
  + '.rptoc h1{font-size:24px;margin:0 0 24px;text-decoration:none;text-align:center}.rptoc .r{display:flex;font-size:15px;margin:11px 0}.rptoc .r i{flex:1;border-bottom:1px dotted #555;margin:0 8px;position:relative;top:-5px}';

function rpBuildHTML(ctx) {
  var e = blEsc, src = (typeof blPackSources === 'function') ? blPackSources() : [];
  var reg = (typeof SR !== 'undefined') ? SR : [];
  var title = rpV('rp_title') || 'التقرير الفني لدراسة التربة';
  var refNo = rpV('rp_ref') || rpV('gpi_reportNo');
  var date = (typeof blpFmtDate === 'function') ? blpFmtDate(rpV('gpi_reportDate') || rpV('gpi_testDate')) : '';
  var B = [], secNames = [], sn = 0;
  var sec = function (name, key) { sn++; secNames.push({ key: key, name: sn + '. ' + name }); B.push({ t: 'h', text: sn + '. ' + name, sec: key }); };
  var P = function (t) { if (t) B.push({ t: 'p', text: t }); };

  // Introduction
  if (rpC('rp_inc_intro') && (rpV('rp_intro') || rpV('rp_scope') || rpV('rp_site') || rpV('rp_struct'))) {
    sec('المقدمة ووصف الموقع', 'intro');
    P(rpV('rp_intro'));
    if (rpV('rp_scope')) { B.push({ t: 'sub', text: 'هدف الدراسة ومجال العمل' }); P(rpV('rp_scope')); }
    if (rpV('rp_site')) { B.push({ t: 'sub', text: 'موقع المشروع' }); P(rpV('rp_site')); }
    if (rpV('rp_struct')) { B.push({ t: 'sub', text: 'المنشآت المقترحة' }); P(rpV('rp_struct')); }
  }

  // Field investigation
  if (rpC('rp_inc_field') && src.length) {
    sec('التحريات الحقلية', 'field');
    var depths = src.map(function (b) { return rpNum(b.header.totalDepth) || Math.max.apply(null, b.rows.map(function (r) { return rpNum(r.to) || 0; }).concat([0])); });
    P('تم تنفيذ عدد (' + src.length + ') جسة بأعماق من ' + Math.min.apply(null, depths) + ' إلى ' + Math.max.apply(null, depths) + ' متر.');
    P(rpV('rp_drill'));
    var rows = src.map(function (b, i) { var h = b.header; return { h: 24, html: rpTR([h.bhNo, h.dateStart ? blpFmtDate(h.dateStart) : '', depths[i], h.drilRig, h.gwl], [3]) }; });
    B.push({ t: 'tbl', head: ['Borehole', 'Date', 'Depth (m)', 'Drilling rig', 'GWL'], rows: rows, cap: 'جدول الجسات' });
    var cav = rpV('rp_cavity');
    if (cav === 'none') P('لم يتم رصد فجوات أو تكهفات في الجسات المنفذة.');
    else if (cav === 'found') P('تم رصد فجوات أو تكهفات في بعض الجسات، وهي مبينة في قطاعات الجسات.');
    if (rpC('rp_inc_gw')) {
      var gws = src.map(function (b) { return { n: b.header.bhNo, g: String(b.header.gwl || '').trim() }; }).filter(function (x) { return x.g; });
      var gv = gws.map(function (x) { return rpNum(x.g); }).filter(function (x) { return x !== null; });
      if (gws.length) {
        B.push({ t: 'sub', text: 'المياه الجوفية' });
        P(gv.length ? 'تم رصد منسوب المياه الجوفية بين (' + Math.min.apply(null, gv).toFixed(2) + ') و (' + Math.max.apply(null, gv).toFixed(2) + ') متر من سطح الأرض في الجسات المبينة بالجدول.' : 'لم يُرصد منسوب مياه جوفية في الجسات المنفذة (NF).');
        B.push({ t: 'tbl', head: ['Borehole', 'Groundwater level (m)'], rows: gws.map(function (x) { return { h: 24, html: rpTR([x.n, x.g], [0]) }; }), cap: 'منسوب المياه الجوفية' });
        P(rpV('rp_gw') || 'قد تتغير مناسيب المياه الجوفية بتغير الفصول وظروف الأمطار والري، وينبغي أخذ ذلك في الاعتبار عند التصميم والتنفيذ.');
      }
    }
    var sp = [];
    src.forEach(function (b) { b.rows.forEach(function (r) {
      var N = rpNum(r.spt); if (N === null) return;
      var u = String(r.uscs || '').toUpperCase(), nc = /^(S|G)/.test(u);
      sp.push({ h: 24, html: rpTR([b.header.bhNo, rpNum(r.from) === null ? '' : rpNum(r.from).toFixed(2), N, r.uscs || '', nc ? rpDensity(N) : ''], []) });
    }); });
    if (sp.length) {
      B.push({ t: 'tbl', head: ['Borehole', 'Depth (m)', 'SPT N', 'USCS', 'Relative density (non-cohesive)'], rows: sp, cap: 'نتائج اختبار الاختراق القياسي (SPT)' });
      B.push({ t: 'note', text: 'Density terms for non-cohesive soil are the typical Terzaghi and Peck ranges (N below 4 very loose, 4-10 loose, 10-30 medium dense, 30-50 dense, above 50 very dense). They are not from a standard supplied with this system.' });
    }
    var rq = [];
    src.forEach(function (b) { b.rows.forEach(function (r) {
      var q = rpNum(r.rqd); if (q === null) return;
      rq.push({ h: 24, html: rpTR([b.header.bhNo, (rpNum(r.from) === null ? '' : rpNum(r.from).toFixed(2)) + ' - ' + (rpNum(r.to) === null ? '' : rpNum(r.to).toFixed(2)), rpNum(r.rec) === null ? '' : r.rec, q, rpRQDClass(q)], []) });
    }); });
    if (rq.length) {
      B.push({ t: 'tbl', head: ['Borehole', 'Depth (m)', 'REC %', 'RQD %', 'Rock quality'], rows: rq, cap: 'جودة الصخر (RQD)' });
      B.push({ t: 'note', text: 'Rock quality classes follow the usual Deere and Miller RQD ranges (above 90 excellent, 75-90 good, 50-75 fair, 25-50 poor, below 25 very poor). Typical classification, not from a supplied standard.' });
    }
  }

  // Laboratory tests
  var hasSoil = reg.some(function (r) { return rpNum(r.p200) !== null || rpNum(r.ll) !== null || r.np; });
  var hasWC = reg.some(function (r) { return rpNum(r.wc) !== null; }) || src.some(function (b) { return b.rows.some(function (r) { return rpNum(r.wc) !== null; }); });
  var hasUCS = reg.some(function (r) { return rpNum(r.ucs) !== null; });
  var hasChem = reg.some(function (r) { return rpNum(r.cl) !== null || rpNum(r.so4) !== null || rpNum(r.ph) !== null; });
  var dsRes = (typeof dsCalc === 'function' && typeof dsReadState === 'function') ? dsCalc(dsReadState()) : null;
  var hasDS = !!(dsRes && dsRes.specs && dsRes.specs.length && dsRes.env);
  if (rpC('rp_inc_lab') && (hasSoil || hasWC || hasUCS || hasChem || hasDS)) {
    sec('الاختبارات المعملية', 'lab');
    var li = [];
    if (hasWC) li.push('المحتوى المائي (ASTM D2216)');
    if (reg.some(function (r) { return rpNum(r.p200) !== null; })) li.push('التدرج الحبيبي (ASTM D6913)');
    if (reg.some(function (r) { return rpNum(r.ll) !== null || r.np; })) li.push('حدود أتربرج (ASTM D4318)');
    if (hasSoil) li.push('تصنيف التربة (ASTM D2487)');
    if (hasDS) li.push('القص المباشر (ASTM D3080/D3080M)');
    if (hasUCS) li.push('مقاومة الضغط غير المحصور وكثافة عينات الصخر');
    if (hasChem) li.push('التحليل الكيميائي (كلوريدات، كبريتات، pH)');
    P('الاختبارات التي أُجريت على العينات:\n- ' + li.join('\n- '));
  }

  // Summary of results
  if (rpC('rp_inc_summary') && (src.length || reg.length || hasDS)) {
    sec('ملخص النتائج', 'summary');
    src.forEach(function (b) {
      var rows = b.rows.map(function (r) {
        var f = rpNum(r.from), t = rpNum(r.to);
        return { h: 30, html: rpTR([f === null ? '' : f.toFixed(2), t === null ? '' : t.toFixed(2), f !== null && t !== null ? (t - f).toFixed(2) : '', r.uscs || '', r.desc || ''], [4]) };
      });
      B.push({ t: 'tbl', head: ['From (m)', 'To (m)', 'Thickness (m)', 'USCS', 'Description'], rows: rows, cap: 'طبقات التربة تحت السطحية — ' + (b.header.bhNo || '') });
    });
    var soilRows = reg.filter(function (r) { return (rpNum(r.p200) !== null || rpNum(r.ll) !== null || r.np || rpNum(r.wc) !== null) && String(r.rockDesc || '') === ''; });
    if (soilRows.length) {
      var f1 = function (v, n) { var x = rpNum(v); return x === null ? '' : x.toFixed(n); };
      var rows2 = soilRows.map(function (r) {
        var v = srValues(r);
        return { h: 26, html: rpTR([r.bh, r.sampleNo, f1(r.from, 2), f1(r.p4, 1), f1(r.p200, 1), r.np ? 'N.P' : f1(r.ll, 0), r.np ? 'N.P' : f1(r.pl, 0), v.pi, f1(r.wc, 1), v.uscs, srGroup(r)], [10]) };
      });
      B.push({ t: 'tbl', head: ['BH', 'Sample', 'Depth', '% No.4', '% No.200', 'LL', 'PL', 'PI', 'WC %', 'USCS', 'Group name (D2487)'], rows: rows2, cap: 'ملخص نتائج الاختبارات المعملية' });
    }
    var nums = function (k) { return reg.map(function (r) { return rpNum(r[k]); }).filter(function (x) { return x !== null; }); };
    var rng = function (a, n) { return a.length ? (Math.min.apply(null, a).toFixed(n) + ' - ' + Math.max.apply(null, a).toFixed(n)) : ''; };
    if (hasChem) {
      B.push({ t: 'tbl', head: ['Test', 'Range'], rows: [
        { h: 24, html: rpTR(['pH', rng(nums('ph'), 1)], []) }, { h: 24, html: rpTR(['Chlorides (g/l)', rng(nums('cl'), 4)], []) }, { h: 24, html: rpTR(['Sulphates (g/l)', rng(nums('so4'), 4)], []) }], cap: 'ملخص التحليل الكيميائي' });
    }
    var tcr = [], rqv = [];
    src.forEach(function (b) { b.rows.forEach(function (r) { var a = rpNum(r.rec), q = rpNum(r.rqd); if (a !== null) tcr.push(a); if (q !== null) rqv.push(q); }); });
    if (tcr.length || rqv.length) {
      var rr = [];
      var t1 = rpStats(tcr, 0), t2 = rpStats(rqv, 0);
      if (t1) rr.push({ h: 24, html: rpTR(['TCR (%)', tcr.length].concat(t1), []) });
      if (t2) rr.push({ h: 24, html: rpTR(['RQD (%)', rqv.length].concat(t2), []) });
      B.push({ t: 'tbl', head: ['Parameter', 'No. of runs', 'Min', 'Max', 'Average'], rows: rr, cap: 'ملخص نسبة استرجاع الكور (TCR) وجودة الصخر (RQD)' });
    }
    var rk = reg.filter(function (r) { return String(r.rockDesc || '') !== ''; });
    var rwc = rpStats(rk.map(function (r) { return rpNum(r.wc); }).filter(function (x) { return x !== null; }), 1);
    var rdn = rpStats(rk.map(function (r) { return rpNum(r.dens); }).filter(function (x) { return x !== null; }), 2);
    var ruc = rpStats(nums('ucs'), 0);
    if (rwc || rdn || ruc) {
      var r3 = [];
      if (rwc) r3.push({ h: 24, html: rpTR(['Moisture content (%)'].concat(rwc), []) });
      if (rdn) r3.push({ h: 24, html: rpTR(['Bulk density (g/cm³)'].concat(rdn), []) });
      if (ruc) r3.push({ h: 24, html: rpTR(['UCS (kg/cm²)'].concat(ruc), []) });
      B.push({ t: 'tbl', head: ['Rock test', 'Min', 'Max', 'Average'], rows: r3, cap: 'ملخص اختبارات عينات الصخر (محتوى مائي، كثافة، ضغط غير محصور)' });
    }
    if (hasDS) {
      var rowsd = dsRes.specs.map(function (s) { return { h: 24, html: rpTR([s.i, s.sn === null ? '' : s.sn.toFixed(1), s.tauf === null ? '' : s.tauf.toFixed(1), s.crit], []) }; });
      B.push({ t: 'tbl', head: ['#', 'σn (kPa)', 'τf (kPa)', 'Failure criterion'], rows: rowsd, cap: 'القص المباشر (ASTM D3080M) — إجهاد القص عند الانهيار' });
      P('معاملات مقاومة القص من الخط المستقيم بطريقة المربعات الصغرى: φ′ = ' + dsRes.env.phi.toFixed(1) + '° ، c′ = ' + dsRes.env.c.toFixed(1) + ' kPa.');
      B.push({ t: 'note', text: 'The least-squares envelope is the interpretation chosen in this system. D3080 section 1.5 leaves the interpretation of several tests to the engineer.' });
      if (rpC('rp_inc_k')) {
        var k = rpEarthK(dsRes.env.phi);
        B.push({ t: 'tbl', head: ['Coefficient', 'Formula', 'Value'], rows: [
          { h: 24, html: rpTR(['Ka (active)', 'tan²(45° − φ/2)', k.ka.toFixed(2)], []) },
          { h: 24, html: rpTR(['K0 (at rest)', '1 − sin φ', k.ko.toFixed(2)], []) },
          { h: 24, html: rpTR(['Kp (passive)', 'tan²(45° + φ/2)', k.kp.toFixed(2)], []) }], cap: 'معاملات ضغط التربة الجانبي عند φ = ' + dsRes.env.phi.toFixed(1) + '°' });
        B.push({ t: 'note', text: 'Rankine (Ka, Kp) and Jaky (K0) formulas. Textbook formulas, not taken from a standard supplied with this system.' });
      }
    }
  }

  var dpr = rpDPRows(dsRes);
  if (rpC('rp_inc_dp') && dpr.length) {
    sec('المعاملات الجيوتقنية التصميمية', 'dp');
    P('المعاملات التالية مأخوذة من نتائج الاختبارات الواردة بالتقرير. القيمتان ν و E غير محسوبتين من أي اختبار هنا، وهما تقدير المهندس (ASSUMED) وتظهران فقط إذا أُدخلتا.');
    B.push({ t: 'tbl', head: ['Stratum', 'γ (kN/m³)', 'γd (kN/m³)', "φ' (°)", "c' (kPa)", 'Gs', 'UCS (MPa)', 'ν', 'E (kN/m²)'], rows: dpr.map(function (r) {
      return { h: 30, html: rpTR([r.name, rpFix(r.gam, 2), rpFix(r.gd, 2), rpFix(r.phi, 1), rpFix(r.c, 1), rpFix(r.gs, 3), rpFix(r.ucs, 1), r.nu, r.E], [0]) }; }), cap: 'المعاملات الجيوتقنية التصميمية لكل طبقة' });
    B.push({ t: 'note', text: 'Sources: gamma from the direct shear specimen (initial mass and box size) or from rock density in the register (1 g/cm3 = 9.80665 kN/m3); gamma-d = gamma / (1 + w); phi and c from the direct shear tab (least-squares, ASSUMED interpretation); Gs from the D854 tab; UCS from the register (1 kgf/cm2 = 0.0980665 MPa). nu and E are entered by the engineer; no tab computes them.' });
  }
  if (rpC('rp_inc_notes') && rpV('rp_notes')) { sec('ملاحظات وتوصيات المهندس', 'notes'); P(rpV('rp_notes')); }
  if (rpC('rp_inc_res')) { sec('التحفظات', 'res'); P(rpV('rp_reserv') || RP_RES_DEFAULT); }

  var annex = [];
  if (rpC('rp_inc_annex')) {
    var apx = 0, add = function (name, html) { if (!html) return; var n = (html.match(/<div class="pg/g) || []).length; if (!n) return; var L = String.fromCharCode(65 + apx++);
      annex.push({ name: 'ملحق ' + L + ': ' + name, html: '<div class="pg rp"><div class="rpcover"><h1>ملحق ' + L + '</h1><div class="l" style="font-size:20px">' + blEsc(name) + '</div></div></div>' + html, n: n + 1 }); };
    if (src.length) add('قطاعات الجسات (Boring logs)', blBuildLogPagesHTML(src, ctx));
    if (hasWC) add('نتائج المحتوى المائي', blBuildWCTableHTML(src, ctx));
    if (hasUCS) add('الضغط غير المحصور وكثافة عينات الصخر', blBuildUCSTableHTML(ctx));
    if (hasChem) add('نتائج التحليل الكيميائي', blBuildChemHTML(ctx));
    if (hasDS) add('اختبار القص المباشر', dsBuildPageHTML(ctx));
  }

  var hasCover = rpC('rp_inc_cover'), hasToc = rpC('rp_inc_toc');
  var hasFront = rpC('rp_inc_front') && (rpV('rp_letter') || rpV('rp_dist_client') || rpV('rp_rev_date'));
  var first = 1 + (hasCover ? 1 : 0) + (hasFront ? 1 : 0) + (hasToc ? 1 : 0);
  var pg = rpPaginate(B, first);
  var cur = first + pg.pages.length, annexIdx = [];
  annex.forEach(function (a) { annexIdx.push({ name: a.name, page: cur }); cur += a.n; });

  var hdr = '<div class="rph"><span>' + e(title) + '</span><span>' + e(ctx.project || '') + (refNo ? ' · ' + e(refNo) : '') + '</span></div>';
  var out = '';
  if (hasCover) {
    out += '<div class="pg rp"><div class="rpcover">'
      + (ctx.company ? '<div class="l" style="font-weight:700;margin-bottom:40px">' + e(ctx.company) + '</div>' : '')
      + '<h1>' + e(title) + '</h1>'
      + (ctx.project ? '<div class="l"><b>المشروع:</b> ' + e(ctx.project) + '</div>' : '')
      + (ctx.client ? '<div class="l"><b>العميل:</b> ' + e(ctx.client) + '</div>' : '')
      + (ctx.location ? '<div class="l"><b>الموقع:</b> ' + e(ctx.location) + '</div>' : '')
      + (ctx.custom || []).map(function (c) { return '<div class="l"><b>' + e(c.label) + ':</b> ' + e(c.value) + '</div>'; }).join('')
      + (refNo ? '<div class="l"><b>رقم التقرير:</b> ' + e(refNo) + '</div>' : '')
      + (date ? '<div class="l"><b>التاريخ:</b> ' + e(date) + '</div>' : '')
      + (rpV('rp_prep') ? '<div class="l" style="margin-top:36px"><b>إعداد:</b> ' + e(rpV('rp_prep')) + '</div>' : '')
      + '</div></div>';
  }
  if (hasFront) {
    out += '<div class="pg rp"><div class="rptoc" style="padding-top:50px">'
      + (rpV('rp_letter') ? '<div style="font-size:14px;line-height:1.8">' + (ctx.client ? '<p><b>السادة / ' + e(ctx.client) + '</b></p>' : '') + (ctx.project ? '<p><b>المشروع:</b> ' + e(ctx.project) + '</p>' : '') + '<p>' + e(rpV('rp_letter')).replace(/\n/g, '<br>') + '</p>' + (rpV('rp_prep') ? '<p style="margin-top:30px">' + e(rpV('rp_prep')) + '</p>' : '') + '</div>' : '')
      + (rpV('rp_dist_client') ? '<table class="rpt" style="margin-top:26px"><tr><th>Distribution</th><th>Hard copies</th><th>Soft copies</th></tr>' + rpTR([rpV('rp_dist_client'), rpV('rp_dist_hard'), rpV('rp_dist_soft')], [0]) + '</table>' : '')
      + (rpV('rp_rev_date') ? '<table class="rpt" style="margin-top:20px"><tr><th>Rev.</th><th>Date</th><th>Description</th><th>By</th></tr>' + rpTR([rpV('rp_rev_no') || '0', rpV('rp_rev_date'), rpV('rp_rev_desc'), rpV('rp_prep')], [2]) + '</table>' : '')
      + '</div></div>';
  }
  if (hasToc) {
    var tr = secNames.map(function (s) { return '<div class="r"><span>' + e(s.name) + '</span><i></i><span>' + (pg.secPage[s.key] || '') + '</span></div>'; }).join('');
    if (annexIdx.length) tr += '<div class="r" style="margin-top:20px;font-weight:700"><span>الملاحق</span></div>' + annexIdx.map(function (a) { return '<div class="r"><span>&nbsp;&nbsp;' + e(a.name) + '</span><i></i><span>' + a.page + '</span></div>'; }).join('');
    out += '<div class="pg rp"><div class="rptoc"><h1>جدول المحتويات</h1>' + tr + '</div></div>';
  }
  pg.pages.forEach(function (p, i) {
    out += '<div class="pg rp">' + hdr + '<div class="rpb">' + p.map(rpBlockHTML).join('') + '</div><div class="rpf">' + (first + i) + '</div></div>';
  });
  annex.forEach(function (a) { out += a.html; });
  return out;
}

function rpOpen() {
  var ctx = blpCtx(), html = rpBuildHTML(ctx);
  if (!html) { alert('مفيش بيانات كفاية — أضف جسات أو بيانات سجل أو اختبار قص'); return; }
  showReportModal('Geotechnical report', html);
}

function rpFillTemplate() {
  var c = blpCtx(), set = function (id, v) { var el = document.getElementById(id); if (el && !el.value) el.value = v; };
  set('rp_intro', 'تم إعداد هذا التقرير بناءً على طلب ' + (c.client || '...') + ' لدراسة التربة لمشروع ' + (c.project || '...') + ' الكائن في ' + (c.location || '...') + '. يتضمن التقرير أعمال الحفر والتحريات الحقلية والاختبارات المعملية ونتائجها.');
  set('rp_scope', 'الهدف من الدراسة تحديد طبقات التربة تحت السطحية وخواصها الهندسية، وعرض نتائج الاختبارات المعملية اللازمة لأعمال التصميم.');
  set('rp_reserv', RP_RES_DEFAULT);
}

function rpLoadDemoExtra() {
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v; };
  set('rp_letter', 'يسعدنا أن نقدم لكم تقرير دراسة التربة للمشروع المذكور أعلاه، ويشمل نتائج الأعمال الحقلية والمعملية وتفسيرها (بيانات تجريبية).');
  set('rp_dist_client', 'Client'); set('rp_dist_hard', '2'); set('rp_dist_soft', '1');
  set('rp_rev_no', '0'); set('rp_rev_desc', 'First issue'); set('rp_rev_date', '2026-01-01');
  set('rp_nu_soil', '0.30'); set('rp_E_soil', '5000'); set('rp_nu_rock', '0.25'); set('rp_E_rock', '400000');   // ASSUMED demo values
  try { if (typeof loadD854Demo_W1 === 'function') { loadD854Demo_W1(); calculateD854(); } } catch (x) {}
  set('ds_mass', '130');   // ASSUMED demo specimen mass (g)
}
function rpLoadDemo() {
  if (typeof blLoadPackDemo === 'function') blLoadPackDemo();
  if (typeof dsLoadDemo === 'function') dsLoadDemo();
  rpFillTemplate();
  var set = function (id, v) { var el = document.getElementById(id); if (el) el.value = v; };
  set('rp_drill', 'تم الحفر بآلية حفر دورانية، واستُخرجت عينات التربة باستخدام الجراب المشطور (SPT) وعينات الصخر بالكور (DEMO).');
  set('rp_cavity', 'notstated');
  rpLoadDemoExtra();
}

// Generic report modal (same look as the other tabs)
function showReportModal(title, bodyHTML, extraCss) {
  var m = document.getElementById('rptModal'); if (!m) return;
  var content = document.getElementById('rptContent'); content.innerHTML = '';
  var t = document.getElementById('rptTitle'); if (t) t.textContent = title;
  var iframe = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:82vh;border:none;border-radius:0 0 12px 12px;';
  content.appendChild(iframe);
  m.style.display = 'block';
  iframe.srcdoc = elkBW(blpDoc(title, bodyHTML, RP_CSS + (extraCss || '')));
}
