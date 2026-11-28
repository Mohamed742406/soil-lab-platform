/* New soil tests: D2166 (UCS), D1586 (SPT). Same shell as v7: tab info card, register, SAC, fit-to-page. */
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var NT = window.NT = { tabs: [{ code: 'D2166', label: 'المقاومة غير المحصورة D2166' }, { code: 'D1586', label: 'اختبار SPT D1586' }, { code: 'D2435', label: 'الانضغاط (التماسك) D2435' }, { code: 'D2850', label: 'ثلاثي المحاور UU D2850' }, { code: 'D4767', label: 'ثلاثي المحاور CU D4767' }, { code: 'D2434', label: 'النفاذية D2434' }, { code: 'D5084', label: 'نفاذية الجدار المرن D5084' }, { code: 'D6951', label: 'مخروط DCP D6951' }, { code: 'D2974', label: 'المحتوى العضوي D2974' }, { code: 'D4253', label: 'الكثافة النسبية D4253/D4254' }, { code: 'D2573', label: 'الريشة الحقلية D2573' }, { code: 'D4972', label: 'pH التربة D4972' }, { code: 'C1580', label: 'الكبريتات C1580' }] };
  var E = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };
  var num = function (id) { var v = parseFloat(($(id) || {}).value); return isNaN(v) ? null : v; };
  var inp = function (id, lbl, ph, type) { return '<div><label class="elk-lbl">' + lbl + '</label><input class="elk-in" id="' + id + '" type="' + (type || 'number') + '" step="any" placeholder="' + (ph || '') + '"></div>'; };
  function head(code, ttl, sub, std) { return '<div class="elk-card"><h2>' + ttl + '</h2><div class="elk-lbl">' + sub + '</div><div class="elk-lbl" style="margin-top:4px">' + std + '</div></div>'; }

  /* ---------------- D2166 ---------------- */
  var U_ROWS = 14;
  function ucsHTML() {
    var rows = '';
    for (var i = 1; i <= U_ROWS; i++) rows += '<tr><td>' + i + '</td><td><input class="elk-in" type="number" step="any" id="u_dl_' + i + '"></td><td><input class="elk-in" type="number" step="any" id="u_p_' + i + '"></td></tr>';
    return head('D2166', 'المقاومة غير المحصورة للتربة المتماسكة', 'Unconfined Compressive Strength of Cohesive Soil', 'ASTM D2166/D2166M-16 (من الملف اللي بعته المستخدم) SI. الإصدار الحالي -24 لم تُراجع فروقه') +
      '<div class="elk-card"><h2>العينة</h2><div class="elk-g3">' + inp('u_cond', 'حالة العينة', 'intact / remolded', 'text') + inp('u_D', 'القطر D (mm)') + inp('u_L', 'الطول الابتدائي L0 (mm)') + inp('u_m', 'كتلة العينة (g)') + inp('u_w', 'المحتوى المائي w (%) (اختياري)') + inp('u_rate', 'معدل الانفعال (%/min)') + inp('u_qr', 'qu للعينة المقلبة (kPa) (اختياري للحساسية)') + inp('u_desc', 'وصف التربة', '', 'text') + inp('u_fail', 'نوع الانهيار (bulge / diagonal shear ...)', '', 'text') + inp('u_rem', 'ملاحظات (طبقية، حصى، جذور ...)', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>القراءات</h2><table class="elk-t"><thead><tr><th>#</th><th>انضغاط ΔL (mm)</th><th>الحمل P (N)</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<div class="elk-actions" style="margin-top:10px"><button class="elk-b" onclick="NT.ucsCalc()">احسب</button> <button class="elk-b o" onclick="NT.ucsDemo()">بيانات تجريبية (ASSUMED)</button> <button class="elk-b" onclick="NT.ucsReport()">التقرير</button></div><div id="u_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  var U = null;
  NT.ucsCalc = function () {
    var D = num('u_D'), L = num('u_L'); if (!D || !L) { $('u_out').textContent = 'أدخل القطر والطول'; U = null; return null; }
    var A0 = Math.PI * D * D / 4, pts = [];
    for (var i = 1; i <= U_ROWS; i++) { var dl = num('u_dl_' + i), p = num('u_p_' + i); if (dl === null || p === null) continue; var e = dl / L; if (e >= 1) continue; var Ac = A0 / (1 - e); pts.push({ dl: dl, p: p, e: e * 100, Ac: Ac, s: p / Ac * 1000 }); }
    if (!pts.length) { $('u_out').textContent = 'أدخل قراءة واحدة على الأقل'; U = null; return null; }
    pts.sort(function (a, b) { return a.dl - b.dl; });
    var inRange = pts.filter(function (x) { return x.e <= 15 + 1e-9; }), max = pts.reduce(function (m, x) { return x.s > m.s ? x : m; }, pts[0]);
    var qu, at, crit;
    var pk = inRange.length ? inRange.reduce(function (m, x) { return x.s > m.s ? x : m; }, inRange[0]) : null;
    if (max.e <= 15 && pts.some(function (x) { return x.s < max.s && x.e > max.e; })) { qu = max.s; at = max.e; crit = 'peak before 15% strain'; }
    else if (pts.some(function (x) { return x.e >= 15; })) {
      // interpolate stress at 15% strain
      var a = null, b = null; for (var k = 0; k < pts.length; k++) { if (pts[k].e <= 15) a = pts[k]; if (pts[k].e >= 15) { b = pts[k]; break; } }
      qu = (a && b && b.e !== a.e) ? a.s + (b.s - a.s) * (15 - a.e) / (b.e - a.e) : (b || a).s; at = 15; crit = 'stress at 15% strain (no earlier peak)';
    } else { qu = pk ? pk.s : max.s; at = pk ? pk.e : max.e; crit = 'highest recorded (15% strain not reached)'; }
    var m = num('u_m'), w = num('u_w'), V = A0 * L / 1000, rho = m ? m / V : null, rd = (rho && w !== null) ? rho / (1 + w / 100) : null;
    var qr = num('u_qr');
    U = { A0: A0, pts: pts, qu: qu, at: at, crit: crit, cu: qu / 2, rho: rho, rd: rd, St: qr ? qu / qr : null };
    $('u_out').innerHTML = 'qu = <b>' + qu.toFixed(1) + ' kPa</b> عند انفعال ' + at.toFixed(1) + '% | cu = qu/2 = <b>' + (qu / 2).toFixed(1) + ' kPa</b> | ' + crit;
    return U;
  };
  NT.ucsDemo = function () {
    var s = function (id, v) { $(id).value = v; };
    s('u_cond', 'intact'); s('u_D', 38); s('u_L', 76); s('u_m', 165); s('u_w', 22); s('u_rate', 1); s('u_desc', 'Demo clay (ASSUMED)');
    var d = [[0.2, 12], [0.5, 25], [1, 40], [2, 62], [3, 75], [4, 82], [5, 84], [6, 82], [7, 78]];
    d.forEach(function (r, i) { s('u_dl_' + (i + 1), r[0]); s('u_p_' + (i + 1), r[1]); });
    NT.ucsCalc();
  };
  function chartSVG(pts, xk, yk, xl, yl, mark) {
    var th = TH(), W = 780, H = 230, ml = 44, mb = 28, mt = 8, mr = 10, xs = pts.map(function (p) { return p[xk]; }), ys = pts.map(function (p) { return p[yk]; });
    var xm = Math.max.apply(null, xs.concat([15])) * 1.05, ym = Math.max.apply(null, ys) * 1.15 || 1;
    var X = function (v) { return ml + v / xm * (W - ml - mr); }, Y = function (v) { return H - mb - v / ym * (H - mb - mt); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;flex:none;width:100%;height:230px;font-family:' + th.font + '"><rect x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (H - mt - mb) + '" fill="' + th.bg + '" stroke="' + th.frame + '" stroke-width="' + th.fw + '"/>';
    for (var i = 0; i <= 4; i++) { var yv = ym * i / 4; s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(yv) + '" y2="' + Y(yv) + '" stroke="' + th.grid + '" stroke-dasharray="' + th.gdash + '"/><text x="' + (ml - 4) + '" y="' + (Y(yv) + 3) + '" font-size="10" text-anchor="end">' + yv.toFixed(0) + '</text>'; }
    for (var j = 0; j <= 5; j++) { var xv = xm * j / 5; s += '<text x="' + X(xv) + '" y="' + (H - mb + 11) + '" font-size="10" text-anchor="middle">' + xv.toFixed(1) + '</text>'; }
    s += '<polyline fill="none" stroke="' + th.cols[0] + '" stroke-width="' + th.sw + '" stroke-dasharray="' + th.dash[0] + '" stroke-linejoin="round" points="' + pts.map(function (p) { return X(p[xk]).toFixed(1) + ',' + Y(p[yk]).toFixed(1); }).join(' ') + '"/>';
    pts.forEach(function (p) { s += mk(th, 0, X(p[xk]), Y(p[yk]), th.cols[0]); });
    if (mark) s += '<circle cx="' + X(mark[0]) + '" cy="' + Y(mark[1]) + '" r="4" fill="none" stroke="' + th.cols[2] + '" stroke-width="1.5"/>';
    return s + '<text x="' + (ml + (W - ml - mr) / 2) + '" y="' + (H - 4) + '" font-size="11" text-anchor="middle">' + xl + '</text><text x="10" y="' + (mt + (H - mt - mb) / 2) + '" font-size="11" transform="rotate(-90 10 ' + (mt + (H - mt - mb) / 2) + ')" text-anchor="middle">' + yl + '</text></svg>' + regC({ type: 'xy', series: [{ pts: pts.map(function (p) { return [p[xk], p[yk]]; }), color: th.cols[0] }], xl: xl.replace(/<[^>]+>/g, ''), yl: yl.replace(/<[^>]+>/g, ''), x0: 0, y0: 0, h: H });
  }
  NT.ucsReport = function () {
    var r = NT.ucsCalc(); if (!r) { alert('احسب الأول'); return; }
    var P = elkProj(), today = new Date().toLocaleDateString('en-GB'), D = E, f = function (v, d) { return v === null || v === undefined ? '—' : v.toFixed(d); };
    var p = elkHead('Unconfined Compressive Strength Test', 'Cohesive soil, strain-controlled | المقاومة غير المحصورة', 'ASTM D2166/D2166M-16 | SI units | ISO/IEC 17025:2017', P.repNo, 'Form: D2166-R01 | Rev.01 | Page 1/1');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Specimen condition', elkV('u_cond')], ['Soil description', elkV('u_desc')]]);
    p += elkSec('2', 'Specimen', '');
    p += elkInfo([['Diameter D (mm)', elkV('u_D')], ['Initial length L0 (mm)', elkV('u_L')], ['Initial area A0 (mm²)', f(r.A0, 1)], ['Mass (g)', elkV('u_m')], ['Water content w (%)', elkV('u_w')], ['Bulk density (Mg/m³)', f(r.rho, 3)], ['Dry density (Mg/m³)', f(r.rd, 3)], ['Strain rate (%/min)', elkV('u_rate')], ['Height / diameter', f(num('u_L') / num('u_D'), 2)], ['Failure type', elkV('u_fail')], ['Remarks', elkV('u_rem')]]);
    p += elkSec('3', 'Readings and calculations', 'ε = ΔL/L0 | A′ = A0/(1−ε) | σ = P/A′');
    p += '<table class="dtbl"><thead><tr><th>#</th><th>ΔL (mm)</th><th>P (N)</th><th>ε (%)</th><th>A′ (mm²)</th><th>σ (kPa)</th></tr></thead><tbody>' + r.pts.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + x.dl + '</td><td>' + x.p + '</td><td>' + x.e.toFixed(2) + '</td><td>' + x.Ac.toFixed(1) + '</td><td style="font-weight:700">' + x.s.toFixed(1) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Stress-strain curve', '');
    p += chartSVG(r.pts, 'e', 's', 'Axial strain ε (%)', 'Stress σ (kPa)', [r.at, r.qu]);
    p += elkSec('5', 'Result', '');
    var cards = [['Unconfined compressive strength', 'qu', r.qu.toFixed(1), 'kPa'], ['Undrained shear strength', 'cu = qu/2', r.cu.toFixed(1), 'kPa'], ['Strain at qu', 'ε', r.at.toFixed(1), '%']];
    if (r.St) cards.push(['Sensitivity', 'St = qu/qu(remolded)', r.St.toFixed(2), '']);
    p += '<div class="card-row" style="grid-template-columns:repeat(' + cards.length + ',1fr)">' + cards.map(function (c, i) { return '<div class="card' + (i === 1 ? ' g' : '') + '"><span class="rb-lbl">' + c[0] + '</span><span class="rb-sym">' + c[1] + '</span><span class="rb-val">' + c[2] + '</span><span class="rb-unit">' + c[3] + '</span></div>'; }).join('') + '</div>';
    p += '<div class="note">qu criterion used: ' + D(r.crit) + '. Constant specimen volume assumed for the area correction (A′ = A0/(1−ε)). Formulas per D2166/D2166M-16 §9.1-9.5 (edition supplied by the user); the current edition is -24 and differences were not checked.</div>';
    p += elkSign(P.eng) + elkFoot('ASTM D2166/D2166M | UCS', 1, 1, today);
    openX('Unconfined Compression — ASTM D2166', elkDoc('UCS D2166', ['<div class="body roomy" style="min-height:297mm">' + p + '</div>']));
  };

  /* ---------------- D1586 ---------------- */
  var S_ROWS = 10;
  function sptHTML() {
    var rows = '';
    for (var i = 1; i <= S_ROWS; i++) rows += '<tr><td>' + i + '</td><td><input class="elk-in" type="number" step="any" id="s_d_' + i + '"></td>' + [1, 2, 3].map(function (k) { return '<td><input class="elk-in" type="number" id="s_n' + k + '_' + i + '"></td>'; }).join('') + [1, 2, 3].map(function (k) { return '<td><input class="elk-in" type="number" placeholder="150" id="s_p' + k + '_' + i + '"></td>'; }).join('') + '<td><input class="elk-in" type="number" id="s_rec_' + i + '"></td><td><input class="elk-in" type="text" id="s_ds_' + i + '"></td></tr>';
    return head('D1586', 'اختبار الاختراق القياسي SPT', 'Standard Penetration Test and Split-Barrel Sampling of Soils', 'ASTM D1586/D1586M (الإصدار -11 من الملف اللي بعته المستخدم؛ الإصدار الحالي D1586/D1586M-18e01 لم تُراجع فروقه). SI') +
      '<div class="elk-card"><h2>الجسة والمعدات</h2><div class="elk-g3">' + inp('s_bh', 'رقم الجسة', '', 'text') + inp('s_er', 'كفاءة الطاقة ER (%) (اختياري)') + inp('s_hw', 'تعليق المعدات / المطرقة', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>القراءات</h2><div style="overflow:auto"><table class="elk-t"><thead><tr><th>#</th><th>العمق (m)</th><th>ضربات 0-150</th><th>150-300</th><th>300-450</th><th>اختراق 1 (mm)</th><th>اختراق 2</th><th>اختراق 3</th><th>الاسترجاع (mm)</th><th>وصف التربة</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="elk-actions" style="margin-top:10px"><button class="elk-b" onclick="NT.sptCalc()">احسب</button> <button class="elk-b o" onclick="NT.sptDemo()">بيانات تجريبية (ASSUMED)</button> <button class="elk-b" onclick="NT.sptReport()">التقرير</button></div><div id="s_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  var SP = null;
  NT.sptCalc = function () {
    var er = num('s_er'), rows = [];
    for (var i = 1; i <= S_ROWS; i++) {
      var d = num('s_d_' + i), n = [1, 2, 3].map(function (k) { return num('s_n' + k + '_' + i); }); if (d === null && n.every(function (x) { return x === null; })) continue;
      var pen = [1, 2, 3].map(function (k) { var v = num('s_p' + k + '_' + i); return v === null ? 150 : v; });
      var tot = n.reduce(function (a, b) { return a + (b || 0); }, 0), ref = n.some(function (x, k) { return x !== null && x >= 50; }) || tot >= 100;
      var full = n[1] !== null && n[2] !== null && pen[1] >= 150 && pen[2] >= 150, N = full ? n[1] + n[2] : null, why = '';
      if (n.some(function (x) { return x !== null && x >= 50; })) why = '50 blows in one 150 mm increment (7.2.1)'; else if (tot >= 100) why = '100 blows total (7.2.2)';
      rows.push({ d: d, n: n, pen: pen, N: N, ref: !!why, why: why, rec: num('s_rec_' + i), ds: ($('s_ds_' + i) || {}).value || '', N60: (N !== null && er) ? N * er / 60 : null });
    }
    if (!rows.length) { $('s_out').textContent = 'أدخل قراءة واحدة على الأقل'; SP = null; return null; }
    SP = rows; $('s_out').innerHTML = rows.map(function (r) { return (r.d !== null ? r.d + ' m: ' : '') + (r.N !== null ? 'N = <b>' + r.N + '</b>' : 'N غير مكتمل') + (r.ref ? ' (refusal)' : ''); }).join(' | ');
    return rows;
  };
  NT.sptDemo = function () {
    var s = function (id, v) { $(id).value = v; };
    s('s_bh', 'BH-1'); s('s_er', 60);
    [[1.5, 3, 4, 5, 'Silty sand'], [3, 6, 8, 9, 'Silty sand'], [4.5, 10, 14, 18, 'Dense sand'], [6, 22, 50, '', 'Dense sand']].forEach(function (r, i) { var k = i + 1; s('s_d_' + k, r[0]); s('s_n1_' + k, r[1]); s('s_n2_' + k, r[2]); if (r[3] !== '') s('s_n3_' + k, r[3]); s('s_ds_' + k, r[4]); });
    s('s_p3_4', 90); NT.sptCalc();
  };

  function sptChart(rows) {
    var pts = rows.filter(function (x) { return x.d !== null && x.N !== null; });
    var th = TH(), W = 780, H = 300, ml = 44, mb = 28, mt = 8, mr = 10;
    var ds = rows.filter(function (x) { return x.d !== null; }).map(function (x) { return x.d; }), dm = Math.max.apply(null, ds.concat([1])) * 1.1;
    var nm = Math.max.apply(null, pts.map(function (x) { return x.N; }).concat([10])) * 1.1;
    var X = function (v) { return ml + v / nm * (W - ml - mr); }, Y = function (v) { return mt + v / dm * (H - mt - mb); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="display:block;flex:none;width:100%;height:300px;font-family:' + th.font + '"><rect x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (H - mt - mb) + '" fill="' + th.bg + '" stroke="' + th.frame + '" stroke-width="' + th.fw + '"/>';
    for (var i = 0; i <= 4; i++) { var dv = dm * i / 4, nv = nm * i / 4; s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(dv) + '" y2="' + Y(dv) + '" stroke="' + th.grid + '" stroke-dasharray="' + th.gdash + '"/><text x="' + (ml - 4) + '" y="' + (Y(dv) + 3) + '" font-size="10" text-anchor="end">' + dv.toFixed(1) + '</text><text x="' + X(nv) + '" y="' + (H - mb + 11) + '" font-size="10" text-anchor="middle">' + nv.toFixed(0) + '</text>'; }
    s += '<polyline fill="none" stroke="' + th.cols[0] + '" stroke-width="' + th.sw + '" stroke-dasharray="' + th.dash[0] + '" stroke-linejoin="round" points="' + pts.map(function (x) { return X(x.N).toFixed(1) + ',' + Y(x.d).toFixed(1); }).join(' ') + '"/>';
    pts.forEach(function (x) { s += mk(th, 0, X(x.N), Y(x.d), th.cols[0]); });
    rows.forEach(function (x) { if (x.ref && x.d !== null) s += '<text x="' + (W - mr - 4) + '" y="' + (Y(x.d) + 3) + '" font-size="10" text-anchor="end" fill="' + th.cols[2] + '">refusal</text>'; });
    return s + '<text x="' + (ml + (W - ml - mr) / 2) + '" y="' + (H - 4) + '" font-size="11" text-anchor="middle">N (blows)</text><text x="10" y="' + (H / 2) + '" font-size="11" transform="rotate(-90 10 ' + (H / 2) + ')" text-anchor="middle">Depth (m)</text></svg>' + regC({ type: 'xy', series: [{ pts: pts.map(function (x) { return [x.N, x.d]; }), color: th.cols[0] }], xl: 'N (blows)', yl: 'Depth (m)', x0: 0, y0: 0, flip: true, h: H });
  }
  NT.sptReport = function () {
    var r = NT.sptCalc(); if (!r) { alert('احسب الأول'); return; }
    var P = elkProj(), today = new Date().toLocaleDateString('en-GB');
    var p = elkHead('Standard Penetration Test (SPT)', 'Split-barrel sampling | اختبار الاختراق القياسي', 'ASTM D1586-11 | SI units | ISO/IEC 17025:2017', P.repNo, 'Form: D1586-R01 | Rev.01 | Page 1/1');
    p += elkSec('1', 'Project &amp; Borehole Information', '');
    p += elkHeadInfo(P, [['Borehole', elkV('s_bh')], ['Test Date', P.testDate], ['Equipment / hammer', elkV('s_hw')], ['Energy ratio ER (%)', elkV('s_er')]]);
    p += elkSec('2', 'Blow counts', 'N = blows for 2nd + 3rd 150 mm increments (first 150 mm = seating)');
    p += '<table class="dtbl"><thead><tr><th>#</th><th>Depth (m)</th><th>0-150</th><th>150-300</th><th>300-450</th><th>Pen. (mm)</th><th>Rec. (mm)</th><th>N</th><th>N60*</th><th>Description / remarks</th></tr></thead><tbody>' + r.map(function (x, i) {
      var pen = x.pen.map(function (v) { return v; }).join('/');
      return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + (x.d === null ? '—' : x.d) + '</td>' + x.n.map(function (v) { return '<td>' + (v === null ? '—' : v) + '</td>'; }).join('') + '<td>' + pen + '</td><td>' + (x.rec === null ? '—' : x.rec) + '</td><td style="font-weight:700">' + (x.N === null ? '—' : x.N) + '</td><td>' + (x.N60 === null ? '—' : x.N60.toFixed(0)) + '</td><td>' + E(x.ds) + (x.ref ? ' [Refusal: ' + x.why + ']' : '') + '</td></tr>'; }).join('') + '</tbody></table>';
    var padn = Math.max(0, 12 - r.length); var padrow = '<tr>' + '<td>&nbsp;</td>'.repeat(10) + '</tr>';
    p = p.replace('</tbody></table>', padrow.repeat(padn) + '</tbody></table>');
    p += elkSec('3', 'N value vs depth', 'N (blows / 300 mm) against depth (m)');
    p += sptChart(r);
    p += elkSec('4', 'Notes', '');
    p += '<div class="note">Limiting blow counts follow D1586-11 §7.2: 50 blows in any 150 mm increment, 100 blows total, or no advance in 10 successive blows. Where the full 450 mm was not driven, blows per increment and penetration are shown and N is left blank. *N60 = N × ER / 60 is shown only when ER is entered; it is a common practice, not part of D1586, and the ER value comes from the user.</div>';
    p += elkSign(P.eng) + elkFoot('ASTM D1586/D1586M | SPT', 1, 1, today);
    openX('SPT — ASTM D1586', elkDoc('SPT D1586', ['<div class="body roomy" style="min-height:297mm">' + p + '</div>']));
  };

  /* ---------------- D2435 ---------------- */
  var C_ROWS = 10;
  function conHTML() {
    var rows = '';
    for (var i = 1; i <= C_ROWS; i++) rows += '<tr><td>' + i + '</td><td><input class="elk-in" type="number" step="any" id="c_s_' + i + '"></td><td><input class="elk-in" type="number" step="any" id="c_d_' + i + '"></td><td><input class="elk-in" type="number" step="any" id="c_dc_' + i + '"></td><td><input class="elk-in" type="number" step="any" id="c_t_' + i + '"></td></tr>';
    return head('D2435', 'اختبار الانضغاط (التماسك) أحادي البعد', 'One-Dimensional Consolidation Properties of Soils Using Incremental Loading', 'ASTM D2435/D2435M-11 (من الملف اللي بعته المستخدم، ترجمة آلية). الإصدار الحالي D2435/D2435M-25، الفروق لم تُراجع') +
      '<div class="elk-card"><h2>العينة والحلقة</h2><div class="elk-g3">' + inp('c_method', 'الطريقة (A أو B)', 'A', 'text') + inp('c_D', 'قطر الحلقة D (mm)') + inp('c_H0', 'الارتفاع الابتدائي H0 (mm)') +
      inp('c_Gs', 'الوزن النوعي Gs') + inp('c_mt0', 'الكتلة الرطبة الابتدائية (g)') + inp('c_md', 'الكتلة الجافة (g)') + inp('c_mtf', 'الكتلة الرطبة النهائية (g)') + inp('c_d0', 'قراءة الساعة الابتدائية d0 (mm)') +
      '<div><label class="elk-lbl">الصرف</label><select class="elk-in" id="c_dr"><option value="2">من الجهتين (double)</option><option value="1">من جهة (single)</option></select></div>' +
      '<div><label class="elk-lbl">طريقة الزمن</label><select class="elk-in" id="c_tm"><option value="50">t50 (Log time / Casagrande)</option><option value="90">t90 (Root time / Taylor)</option></select></div>' +
      inp('c_sp', 'ضغط ما قبل التدعيم σ′p (kPa) (من الرسم، اختياري)') + inp('c_desc', 'وصف التربة', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>مراحل التحميل</h2><div class="elk-lbl">قراءة الساعة تزيد مع الانضغاط. تصحيح الجهاز Δdc بالمليمتر (D2435 12.3.1). الزمن t50 أو t90 بالدقائق من الرسم</div><div style="overflow:auto"><table class="elk-t"><thead><tr><th>#</th><th>الإجهاد σ′ (kPa)</th><th>قراءة الساعة نهاية المرحلة (mm)</th><th>تصحيح الجهاز Δdc (mm)</th><th>الزمن t (min)</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="elk-actions" style="margin-top:10px"><button class="elk-b" onclick="NT.conCalc()">احسب</button> <button class="elk-b o" onclick="NT.conDemo()">بيانات تجريبية (ASSUMED)</button> <button class="elk-b" onclick="NT.conReport()">التقرير</button></div><div id="c_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  var CN = null;
  NT.conCalc = function () {
    var D = num('c_D'), H0 = num('c_H0'), Gs = num('c_Gs'), md = num('c_md'), mt0 = num('c_mt0'), mtf = num('c_mtf'), d0 = num('c_d0');
    var out = $('c_out'); if (!D || !H0 || !Gs || !md) { out.textContent = 'أدخل القطر والارتفاع وGs والكتلة الجافة'; CN = null; return null; }
    if (d0 === null) d0 = 0;
    var A = Math.PI * D * D / 4 / 100; /* cm2 */
    var Hs = md / (A * Gs * 1.0), e0 = (H0 / 10 - Hs) / Hs; /* cm, rho_w 1 g/cm3 */
    var Vs = Hs * A, w0 = mt0 ? (mt0 - md) / md * 100 : null, wf = mtf ? (mtf - md) / md * 100 : null;
    var rho = mt0 ? mt0 / (A * H0 / 10) : null, rd = md / (A * H0 / 10);
    var drn = parseInt($('c_dr').value, 10), tm = $('c_tm').value, Tf = tm === '90' ? 0.848 : 0.197, rows = [], Hp = H0;
    for (var i = 1; i <= C_ROWS; i++) {
      var sg = num('c_s_' + i), d = num('c_d_' + i); if (sg === null || d === null) continue;
      var dc = num('c_dc_' + i) || 0, dH = (d - d0) - dc, H = H0 - dH, e = (H / 10 - Hs) / Hs, eps = dH / H0 * 100, t = num('c_t_' + i);
      var Hd = (Hp + H) / 2 / drn, cv = t ? Tf * (Hd / 10) * (Hd / 10) / (t * 60) : null; /* cm2/s */
      rows.push({ s: sg, d: d, dc: dc, dH: dH, H: H, e: e, eps: eps, t: t, Hd: Hd, cv: cv });
      Hp = H;
    }
    if (!rows.length) { out.textContent = 'أدخل مرحلة تحميل واحدة على الأقل'; CN = null; return null; }
    var ef = rows[rows.length - 1].e, Sr0 = (w0 !== null && e0 > 0) ? w0 * Gs / e0 : null, Srf = (wf !== null && ef > 0) ? wf * Gs / ef : null;
    var Cc = null, mi = 0; rows.forEach(function (x, k) { if (x.s >= rows[mi].s) mi = k; }); if (mi >= 1) { var a = rows[mi - 1], b = rows[mi]; if (b.s > a.s) Cc = (a.e - b.e) / (Math.log10(b.s) - Math.log10(a.s)); }
    CN = { A: A, Hs: Hs, e0: e0, ef: ef, w0: w0, wf: wf, rho: rho, rd: rd, Sr0: Sr0, Srf: Srf, rows: rows, Cc: Cc, Tf: Tf, tm: tm, drn: drn };
    out.innerHTML = 'e0 = <b>' + e0.toFixed(3) + '</b> | ef = <b>' + ef.toFixed(3) + '</b> | Hs = ' + (Hs * 10).toFixed(3) + ' mm' + (Cc !== null ? ' | Cc (آخر مرحلتي تحميل) = ' + Cc.toFixed(3) : '');
    return CN;
  };
  NT.conDemo = function () {
    var s = function (id, v) { $(id).value = v; };
    s('c_method', 'A'); s('c_D', 63.5); s('c_H0', 25.4); s('c_Gs', 2.70); s('c_mt0', 142.0); s('c_md', 100.0); s('c_mtf', 125.0); s('c_d0', 0); s('c_desc', 'Demo clay (ASSUMED)');
    [[12.5, 0.15, 6], [25, 0.30, 5], [50, 0.62, 4], [100, 1.15, 3.5], [200, 1.95, 3], [400, 2.95, 2.6], [800, 4.05, 2.2], [200, 3.75, ''], [50, 3.30, '']].forEach(function (r, i) { var k = i + 1; s('c_s_' + k, r[0]); s('c_d_' + k, r[1]); s('c_dc_' + k, 0.02); if (r[2] !== '') s('c_t_' + k, r[2]); });
    NT.conCalc();
  };
  function logChart(rows, ykey, xl, yl) {
    var th = TH(), W = 780, H = 230, ml = 44, mb = 28, mt = 8, mr = 10, xs = rows.map(function (p) { return p.s; }).filter(function (v) { return v > 0; }), lo = Math.floor(Math.log10(Math.min.apply(null, xs))), hi = Math.ceil(Math.log10(Math.max.apply(null, xs)));
    if (hi <= lo) hi = lo + 1;
    var ys = rows.map(function (p) { return p[ykey]; }), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), pad = (y1 - y0) * 0.1 || 0.1; y0 -= pad; y1 += pad;
    var X = function (v) { return ml + (Math.log10(v) - lo) / (hi - lo) * (W - ml - mr); }, Y = function (v) { return mt + (y1 - v) / (y1 - y0) * (H - mt - mb); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" width="100%" style="display:block;flex:none;width:100%;height:230px;font-family:' + th.font + '"><rect x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (H - mt - mb) + '" fill="' + th.bg + '" stroke="' + th.frame + '" stroke-width="' + th.fw + '"/>';
    for (var i = 0; i <= 4; i++) { var yv = y0 + (y1 - y0) * i / 4; s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(yv) + '" y2="' + Y(yv) + '" stroke="' + th.grid + '" stroke-dasharray="' + th.gdash + '"/><text x="' + (ml - 4) + '" y="' + (Y(yv) + 3) + '" font-size="10" text-anchor="end">' + yv.toFixed(3) + '</text>'; }
    for (var j = lo; j <= hi; j++) { var v = Math.pow(10, j); s += '<line x1="' + X(v) + '" x2="' + X(v) + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="' + th.gm + '"/><text x="' + X(v) + '" y="' + (H - mb + 11) + '" font-size="10" text-anchor="middle">' + v.toFixed(1) + '</text>'; }
    s += '<polyline fill="none" stroke="' + th.cols[0] + '" stroke-width="' + th.sw + '" stroke-dasharray="' + th.dash[0] + '" stroke-linejoin="round" points="' + rows.map(function (p) { return X(p.s).toFixed(1) + ',' + Y(p[ykey]).toFixed(1); }).join(' ') + '"/>';
    rows.forEach(function (p) { s += mk(th, 0, X(p.s), Y(p[ykey]), th.cols[0]); });
    return s + '<text x="' + (ml + (W - ml - mr) / 2) + '" y="' + (H - 4) + '" font-size="11" text-anchor="middle">' + xl + '</text><text x="10" y="' + (mt + (H - mt - mb) / 2) + '" font-size="11" transform="rotate(-90 10 ' + (mt + (H - mt - mb) / 2) + ')" text-anchor="middle">' + yl + '</text></svg>' + regC({ type: 'xy', logx: true, series: [{ pts: rows.filter(function (p) { return p.s > 0; }).map(function (p) { return [p.s, p[ykey]]; }), color: th.cols[0] }], xl: xl.replace(/<[^>]+>/g, ''), yl: yl.replace(/<[^>]+>/g, ''), y0: y0, y1: y1, h: H });
  }
  NT.conReport = function () {
    var r = NT.conCalc(); if (!r) { alert('احسب الأول'); return; }
    var P = elkProj(), today = new Date().toLocaleDateString('en-GB'), f = function (v, d) { return v === null || v === undefined ? '—' : v.toFixed(d); };
    var p = elkHead('One-Dimensional Consolidation Test', 'Incremental loading | اختبار الانضغاط', 'ASTM D2435/D2435M-11 | SI units | ISO/IEC 17025:2017', P.repNo, 'Form: D2435-R01 | Rev.01 | Page 1/1');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Test method (A/B)', elkV('c_method')], ['Soil description', elkV('c_desc')]]);
    p += elkSec('2', 'Specimen', 'Hs = Md / (A·Gs·ρw) | e = (H − Hs)/Hs');
    p += elkInfo([['Diameter (mm)', elkV('c_D')], ['Initial height H0 (mm)', elkV('c_H0')], ['Area A (cm²)', f(r.A, 2)], ['Gs', elkV('c_Gs')], ['Dry mass (g)', elkV('c_md')], ['Solids height Hs (mm)', f(r.Hs * 10, 3)], ['Initial water content (%)', f(r.w0, 1)], ['Final water content (%)', f(r.wf, 1)], ['Initial void ratio e0', f(r.e0, 3)], ['Final void ratio ef', f(r.ef, 3)], ['Initial saturation (%)', f(r.Sr0, 1)], ['Final saturation (%)', f(r.Srf, 1)], ['Bulk density (Mg/m³)', f(r.rho, 3)], ['Dry density (Mg/m³)', f(r.rd, 3)]]);
    p += elkSec('3', 'Load increments', 'ΔH = (d − d0) − Δdc | ε = ΔH/H0 | Cv = T·Hd²/t, T' + r.tm + ' = ' + r.Tf + ', Hd = ' + (r.drn === 2 ? 'H/2 (double drainage)' : 'H (single drainage)'));
    p += '<table class="dtbl"><thead><tr><th>#</th><th>σ′ (kPa)</th><th>Dial (mm)</th><th>Δdc (mm)</th><th>ΔH (mm)</th><th>H (mm)</th><th>ε (%)</th><th>e</th><th>t' + r.tm + ' (min)</th><th>Hd (mm)</th><th>Cv (cm²/s)</th></tr></thead><tbody>' + r.rows.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + x.s + '</td><td>' + x.d + '</td><td>' + x.dc + '</td><td>' + x.dH.toFixed(3) + '</td><td>' + x.H.toFixed(3) + '</td><td>' + x.eps.toFixed(2) + '</td><td style="font-weight:700">' + x.e.toFixed(4) + '</td><td>' + (x.t === null ? '—' : x.t) + '</td><td>' + x.Hd.toFixed(3) + '</td><td>' + (x.cv === null ? '—' : x.cv.toExponential(2)) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Void ratio vs effective stress (log scale)', '');
    p += logChart(r.rows, 'e', 'Effective stress σ′ (kPa, log)', 'Void ratio e');
    p += elkSec('5', 'Result', '');
    var sp = num('c_sp'), cards = [['Initial void ratio', 'e0', r.e0.toFixed(3), ''], ['Final void ratio', 'ef', r.ef.toFixed(3), '']];
    if (sp) cards.push(['Preconsolidation stress', 'σ′p', sp, 'kPa']); if (r.Cc !== null) cards.push(['Compression index (last two loading points)*', 'Cc', r.Cc.toFixed(3), '']);
    p += '<div class="card-row" style="grid-template-columns:repeat(' + cards.length + ',1fr)">' + cards.map(function (c, i) { return '<div class="card' + (i === 2 ? ' g' : '') + '"><span class="rb-lbl">' + c[0] + '</span><span class="rb-sym">' + c[1] + '</span><span class="rb-val">' + c[2] + '</span><span class="rb-unit">' + c[3] + '</span></div>'; }).join('') + '</div>';
    p += '<div class="note">Equations follow D2435/D2435M-11 §12 (Hs, e, ε, Cv with T50 = 0.197 and T90 = 0.848; t50/t90 are read from the log-time or root-time curve by the operator). σ′p is read graphically by the operator (Casagrande construction, §12.6.3) and entered, not computed. *Cc here is the slope of the last two loading points and is shown for guidance only; the standard does not define it, so it is engineering practice, not D2435. Edition -11 used; the current edition is -25 and differences were not checked.</div>';
    p += elkSign(P.eng) + elkFoot('ASTM D2435/D2435M | Consolidation', 1, 1, today);
    openX('Consolidation — ASTM D2435', elkDoc('Consolidation D2435', ['<div class="body roomy" style="min-height:297mm">' + p + '</div>']));
  };

  /* ---------------- shared helpers for batch 2 ---------------- */
  function rowsTbl(pre, cols, n) {
    var h = '<tr><th>#</th>' + cols.map(function (c) { return '<th>' + c[1] + '</th>'; }).join('') + '</tr>', b = '';
    for (var i = 1; i <= n; i++) b += '<tr><td>' + i + '</td>' + cols.map(function (c) { return '<td><input class="elk-in" type="number" step="any" id="' + pre + '_' + c[0] + '_' + i + '"></td>'; }).join('') + '</tr>';
    return '<div style="overflow:auto"><table class="elk-t"><thead>' + h + '</thead><tbody>' + b + '</tbody></table></div>';
  }
  function openX(t, d) { if (NT._cap) { NT._capd = { ttl: t, code: t.split(' —')[0], doc: elkBW(d) }; return; } elkOpen(t, d); }
  var THS = {
    color: { cols: ['#6b5230', '#1f5fbf', '#b00020'], sw: 1.6, dash: ['', '', ''], sh: ['c', 'c', 'c'], hollow: 0, r: 2.2, grid: '#e5e5e5', gm: '#bbb', gdash: '', bg: '#ffffff', frame: '#999999', fw: 1, font: 'Cairo,Arial,sans-serif', area: 0, rx: 0, bst: 'none', xd: ['solid', 'solid', 'solid'], xs: ['circle', 'circle', 'circle'], xg: 'solid' },
    classic: { cols: ['#000000', '#555555', '#999999'], sw: 1.3, dash: ['', '6 3', '1.5 3'], sh: ['c', 's', 't'], hollow: 1, r: 3, grid: '#bbbbbb', gm: '#888', gdash: '2 3', bg: '#ffffff', frame: '#000000', fw: 1.4, font: 'Times New Roman,serif', area: 0, rx: 0, bst: '#000', xd: ['solid', 'dash', 'sysDot'], xs: ['circle', 'square', 'triangle'], xg: 'sysDot' },
    modern: { cols: ['#2f6f9f', '#e07a2f', '#2e9e78'], sw: 2.6, dash: ['', '', ''], sh: ['c', 'c', 'c'], hollow: 2, r: 3.4, grid: '#dfe9f1', gm: '#c8d8e5', gdash: '', bg: '#f5f9fc', frame: '#d5e0ea', fw: 1, font: 'Segoe UI,Cairo,Arial,sans-serif', area: 1, rx: 4, bst: 'none', xd: ['solid', 'solid', 'solid'], xs: ['circle', 'circle', 'circle'], xg: 'solid' },
    formal: { cols: ['#5a4a2a', '#9a3b2e', '#2f4a6b'], sw: 1.4, dash: ['', '5 3', ''], sh: ['d', 's', 'd'], hollow: 0, r: 3, grid: '#cfc3a3', gm: '#b3a57e', gdash: '4 3', bg: '#fbf8f0', frame: '#5a4a2a', fw: 1.8, font: 'Georgia,Times New Roman,serif', area: 0, rx: 0, bst: '#2f2718', xd: ['solid', 'dash', 'solid'], xs: ['diamond', 'square', 'diamond'], xg: 'dash' }
  };
  function TH() { var st = typeof elkStyle === 'function' ? elkStyle() : 'color'; return THS[st] || THS.color; }
  function mk(th, k, x, y, c) {
    var sh = th.sh[k % 3], r = th.r, fl = th.hollow === 1 ? '#fff' : c, st = th.hollow === 2 ? '#fff' : c, sw = th.hollow === 1 ? 1.3 : th.hollow === 2 ? 1.5 : 0.5;
    if (sh === 's') return '<rect x="' + (x - r) + '" y="' + (y - r) + '" width="' + 2 * r + '" height="' + 2 * r + '" fill="' + fl + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
    if (sh === 't') return '<polygon points="' + x + ',' + (y - r - 0.5) + ' ' + (x + r + 0.5) + ',' + (y + r) + ' ' + (x - r - 0.5) + ',' + (y + r) + '" fill="' + fl + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
    if (sh === 'd') return '<polygon points="' + x + ',' + (y - r - 1) + ' ' + (x + r + 1) + ',' + y + ' ' + x + ',' + (y + r + 1) + ' ' + (x - r - 1) + ',' + y + '" fill="' + fl + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fl + '" stroke="' + st + '" stroke-width="' + sw + '"/>';
  }
  function regC(sp) { sp.th = TH(); NT._ch = NT._ch || []; NT._ch.push(sp); return '<i class="xlc" style="display:none" data-c="' + (NT._ch.length - 1) + '"></i>'; }
  function xy(series, xl, yl, opt) {
    opt = opt || {}; var th = TH();
    var W = 780, H = opt.h || 230, ml = 52, mb = 30, mt = 8, mr = 12, all = [];
    series.forEach(function (s) { s.pts.forEach(function (p) { all.push(p); }); });
    if (!all.length) return '';
    var xs = all.map(function (p) { return p[0]; }), ys = all.map(function (p) { return p[1]; });
    var x0 = opt.x0 !== undefined ? opt.x0 : Math.min(0, Math.min.apply(null, xs)), x1 = opt.x1 || Math.max.apply(null, xs) * 1.05 || 1;
    var y0 = opt.y0 !== undefined ? opt.y0 : Math.min(0, Math.min.apply(null, ys)), y1 = opt.y1 || Math.max.apply(null, ys) * 1.12 || 1;
    var X = function (v) { return ml + (v - x0) / (x1 - x0) * (W - ml - mr); }, Y = function (v) { return opt.flip ? mt + (v - y0) / (y1 - y0) * (H - mt - mb) : mt + (y1 - v) / (y1 - y0) * (H - mt - mb); };
    var fm = function (v) { return Math.abs(v) >= 100 ? v.toFixed(0) : Math.abs(v) >= 1 ? v.toFixed(1) : v.toPrecision(2); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="display:block;flex:none;width:100%;height:' + H + 'px;font-family:' + th.font + '"><rect x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (H - mt - mb) + '" fill="' + th.bg + '" stroke="' + th.frame + '" stroke-width="' + th.fw + '"/>';
    for (var i = 0; i <= 4; i++) { var yv = y0 + (y1 - y0) * i / 4, xv = x0 + (x1 - x0) * i / 4; s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(yv) + '" y2="' + Y(yv) + '" stroke="' + th.grid + '" stroke-dasharray="' + th.gdash + '"/><text x="' + (ml - 4) + '" y="' + (Y(yv) + 3) + '" font-size="10" text-anchor="end">' + fm(yv) + '</text><text x="' + X(xv) + '" y="' + (H - mb + 12) + '" font-size="10" text-anchor="middle">' + fm(xv) + '</text>'; }
    var cols = th.cols;
    series.forEach(function (sr, k) {
      var c = sr.color || cols[k % 3];
      if (th.area && sr.dots !== false && sr.line !== false && !opt.flip && sr.pts.length > 1) s += '<polygon fill="' + c + '" fill-opacity="0.10" points="' + sr.pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + ' ' + X(sr.pts[sr.pts.length - 1][0]).toFixed(1) + ',' + Y(Math.max(y0, 0)).toFixed(1) + ' ' + X(sr.pts[0][0]).toFixed(1) + ',' + Y(Math.max(y0, 0)).toFixed(1) + '"/>';
      if (sr.line !== false) s += '<polyline fill="none" stroke="' + c + '" stroke-width="' + th.sw + '" stroke-dasharray="' + th.dash[k % 3] + '" stroke-linejoin="round" points="' + sr.pts.map(function (p) { return X(p[0]).toFixed(1) + ',' + Y(p[1]).toFixed(1); }).join(' ') + '"/>';
      if (sr.dots !== false) sr.pts.forEach(function (p) { s += mk(th, k, X(p[0]), Y(p[1]), c); });
      if (sr.name) s += '<text x="' + (W - mr - 6) + '" y="' + (mt + 14 + k * 13) + '" font-size="10" text-anchor="end" fill="' + c + '">' + sr.name + '</text>';
    });
    return s + '<text x="' + (ml + (W - ml - mr) / 2) + '" y="' + (H - 4) + '" font-size="11" text-anchor="middle">' + xl + '</text><text x="12" y="' + (mt + (H - mt - mb) / 2) + '" font-size="11" transform="rotate(-90 12 ' + (mt + (H - mt - mb) / 2) + ')" text-anchor="middle">' + yl + '</text></svg>' + regC({ type: 'xy', series: series.map(function (q, k) { return { name: q.name, color: q.color || cols[k % 3], pts: q.pts, line: q.line, dots: q.dots }; }), xl: xl.replace(/<[^>]+>/g, ''), yl: yl.replace(/<[^>]+>/g, ''), x0: x0, x1: x1, y0: y0, y1: y1, flip: opt.flip, h: H });
  }
  function mohr(circles) {
    var pts = []; circles.forEach(function (c) { var n = 40; var p = []; for (var i = 0; i <= n; i++) { var a = Math.PI * i / n; p.push([c.c + c.r * Math.cos(a), c.r * Math.sin(a)]); } pts.push({ pts: p, dots: false, color: c.color, name: c.name }); });
    var mx = Math.max.apply(null, circles.map(function (c) { return c.c + c.r; })) * 1.05;
    var my = Math.max.apply(null, circles.map(function (c) { return c.r; }));
    return xy(pts, 'Normal stress (kPa)', 'Shear stress (kPa)', { x0: 0, x1: mx, y0: 0, y1: my * 1.15, h: 240 });
  }
  function cardRow(cs) { return '<div class="card-row" style="grid-template-columns:repeat(' + cs.length + ',1fr)">' + cs.map(function (c, i) { return '<div class="card' + (c[4] ? ' g' : '') + '"><span class="rb-lbl">' + c[0] + '</span><span class="rb-sym">' + c[1] + '</span><span class="rb-val">' + c[2] + '</span><span class="rb-unit">' + (c[3] || '') + '</span></div>'; }).join('') + '</div>'; }
  var F = function (v, d) { return v === null || v === undefined || isNaN(v) ? '—' : v.toFixed(d); };
  function pickFail(pts, key) { /* max of key, or value at 15% strain, whichever first */
    var max = pts.reduce(function (m, x) { return x[key] > m[key] ? x : m; }, pts[0]);
    var peak = pts.some(function (x) { return x.e > max.e && x[key] < max[key]; });
    if (max.e <= 15 && peak) return { p: max, crit: 'maximum before 15% strain' };
    var a = null, b = null; for (var k = 0; k < pts.length; k++) { if (pts[k].e <= 15) a = pts[k]; if (pts[k].e >= 15) { b = pts[k]; break; } }
    if (a && b && b.e > a.e) { var t = (15 - a.e) / (b.e - a.e), o = {}; for (var q in a) o[q] = typeof a[q] === 'number' ? a[q] + (b[q] - a[q]) * t : a[q]; o.e = 15; return { p: o, crit: 'value at 15% strain (no earlier maximum)' }; }
    return { p: max, crit: 'highest recorded (15% strain not reached)' };
  }
  var common2 = function (code, form, ttl, sub, std) { return elkHead(ttl, sub, std, elkProj().repNo, 'Form: ' + form + ' | Rev.01 | Page 1/1'); };

  /* ---------------- D2850 UU triaxial ---------------- */
  var X_ROWS = 14;
  function uuHTML() {
    return head('D2850', 'الاختبار الثلاثي المحاور غير المصرف غير المتماسك UU', 'Unconsolidated-Undrained Triaxial Compression Test on Cohesive Soils', 'ASTM D2850-15 (من الملف اللي بعته المستخدم) SI. الإصدار الحالي لم تُراجع فروقه') +
      '<div class="elk-card"><h2>العينة</h2><div class="elk-g3">' + inp('x_cond', 'حالة العينة', 'intact / remolded', 'text') + inp('x_D', 'القطر D (mm)') + inp('x_H', 'الارتفاع H0 (mm)') + inp('x_m', 'الكتلة الرطبة (g)') + inp('x_w', 'المحتوى المائي w (%)') + inp('x_Gs', 'Gs (اختياري للتشبع)') + inp('x_s3', 'ضغط الغرفة σ3 (kPa)') + inp('x_rate', 'معدل الانفعال (%/min)') + inp('x_dh0', 'تغير الارتفاع قبل التحميل (mm)') + inp('x_Em', 'معامل المطاط Em (kPa) (اختياري، 1400 نموذجي)') + inp('x_tm', 'سمك المطاط tm (mm)') + inp('x_desc', 'وصف التربة', '', 'text') + inp('x_fail', 'شكل الانهيار', '', 'text') + inp('x_rem', 'ملاحظات', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>القراءات</h2>' + rowsTbl('x', [['dl', 'انضغاط ΔH (mm)'], ['p', 'الحمل P (N) بعد تصحيح الاحتكاك']], X_ROWS) +
      '<div class="elk-actions" style="margin-top:10px"><button class="elk-b" onclick="NT.uuCalc()">احسب</button> <button class="elk-b o" onclick="NT.uuDemo()">بيانات تجريبية (ASSUMED)</button> <button class="elk-b" onclick="NT.uuReport()">التقرير</button></div><div id="x_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  NT.uuCalc = function () {
    var D = num('x_D'), H = num('x_H'), s3 = num('x_s3'), o = $('x_out'); if (!D || !H || s3 === null) { o.textContent = 'أدخل القطر والارتفاع وضغط الغرفة'; return null; }
    var H0 = H - (num('x_dh0') || 0), A0 = Math.PI * D * D / 4, Em = num('x_Em') || 0, tm = num('x_tm') || 0, pts = [];
    for (var i = 1; i <= X_ROWS; i++) { var dl = num('x_dl_' + i), p = num('x_p_' + i); if (dl === null || p === null) continue; var eps = dl / H0; if (eps >= 1) continue; var A = A0 / (1 - eps), sd = p / A * 1000, Dn = Math.sqrt(4 * A / Math.PI), mc = Em && tm ? 4 * Em * tm * eps / Dn : 0; pts.push({ dl: dl, p: p, e: eps * 100, A: A, sd: sd, mc: mc, sc: sd - mc }); }
    if (!pts.length) { o.textContent = 'أدخل قراءة واحدة على الأقل'; return null; }
    pts.sort(function (a, b) { return a.dl - b.dl; });
    var fl = pickFail(pts, 'sc'), q = fl.p.sc, V = A0 * H / 1000, m = num('x_m'), w = num('x_w'), Gs = num('x_Gs');
    var rho = m ? m / V : null, rd = (rho && w !== null) ? rho / (1 + w / 100) : null, e0 = (rd && Gs) ? Gs * 0.9982 / rd - 1 : null, S = (e0 && w !== null) ? w * Gs / e0 : null;
    NT._uu = { pts: pts, q: q, ef: fl.p.e, crit: fl.crit, s3: s3, s1: q + s3, cu: q / 2, rho: rho, rd: rd, e0: e0, S: S, mem: Em && tm ? fl.p.mc : null, H0: H0, A0: A0 };
    o.innerHTML = 'σ1−σ3 عند الانهيار = <b>' + q.toFixed(1) + ' kPa</b> عند ' + fl.p.e.toFixed(1) + '% | cu = <b>' + (q / 2).toFixed(1) + '</b> | ' + fl.crit; return NT._uu;
  };
  NT.uuDemo = function () {
    var s = function (id, v) { $(id).value = v; };
    s('x_cond', 'intact'); s('x_D', 38); s('x_H', 76); s('x_m', 166); s('x_w', 24); s('x_Gs', 2.70); s('x_s3', 100); s('x_rate', 1); s('x_Em', 1400); s('x_tm', 0.3); s('x_desc', 'Demo clay (ASSUMED)');
    [[0.3, 25], [0.8, 52], [1.5, 78], [2.5, 98], [3.5, 108], [4.5, 112], [5.5, 109], [6.5, 103]].forEach(function (r, i) { s('x_dl_' + (i + 1), r[0]); s('x_p_' + (i + 1), r[1]); });
    NT.uuCalc();
  };
  NT.uuReport = function () {
    var r = NT.uuCalc(); if (!r) { alert('احسب الأول'); return; }
    var P = elkProj(), today = new Date().toLocaleDateString('en-GB');
    var p = common2('D2850', 'D2850-R01', 'Unconsolidated-Undrained Triaxial Test (UU)', 'Cohesive soil | الاختبار الثلاثي UU', 'ASTM D2850-15 | SI units | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Specimen condition', elkV('x_cond')], ['Soil description', elkV('x_desc')]]);
    p += elkSec('2', 'Specimen', 'ε = ΔH/H0 | A = A0/(1−ε) | σ1−σ3 = P/A − membrane correction');
    p += elkInfo([['Diameter (mm)', elkV('x_D')], ['Initial height (mm)', elkV('x_H')], ['Chamber pressure σ3 (kPa)', elkV('x_s3')], ['Strain rate (%/min)', elkV('x_rate')], ['Water content (%)', elkV('x_w')], ['Bulk density (Mg/m³)', F(r.rho, 3)], ['Dry density (Mg/m³)', F(r.rd, 3)], ['Initial void ratio', F(r.e0, 3)], ['Initial saturation (%)', F(r.S, 1)], ['Gs', elkV('x_Gs')], ['Failure type', elkV('x_fail')], ['Remarks', elkV('x_rem')]]);
    p += elkSec('3', 'Readings', '');
    p += '<table class="dtbl"><thead><tr><th>#</th><th>ΔH (mm)</th><th>P (N)</th><th>ε (%)</th><th>A (mm²)</th><th>P/A (kPa)</th><th>Membrane corr. (kPa)</th><th>σ1−σ3 (kPa)</th></tr></thead><tbody>' + r.pts.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + x.dl + '</td><td>' + x.p + '</td><td>' + x.e.toFixed(2) + '</td><td>' + x.A.toFixed(1) + '</td><td>' + x.sd.toFixed(1) + '</td><td>' + x.mc.toFixed(2) + '</td><td style="font-weight:700">' + x.sc.toFixed(1) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Stress-strain curve and Mohr circle (total stress)', '');
    p += xy([{ pts: r.pts.map(function (x) { return [x.e, x.sc]; }) }, { pts: [[r.ef, r.q]], line: false, color: '#b00020' }], 'Axial strain ε (%)', 'Deviator stress σ1−σ3 (kPa)', { x0: 0 });
    p += mohr([{ c: r.s3 + r.q / 2, r: r.q / 2, name: 'Total stress', color: '#6b5230' }]);
    p += elkSec('5', 'Result', '');
    p += cardRow([['UU compressive strength', 'σ1−σ3 at failure', r.q.toFixed(1), 'kPa'], ['UU shear strength', 'cu = (σ1−σ3)/2', r.cu.toFixed(1), 'kPa', 1], ['Major principal stress', 'σ1', r.s1.toFixed(1), 'kPa'], ['Axial strain at failure', 'εf', r.ef.toFixed(1), '%']]);
    p += '<div class="note">Failure criterion used: ' + r.crit + ' (D2850 §3.2.1). Equations per D2850-15 §8.4-8.9; membrane correction (§8.8) applied only when Em and tm are entered' + (r.mem !== null ? ' (' + r.mem.toFixed(2) + ' kPa at failure)' : '') + '; σ3 = chamber pressure. Edition -15 supplied by the user; later editions were not checked.</div>';
    p += elkSign(P.eng) + elkFoot('ASTM D2850 | UU Triaxial', 1, 1, today);
    openX('UU Triaxial — ASTM D2850', elkDoc('UU D2850', ['<div class="body roomy" style="min-height:297mm">' + p + '</div>']));
  };

  /* ---------------- D4767 CU triaxial ---------------- */
  var K_ROWS = 14;
  function cuHTML() {
    return head('D4767', 'الاختبار الثلاثي المحاور المتماسك غير المصرف CU مع قياس الضغط المسامي', 'Consolidated Undrained Triaxial Compression Test for Cohesive Soils', 'ASTM D4767-11 (من الملف اللي بعته المستخدم) SI. الإصدار الحالي لم تُراجع فروقه') +
      '<div class="elk-card"><h2>العينة الابتدائية</h2><div class="elk-g3">' + inp('k_cond', 'حالة العينة', 'intact / reconstituted', 'text') + inp('k_D', 'القطر D0 (mm)') + inp('k_H', 'الارتفاع H0 (mm)') + inp('k_md', 'الكتلة الجافة (g)') + inp('k_w0', 'المحتوى المائي الابتدائي (%)') + inp('k_wf', 'المحتوى المائي النهائي (%)') + inp('k_Gs', 'Gs') + inp('k_desc', 'وصف التربة', '', 'text') + inp('k_sat', 'طريقة التشبع (dry / wet)', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>التشبع والتدعيم</h2><div class="elk-g3">' + inp('k_bp', 'الضغط الخلفي (kPa)') + inp('k_B', 'معامل B نهاية التشبع') + inp('k_cp', 'ضغط الغرفة أثناء التدعيم (kPa)') + inp('k_dhs', 'تغير الارتفاع أثناء التشبع ΔHs (mm)') + inp('k_dho', 'تغير الارتفاع عند نهاية التدعيم ΔHo (mm)') + inp('k_dvc', 'تغير الحجم عند التدعيم ΔVc (cm³)') + inp('k_t50', 'زمن 50% تدعيم (min)') + '<div><label class="elk-lbl">طريقة حساب Ac</label><select class="elk-in" id="k_meth"><option value="A">A (قراءات السحاحة)</option><option value="B">B (المحتوى المائي النهائي)</option></select></div>' + inp('k_rate', 'معدل الانفعال (%/min)') + inp('k_Em', 'Em للمطاط (kPa) (اختياري)') + inp('k_tm', 'سمك المطاط tm (mm)') + inp('k_Kfp', 'Kfp ورق الترشيح (kN/m) (اختياري، 0.19 نموذجي)') + inp('k_Pfp', 'المحيط المغطى بالورق Pfp (mm)') + inp('k_rem', 'ملاحظات', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>قراءات القص</h2>' + rowsTbl('k', [['dl', 'انضغاط ΔH (mm)'], ['p', 'الحمل P (N)'], ['u', 'الضغط المسامي الكلي u (kPa)']], K_ROWS) +
      '<div class="elk-actions" style="margin-top:10px"><button class="elk-b" onclick="NT.cuCalc()">احسب</button> <button class="elk-b o" onclick="NT.cuDemo()">بيانات تجريبية (ASSUMED)</button> <button class="elk-b" onclick="NT.cuReport()">التقرير</button></div><div id="k_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  NT.cuCalc = function () {
    var D = num('k_D'), H = num('k_H'), md = num('k_md'), Gs = num('k_Gs'), bp = num('k_bp'), cp = num('k_cp'), o = $('k_out');
    if (!D || !H || !md || !Gs || bp === null || cp === null) { o.textContent = 'أدخل القطر والارتفاع والكتلة الجافة وGs والضغط الخلفي وضغط الغرفة'; return null; }
    var Vo = Math.PI * D * D / 4 * H / 1000, Vs = md / (Gs * 0.9982), e0 = (Vo - Vs) / Vs, w0 = num('k_w0'), wf = num('k_wf'), rd0 = md / Vo;
    var dHo = num('k_dho') || 0, dHs = num('k_dhs') || 0, dVc = num('k_dvc') || 0, Hc = H - dHo, dVsat = 3 * Vo * dHs / H;
    var AcA = (Vo - dVsat - dVc) * 1000 / Hc, Vwf = wf !== null ? md * wf / 100 / 0.9982 : null, AcB = Vwf !== null ? (Vwf + Vs) * 1000 / Hc : null;
    var meth = $('k_meth').value, Ac = meth === 'B' && AcB ? AcB : AcA, Vc = Ac * Hc / 1000, ec = (Vc - Vs) / Vs, Sc = wf !== null && ec > 0 ? wf * Gs / ec : null;
    var s3c = cp - bp, Em = num('k_Em') || 0, tm = num('k_tm') || 0, Kfp = num('k_Kfp') || 0, Pfp = num('k_Pfp') || 0, pts = [];
    for (var i = 1; i <= K_ROWS; i++) {
      var dl = num('k_dl_' + i), P = num('k_p_' + i), u = num('k_u_' + i); if (dl === null || P === null || u === null) continue;
      var eps = dl / Hc; if (eps >= 1) continue; var A = Ac / (1 - eps), sd = P / A * 1000, Dc = Math.sqrt(4 * Ac / Math.PI), mc = Em && tm ? 4 * Em * tm * eps / Dc : 0;
      var fp = Kfp && Pfp ? (eps <= 0.02 ? 50 * eps : 1) * Kfp * (Pfp / 1000) / (Ac / 1e6) / 1000 : 0; /* kPa */
      var sc = sd - mc - fp, du = u - bp, s3e = s3c - du, pp = (sc + 2 * s3e) / 2, q = sc / 2;
      pts.push({ dl: dl, P: P, e: eps * 100, A: A, sd: sd, mc: mc, fp: fp, sc: sc, u: u, du: du, s3e: s3e, s1e: sc + s3e, pp: pp, q: q, R: s3e > 0 ? (sc + s3e) / s3e : null });
    }
    if (!pts.length) { o.textContent = 'أدخل قراءة قص واحدة على الأقل'; return null; }
    pts.sort(function (a, b) { return a.dl - b.dl; });
    var fl = pickFail(pts, 'sc'), f = fl.p;
    NT._cu = { Vo: Vo, Vs: Vs, e0: e0, w0: w0, S0: w0 !== null && e0 > 0 ? w0 * Gs / e0 : null, rd0: rd0, Hc: Hc, AcA: AcA, AcB: AcB, Ac: Ac, meth: meth, ec: ec, Sc: Sc, rdc: md / Vc, s3c: s3c, pts: pts, f: f, crit: fl.crit, s1f: f.sc + s3c, s1ef: f.s1e, phi: null };
    var phi = null; if (f.s3e > 0 && f.s1e > f.s3e) phi = Math.asin((f.s1e - f.s3e) / (f.s1e + f.s3e)) * 180 / Math.PI; NT._cu.phi = phi;
    o.innerHTML = '(σ1−σ3)f = <b>' + f.sc.toFixed(1) + ' kPa</b> عند ' + f.e.toFixed(1) + '% | σ′3f = ' + f.s3e.toFixed(1) + ' | Δuf = ' + f.du.toFixed(1) + ' | ' + fl.crit + ' | Ac = ' + Ac.toFixed(1) + ' mm² (Method ' + meth + ')'; return NT._cu;
  };
  NT.cuDemo = function () {
    var s = function (id, v) { $(id).value = v; };
    s('k_cond', 'intact'); s('k_D', 50); s('k_H', 100); s('k_md', 300); s('k_w0', 24); s('k_wf', 22); s('k_Gs', 2.70); s('k_bp', 300); s('k_B', 0.97); s('k_cp', 400); s('k_dhs', 0.1); s('k_dho', 1.5); s('k_dvc', 4.2); s('k_t50', 6); s('k_rate', 0.05); s('k_desc', 'Demo clay (ASSUMED)'); s('k_sat', 'wet');
    [[0.3, 190, 330], [0.8, 330, 345], [1.5, 420, 360], [2.5, 470, 372], [4, 500, 378], [6, 505, 382], [8, 495, 384], [10, 480, 384]].forEach(function (r, i) { s('k_dl_' + (i + 1), r[0]); s('k_p_' + (i + 1), r[1]); s('k_u_' + (i + 1), r[2]); });
    NT.cuCalc();
  };
  NT.cuReport = function () {
    var r = NT.cuCalc(); if (!r) { alert('احسب الأول'); return; }
    var P = elkProj(), today = new Date().toLocaleDateString('en-GB'), f = r.f;
    var p = common2('D4767', 'D4767-R01', 'Consolidated Undrained Triaxial Test (CU) with pore pressure', 'Cohesive soil | الاختبار الثلاثي CU', 'ASTM D4767-11 | SI units | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Specimen condition', elkV('k_cond')], ['Soil description', elkV('k_desc')]]);
    p += elkSec('2', 'Specimen, saturation and consolidation', 'Hc = H0 − ΔHo | Ac = (Vo − ΔVsat − ΔVc)/Hc (Method A) or (Vwf + Vs)/Hc (Method B)');
    p += elkInfo([['Initial diameter / height (mm)', elkV('k_D') + ' / ' + elkV('k_H')], ['Gs', elkV('k_Gs')], ['Initial w (%) / e0', elkV('k_w0') + ' / ' + F(r.e0, 3)], ['Initial saturation (%)', F(r.S0, 1)], ['Initial dry density (Mg/m³)', F(r.rd0, 3)], ['Saturation method', elkV('k_sat')], ['Back pressure (kPa)', elkV('k_bp')], ['B value', elkV('k_B')], ['Effective consolidation stress σ′3c (kPa)', F(r.s3c, 1)], ['t50 (min)', elkV('k_t50')], ['Hc (mm)', F(r.Hc, 2)], ['Ac (mm²) Method ' + r.meth, F(r.Ac, 1)], ['Void ratio after consolidation', F(r.ec, 3)], ['Saturation after consolidation (%)', F(r.Sc, 1)], ['Dry density after cons. (Mg/m³)', F(r.rdc, 3)], ['Strain rate (%/min)', elkV('k_rate')]]);
    p += elkSec('3', 'Shear stage', 'ε = ΔH/Hc | A = Ac/(1−ε) | σ′3 = σ3c − Δu | p′ = (σ1−σ3 + 2σ′3)/2 | q = (σ1−σ3)/2');
    p += '<table class="dtbl"><thead><tr><th>#</th><th>ε (%)</th><th>P (N)</th><th>P/A (kPa)</th><th>Memb. (kPa)</th><th>Filter (kPa)</th><th>σ1−σ3 (kPa)</th><th>u (kPa)</th><th>Δu (kPa)</th><th>σ′3 (kPa)</th><th>p′ (kPa)</th><th>q (kPa)</th></tr></thead><tbody>' + r.pts.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + x.e.toFixed(2) + '</td><td>' + x.P + '</td><td>' + x.sd.toFixed(1) + '</td><td>' + x.mc.toFixed(2) + '</td><td>' + x.fp.toFixed(2) + '</td><td style="font-weight:700">' + x.sc.toFixed(1) + '</td><td>' + x.u + '</td><td>' + x.du.toFixed(1) + '</td><td>' + x.s3e.toFixed(1) + '</td><td>' + x.pp.toFixed(1) + '</td><td>' + x.q.toFixed(1) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Deviator stress and pore pressure vs strain | p′-q path', '');
    p += xy([{ pts: r.pts.map(function (x) { return [x.e, x.sc]; }), name: 'σ1−σ3 (kPa)' }, { pts: r.pts.map(function (x) { return [x.e, x.du]; }), name: 'Δu (kPa)' }], 'Axial strain ε (%)', 'kPa', { x0: 0, h: 165 });
    p += xy([{ pts: r.pts.map(function (x) { return [x.pp, x.q]; }) }], "p′ (kPa)", 'q (kPa)', { x0: 0, h: 150 });
    p += elkSec('5', 'Result', '');
    p += cardRow([['Deviator stress at failure', '(σ1−σ3)f', f.sc.toFixed(1), 'kPa', 1], ['Effective minor stress', "σ′3f", f.s3e.toFixed(1), 'kPa'], ['Effective major stress', "σ′1f", f.s1e.toFixed(1), 'kPa'], ['Induced pore pressure', 'Δuf', f.du.toFixed(1), 'kPa'], ['Axial strain at failure', 'εf', f.e.toFixed(1), '%']]);
    p += '<div class="note">Failure criterion: ' + r.crit + ' (D4767 §3.2.3). Equations per D4767-11 §10.3-10.7; membrane (Em, tm) and filter-paper (Kfp, Pfp) corrections apply only when entered. The apparent angle sin φ′ = (σ′1−σ′3)/(σ′1+σ′3) at failure' + (r.phi !== null ? ' = ' + r.phi.toFixed(1) + '°' : '') + ' is for one specimen only and is informational, not a D4767 result. Edition -11 supplied by the user; later editions were not checked.</div>';
    p += elkSign(P.eng) + elkFoot('ASTM D4767 | CU Triaxial', 1, 1, today);
    openX('CU Triaxial — ASTM D4767', elkDoc('CU D4767', ['<div class="body roomy" style="min-height:297mm">' + p + '</div>']));
  };

  /* ---------------- D2434 constant-head permeability ---------------- */
  var K2_ROWS = 8;
  function visc(T) { return 2.414e-5 * Math.pow(10, 247.8 / (T + 133.15)); } /* Pa.s, empirical correlation (not in D2434) */
  function permHTML() {
    return head('D2434', 'نفاذية التربة الحبيبية بالشحنة الثابتة', 'Permeability of Granular Soils (Constant Head)', 'ASTM D2434-68 (إعادة اعتماد 2006) من الملف اللي بعته المستخدم. الإصدار الحالي لم تُراجع فروقه') +
      '<div class="elk-card"><h2>العينة</h2><div class="elk-g3">' + inp('p_desc', 'وصف التربة', '', 'text') + inp('p_D', 'قطر الخلية (cm)') + inp('p_L', 'المسافة بين المانومترين L (cm)') + inp('p_Hs', 'ارتفاع العينة (cm)') + inp('p_md', 'الكتلة الجافة (g)') + inp('p_Gs', 'Gs') + inp('p_emax', 'e max (اختياري، من D4254)') + inp('p_emin', 'e min (اختياري، من D4253)') + inp('p_dev', 'الانحرافات عن الشروط', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>القياسات</h2><div class="elk-lbl">فرق الشحنة h بين المانومترين (cm)، الكمية Q (cm³) في زمن t (s)، ودرجة حرارة الماء T (°C). تصحيح 20°C بنسبة اللزوجة (D2434 مفيهاش جدول لزوجة، فالنسبة بتتحسب بمعادلة D5084-16a رقم 10، وممكن إدخال النسبة يدويا)</div>' + rowsTbl('p', [['h', 'h (cm)'], ['q', 'Q (cm³)'], ['t', 't (s)'], ['T', 'T (°C)'], ['vr', 'نسبة اللزوجة (اختياري)']], K2_ROWS) +
      '<div class="elk-actions" style="margin-top:10px"><button class="elk-b" onclick="NT.permCalc()">احسب</button> <button class="elk-b o" onclick="NT.permDemo()">بيانات تجريبية (ASSUMED)</button> <button class="elk-b" onclick="NT.permReport()">التقرير</button></div><div id="p_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  NT.permCalc = function () {
    var D = num('p_D'), L = num('p_L'), o = $('p_out'); if (!D || !L) { o.textContent = 'أدخل قطر الخلية والمسافة L'; return null; }
    var A = Math.PI * D * D / 4, rows = [];
    for (var i = 1; i <= K2_ROWS; i++) { var h = num('p_h_' + i), q = num('p_q_' + i), t = num('p_t_' + i), T = num('p_T_' + i); if (!h || !q || !t) continue; var vr = num('p_vr_' + i); if (!vr) vr = T ? RT(T) : 1; var k = q * L / (A * t * h); rows.push({ h: h, q: q, t: t, T: T, vr: vr, i: h / L, v: q / (A * t), k: k, k20: k * vr }); }
    if (!rows.length) { o.textContent = 'أدخل قياس واحد على الأقل'; return null; }
    var md = num('p_md'), Gs = num('p_Gs'), Hs = num('p_Hs'), V = Hs ? A * Hs : null, rd = md && V ? md / V : null, e = rd && Gs ? Gs * 0.9982 / rd - 1 : null, emax = num('p_emax'), emin = num('p_emin');
    var mean = rows.reduce(function (a, b) { return a + b.k20; }, 0) / rows.length;
    NT._pm = { A: A, rows: rows, mean: mean, rd: rd, e: e, Dr: (e !== null && emax && emin && emax > emin) ? (emax - e) / (emax - emin) * 100 : null };
    o.innerHTML = 'متوسط k20 = <b>' + mean.toExponential(3) + ' cm/s</b> (' + rows.length + ' قياس)'; return NT._pm;
  };
  NT.permDemo = function () {
    var s = function (id, v) { $(id).value = v; };
    s('p_desc', 'Demo sand (ASSUMED)'); s('p_D', 10.2); s('p_L', 12); s('p_Hs', 15); s('p_md', 2050); s('p_Gs', 2.65); s('p_emax', 0.85); s('p_emin', 0.5);
    [[3, 95, 60, 22], [6, 190, 60, 22], [9, 280, 60, 22.5], [12, 375, 60, 22.5]].forEach(function (r, i) { var k = i + 1; s('p_h_' + k, r[0]); s('p_q_' + k, r[1]); s('p_t_' + k, r[2]); s('p_T_' + k, r[3]); });
    NT.permCalc();
  };
  NT.permReport = function () {
    var r = NT.permCalc(); if (!r) { alert('احسب الأول'); return; }
    var P = elkProj(), today = new Date().toLocaleDateString('en-GB');
    var p = common2('D2434', 'D2434-R01', 'Permeability of Granular Soils (Constant Head)', 'Constant-head permeameter | نفاذية الشحنة الثابتة', 'ASTM D2434-68 (R2006) | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Soil description', elkV('p_desc')], ['Departures from procedure', elkV('p_dev')]]);
    p += elkSec('2', 'Specimen', 'k = Q·L/(A·t·h) | k20 = k × (μT/μ20)');
    p += elkInfo([['Cell diameter (cm)', elkV('p_D')], ['Manometer spacing L (cm)', elkV('p_L')], ['Area A (cm²)', F(r.A, 2)], ['Specimen height (cm)', elkV('p_Hs')], ['Dry density (g/cm³)', F(r.rd, 3)], ['Void ratio as placed', F(r.e, 3)], ['e max / e min', elkV('p_emax') + ' / ' + elkV('p_emin')], ['Relative density as placed (%)', F(r.Dr, 0)]]);
    p += elkSec('3', 'Test data', '');
    p += '<table class="dtbl"><thead><tr><th>#</th><th>h (cm)</th><th>Q (cm³)</th><th>t (s)</th><th>T (°C)</th><th>i = h/L</th><th>v = Q/At (cm/s)</th><th>k (cm/s)</th><th>μT/μ20</th><th>k20 (cm/s)</th></tr></thead><tbody>' + r.rows.map(function (x, n) { return '<tr><td style="text-align:center">' + (n + 1) + '</td><td>' + x.h + '</td><td>' + x.q + '</td><td>' + x.t + '</td><td>' + (x.T === null ? '—' : x.T) + '</td><td>' + x.i.toFixed(3) + '</td><td>' + x.v.toExponential(2) + '</td><td>' + x.k.toExponential(3) + '</td><td>' + x.vr.toFixed(3) + '</td><td style="font-weight:700">' + x.k20.toExponential(3) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Velocity vs hydraulic gradient', 'v = Q/At against i = h/L (D2434 §9.1.6)');
    p += xy([{ pts: r.rows.slice().sort(function (a, b) { return a.i - b.i; }).map(function (x) { return [x.i, x.v]; }) }], 'Hydraulic gradient i = h/L', 'Velocity v (cm/s)', { x0: 0, y0: 0, h: 260 });
    p += elkSec('5', 'Result', '');
    p += cardRow([['Mean permeability at 20 °C', 'k20', r.mean.toExponential(2), 'cm/s', 1], ['In m/s', 'k20', (r.mean / 100).toExponential(2), 'm/s'], ['Number of readings', 'n', r.rows.length, '']]);
    p += '<div class="note">k per D2434 §8.1; temperature correction by viscosity ratio per §8.2. D2434 does not give viscosity values: the ratio used is RT = 2.2902(0.9842^T)/T^0.1702 from D5084-16a Eq 10 (or the value entered per row), not from D2434. Edition D2434-68 (R2006) supplied by the user; a later edition was not checked.</div>';
    p += elkSign(P.eng) + elkFoot('ASTM D2434 | Constant head', 1, 1, today);
    openX('Permeability — ASTM D2434', elkDoc('Perm D2434', ['<div class="body roomy" style="min-height:297mm">' + p + '</div>']));
  };

  /* ---------------- batch 3 ---------------- */
  var RT = function (T) { return 2.2902 * Math.pow(0.9842, T) / Math.pow(T, 0.1702); }; /* D5084-16a eq 10 */
  var btns = function (p) { return '<div class="elk-actions" style="margin-top:10px"><button class="elk-b" onclick="NT.' + p + 'Calc()">احسب</button> <button class="elk-b o" onclick="NT.' + p + 'Demo()">بيانات تجريبية (ASSUMED)</button> <button class="elk-b" onclick="NT.' + p + 'Report()">التقرير</button> <button class="elk-b o" onclick="NT.xl(\'' + p + '\')">تصدير Excel</button></div>'; };
  var sv = function (id, v) { $(id).value = v; };
  var openRep = function (ttl, code, p, foot) { var P = elkProj(); p += elkSign(P.eng) + elkFoot(foot, 1, 1, new Date().toLocaleDateString('en-GB')); var dc = elkDoc(code, ['<div class="body roomy" style="min-height:297mm">' + p + '</div>']); if (NT._cap) { NT._capd = { ttl: ttl, code: code, doc: elkBW(dc) }; return; } elkOpen(ttl, dc); };
  NT.xl = function (pre) {
    NT._ch = []; NT._capd = null; NT._cap = true; try { NT[pre + 'Report'](); } finally { NT._cap = false; }
    var d = NT._capd; if (!d) return;
    ELKXL.build(d.doc, NT._ch, d.code).then(function (buf) {
      var b = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); NT._lastXl = b; var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = d.code.replace(/[^A-Za-z0-9]+/g, '_') + '_' + new Date().toISOString().slice(0, 10) + '.xlsx'; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
    }, function (e) { alert('Excel error: ' + e.message); });
  };

  /* D6951 DCP */
  var DC_ROWS = 20;
  function dcpHTML() {
    return head('D6951', 'مخروط الاختراق الديناميكي DCP', 'Use of the Dynamic Cone Penetrometer in Shallow Pavement Applications', 'ASTM D6951/D6951M-09 (R2015) من الملف اللي بعته المستخدم. الإصدار الحالي لم تُراجع فروقه') +
      '<div class="elk-card"><h2>بيانات الموقع والجهاز</h2><div class="elk-g3">' + inp('dc_z', 'عمق نقطة الصفر تحت السطح (mm)') + inp('dc_cls', 'تصنيف المادة', '', 'text') + inp('dc_pav', 'حالة الرصف', '', 'text') + inp('dc_pers', 'الفريق', '', 'text') + '<div><label class="elk-lbl">وزن المطرقة</label><select class="elk-in" id="dc_hf"><option value="1">8 kg (معامل 1)</option><option value="2">4.6 kg (معامل 2)</option></select></div>' + inp('dc_wx', 'الطقس', '', 'text') + inp('dc_wt', 'عمق المياه الجوفية', '', 'text') +
      '<div><label class="elk-lbl">علاقة CBR</label><select class="elk-in" id="dc_cor"><option value="gen">عامة 292/DCP^1.12 (كل التربة ماعدا CL وCH)</option><option value="cl">CL (CBR&lt;10 بمعادلة 3، غير كده العامة)</option><option value="ch">CH (معادلة 5)</option></select></div></div></div>' +
      '<div class="elk-card"><h2>القراءات</h2>' + rowsTbl('dc', [['n', 'الضربات التراكمية'], ['p', 'الاختراق التراكمي (mm)'], ['m', 'رطوبة % (اختياري)']], DC_ROWS) + '<div class="elk-lbl">أول صف = قراءة الصفر (0 ضربة). لو الضربات بين القراءات بتتغير اكتب العدد التراكمي</div>' + btns('dc') + '<div id="dc_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  NT.dcCalc = function () {
    var rows = [], prev = null, hf = parseInt($('dc_hf').value, 10), cor = $('dc_cor').value;
    for (var i = 1; i <= DC_ROWS; i++) { var n = num('dc_n_' + i), p = num('dc_p_' + i); if (n === null || p === null) continue; var m = num('dc_m_' + i); var r = { n: n, p: p, m: m, db: null, dp: null, ppb: null, idx: null, cbr: null }; if (prev && n > prev.n) { r.db = n - prev.n; r.dp = p - prev.p; r.ppb = r.dp / r.db; r.idx = r.ppb * hf; if (r.idx > 0) { var g = 292 / Math.pow(r.idx, 1.12); r.cbr = cor === 'ch' ? 1 / (0.002871 * r.idx) : (cor === 'cl' && g < 10 ? 1 / Math.pow(0.017019 * r.idx, 2) : g); } } rows.push(r); prev = r; }
    var o = $('dc_out'); if (rows.length < 2) { o.textContent = 'أدخل قراءتين على الأقل'; return null; }
    var v = rows.filter(function (x) { return x.idx !== null; }); if (!v.length) { o.textContent = 'الضربات لازم تزيد'; return null; }
    var tb = rows[rows.length - 1].n - rows[0].n, tp = rows[rows.length - 1].p - rows[0].p;
    NT._dc = { rows: rows, tot: tp, blows: tb, avg: tp / tb * hf, hf: hf, cor: cor }; o.innerHTML = 'الاختراق الكلي ' + tp + ' mm في ' + tb + ' ضربة | متوسط DCP index = <b>' + (tp / tb * hf).toFixed(1) + ' mm/blow</b>'; return NT._dc;
  };
  NT.dcDemo = function () {
    sv('dc_z', 0); sv('dc_cls', 'GW/CL (ASSUMED)'); sv('dc_pers', 'ASSUMED'); sv('dc_wx', 'Clear'); sv('dc_wt', 'Unknown');
    var d = [[0, 0], [5, 25], [10, 55], [25, 125], [35, 175], [40, 205], [45, 230], [55, 280], [60, 310], [65, 340], [70, 375], [75, 435]]; d.forEach(function (r, i) { sv('dc_n_' + (i + 1), r[0]); sv('dc_p_' + (i + 1), r[1]); }); NT.dcCalc();
  };
  NT.dcReport = function () {
    var r = NT.dcCalc(); if (!r) { alert('احسب الأول'); return; } var P = elkProj();
    var corTxt = r.cor === 'ch' ? 'CBR = 1/(0.002871 × DCP) (Eq 5, CH soils)' : r.cor === 'cl' ? 'CBR = 292/DCP^1.12 (Eq 1); CL soils with CBR < 10: CBR = 1/(0.017019 × DCP)² (Eq 3)' : 'CBR = 292/DCP^1.12 (Eq 1)';
    var p = common2('D6951', 'D6951-R01', 'Dynamic Cone Penetrometer (DCP)', 'Shallow pavement applications | مخروط الاختراق الديناميكي', 'ASTM D6951/D6951M-09 (R2015) | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Test Information', '');
    p += elkHeadInfo(P, [['Test Date', P.testDate], ['Depth of zero point (mm)', elkV('dc_z')], ['Material classification', elkV('dc_cls')], ['Pavement conditions', elkV('dc_pav')], ['Personnel', elkV('dc_pers')], ['Hammer', r.hf === 1 ? '8 kg (factor 1)' : '4.6 kg (factor 2)'], ['Weather', elkV('dc_wx')], ['Water table depth', elkV('dc_wt')]]);
    p += elkSec('2', 'DCP data', 'Penetration per blow = ΔP/blows | DCP index = per blow × hammer factor');
    p += '<table class="dtbl"><thead><tr><th>Blows</th><th>Cum. pen. (mm)</th><th>Between readings (mm)</th><th>Per blow (mm)</th><th>Hammer factor</th><th>DCP index (mm/blow)</th><th>CBR (%)</th><th>Moisture (%)</th></tr></thead><tbody>' + r.rows.map(function (x) { return '<tr><td>' + x.db + '</td><td>' + x.p + '</td><td>' + (x.dp === null ? '--' : x.dp) + '</td><td>' + (x.ppb === null ? '--' : x.ppb.toFixed(1)) + '</td><td>' + r.hf + '</td><td style="font-weight:700">' + (x.idx === null ? '--' : x.idx.toFixed(1)) + '</td><td>' + (x.cbr === null ? '--' : x.cbr.toFixed(0)) + '</td><td>' + (x.m === null ? '--' : x.m) + '</td></tr>'; }).join('').replace(/<td>(undefined|null)<\/td>/g, '<td>0</td>') + '</tbody></table>';
    p += elkSec('3', 'Cumulative penetration vs blows', '');
    var cp = r.rows.map(function (x) { return [x.n - r.rows[0].n, x.p - r.rows[0].p]; });
    p += xy([{ pts: cp }], 'Cumulative blows', 'Penetration (mm)', { x0: 0, y0: 0, h: 250 });
    p += elkSec('4', 'Result', '');
    p += cardRow([['Total penetration', 'Σ pen', r.tot, 'mm'], ['Total blows', 'N', r.blows, ''], ['Average DCP index', 'DCP', r.avg.toFixed(1), 'mm/blow', 1]]);
    p += '<div class="note">Correlation used (D6951 §7.1): ' + corTxt + '. Selection of the correlation is professional judgment (§7.1.1). First row is the reference reading. Edition -09 (R2015) supplied by the user; a later edition was not checked.</div>';
    openRep('DCP — ASTM D6951', 'DCP D6951', p, 'ASTM D6951 | DCP');
  };

  /* D2974 organic */
  function orgHTML() {
    var rowsd = [['og_tare', 'كتلة وعاء الرطوبة (g)'], ['og_wet', 'وعاء + عينة كما وصلت (g)'], ['og_dry', 'وعاء + عينة مجففة 110°C (g)'], ['og_ad', 'للطريقة B: كتلة العينة المجففة هوائيا AD (g)'], ['og_dtare', 'كتلة طبق الحرق (g)'], ['og_dsp', 'طبق + عينة مجففة (g)'], ['og_dash', 'طبق + رماد (g)']];
    var t = '<div style="overflow:auto"><table class="elk-t"><thead><tr><th>القياس</th><th>عينة 1</th><th>عينة 2</th><th>عينة 3</th></tr></thead><tbody>' + rowsd.map(function (r) { return '<tr><td>' + r[1] + '</td>' + [1, 2, 3].map(function (k) { return '<td><input class="elk-in" type="number" step="any" id="' + r[0] + '_' + k + '"></td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
    return head('D2974', 'المحتوى العضوي والرماد (الحرق)', 'Moisture, Ash, and Organic Matter of Peat and Other Organic Soils', 'ASTM D2974-14 (من الملف اللي بعته المستخدم). الإصدار الحالي لم تُراجع فروقه') +
      '<div class="elk-card"><h2>الطريقة</h2><div class="elk-g3"><div><label class="elk-lbl">الرطوبة</label><select class="elk-in" id="og_mm"><option value="A">A (عامة، من كتلة العينة كما وصلت)</option><option value="B">B (وقود، عينة مجففة هوائيا)</option></select></div><div><label class="elk-lbl">الرماد</label><select class="elk-in" id="og_am"><option value="C">C (440°C، تصنيف عام)</option><option value="D">D (750°C، وقود)</option></select></div>' + inp('og_temp', 'درجة حرارة الفرن المستخدمة (°C)') + inp('og_desc', 'وصف العينة / التحضير', '', 'text') + inp('og_prep', 'تحضير خاص (إزالة حصى ...)', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>الكتل</h2>' + t + btns('og') + '<div id="og_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  var rndM = function (m) { return m < 100 ? Math.round(m) : m < 500 ? Math.round(m / 5) * 5 : m < 1000 ? Math.round(m / 10) * 10 : Math.round(m / 20) * 20; };
  NT.ogCalc = function () {
    var mm = $('og_mm').value, res = [];
    [1, 2, 3].forEach(function (k) {
      var g = function (n) { return num(n + '_' + k); }, tare = g('og_tare'), wet = g('og_wet'), dry = g('og_dry'), ad = g('og_ad'), dt = g('og_dtare'), dsp = g('og_dsp'), dash = g('og_dash');
      if (tare === null || dry === null) return; var B = dry - tare, mc = null;
      if (mm === 'A' && wet !== null) mc = (wet - tare - B) * 100 / B; if (mm === 'B' && ad !== null) mc = (ad - B) * 100 / B;
      var ash = null, org = null; if (dt !== null && dsp !== null && dash !== null) { var Bs = dsp - dt, C = dash - dt; ash = C * 100 / Bs; org = 100 - ash; }
      res.push({ k: k, B: B, mc: mc, ash: ash, org: org });
    });
    var o = $('og_out'); if (!res.length) { o.textContent = 'أدخل كتل عينة واحدة على الأقل'; return null; }
    var av = function (key) { var v = res.filter(function (r) { return r[key] !== null; }); return v.length ? v.reduce(function (a, b) { return a + b[key]; }, 0) / v.length : null; };
    NT._og = { res: res, mc: av('mc'), ash: av('ash'), org: av('org'), mm: mm, am: $('og_am').value }; o.innerHTML = 'رطوبة ' + (NT._og.mc === null ? '--' : rndM(NT._og.mc) + '%') + ' | رماد ' + F(NT._og.ash, 1) + '% | عضوي <b>' + F(NT._og.org, 1) + '%</b>'; return NT._og;
  };
  NT.ogDemo = function () {
    sv('og_temp', 440); sv('og_desc', 'Demo peat (ASSUMED)');
    var d = { og_tare: [30.12, 30.05, 30.2], og_wet: [90.5, 88.4, 92.1], og_dry: [53.7, 52.9, 54.6], og_dtare: [45.3, 45.1, 45.4], og_dsp: [60.5, 60.2, 61.0], og_dash: [48.4, 48.1, 48.6] };
    for (var k in d) d[k].forEach(function (v, i) { sv(k + '_' + (i + 1), v); }); NT.ogCalc();
  };
  NT.ogReport = function () {
    var r = NT.ogCalc(); if (!r) { alert('احسب الأول'); return; } var P = elkProj();
    var p = common2('D2974', 'D2974-R01', 'Moisture, Ash and Organic Matter', 'Peat and other organic soils | المحتوى العضوي', 'ASTM D2974-14 | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Sample description', elkV('og_desc')], ['Special preparation', elkV('og_prep')]]);
    p += elkSec('2', 'Methods', '');
    p += elkInfo([['Moisture method', r.mm === 'A' ? 'A (general)' : 'B (air-dried, fuel)'], ['Ash method', r.am === 'C' ? 'C (440 ± 40 °C)' : 'D (750 ± 38 °C)'], ['Furnace temperature used (°C)', elkV('og_temp')], ['Specimens', r.res.length]]);
    p += elkSec('3', 'Results per specimen', 'MC = (A−B)×100/B | Ash = C×100/B | Organic = 100 − Ash');
    p += '<table class="dtbl"><thead><tr><th>Specimen</th><th>Oven-dry mass B (g)</th><th>Moisture content (%)</th><th>Ash content (%)</th><th>Organic matter (%)</th></tr></thead><tbody>' + r.res.map(function (x) { return '<tr><td style="text-align:center">' + x.k + '</td><td>' + x.B.toFixed(2) + '</td><td>' + (x.mc === null ? '--' : rndM(x.mc)) + '</td><td>' + F(x.ash, 1) + '</td><td style="font-weight:700">' + F(x.org, 1) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Ash and organic matter by specimen', '');
    p += bars(r.res.map(function (x) { return String(x.k); }), [{ name: 'Ash (%)', v: r.res.map(function (x) { return Math.round(x.ash * 10) / 10; }) }, { name: 'Organic matter (%)', v: r.res.map(function (x) { return Math.round(x.org * 10) / 10; }) }], '%', 330);
    p += elkSec('5', 'Result (average)', '');
    p += cardRow([['Moisture content (of oven-dried mass)', 'w', r.mc === null ? '--' : rndM(r.mc), '%'], ['Ash content', 'Ash', F(r.ash, 1), '%'], ['Organic matter', 'OM', F(r.org, 1), '%', 1]]);
    p += '<div class="note">Equations per D2974-14 §8.1.2, 8.1.4, 8.2.3 and 8.3.1. Moisture is reported to the nearest 1 % below 100 %, 5 % from 100 to 500 %, 10 % from 500 to 1000 % and 20 % above (§9.3.3). Organic matter and ash to the nearest 0.1 % (§9.3.1). Averages are simple means of the specimens entered. Edition -14 supplied by the user; a later edition was not checked.</div>';
    openRep('Organic Content — ASTM D2974', 'OM D2974', p, 'ASTM D2974 | Organic content');
  };

  /* D4253 / D4254 relative density */
  function rdHTML() {
    var mk = function (pre, lbl, n, fl) { var h = '', i; for (i = 1; i <= n; i++) h += '<tr><td>' + i + '</td>' + fl.map(function (f) { return '<td><input class="elk-in" type="number" step="any" id="' + pre + '_' + f[0] + '_' + i + '"></td>'; }).join('') + '</tr>'; return '<div class="elk-lbl" style="margin:8px 0 4px">' + lbl + '</div><div style="overflow:auto"><table class="elk-t"><thead><tr><th>#</th>' + fl.map(function (f) { return '<th>' + f[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + h + '</tbody></table></div>'; };
    return head('D4253', 'الكثافة القصوى والدنيا والكثافة النسبية', 'Index Density and Unit Weight of Soils (D4253 max, D4254 min)', 'ASTM D4253-16 و D4254-16 (من الملفات اللي بعتها المستخدم). الإصدارات الحالية لم تُراجع فروقها') +
      '<div class="elk-card"><h2>القالب والتربة</h2><div class="elk-g3">' + inp('rd_Vc', 'حجم القالب Vc (cm³)') + inp('rd_Ac', 'مساحة مقطع القالب Ac (cm²)') + inp('rd_Tp', 'سمك لوح الأحمال Tp (mm)') + inp('rd_G1', 'G1 (المحجوز على No.4)، اختياري') + inp('rd_G2', 'G2 (المار من No.4 / Gs)') + inp('rd_R', 'R % المحجوز على No.4') + inp('rd_P', 'P % المار من No.4') + inp('rd_cls', 'التصنيف (D2488/D2487)', '', 'text') + inp('rd_mm', 'الطريقة المستخدمة', 'A / B / C', 'text') + inp('rd_pd', 'الكثافة الجافة الحقلية ρd (g/cm³) (اختياري)') + inp('rd_rem', 'ملاحظات', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>الكثافة الدنيا D4254</h2>' + mk('rd', 'كتلة التربة الجافة Ms (g) لكل محاولة (كتلة القالب+التربة − كتلة القالب)', 3, [['mn', 'Ms (g)']]) + mk('rd', 'الكثافة القصوى D4253 (طريقة جافة): Ri قراءة ابتدائية، Rf متوسط القراءة النهائية (mm)', 3, [['mx', 'Ms (g)'], ['ri', 'Ri (mm)'], ['rf', 'Rf (mm)']]) + btns('rd') + '<div id="rd_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  NT.rdCalc = function () {
    var Vc = num('rd_Vc'), Ac = num('rd_Ac'), Tp = num('rd_Tp') || 0, o = $('rd_out'); if (!Vc) { o.textContent = 'أدخل حجم القالب'; return null; }
    var mn = [], mx = [], i;
    for (i = 1; i <= 3; i++) { var m = num('rd_mn_' + i); if (m) mn.push({ ms: m, rho: m / Vc }); }
    for (i = 1; i <= 3; i++) { var M = num('rd_mx_' + i), ri = num('rd_ri_' + i), rf = num('rd_rf_' + i); if (M && ri !== null && rf !== null && Ac) { var H = Math.abs(ri - rf) + Tp, V = Vc - Ac * H * 0.1; mx.push({ ms: M, ri: ri, rf: rf, H: H, V: V, rho: M / V }); } }
    var agree = function (a, tol) { if (!a.length) return { v: null, ok: null }; var mean = a.reduce(function (s, x) { return s + x.rho; }, 0) / a.length, ok = a.filter(function (x) { return Math.abs(x.rho - mean) / mean * 100 <= tol; }); if (ok.length === a.length) return { v: mean, ok: true }; var mean2 = ok.length ? ok.reduce(function (s, x) { return s + x.rho; }, 0) / ok.length : null; return { v: mean2, ok: false }; };
    var amin = agree(mn, 1), amax = agree(mx, 2), G1 = num('rd_G1'), G2 = num('rd_G2'), R = num('rd_R'), P = num('rd_P'), Gavg = null;
    if (G2) Gavg = (G1 && R !== null && P !== null) ? 1 / (R / (100 * G1) + P / (100 * G2)) : G2;
    var pmin = amin.v, pmax = amax.v, emax = (pmin && Gavg) ? 0.99821 * Gavg / pmin - 1 : null, emin = (pmax && Gavg) ? 0.99821 * Gavg / pmax - 1 : null, pd = num('rd_pd'), Dd = null, Id = null, Rc = null;
    if (pd && pmin && pmax) { Dd = pmax * (pd - pmin) / (pd * (pmax - pmin)) * 100; Id = (pd - pmin) / (pmax - pmin) * 100; } if (pd && pmax) Rc = pd / pmax * 100;
    NT._rd = { mn: mn, mx: mx, amin: amin, amax: amax, pmin: pmin, pmax: pmax, Gavg: Gavg, emax: emax, emin: emin, pd: pd, Dd: Dd, Id: Id, Rc: Rc };
    if (!pmin && !pmax) { o.textContent = 'أدخل كتل المحاولات'; return null; } o.innerHTML = 'ρd min = <b>' + F(pmin, 3) + '</b> | ρd max = <b>' + F(pmax, 3) + '</b> g/cm³' + (Dd !== null ? ' | Dd = ' + Dd.toFixed(0) + '%' : ''); return NT._rd;
  };
  NT.rdDemo = function () {
    sv('rd_Vc', 2830); sv('rd_Ac', 152); sv('rd_Tp', 10); sv('rd_G2', 2.65); sv('rd_cls', 'SP (ASSUMED)'); sv('rd_mm', 'A'); sv('rd_pd', 1.62);
    [4300, 4310, 4295].forEach(function (v, i) { sv('rd_mn_' + (i + 1), v); });
    [[5130, 0.5, 4.2], [5140, 0.4, 4.1], [5125, 0.6, 4.3]].forEach(function (r, i) { sv('rd_mx_' + (i + 1), r[0]); sv('rd_ri_' + (i + 1), r[1]); sv('rd_rf_' + (i + 1), r[2]); }); NT.rdCalc();
  };
  NT.rdReport = function () {
    var r = NT.rdCalc(); if (!r) { alert('احسب الأول'); return; } var P = elkProj();
    var p = common2('D4253', 'D4253-R01', 'Maximum and Minimum Index Density, Relative Density', 'Cohesionless soils | الكثافة القصوى والدنيا', 'ASTM D4253-16 / D4254-16 | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Classification', elkV('rd_cls')], ['Method used', elkV('rd_mm')]]);
    p += elkSec('2', 'Mold', '');
    p += elkInfo([['Mold volume Vc (cm³)', elkV('rd_Vc')], ['Mold area Ac (cm²)', elkV('rd_Ac')], ['Surcharge plate thickness Tp (mm)', elkV('rd_Tp')], ['Gavg', F(r.Gavg, 3)], ['Remarks', elkV('rd_rem')]]);
    p += elkSec('3', 'Minimum index density (D4254)', 'ρdmin,n = Ms / V');
    p += '<table class="dtbl"><thead><tr><th>Trial</th><th>Ms (g)</th><th>V (cm³)</th><th>ρdmin,n (g/cm³)</th></tr></thead><tbody>' + r.mn.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + x.ms + '</td><td>' + num('rd_Vc') + '</td><td style="font-weight:700">' + x.rho.toFixed(3) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Maximum index density (D4253, dry method)', 'H = |Ri − Rf| + Tp | V = Vc − Ac·H·0.1 | ρdmax,n = Ms / V');
    p += '<table class="dtbl"><thead><tr><th>Trial</th><th>Ms (g)</th><th>Ri (mm)</th><th>Rf (mm)</th><th>H (mm)</th><th>V (cm³)</th><th>ρdmax,n (g/cm³)</th></tr></thead><tbody>' + r.mx.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + x.ms + '</td><td>' + x.ri + '</td><td>' + x.rf + '</td><td>' + x.H.toFixed(2) + '</td><td>' + x.V.toFixed(1) + '</td><td style="font-weight:700">' + x.rho.toFixed(3) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('5', 'Index density by trial', 'g/cm³');
    p += xy([{ pts: r.mn.map(function (x, i) { return [i + 1, x.rho]; }), name: 'min (D4254)' }, { pts: r.mx.map(function (x, i) { return [i + 1, x.rho]; }), name: 'max (D4253)' }], 'Trial number', 'Index density (g/cm³)', { x0: 0, y0: 0, x1: 3.5, h: 280 });
    p += elkSec('6', 'Results', '');
    var cs = [['Min index density', 'ρd min', F(r.pmin, 3), 'g/cm³'], ['Max index density', 'ρd max', F(r.pmax, 3), 'g/cm³', 1], ['Max index void ratio', 'e max', F(r.emax, 3), ''], ['Min index void ratio', 'e min', F(r.emin, 3), '']];
    if (r.Dd !== null) cs.push(['Relative density', 'Dd', r.Dd.toFixed(0), '%']);
    p += cardRow(cs);
    var chk = [r.amin.ok === false ? 'D4254 trials did not all agree within 1 %; the average of those that agree is shown' : null, r.amax.ok === false ? 'D4253 dry-method trials did not all agree within 2 %; the average of those that agree is shown' : null].filter(Boolean).join('. ');
    p += '<div class="note">' + (chk ? chk + '. ' : '') + 'ρw = 0.99821; Gavg = 1/(R/(100·G1) + P/(100·G2)); emax = ρw·Gavg/ρdmin − 1; emin = ρw·Gavg/ρdmax − 1 (D4254 §10.2, D4253 §12.2). ' + (r.Dd !== null ? 'Dd = ρdmax(ρd − ρdmin)/(ρd(ρdmax − ρdmin)) × 100 = ' + r.Dd.toFixed(1) + ' %, density index Id = ' + r.Id.toFixed(1) + ' %, relative compaction Rc = ' + r.Rc.toFixed(1) + ' % for field ρd = ' + r.pd + ' g/cm³. ' : '') + 'Editions -16 supplied by the user; later editions were not checked. Wet method for D4253 and D4254 Method C (V = Vg) are not built.</div>';
    openRep('Relative Density — ASTM D4253/D4254', 'RD D4253', p, 'ASTM D4253 / D4254 | Index density');
  };

  /* D5084 flexible-wall permeability */
  var FP_ROWS = 8;
  function fpHTML() {
    return head('D5084', 'نفاذية الجدار المرن (الكف المرن) D5084', 'Hydraulic Conductivity of Saturated Porous Materials Using a Flexible Wall Permeameter', 'ASTM D5084-16a (من الملف اللي بعته المستخدم). الطرق A وB وC وD مبنية. الطريقتان E وF (زئبق) غير مبنيتين') +
      '<div class="elk-card"><h2>العينة والظروف</h2><div class="elk-g3"><div><label class="elk-lbl">الطريقة</label><select class="elk-in" id="fp_m"><option value="A">A (شحنة ثابتة)</option><option value="D">D (معدل تدفق ثابت)</option><option value="B">B (شحنة هابطة، ضغط خلفي ثابت)</option><option value="C">C (شحنة هابطة، ضغط خلفي صاعد)</option></select></div>' + inp('fp_D', 'قطر العينة أثناء النفاذ (cm)') + inp('fp_L', 'طول العينة أثناء النفاذ L (cm)') + inp('fp_Gs', 'Gs (مقاس أو مفترض)') + inp('fp_w0', 'المحتوى المائي الابتدائي (%)') + inp('fp_gd', 'الكثافة الجافة الابتدائية (Mg/m³)') + inp('fp_wf', 'المحتوى المائي النهائي (%)') + inp('fp_bp', 'الضغط الخلفي الكلي (kPa)') + inp('fp_cs', 'إجهاد التدعيم الفعال (kPa)') + inp('fp_B', 'B value') + inp('fp_ain', 'مساحة خزان الداخل ain (cm²)') + inp('fp_aout', 'مساحة خزان الخارج aout (cm²)') + inp('fp_liq', 'السائل المستخدم', 'water', 'text') + inp('fp_prep', 'تحضير العينة (intact / reconstituted)', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>محاولات النفاذ</h2><div class="elk-lbl">Δt بالثواني. h1 وh2 فرق الشحنة بين البداية والنهاية بالسم ماء. Qin وQout بالسم³ للفترة. T1 وT2 درجة الحرارة</div>' + rowsTbl('fp', [['dt', 'Δt (s)'], ['h1', 'h1 (cm)'], ['h2', 'h2 (cm)'], ['qi', 'Qin (cm³)'], ['qo', 'Qout (cm³)'], ['t1', 'T1 (°C)'], ['t2', 'T2 (°C)']], FP_ROWS) + btns('fp') + '<div id="fp_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  NT.fpCalc = function () {
    var D = num('fp_D'), L = num('fp_L'), m = $('fp_m').value, ain = num('fp_ain'), aout = num('fp_aout'), o = $('fp_out');
    if (!D || !L) { o.textContent = 'أدخل القطر والطول'; return null; } var A = Math.PI * D * D / 4, rows = [];
    for (var i = 1; i <= FP_ROWS; i++) {
      var dt = num('fp_dt_' + i), h1 = num('fp_h1_' + i), h2 = num('fp_h2_' + i), qi = num('fp_qi_' + i), qo = num('fp_qo_' + i), t1 = num('fp_t1_' + i), t2 = num('fp_t2_' + i);
      if (!dt || h1 === null) continue; var k = null, dh = null, Q = null, ratio = null, ok = true;
      if (m === 'A' || m === 'D') { if (qi === null && qo === null) continue; Q = qi !== null && qo !== null ? (qi + qo) / 2 : (qi !== null ? qi : qo); dh = h2 !== null ? (h1 + h2) / 2 : h1; k = Q * L / (A * dh * dt); if (qi && qo !== null) ratio = qo / qi; }
      else if (m === 'B') { if (!ain || !h2) continue; k = ain * L / (A * dt) * Math.log(h1 / h2); dh = h1; }
      else { if (!ain || !aout || !h2) continue; k = ain * aout * L / ((ain + aout) * A * dt) * Math.log(h1 / h2); dh = h1; }
      var T = t1 !== null && t2 !== null ? (t1 + t2) / 2 : (t1 !== null ? t1 : t2), rt = T ? RT(T) : 1, k20 = k * rt / 100; /* m/s */
      if (ratio !== null && (ratio < 0.75 || ratio > 1.25)) ok = false;
      rows.push({ i: i, dt: dt, h1: h1, h2: h2, Q: Q, T: T, rt: rt, ig: dh / L, k20: k20, ratio: ratio, ok: ok, k: k / 100 });
    }
    if (!rows.length) { o.textContent = 'أدخل محاولة واحدة على الأقل مكتملة حسب الطريقة'; return null; }
    var good = rows.filter(function (x) { return x.ok; }), mean = good.length ? good.reduce(function (s, x) { return s + x.k20; }, 0) / good.length : null;
    var tol = mean !== null && mean >= 1e-10 ? 0.25 : 0.5, steady = mean !== null && good.length >= (m === 'A' || m === 'D' ? 4 : 3) && good.every(function (x) { return Math.abs(x.k20 - mean) / mean <= tol; });
    NT._fp = { m: m, A: A, rows: rows, mean: mean, steady: steady, tol: tol, ng: good.length }; o.innerHTML = 'k20 (المتوسط) = <b>' + (mean === null ? '--' : mean.toExponential(2)) + ' m/s</b> من ' + good.length + ' محاولة | ' + (steady ? 'مستقر ضمن ±' + tol * 100 + '%' : 'لم يتحقق شرط الاستقرار بعد'); return NT._fp;
  };
  NT.fpDemo = function () {
    sv('fp_m', 'A'); sv('fp_D', 7.1); sv('fp_L', 7.2); sv('fp_Gs', 2.70); sv('fp_w0', 20); sv('fp_gd', 1.7); sv('fp_wf', 19); sv('fp_bp', 300); sv('fp_cs', 20); sv('fp_B', 0.97); sv('fp_liq', 'water (ASSUMED)'); sv('fp_prep', 'reconstituted');
    [[3600, 150, 150, 2.1, 2.0, 22.1, 22.3], [3600, 150, 150, 2.0, 2.1, 22.3, 22.4], [3600, 150, 150, 2.05, 2.05, 22.4, 22.5], [3600, 150, 150, 2.1, 2.0, 22.5, 22.5], [3600, 150, 150, 2.0, 2.0, 22.5, 22.4]].forEach(function (r, i) { ['dt', 'h1', 'h2', 'qi', 'qo', 't1', 't2'].forEach(function (f, j) { sv('fp_' + f + '_' + (i + 1), r[j]); }); });
    NT.fpCalc();
  };
  NT.fpReport = function () {
    var r = NT.fpCalc(); if (!r) { alert('احسب الأول'); return; } var P = elkProj(), mn = { A: 'A (constant head)', D: 'D (constant rate of flow)', B: 'B (falling head, constant tailwater)', C: 'C (falling head, rising tailwater)' };
    var p = common2('D5084', 'D5084-R01', 'Hydraulic Conductivity, Flexible Wall Permeameter', 'Saturated porous materials | نفاذية الجدار المرن', 'ASTM D5084-16a | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Method', mn[r.m]], ['Specimen preparation', elkV('fp_prep')]]);
    p += elkSec('2', 'Specimen and boundary conditions', '');
    p += elkInfo([['Diameter (cm)', elkV('fp_D')], ['Length L (cm)', elkV('fp_L')], ['Area A (cm²)', F(r.A, 2)], ['Gs', elkV('fp_Gs')], ['Initial water content (%)', elkV('fp_w0')], ['Initial dry unit mass (Mg/m³)', elkV('fp_gd')], ['Final water content (%)', elkV('fp_wf')], ['Permeant liquid', elkV('fp_liq')], ['Total back pressure (kPa)', elkV('fp_bp')], ['Effective consolidation stress (kPa)', elkV('fp_cs')], ['B value', elkV('fp_B')], ['ain / aout (cm²)', (num('fp_ain') || '--') + ' / ' + (num('fp_aout') || '--')]]);
    p += elkSec('3', 'Permeation trials', r.m === 'A' || r.m === 'D' ? 'k = ΔQ·L/(A·Δh·Δt) (Eq 1)' : r.m === 'B' ? 'k = a·L/(A·Δt)·ln(h1/h2) (Eq 3)' : 'k = ain·aout·L/((ain+aout)·A·Δt)·ln(h1/h2) (Eq 4) | k20 = RT·k, RT = 2.2902(0.9842^T)/T^0.1702 (Eq 9-10)');
    p += '<table class="dtbl"><thead><tr><th>#</th><th>Δt (s)</th><th>h1 (cm)</th><th>h2 (cm)</th><th>i = Δh/L</th><th>T (°C)</th><th>Qout/Qin</th><th>k (m/s)</th><th>RT</th><th>k20 (m/s)</th></tr></thead><tbody>' + r.rows.map(function (x) { return '<tr><td style="text-align:center">' + x.i + '</td><td>' + x.dt + '</td><td>' + x.h1 + '</td><td>' + (x.h2 === null ? '--' : x.h2) + '</td><td>' + x.ig.toFixed(1) + '</td><td>' + F(x.T, 1) + '</td><td>' + (x.ratio === null ? '--' : x.ratio.toFixed(2) + (x.ok ? '' : ' (out of 0.75-1.25)')) + '</td><td>' + x.k.toExponential(2) + '</td><td>' + x.rt.toFixed(3) + '</td><td style="font-weight:700">' + x.k20.toExponential(2) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Hydraulic conductivity vs trial', '');
    p += xy([{ pts: r.rows.map(function (x, n) { return [n + 1, x.k20 * 1e9]; }) }], 'Trial number', 'k20 (x10^-9 m/s)', { x0: 0, y0: 0, h: 220 });
    p += elkSec('5', 'Result', '');
    p += cardRow([['Average hydraulic conductivity at 20 °C', 'k20', r.mean === null ? '--' : r.mean.toExponential(2), 'm/s', 1], ['Trials used', 'n', r.ng, ''], ['Steady (±' + r.tol * 100 + '%)', '', r.steady ? 'Yes' : 'No', '']]);
    p += '<div class="note">Equations per D5084-16a §10.1-10.3. Trials counted need an outflow/inflow ratio between 0.75 and 1.25 (§9.5.4.1) where both flows are entered; steady = at least four (methods A, D) or three (B, C, entered here as a minimum) consecutive k within ±25 % of the mean for k ≥ 1e-10 m/s, ±50 % below (§9.5.4.1). Methods E and F (mercury manometer) and the 75 % head limit check for falling-head tests are not built. Edition -16a supplied by the user; a later edition was not checked.</div>';
    openRep('Flexible Wall Permeability — ASTM D5084', 'Perm D5084', p, 'ASTM D5084 | Flexible wall');
  };

  /* D2573 field vane */
  var VN_ROWS = 12;
  function vnHTML() {
    return head('D2573', 'اختبار الريشة الحقلي Field Vane', 'Field Vane Shear Test in Saturated Fine-Grained Soils', 'ASTM D2573/D2573M-15 (من الملف اللي بعته المستخدم). الإصدار الحالي لم تُراجع فروقه') +
      '<div class="elk-card"><h2>الريشة والجسة</h2><div class="elk-g3">' + inp('vn_bh', 'رقم الجسة', '', 'text') + '<div><label class="elk-lbl">شكل الريشة</label><select class="elk-in" id="vn_sh"><option value="rect">مستطيلة H/D=2 (معادلة 1)</option><option value="gen">مدببة أو غيرها (معادلة 2)</option></select></div>' + inp('vn_D', 'قطر الريشة D (mm)') + inp('vn_H', 'ارتفاع الريشة H (mm) (للمعادلة 2)') + inp('vn_iT', 'زاوية التدبيب العلوية iT (deg)') + inp('vn_iB', 'زاوية التدبيب السفلية iB (deg)') + inp('vn_cal', 'ثابت معايرة جهاز العزم (اختياري، الافتراضي 1)') + inp('vn_eq', 'وصف الجهاز وطريقة قياس العزم', '', 'text') + inp('vn_rate', 'معدل الدوران (deg/min) (المواصفة 6)') + inp('vn_rev', 'عدد لفات إعادة التشكيل') + inp('vn_dly', 'الزمن من نهاية الاختراق لبداية الدوران (min) (<=5)') + inp('vn_PI', 'PI % للتصحيح μv (اختياري)') + inp('vn_tf', 'زمن الانهيار الفعلي tf (min) (اختياري، الافتراضي 10000)') + inp('vn_rem', 'ملاحظات', '', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>القراءات</h2><div class="elk-lbl">العزم بالـ N·m بعد تصحيح احتكاك الجهاز والقضبان</div>' + rowsTbl('vn', [['z', 'عمق طرف الريشة (m)'], ['T', 'أقصى عزم Tmax (N·m)'], ['TR', 'العزم المتبقي TR (N·m)'], ['tf', 'زمن الانهيار (s)']], VN_ROWS) + btns('vn') + '<div id="vn_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  NT.vnCalc = function () {
    var D = num('vn_D'), sh = $('vn_sh').value, H = num('vn_H'), iT = (num('vn_iT') || 0) * Math.PI / 180, iB = (num('vn_iB') || 0) * Math.PI / 180, cal = num('vn_cal') || 1, o = $('vn_out');
    if (!D || (sh === 'gen' && !H)) { o.textContent = 'أدخل قطر الريشة (وارتفاعها للمعادلة 2)'; return null; }
    var su = function (T) { return sh === 'rect' ? 6 * T * 1e6 / (7 * Math.PI * D * D * D) : 12 * T * 1e6 / (Math.PI * D * D * (D / Math.cos(iT) + D / Math.cos(iB) + 6 * H)); };
    var PI = num('vn_PI'), tf = num('vn_tf') || 10000, mu = PI !== null && PI > 5 ? 1.05 - (0.015 + 0.0075 * Math.log10(tf)) * Math.sqrt(PI) : null, rows = [];
    for (var i = 1; i <= VN_ROWS; i++) { var z = num('vn_z_' + i), T = num('vn_T_' + i); if (z === null || T === null) continue; var TR = num('vn_TR_' + i), s = su(T * cal), sr = TR !== null ? su(TR * cal) : null; rows.push({ z: z, T: T, TR: TR, tfs: num('vn_tf_' + i), su: s, sur: sr, St: sr ? s / sr : null, sm: mu ? s * mu : null }); }
    if (!rows.length) { o.textContent = 'أدخل قراءة واحدة على الأقل'; return null; } rows.sort(function (a, b) { return a.z - b.z; });
    NT._vn = { rows: rows, mu: mu, sh: sh, cal: cal }; o.innerHTML = rows.map(function (r) { return r.z + ' m: su = <b>' + r.su.toFixed(1) + '</b> kPa' + (r.St ? ' St=' + r.St.toFixed(1) : ''); }).join(' | '); return NT._vn;
  };
  NT.vnDemo = function () {
    sv('vn_bh', 'BH-1'); sv('vn_D', 65); sv('vn_rate', 6); sv('vn_rev', 10); sv('vn_dly', 3); sv('vn_eq', 'Demo (ASSUMED)'); sv('vn_PI', 40);
    [[2, 38, 9, 90], [3, 45, 11, 100], [4, 52, 12, 110], [5, 60, 14, 120]].forEach(function (r, i) { sv('vn_z_' + (i + 1), r[0]); sv('vn_T_' + (i + 1), r[1] / 2); sv('vn_TR_' + (i + 1), r[2] / 2); sv('vn_tf_' + (i + 1), r[3]); }); NT.vnCalc();
  };
  NT.vnReport = function () {
    var r = NT.vnCalc(); if (!r) { alert('احسب الأول'); return; } var P = elkProj();
    var p = common2('D2573', 'D2573-R01', 'Field Vane Shear Test', 'Saturated fine-grained soils | اختبار الريشة الحقلي', 'ASTM D2573/D2573M-15 | SI units | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Test Information', '');
    p += elkHeadInfo(P, [['Boring / sounding', elkV('vn_bh')], ['Test Date', P.testDate], ['Vane shape', r.sh === 'rect' ? 'Rectangular, H/D = 2' : 'Tapered / other'], ['Equipment and torque method', elkV('vn_eq')]]);
    p += elkSec('2', 'Vane and procedure', '');
    p += elkInfo([['Vane diameter D (mm)', elkV('vn_D')], ['Vane height H (mm)', elkV('vn_H')], ['Rotation rate (deg/min)', elkV('vn_rate')], ['Remolding revolutions', elkV('vn_rev')], ['Penetration to rotation (min)', elkV('vn_dly')], ['Torque calibration constant', r.cal], ['Remarks', elkV('vn_rem')]]);
    p += elkSec('3', 'Vane results', r.sh === 'rect' ? 'su = 6T / (7πD³) × 10^6 (Eq 1)' : 'su = 12T / (πD²(D/cos iT + D/cos iB + 6H)) × 10^6 (Eq 2) | St = su / sur (Eq 3)');
    p += '<table class="dtbl"><thead><tr><th>#</th><th>Depth (m)</th><th>Tmax (N·m)</th><th>TR (N·m)</th><th>Time to failure (s)</th><th>su peak (kPa)</th><th>sur remolded (kPa)</th><th>Sensitivity St</th>' + (r.mu ? '<th>μv·su (kPa)</th>' : '') + '</tr></thead><tbody>' + r.rows.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + x.z + '</td><td>' + x.T.toFixed(2) + '</td><td>' + (x.TR === null ? '--' : x.TR.toFixed(2)) + '</td><td>' + (x.tfs === null ? '--' : x.tfs) + '</td><td style="font-weight:700">' + x.su.toFixed(1) + '</td><td>' + F(x.sur, 1) + '</td><td>' + F(x.St, 1) + '</td>' + (r.mu ? '<td>' + x.sm.toFixed(1) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Undrained shear strength vs depth', '');
    p += xy([{ pts: r.rows.map(function (x) { return [x.su, x.z]; }), name: 'su peak' }].concat(r.rows.some(function (x) { return x.sur; }) ? [{ pts: r.rows.filter(function (x) { return x.sur; }).map(function (x) { return [x.sur, x.z]; }), name: 'sur remolded' }] : []), 'Undrained shear strength (kPa)', 'Depth (m)', { x0: 0, y0: 0, h: 250, flip: true });
    p += elkSec('5', 'Result', '');
    var mx = r.rows.reduce(function (a, b) { return b.su > a.su ? b : a; }, r.rows[0]);
    p += cardRow([['Raw peak strength (shallowest)', 'su,fv', r.rows[0].su.toFixed(1), 'kPa at ' + r.rows[0].z + ' m', 1], ['Raw peak strength (highest)', 'su,fv', mx.su.toFixed(1), 'kPa at ' + mx.z + ' m'], ['Tests', 'n', r.rows.length, '']]);
    p += '<div class="note">Values are raw field vane strengths (D2573 §9.1, not corrected); sensitivity uses raw peak and remolded strengths (Appendix X1.1). ' + (r.mu ? 'μv column: μv = 1.05 − b·√PI with b = 0.015 + 0.0075·log(tf) (Appendix X1.2, PI = ' + elkV('vn_PI') + ' %, tf = ' + (num('vn_tf') || 10000) + ' min); the standard does not recommend or endorse a correction method, a qualified professional must apply it. ' : '') + 'Torque is entered after apparatus and rod friction correction. Edition -15 supplied by the user; a later edition was not checked.</div>';
    openRep('Field Vane — ASTM D2573', 'Vane D2573', p, 'ASTM D2573 | Field vane');
  };

  /* ---------------- D4972 pH ---------------- */
  function bars(labels, series, yl, h) {
    var th = TH(), W = 780, H = h || 230, ml = 52, mb = 34, mt = 10, mr = 12, ymax = 0; series.forEach(function (s) { s.v.forEach(function (v) { if (v !== null && v > ymax) ymax = v; }); }); ymax = (ymax || 1) * 1.15;
    var Y = function (v) { return mt + (1 - v / ymax) * (H - mt - mb); }, gw = (W - ml - mr) / labels.length, bw = gw * 0.7 / series.length, cols = th.cols;
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="display:block;flex:none;width:100%;height:' + H + 'px;font-family:' + th.font + '"><rect x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (H - mt - mb) + '" fill="' + th.bg + '" stroke="' + th.frame + '" stroke-width="' + th.fw + '"/>';
    for (var i = 0; i <= 4; i++) { var yv = ymax * i / 4; s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(yv) + '" y2="' + Y(yv) + '" stroke="' + th.grid + '" stroke-dasharray="' + th.gdash + '"/><text x="' + (ml - 4) + '" y="' + (Y(yv) + 3) + '" font-size="10" text-anchor="end">' + yv.toFixed(1) + '</text>'; }
    labels.forEach(function (l, k) { s += '<text x="' + (ml + gw * (k + 0.5)) + '" y="' + (H - mb + 14) + '" font-size="10" text-anchor="middle">' + E(l) + '</text>'; series.forEach(function (sr, j) { var v = sr.v[k]; if (v === null) return; var x = ml + gw * k + gw * 0.15 + bw * j; s += '<rect x="' + x + '" y="' + Y(v) + '" width="' + bw + '" height="' + (H - mb - Y(v)) + '" rx="' + th.rx + '" fill="' + cols[j % 2] + '" stroke="' + th.bst + '"/><text x="' + (x + bw / 2) + '" y="' + (Y(v) - 3) + '" font-size="10" text-anchor="middle">' + Number(v).toFixed(1) + '</text>'; }); });
    series.forEach(function (sr, j) { s += '<text x="' + (W - mr - 6) + '" y="' + (mt + 14 + j * 13) + '" font-size="10" text-anchor="end" fill="' + cols[j % 2] + '">' + sr.name + '</text>'; });
    return s + '<text x="12" y="' + (mt + (H - mt - mb) / 2) + '" font-size="11" transform="rotate(-90 12 ' + (mt + (H - mt - mb) / 2) + ')" text-anchor="middle">' + yl + '</text></svg>' + regC({ type: 'bar', labels: labels.map(String), series: series.map(function (q, j) { return { name: q.name, color: cols[j % 2], v: q.v }; }), yl: yl.replace(/<[^>]+>/g, ''), h: H });
  }
  var PH_ROWS = 6;
  function phHTML() {
    var h = '', i; for (i = 1; i <= PH_ROWS; i++) h += '<tr><td>' + i + '</td><td><input class="elk-in" type="text" id="ph_id_' + i + '"></td><td><input class="elk-in" type="number" step="any" id="ph_m_' + i + '"></td><td><input class="elk-in" type="number" step="any" id="ph_w_' + i + '"></td><td><input class="elk-in" type="number" step="any" id="ph_c_' + i + '"></td><td><input class="elk-in" type="number" step="any" id="ph_t_' + i + '"></td></tr>';
    return head('D4972', 'pH التربة', 'pH of Soils', 'ASTM D4972-13 (من الملف اللي بعته المستخدم). الإصدار الحالي لم تُراجع فروقه') +
      '<div class="elk-card"><h2>الطريقة</h2><div class="elk-g3"><div><label class="elk-lbl">الطريقة</label><select class="elk-in" id="ph_meth"><option value="A">A (جهاز pH meter)</option><option value="B">B (ورق pH)</option></select></div>' + inp('ph_sv', 'المنخل المستخدم', '2 mm (No.10)', 'text') + inp('ph_prep', 'تحضير خاص', '', 'text') + inp('ph_ratio', 'نسبة التربة:المحلول', '10 g : 10 mL', 'text') + '</div></div>' +
      '<div class="elk-card"><h2>القراءات</h2><div class="elk-lbl">قراءة بعد ساعة وقوف. درجة حرارة الخليط من 15 إلى 25°C (§10.9). المحلول: ماء مقطر وCaCl2 0.01 M</div><div style="overflow:auto"><table class="elk-t"><thead><tr><th>#</th><th>تعريف العينة</th><th>كتلة التربة (g)</th><th>pH في الماء</th><th>pH في CaCl2 0.01 M</th><th>الحرارة (°C)</th></tr></thead><tbody>' + h + '</tbody></table></div>' + btns('ph') + '<div id="ph_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  NT.phCalc = function () {
    var rows = [], i; for (i = 1; i <= PH_ROWS; i++) { var w = num('ph_w_' + i), c = num('ph_c_' + i); if (w === null && c === null) continue; rows.push({ id: ($('ph_id_' + i).value || 'S' + i), m: num('ph_m_' + i), w: w, c: c, t: num('ph_t_' + i) }); }
    var o = $('ph_out'); if (!rows.length) { o.textContent = 'أدخل قراءة pH واحدة على الأقل'; return null; }
    var round1 = function (v) { return v === null ? null : Math.round(v * 10) / 10; }; rows.forEach(function (r) { r.w = round1(r.w); r.c = round1(r.c); r.out = r.t !== null && (r.t < 15 || r.t > 25); });
    NT._ph = { rows: rows, meth: $('ph_meth').value }; o.innerHTML = rows.map(function (r) { return r.id + ': ماء ' + F(r.w, 1) + ' / CaCl2 ' + F(r.c, 1) + (r.out ? ' (الحرارة خارج 15-25)' : ''); }).join(' | '); return NT._ph;
  };
  NT.phDemo = function () {
    sv('ph_sv', '2 mm (No.10)'); sv('ph_ratio', '10 g : 10 mL'); [['S1', 10.02, 7.84, 7.31, 21], ['S2', 10.01, 8.12, 7.62, 21.5], ['S3', 10.03, 6.95, 6.48, 22]].forEach(function (r, i) { var k = i + 1; sv('ph_id_' + k, r[0]); sv('ph_m_' + k, r[1]); sv('ph_w_' + k, r[2]); sv('ph_c_' + k, r[3]); sv('ph_t_' + k, r[4]); }); NT.phCalc();
  };
  NT.phReport = function () {
    var r = NT.phCalc(); if (!r) { alert('احسب الأول'); return; } var P = elkProj();
    var p = common2('D4972', 'D4972-R01', 'pH of Soils', 'Water and 0.01 M CaCl2 suspensions | pH التربة', 'ASTM D4972-13 | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Test Date', P.testDate], ['Method', r.meth === 'A' ? 'A (pH meter)' : 'B (pH paper)'], ['Sieve fraction', elkV('ph_sv')], ['Special preparation', elkV('ph_prep')]]);
    p += elkSec('2', 'Procedure', '');
    p += elkInfo([['Soil : liquid', elkV('ph_ratio')], ['Stand time', '1 h'], ['Solutions', 'Distilled water; 0.01 M CaCl2'], ['Temperature limit (§10.9)', '15 to 25 °C']]);
    p += elkSec('3', 'Results', 'pH reported to the first decimal place');
    p += '<table class="dtbl"><thead><tr><th>#</th><th>Specimen</th><th>Soil mass (g)</th><th>pH in water</th><th>pH in 0.01 M CaCl2</th><th>Temperature (°C)</th><th>ΔpH (water − CaCl2)</th></tr></thead><tbody>' + r.rows.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + E(x.id) + '</td><td>' + F(x.m, 2) + '</td><td style="font-weight:700">' + F(x.w, 1) + '</td><td style="font-weight:700">' + F(x.c, 1) + '</td><td>' + F(x.t, 1) + (x.out ? ' *' : '') + '</td><td>' + (x.w !== null && x.c !== null ? (x.w - x.c).toFixed(1) : '--') + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'pH by specimen', '');
    p += bars(r.rows.map(function (x) { return x.id; }), [{ name: 'In water', v: r.rows.map(function (x) { return x.w; }) }, { name: 'In 0.01 M CaCl2', v: r.rows.map(function (x) { return x.c; }) }], 'pH', 360);
    p += elkSec('5', 'Result', '');
    var av = function (k) { var v = r.rows.filter(function (x) { return x[k] !== null; }); return v.length ? v.reduce(function (a, b) { return a + b[k]; }, 0) / v.length : null; };
    p += cardRow([['Mean pH in water', 'pH', F(av('w'), 1), '', 1], ['Mean pH in CaCl2', 'pH', F(av('c'), 1), ''], ['Specimens', 'n', r.rows.length, '']]);
    p += '<div class="note">Per D4972-13 §10-11: water and calcium chloride measurements are reported separately, to the first decimal place. Means are simple averages of the specimens entered and are not part of the standard. * temperature outside 15 to 25 °C. Edition -13 supplied by the user; a later edition was not checked.</div>';
    openRep('Soil pH — ASTM D4972', 'pH D4972', p, 'ASTM D4972 | pH');
  };

  /* ---------------- C1580 sulfate ---------------- */
  var SU_CAL = [0, 2, 5, 10, 15, 20, 30, 40];
  function suHTML() {
    var ch = SU_CAL.map(function (c, i) { return '<tr><td>' + c + '</td><td><input class="elk-in" type="number" step="any" id="su_cal_' + i + '"></td></tr>'; }).join('');
    var sp = ['A1', 'A2', 'B1', 'B2'].map(function (n) { return '<tr><td>' + n + '</td><td><input class="elk-in" type="number" step="any" id="su_W_' + n + '"></td><td><input class="elk-in" type="number" step="any" id="su_A_' + n + '" placeholder="' + (n.charAt(1) === '1' ? 10 : 20) + '"></td><td><input class="elk-in" type="number" step="any" id="su_rd_' + n + '"></td><td><input class="elk-in" type="number" step="any" id="su_M_' + n + '"></td></tr>'; }).join('');
    return head('C1580', 'الكبريتات الذائبة في التربة', 'Water-Soluble Sulfate in Soil (turbidimetric)', 'ASTM C1580-15 (من الملف اللي بعته المستخدم). الإصدار الحالي لم تُراجع فروقه') +
      '<div class="elk-card"><h2>منحنى المعايرة</h2><div class="elk-lbl">قراءة الجهاز لمحاليل 0 و2 و5 و10 و15 و20 و30 و40 mg/L (§8.1). منحنى لكل جهاز، والمنحنى بيتراجع مع كل سلسلة</div><div style="overflow:auto"><table class="elk-t"><thead><tr><th>SO4 (mg/L)</th><th>قراءة الجهاز (turbidity)</th></tr></thead><tbody>' + ch + '</tbody></table></div></div>' +
      '<div class="elk-card"><h2>العينات</h2><div class="elk-g3">' + inp('su_inst', 'الجهاز', 'turbidimeter / 420 nm', 'text') + inp('su_desc', 'وصف العينة', '', 'text') + '</div><div class="elk-lbl" style="margin-top:6px">العينة A حوالي 30 g والعينة B حوالي 3 g (أقرب 0.001 g). الحصة: 10 mL للـ A1 وB1، و20 mL للـ A2 وB2. أدخل قراءة الجهاز (تتحول عبر المنحنى) أو M مباشرة بالـ mg/L</div><div style="overflow:auto"><table class="elk-t"><thead><tr><th>العينة</th><th>W كتلة التربة (g)</th><th>A حجم الحصة (mL)</th><th>قراءة الجهاز</th><th>M (mg/L) مباشرة</th></tr></thead><tbody>' + sp + '</tbody></table></div>' + btns('su') + '<div id="su_out" class="elk-lbl" style="margin-top:8px"></div></div>';
  }
  var SU_LIM = { A1: [0.04, 0.33], A2: [0.02, 0.17], B1: [0.41, 3.33], B2: [0.21, 1.67] };
  NT.suCalc = function () {
    var cal = []; SU_CAL.forEach(function (c, i) { var r = num('su_cal_' + i); if (r !== null) cal.push([r, c]); }); cal.sort(function (a, b) { return a[0] - b[0]; });
    var interp = function (rd) { if (cal.length < 2) return null; var a = cal[0], b = cal[cal.length - 1]; for (var k = 0; k < cal.length - 1; k++) { if (rd >= cal[k][0] && rd <= cal[k + 1][0]) { a = cal[k]; b = cal[k + 1]; break; } if (rd > cal[k + 1][0]) { a = cal[k]; b = cal[k + 1]; } } return b[0] === a[0] ? null : a[1] + (b[1] - a[1]) * (rd - a[0]) / (b[0] - a[0]); };
    var res = []; ['A1', 'A2', 'B1', 'B2'].forEach(function (n) {
      var W = num('su_W_' + n), A = num('su_A_' + n) || (n.charAt(1) === '1' ? 10 : 20), rd = num('su_rd_' + n), M = num('su_M_' + n); if (!W) return; if (M === null && rd !== null) M = interp(rd); if (M === null) return;
      var P = 2.5 * M / (A * W), lim = SU_LIM[n], ok = P >= lim[0] && P <= lim[1]; res.push({ n: n, W: W, A: A, rd: rd, M: M, P: P, ok: ok, lim: lim, mR: M < 5 || M > 40 });
    });
    var o = $('su_out'); if (!res.length) { o.textContent = 'أدخل كتلة وقراءة لعينة واحدة على الأقل (ومنحنى المعايرة لو بتدخل قراءة الجهاز)'; return null; }
    var v = res.filter(function (x) { return x.ok; }), avg = v.length ? v.reduce(function (a, b) { return a + b.P; }, 0) / v.length : null;
    NT._su = { res: res, avg: avg, cal: cal, nv: v.length }; o.innerHTML = 'المتوسط للنتائج الصالحة = <b>' + (avg === null ? 'لا توجد نتيجة صالحة' : avg.toFixed(2) + ' % SO4') + '</b> (' + v.length + ' من ' + res.length + ')'; return NT._su;
  };
  NT.suDemo = function () {
    [0.1, 4, 10, 22, 33, 45, 66, 88].forEach(function (v, i) { sv('su_cal_' + i, v); }); sv('su_inst', 'Turbidimeter (ASSUMED)'); sv('su_desc', 'Demo soil (ASSUMED)');
    [['A1', 30.001, 10, 25], ['A2', 30.001, 20, 50], ['B1', 3.002, 10, 62], ['B2', 3.002, 20, 90]].forEach(function (r) { sv('su_W_' + r[0], r[1]); sv('su_A_' + r[0], r[2]); sv('su_rd_' + r[0], r[3]); }); NT.suCalc();
  };
  NT.suReport = function () {
    var r = NT.suCalc(); if (!r) { alert('احسب الأول'); return; } var P = elkProj();
    var p = common2('C1580', 'C1580-R01', 'Water-Soluble Sulfate in Soil', 'Turbidimetric method | الكبريتات الذائبة', 'ASTM C1580-15 | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Instrument', elkV('su_inst')], ['Sample description', elkV('su_desc')]]);
    p += elkSec('2', 'Specimens', 'P = 2.5·M / (A·W) (% SO4 in dried soil)');
    p += '<table class="dtbl"><thead><tr><th>Specimen</th><th>W (g)</th><th>A (mL)</th><th>Reading</th><th>M (mg/L)</th><th>P (% SO4)</th><th>Valid range (%)</th><th>Status</th></tr></thead><tbody>' + r.res.map(function (x) { return '<tr><td style="text-align:center">' + x.n + '</td><td>' + x.W + '</td><td>' + x.A + '</td><td>' + (x.rd === null ? '--' : x.rd) + '</td><td>' + x.M.toFixed(1) + (x.mR ? ' *' : '') + '</td><td style="font-weight:700">' + x.P.toFixed(3) + '</td><td>' + x.lim[0] + ' to ' + x.lim[1] + '</td><td>' + (x.ok ? 'Used' : 'Discarded') + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('3', 'Calibration curve', 'photometer reading vs SO4 (mg/L)');
    p += xy([{ pts: r.cal.map(function (c) { return [c[1], c[0]]; }) }].concat([{ pts: r.res.filter(function (x) { return x.rd !== null; }).map(function (x) { return [x.M, x.rd]; }), line: false, color: '#b00020' }]), 'SO4 (mg/L)', 'Photometer reading', { x0: 0, y0: 0, h: 420 });
    p += elkSec('4', 'Result', '');
    p += cardRow([['Water-soluble sulfate', 'SO4', r.avg === null ? '--' : r.avg.toFixed(2), '% by mass', 1], ['In mg per kg of soil', 'SO4', r.avg === null ? '--' : (Math.round(r.avg * 10000 / 100) * 100), 'mg/kg'], ['Valid results averaged', 'n', r.nv + ' / ' + r.res.length, '']]);
    p += '<div class="note">Per C1580-15 §10: results outside the limit for their specimen (A1 0.04-0.33 %, A2 0.02-0.17 %, B1 0.41-3.33 %, B2 0.21-1.67 %) are discarded and the rest averaged. Reported to the nearest 0.01 % or 100 mg/kg (§11.1). * M outside the 5 to 40 mg/L calibration range. Readings are converted by linear interpolation between calibration points (the standard asks for a calibration curve and does not name a fit). Edition -15 supplied by the user; a later edition was not checked.</div>';
    openRep('Water-Soluble Sulfate — ASTM C1580', 'SO4 C1580', p, 'ASTM C1580 | Sulfate');
  };

  /* ---------------- D7928 hydrometer report ---------------- */
  function gradSvg(rows, sep) {
    var th = TH(), W = 780, H = 320, ml = 52, mb = 34, mt = 10, mr = 14;
    var ds = rows.map(function (r) { return r.D; }), lo = Math.floor(Math.log10(Math.min.apply(null, ds)) - 0.05), hi = Math.max(lo + 2, Math.ceil(Math.log10(Math.max.apply(null, ds)) + 0.05));
    var X = function (d) { return ml + (Math.log10(d) - lo) / (hi - lo) * (W - ml - mr); }, Y = function (v) { return mt + (1 - v / 100) * (H - mt - mb); };
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" style="display:block;flex:none;width:100%;height:' + H + 'px;font-family:' + th.font + '"><rect x="' + ml + '" y="' + mt + '" width="' + (W - ml - mr) + '" height="' + (H - mt - mb) + '" fill="' + th.bg + '" stroke="' + th.frame + '" stroke-width="' + th.fw + '"/>';
    for (var i = 0; i <= 5; i++) { var v = i * 20; s += '<line x1="' + ml + '" x2="' + (W - mr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="' + th.grid + '" stroke-dasharray="' + th.gdash + '"/><text x="' + (ml - 4) + '" y="' + (Y(v) + 3) + '" font-size="10" text-anchor="end">' + v + '</text>'; }
    for (var k = lo; k <= hi; k++) { for (var m = 1; m < 10; m++) { var d = m * Math.pow(10, k); if (Math.log10(d) > hi + 1e-9) break; s += '<line x1="' + X(d) + '" x2="' + X(d) + '" y1="' + mt + '" y2="' + (H - mb) + '" stroke="' + (m === 1 ? th.gm : th.grid) + '"/>'; } s += '<text x="' + X(Math.pow(10, k)) + '" y="' + (H - mb + 13) + '" font-size="10" text-anchor="middle">' + Number(Math.pow(10, k).toPrecision(3)) + '</text>'; }
    var ser = [{ n: 'Nm (% of sedimentation specimen)', c: th.cols[0], k: 'N' }]; if (sep !== null && sep < 100) ser.push({ n: '% of total sample (combined basis)', c: th.cols[1], k: 'pass' });
    ser.forEach(function (sr, j) {
      var pts = rows.slice().sort(function (a, b) { return a.D - b.D; });
      s += '<polyline fill="none" stroke="' + sr.c + '" stroke-width="' + th.sw + '" stroke-dasharray="' + th.dash[j % 3] + '" stroke-linejoin="round" points="' + pts.map(function (p) { return X(p.D).toFixed(1) + ',' + Y(Math.max(0, Math.min(100, p[sr.k]))).toFixed(1); }).join(' ') + '"/>';
      pts.forEach(function (p) { s += mk(th, j, X(p.D), Y(Math.max(0, Math.min(100, p[sr.k]))), sr.c); });
      s += '<text x="' + (W - mr - 6) + '" y="' + (mt + 14 + j * 13) + '" font-size="10" text-anchor="end" fill="' + sr.c + '">' + sr.n + '</text>';
    });
    return s + '<text x="' + (ml + (W - ml - mr) / 2) + '" y="' + (H - 4) + '" font-size="11" text-anchor="middle">Particle diameter Dm (mm), log scale</text><text x="12" y="' + (mt + (H - mt - mb) / 2) + '" font-size="11" transform="rotate(-90 12 ' + (mt + (H - mt - mb) / 2) + ')" text-anchor="middle">Mass percent finer (%)</text></svg>' + regC({ type: 'xy', logx: true, series: ser.map(function (sr) { return { name: sr.n, color: sr.c, pts: rows.slice().sort(function (a, b) { return a.D - b.D; }).map(function (p) { return [p.D, Math.max(0, Math.min(100, p[sr.k]))]; }) }; }), xl: 'Particle diameter Dm (mm), log scale', yl: 'Mass percent finer (%)', y0: 0, y1: 100, h: H });
  }
  NT.hyDemo = function () { loadD422Demo(); calculateD422(); };
  NT.hyReport = function () {
    if (typeof calculateD422 === 'function') calculateD422();
    var r = window.d422Last; if (!r || !r.rows.length) { alert('أدخل القراءات واحسب الأول'); return; }
    var P = elkProj(), sv = function (id) { return elkV(id); };
    var p = common2('D7928', 'D7928-R01', 'Particle-Size Analysis by Sedimentation (Hydrometer)', 'Fine-grained portion of soils | تحليل الهيدروميتر', 'ASTM D7928-17 | ISO/IEC 17025:2017');
    p += elkSec('1', 'Project &amp; Sample Information', '');
    p += elkHeadInfo(P, [['Sample ID', P.sampleId || elkV('gpi_sampleId')], ['Test Date', P.testDate], ['Start (date, time)', sv('d422Start')], ['Preparation', sv('d422PrepSel')], ['Gs (' + sv('d422GsBasis') + ')', r.Gs]]);
    p += elkSec('2', 'Specimen and apparatus', '');
    p += elkInfo([['Hydrometer type / ID', r.type + ' / ' + sv('d422HydId')], ['Cylinder ID', sv('d422CylId')], ['Separation sieve', sv('d422Sieve')], ['Dispersant', sv('d422Disp')], ['Foam inhibitor', sv('d422Foam')],
      ['Dry mass Md (g)', r.Md.toFixed(2) + (r.mode === 'moist' ? ' (Mm ' + F(r.Mm, 2) + ' g, wc ' + F(r.wc, 1) + ' %, Eq 4)' : ' (Mdd ' + F(r.Mdd, 2) + ' − Mdisp ' + F(r.Mdisp, 2) + ', Eq 5)')], ['Vsp (cm³) / Ac (cm²)', r.Vsp + ' / ' + r.Ac], ['Vhb (cm³) / Cm', r.Vhb + ' / ' + r.Cm],
      ['r2 / r1 (readings)', r.r2 + ' / ' + r.r1], ['Hr2 / Hr1 (cm)', r.Hr2 + ' / ' + r.Hr1], [r.type === '151H' ? 'A (offset)' : 'B (offset)', r.AB === null ? 'control cylinder' : r.AB], ['Passing sep. sieve (% of total)', r.sep === null ? '--' : r.sep]]);
    p += elkSec('3', 'Hydrometer readings', r.type === '151H' ? 'Nm = Gs/(Gs−1)·Vsp/Md·ρc·(rm−rd,m)·100 (Eq 8)' : 'Nm = 0.6226·Gs/(Gs−1)·Vsp/Md·(rm−rd,m)·100/1000 (Eq 9) | Dm (Eq 11) | Hm (Eq 10)');
    var d4 = r.type === '151H' ? 4 : 1;
    p += '<table class="dtbl"><thead><tr><th>#</th><th>t (min)</th><th>T (°C)</th><th>rm</th><th>rd,m</th><th>Hm (cm)</th><th>Dm (mm)</th><th>Nm (%)</th><th>% of total</th></tr></thead><tbody>' + r.rows.map(function (x, i) { return '<tr><td style="text-align:center">' + (i + 1) + '</td><td>' + x.t + '</td><td>' + F(x.T, 1) + '</td><td>' + x.rm + '</td><td>' + x.rd.toFixed(d4) + '</td><td>' + Number(x.Hm.toPrecision(2)) + '</td><td>' + Number(x.D.toPrecision(2)) + '</td><td style="font-weight:700">' + Math.round(x.N) + '</td><td>' + x.pass.toFixed(1) + '</td></tr>'; }).join('') + '</tbody></table>';
    p += elkSec('4', 'Mass percent finer vs particle diameter', '');
    p += gradSvg(r.rows, r.sep);
    p += elkSec('5', 'Result', '');
    var pts = r.rows.slice().sort(function (a, b) { return a.D - b.D; }), clay = null;
    for (var i = 0; i < pts.length - 1; i++) if (0.002 >= pts[i].D && 0.002 <= pts[i + 1].D) { var f = (Math.log10(0.002) - Math.log10(pts[i].D)) / (Math.log10(pts[i + 1].D) - Math.log10(pts[i].D)); clay = pts[i].N + f * (pts[i + 1].N - pts[i].N); }
    p += cardRow([['Passing No.200 (75 µm)', 'Pp', r.Pp === null ? '--' : r.Pp.toFixed(1), '% (Eq 12)', 1], ['Finer than 0.002 mm (interpolated)', 'Nm', clay === null ? '--' : Math.round(clay), '% of specimen'], ['Dry mass', 'Md', r.Md.toFixed(2), 'g'], ['Readings', 'n', r.rows.length, '']]);
    p += '<div class="note">Equations 4 to 12 of D7928-17 (§12). ρc = ρw = 0.99821 g/cm³ (Note 24 prints 0.98821, taken as a typo against Eq 11). Dm and Hm to 2 significant digits, Nm to the nearest 1 % (§12). The "% of total" column is Nm × (% passing the separation sieve)/100 for combining with the sieve test; D7928 defers combining to D6913 (§1.3). Interpolation at 0.002 mm is on log diameter and is not part of the standard.' + (r.warn.length ? ' Notes: ' + E(r.warn.join('; ')) + '.' : '') + ' Replaces D422-63 (withdrawn 2016). Edition -17 supplied by the user; a later edition was not checked.</div>';
    openRep('Hydrometer Analysis — ASTM D7928', 'Hydrometer D7928', p, 'ASTM D7928 | Hydrometer');
  };

  function saveBar(code) {
    var lb = (NT.tabs.filter(function (t) { return t.code === code; })[0] || { label: code }).label.replace(/'/g, ''), bs = 'border:none;border-radius:7px;padding:6px 14px;font-size:.78rem;font-weight:700;cursor:pointer;font-family:inherit;color:#fff;';
    return '<div class="no-print" style="background:#6b5230;border-radius:10px;margin-bottom:16px;padding:8px 16px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px"><span style="color:#e6d5ae;font-size:.78rem;font-weight:700">' + lb + ' — حفظ / استيراد</span><div style="display:flex;gap:8px;flex-wrap:wrap"><button onclick="saveTabJSON(\'' + code + '\',\'' + lb + '\')" style="' + bs + 'background:#8a6d3b">حفظ هذا التبويب</button><button onclick="importTabJSON(\'' + code + '\')" style="' + bs + 'background:#a8863f">استيراد</button></div></div>';
  }
  NT.init = function () {
    var main = document.querySelector('main'); if (!main || $('sectionD2166')) return;
    [['D2166', ucsHTML], ['D1586', sptHTML], ['D2435', conHTML], ['D2850', uuHTML], ['D4767', cuHTML], ['D2434', permHTML], ['D5084', fpHTML], ['D6951', dcpHTML], ['D2974', orgHTML], ['D4253', rdHTML], ['D2573', vnHTML], ['D4972', phHTML], ['C1580', suHTML]].forEach(function (t) { var d = document.createElement('div'); d.id = 'section' + t[0]; d.className = 'hidden'; d.innerHTML = saveBar(t[0]) + t[1](); main.appendChild(d); });
    var nav = $('tabD3080') ? $('tabD3080').parentNode : null;
    if (nav) NT.tabs.forEach(function (t) { var b = document.createElement('button'); b.id = 'tab' + t.code; b.className = 'sb-item'; b.setAttribute('onclick', "switchTab('" + t.code + "')"); b.innerHTML = '<span class="sb-label">' + t.label + '</span>'; var ref = $('tabReport'); nav.insertBefore(b, ref && ref.parentNode === nav ? ref : null); });
  };
})();
