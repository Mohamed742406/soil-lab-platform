/* Elkasaby-styled A4 reports (blue header band, numbered sections, cards): D3080 direct shear and D2216 water content.
   CSS is the same as the D1557 report. Opened in the generic report modal (rptModal). */
var ELK_CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');

*{margin:0;padding:0;box-sizing:border-box;}
body{font-family:'Inter',Arial,sans-serif;font-size:7pt;color:#1a1a2e;background:#e8ecf0;}
.page{
  width:210mm;min-height:297mm;max-height:297mm;margin:6mm auto;background:#fff;
  box-shadow:0 4px 24px rgba(0,0,0,.18);
  display:flex;flex-direction:column;overflow:hidden;
}

/* ── TOP ACCENT BAR ── */
.accent-bar{
  height:5px;
  background:linear-gradient(90deg,#1a365d 0%,#2563eb 45%,#d97706 45%,#f59e0b 100%);
}

/* ── HEADER ── */
.header{
  background:linear-gradient(135deg,#0f2044 0%,#1e3a6e 60%,#1e4080 100%);
  color:#fff;padding:6px 12px 5px;
  display:grid;grid-template-columns:1fr auto;align-items:center;gap:8px;
}
.header-left{}
.header-title{font-size:11pt;font-weight:800;letter-spacing:.02em;line-height:1.2;}
.header-sub{font-size:7pt;color:#93c5fd;margin-top:1px;font-weight:400;}
.header-std{font-size:6.5pt;color:#fbbf24;margin-top:1px;letter-spacing:.04em;}
.header-right{text-align:left;min-width:110px;}
.report-no-box{
  background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.25);
  border-radius:5px;padding:5px 9px;text-align:center;
}
.report-no-lbl{font-size:6pt;color:#bfdbfe;display:block;margin-bottom:1px;}
.report-no-val{font-size:9.5pt;font-weight:800;color:#fbbf24;letter-spacing:.05em;}
.report-form{font-size:6pt;color:#93c5fd;margin-top:3px;text-align:center;}

/* ── SECTION HEADER ── */
.sec{
  background:linear-gradient(90deg,#1e3a6e,#2563eb);
  color:#fff;font-size:6.5pt;font-weight:700;
  padding:2.5px 8px;margin:3px 0 2px;
  display:flex;align-items:center;gap:5px;
  border-right:4px solid #f59e0b;
}
.sec-num{
  background:#f59e0b;color:#1a1a2e;font-size:6pt;font-weight:800;
  width:14px;height:14px;border-radius:50%;
  display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;
}
.sec-ar{font-size:7pt;}
.sec-en{font-size:6pt;opacity:.8;margin-right:4px;}

/* ── INFO GRID ── */
.info-grid{display:grid;grid-template-columns:1fr 1fr;border:1px solid #dde2ed;border-bottom:none;}
.ic{
  display:flex;align-items:stretch;border-bottom:1px solid #dde2ed;
  border-left:1px solid #dde2ed;min-height:16px;
}
.ic:nth-child(odd){border-left:none;}
.ic-lbl{
  background:#f0f4fb;font-size:6pt;font-weight:700;color:#374151;
  padding:2px 5px;min-width:95px;border-left:1px solid #dde2ed;
  display:flex;align-items:center;flex-shrink:0;
}
.ic-val{font-size:6.5pt;color:#111827;padding:2px 5px;flex:1;display:flex;align-items:center;}

/* ── COMPACT INFO ROW ── */
.info-strip{
  display:flex;flex-wrap:wrap;gap:0;border:1px solid #dde2ed;border-top:none;
}
.is-item{
  display:flex;align-items:center;gap:0;border-left:1px solid #dde2ed;padding:3px 8px;
}
.is-item:first-child{border-left:none;}
.is-lbl{font-size:6.5pt;font-weight:700;color:#6b7280;margin-left:3px;}
.is-val{font-size:7.5pt;font-weight:600;color:#111827;}

/* ── METHOD BOXES ── */
.method-row{display:flex;gap:5px;margin:3px 0;}
.mbox{
  border:1.5px solid #dde2ed;border-radius:5px;padding:4px 7px;
  font-size:7pt;display:flex;align-items:center;gap:4px;flex:1;
}
.mbox.active{border-color:#2563eb;background:#eff6ff;}
.mbox-chk{
  width:13px;height:13px;border:2px solid #9ca3af;border-radius:3px;
  display:flex;align-items:center;justify-content:center;flex-shrink:0;
}
.mbox.active .mbox-chk{background:#2563eb;border-color:#2563eb;color:#fff;font-size:9pt;line-height:1;}

/* ── DATA TABLE ── */
.dtbl{width:100%;border-collapse:collapse;font-size:6pt;}
.dtbl thead tr th{
  background:linear-gradient(135deg,#1e3a6e,#2563eb);
  color:#fff;padding:3px 4px;border:1px solid #1e3a6e;
  text-align:center;font-weight:700;font-size:5.5pt;
}
.dtbl thead tr th:first-child{text-align:right;background:linear-gradient(135deg,#0f2044,#1e3a6e);}
.dtbl tbody tr td{border:1px solid #dde2ed;padding:2px 4px;text-align:center;font-size:6pt;}
.dtbl tbody tr td:first-child{text-align:right;background:#f8f9fc;font-weight:600;font-size:5.5pt;color:#374151;}
.dtbl tbody tr:nth-child(even) td{background:#f5f7fc;}
.dtbl tbody tr:nth-child(even) td:first-child{background:#edf0f8;}
.dtbl .row-hl td{background:#fff7ed !important;font-weight:700 !important;color:#c2410c !important;}
.dtbl .row-hl td:first-child{background:#fff0d6 !important;color:#9a3412 !important;}
.dtbl .row-sep td{
  background:linear-gradient(90deg,#fef3c7,#fff)!important;
  font-weight:700;font-size:6pt;color:#92400e;
  border-top:2px solid #f59e0b;border-bottom:2px solid #f59e0b;
}

/* ── CURVE + ZAV LAYOUT ── */
.curve-wrap{
  display:grid;grid-template-columns:1fr 160px;gap:5px;
  border:1px solid #dde2ed;padding:4px;margin:2px 0;
}
.curve-img-box{
  border:1px solid #dde2ed;border-radius:4px;overflow:hidden;
  background:#f8f9fc;height:155px;
}
.zav-panel{}
.zav-title{
  font-size:7pt;font-weight:700;color:#fff;
  background:linear-gradient(90deg,#166534,#16a34a);
  padding:3px 7px;border-radius:4px 4px 0 0;margin-bottom:0;
  display:flex;align-items:center;gap:4px;
}
.zav-tbl{width:100%;border-collapse:collapse;font-size:6.5pt;}
.zav-tbl th{background:#dcfce7;color:#166534;padding:3px 4px;border:1px solid #bbf7d0;text-align:center;font-weight:700;}
.zav-tbl td{border:1px solid #d1fae5;padding:3px 4px;text-align:center;}
.legend-box{margin-top:6px;}
.leg-item{display:flex;align-items:center;gap:5px;font-size:6.5pt;margin-bottom:3px;color:#374151;}
.leg-line{height:2px;width:18px;flex-shrink:0;}
.leg-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;}

/* ── RESULTS BAND ── */
.results-band{
  display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;
  margin:3px 0;
}
.rb{
  border-radius:6px;padding:4px 8px;text-align:center;
  border:2px solid;
}
.rb-mdd{background:linear-gradient(135deg,#fff7ed,#ffedd5);border-color:#ea580c;}
.rb-omc{background:linear-gradient(135deg,#eff6ff,#dbeafe);border-color:#2563eb;}
.rb-corr{background:linear-gradient(135deg,#f0fdf4,#dcfce7);border-color:#16a34a;}
.rb-lbl{font-size:5.8pt;font-weight:700;color:#6b7280;display:block;}
.rb-sym{font-size:6pt;color:#9ca3af;display:block;}
.rb-val{font-size:13pt;font-weight:800;line-height:1.1;display:block;}
.rb-mdd .rb-val{color:#c2410c;}
.rb-omc .rb-val{color:#1d4ed8;}
.rb-corr .rb-val{color:#166534;}
.rb-unit{font-size:6.5pt;color:#6b7280;display:block;}

/* ── REMARKS ── */
.remarks{
  border:1px solid #dde2ed;border-radius:3px;
  min-height:16px;padding:2px 6px;font-size:7pt;
  background:#fafbfd;color:#9ca3af;
}

/* ── SIGNATURE BLOCK ── */
.sig-grid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:0;border:1px solid #dde2ed;margin-top:0;}
.sig-cell{padding:3px 8px;border-left:1px solid #dde2ed;}
.sig-cell:last-child{border-left:none;}
.sig-role{font-size:5.8pt;font-weight:700;color:#6b7280;display:block;margin-bottom:1px;}
.sig-name{font-size:6.8pt;font-weight:600;color:#111827;border-bottom:1px dotted #9ca3af;min-height:12px;display:block;padding-bottom:1px;}
.sig-date{font-size:5.8pt;color:#6b7280;margin-top:1px;display:block;}
.sig-stamp{font-size:5.8pt;color:#9ca3af;margin-top:1px;display:block;min-height:12px;border-bottom:1px dotted #9ca3af;}

/* ── FOOTER ── */
.footer{
  margin-top:auto;
  background:#f0f4fb;border-top:1px solid #dde2ed;
  padding:4px 12px;display:flex;justify-content:space-between;align-items:center;
}
.footer-left{font-size:6pt;color:#9ca3af;}
.footer-right{font-size:6pt;color:#9ca3af;text-align:left;}
.iso-badge{
  background:#1e3a6e;color:#fff;font-size:5.5pt;
  padding:1px 6px;border-radius:3px;display:inline-block;margin-left:4px;
}

/* ── PRINT ── */
@media print{
  @page{size:A4 portrait;margin:0;}
  body{background:#fff;}
  .page{margin:0;box-shadow:none;width:210mm;height:297mm;min-height:unset;max-height:297mm;overflow:hidden;}
  .no-print{display:none!important;}
  .accent-bar{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
}

.page{page-break-after:always}
.page:last-child{page-break-after:auto}
.card-row{display:grid;gap:4px;margin:3px 0}
.card{border-radius:6px;padding:4px 8px;text-align:center;border:2px solid #2563eb;background:linear-gradient(135deg,#eff6ff,#dbeafe)}
.card .rb-val{color:#1d4ed8}
.card.g{border-color:#16a34a;background:linear-gradient(135deg,#f0fdf4,#dcfce7)}.card.g .rb-val{color:#166534}
.card.o{border-color:#ea580c;background:linear-gradient(135deg,#fff7ed,#ffedd5)}.card.o .rb-val{color:#c2410c}
.note{border:1px solid #dde2ed;background:#fafbfd;padding:3px 8px;font-size:6.2pt;color:#475569;margin:2px 0}
.chk{padding:2px 8px;font-size:6.5pt;border:1px solid #dde2ed;border-top:0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:6px;border:1px solid #dde2ed;padding:4px;margin:2px 0}
.two svg{width:100%;height:auto;display:block}
.body{flex:1;display:flex;flex-direction:column}
.roomy .dtbl tbody td{padding:7px 5px!important;font-size:8.5pt!important}
.roomy .dtbl thead th{padding:7px 4px!important;font-size:7.5pt!important}
.roomy .ic{min-height:28px}.roomy .ic-lbl,.roomy .ic-val{font-size:8pt}
.roomy .rb-val{font-size:22pt}.roomy .rb-lbl{font-size:8pt}.roomy .card{padding:12px 8px}
.roomy .sec{font-size:8pt;padding:4px 8px}
.r2216 .dtbl tbody td{padding:26px 6px!important;font-size:12pt!important}.r2216 .dtbl thead th{padding:14px 5px!important;font-size:9.5pt!important}.r2216 .rb-val{font-size:34pt}.r2216 .rb-lbl{font-size:10pt}.r2216 .card{padding:30px 8px}.r2216 .lines{flex:none;min-height:0}.r2216 .lines div{flex:none;height:26px;min-height:0}.lines{flex:none!important;min-height:0!important}.lines div{flex:none!important;height:26px;min-height:0!important}
.lines{border:1px solid #000;margin:2px 0;flex:1;display:flex;flex-direction:column;min-height:40px}.lines div{flex:1;min-height:10px;border-bottom:1px solid #000}.lines div:last-child{border-bottom:0}.rd{display:flex;gap:6px;padding:3px;flex:1;align-items:stretch}.rd table{align-self:stretch;height:auto}
`;
function elkE(s) { return String(s === undefined || s === null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function elkV(id) { var el = document.getElementById(id); return el ? String(el.value || '').trim() : ''; }
function elkT(id) { var el = document.getElementById(id); return el ? String(el.textContent || '').trim() : ''; }
function elkDash(v) { return (v === undefined || v === null || v === '') ? '—' : v; }
function elkProj() {
  var d = new Date();
  return { project: elkV('gpi_project'), client: elkV('gpi_client'), location: elkV('gpi_location'), repNo: elkV('gpi_reportNo'),
    repDate: elkV('gpi_reportDate') || d.toLocaleDateString('en-GB'), eng: elkV('gpi_engineer'), testDate: elkV('gpi_testDate'),
    temp: elkV('gpi_ambTemp'), hum: elkV('gpi_humidity'), custom: (typeof getAllGPI==='function'?getAllGPI().custom:[]) };
}
function elkHead(title, sub, std, repNo, form) {
  return '<div class="accent-bar"></div><div class="header"><div class="header-left"><div class="header-title">' + title + '</div><div class="header-sub">' + sub + '</div><div class="header-std">' + std + '</div></div>'
    + '<div class="header-right"><div class="report-no-box"><span class="report-no-lbl">Report No.</span><span class="report-no-val">' + elkE(elkDash(repNo)) + '</span></div><div class="report-form">' + form + '</div></div></div>';
}
function elkSec(n, en, sub) {
  return '<div class="sec"><span class="sec-num">' + n + '</span><span class="sec-ar">' + en + '</span><span class="sec-en">' + (sub || '') + '</span></div>';
}
function elkInfo(pairs) {
  return '<div class="info-grid">' + pairs.map(function (p) { return '<div class="ic"><span class="ic-lbl">' + p[0] + '</span><span class="ic-val">' + elkE(elkDash(p[1])) + '</span></div>'; }).join('') + '</div>';
}
function elkSign(tested) {
  return '<div class="sig-grid"><div class="sig-cell"><span class="sig-role">Tested By</span><span class="sig-name">' + elkE(elkDash(tested)) + '</span><span class="sig-date">Date: ____________</span></div>'
    + '<div class="sig-cell"><span class="sig-role">Reviewed By</span><span class="sig-name"></span><span class="sig-date">Date: ____________</span></div>'
    + '<div class="sig-cell"><span class="sig-role">Technical Manager</span><span class="sig-name"></span><span class="sig-date">Date: ____________</span></div></div>';
}
function elkFoot(left, n, N, date) {
  return '<div class="footer"><span class="footer-left">' + left + '</span><span class="footer-right">Page ' + n + ' of ' + N + ' &nbsp;<span class="iso-badge">ISO/IEC 17025:2017</span></span><span class="footer-left">Issue Date: ' + date + ' | Rev.01</span></div>';
}
function elkDoc(title, pages) {
  return '<!DOCTYPE html><html lang="en" dir="ltr"><head><meta charset="UTF-8"><title>' + elkE(title) + '</title><style>' + ELK_CSS + '</style></head><body>'
    + pages.map(function (p) { return '<div class="page">' + p + '</div>'; }).join('') + '</body></html>';
}
function elkOpen(title, html) {
  var m = document.getElementById('rptModal'); if (!m) return;
  var content = document.getElementById('rptContent'); content.innerHTML = '';
  var t = document.getElementById('rptTitle'); if (t) t.textContent = title;
  var iframe = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:82vh;border:none;border-radius:0 0 12px 12px;';
  content.appendChild(iframe);
  m.style.display = 'block';
  iframe.srcdoc = elkBW(html);
}
function elkCf(cu) {
  var tag = typeof gpiFitTag === 'function' ? gpiFitTag() : '';
  if (!cu || !cu.length) return tag;
  var sh = [], lg = [];
  cu.forEach(function (c) { var l = String(c.label), v = String(c.value); ((l.length + v.length) > 60 ? lg : sh).push([elkE(l), v]); });
  var s = '';
  if (sh.length) s += elkInfo(sh);
  if (lg.length) s += '<div class="info-grid" style="grid-template-columns:1fr;margin-top:-1px">' + lg.map(function (p) { return '<div class="ic"><span class="ic-lbl">' + p[0] + '</span><span class="ic-val" style="white-space:normal;word-break:break-word">' + elkE(elkDash(p[1])) + '</span></div>'; }).join('') + '</div>';
  return s + tag;
}
function elkHeadInfo(P, extra) {
  var items = [['Project Name', P.project], ['Client', P.client], ['Location', P.location], ['Report Date', P.repDate]].concat(extra || []);
  var s = elkInfo(items) + elkCf(P.custom);
  if (P.temp || P.hum) s += '<div class="info-strip">' + (P.temp ? '<div class="is-item"><span class="is-lbl">🌡️ Lab Temp.:</span><span class="is-val">' + elkE(P.temp) + ' °C</span></div>' : '') + (P.hum ? '<div class="is-item"><span class="is-lbl">💧 Humidity:</span><span class="is-val">' + elkE(P.hum) + ' %</span></div>' : '') + '</div>';
  return s;
}

// ───────────── D3080 direct shear report ─────────────
function dsReport() {
  var st = dsReadState(), res = dsCalc(st), inf = dsInfo();
  if (!res.specs.length) { alert('أدخل بيانات العينات الأول'); return; }
  var P = elkProj(), today = new Date().toLocaleDateString('en-GB'), D = elkE;
  var chunks = [];
  var per = 44, maxRows = 0;
  res.specs.forEach(function (s) { maxRows = Math.max(maxRows, s.rows.length); });
  var nRead = Math.max(1, Math.ceil(maxRows / per)), N = 1 + nRead;
  var std = 'ASTM D3080/D3080M | Consolidated Drained | SI units | ISO/IEC 17025:2017';
  var sub = 'Direct Shear Test of Soils | اختبار القص المباشر';
  // page 1
  var p = elkHead('Direct Shear Test &nbsp;·&nbsp; ASTM D3080/D3080M', sub, std, P.repNo, 'Form: D3080M-R01 | Rev.01 | Page 1/' + N);
  p += elkSec('①', 'Project &amp; Sample Information', 'Section 1');
  p += elkHeadInfo(P, [['Borehole / Sample', (inf.bh || '') + ' / ' + (inf.sample || '')], ['Depth (m)', inf.depth], ['Test Date', P.testDate || inf.date], ['Tested By', inf.by || P.eng]]);
  p += '<div class="info-strip"><div class="is-item"><span class="is-lbl">Soil Description:</span><span class="is-val">' + D(elkDash(inf.desc)) + '</span></div></div>';
  p += elkSec('②', 'Specimen &amp; Test Setup', 'D3080M Section 9');
  var rate = res.rate;
  p += '<div style="border:1px solid #dde2ed;padding:4px 8px;display:flex;flex-wrap:wrap;gap:12px;font-size:7pt;">'
    + '<span><b>Preparation:</b> ' + D(elkDash(inf.prep)) + '</span>'
    + '<span><b>Box:</b> ' + (st.shape === 'square' ? 'square ' : 'circular ') + D(inf.D) + ' mm</span><span><b>Height:</b> ' + D(inf.H) + ' mm</span>'
    + '<span><b>Area A:</b> ' + (res.A ? res.A.toFixed(1) : '—') + ' mm²</span>'
    + '<span><b>Mass:</b> ' + D(elkDash(inf.mass)) + ' g</span><span><b>w:</b> ' + D(elkDash(inf.wc)) + ' %</span>'
    + '<span><b>Apparatus:</b> ' + D(elkDash(inf.app)) + '</span>'
    + (rate ? '<span><b>Rate Rd,max:</b> ' + rate.Rd.toFixed(4) + ' mm/min</span><span><b>tf:</b> ' + rate.tf.toFixed(0) + ' min</span><span><b>df:</b> ' + rate.df.toFixed(2) + ' mm' + (rate.dfAssumed ? ' (ASSUMED 10% of D)' : '') + '</span>' : '')
    + '</div>';
  p += elkSec('③', 'Results by Specimen', 'D3080M Section 12');
  p += '<table class="dtbl"><thead><tr><th style="width:40px">#</th><th>σn (kPa)</th><th>τf (kPa)</th><th>dh at failure (mm)</th><th>% displacement</th><th>Failure criterion</th></tr></thead><tbody>';
  res.specs.forEach(function (s) { p += '<tr><td style="text-align:center">' + s.i + '</td><td>' + dsFmt(s.sn, 1) + '</td><td><b>' + dsFmt(s.tauf, 1) + '</b></td><td>' + dsFmt(s.dhf, 2) + '</td><td>' + dsFmt(s.Pdf, 1) + '</td><td>' + D(s.crit) + '</td></tr>'; });
  p += '</tbody></table>';
  p += elkSec('④', 'Shear Stress Curves &amp; Failure Envelope', 'Figures');
  p += '<div class="two">' + dsCurvesSVG(res, 340, 185) + dsEnvelopeSVG(res, 340, 185) + '</div>';
  if (res.env) {
    var v = res.env;
    p += elkSec('⑤', 'Strength Parameters', 'Section 1.5');
    p += '<div class="card-row" style="grid-template-columns:1fr 1fr 1fr"><div class="card g"><span class="rb-lbl">Friction angle</span><span class="rb-sym">φ′</span><span class="rb-val">' + v.phi.toFixed(1) + '°</span><span class="rb-unit">degrees</span></div>'
      + '<div class="card o"><span class="rb-lbl">Cohesion intercept</span><span class="rb-sym">c′</span><span class="rb-val">' + v.c.toFixed(1) + '</span><span class="rb-unit">kPa</span></div>'
      + '<div class="card"><span class="rb-lbl">Fit quality</span><span class="rb-sym">R² / points</span><span class="rb-val">' + (v.r2 !== null ? v.r2.toFixed(3) : '—') + '</span><span class="rb-unit">' + v.n + ' points</span></div></div>';
    p += '<div class="note">Envelope: least-squares line through the failure points' + (v.origin ? ' forced through the origin' : '') + '. Interpretation of the envelope is left to the engineer (D3080M §1.5). Stresses are nominal, on the box area.</div>';
  }
  if (res.checks.length) p += '<div class="chk">' + res.checks.map(D).join('<br>') + '</div>';
  p += elkSec('⑦', 'Remarks / Notes', '') + '<div class="lines">' + '<div></div>'.repeat(2) + '</div>';
  p += elkSign(inf.by || P.eng) + elkFoot('ASTM D3080/D3080M | Direct Shear', 1, N, today);
  chunks.push('<div class="body roomy" style="min-height:297mm">' + p + '</div>');
  // readings pages
  for (var k = 0; k < nRead; k++) {
    var q = elkHead('Direct Shear Test — Readings', sub, std, P.repNo, 'Form: D3080M-R01 | Rev.01 | Page ' + (k + 2) + '/' + N);
    q += elkSec('⑥', 'Readings (dh, % displacement, τ)', 'D3080M Section 11.4.2');
    q += '<div class="rd">';
    res.specs.forEach(function (s) {
      q += '<table class="dtbl" style="width:' + (100 / res.specs.length) + '%"><thead><tr><th colspan="3" style="text-align:center">#' + s.i + ' &nbsp; σn = ' + dsFmt(s.sn, 1) + ' kPa</th></tr><tr><th style="text-align:center">dh (mm)</th><th>Pd (%)</th><th>τ (kPa)</th></tr></thead><tbody>';
      s.rows.slice(k * per, (k + 1) * per).forEach(function (r) { q += '<tr><td style="text-align:center;background:#f8f9fc">' + r.dh + '</td><td>' + r.Pd.toFixed(2) + '</td><td>' + r.tau.toFixed(1) + '</td></tr>'; });
      q += '</tbody></table>';
    });
    q += '</div>' + elkFoot('ASTM D3080/D3080M | Direct Shear', k + 2, N, today);
    chunks.push('<div class="body roomy" style="min-height:297mm">' + q + '</div>');
  }
  elkOpen('Direct Shear Test — ASTM D3080M', elkDoc('Direct Shear Test D3080M', chunks));
}

// ───────────── D2216 water content report ─────────────
function d2216Report() {
  if (typeof d2216Results === 'undefined' || d2216Results.average === null || d2216Results.average === undefined) { alert('⚠️ احسب المحتوى المائي الأول'); return; }
  var P = elkProj(), today = new Date().toLocaleDateString('en-GB'), D = elkE;
  var method = elkV('d2216_method') || 'A', dec = method === 'A' ? 0 : 1;
  var temp = elkV('d2216_ovenTemp') || '110', reason = elkV('d2216_tempReason');
  var p = elkHead('Water (Moisture) Content Test &nbsp;·&nbsp; ASTM D2216', 'Laboratory Determination of Water Content by Mass | تحديد المحتوى المائي', 'ASTM D2216 | Method ' + method + ' | ISO/IEC 17025:2017', P.repNo, 'Form: D2216-R01 | Rev.01 | Page 1/1');
  p += elkSec('①', 'Project &amp; Sample Information', 'Section 1');
  p += elkHeadInfo(P, [['Sample ID', elkV('d2216_sampleId')], ['Test Date', elkV('d2216_testDate') || P.testDate], ['Tested By', P.eng], ['Remarks', elkV('d2216_notes')]]);
  p += elkSec('②', 'Test Conditions', 'Method &amp; Oven');
  p += '<div style="border:1px solid #dde2ed;padding:4px 8px;display:flex;flex-wrap:wrap;gap:12px;font-size:7pt;">'
    + '<span><b>Method:</b> ' + (method === 'A' ? 'A — to nearest 1% (referee)' : 'B — to nearest 0.1%') + '</span>'
    + '<span><b>Oven temperature:</b> ' + D(temp) + ' °C' + ((+temp < 105 || +temp > 115) ? ' (non-standard)' : ' (110 ± 5 °C)') + '</span>'
    + (reason ? '<span><b>Reason:</b> ' + D(reason) + '</span>' : '') + '</div>';
  p += elkSec('③', 'Water Content Determinations', 'Mw = Mcms − Mcds | Ms = Mcds − Mc | w = Mw / Ms × 100');
  p += '<table class="dtbl"><thead><tr><th style="width:60px;text-align:center">Container</th><th>Mc (g)<br><span style="font-weight:400">container</span></th><th>Mcms (g)<br><span style="font-weight:400">container + moist soil</span></th><th>Mcds (g)<br><span style="font-weight:400">container + dry soil</span></th><th>Mw (g)</th><th>Ms (g)</th><th>w (%)</th></tr></thead><tbody>';
  var used = 0;
  for (var i = 1; i <= 3; i++) {
    var det = d2216Results.determinations.filter(function (x) { return x.container === i; })[0];
    if (!det && !elkV('d2216_Mc_' + i) && !elkV('d2216_Mcms_' + i) && !elkV('d2216_Mcds_' + i)) continue;
    used++;
    p += '<tr' + (det ? '' : '') + '><td style="text-align:center;background:#f8f9fc">' + i + '</td><td>' + D(elkDash(elkV('d2216_Mc_' + i))) + '</td><td>' + D(elkDash(elkV('d2216_Mcms_' + i))) + '</td><td>' + D(elkDash(elkV('d2216_Mcds_' + i))) + '</td>'
      + '<td>' + (det ? det.Mw.toFixed(2) : '—') + '</td><td>' + (det ? det.Ms.toFixed(2) : '—') + '</td><td style="font-weight:700;color:#166534;background:#f0fdf4">' + (det ? det.w.toFixed(dec) : '—') + '</td></tr>';
  }
  p += '</tbody></table>';
  p += elkSec('④', 'Result', 'Reported to ' + (method === 'A' ? '1%' : '0.1%'));
  var cards = d2216Results.determinations.map(function (d) { return '<div class="card"><span class="rb-lbl">Container ' + d.container + '</span><span class="rb-sym">w</span><span class="rb-val">' + d.w.toFixed(dec) + '</span><span class="rb-unit">%</span></div>'; });
  cards.push('<div class="card g"><span class="rb-lbl">Average water content</span><span class="rb-sym">w (avg)</span><span class="rb-val">' + d2216Results.average.toFixed(dec) + '</span><span class="rb-unit">%</span></div>');
  p += '<div class="card-row" style="grid-template-columns:repeat(' + cards.length + ',1fr)">' + cards.join('') + '</div>';
  p += '<div class="note">Constant dry mass: the oven-dried mass is constant when the further loss after re-drying is less than ' + (method === 'A' ? '1%' : '0.1%') + ' of the previously recorded mass (as stated in the D2216 tab). Standard oven temperature 110 ± 5 °C.</div>';
  p += elkSec('⑤', 'Remarks / Notes', '') + '<div class="lines">' + '<div></div>'.repeat(2) + '</div>';
  p += elkSign(P.eng) + elkFoot('ASTM D2216 | Water Content', 1, 1, today);
  elkOpen('Water Content — ASTM D2216', elkDoc('Water Content D2216', ['<div class="body roomy r2216" style="min-height:297mm">' + p + '</div>']));
}
