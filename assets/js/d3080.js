/* Direct shear test, ASTM D3080/D3080M-23 (consolidated drained).
   Per D3080 section 10: nominal shear stress = Fs/A (Eq. 4), nominal normal stress = Fn/A (Eq. 5),
   percent relative lateral displacement = 100*dh/D (Eq. 7), failure criterion 3.2.2,
   displacement rate Rd = df/tf (Eq. 3), tf = 50*t50 (Eq. 1) or 11.6*t90 (Eq. 2), Table 2 defaults.
   The strength envelope (phi, c) by least squares is NOT in D3080 (section 1.5 leaves it to the engineer): ASSUMED common practice. */

var DS_N = 5;                                   // specimen slots
var DS_TABLE2 = [                               // D3080 Table 2, minimum time to failure (min)
  { key: 'clean', label: 'SW, SP (أقل من 5% نواعم)', tf: 10 },
  { key: 'silty', label: 'SW-SM, SP-SM, SM (أكثر من 5% نواعم)', tf: 60 },
  { key: 'clayey', label: 'SC, ML, CL, SP-SC', tf: 200 },
  { key: 'plastic', label: 'MH, CH', tf: 24 * 60 }
];

function dsNum(v) { var x = parseFloat(String(v).replace(',', '.')); return isNaN(x) ? null : x; }

// Pure: parse "dh Fs [dv]" lines (space, comma, tab or semicolon separated)
function dsParseLines(txt) {
  var out = [];
  String(txt || '').split(/\r?\n/).forEach(function (ln) {
    var p = ln.trim().split(/[\s,;]+/).filter(function (s) { return s !== ''; });
    if (p.length < 2) return;
    var a = dsNum(p[0]), b = dsNum(p[1]), c = p.length > 2 ? dsNum(p[2]) : null;
    if (a === null || b === null) return;
    out.push({ dh: a, f: b, dv: c });
  });
  return out;
}

function dsTable2(key) { return DS_TABLE2.filter(function (r) { return r.key === key; })[0] || null; }

