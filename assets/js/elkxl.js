/* elkxl: styled Excel export of a report (HTML -> xlsx) with native charts. */
(function () {
  var G = 60, CW = 2.2;
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function rgb(c) {
    var m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?/.exec(c || ''); if (!m) return null;
    if (m[4] !== undefined && parseFloat(m[4]) === 0) return null;
    return ('FF' + [m[1], m[2], m[3]].map(function (v) { return ('0' + parseInt(v, 10).toString(16)).slice(-2); }).join('')).toUpperCase();
  }
  function bgOf(cs) { var b = rgb(cs.backgroundColor); if (b) return b; var im = cs.backgroundImage || ''; var m = /rgba?\([^)]*\)/.exec(im); return m ? rgb(m[0]) : null; }
  function S(el, win) {
    var cs = win.getComputedStyle(el);
    return { bg: bgOf(cs), fg: rgb(cs.color) || 'FF000000', bold: parseInt(cs.fontWeight, 10) >= 600 || cs.fontWeight === 'bold', ital: cs.fontStyle === 'italic', size: parseFloat(cs.fontSize) || 12, al: cs.textAlign, bc: rgb(cs.borderBottomColor) || rgb(cs.borderTopColor) || rgb(cs.borderLeftColor) };
  }
  function txt(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }

  function build(doc, charts, fname) {
    var fr = document.createElement('iframe');
    fr.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;height:1123px;border:0';
    document.body.appendChild(fr);
    fr.contentDocument.open(); fr.contentDocument.write(doc); fr.contentDocument.close();
    return new Promise(function (res) { var n = 0; (function w() { var d0 = fr.contentDocument; if ((d0.readyState === 'complete' && d0.body && d0.body.innerHTML.length > doc.length * 0.5 * 0.2) || n++ > 80) res(); else setTimeout(w, 50); })(); }).then(function () { return build2(doc, charts, fname, fr); });
  }
  function build2(doc, charts, fname, fr) {
    var win = fr.contentWindow, d = fr.contentDocument;
    var wb = new ExcelJS.Workbook(); wb.creator = 'Elkasaby Lab'; wb.created = new Date();
    var ws = wb.addWorksheet('Report', { views: [{ showGridLines: false }], pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 1, margins: { left: .3, right: .3, top: .4, bottom: .4, header: .2, footer: .2 }, horizontalCentered: true } });
    var cols = []; for (var i = 0; i < G; i++) cols.push({ width: CW }); ws.columns = cols;
    var R = 0, ph = [];
    var FONT = 'Calibri';
    function fnt(s, o) { o = o || {}; return { name: FONT, size: Math.max(8, Math.min(20, Math.round((o.size || s.size) * 0.75 * 10) / 10)), bold: o.bold !== undefined ? o.bold : s.bold, italic: s.ital, color: { argb: o.fg || s.fg } }; }
    function put(r, c1, c2, val, s, o) {
      o = o || {};
      if (c2 > c1) ws.mergeCells(r, c1, r, c2);
      var cell = ws.getCell(r, c1);
      if (typeof val === 'string' && /^-?\d+(\.\d+)?([eE][-+]?\d+)?$/.test(val) && !o.text) {
        var n = Number(val); cell.value = n; var dp = (val.split('e')[0].split('E')[0].split('.')[1] || '').length;
        cell.numFmt = /[eE]/.test(val) ? '0.' + new Array(dp + 1).join('0') + 'E+00' : (dp ? '0.' + new Array(dp + 1).join('0') : '0');
        if (!/[eE]/.test(val) && !dp) cell.numFmt = '0';
      } else cell.value = val;
      cell.font = fnt(s, o);
      var al = o.al || (s.al === 'center' ? 'center' : s.al === 'right' || s.al === 'end' ? 'right' : 'left');
      var sv = String(val === null || val === undefined ? '' : val), ar = (sv.match(/[\u0600-\u06FF]/g) || []).length > sv.length * 0.3; cell.alignment = { horizontal: ar && al === 'left' && c2 - c1 >= 39 ? 'right' : al, vertical: 'middle', wrapText: true, readingOrder: ar ? 2 : 1 };
      for (var c = c1; c <= c2; c++) {
        var x = ws.getCell(r, c);
        var bg = o.bg !== undefined ? o.bg : s.bg; if (bg) x.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
        if (o.border !== false) { var bc = { argb: o.bc || s.bc || 'FFBBBBBB' }; x.border = { top: { style: 'thin', color: bc }, bottom: { style: 'thin', color: bc }, left: { style: c === c1 ? 'thin' : undefined, color: bc }, right: { style: c === c2 ? 'thin' : undefined, color: bc } }; }
      }
      var text = String(val === null || val === undefined ? '' : val), cpl = Math.max(4, (c2 - c1 + 1) * CW * 0.65 * (10 / Math.max(8, (o.size || s.size) * 0.75))), lines = Math.max(1, Math.ceil(text.length / cpl)), h = Math.max(o.minH || 17, lines * ((o.size || s.size) * 0.75 * 1.35) + 4);
      h = Math.round(h * 1.12 * 10) / 10; var row = ws.getRow(r); if (!row.height || row.height < h) row.height = h;
    }
    function spans(n, total) { var base = Math.floor(total / n), rem = total - base * n, out = [], c = 1; for (var i = 0; i < n; i++) { var w = base + (i < rem ? 1 : 0); out.push([c, c + w - 1]); c += w; } return out; }
    function gap(h) { R++; ws.getRow(R).height = h || 5; }
    var P = d.querySelector('.page') || d.body;

    function handle(el) {
      var tag = el.tagName.toLowerCase(), cl = el.className && el.className.baseVal === undefined ? String(el.className) : '';
      if (tag === 'svg' || tag === 'style' || tag === 'script') return;
      if (tag === 'i' && cl.indexOf('xlc') >= 0) {
        var spec = charts[parseInt(el.getAttribute('data-c'), 10)]; if (!spec) return;
        var rows = Math.ceil((spec.h || 230) * 1.1 / 17); gap(4); R++; ph.push({ spec: spec, row: R, rows: rows }); for (var k = 1; k < rows; k++) { R++; ws.getRow(R).height = 17; } ws.getRow(R - rows + 1).height = 17; gap(4); return;
      }
      if (cl.indexOf('accent-bar') >= 0) { var s0 = S(el, win); R++; ws.getRow(R).height = 6; for (var c = 1; c <= G; c++) ws.getCell(R, c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: s0.bg || 'FF6B5230' } }; return; }
      if (cl.indexOf('header') >= 0 && cl.indexOf('header-') < 0 && el.querySelector('.header-title')) {
        var hs = S(el, win), t = el.querySelector('.header-title'), sb = el.querySelector('.header-sub'), sd = el.querySelector('.header-std'), rn = el.querySelector('.report-no-val'), fm = el.querySelector('.report-form');
        var o = { bg: hs.bg || 'FFFFFFFF', border: false };
        R++; put(R, 1, 40, txt(t), S(t, win), { bg: o.bg, border: false, size: 20, minH: 30 }); put(R, 41, 50, 'Report No.', S(el.querySelector('.report-no-lbl') || t, win), { bg: o.bg, border: false, size: 11, bold: false, al: 'right' }); put(R, 51, 60, rn ? txt(rn) : '', S(rn || t, win), { bg: o.bg, border: false, size: 13, al: 'center' });
        R++; var sbt = sb ? txt(sb) : '', sbp = sbt.split(' | '), sbA = sbp.length > 1 && /[\u0600-\u06FF]/.test(sbp[sbp.length - 1]) ? sbp.pop() : ''; put(R, 1, sbA ? 24 : 40, sbp.join(' | '), S(sb || t, win), { bg: o.bg, border: false, size: 14 }); if (sbA) put(R, 25, 40, sbA, S(sb || t, win), { bg: o.bg, border: false, size: 14, al: 'right' }); put(R, 41, 60, fm ? txt(fm) : '', S(fm || t, win), { bg: o.bg, border: false, size: 11, al: 'right' });
        R++; put(R, 1, 60, sd ? txt(sd) : '', S(sd || t, win), { bg: o.bg, border: false, size: 12 });
        var bc = S(el, win).bc; R++; ws.getRow(R).height = 3; for (var c2 = 1; c2 <= G; c2++) ws.getCell(R, c2).border = { top: { style: 'medium', color: { argb: bc || 'FF6B5230' } } };
        gap(4); return;
      }
      if (cl.indexOf('sec') >= 0 && el.querySelector('.sec-num')) {
        var ss = S(el, win), num = txt(el.querySelector('.sec-num')), ar = el.querySelector('.sec-ar'), en = el.querySelector('.sec-en'), ns = S(el.querySelector('.sec-num'), win);
        gap(3); R++; put(R, 1, 3, num, ns, { bg: ns.bg || ss.bg, al: 'center', border: false, size: 13, minH: 21 }); put(R, 4, en && txt(en) ? 34 : 60, ar ? txt(ar) : '', S(ar || el, win), { bg: ss.bg, border: false, size: 13, minH: 21 });
        if (en && txt(en)) put(R, 35, 60, txt(en), S(en, win), { bg: ss.bg, border: false, size: 10, al: 'right', minH: 21 });
        gap(2); return;
      }
      if (cl.indexOf('info-grid') >= 0) {
        var cells = [].slice.call(el.querySelectorAll('.ic')), per = (win.getComputedStyle(el).gridTemplateColumns || '').split(' ').filter(Boolean).length || 3; per = Math.min(Math.max(per, 1), 4);
        var w = G / per, lw = Math.round(w * 0.4);
        for (var i = 0; i < cells.length; i += per) { R++; for (var j = 0; j < per; j++) { var c = cells[i + j], c1 = Math.round(j * w) + 1, c2 = Math.round((j + 1) * w); if (!c) { continue; } var l = c.querySelector('.ic-lbl'), v = c.querySelector('.ic-val'), cs = S(c, win); put(R, c1, c1 + lw - 1, l ? txt(l) : '', S(l || c, win), { bg: S(l || c, win).bg || cs.bg || 'FFF3F4F6', bc: cs.bc, size: 10 }); put(R, c1 + lw, c2, v ? txt(v) : '', S(v || c, win), { bg: 'FFFFFFFF', text: true, bc: cs.bc, size: 11 }); } }
        gap(3); return;
      }
      if (cl.indexOf('info-strip') >= 0) { R++; put(R, 1, 60, [].slice.call(el.querySelectorAll('.is-item')).map(txt).join('     ').replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\uFE0F]/gu, '').replace(/\s+/g, ' '), S(el, win), { size: 11 }); gap(3); return; }
      if (tag === 'table') {
        var ths = [].slice.call(el.querySelectorAll('thead th')), trs = [].slice.call(el.querySelectorAll('tbody tr')); if (!ths.length) { var f = el.querySelector('tr'); if (f) { ths = [].slice.call(f.children); trs = [].slice.call(el.querySelectorAll('tr')).slice(1); } }
        var n = ths.length; if (!n) return; var sp = spans(n, G);
        R++; ths.forEach(function (th, k) { var s = S(th, win); put(R, sp[k][0], sp[k][1], txt(th), s, { al: 'center', size: Math.min(s.size, 12), text: true }); });
        trs.forEach(function (tr) { R++; var tds = [].slice.call(tr.children), pos = 0; tds.forEach(function (td) { var cspan = parseInt(td.getAttribute('colspan') || '1', 10), a = sp[pos] ? sp[pos][0] : 1, b = sp[Math.min(pos + cspan - 1, n - 1)] ? sp[Math.min(pos + cspan - 1, n - 1)][1] : G; var s = S(td, win); put(R, a, b, txt(td), s, { size: Math.min(s.size, 12), al: s.al === 'start' ? 'center' : undefined }); pos += cspan; }); });
        gap(4); return;
      }
      if (cl.indexOf('card-row') >= 0) {
        var cards = [].slice.call(el.querySelectorAll('.card')), sp2 = spans(cards.length, G);
        R++; var r1 = R; R++; var r2 = R;
        cards.forEach(function (cd, k) { var cs = S(cd, win), l = cd.querySelector('.rb-lbl'), sy = cd.querySelector('.rb-sym'), v = cd.querySelector('.rb-val'), u = cd.querySelector('.rb-unit'); var bg = cs.bg || 'FFF3F4F6';
          put(r1, sp2[k][0], sp2[k][1], txt(l) + (sy && txt(sy) ? '  (' + txt(sy) + ')' : ''), S(l || cd, win), { bg: bg, size: 10, al: 'center', bold: false, bc: cs.bc, minH: 18 });
          put(r2, sp2[k][0], sp2[k][1], txt(v) + (u && txt(u) ? ' ' + txt(u) : ''), S(v || cd, win), { bg: bg, size: 17, al: 'center', bold: true, text: true, bc: cs.bc, minH: 28 }); });
        gap(4); return;
      }
      if (cl.indexOf('note') >= 0) { R++; put(R, 1, 60, txt(el), S(el, win), { size: 10, minH: 20 }); gap(4); return; }
      if (cl.indexOf('sig-grid') >= 0) {
        var sc = [].slice.call(el.querySelectorAll('.sig-cell')), sp3 = spans(sc.length, G); gap(8);
        R++; var a1 = R; R++; var a2 = R; R++; var a3 = R;
        sc.forEach(function (c, k) { var role = c.querySelector('.sig-role'), nm = c.querySelector('.sig-name'), dt = c.querySelector('.sig-date'), cs = S(c, win);
          put(a1, sp3[k][0], sp3[k][1], role ? txt(role) : '', S(role || c, win), { size: 10, al: 'center', bg: cs.bg || 'FFF3F4F6', bc: cs.bc });
          put(a2, sp3[k][0], sp3[k][1], nm ? txt(nm) : '', S(nm || c, win), { size: 12, al: 'center', minH: 30, bc: cs.bc, bg: 'FFFFFFFF' });
          put(a3, sp3[k][0], sp3[k][1], dt ? txt(dt) : '', S(dt || c, win), { size: 10, al: 'left', bc: cs.bc, bg: 'FFFFFFFF' }); });
        gap(6); return;
      }
      if (cl.indexOf('footer') >= 0) { var fs = S(el, win), parts = [].slice.call(el.children).map(txt).filter(Boolean); R++; put(R, 1, 20, parts[0] || '', fs, { border: false, size: 9, bg: fs.bg }); put(R, 21, 40, parts[1] || '', fs, { border: false, size: 9, al: 'center', bg: fs.bg }); put(R, 41, 60, parts[2] || '', fs, { border: false, size: 9, al: 'right', bg: fs.bg }); return; }
      if (el.children.length && [].every.call(el.children, function (c) { return c.firstElementChild && c.firstElementChild.tagName === 'B'; }) && !el.querySelector('table,.sec')) {
        var lblS = d.querySelector('.ic-lbl') ? S(d.querySelector('.ic-lbl'), win) : S(el, win), valS = d.querySelector('.ic-val') ? S(d.querySelector('.ic-val'), win) : S(el, win), icS = d.querySelector('.ic') ? S(d.querySelector('.ic'), win) : valS;
        var items = [].map.call(el.children, function (c) { var b = c.firstElementChild, l = txt(b).replace(/[:：]\s*$/, ''), v = txt(c).slice(txt(b).length).trim(); return [l, v || '—']; }), q = [];
        items.forEach(function (it) { if (it[1].length > 38 || it[0].length > 30) { if (q.length) { R++; rowPair(q); q = []; } R++; put(R, 1, 12, it[0], lblS, { bg: lblS.bg || 'FFF3F4F6', bc: icS.bc, size: 10 }); put(R, 13, 60, it[1], valS, { bg: 'FFFFFFFF', text: true, bc: icS.bc, size: 11 }); } else { q.push(it); if (q.length === 2) { R++; rowPair(q); q = []; } } });
        if (q.length) { R++; rowPair(q); }
        function rowPair(a) { a.forEach(function (it, j) { var c1 = j * 30 + 1; put(R, c1, c1 + 11, it[0], lblS, { bg: lblS.bg || 'FFF3F4F6', bc: icS.bc, size: 10 }); put(R, c1 + 12, c1 + 29, it[1], valS, { bg: 'FFFFFFFF', text: true, bc: icS.bc, size: 11 }); }); }
        gap(3); return;
      }
      var kids = [].slice.call(el.children);
      if (kids.length && (el.querySelector('.sec,.info-grid,table,.card-row,.note,.sig-grid,i.xlc') || cl.indexOf('body') >= 0 || cl.indexOf('page') >= 0)) { kids.forEach(handle); return; }
      var t2 = txt(el); if (t2) { R++; put(R, 1, 60, t2, S(el, win), { size: 10 }); gap(3); }
    }
    var __k = []; [].slice.call(P.children).forEach(function (e) { try { handle(e); } catch (x) { __k.push(String(x.stack).slice(0, 300)); } }); 
    ws.pageSetup.printArea = 'A1:' + ws.getColumn(G).letter + R;

    /* chart data sheet */
    var ds = ph.length ? wb.addWorksheet('Chart data') : null, dr = 1, refs = [];
    ph.forEach(function (p, ci) {
      var sp = p.spec, ref = { series: [] }; ds.getCell(dr, 1).value = 'Chart ' + (ci + 1) + ': ' + (sp.yl || ''); ds.getCell(dr, 1).font = { bold: true }; dr++;
      if (sp.type === 'bar') {
        ds.getCell(dr, 1).value = 'Label'; sp.series.forEach(function (s, j) { ds.getCell(dr, 2 + j).value = s.name; });
        sp.labels.forEach(function (l, k) { ds.getCell(dr + 1 + k, 1).value = l; sp.series.forEach(function (s, j) { var v = s.v[k]; ds.getCell(dr + 1 + k, 2 + j).value = (v === null || v === undefined) ? null : Number(v); }); });
        ref.cat = { col: 1, r1: dr + 1, r2: dr + sp.labels.length, vals: sp.labels };
        sp.series.forEach(function (s, j) { ref.series.push({ name: s.name, color: s.color, ycol: 2 + j, r1: dr + 1, r2: dr + sp.labels.length, ys: s.v }); });
        dr += sp.labels.length + 3;
      } else {
        var mx = 0; sp.series.forEach(function (s, j) { ds.getCell(dr, 1 + j * 2).value = (s.name || 'S' + (j + 1)) + ' X'; ds.getCell(dr, 2 + j * 2).value = (s.name || 'S' + (j + 1)) + ' Y'; s.pts.forEach(function (q, k) { ds.getCell(dr + 1 + k, 1 + j * 2).value = Number(q[0]); ds.getCell(dr + 1 + k, 2 + j * 2).value = Number(q[1]); }); mx = Math.max(mx, s.pts.length); ref.series.push({ name: s.name || 'Series ' + (j + 1), color: s.color, line: s.line, dots: s.dots, xcol: 1 + j * 2, ycol: 2 + j * 2, r1: dr + 1, r2: dr + s.pts.length, pts: s.pts }); });
        dr += mx + 3;
      }
      refs.push(ref);
    });
    if (ds && ds.columns) ds.columns.forEach(function (c) { c.width = 18; });
    return wb.xlsx.writeBuffer().then(function (buf) {
      document.body.removeChild(fr);
      if (!ph.length || typeof JSZip === 'undefined') return buf;
      return injectCharts(buf, ph, refs);
    });
  }

  function colL(n) { var s = ''; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function rng(c, r1, r2) { return "'Chart data'!$" + colL(c) + '$' + r1 + ':$' + colL(c) + '$' + r2; }
  function numRef(c, r1, r2, arr) { var pts = arr.map(function (v, i) { return (v === null || v === undefined || isNaN(v)) ? '' : '<c:pt idx="' + i + '"><c:v>' + Number(v) + '</c:v></c:pt>'; }).join(''); return '<c:numRef><c:f>' + rng(c, r1, r2) + '</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="' + arr.length + '"/>' + pts + '</c:numCache></c:numRef>'; }
  function title(t, rot) { return t ? '<c:title><c:tx><c:rich><a:bodyPr' + (rot ? ' rot="-5400000" vert="horz"' : '') + '/><a:p><a:pPr><a:defRPr sz="900" b="0"/></a:pPr><a:r><a:rPr lang="en-US" sz="900" b="0"/><a:t>' + esc(t) + '</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>' : ''; }
  function ln(color, w, dash) { return '<a:ln w="' + (w || 22225) + '"><a:solidFill><a:srgbClr val="' + color + '"/></a:solidFill>' + (dash && dash !== 'solid' ? '<a:prstDash val="' + dash + '"/>' : '') + '</a:ln>'; }
function H6(c) { return String(c).replace('#', '').toUpperCase(); }
  var PAL = ['6B5230', '1F5FBF', 'B00020', '2E7D32'];
  function hex(c, k) { return (c || '#' + PAL[k % 4]).replace('#', '').toUpperCase(); }
  function valAx(id, cross, pos, t, o) {
    return '<c:valAx><c:axId val="' + id + '"/><c:scaling>' + (o.log ? '<c:logBase val="10"/>' : '') + '<c:orientation val="' + (o.flip ? 'maxMin' : 'minMax') + '"/>' + (o.max !== undefined && o.max !== null ? '<c:max val="' + o.max + '"/>' : '') + (o.min !== undefined && o.min !== null ? '<c:min val="' + o.min + '"/>' : '') + '</c:scaling><c:delete val="0"/><c:axPos val="' + pos + '"/><c:majorGridlines><c:spPr>' + ln(H6(o.th.grid), 6350, o.th.xg) + '</c:spPr></c:majorGridlines>' + title(t, pos === 'l') + '<c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="out"/><c:minorTickMark val="none"/><c:tickLblPos val="low"/><c:spPr>' + ln(H6(o.th.frame), 9525) + '</c:spPr><c:txPr><a:bodyPr/><a:p><a:pPr><a:defRPr sz="800"/></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr><c:crossAx val="' + cross + '"/><c:crosses val="min"/><c:crossBetween val="' + (o.between || 'midCat') + '"/></c:valAx>';
  }
  function chartXml(sp, rf) {
    var h = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><c:roundedCorners val="0"/><c:chart><c:autoTitleDeleted val="1"/><c:plotArea><c:layout/>', body;
    if (sp.type === 'bar') {
      body = '<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>' + rf.series.map(function (s, j) {
        var c = hex(s.color, j);
        return '<c:ser><c:idx val="' + j + '"/><c:order val="' + j + '"/><c:tx><c:v>' + esc(s.name) + '</c:v></c:tx><c:spPr><a:solidFill><a:srgbClr val="' + c + '"/></a:solidFill>' + (sp.th.bst !== 'none' ? ln(H6(sp.th.bst), 9525) : '') + '</c:spPr><c:invertIfNegative val="0"/><c:dLbls><c:numFmt formatCode="0.0" sourceLinked="0"/><c:spPr><a:noFill/></c:spPr><c:txPr><a:bodyPr/><a:p><a:pPr><a:defRPr sz="800"/></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr><c:showLegendKey val="0"/><c:showVal val="1"/><c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="0"/><c:showBubbleSize val="0"/></c:dLbls><c:cat><c:strRef><c:f>' + rng(1, s.r1, s.r2) + '</c:f><c:strCache><c:ptCount val="' + rf.cat.vals.length + '"/>' + rf.cat.vals.map(function (v, i) { return '<c:pt idx="' + i + '"><c:v>' + esc(v) + '</c:v></c:pt>'; }).join('') + '</c:strCache></c:strRef></c:cat><c:val>' + numRef(s.ycol, s.r1, s.r2, s.ys) + '</c:val></c:ser>';
      }).join('') + '<c:gapWidth val="80"/><c:axId val="111"/><c:axId val="222"/></c:barChart><c:catAx><c:axId val="111"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="out"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:spPr>' + ln('888888', 9525) + '</c:spPr><c:txPr><a:bodyPr/><a:p><a:pPr><a:defRPr sz="800"/></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr><c:crossAx val="222"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>' + valAx(222, 111, 'l', sp.yl, { between: 'between', min: 0, th: sp.th }).replace('<c:crosses val="min"/>', '<c:crosses val="autoZero"/>');
    } else {
      body = '<c:scatterChart><c:scatterStyle val="lineMarker"/><c:varyColors val="0"/>' + rf.series.map(function (s, j) {
        var c = hex(s.color, j), lineOn = s.line !== false, dotOn = s.dots !== false;
        return '<c:ser><c:idx val="' + j + '"/><c:order val="' + j + '"/><c:tx><c:v>' + esc(s.name) + '</c:v></c:tx><c:spPr>' + (lineOn ? ln(c, Math.round(sp.th.sw * 14000), sp.th.xd[j % 3]) : '<a:ln w="19050"><a:noFill/></a:ln>') + '</c:spPr><c:marker>' + (dotOn ? '<c:symbol val="' + sp.th.xs[j % 3] + '"/><c:size val="' + Math.round(sp.th.r * 2 + 1) + '"/><c:spPr><a:solidFill><a:srgbClr val="' + (sp.th.hollow === 1 ? 'FFFFFF' : c) + '"/></a:solidFill>' + ln(sp.th.hollow === 2 ? 'FFFFFF' : c, 9525) + '</c:spPr>' : '<c:symbol val="none"/>') + '</c:marker><c:xVal>' + numRef(s.xcol, s.r1, s.r2, s.pts.map(function (q) { return q[0]; })) + '</c:xVal><c:yVal>' + numRef(s.ycol, s.r1, s.r2, s.pts.map(function (q) { return q[1]; })) + '</c:yVal><c:smooth val="0"/></c:ser>';
      }).join('') + '<c:axId val="111"/><c:axId val="222"/></c:scatterChart>' + valAx(111, 222, 'b', sp.xl, { log: sp.logx, min: sp.x0, max: sp.x1, th: sp.th }) + valAx(222, 111, 'l', sp.yl, { flip: sp.flip, min: sp.y0, max: sp.y1, th: sp.th });
    }
    return h + body + '<c:spPr><a:solidFill><a:srgbClr val="' + H6(sp.th.bg) + '"/></a:solidFill></c:spPr></c:plotArea>' + (sp.series.some(function (q) { return q.name; }) ? '<c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend>' : '') + '<c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart><c:spPr><a:solidFill><a:srgbClr val="' + H6(sp.th.bg) + '"/></a:solidFill>' + ln(H6(sp.th.frame), Math.round(sp.th.fw * 9525)) + '</c:spPr><c:txPr><a:bodyPr/><a:lstStyle/><a:p><a:pPr><a:defRPr sz="900"><a:latin typeface="' + esc(/Cairo|Segoe/.test(sp.th.font) ? 'Calibri' : sp.th.font.split(',')[0]) + '"/></a:defRPr></a:pPr><a:endParaRPr lang="en-US"/></a:p></c:txPr></c:chartSpace>';
  }
  function injectCharts(buf, ph, refs) {
    return JSZip.loadAsync(buf).then(function (zip) {
      var ct = '', drawing = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart">', drels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">';
      ph.forEach(function (p, i) {
        var n = i + 1; zip.file('xl/charts/chart' + n + '.xml', chartXml(p.spec, refs[i]));
        ct += '<Override PartName="/xl/charts/chart' + n + '.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>';
        drels += '<Relationship Id="rId' + n + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart' + n + '.xml"/>';
        drawing += '<xdr:twoCellAnchor><xdr:from><xdr:col>0</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>' + (p.row - 1) + '</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>60</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>' + (p.row - 1 + p.rows) + '</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="' + (n + 1) + '" name="Chart ' + n + '"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart r:id="rId' + n + '"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>';
      });
      drawing += '</xdr:wsDr>'; drels += '</Relationships>';
      zip.file('xl/drawings/drawing1.xml', drawing); zip.file('xl/drawings/_rels/drawing1.xml.rels', drels);
      ct += '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>';
      var sp = 'xl/worksheets/sheet1.xml', relp = 'xl/worksheets/_rels/sheet1.xml.rels';
      return zip.file('[Content_Types].xml').async('string').then(function (c) {
        zip.file('[Content_Types].xml', c.replace('</Types>', ct + '</Types>'));
        return zip.file(sp).async('string');
      }).then(function (s) {
        if (s.indexOf('xmlns:r=') < 0) s = s.replace('<worksheet ', '<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ');
        s = s.replace('</worksheet>', '<drawing r:id="rIdDr1"/></worksheet>'); zip.file(sp, s);
        var ex = zip.file(relp); return ex ? ex.async('string') : Promise.resolve(null);
      }).then(function (r) {
        var rel = '<Relationship Id="rIdDr1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/>';
        zip.file(relp, r ? r.replace('</Relationships>', rel + '</Relationships>') : '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + rel + '</Relationships>');
        return zip.generateAsync({ type: 'arraybuffer', compression: 'DEFLATE' });
      });
    });
  }
  window.ELKXL = { build: build };
})();
