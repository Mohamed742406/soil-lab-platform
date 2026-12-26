/* r16: calm palette + night-mode colour normaliser for inline styles (screen only; reports are separate documents) */
(function () {
  var PR = ['backgroundColor', 'backgroundImage', 'color', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor', 'outlineColor'];
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; } return [h, s, l]; }
  function hex(r, g, b) { return 'rgb(' + r + ', ' + g + ', ' + b + ')'; }
  function day(r, g, b, prop) {
    var q = hsl(r, g, b), h = q[0], s = q[1], l = q[2];
    if (s < 0.16) return (prop === 'color' && l > 0.38 && l < 0.8) ? [75, 70, 58] : null;
    if (h >= 18 && h <= 55 && s >= 0.25 && l > 0.1 && l < 0.7) {
      if (prop === 'color') return l < 0.24 ? [31, 36, 48] : l < 0.4 ? [47, 75, 117] : [58, 90, 140];
      if (prop.indexOf('border') === 0 || prop === 'outlineColor') return l < 0.4 ? [47, 75, 117] : [127, 150, 190];
      return l < 0.3 ? [47, 75, 117] : l < 0.55 ? [58, 90, 140] : [106, 134, 180];
    }
    if (h >= 22 && h <= 50 && s < 0.6) return null;
    if ((h <= 14 || h >= 340) && s > 0.35) return null;
    if (l < 0.3) return [47, 75, 117]; if (l < 0.55) return [58, 90, 140]; if (l < 0.8) return [74, 106, 156]; return [246, 247, 249];
  }
  function dark(r, g, b, prop) {
    var q = hsl(r, g, b), l = q[2];
    if (prop === 'color') return l < 0.6 ? [228, 224, 214] : null;
    if (prop.indexOf('border') === 0 || prop === 'outlineColor') return l > 0.72 ? [86, 96, 115] : null;
    return l > 0.72 ? [42, 48, 60] : null;
  }
  function conv(val, prop, isDark) {
    return val.replace(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,\/]+([\d.]+))?\s*\)/g, function (m, r, g, b, a) {
      r = +r; g = +g; b = +b; var o = day(r, g, b, prop); if (o) { r = o[0]; g = o[1]; b = o[2]; }
      if (isDark) { var d = dark(r, g, b, prop); if (d) { r = d[0]; g = d[1]; b = d[2]; } }
      return a !== undefined ? 'rgba(' + r + ', ' + g + ', ' + b + ', ' + a + ')' : hex(r, g, b);
    });
  }
  function one(el, isDark) {
    var st = el.style; if (!st || !st.length) return;
    var rec; try { rec = el.__oc || (el.__oc = {}); } catch (e) { return; }
    PR.forEach(function (p) {
      var cur = st[p]; if (!cur) { if (rec[p]) delete rec[p]; return; }
      var r = rec[p];
      if (r && r.a === cur) { /* untouched since last pass: re-derive from original */ cur = r.o; } else if (r) { r = null; }
      var nv = conv(cur, p, isDark);
      rec[p] = { o: cur, a: nv };
      if (nv !== st[p]) st.setProperty(p.replace(/[A-Z]/g, function (c) { return '-' + c.toLowerCase(); }), nv);
      rec[p].a = st[p];
    });
  }

  /* computed-style night pass: handles class-based colours (stylesheet rules) too */
  var DK = [];
  function lumOf(c) { var m = /rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,\/]+([\d.]+))?/.exec(c); if (!m) return null; return { l: hsl(+m[1], +m[2], +m[3])[2], a: m[4] === undefined ? 1 : +m[4] }; }
  function setDk(el, prop, val) { var k = 'data-dk' + prop; if (!el.hasAttribute(k)) el.setAttribute(k, el.style.getPropertyValue(prop) + '|' + el.style.getPropertyPriority(prop)); el.style.setProperty(prop, val, 'important'); }
  function undoDk() {
    var all = document.querySelectorAll('[data-dkbackground-color],[data-dkcolor],[data-dkbackground-image],[data-dkborder-color]');
    for (var i = 0; i < all.length; i++) { var el = all[i];
      ['background-color', 'color', 'background-image', 'border-color'].forEach(function (p) { var k = 'data-dk' + p; if (el.hasAttribute(k)) { var v = el.getAttribute(k).split('|'); if (v[0]) el.style.setProperty(p, v[0], v[1]); else el.style.removeProperty(p); el.removeAttribute(k); } });
    }
  }
  function darkPass() {
    undoDk();
    var els = document.querySelectorAll('#mainContent *'), i, el, cs, bg, o;
    var bgs = new Map();
    for (i = 0; i < els.length; i++) { el = els[i]; if (/^(SCRIPT|STYLE|CANVAS|IMG|SVG|PATH|OPTION)$/i.test(el.tagName) || el.closest('svg') || el.closest('.no-palette')) continue;
      cs = getComputedStyle(el);
      bg = lumOf(cs.backgroundColor);
      if (cs.backgroundImage && cs.backgroundImage !== 'none' && /gradient/.test(cs.backgroundImage)) {
        var st = cs.backgroundImage.match(/rgba?\([^)]*\)/g) || [], lights = st.filter(function (c) { var q = lumOf(c); return q && q.l > 0.72; }).length;
        if (lights && lights >= st.length / 2) { setDk(el, 'background-image', 'none'); setDk(el, 'background-color', '#2a303c'); bg = { l: 0.2, a: 1 }; }
      } else if (bg && bg.a > 0.5 && bg.l > 0.72) { setDk(el, 'background-color', '#2a303c'); bg = { l: 0.2, a: 1 }; }
      if (bg && bg.a > 0.5) bgs.set(el, bg.l);
    }
    for (i = 0; i < els.length; i++) { el = els[i]; if (/^(SCRIPT|STYLE|CANVAS|IMG|SVG|PATH|OPTION)$/i.test(el.tagName) || el.closest('svg') || el.closest('.no-palette')) continue;
      cs = getComputedStyle(el);
      o = lumOf(cs.color); if (!o || o.l > 0.8) continue;
      var p = el, bl = null; while (p && p !== document.body) { if (bgs.has(p)) { bl = bgs.get(p); break; } p = p.parentElement; }
      if (bl === null) bl = 0.1;
      if (bl < 0.45) setDk(el, 'color', o.l < 0.3 && o.l > 0.2 ? '#f0ede6' : '#f0ede6');
    }
    // contrast fallback: any text under 4.2:1 against its real background gets a readable colour
    function rl(c) { var a = c.map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
    function pc(c) { var m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,\/]+([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; }
    for (i = 0; i < els.length; i++) { el = els[i]; if (/^(SCRIPT|STYLE|CANVAS|IMG|SVG|PATH|OPTION|BR)$/i.test(el.tagName) || el.closest('svg') || el.closest('.no-palette')) continue;
      var hasT = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? true : Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if (!hasT) continue; cs = getComputedStyle(el); var fg = pc(cs.color); if (!fg) continue;
      var q = el, bgc = null; while (q && q.nodeType === 1) { var qs = getComputedStyle(q), g = qs.backgroundImage && qs.backgroundImage.match(/rgba?\([^)]*\)/g); if (g) { var gp = pc(g[0]); if (gp && gp[3] > .5) { bgc = gp; break; } } var bb = pc(qs.backgroundColor); if (bb && bb[3] > .9) { bgc = bb; break; } q = q.parentElement; }
      if (!bgc) bgc = [22, 26, 33, 1];
      var L1 = rl(fg), L2 = rl(bgc), ra = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
      if (ra < 4.2) setDk(el, 'color', L2 < .35 ? '#f0ede6' : '#2b2519');
    }
  }

  /* r22 blue pass: any brown/gold left on screen (class-based too) becomes the unified blue system */
  function isBrown(r, g, b, isDark, prop) { var q = hsl(r, g, b); return q[0] >= 18 && q[0] <= 55 && q[1] >= 0.25 && q[2] > 0.1 && q[2] < ((isDark && prop === 'color') ? 0.92 : 0.7); }
  function bmap(r, g, b, isDark, prop) {
    var l = hsl(r, g, b)[2];
    if (prop === 'color') { if (isDark) return l > 0.6 ? [214, 224, 242] : [127, 160, 214]; return l < 0.24 ? [31, 36, 48] : l < 0.4 ? [47, 75, 117] : [58, 90, 140]; }
    if (prop === 'border') { if (isDark) return [91, 119, 163]; return l < 0.4 ? [47, 75, 117] : [127, 150, 190]; }
    return l < 0.3 ? [47, 75, 117] : l < 0.55 ? [58, 90, 140] : [106, 134, 180];
  }
  function blueConv(str, isDark, prop) {
    return str.replace(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,\/]+([\d.]+))?\s*\)/g, function (m, r, g, b, a) {
      r = +r; g = +g; b = +b; if (!isBrown(r, g, b, isDark, prop)) return m; var o = bmap(r, g, b, isDark, prop);
      return a !== undefined ? 'rgba(' + o[0] + ', ' + o[1] + ', ' + o[2] + ', ' + a + ')' : 'rgb(' + o[0] + ', ' + o[1] + ', ' + o[2] + ')';
    });
  }
  function bluePass() {
    var isDark = document.body.classList.contains('dark-mode');
    var els = document.querySelectorAll('body *'), i, el, cs, v, nv;
    for (i = 0; i < els.length; i++) { el = els[i];
      if (/^(SCRIPT|STYLE|CANVAS|IMG|SVG|PATH|OPTION|BR|HEAD|META|LINK)$/i.test(el.tagName) || el.closest('svg') || el.closest('.no-palette') || el.closest('#elkverPanel') || el.closest('.bn-b')) continue;
      cs = getComputedStyle(el);
      v = cs.color; nv = blueConv(v, isDark, 'color'); if (nv !== v) setDk(el, 'color', nv);
      v = cs.backgroundColor; nv = blueConv(v, isDark, 'bg'); if (nv !== v) setDk(el, 'background-color', nv);
      v = cs.backgroundImage; if (v && v !== 'none' && /gradient/.test(v)) { nv = blueConv(v, isDark, 'bg'); if (nv !== v) setDk(el, 'background-image', nv); }
      var bw = parseFloat(cs.borderTopWidth) + parseFloat(cs.borderRightWidth) + parseFloat(cs.borderBottomWidth) + parseFloat(cs.borderLeftWidth);
      if (bw > 0) { var bs = [cs.borderTopColor, cs.borderRightColor, cs.borderBottomColor, cs.borderLeftColor], ch = false;
        var bn = bs.map(function (c) { var x = blueConv(c, isDark, 'border'); if (x !== c) ch = true; return x; });
        if (ch) setDk(el, 'border-color', bn.join(' ')); }
    }

    // contrast fallback after the blue conversion
    function rl2(c) { var a = c.map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * a[0] + .7152 * a[1] + .0722 * a[2]; }
    function pc2(c) { var m = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:[ ,\/]+([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; }
    for (i = 0; i < els.length; i++) { el = els[i];
      if (/^(SCRIPT|STYLE|CANVAS|IMG|SVG|PATH|OPTION|BR|HEAD|META|LINK)$/i.test(el.tagName) || el.closest('svg') || el.closest('.no-palette') || el.closest('#elkverPanel') || el.closest('.bn-b')) continue;
      var hasT = /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName) ? true : Array.prototype.some.call(el.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); });
      if (!hasT) continue; cs = getComputedStyle(el); var fg = pc2(cs.color); if (!fg) continue;
      var q = el, bgc = null; while (q && q.nodeType === 1) { var qs = getComputedStyle(q), g = qs.backgroundImage && qs.backgroundImage.match(/rgba?\([^)]*\)/g); if (g) { var gp = pc2(g[0]); if (gp && gp[3] > .5) { bgc = gp; break; } } var bb = pc2(qs.backgroundColor); if (bb && bb[3] > .9) { bgc = bb; break; } q = q.parentElement; }
      if (!bgc) bgc = isDark ? [22, 26, 33, 1] : [244, 241, 236, 1];
      var L1 = rl2(fg), L2 = rl2(bgc), ra = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
      if (ra < 4.2) setDk(el, 'color', L2 < .35 ? '#f0ede6' : '#1f2430');
    }
  }
  function chartFix() {
    var isDark = document.body.classList.contains('dark-mode');
    try { if (window.Chart) { var tc = isDark ? '#e8e2d4' : '#222', gc = isDark ? 'rgba(232,226,212,.18)' : 'rgba(0,0,0,.1)'; Chart.defaults.color = tc; Chart.defaults.borderColor = gc;
      var ins = Chart.instances ? (Array.isArray(Chart.instances) ? Chart.instances : Object.keys(Chart.instances).map(function (k) { return Chart.instances[k]; })) : [];
      ins.forEach(function (c) { var o = (c.config && c.config._config && c.config._config.options) || c.options || {}; var cur0 = o.scales && o.scales.x && o.scales.x.ticks && o.scales.x.ticks.color; if (cur0 === tc && (!c.__lastDark === !isDark)) return; c.__lastDark = isDark; var sc = o.scales || {}; Object.keys(sc).forEach(function (k) { var a = sc[k]; a.ticks = a.ticks || {}; a.ticks.color = tc; a.grid = a.grid || {}; a.grid.color = gc; if (a.title) a.title.color = tc; });
        if (o.plugins && o.plugins.legend) { o.plugins.legend.labels = o.plugins.legend.labels || {}; o.plugins.legend.labels.color = tc; } if (o.plugins && o.plugins.title) o.plugins.title.color = tc; c.update('none'); }); } } catch (e) {}
  }
  setInterval(function () { if (document.body) chartFix(); }, 1500);
  function run() {
    var isDark = document.body.classList.contains('dark-mode');
    if (!isDark) undoDk();
    chartFix();
    var all = document.querySelectorAll('#mainContent [style], #sidebarNav [style], header [style]');
    for (var i = 0; i < all.length; i++) if (!all[i].closest('.no-palette') && !all[i].closest('.bn-b')) one(all[i], false);
    if (isDark) darkPass();
  }
  var t; function soon() { clearTimeout(t); t = setTimeout(run, 150); }
  function start() {
    run();
    var mc = document.getElementById('mainContent') || document.body;
    new MutationObserver(soon).observe(mc, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    new MutationObserver(soon).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    var sn = document.getElementById('sidebarNav'); if (sn) new MutationObserver(soon).observe(sn, { attributes: true, subtree: true, attributeFilter: ['class'] });
    var hd = document.querySelector('header'); if (hd) new MutationObserver(soon).observe(hd, { attributes: true, subtree: true, attributeFilter: ['class'] });
    window.__elkPalette = run;
  }
  if (document.readyState === 'complete') start(); else window.addEventListener('load', function () { setTimeout(start, 300); });
})();