// Pure calculation. st = { shape, D, H, unitN, unitF, crit, origin, uscsKey, dfEntered, t50, t90, specs:[{sn, data, rate}] }
function dsCalc(st) {
  var out = { A: null, specs: [], env: null, checks: [], rate: null };
  var D = dsNum(st.D), H = dsNum(st.H);
  if (!D || D <= 0) { out.checks.push('❌ أدخل قطر الصندوق / ضلعه (mm)'); return out; }
  out.A = st.shape === 'square' ? D * D : Math.PI * D * D / 4;   // mm2
  var fMul = st.unitF === 'kN' ? 1000 : 1;   // SI only (D3080M): force in N or kN, stress in kPa
  var nMul = 1;
  // D3080 6.2.1 to 6.2.3 geometry
  if (D < 50) out.checks.push('❌ أقل بعد للعينة ' + D + ' mm — D3080 6.2.1 بيطلب 50 mm على الأقل (أو 10 أضعاف أكبر حبة).');
  if (H !== null) {
    if (H < 20) out.checks.push('❌ ارتفاع العينة ' + H + ' mm — D3080 6.2.2 بيطلب 20 mm على الأقل (وليس أقل من 6 أضعاف أكبر حبة).');
    if (D / H < 2) out.checks.push('❌ نسبة القطر/الارتفاع = ' + (D / H).toFixed(2) + ' — D3080 6.2.3 بيطلب 2.0 أو أكتر.');
  } else out.checks.push('ℹ️ ارتفاع العينة غير مدخل — لا يمكن فحص 6.2.2 و 6.2.3.');
  // Rate: Rd = df / tf (Eq. 3)
  var t2 = dsTable2(st.uscsKey);
  var df = dsNum(st.dfEntered); var dfAssumed = false;
  if (df === null) { df = Math.max(5, 0.10 * D); dfAssumed = true; }     // 9.10.4 guide: 10 to 20 % of length, at least 5 mm. 10 % is ASSUMED
  var t50 = dsNum(st.t50), t90 = dsNum(st.t90), tf = null, tfSrc = '';
  if (t50) { tf = 50 * t50; tfSrc = 'Eq. 1 (tf = 50·t50)'; }
  else if (t90) { tf = 11.6 * t90; tfSrc = 'Eq. 2 (tf = 11.6·t90)'; }
  else if (t2) { tf = t2.tf; tfSrc = 'Table 2'; }
  if (tf) out.rate = { df: df, dfAssumed: dfAssumed, tf: tf, tfSrc: tfSrc, Rd: df / tf };
  if (tf && t2 && tfSrc !== 'Table 2' && tf < t2.tf) out.checks.push('⚠️ tf المحسوب = ' + tf.toFixed(0) + ' دقيقة أقل من جدول 2 (' + t2.tf + ' دقيقة) — Note 14: اتأكد من منحنى التسوية قبل ما تعتمد المعدل.');
  if (!tf) out.checks.push('ℹ️ اختار نوع التربة (جدول 2) أو أدخل t50 / t90 علشان يتحسب أقصى معدل إزاحة.');
  var pts = [];
  (st.specs || []).forEach(function (s, i) {
    var sn = dsNum(s.sn), rows = dsParseLines(s.data);
    if (sn === null && !rows.length) return;
    var snk = sn === null ? null : sn * nMul;
    var r = { i: i + 1, sn: snk, rows: [], peak: null, tauf: null, crit: '', warn: [] };
    rows.forEach(function (p) {
      r.rows.push({ dh: p.dh, Pd: 100 * p.dh / D, tau: p.f * fMul / out.A * 1000, dv: p.dv });
    });
    if (snk === null) r.warn.push('❌ الإجهاد العمودي غير مدخل للعينة ' + (i + 1));
    if (!r.rows.length) r.warn.push('❌ مفيش قراءات للعينة ' + (i + 1));
    else {
      var mi = 0; r.rows.forEach(function (p, k) { if (p.tau > r.rows[mi].tau) mi = k; });
      var maxPd = Math.max.apply(null, r.rows.map(function (p) { return p.Pd; }));
      r.maxPd = maxPd;
      var at10 = dsInterp(r.rows, 10);
      var noPeak = mi === r.rows.length - 1;
      var mode = st.crit || 'auto';
      if (mode === 'peak' || (mode === 'auto' && !noPeak)) { r.tauf = r.rows[mi].tau; r.dhf = r.rows[mi].dh; r.Pdf = r.rows[mi].Pd; r.crit = 'peak'; }
      else {
        if (at10 !== null) { r.tauf = at10; r.dhf = 0.1 * D; r.Pdf = 10; r.crit = '10%'; }
        else { r.tauf = r.rows[mi].tau; r.dhf = r.rows[mi].dh; r.Pdf = r.rows[mi].Pd; r.crit = 'max (<10%)'; }
      }
      if (maxPd < 10) r.warn.push('❌ العينة ' + (i + 1) + ' اتقصت لحد ' + maxPd.toFixed(1) + '% فقط — D3080 9.11.5 بيطلب 10% إزاحة نسبية على الأقل.');
      if (mode === 'auto' && noPeak && at10 !== null) r.warn.push('ℹ️ العينة ' + (i + 1) + ': مفيش peak، اتاخدت قيمة الإجهاد عند 10% إزاحة (D3080 3.2.2).');
      var rt = dsNum(s.rate);
      if (rt !== null && out.rate && rt > out.rate.Rd * 1.0001) r.warn.push('❌ العينة ' + (i + 1) + ': معدل القص ' + rt + ' mm/min أسرع من الأقصى ' + out.rate.Rd.toFixed(4) + ' mm/min (Eq. 3) — مش drained.');
      if (rt === null && out.rate) r.warn.push('ℹ️ العينة ' + (i + 1) + ': معدل القص غير مدخل (الأقصى المسموح ' + out.rate.Rd.toFixed(4) + ' mm/min).');
      if (rt !== null && r.dhf) r.tfActual = r.dhf / rt;
      if (r.tfActual !== undefined && out.rate && r.tfActual < out.rate.tf * 0.999) r.warn.push('❌ العينة ' + (i + 1) + ': زمن الوصول للانهيار ≈ ' + r.tfActual.toFixed(0) + ' دقيقة أقل من tf المطلوب ' + out.rate.tf.toFixed(0) + ' دقيقة.');
      if (snk !== null) pts.push({ x: snk, y: r.tauf });
    }
    out.specs.push(r);
  });
  out.specs.forEach(function (s) { s.warn.forEach(function (w) { out.checks.push(w); }); });
  if (pts.length) out.env = dsFit(pts, !!st.origin);
  if (pts.length === 1) out.checks.push('ℹ️ عينة واحدة بس — مش ممكن يتحسب φ و c.');
  else if (pts.length === 2) out.checks.push('ℹ️ D3080 1.5: عادة 3 عينات أو أكتر بأحمال عمودية مختلفة. عندك ' + pts.length + '.');
  if (out.env && out.env.c < 0 && !st.origin) out.checks.push('⚠️ التقاطع c سالب (' + out.env.c.toFixed(1) + ' kPa) — قيمة غير منطقية فيزيائيًا؛ فكّر في تفعيل "مرور الخط بنقطة الأصل" للتربة غير المتماسكة.');
  return out;
}

// Linear interpolation of tau at a given Pd (null if not reached)
function dsInterp(rows, Pd) {
  var r = rows.slice().sort(function (a, b) { return a.Pd - b.Pd; });
  if (r[r.length - 1].Pd < Pd) return null;
  for (var k = 1; k < r.length; k++) {
    if (r[k].Pd >= Pd && r[k - 1].Pd <= Pd) {
      var d = r[k].Pd - r[k - 1].Pd;
      return d === 0 ? r[k].tau : r[k - 1].tau + (r[k].tau - r[k - 1].tau) * (Pd - r[k - 1].Pd) / d;
    }
  }
  return r[0].Pd >= Pd ? r[0].tau : null;
}

