/* ASTM D7928-17 hydrometer (replaces D422-63 tab logic). Element ids keep the d422 prefix. */
var d422Points = window.d422Points = window.d422Points || [];
var D7928_ROWS = 8, D7928_TIMES = [1, 2, 4, 15, 30, 60, 240, 1440];
var D7928_RHOC = 0.99821, D7928_RHOW = 0.99821, D7928_MU = 0.0100, D7928_G = 980.7;
function d7n(id) { var e = document.getElementById(id); if (!e || e.value === '') return null; var v = parseFloat(e.value); return isFinite(v) ? v : null; }
function d7s(id, t) { var e = document.getElementById(id); if (e) e.textContent = t; }
function d7sig(v, n) { return v === null ? '' : Number(v.toPrecision(n)).toString(); }
function d422ToggleMd() { var m = document.getElementById('d422MdMode').value; document.getElementById('d422MoistBox').style.display = m === 'moist' ? '' : 'none'; document.getElementById('d422DryBox').style.display = m === 'dry' ? '' : 'none'; }
function resetD422() {
  ['d422Prep', 'd422Sieve', 'd422Disp', 'd422HydId', 'd422CylId', 'd422Start', 'd422Gs', 'd422PassNo10', 'd422Wair', 'd422Wc', 'd422Mdd', 'd422Mdisp', 'd422Mdr', 'd422Vsp', 'd422Ac', 'd422Vhb', 'd422Hr1', 'd422Hr2', 'd422r1', 'd422r2', 'd422Cm', 'd422AB', 'd422Temp'].forEach(function (id) { var e = document.getElementById(id); if (e) e.value = ''; });
  for (var i = 1; i <= D7928_ROWS; i++) {
    var t = document.getElementById('d422T' + i); if (t) t.value = D7928_TIMES[i - 1];
    ['d422Rh', 'd422Tc', 'd422Rd'].forEach(function (p) { var e = document.getElementById(p + i); if (e) e.value = ''; });
    ['R', 'L', 'D', 'Ps', 'Pass'].forEach(function (s) { d7s('d422' + s + i, ''); });
  }
  d422Points = window.d422Points = []; d7s('d422Sum', '');
}
function loadD422Demo() {
  resetD422();
  var sv = function (id, v) { var e = document.getElementById(id); if (e) e.value = v; };
  sv('d422HydrometerType', '152H'); sv('d422MdMode', 'moist'); d422ToggleMd();
  sv('d422PrepSel', 'moist'); sv('d422GsBasis', 'assumed'); sv('d422Foam', 'No'); sv('d422Sieve', 'No.10 (2.0 mm)'); sv('d422Disp', 'Sodium hexametaphosphate, 40 g/L (ASSUMED)'); sv('d422HydId', 'H-01 (ASSUMED)'); sv('d422CylId', 'C-01 (ASSUMED)'); sv('d422Start', '2026-11-28 09:00'); sv('d422Gs', 2.65); sv('d422PassNo10', 70); sv('d422Wair', 60.00); sv('d422Wc', 2.0); sv('d422Mdr', 18.50);
  sv('d422Vsp', 1000); sv('d422Ac', 33.2); sv('d422Vhb', 67); sv('d422Hr1', 9.1); sv('d422Hr2', 17.3); sv('d422r1', 50); sv('d422r2', 0); sv('d422Cm', 0.5); sv('d422AB', 3.4);
  var rm = [36, 31, 26, 19.5, 15, 11.5, 8, 5.5], tc = [21, 21, 21, 21, 21, 21, 20.5, 20.5];
  for (var i = 0; i < D7928_ROWS; i++) { sv('d422Rh' + (i + 1), rm[i]); sv('d422Tc' + (i + 1), tc[i]); }
}
function calculateD422() {
  var type = document.getElementById('d422HydrometerType').value, mode = document.getElementById('d422MdMode').value;
  var Gs = d7n('d422Gs'), Vsp = d7n('d422Vsp'), Ac = d7n('d422Ac'), Vhb = d7n('d422Vhb'), Hr1 = d7n('d422Hr1'), Hr2 = d7n('d422Hr2'), r1 = d7n('d422r1'), r2 = d7n('d422r2'), Cm = d7n('d422Cm') || 0, AB = d7n('d422AB'), sep = d7n('d422PassNo10'), Tdef = d7n('d422Temp');
  var Md = null;
  if (mode === 'moist') { var Mm = d7n('d422Wair'), wc = d7n('d422Wc'); if (Mm !== null && wc !== null) Md = Mm / (1 + wc / 100); }
  else { var Mdd = d7n('d422Mdd'), Mdisp = d7n('d422Mdisp'); if (Mdd !== null && Mdisp !== null) Md = Mdd - Mdisp; }
  var miss = []; [['Gs', Gs], ['Md (الكتلة الجافة)', Md], ['Vsp', Vsp], ['Ac', Ac], ['Vhb', Vhb], ['Hr1', Hr1], ['Hr2', Hr2], ['r1', r1], ['r2', r2]].forEach(function (p) { if (p[1] === null) miss.push(p[0]); });
  if (miss.length) { alert('أدخل: ' + miss.join('، ')); return; }
  Md = Math.round(Md * 100) / 100;
  var rowsOut = [], warn = []; if (Md < 15) warn.push('Md أقل من 15 g (الحد الأدنى للجزء الناعم في العينة 1.2)');
  d422Points = [];
  for (var i = 1; i <= D7928_ROWS; i++) {
    var t = d7n('d422T' + i), rm = d7n('d422Rh' + i); if (!t || rm === null) continue;
    var T = d7n('d422Tc' + i); if (T === null) T = Tdef; var rdIn = d7n('d422Rd' + i), rd;
    if (rdIn !== null) rd = rdIn;
    else { if (AB === null || T === null) { warn.push('الصف ' + i + ': محتاج A/B ودرجة حرارة أو rd من الأسطوانة المرجعية'); continue; }
      rd = type === '151H' ? AB - 7.784e-6 * T - 4.959e-6 * T * T : AB - 1.248e-2 * T - 7.950e-3 * T * T; }
    rd = type === '151H' ? Math.round(rd * 1e4) / 1e4 : Math.round(rd * 10) / 10;
    var Hm = Hr2 + ((Hr1 - Hr2) / (r2 - r1)) * (r2 - rm + Cm) - Vhb / (2 * Ac);
    var N = type === '151H' ? (Gs / (Gs - 1)) * (Vsp / Md) * D7928_RHOC * (rm - rd) * 100 : 0.6226 * (Gs / (Gs - 1)) * (Vsp / Md) * (rm - rd) * (100 / 1000);
    var D = Math.sqrt(18 * D7928_MU / (D7928_RHOW * D7928_G * (Gs - 1)) * Hm / (t * 60)) * 10;
    var rmin = Math.min(r1, r2), rmax = Math.max(r1, r2); if (rm < rmin || rm > rmax) warn.push('الصف ' + i + ': rm خارج مدى الهيدروميتر');
    var Nc = Math.max(0, Math.min(100, N)), pass = Nc * (sep === null ? 100 : sep) / 100;
    d7s('d422R' + i, type === '151H' ? rd.toFixed(4) : rd.toFixed(1)); d7s('d422L' + i, d7sig(Hm, 2)); d7s('d422D' + i, d7sig(D, 2)); d7s('d422Ps' + i, Math.round(N)); d7s('d422Pass' + i, pass.toFixed(1));
    d422Points.push({ D: D, pass: pass, N: N }); rowsOut.push({ t: t, T: T, rm: rm, rd: rd, Hm: Hm, D: D, N: N, pass: pass });
  }
  d422Points.sort(function (a, b) { return b.D - a.D; }); window.d422Points = d422Points;
  var Mdr = d7n('d422Mdr'), s = 'Md = ' + Md.toFixed(2) + ' g'; if (Mdr !== null) s += ' | Pp (المار من No.200) = ' + (100 * (1 - Mdr / Md)).toFixed(1) + ' %';
  if (sep === null) s += ' | % المار من منخل الفصل غير مدخل: افترضنا 100%';
  var PpV = Mdr !== null ? 100 * (1 - Mdr / Md) : null;
  window.d422Last = { type: type, mode: mode, Gs: Gs, Md: Md, Mm: d7n('d422Wair'), wc: d7n('d422Wc'), Mdd: d7n('d422Mdd'), Mdisp: d7n('d422Mdisp'), Mdr: Mdr, Pp: PpV, Vsp: Vsp, Ac: Ac, Vhb: Vhb, Cm: Cm, AB: AB, r1: r1, r2: r2, Hr1: Hr1, Hr2: Hr2, sep: sep, rows: rowsOut, warn: warn };
  d7s('d422Sum', s + (warn.length ? ' | تنبيه: ' + warn.join(' ; ') : ''));
  if (typeof results !== 'undefined' && results && results.unified && results.unified.length > 0) { buildCombinedCurve(); updateGradationChart(); calculateDValues(); }
}
function toggleD422Glossary() { var c = document.getElementById('d422GlossaryContent'); if (c) c.classList.toggle('hidden'); }