// Least squares line tau = c + sigma * tan(phi). ASSUMED method (not in D3080)
function dsFit(pts, origin) {
  var n = pts.length, sx = 0, sy = 0, sxx = 0, sxy = 0, i;
  for (i = 0; i < n; i++) { sx += pts[i].x; sy += pts[i].y; sxx += pts[i].x * pts[i].x; sxy += pts[i].x * pts[i].y; }
  var m, b;
  if (n < 2) return null;
  if (origin) { m = sxy / sxx; b = 0; }
  else {
    var den = n * sxx - sx * sx; if (Math.abs(den) < 1e-12) return null;
    m = (n * sxy - sx * sy) / den; b = (sy - m * sx) / n;
  }
  var ym = sy / n, sst = 0, ssr = 0;
  for (i = 0; i < n; i++) { sst += Math.pow(pts[i].y - ym, 2); ssr += Math.pow(pts[i].y - (b + m * pts[i].x), 2); }
  return { m: m, c: b, phi: Math.atan(m) * 180 / Math.PI, r2: sst > 0 ? 1 - ssr / sst : null, n: n, origin: origin, pts: pts };
}

// ───────────── DOM ─────────────
function dsEl(id) { return document.getElementById(id); }
function dsVal(id) { var e = dsEl(id); return e ? e.value : ''; }
function dsReadState() {
  var st = { shape: dsVal('ds_shape') || 'circle', D: dsVal('ds_D'), H: dsVal('ds_H'), unitF: dsVal('ds_unitF') || 'N',
    crit: dsVal('ds_crit') || 'auto', origin: !!(dsEl('ds_origin') || {}).checked, uscsKey: dsVal('ds_uscsKey'), dfEntered: dsVal('ds_df'), t50: dsVal('ds_t50'), t90: dsVal('ds_t90'), specs: [] };
  for (var i = 1; i <= DS_N; i++) st.specs.push({ sn: dsVal('ds_sn' + i), data: dsVal('ds_data' + i), rate: dsVal('ds_rate' + i) });
  return st;
}
function dsInfo() {
  var g = dsVal;
  return { bh: g('ds_bh'), sample: g('ds_sample'), depth: g('ds_depth'), desc: g('ds_desc'), prep: g('ds_prep'), app: g('ds_app'), by: g('ds_by'),
    date: g('ds_date'), mass: g('ds_mass'), wc: g('ds_wc'), H: g('ds_H'), D: g('ds_D'), shape: g('ds_shape') };
}

// Tiny SVG plot helper
function dsNice(max) { if (!(max > 0)) return 1; var p = Math.pow(10, Math.floor(Math.log(max) / Math.LN10)), f = max / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
function dsPlot(opt) {   // opt: {w,h,xl,yl,title,xmax,ymax,series:[{pts,line,dot,color,dash}]}
  var W = opt.w, H = opt.h, L = 52, R = 12, T = 24, B = 40, pw = W - L - R, ph = H - T - B;
  var xmax = opt.xmax, ymax = opt.ymax, o = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" font-family="Arial" font-size="9">';
  o += '<text x="' + W / 2 + '" y="13" text-anchor="middle" font-size="11" font-weight="700">' + opt.title + '</text>';
  o += '<rect class="gx-bg" x="' + L + '" y="' + T + '" width="' + pw + '" height="' + ph + '" fill="#f6f7f9" stroke="#000"/>';
  var X = function (v) { return L + v / xmax * pw; }, Y = function (v) { return T + ph - v / ymax * ph; };
  for (var k = 0; k <= 5; k++) {
    var xv = xmax * k / 5, yv = ymax * k / 5;
    o += '<line x1="' + X(xv) + '" y1="' + T + '" x2="' + X(xv) + '" y2="' + (T + ph) + '" stroke="#ccc" stroke-width=".5" class="gx-grid"/><text x="' + X(xv) + '" y="' + (T + ph + 12) + '" text-anchor="middle">' + +xv.toPrecision(3) + '</text>';
    o += '<line x1="' + L + '" y1="' + Y(yv) + '" x2="' + (L + pw) + '" y2="' + Y(yv) + '" stroke="#ccc" stroke-width=".5" class="gx-grid"/><text x="' + (L - 4) + '" y="' + (Y(yv) + 3) + '" text-anchor="end">' + +yv.toPrecision(3) + '</text>';
  }
  o += '<text x="' + (L + pw / 2) + '" y="' + (H - 6) + '" text-anchor="middle" font-weight="700">' + opt.xl + '</text>';
  o += '<text transform="translate(11 ' + (T + ph / 2) + ') rotate(-90)" text-anchor="middle" font-weight="700">' + opt.yl + '</text>';
  (opt.series || []).forEach(function (s) {
    var c = s.color || '#000';
    if (s.line && s.pts.length > 1) o += '<polyline fill="none" stroke="' + c + '" stroke-width="1.3"' + (s.dash ? ' stroke-dasharray="5 3"' : '') + ' points="' + s.pts.map(function (p) { return X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1); }).join(' ') + '"/>';
    if (s.dot) s.pts.forEach(function (p) { o += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="3" fill="' + c + '"/><text class="gx-pt" x="' + (X(p.x) + 4).toFixed(1) + '" y="' + (Y(p.y) - 5).toFixed(1) + '" font-size="8" font-weight="700" fill="#1f2430">' + +p.y.toFixed(1) + '</text>'; });
    if (s.line && s.label && s.pts.length > 1) { var pk = s.pts.reduce(function (a, b) { return b.y > a.y ? b : a; }); o += '<circle class="gx-pt" cx="' + X(pk.x).toFixed(1) + '" cy="' + Y(pk.y).toFixed(1) + '" r="2.5" fill="' + c + '"/><text class="gx-pt" x="' + X(pk.x).toFixed(1) + '" y="' + (Y(pk.y) + 11).toFixed(1) + '" text-anchor="end" font-size="8" font-weight="700" fill="' + c + '">' + +pk.y.toFixed(1) + '</text>'; }
    if (s.label && s.pts.length) { var q = s.pts[s.pts.length - 1]; o += '<text x="' + (X(q.x) - 3) + '" y="' + (Y(q.y) - 4) + '" text-anchor="end" fill="' + c + '" font-size="8">' + s.label + '</text>'; }
  });
  return o + '</svg>';
}
var DS_COLORS = ['#1d4ed8', '#dc2626', '#059669', '#0e7490', '#d97706'];
function dsCurvesSVG(res, w, h) {
  var xm = 0, ym = 0, ser = [];
  res.specs.forEach(function (s, k) {
    var pts = s.rows.map(function (p) { return { x: p.Pd, y: p.tau }; });
    pts.forEach(function (p) { xm = Math.max(xm, p.x); ym = Math.max(ym, p.y); });
    ser.push({ pts: pts, line: true, color: DS_COLORS[k % 5], label: s.sn === null ? '' : 'σn=' + +s.sn.toFixed(0) });
  });
  return dsPlot({ w: w, h: h, title: 'SHEAR STRESS vs. % RELATIVE LATERAL DISPLACEMENT', xl: 'Relative lateral displacement (%)', yl: 'Shear stress τ (kPa)', xmax: dsNice(xm), ymax: dsNice(ym * 1.05), series: ser });
}
function dsEnvelopeSVG(res, w, h) {
  var xm = 0, ym = 0, pts = [];
  res.specs.forEach(function (s) { if (s.sn !== null && s.tauf !== null) { pts.push({ x: s.sn, y: s.tauf }); xm = Math.max(xm, s.sn); ym = Math.max(ym, s.tauf); } });
  var X = dsNice(xm * 1.05), ser = [{ pts: pts, dot: true, color: '#000' }];
  if (res.env) {
    var e = res.env, Y2 = e.c + e.m * X, Yl = Math.max(e.c, 0);
    ym = Math.max(ym, Y2 > 0 ? Math.min(Y2, ym * 1.3) : ym);
    ser.push({ pts: [{ x: 0, y: e.c }, { x: X, y: e.c + e.m * X }], line: true, color: '#dc2626', dash: true });
  }
  return dsPlot({ w: w, h: h, title: 'NORMAL STRESS vs. SHEAR STRESS AT FAILURE', xl: 'Nominal normal stress σn (kPa)', yl: 'Shear stress at failure τf (kPa)', xmax: X, ymax: dsNice(ym * 1.1), series: ser });
}

function dsFmt(v, n) { return (v === null || v === undefined || isNaN(v)) ? '' : v.toFixed(n); }

function dsRun() {
  var st = dsReadState(), res = dsCalc(st), el = dsEl('ds_out'); if (!el) return res;
  var h = '', e = (typeof blEsc === 'function') ? blEsc : function (s) { return String(s); };
  if (res.checks.length) h += '<div style="margin-bottom:10px">' + res.checks.map(function (c) { return '<div style="padding:5px 9px;margin-bottom:4px;border-radius:6px;font-size:.8rem;background:' + (c.indexOf('❌') === 0 ? '#fee2e2' : c.indexOf('⚠️') === 0 ? '#fef3c7' : '#e0f2fe') + '">' + e(c) + '</div>'; }).join('') + '</div>';
  if (res.A) h += '<div style="font-size:.8rem;margin-bottom:8px">مساحة الصندوق A = <b>' + res.A.toFixed(1) + '</b> mm² (' + (st.shape === 'square' ? 'مربع' : 'دائري') + ')'
    + (res.rate ? ' &nbsp;|&nbsp; tf = <b>' + res.rate.tf.toFixed(0) + '</b> دقيقة (' + e(res.rate.tfSrc) + ') &nbsp;|&nbsp; df = <b>' + res.rate.df.toFixed(2) + '</b> mm' + (res.rate.dfAssumed ? ' (ASSUMED 10% من D، 9.10.4 دليل 10–20%)' : '') + ' &nbsp;|&nbsp; Rd,max = <b>' + res.rate.Rd.toFixed(4) + '</b> mm/min' : '') + '</div>';
  if (res.specs.length) {
    h += '<table style="border-collapse:collapse;width:100%;font-size:.8rem;margin-bottom:10px"><tr style="background:#1e3a5f;color:#fff">' + ['#', 'σn (kPa)', 'τf (kPa)', 'dh عند الانهيار (mm)', '% إزاحة', 'المعيار'].map(function (t) { return '<th style="padding:5px;border:1px solid #cbd5e1">' + t + '</th>'; }).join('') + '</tr>';
    res.specs.forEach(function (s) {
      h += '<tr>' + [s.i, dsFmt(s.sn, 1), dsFmt(s.tauf, 1), dsFmt(s.dhf, 2), dsFmt(s.Pdf, 1), s.crit].map(function (t) { return '<td style="padding:4px;border:1px solid #cbd5e1;text-align:center">' + t + '</td>'; }).join('') + '</tr>';
    });
    h += '</table>';
    h += '<div style="display:flex;flex-wrap:wrap;gap:12px">' + dsCurvesSVG(res, 420, 280) + dsEnvelopeSVG(res, 420, 280) + '</div>';
  }
  if (res.env) {
    var v = res.env;
    h += '<div style="margin-top:10px;padding:10px;background:#ecfdf5;border:1px solid #10b981;border-radius:8px;font-size:.9rem">'
      + 'φ′ = <b>' + v.phi.toFixed(1) + '°</b> &nbsp; c′ = <b>' + v.c.toFixed(1) + ' kPa</b>'
      + (v.r2 !== null ? ' &nbsp; R² = ' + v.r2.toFixed(3) : '') + ' &nbsp; عدد النقاط ' + v.n
      + '<div style="font-size:.72rem;color:#475569;margin-top:4px">ASSUMED: الخط المستقيم بطريقة المربعات الصغرى من اختيار البرنامج — D3080 1.5 بيسيب تفسير النتائج للمهندس.</div></div>';
  }
  el.innerHTML = h || '<div style="color:#6b7280">أدخل بيانات العينات علشان تظهر النتائج.</div>';
  return res;
}

function dsFromRegister() {
  if (typeof srFind !== 'function') return;
  var r = srFind(dsVal('ds_bh'), { sampleNo: dsVal('ds_sample'), from: dsVal('ds_depth'), to: (parseFloat(dsVal('ds_depth')) || 0) + 0.01 });
  if (!r) { alert('مفيش صف مطابق في سجل بيانات التربة (الجسة + العينة)'); return; }
  var sym = srSymbol(r), name = srGroup(r), set = function (id, v) { var el = dsEl(id); if (el) el.value = v; };
  if (name) set('ds_desc', name);
  if (r.wc !== '' && r.wc !== undefined) set('ds_wc', r.wc);
  var s = (sym || '').toUpperCase(), k = '';
  if (/^(SW|SP)$/.test(s)) k = 'clean'; else if (/^(SW-SM|SP-SM|SM)$/.test(s)) k = 'silty';
  else if (/^(SC|ML|CL|SP-SC)$/.test(s)) k = 'clayey'; else if (/^(MH|CH)$/.test(s)) k = 'plastic';
  if (k) set('ds_uscsKey', k);
  dsRun();
}

function dsLoadDemo() {
  var set = function (id, v) { var el = dsEl(id); if (el) el.value = v; };
  if (typeof demoProject === 'function') demoProject();
  set('ds_bh', 'BH2'); set('ds_sample', 'B-2-2'); set('ds_depth', '2.0'); set('ds_desc', 'Poorly graded sand, light brown, dry, medium dense (DEMO)');
  set('ds_prep', 'reconstituted'); set('ds_app', 'DEMO-01'); set('ds_by', 'Tech');
  set('ds_shape', 'square'); set('ds_D', 60); set('ds_H', 20); set('ds_mass', '130'); set('ds_wc', 2.6);   // mass 130 g ASSUMED
  set('ds_unitF', 'N'); set('ds_uscsKey', 'clean'); set('ds_crit', 'auto'); set('ds_df', ''); set('ds_t50', ''); set('ds_t90', '');
  var phi = 33 * Math.PI / 180, c = 4, A = 3600, sns = [50, 100, 200];   // ASSUMED demo numbers
  sns.forEach(function (sn, k) {
    var tf = c + sn * Math.tan(phi), lines = [];
    [0.1, 0.2, 0.3, 0.4, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8].forEach(function (dh) {
      var tau = tf * 1.1 * dh / (dh + 1.0);   // ASSUMED hyperbolic demo curve, no peak
      lines.push(dh + ' ' + (tau * A / 1000).toFixed(1));
    });
    set('ds_sn' + (k + 1), sn); set('ds_data' + (k + 1), lines.join('\n')); set('ds_rate' + (k + 1), 0.3);
  });
  for (var i = 4; i <= DS_N; i++) { set('ds_sn' + i, ''); set('ds_data' + i, ''); set('ds_rate' + i, ''); }
  dsBuildGrid();
  dsRun();
}

// Print sheet (A4)
function dsBuildPageHTML(ctx) {
  var st = dsReadState(), res = dsCalc(st), inf = dsInfo(), e = blEsc;
  if (!res.specs.length) return '';
  var head = (typeof blpHeadGrid === 'function' ? blpHeadGrid(ctx, (typeof blpProjDate === 'function' ? blpProjDate(ctx).projNo : ''), (typeof blpFmtDate === 'function' ? blpFmtDate(inf.date || ctx.testDate) : '')) : '');
  var kv = function (k, v) { return '<tr><td class="k" style="width:150px">' + k + '</td><td style="padding:5px 8px">' + e(v || '') + '</td></tr>'; };
  var o = '<div class="pg wcp"><h1 style="font-size:20px;margin:40px 0 4px">DIRECT SHEAR TEST</h1><div style="text-align:center;font-size:11px;font-weight:700;margin-bottom:22px">ASTM D3080/D3080M · Consolidated Drained</div>' + head;
  o += '<table class="chem" style="margin-bottom:14px;font-size:12px">' + kv('BORE HOLE / SAMPLE', (inf.bh || '') + ' / ' + (inf.sample || '')) + kv('DEPTH (m)', inf.depth) + kv('SOIL DESCRIPTION', inf.desc)
    + kv('SPECIMEN', (inf.prep || '') + ' · ' + (st.shape === 'square' ? 'square ' : 'circular ') + inf.D + ' mm × H ' + inf.H + ' mm') + kv('APPARATUS / TESTED BY', (inf.app || '') + (inf.by ? ' / ' + inf.by : '')) + '</table>';
  o += '<table class="data" style="margin-bottom:12px"><tr><th>#</th><th>σn (kPa)</th><th>τf (kPa)</th><th>dh at failure (mm)</th><th>Failure criterion</th></tr>';
  res.specs.forEach(function (s) { o += '<tr><td>' + s.i + '</td><td>' + dsFmt(s.sn, 1) + '</td><td>' + dsFmt(s.tauf, 1) + '</td><td>' + dsFmt(s.dhf, 2) + '</td><td>' + e(s.crit) + '</td></tr>'; });
  o += '</table>';
  o += '<div style="display:flex;gap:6px;justify-content:center">' + dsCurvesSVG(res, 340, 250) + dsEnvelopeSVG(res, 340, 250) + '</div>';
  if (res.env) o += '<div style="border:2px solid #000;margin-top:12px;padding:10px;font-size:15px;font-weight:700;text-align:center">φ′ = ' + res.env.phi.toFixed(1) + '° &nbsp;&nbsp;&nbsp; c′ = ' + res.env.c.toFixed(1) + ' kPa</div>'
    + '<div style="font-size:10px;margin-top:6px">Envelope: least-squares line through the failure points' + (res.env.origin ? ' forced through the origin' : '') + ' (interpretation by the engineer, D3080 §1.5). Nominal stresses on the box area (D3080 §3.2.3, §3.2.4).</div>';
  o += '</div>';
  // page 2: reading tables (D3080 11.4.2)
  var per = 40;
  o += '<div class="pg wcp"><h1 style="font-size:18px;margin:36px 0 12px">DIRECT SHEAR TEST — READINGS</h1><div style="display:flex;gap:6px;font-size:9px">';
  res.specs.forEach(function (s) {
    o += '<table class="data" style="width:' + (100 / res.specs.length) + '%"><tr><th colspan="3" style="font-size:10px">#' + s.i + ' σn = ' + dsFmt(s.sn, 1) + ' kPa</th></tr><tr><th>dh (mm)</th><th>Pd (%)</th><th>τ (kPa)</th></tr>';
    s.rows.slice(0, per).forEach(function (p) { o += '<tr><td style="height:15px;padding:1px">' + p.dh + '</td><td>' + p.Pd.toFixed(2) + '</td><td>' + p.tau.toFixed(1) + '</td></tr>'; });
    o += '</table>';
  });
  return o + '</div></div>';
}
function dsOpenPage() {
  var h = dsBuildPageHTML(blpCtx());
  if (!h) { alert('أدخل بيانات العينات الأول'); return; }
  blpOpen('Direct Shear Test D3080', h);
}

// dsReport() now lives in elkreport.js (blue Elkasaby style)

// Excel export (ExcelJS, same library the other tabs use)
async function dsExportExcel() {
  var st = dsReadState(), res = dsCalc(st), inf = dsInfo();
  if (!res.specs.length) { alert('أدخل بيانات العينات الأول'); return; }
  if (typeof ExcelJS === 'undefined') { alert('ExcelJS غير محمّل'); return; }
  var wb = new ExcelJS.Workbook(); wb.creator = 'Elkasaby Geotechnical & Materials Testing System'; wb.created = new Date();
  var ws = wb.addWorksheet('Direct shear D3080M', { pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1 } });
  ws.columns = [{ width: 26 }, { width: 16 }, { width: 16 }, { width: 24 }, { width: 18 }, { width: 18 }, { width: 18 }];
  var hdr = function (r) { r.eachCell({ includeEmpty: false }, function (c) { c.font = { bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } }; c.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }; }); r.height = 30; };
  var t = ws.addRow(['Direct Shear Test — ASTM D3080/D3080M (consolidated drained, SI units)']); t.font = { bold: true, size: 14 }; ws.mergeCells('A1:G1');
  var c = blpCtx();
  [['Project', c.project], ['Client', c.client], ['Location', c.location], ['Borehole / Sample', (inf.bh || '') + ' / ' + (inf.sample || '')], ['Depth (m)', inf.depth], ['Description', inf.desc],
   ['Specimen', (st.shape === 'square' ? 'square ' : 'circular ') + inf.D + ' mm, H ' + inf.H + ' mm'], ['Box area A (mm²)', +res.A.toFixed(1)]].forEach(function (r) { var x = ws.addRow(r); x.getCell(1).font = { bold: true }; });
  ws.addRow([]);
  hdr(ws.addRow(['#', 'σn (kPa)', 'τf (kPa)', 'dh at failure (mm)', '% displacement', 'Criterion']));
  res.specs.forEach(function (s) { ws.addRow([s.i, s.sn === null ? '' : +s.sn.toFixed(1), s.tauf === null ? '' : +s.tauf.toFixed(1), s.dhf === undefined ? '' : +s.dhf.toFixed(2), s.Pdf === undefined ? '' : +s.Pdf.toFixed(1), s.crit]); });
  if (res.env) {
    ws.addRow([]); var a = ws.addRow(['φ′ (deg)', +res.env.phi.toFixed(1)]); a.font = { bold: true }; var b = ws.addRow(['c′ (kPa)', +res.env.c.toFixed(1)]); b.font = { bold: true };
    ws.addRow(['Envelope: least-squares line (interpretation by the engineer, D3080 §1.5)']);
  }
  if (res.checks.length) { ws.addRow([]); ws.addRow(['Checks']).font = { bold: true }; res.checks.forEach(function (k) { ws.addRow([k]); }); }
  // charts as images (SVG -> PNG)
  var addSvg = function (svg, w, h, row) {
    return new Promise(function (ok) {
      try {
        var img = new Image(); var url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
        img.onload = function () {
          var cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2; var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
          var id = wb.addImage({ base64: cv.toDataURL('image/png'), extension: 'png' });
          ws.addImage(id, { tl: { col: 0, row: row }, ext: { width: w, height: h } }); URL.revokeObjectURL(url); ok();
        };
        img.onerror = function () { ok(); };
        img.src = url;
      } catch (e) { ok(); }
    });
  };
  var row = ws.rowCount + 2;
  await addSvg(dsCurvesSVG(res, 420, 280), 420, 280, row);
  await addSvg(dsEnvelopeSVG(res, 420, 280), 420, 280, row + 15);
  // readings
  var ws2 = wb.addWorksheet('Readings');
  res.specs.forEach(function (s, k) {
    var c0 = k * 4 + 1;
    ws2.getCell(1, c0).value = 'Specimen ' + s.i + ' (σn = ' + (s.sn === null ? '' : s.sn.toFixed(1)) + ' kPa)'; ws2.getCell(1, c0).font = { bold: true };
    ['dh (mm)', '% disp.', 'τ (kPa)'].forEach(function (h, j) { ws2.getCell(2, c0 + j).value = h; ws2.getCell(2, c0 + j).font = { bold: true }; });
    s.rows.forEach(function (p, i) { ws2.getCell(3 + i, c0).value = p.dh; ws2.getCell(3 + i, c0 + 1).value = +p.Pd.toFixed(2); ws2.getCell(3 + i, c0 + 2).value = +p.tau.toFixed(1); });
  });
  var buf = await ELKCT.restyle(wb).xlsx.writeBuffer();
  var a2 = document.createElement('a'); a2.href = URL.createObjectURL(new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  a2.download = 'direct_shear_D3080M.xlsx'; a2.click();
}

// ───────────── readings grid (table layout over the hidden textareas; paste from Excel works) ─────────────
var DS_ROWS = 16, DS_SYNC = [];
function dsGridCols() { return DS_N * 3; }
function dsGParse(txt) {
  return String(txt || '').split(/\r?\n/).map(function (l) { return l.trim().split(/[\s,;\t]+/).filter(function (x) { return x !== ''; }); }).filter(function (a) { return a.length; });
}
function dsBuildGrid() {
  var wrap = dsEl('ds_gridwrap'); if (!wrap) return;
  var hold = dsEl('ds_cards');
  if (hold) for (var q = 1; q <= DS_N; q++) { ['ds_sn', 'ds_rate'].forEach(function (p) { var e = dsEl(p + q); if (e && wrap.contains(e)) hold.appendChild(e); }); }
  var lines = [], maxL = 0;
  for (var i = 1; i <= DS_N; i++) { lines[i] = dsGParse(dsVal('ds_data' + i)); maxL = Math.max(maxL, lines[i].length); DS_SYNC[i] = dsVal('ds_data' + i); }
  var rows = Math.max(DS_ROWS, maxL + 2);
  var th = 'border:1px solid #94a3b8;padding:3px 4px;font-size:.74rem;background:#e2e8f0;white-space:nowrap', td = 'border:1px solid #cbd5e1;padding:0';
  var inp = 'width:62px;border:none;padding:3px 4px;font-size:.78rem;text-align:center;background:transparent;outline:none';
  var t = '<table id="ds_grid" style="border-collapse:collapse;min-width:100%"><thead><tr><th style="' + th + '" rowspan="3">#</th>';
  for (i = 1; i <= DS_N; i++) t += '<th colspan="3" style="' + th + ';background:#1e3a5f;color:#fff">العينة ' + i + ' <button type="button" onclick="dsClearSpec(' + i + ')" title="مسح القراءات" style="border:none;background:none;color:#fca5a5;cursor:pointer">✖</button></th>';
  t += '</tr><tr>';
  for (i = 1; i <= DS_N; i++) t += '<th colspan="3" style="' + th + '"><span style="font-weight:600">σn (kPa)</span> <span id="ds_hsn' + i + '"></span> &nbsp; <span style="font-weight:600">rate (mm/min)</span> <span id="ds_hrt' + i + '"></span></th>';
  t += '</tr><tr>';
  for (i = 1; i <= DS_N; i++) t += '<th style="' + th + '">dh (mm)</th><th style="' + th + '">Fs</th><th style="' + th + '">dv (mm)</th>';
  t += '</tr></thead><tbody>';
  for (var r = 0; r < rows; r++) {
    t += '<tr style="background:' + (r % 2 ? '#f8fafc' : '#fff') + '"><td style="' + td + ';text-align:center;font-size:.7rem;color:#64748b;padding:0 4px">' + (r + 1) + '</td>';
    for (i = 1; i <= DS_N; i++) for (var c = 0; c < 3; c++) {
      var v = (lines[i][r] && lines[i][r][c] !== undefined) ? lines[i][r][c] : '';
      t += '<td style="' + td + '"><input data-s="' + i + '" data-r="' + r + '" data-c="' + c + '" value="' + blEsc(v) + '" inputmode="decimal" style="' + inp + '" oninput="dsGridInput(' + i + ')" onpaste="dsGridPaste(event,this)"></td>';
    }
    t += '</tr>';
  }
  t += '</tbody></table><div style="margin-top:6px;display:flex;gap:8px;align-items:center"><button type="button" onclick="DS_ROWS+=10;dsBuildGrid()" style="background:#0369a1;border:none;border-radius:6px;padding:4px 10px;font-size:.75rem;font-weight:700;color:#fff;cursor:pointer">+ 10 أسطر</button><span style="font-size:.72rem;color:#64748b">الصق من Excel في أي خانة (dh و Fs و dv)، والباقي بيتوزع تلقائيًا.</span></div>';
  wrap.innerHTML = t;
  for (i = 1; i <= DS_N; i++) {   // move the existing sigma-n and rate inputs into the header (ids and values kept)
    var a = dsEl('ds_sn' + i), b = dsEl('ds_rate' + i), ha = dsEl('ds_hsn' + i), hb = dsEl('ds_hrt' + i);
    if (a && ha) { a.style.cssText = 'width:64px;border:1px solid #cbd5e1;border-radius:4px;padding:2px 4px;font-size:.76rem;text-align:center'; ha.appendChild(a); }
    if (b && hb) { b.style.cssText = 'width:52px;border:1px solid #cbd5e1;border-radius:4px;padding:2px 4px;font-size:.76rem;text-align:center'; hb.appendChild(b); }
  }
}
function dsGridInput(i) {
  var rows = {};
  document.querySelectorAll('#ds_grid input[data-s="' + i + '"]').forEach(function (e) { var r = +e.getAttribute('data-r'); (rows[r] = rows[r] || [])[+e.getAttribute('data-c')] = e.value.trim(); });
  var out = [];
  Object.keys(rows).map(Number).sort(function (a, b) { return a - b; }).forEach(function (r) {
    var x = rows[r]; if (!x[0] && !x[1]) return;
    out.push((x[0] || '') + ' ' + (x[1] || '') + (x[2] ? ' ' + x[2] : ''));
  });
  var ta = dsEl('ds_data' + i); if (ta) { ta.value = out.join('\n'); DS_SYNC[i] = ta.value; }
}
function dsGridPaste(ev, el) {
  var txt = (ev.clipboardData || window.clipboardData).getData('text');
  if (!txt || !/[\t\n\r]/.test(txt.trim()) && txt.trim().split(/\s+/).length < 2) return;   // a single value: normal paste
  ev.preventDefault();
  var s0 = +el.getAttribute('data-s'), r0 = +el.getAttribute('data-r'), c0 = +el.getAttribute('data-c');
  var flat0 = (s0 - 1) * 3 + c0, cols = dsGridCols();
  var rowsTxt = String(txt).replace(/\r/g, '').split('\n').filter(function (l) { return l.trim() !== ''; });
  var cells = rowsTxt.map(function (l) { return l.indexOf('\t') >= 0 ? l.split('\t') : l.trim().split(/[\s,;]+/); });
  var need = r0 + cells.length; if (need > DS_ROWS) DS_ROWS = need + 2;
  // write into the textareas through the grid values, then rebuild
  var data = {};
  for (var i = 1; i <= DS_N; i++) data[i] = dsGParse(dsVal('ds_data' + i));
  cells.forEach(function (row, k) {
    row.forEach(function (v, j) {
      var flat = flat0 + j; if (flat >= cols) return;
      var s = Math.floor(flat / 3) + 1, c = flat % 3, r = r0 + k;
      data[s][r] = data[s][r] || []; data[s][r][c] = String(v).trim().replace(/,/g, '.');
    });
  });
  for (i = 1; i <= DS_N; i++) { var ta = dsEl('ds_data' + i); if (ta) ta.value = (data[i] || []).filter(function (x) { return x; }).map(function (x) { return [x[0] || '', x[1] || '', x[2] || ''].join(' ').trim(); }).join('\n'); }
  dsBuildGrid();
}
function dsClearSpec(i) { if (!confirm('مسح قراءات العينة ' + i + '؟')) return; var ta = dsEl('ds_data' + i); if (ta) ta.value = ''; dsBuildGrid(); }
// keep the grid in step with programmatic changes (demo, import, auto-save restore, register)
setInterval(function () {
  var wrap = dsEl('ds_gridwrap'); if (!wrap) return;
  var changed = !wrap.firstChild;
  for (var i = 1; i <= DS_N && !changed; i++) if (dsVal('ds_data' + i) !== DS_SYNC[i]) changed = true;
  if (changed && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('#ds_grid'))) dsBuildGrid();
}, 700);
document.addEventListener('DOMContentLoaded', dsBuildGrid);
