/* Classic black-and-white print style, applied to every test report (headers, fills and colours removed; charts keep their line colours). */
var ELK_BW_CSS = 'html,body{background:#fff!important}img.elkv-stamp,img.elkv-sig{filter:grayscale(1) contrast(1.2)!important}.warn{border:1px solid #000!important;border-radius:0!important;box-shadow:none!important}.st::before,.sec::before{background:#000!important}'
  + 'body *:not(i):not(.lsw):not(.leg-dot):not(.leg-line):not(svg):not(svg *){background:none!important;color:#000!important;border-color:#000!important;box-shadow:none!important;text-shadow:none!important;-webkit-text-fill-color:#000!important}'
  + '.accent-bar{display:none!important}'
  + '.sec,.sec-hdr,.st,.chart-hdr,.sec-title{outline:1px solid #000!important;outline-offset:-1px!important}'
  + 'thead th,th{outline:1px solid #000!important;outline-offset:-1px!important}'
  + '.report-no-box,.rb,.card,.sum-item,.mbox,.sig-cell,.remarks{border-radius:0!important}'
  + '@media print{html,body{background:#fff!important}}';
var ELK_MODERN_CSS = ':root{--ink:#1f2d3a;--navy:#2f5d84;--teal:#2f6f9f;--teal2:#4f8fbf;--line:#d5e0ea;--bg:#f7fafc;--alt:#f1f6fa;--calc:#eaf3fa;--hi:#d6e8f5}html,body{background:#fff!important}body{color:#1f2d3a!important}.page{box-shadow:none!important}.accent-bar{height:3px!important;background:#8fb8d8!important}.header{background:#fff!important;color:#243447!important;border-bottom:1.5px solid #8fb8d8;padding:8px 6px 6px!important}.header-title{color:#243447!important;font-size:13pt!important;font-weight:700!important;letter-spacing:0!important}.header-sub{color:#6b7f94!important}.header-std{color:#8f7448!important}.report-no-box{background:#f4f8fb!important;border:1px solid #cdd9e5!important;border-radius:3px!important}.report-no-lbl,.report-form{color:#7a8ca0!important}.report-no-val{color:#2f5d84!important}.sec{background:none!important;color:#2f5d84!important;border:none!important;border-bottom:1px solid #cdd9e5!important;padding:3px 0 2px!important;margin:6px 0 3px!important;text-transform:uppercase;letter-spacing:.06em}.sec-num{background:#e4eef6!important;color:#2f5d84!important}.info-grid{border:none!important;border-top:1px solid #e1e8ef!important}.ic{border-left:none!important;border-bottom:1px solid #e8eef4!important}.ic-lbl{background:none!important;color:#6b7f94!important;border-left:none!important;font-weight:600!important}.ic-val{color:#1f2d3a!important}.dtbl thead tr th,.dtbl thead tr th:first-child{background:#eef4f9!important;color:#2f5d84!important;border:none!important;border-bottom:1.5px solid #9dbad3!important}.dtbl td,.dtbl tbody tr td{border:none!important;border-bottom:1px solid #edf1f5!important;background:none!important}.dtbl tbody tr:nth-child(even) td{background:#fafcfd!important}.card,.card.g{background:#fff!important;border:1px solid #cdd9e5!important;border-radius:8px!important;box-shadow:none!important}.card.g{border-color:#a9d1b6!important}.rb-lbl{color:#6b7f94!important}.rb-val{color:#2f5d84!important}.card.g .rb-val{color:#2f7a4d!important}.note{background:#f7f9fb!important;border:none!important;border-left:3px solid #b7cde0!important;color:#4a5b6c!important}.sig-cell{border:none!important;border-top:1px solid #cdd9e5!important;background:none!important}.footer{background:none!important;border-top:1px solid #dfe7ee!important;color:#8896a5!important}.footer *{color:#8896a5!important}.mbox{border:1px solid #cdd9e5!important;border-radius:4px!important}.mbox.active{border-color:#8fb8d8!important;background:#f1f7fc!important}/* D6913 family */.hdr{background:#fff!important;border-bottom:1.5px solid #8fb8d8;border-radius:0!important;padding:6px 4px!important}.hdr-logo{display:none!important}.hdr-mid,.hdr-mid .ttl{color:#243447!important}.hdr-mid .lab,.hdr-mid .sub{color:#6b7f94!important;opacity:1!important}.hdr-right,.hdr-right .std,.hdr-right .pg,.hdr-right .rev{color:#6b7f94!important;opacity:1!important}.st::before{background:#8fb8d8!important}.st-lbl{color:#2f5d84!important}.st-rule{background:#d5e0ea!important}.pf label{color:#6b7f94!important}.pf .val{border-bottom:1px solid #d5e0ea!important}.mi{border:1px solid #d5e0ea!important;border-radius:4px!important}.mi .ml{color:#6b7f94!important}.mi.calc{background:#f1f7fc!important}.mi.calc .mv{color:#2f5d84!important}table.sieve thead tr th{background:#eef4f9!important;color:#2f5d84!important;border-right:none!important;border-bottom:1.5px solid #9dbad3!important}table.sieve tbody tr td{border-right:none!important;border-bottom:1px solid #edf1f5!important}.sc{background:#f5f9fc!important;color:#2f5d84!important}.tcalc{background:#f0f6fb!important;color:#2f5d84!important}.tcalc.hi{background:#d9eaf6!important;color:#1f4a6e!important}.tbl-wrap,.chart-box{border:1px solid #d5e0ea!important;border-radius:6px!important}.ff{color:#8896a5!important;border-top:1px solid #dfe7ee!important}.ff *{color:#8896a5!important}.hdr{grid-template-columns:1fr auto!important}.iso-badge{background:#e4eef6!important;color:#2f5d84!important}.auth-hdr{background:#eef4f9!important;color:#2f5d84!important;border-bottom:1px solid #cdd9e5}.auth{border-radius:6px!important}[style*="background:#12325a"],[style*="background:var(--navy)"]{background:#dce9f5!important;color:#1f4a6e!important}[style*="background:#006d74"]{background:#d5ebdf!important;color:#1f6b45!important}.ac .ac-hdr{color:#2f5d84!important}.auth-rem label{color:#2f5d84!important}.sec-en{opacity:.7!important}table.cls thead th{color:#2f5d84!important}';
var ELK_FORMAL_CSS = ':root{--ink:#2f2718;--navy:#5a4a2a;--teal:#8a6d3b;--teal2:#a8863f;--line:#cfc3a3;--bg:#fbf8f0;--alt:#f7f1e3;--calc:#f3ead6;--hi:#e8d9b5}html,body{background:#fff!important}body{color:#2f2718!important}.page{box-shadow:none!important;border:4px double #b8a06a!important}.accent-bar{display:none!important}.header{background:#faf5ea!important;color:#3d3322!important;display:flex!important;flex-direction:column;align-items:center;text-align:center;border-bottom:3px double #b8a06a;padding:8px 10px 6px!important;gap:3px}.header-left{text-align:center}.header-title{color:#3d3322!important;font-family:Georgia,\'Times New Roman\',serif;font-size:14pt!important;font-weight:700!important;letter-spacing:.05em!important;text-transform:uppercase}.header-sub{color:#6b5b3a!important}.header-std{color:#8a6d3b!important}.header-right{text-align:center!important;min-width:0!important;display:flex!important;flex-direction:row!important;flex-wrap:wrap;justify-content:center;gap:4px 14px!important;align-items:center}.header-right>*{margin:0!important}.report-no-box{background:#fff!important;border:1px solid #b8a06a!important;border-radius:0!important;display:flex!important;gap:6px;align-items:center}.report-no-lbl{display:inline!important;color:#6b5b3a!important}.report-no-val{color:#3d3322!important}.report-form{color:#8a7b5a!important;margin:0!important}.sec{background:#f1e8d4!important;color:#4a3d24!important;border:1px solid #c9b88d!important;font-family:Georgia,\'Times New Roman\',serif;text-transform:uppercase;letter-spacing:.04em}.sec-num{background:#b8a06a!important;color:#fff!important;border-radius:0!important}.info-grid{border:1px solid #c9b88d!important;border-bottom:none!important}.ic{border-bottom:1px solid #d9cfb4!important;border-left:1px solid #d9cfb4!important}.ic-lbl{background:#f7f1e3!important;color:#4a3d24!important;border-left:1px solid #d9cfb4!important}.ic-val{color:#2f2718!important}.dtbl thead tr th,.dtbl thead tr th:first-child{background:#ece1c8!important;color:#3d3322!important;border:1px solid #b8a06a!important;font-family:Georgia,\'Times New Roman\',serif}.dtbl td,.dtbl tbody tr td{border:1px solid #d9cfb4!important;background:none!important}.dtbl tbody tr:nth-child(even) td{background:#fbf8f0!important}.card,.card.g{background:#fffdf7!important;border:1.5px solid #b8a06a!important;border-radius:0!important;box-shadow:none!important}.rb-lbl{color:#6b5b3a!important}.rb-val{color:#3d3322!important;font-family:Georgia,\'Times New Roman\',serif}.card.g .rb-val{color:#5a4a2a!important}.note{background:#fbf8f0!important;border:1px solid #d9cfb4!important;color:#4a3d24!important}.sig-grid{border-top:3px double #b8a06a}.sig-cell{border:none!important;border-top:1px solid #b8a06a!important;background:none!important}.footer{background:#faf5ea!important;border-top:3px double #b8a06a!important;color:#6b5b3a!important}.footer *{color:#6b5b3a!important}.mbox{border:1px solid #c9b88d!important;border-radius:0!important}.mbox.active{border-color:#8a6d3b!important;background:#f7f1e3!important}/* D6913 family */.hdr{background:#faf5ea!important;border-bottom:3px double #b8a06a;border-radius:0!important;display:flex!important;flex-direction:column;align-items:center;text-align:center;gap:2px;padding:7px!important}.hdr-logo{display:none!important}.hdr-mid,.hdr-mid .ttl{color:#3d3322!important;text-align:center}.hdr-mid .ttl{font-family:Georgia,\'Times New Roman\',serif;font-size:13pt!important;text-transform:uppercase;letter-spacing:.04em}.hdr-mid .lab,.hdr-mid .sub{color:#6b5b3a!important;opacity:1!important}.hdr-right{text-align:center!important}.hdr-right,.hdr-right .std,.hdr-right .pg,.hdr-right .rev{color:#6b5b3a!important;opacity:1!important}.st{background:#f1e8d4;border:1px solid #c9b88d;padding:2px 6px}.st::before{background:#b8a06a!important;border-radius:0!important}.st-lbl{color:#4a3d24!important;font-family:Georgia,\'Times New Roman\',serif}.st-rule{display:none}.pf label{color:#6b5b3a!important}.pf .val{border-bottom:1px solid #b8a06a!important}.mi{border:1px solid #c9b88d!important;border-radius:0!important}.mi .ml{color:#6b5b3a!important}.mi.calc{background:#f3ead6!important}.mi.calc .mv{color:#4a3d24!important}table.sieve thead tr th{background:#ece1c8!important;color:#3d3322!important;border:1px solid #b8a06a!important}table.sieve tbody tr td{border:1px solid #d9cfb4!important}.sc{background:#f7f1e3!important;color:#4a3d24!important}.tcalc{background:#f3ead6!important;color:#4a3d24!important}.tcalc.hi{background:#e8d9b5!important;color:#3d3322!important}.tbl-wrap,.chart-box{border:1px solid #b8a06a!important;border-radius:0!important}.ff{background:#faf5ea!important;color:#6b5b3a!important;border-top:3px double #b8a06a!important}.ff *{color:#6b5b3a!important}.iso-badge{background:#ece1c8!important;color:#3d3322!important;border-radius:0!important}.auth-hdr{background:#ece1c8!important;color:#3d3322!important;border-bottom:1px solid #b8a06a;font-family:Georgia,\'Times New Roman\',serif}.auth{border:1px solid #b8a06a!important;border-radius:0!important}[style*="background:#12325a"],[style*="background:var(--navy)"]{background:#e8d9b5!important;color:#3d3322!important}[style*="background:#006d74"]{background:#efe3c3!important;color:#4a3d24!important}.ac .ac-hdr{color:#4a3d24!important}.auth-rem label{color:#4a3d24!important}table.cls thead th{color:#3d3322!important}';
function elkStyle() { try { var v = localStorage.getItem('elk_report_style'); return (v === 'classic' || v === 'modern' || v === 'formal') ? v : 'color'; } catch (e) { return 'color'; } }
function elkSetStyle(s) { try { localStorage.setItem('elk_report_style', s); } catch (e) {} var b = document.getElementById('elkStyleBtn'); if (b) b.textContent = elkStyleLabel(); }
var ELK_STYLES = ['color', 'classic', 'modern', 'formal'], ELK_STYLE_NAMES = { color: 'ملوّن', classic: 'كلاسيك أبيض وأسود', modern: 'حديث', formal: 'رسمي' };
function elkStyleLabel() { return 'نمط التقارير: ' + ELK_STYLE_NAMES[elkStyle()] + ' (اضغط للتبديل)'; }
function elkToggleStyle() { elkSetStyle(ELK_STYLES[(ELK_STYLES.indexOf(elkStyle()) + 1) % 4]); }
document.addEventListener('DOMContentLoaded', function () {
  var b = document.createElement('button'); b.id = 'elkStyleBtn'; b.className = 'no-print'; b.textContent = elkStyleLabel(); b.onclick = elkToggleStyle;
  b.style.cssText = 'position:fixed;bottom:10px;left:10px;z-index:99999;background:#111;color:#fff;border:2px solid #fff;border-radius:8px;padding:8px 12px;font:700 13px Cairo,Arial,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.4)';
  document.body.appendChild(b);
});
function elkBW(html) { return ELKVER.wrap(elkChTag(elkBW0(html)), html); }
function elkBW0(html) {
  if (elkStyle() === 'color') return String(html);
  var tag = '<style id="elkbw">' + (elkStyle() === 'modern' ? ELK_MODERN_CSS : elkStyle() === 'formal' ? ELK_FORMAL_CSS : ELK_BW_CSS) + '</style>';
  var s = String(html);
  var i = s.lastIndexOf('</head>');
  return i >= 0 ? s.slice(0, i) + tag + s.slice(i) : tag + s;
}
//---------------------------------------------------------------------
//
// QR Code Generator for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//  http://www.opensource.org/licenses/mit-license.php
//
// The word 'QR Code' is registered trademark of
// DENSO WAVE INCORPORATED
//  http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------

var qrcode = function() {

  //---------------------------------------------------------------------
  // qrcode
  //---------------------------------------------------------------------

  /**
   * qrcode
   * @param typeNumber 1 to 40
   * @param errorCorrectionLevel 'L','M','Q','H'
   */
  var qrcode = function(typeNumber, errorCorrectionLevel) {

    var PAD0 = 0xEC;
    var PAD1 = 0x11;

    var _typeNumber = typeNumber;
    var _errorCorrectionLevel = QRErrorCorrectionLevel[errorCorrectionLevel];
    var _modules = null;
    var _moduleCount = 0;
    var _dataCache = null;
    var _dataList = [];

    var _this = {};

    var makeImpl = function(test, maskPattern) {

      _moduleCount = _typeNumber * 4 + 17;
      _modules = function(moduleCount) {
        var modules = new Array(moduleCount);
        for (var row = 0; row < moduleCount; row += 1) {
          modules[row] = new Array(moduleCount);
          for (var col = 0; col < moduleCount; col += 1) {
            modules[row][col] = null;
          }
        }
        return modules;
      }(_moduleCount);

      setupPositionProbePattern(0, 0);
      setupPositionProbePattern(_moduleCount - 7, 0);
      setupPositionProbePattern(0, _moduleCount - 7);
      setupPositionAdjustPattern();
      setupTimingPattern();
      setupTypeInfo(test, maskPattern);

      if (_typeNumber >= 7) {
        setupTypeNumber(test);
      }

      if (_dataCache == null) {
        _dataCache = createData(_typeNumber, _errorCorrectionLevel, _dataList);
      }

      mapData(_dataCache, maskPattern);
    };

    var setupPositionProbePattern = function(row, col) {

      for (var r = -1; r <= 7; r += 1) {

        if (row + r <= -1 || _moduleCount <= row + r) continue;

        for (var c = -1; c <= 7; c += 1) {

          if (col + c <= -1 || _moduleCount <= col + c) continue;

          if ( (0 <= r && r <= 6 && (c == 0 || c == 6) )
              || (0 <= c && c <= 6 && (r == 0 || r == 6) )
              || (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
            _modules[row + r][col + c] = true;
          } else {
            _modules[row + r][col + c] = false;
          }
        }
      }
    };

    var getBestMaskPattern = function() {

      var minLostPoint = 0;
      var pattern = 0;

      for (var i = 0; i < 8; i += 1) {

        makeImpl(true, i);

        var lostPoint = QRUtil.getLostPoint(_this);

        if (i == 0 || minLostPoint > lostPoint) {
          minLostPoint = lostPoint;
          pattern = i;
        }
      }

      return pattern;
    };

    var setupTimingPattern = function() {

      for (var r = 8; r < _moduleCount - 8; r += 1) {
        if (_modules[r][6] != null) {
          continue;
        }
        _modules[r][6] = (r % 2 == 0);
      }

      for (var c = 8; c < _moduleCount - 8; c += 1) {
        if (_modules[6][c] != null) {
          continue;
        }
        _modules[6][c] = (c % 2 == 0);
      }
    };

    var setupPositionAdjustPattern = function() {

      var pos = QRUtil.getPatternPosition(_typeNumber);

      for (var i = 0; i < pos.length; i += 1) {

        for (var j = 0; j < pos.length; j += 1) {

          var row = pos[i];
          var col = pos[j];

          if (_modules[row][col] != null) {
            continue;
          }

          for (var r = -2; r <= 2; r += 1) {

            for (var c = -2; c <= 2; c += 1) {

              if (r == -2 || r == 2 || c == -2 || c == 2
                  || (r == 0 && c == 0) ) {
                _modules[row + r][col + c] = true;
              } else {
                _modules[row + r][col + c] = false;
              }
            }
          }
        }
      }
    };

    var setupTypeNumber = function(test) {

      var bits = QRUtil.getBCHTypeNumber(_typeNumber);

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[Math.floor(i / 3)][i % 3 + _moduleCount - 8 - 3] = mod;
      }

      for (var i = 0; i < 18; i += 1) {
        var mod = (!test && ( (bits >> i) & 1) == 1);
        _modules[i % 3 + _moduleCount - 8 - 3][Math.floor(i / 3)] = mod;
      }
    };

    var setupTypeInfo = function(test, maskPattern) {

      var data = (_errorCorrectionLevel << 3) | maskPattern;
      var bits = QRUtil.getBCHTypeInfo(data);

      // vertical
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 6) {
          _modules[i][8] = mod;
        } else if (i < 8) {
          _modules[i + 1][8] = mod;
        } else {
          _modules[_moduleCount - 15 + i][8] = mod;
        }
      }

      // horizontal
      for (var i = 0; i < 15; i += 1) {

        var mod = (!test && ( (bits >> i) & 1) == 1);

        if (i < 8) {
          _modules[8][_moduleCount - i - 1] = mod;
        } else if (i < 9) {
          _modules[8][15 - i - 1 + 1] = mod;
        } else {
          _modules[8][15 - i - 1] = mod;
        }
      }

      // fixed module
      _modules[_moduleCount - 8][8] = (!test);
    };

    var mapData = function(data, maskPattern) {

      var inc = -1;
      var row = _moduleCount - 1;
      var bitIndex = 7;
      var byteIndex = 0;
      var maskFunc = QRUtil.getMaskFunction(maskPattern);

      for (var col = _moduleCount - 1; col > 0; col -= 2) {

        if (col == 6) col -= 1;

        while (true) {

          for (var c = 0; c < 2; c += 1) {

            if (_modules[row][col - c] == null) {

              var dark = false;

              if (byteIndex < data.length) {
                dark = ( ( (data[byteIndex] >>> bitIndex) & 1) == 1);
              }

              var mask = maskFunc(row, col - c);

              if (mask) {
                dark = !dark;
              }

              _modules[row][col - c] = dark;
              bitIndex -= 1;

              if (bitIndex == -1) {
                byteIndex += 1;
                bitIndex = 7;
              }
            }
          }

          row += inc;

          if (row < 0 || _moduleCount <= row) {
            row -= inc;
            inc = -inc;
            break;
          }
        }
      }
    };

    var createBytes = function(buffer, rsBlocks) {

      var offset = 0;

      var maxDcCount = 0;
      var maxEcCount = 0;

      var dcdata = new Array(rsBlocks.length);
      var ecdata = new Array(rsBlocks.length);

      for (var r = 0; r < rsBlocks.length; r += 1) {

        var dcCount = rsBlocks[r].dataCount;
        var ecCount = rsBlocks[r].totalCount - dcCount;

        maxDcCount = Math.max(maxDcCount, dcCount);
        maxEcCount = Math.max(maxEcCount, ecCount);

        dcdata[r] = new Array(dcCount);

        for (var i = 0; i < dcdata[r].length; i += 1) {
          dcdata[r][i] = 0xff & buffer.getBuffer()[i + offset];
        }
        offset += dcCount;

        var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
        var rawPoly = qrPolynomial(dcdata[r], rsPoly.getLength() - 1);

        var modPoly = rawPoly.mod(rsPoly);
        ecdata[r] = new Array(rsPoly.getLength() - 1);
        for (var i = 0; i < ecdata[r].length; i += 1) {
          var modIndex = i + modPoly.getLength() - ecdata[r].length;
          ecdata[r][i] = (modIndex >= 0)? modPoly.getAt(modIndex) : 0;
        }
      }

      var totalCodeCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalCodeCount += rsBlocks[i].totalCount;
      }

      var data = new Array(totalCodeCount);
      var index = 0;

      for (var i = 0; i < maxDcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < dcdata[r].length) {
            data[index] = dcdata[r][i];
            index += 1;
          }
        }
      }

      for (var i = 0; i < maxEcCount; i += 1) {
        for (var r = 0; r < rsBlocks.length; r += 1) {
          if (i < ecdata[r].length) {
            data[index] = ecdata[r][i];
            index += 1;
          }
        }
      }

      return data;
    };

    var createData = function(typeNumber, errorCorrectionLevel, dataList) {

      var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectionLevel);

      var buffer = qrBitBuffer();

      for (var i = 0; i < dataList.length; i += 1) {
        var data = dataList[i];
        buffer.put(data.getMode(), 4);
        buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
        data.write(buffer);
      }

      // calc num max data.
      var totalDataCount = 0;
      for (var i = 0; i < rsBlocks.length; i += 1) {
        totalDataCount += rsBlocks[i].dataCount;
      }

      if (buffer.getLengthInBits() > totalDataCount * 8) {
        throw 'code length overflow. ('
          + buffer.getLengthInBits()
          + '>'
          + totalDataCount * 8
          + ')';
      }

      // end code
      if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
        buffer.put(0, 4);
      }

      // padding
      while (buffer.getLengthInBits() % 8 != 0) {
        buffer.putBit(false);
      }

      // padding
      while (true) {

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD0, 8);

        if (buffer.getLengthInBits() >= totalDataCount * 8) {
          break;
        }
        buffer.put(PAD1, 8);
      }

      return createBytes(buffer, rsBlocks);
    };

    _this.addData = function(data, mode) {

      mode = mode || 'Byte';

      var newData = null;

      switch(mode) {
      case 'Numeric' :
        newData = qrNumber(data);
        break;
      case 'Alphanumeric' :
        newData = qrAlphaNum(data);
        break;
      case 'Byte' :
        newData = qr8BitByte(data);
        break;
      case 'Kanji' :
        newData = qrKanji(data);
        break;
      default :
        throw 'mode:' + mode;
      }

      _dataList.push(newData);
      _dataCache = null;
    };

    _this.isDark = function(row, col) {
      if (row < 0 || _moduleCount <= row || col < 0 || _moduleCount <= col) {
        throw row + ',' + col;
      }
      return _modules[row][col];
    };

    _this.getModuleCount = function() {
      return _moduleCount;
    };

    _this.make = function() {
      if (_typeNumber < 1) {
        var typeNumber = 1;

        for (; typeNumber < 40; typeNumber++) {
          var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, _errorCorrectionLevel);
          var buffer = qrBitBuffer();

          for (var i = 0; i < _dataList.length; i++) {
            var data = _dataList[i];
            buffer.put(data.getMode(), 4);
            buffer.put(data.getLength(), QRUtil.getLengthInBits(data.getMode(), typeNumber) );
            data.write(buffer);
          }

          var totalDataCount = 0;
          for (var i = 0; i < rsBlocks.length; i++) {
            totalDataCount += rsBlocks[i].dataCount;
          }

          if (buffer.getLengthInBits() <= totalDataCount * 8) {
            break;
          }
        }

        _typeNumber = typeNumber;
      }

      makeImpl(false, getBestMaskPattern() );
    };

    _this.createTableTag = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var qrHtml = '';

      qrHtml += '<table style="';
      qrHtml += ' border-width: 0px; border-style: none;';
      qrHtml += ' border-collapse: collapse;';
      qrHtml += ' padding: 0px; margin: ' + margin + 'px;';
      qrHtml += '">';
      qrHtml += '<tbody>';

      for (var r = 0; r < _this.getModuleCount(); r += 1) {

        qrHtml += '<tr>';

        for (var c = 0; c < _this.getModuleCount(); c += 1) {
          qrHtml += '<td style="';
          qrHtml += ' border-width: 0px; border-style: none;';
          qrHtml += ' border-collapse: collapse;';
          qrHtml += ' padding: 0px; margin: 0px;';
          qrHtml += ' width: ' + cellSize + 'px;';
          qrHtml += ' height: ' + cellSize + 'px;';
          qrHtml += ' background-color: ';
          qrHtml += _this.isDark(r, c)? '#000000' : '#ffffff';
          qrHtml += ';';
          qrHtml += '"/>';
        }

        qrHtml += '</tr>';
      }

      qrHtml += '</tbody>';
      qrHtml += '</table>';

      return qrHtml;
    };

    _this.createSvgTag = function(cellSize, margin, alt, title) {

      var opts = {};
      if (typeof arguments[0] == 'object') {
        // Called by options.
        opts = arguments[0];
        // overwrite cellSize and margin.
        cellSize = opts.cellSize;
        margin = opts.margin;
        alt = opts.alt;
        title = opts.title;
      }

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      // Compose alt property surrogate
      alt = (typeof alt === 'string') ? {text: alt} : alt || {};
      alt.text = alt.text || null;
      alt.id = (alt.text) ? alt.id || 'qrcode-description' : null;

      // Compose title property surrogate
      title = (typeof title === 'string') ? {text: title} : title || {};
      title.text = title.text || null;
      title.id = (title.text) ? title.id || 'qrcode-title' : null;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var c, mc, r, mr, qrSvg='', rect;

      rect = 'l' + cellSize + ',0 0,' + cellSize +
        ' -' + cellSize + ',0 0,-' + cellSize + 'z ';

      qrSvg += '<svg version="1.1" xmlns="http://www.w3.org/2000/svg"';
      qrSvg += !opts.scalable ? ' width="' + size + 'px" height="' + size + 'px"' : '';
      qrSvg += ' viewBox="0 0 ' + size + ' ' + size + '" ';
      qrSvg += ' preserveAspectRatio="xMinYMin meet"';
      qrSvg += (title.text || alt.text) ? ' role="img" aria-labelledby="' +
          escapeXml([title.id, alt.id].join(' ').trim() ) + '"' : '';
      qrSvg += '>';
      qrSvg += (title.text) ? '<title id="' + escapeXml(title.id) + '">' +
          escapeXml(title.text) + '</title>' : '';
      qrSvg += (alt.text) ? '<description id="' + escapeXml(alt.id) + '">' +
          escapeXml(alt.text) + '</description>' : '';
      qrSvg += '<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>';
      qrSvg += '<path d="';

      for (r = 0; r < _this.getModuleCount(); r += 1) {
        mr = r * cellSize + margin;
        for (c = 0; c < _this.getModuleCount(); c += 1) {
          if (_this.isDark(r, c) ) {
            mc = c*cellSize+margin;
            qrSvg += 'M' + mc + ',' + mr + rect;
          }
        }
      }

      qrSvg += '" stroke="transparent" fill="black"/>';
      qrSvg += '</svg>';

      return qrSvg;
    };

    _this.createDataURL = function(cellSize, margin) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      return createDataURL(size, size, function(x, y) {
        if (min <= x && x < max && min <= y && y < max) {
          var c = Math.floor( (x - min) / cellSize);
          var r = Math.floor( (y - min) / cellSize);
          return _this.isDark(r, c)? 0 : 1;
        } else {
          return 1;
        }
      } );
    };

    _this.createImgTag = function(cellSize, margin, alt) {

      cellSize = cellSize || 2;
      margin = (typeof margin == 'undefined')? cellSize * 4 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;

      var img = '';
      img += '<img';
      img += '\u0020src="';
      img += _this.createDataURL(cellSize, margin);
      img += '"';
      img += '\u0020width="';
      img += size;
      img += '"';
      img += '\u0020height="';
      img += size;
      img += '"';
      if (alt) {
        img += '\u0020alt="';
        img += escapeXml(alt);
        img += '"';
      }
      img += '/>';

      return img;
    };

    var escapeXml = function(s) {
      var escaped = '';
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charAt(i);
        switch(c) {
        case '<': escaped += '&lt;'; break;
        case '>': escaped += '&gt;'; break;
        case '&': escaped += '&amp;'; break;
        case '"': escaped += '&quot;'; break;
        default : escaped += c; break;
        }
      }
      return escaped;
    };

    var _createHalfASCII = function(margin) {
      var cellSize = 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r1, r2, p;

      var blocks = {
        '██': '█',
        '█ ': '▀',
        ' █': '▄',
        '  ': ' '
      };

      var blocksLastLineNoMargin = {
        '██': '▀',
        '█ ': '▀',
        ' █': ' ',
        '  ': ' '
      };

      var ascii = '';
      for (y = 0; y < size; y += 2) {
        r1 = Math.floor((y - min) / cellSize);
        r2 = Math.floor((y + 1 - min) / cellSize);
        for (x = 0; x < size; x += 1) {
          p = '█';

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r1, Math.floor((x - min) / cellSize))) {
            p = ' ';
          }

          if (min <= x && x < max && min <= y+1 && y+1 < max && _this.isDark(r2, Math.floor((x - min) / cellSize))) {
            p += ' ';
          }
          else {
            p += '█';
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          ascii += (margin < 1 && y+1 >= max) ? blocksLastLineNoMargin[p] : blocks[p];
        }

        ascii += '\n';
      }

      if (size % 2 && margin > 0) {
        return ascii.substring(0, ascii.length - size - 1) + Array(size+1).join('▀');
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.createASCII = function(cellSize, margin) {
      cellSize = cellSize || 1;

      if (cellSize < 2) {
        return _createHalfASCII(margin);
      }

      cellSize -= 1;
      margin = (typeof margin == 'undefined')? cellSize * 2 : margin;

      var size = _this.getModuleCount() * cellSize + margin * 2;
      var min = margin;
      var max = size - margin;

      var y, x, r, p;

      var white = Array(cellSize+1).join('██');
      var black = Array(cellSize+1).join('  ');

      var ascii = '';
      var line = '';
      for (y = 0; y < size; y += 1) {
        r = Math.floor( (y - min) / cellSize);
        line = '';
        for (x = 0; x < size; x += 1) {
          p = 1;

          if (min <= x && x < max && min <= y && y < max && _this.isDark(r, Math.floor((x - min) / cellSize))) {
            p = 0;
          }

          // Output 2 characters per pixel, to create full square. 1 character per pixels gives only half width of square.
          line += p ? white : black;
        }

        for (r = 0; r < cellSize; r += 1) {
          ascii += line + '\n';
        }
      }

      return ascii.substring(0, ascii.length-1);
    };

    _this.renderTo2dContext = function(context, cellSize) {
      cellSize = cellSize || 2;
      var length = _this.getModuleCount();
      for (var row = 0; row < length; row++) {
        for (var col = 0; col < length; col++) {
          context.fillStyle = _this.isDark(row, col) ? 'black' : 'white';
          context.fillRect(col * cellSize, row * cellSize, cellSize, cellSize);
        }
      }
    }

    return _this;
  };

  //---------------------------------------------------------------------
  // qrcode.stringToBytes
  //---------------------------------------------------------------------

  qrcode.stringToBytesFuncs = {
    'default' : function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        bytes.push(c & 0xff);
      }
      return bytes;
    }
  };

  qrcode.stringToBytes = qrcode.stringToBytesFuncs['default'];

  //---------------------------------------------------------------------
  // qrcode.createStringToBytes
  //---------------------------------------------------------------------

  /**
   * @param unicodeData base64 string of byte array.
   * [16bit Unicode],[16bit Bytes], ...
   * @param numChars
   */
  qrcode.createStringToBytes = function(unicodeData, numChars) {

    // create conversion map.

    var unicodeMap = function() {

      var bin = base64DecodeInputStream(unicodeData);
      var read = function() {
        var b = bin.read();
        if (b == -1) throw 'eof';
        return b;
      };

      var count = 0;
      var unicodeMap = {};
      while (true) {
        var b0 = bin.read();
        if (b0 == -1) break;
        var b1 = read();
        var b2 = read();
        var b3 = read();
        var k = String.fromCharCode( (b0 << 8) | b1);
        var v = (b2 << 8) | b3;
        unicodeMap[k] = v;
        count += 1;
      }
      if (count != numChars) {
        throw count + ' != ' + numChars;
      }

      return unicodeMap;
    }();

    var unknownChar = '?'.charCodeAt(0);

    return function(s) {
      var bytes = [];
      for (var i = 0; i < s.length; i += 1) {
        var c = s.charCodeAt(i);
        if (c < 128) {
          bytes.push(c);
        } else {
          var b = unicodeMap[s.charAt(i)];
          if (typeof b == 'number') {
            if ( (b & 0xff) == b) {
              // 1byte
              bytes.push(b);
            } else {
              // 2bytes
              bytes.push(b >>> 8);
              bytes.push(b & 0xff);
            }
          } else {
            bytes.push(unknownChar);
          }
        }
      }
      return bytes;
    };
  };

  //---------------------------------------------------------------------
  // QRMode
  //---------------------------------------------------------------------

  var QRMode = {
    MODE_NUMBER :    1 << 0,
    MODE_ALPHA_NUM : 1 << 1,
    MODE_8BIT_BYTE : 1 << 2,
    MODE_KANJI :     1 << 3
  };

  //---------------------------------------------------------------------
  // QRErrorCorrectionLevel
  //---------------------------------------------------------------------

  var QRErrorCorrectionLevel = {
    L : 1,
    M : 0,
    Q : 3,
    H : 2
  };

  //---------------------------------------------------------------------
  // QRMaskPattern
  //---------------------------------------------------------------------

  var QRMaskPattern = {
    PATTERN000 : 0,
    PATTERN001 : 1,
    PATTERN010 : 2,
    PATTERN011 : 3,
    PATTERN100 : 4,
    PATTERN101 : 5,
    PATTERN110 : 6,
    PATTERN111 : 7
  };

  //---------------------------------------------------------------------
  // QRUtil
  //---------------------------------------------------------------------

  var QRUtil = function() {

    var PATTERN_POSITION_TABLE = [
      [],
      [6, 18],
      [6, 22],
      [6, 26],
      [6, 30],
      [6, 34],
      [6, 22, 38],
      [6, 24, 42],
      [6, 26, 46],
      [6, 28, 50],
      [6, 30, 54],
      [6, 32, 58],
      [6, 34, 62],
      [6, 26, 46, 66],
      [6, 26, 48, 70],
      [6, 26, 50, 74],
      [6, 30, 54, 78],
      [6, 30, 56, 82],
      [6, 30, 58, 86],
      [6, 34, 62, 90],
      [6, 28, 50, 72, 94],
      [6, 26, 50, 74, 98],
      [6, 30, 54, 78, 102],
      [6, 28, 54, 80, 106],
      [6, 32, 58, 84, 110],
      [6, 30, 58, 86, 114],
      [6, 34, 62, 90, 118],
      [6, 26, 50, 74, 98, 122],
      [6, 30, 54, 78, 102, 126],
      [6, 26, 52, 78, 104, 130],
      [6, 30, 56, 82, 108, 134],
      [6, 34, 60, 86, 112, 138],
      [6, 30, 58, 86, 114, 142],
      [6, 34, 62, 90, 118, 146],
      [6, 30, 54, 78, 102, 126, 150],
      [6, 24, 50, 76, 102, 128, 154],
      [6, 28, 54, 80, 106, 132, 158],
      [6, 32, 58, 84, 110, 136, 162],
      [6, 26, 54, 82, 110, 138, 166],
      [6, 30, 58, 86, 114, 142, 170]
    ];
    var G15 = (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0);
    var G18 = (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0);
    var G15_MASK = (1 << 14) | (1 << 12) | (1 << 10) | (1 << 4) | (1 << 1);

    var _this = {};

    var getBCHDigit = function(data) {
      var digit = 0;
      while (data != 0) {
        digit += 1;
        data >>>= 1;
      }
      return digit;
    };

    _this.getBCHTypeInfo = function(data) {
      var d = data << 10;
      while (getBCHDigit(d) - getBCHDigit(G15) >= 0) {
        d ^= (G15 << (getBCHDigit(d) - getBCHDigit(G15) ) );
      }
      return ( (data << 10) | d) ^ G15_MASK;
    };

    _this.getBCHTypeNumber = function(data) {
      var d = data << 12;
      while (getBCHDigit(d) - getBCHDigit(G18) >= 0) {
        d ^= (G18 << (getBCHDigit(d) - getBCHDigit(G18) ) );
      }
      return (data << 12) | d;
    };

    _this.getPatternPosition = function(typeNumber) {
      return PATTERN_POSITION_TABLE[typeNumber - 1];
    };

    _this.getMaskFunction = function(maskPattern) {

      switch (maskPattern) {

      case QRMaskPattern.PATTERN000 :
        return function(i, j) { return (i + j) % 2 == 0; };
      case QRMaskPattern.PATTERN001 :
        return function(i, j) { return i % 2 == 0; };
      case QRMaskPattern.PATTERN010 :
        return function(i, j) { return j % 3 == 0; };
      case QRMaskPattern.PATTERN011 :
        return function(i, j) { return (i + j) % 3 == 0; };
      case QRMaskPattern.PATTERN100 :
        return function(i, j) { return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 == 0; };
      case QRMaskPattern.PATTERN101 :
        return function(i, j) { return (i * j) % 2 + (i * j) % 3 == 0; };
      case QRMaskPattern.PATTERN110 :
        return function(i, j) { return ( (i * j) % 2 + (i * j) % 3) % 2 == 0; };
      case QRMaskPattern.PATTERN111 :
        return function(i, j) { return ( (i * j) % 3 + (i + j) % 2) % 2 == 0; };

      default :
        throw 'bad maskPattern:' + maskPattern;
      }
    };

    _this.getErrorCorrectPolynomial = function(errorCorrectLength) {
      var a = qrPolynomial([1], 0);
      for (var i = 0; i < errorCorrectLength; i += 1) {
        a = a.multiply(qrPolynomial([1, QRMath.gexp(i)], 0) );
      }
      return a;
    };

    _this.getLengthInBits = function(mode, type) {

      if (1 <= type && type < 10) {

        // 1 - 9

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 10;
        case QRMode.MODE_ALPHA_NUM : return 9;
        case QRMode.MODE_8BIT_BYTE : return 8;
        case QRMode.MODE_KANJI     : return 8;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 27) {

        // 10 - 26

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 12;
        case QRMode.MODE_ALPHA_NUM : return 11;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 10;
        default :
          throw 'mode:' + mode;
        }

      } else if (type < 41) {

        // 27 - 40

        switch(mode) {
        case QRMode.MODE_NUMBER    : return 14;
        case QRMode.MODE_ALPHA_NUM : return 13;
        case QRMode.MODE_8BIT_BYTE : return 16;
        case QRMode.MODE_KANJI     : return 12;
        default :
          throw 'mode:' + mode;
        }

      } else {
        throw 'type:' + type;
      }
    };

    _this.getLostPoint = function(qrcode) {

      var moduleCount = qrcode.getModuleCount();

      var lostPoint = 0;

      // LEVEL1

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount; col += 1) {

          var sameCount = 0;
          var dark = qrcode.isDark(row, col);

          for (var r = -1; r <= 1; r += 1) {

            if (row + r < 0 || moduleCount <= row + r) {
              continue;
            }

            for (var c = -1; c <= 1; c += 1) {

              if (col + c < 0 || moduleCount <= col + c) {
                continue;
              }

              if (r == 0 && c == 0) {
                continue;
              }

              if (dark == qrcode.isDark(row + r, col + c) ) {
                sameCount += 1;
              }
            }
          }

          if (sameCount > 5) {
            lostPoint += (3 + sameCount - 5);
          }
        }
      };

      // LEVEL2

      for (var row = 0; row < moduleCount - 1; row += 1) {
        for (var col = 0; col < moduleCount - 1; col += 1) {
          var count = 0;
          if (qrcode.isDark(row, col) ) count += 1;
          if (qrcode.isDark(row + 1, col) ) count += 1;
          if (qrcode.isDark(row, col + 1) ) count += 1;
          if (qrcode.isDark(row + 1, col + 1) ) count += 1;
          if (count == 0 || count == 4) {
            lostPoint += 3;
          }
        }
      }

      // LEVEL3

      for (var row = 0; row < moduleCount; row += 1) {
        for (var col = 0; col < moduleCount - 6; col += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row, col + 1)
              &&  qrcode.isDark(row, col + 2)
              &&  qrcode.isDark(row, col + 3)
              &&  qrcode.isDark(row, col + 4)
              && !qrcode.isDark(row, col + 5)
              &&  qrcode.isDark(row, col + 6) ) {
            lostPoint += 40;
          }
        }
      }

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount - 6; row += 1) {
          if (qrcode.isDark(row, col)
              && !qrcode.isDark(row + 1, col)
              &&  qrcode.isDark(row + 2, col)
              &&  qrcode.isDark(row + 3, col)
              &&  qrcode.isDark(row + 4, col)
              && !qrcode.isDark(row + 5, col)
              &&  qrcode.isDark(row + 6, col) ) {
            lostPoint += 40;
          }
        }
      }

      // LEVEL4

      var darkCount = 0;

      for (var col = 0; col < moduleCount; col += 1) {
        for (var row = 0; row < moduleCount; row += 1) {
          if (qrcode.isDark(row, col) ) {
            darkCount += 1;
          }
        }
      }

      var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
      lostPoint += ratio * 10;

      return lostPoint;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // QRMath
  //---------------------------------------------------------------------

  var QRMath = function() {

    var EXP_TABLE = new Array(256);
    var LOG_TABLE = new Array(256);

    // initialize tables
    for (var i = 0; i < 8; i += 1) {
      EXP_TABLE[i] = 1 << i;
    }
    for (var i = 8; i < 256; i += 1) {
      EXP_TABLE[i] = EXP_TABLE[i - 4]
        ^ EXP_TABLE[i - 5]
        ^ EXP_TABLE[i - 6]
        ^ EXP_TABLE[i - 8];
    }
    for (var i = 0; i < 255; i += 1) {
      LOG_TABLE[EXP_TABLE[i] ] = i;
    }

    var _this = {};

    _this.glog = function(n) {

      if (n < 1) {
        throw 'glog(' + n + ')';
      }

      return LOG_TABLE[n];
    };

    _this.gexp = function(n) {

      while (n < 0) {
        n += 255;
      }

      while (n >= 256) {
        n -= 255;
      }

      return EXP_TABLE[n];
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrPolynomial
  //---------------------------------------------------------------------

  function qrPolynomial(num, shift) {

    if (typeof num.length == 'undefined') {
      throw num.length + '/' + shift;
    }

    var _num = function() {
      var offset = 0;
      while (offset < num.length && num[offset] == 0) {
        offset += 1;
      }
      var _num = new Array(num.length - offset + shift);
      for (var i = 0; i < num.length - offset; i += 1) {
        _num[i] = num[i + offset];
      }
      return _num;
    }();

    var _this = {};

    _this.getAt = function(index) {
      return _num[index];
    };

    _this.getLength = function() {
      return _num.length;
    };

    _this.multiply = function(e) {

      var num = new Array(_this.getLength() + e.getLength() - 1);

      for (var i = 0; i < _this.getLength(); i += 1) {
        for (var j = 0; j < e.getLength(); j += 1) {
          num[i + j] ^= QRMath.gexp(QRMath.glog(_this.getAt(i) ) + QRMath.glog(e.getAt(j) ) );
        }
      }

      return qrPolynomial(num, 0);
    };

    _this.mod = function(e) {

      if (_this.getLength() - e.getLength() < 0) {
        return _this;
      }

      var ratio = QRMath.glog(_this.getAt(0) ) - QRMath.glog(e.getAt(0) );

      var num = new Array(_this.getLength() );
      for (var i = 0; i < _this.getLength(); i += 1) {
        num[i] = _this.getAt(i);
      }

      for (var i = 0; i < e.getLength(); i += 1) {
        num[i] ^= QRMath.gexp(QRMath.glog(e.getAt(i) ) + ratio);
      }

      // recursive call
      return qrPolynomial(num, 0).mod(e);
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // QRRSBlock
  //---------------------------------------------------------------------

  var QRRSBlock = function() {

    var RS_BLOCK_TABLE = [

      // L
      // M
      // Q
      // H

      // 1
      [1, 26, 19],
      [1, 26, 16],
      [1, 26, 13],
      [1, 26, 9],

      // 2
      [1, 44, 34],
      [1, 44, 28],
      [1, 44, 22],
      [1, 44, 16],

      // 3
      [1, 70, 55],
      [1, 70, 44],
      [2, 35, 17],
      [2, 35, 13],

      // 4
      [1, 100, 80],
      [2, 50, 32],
      [2, 50, 24],
      [4, 25, 9],

      // 5
      [1, 134, 108],
      [2, 67, 43],
      [2, 33, 15, 2, 34, 16],
      [2, 33, 11, 2, 34, 12],

      // 6
      [2, 86, 68],
      [4, 43, 27],
      [4, 43, 19],
      [4, 43, 15],

      // 7
      [2, 98, 78],
      [4, 49, 31],
      [2, 32, 14, 4, 33, 15],
      [4, 39, 13, 1, 40, 14],

      // 8
      [2, 121, 97],
      [2, 60, 38, 2, 61, 39],
      [4, 40, 18, 2, 41, 19],
      [4, 40, 14, 2, 41, 15],

      // 9
      [2, 146, 116],
      [3, 58, 36, 2, 59, 37],
      [4, 36, 16, 4, 37, 17],
      [4, 36, 12, 4, 37, 13],

      // 10
      [2, 86, 68, 2, 87, 69],
      [4, 69, 43, 1, 70, 44],
      [6, 43, 19, 2, 44, 20],
      [6, 43, 15, 2, 44, 16],

      // 11
      [4, 101, 81],
      [1, 80, 50, 4, 81, 51],
      [4, 50, 22, 4, 51, 23],
      [3, 36, 12, 8, 37, 13],

      // 12
      [2, 116, 92, 2, 117, 93],
      [6, 58, 36, 2, 59, 37],
      [4, 46, 20, 6, 47, 21],
      [7, 42, 14, 4, 43, 15],

      // 13
      [4, 133, 107],
      [8, 59, 37, 1, 60, 38],
      [8, 44, 20, 4, 45, 21],
      [12, 33, 11, 4, 34, 12],

      // 14
      [3, 145, 115, 1, 146, 116],
      [4, 64, 40, 5, 65, 41],
      [11, 36, 16, 5, 37, 17],
      [11, 36, 12, 5, 37, 13],

      // 15
      [5, 109, 87, 1, 110, 88],
      [5, 65, 41, 5, 66, 42],
      [5, 54, 24, 7, 55, 25],
      [11, 36, 12, 7, 37, 13],

      // 16
      [5, 122, 98, 1, 123, 99],
      [7, 73, 45, 3, 74, 46],
      [15, 43, 19, 2, 44, 20],
      [3, 45, 15, 13, 46, 16],

      // 17
      [1, 135, 107, 5, 136, 108],
      [10, 74, 46, 1, 75, 47],
      [1, 50, 22, 15, 51, 23],
      [2, 42, 14, 17, 43, 15],

      // 18
      [5, 150, 120, 1, 151, 121],
      [9, 69, 43, 4, 70, 44],
      [17, 50, 22, 1, 51, 23],
      [2, 42, 14, 19, 43, 15],

      // 19
      [3, 141, 113, 4, 142, 114],
      [3, 70, 44, 11, 71, 45],
      [17, 47, 21, 4, 48, 22],
      [9, 39, 13, 16, 40, 14],

      // 20
      [3, 135, 107, 5, 136, 108],
      [3, 67, 41, 13, 68, 42],
      [15, 54, 24, 5, 55, 25],
      [15, 43, 15, 10, 44, 16],

      // 21
      [4, 144, 116, 4, 145, 117],
      [17, 68, 42],
      [17, 50, 22, 6, 51, 23],
      [19, 46, 16, 6, 47, 17],

      // 22
      [2, 139, 111, 7, 140, 112],
      [17, 74, 46],
      [7, 54, 24, 16, 55, 25],
      [34, 37, 13],

      // 23
      [4, 151, 121, 5, 152, 122],
      [4, 75, 47, 14, 76, 48],
      [11, 54, 24, 14, 55, 25],
      [16, 45, 15, 14, 46, 16],

      // 24
      [6, 147, 117, 4, 148, 118],
      [6, 73, 45, 14, 74, 46],
      [11, 54, 24, 16, 55, 25],
      [30, 46, 16, 2, 47, 17],

      // 25
      [8, 132, 106, 4, 133, 107],
      [8, 75, 47, 13, 76, 48],
      [7, 54, 24, 22, 55, 25],
      [22, 45, 15, 13, 46, 16],

      // 26
      [10, 142, 114, 2, 143, 115],
      [19, 74, 46, 4, 75, 47],
      [28, 50, 22, 6, 51, 23],
      [33, 46, 16, 4, 47, 17],

      // 27
      [8, 152, 122, 4, 153, 123],
      [22, 73, 45, 3, 74, 46],
      [8, 53, 23, 26, 54, 24],
      [12, 45, 15, 28, 46, 16],

      // 28
      [3, 147, 117, 10, 148, 118],
      [3, 73, 45, 23, 74, 46],
      [4, 54, 24, 31, 55, 25],
      [11, 45, 15, 31, 46, 16],

      // 29
      [7, 146, 116, 7, 147, 117],
      [21, 73, 45, 7, 74, 46],
      [1, 53, 23, 37, 54, 24],
      [19, 45, 15, 26, 46, 16],

      // 30
      [5, 145, 115, 10, 146, 116],
      [19, 75, 47, 10, 76, 48],
      [15, 54, 24, 25, 55, 25],
      [23, 45, 15, 25, 46, 16],

      // 31
      [13, 145, 115, 3, 146, 116],
      [2, 74, 46, 29, 75, 47],
      [42, 54, 24, 1, 55, 25],
      [23, 45, 15, 28, 46, 16],

      // 32
      [17, 145, 115],
      [10, 74, 46, 23, 75, 47],
      [10, 54, 24, 35, 55, 25],
      [19, 45, 15, 35, 46, 16],

      // 33
      [17, 145, 115, 1, 146, 116],
      [14, 74, 46, 21, 75, 47],
      [29, 54, 24, 19, 55, 25],
      [11, 45, 15, 46, 46, 16],

      // 34
      [13, 145, 115, 6, 146, 116],
      [14, 74, 46, 23, 75, 47],
      [44, 54, 24, 7, 55, 25],
      [59, 46, 16, 1, 47, 17],

      // 35
      [12, 151, 121, 7, 152, 122],
      [12, 75, 47, 26, 76, 48],
      [39, 54, 24, 14, 55, 25],
      [22, 45, 15, 41, 46, 16],

      // 36
      [6, 151, 121, 14, 152, 122],
      [6, 75, 47, 34, 76, 48],
      [46, 54, 24, 10, 55, 25],
      [2, 45, 15, 64, 46, 16],

      // 37
      [17, 152, 122, 4, 153, 123],
      [29, 74, 46, 14, 75, 47],
      [49, 54, 24, 10, 55, 25],
      [24, 45, 15, 46, 46, 16],

      // 38
      [4, 152, 122, 18, 153, 123],
      [13, 74, 46, 32, 75, 47],
      [48, 54, 24, 14, 55, 25],
      [42, 45, 15, 32, 46, 16],

      // 39
      [20, 147, 117, 4, 148, 118],
      [40, 75, 47, 7, 76, 48],
      [43, 54, 24, 22, 55, 25],
      [10, 45, 15, 67, 46, 16],

      // 40
      [19, 148, 118, 6, 149, 119],
      [18, 75, 47, 31, 76, 48],
      [34, 54, 24, 34, 55, 25],
      [20, 45, 15, 61, 46, 16]
    ];

    var qrRSBlock = function(totalCount, dataCount) {
      var _this = {};
      _this.totalCount = totalCount;
      _this.dataCount = dataCount;
      return _this;
    };

    var _this = {};

    var getRsBlockTable = function(typeNumber, errorCorrectionLevel) {

      switch(errorCorrectionLevel) {
      case QRErrorCorrectionLevel.L :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
      case QRErrorCorrectionLevel.M :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
      case QRErrorCorrectionLevel.Q :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
      case QRErrorCorrectionLevel.H :
        return RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
      default :
        return undefined;
      }
    };

    _this.getRSBlocks = function(typeNumber, errorCorrectionLevel) {

      var rsBlock = getRsBlockTable(typeNumber, errorCorrectionLevel);

      if (typeof rsBlock == 'undefined') {
        throw 'bad rs block @ typeNumber:' + typeNumber +
            '/errorCorrectionLevel:' + errorCorrectionLevel;
      }

      var length = rsBlock.length / 3;

      var list = [];

      for (var i = 0; i < length; i += 1) {

        var count = rsBlock[i * 3 + 0];
        var totalCount = rsBlock[i * 3 + 1];
        var dataCount = rsBlock[i * 3 + 2];

        for (var j = 0; j < count; j += 1) {
          list.push(qrRSBlock(totalCount, dataCount) );
        }
      }

      return list;
    };

    return _this;
  }();

  //---------------------------------------------------------------------
  // qrBitBuffer
  //---------------------------------------------------------------------

  var qrBitBuffer = function() {

    var _buffer = [];
    var _length = 0;

    var _this = {};

    _this.getBuffer = function() {
      return _buffer;
    };

    _this.getAt = function(index) {
      var bufIndex = Math.floor(index / 8);
      return ( (_buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
    };

    _this.put = function(num, length) {
      for (var i = 0; i < length; i += 1) {
        _this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
      }
    };

    _this.getLengthInBits = function() {
      return _length;
    };

    _this.putBit = function(bit) {

      var bufIndex = Math.floor(_length / 8);
      if (_buffer.length <= bufIndex) {
        _buffer.push(0);
      }

      if (bit) {
        _buffer[bufIndex] |= (0x80 >>> (_length % 8) );
      }

      _length += 1;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrNumber
  //---------------------------------------------------------------------

  var qrNumber = function(data) {

    var _mode = QRMode.MODE_NUMBER;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var data = _data;

      var i = 0;

      while (i + 2 < data.length) {
        buffer.put(strToNum(data.substring(i, i + 3) ), 10);
        i += 3;
      }

      if (i < data.length) {
        if (data.length - i == 1) {
          buffer.put(strToNum(data.substring(i, i + 1) ), 4);
        } else if (data.length - i == 2) {
          buffer.put(strToNum(data.substring(i, i + 2) ), 7);
        }
      }
    };

    var strToNum = function(s) {
      var num = 0;
      for (var i = 0; i < s.length; i += 1) {
        num = num * 10 + chatToNum(s.charAt(i) );
      }
      return num;
    };

    var chatToNum = function(c) {
      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      }
      throw 'illegal char :' + c;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrAlphaNum
  //---------------------------------------------------------------------

  var qrAlphaNum = function(data) {

    var _mode = QRMode.MODE_ALPHA_NUM;
    var _data = data;

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _data.length;
    };

    _this.write = function(buffer) {

      var s = _data;

      var i = 0;

      while (i + 1 < s.length) {
        buffer.put(
          getCode(s.charAt(i) ) * 45 +
          getCode(s.charAt(i + 1) ), 11);
        i += 2;
      }

      if (i < s.length) {
        buffer.put(getCode(s.charAt(i) ), 6);
      }
    };

    var getCode = function(c) {

      if ('0' <= c && c <= '9') {
        return c.charCodeAt(0) - '0'.charCodeAt(0);
      } else if ('A' <= c && c <= 'Z') {
        return c.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
      } else {
        switch (c) {
        case ' ' : return 36;
        case '$' : return 37;
        case '%' : return 38;
        case '*' : return 39;
        case '+' : return 40;
        case '-' : return 41;
        case '.' : return 42;
        case '/' : return 43;
        case ':' : return 44;
        default :
          throw 'illegal char :' + c;
        }
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qr8BitByte
  //---------------------------------------------------------------------

  var qr8BitByte = function(data) {

    var _mode = QRMode.MODE_8BIT_BYTE;
    var _data = data;
    var _bytes = qrcode.stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return _bytes.length;
    };

    _this.write = function(buffer) {
      for (var i = 0; i < _bytes.length; i += 1) {
        buffer.put(_bytes[i], 8);
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // qrKanji
  //---------------------------------------------------------------------

  var qrKanji = function(data) {

    var _mode = QRMode.MODE_KANJI;
    var _data = data;

    var stringToBytes = qrcode.stringToBytesFuncs['SJIS'];
    if (!stringToBytes) {
      throw 'sjis not supported.';
    }
    !function(c, code) {
      // self test for sjis support.
      var test = stringToBytes(c);
      if (test.length != 2 || ( (test[0] << 8) | test[1]) != code) {
        throw 'sjis not supported.';
      }
    }('\u53cb', 0x9746);

    var _bytes = stringToBytes(data);

    var _this = {};

    _this.getMode = function() {
      return _mode;
    };

    _this.getLength = function(buffer) {
      return ~~(_bytes.length / 2);
    };

    _this.write = function(buffer) {

      var data = _bytes;

      var i = 0;

      while (i + 1 < data.length) {

        var c = ( (0xff & data[i]) << 8) | (0xff & data[i + 1]);

        if (0x8140 <= c && c <= 0x9FFC) {
          c -= 0x8140;
        } else if (0xE040 <= c && c <= 0xEBBF) {
          c -= 0xC140;
        } else {
          throw 'illegal char at ' + (i + 1) + '/' + c;
        }

        c = ( (c >>> 8) & 0xff) * 0xC0 + (c & 0xff);

        buffer.put(c, 13);

        i += 2;
      }

      if (i < data.length) {
        throw 'illegal char at ' + (i + 1);
      }
    };

    return _this;
  };

  //=====================================================================
  // GIF Support etc.
  //

  //---------------------------------------------------------------------
  // byteArrayOutputStream
  //---------------------------------------------------------------------

  var byteArrayOutputStream = function() {

    var _bytes = [];

    var _this = {};

    _this.writeByte = function(b) {
      _bytes.push(b & 0xff);
    };

    _this.writeShort = function(i) {
      _this.writeByte(i);
      _this.writeByte(i >>> 8);
    };

    _this.writeBytes = function(b, off, len) {
      off = off || 0;
      len = len || b.length;
      for (var i = 0; i < len; i += 1) {
        _this.writeByte(b[i + off]);
      }
    };

    _this.writeString = function(s) {
      for (var i = 0; i < s.length; i += 1) {
        _this.writeByte(s.charCodeAt(i) );
      }
    };

    _this.toByteArray = function() {
      return _bytes;
    };

    _this.toString = function() {
      var s = '';
      s += '[';
      for (var i = 0; i < _bytes.length; i += 1) {
        if (i > 0) {
          s += ',';
        }
        s += _bytes[i];
      }
      s += ']';
      return s;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64EncodeOutputStream
  //---------------------------------------------------------------------

  var base64EncodeOutputStream = function() {

    var _buffer = 0;
    var _buflen = 0;
    var _length = 0;
    var _base64 = '';

    var _this = {};

    var writeEncoded = function(b) {
      _base64 += String.fromCharCode(encode(b & 0x3f) );
    };

    var encode = function(n) {
      if (n < 0) {
        // error.
      } else if (n < 26) {
        return 0x41 + n;
      } else if (n < 52) {
        return 0x61 + (n - 26);
      } else if (n < 62) {
        return 0x30 + (n - 52);
      } else if (n == 62) {
        return 0x2b;
      } else if (n == 63) {
        return 0x2f;
      }
      throw 'n:' + n;
    };

    _this.writeByte = function(n) {

      _buffer = (_buffer << 8) | (n & 0xff);
      _buflen += 8;
      _length += 1;

      while (_buflen >= 6) {
        writeEncoded(_buffer >>> (_buflen - 6) );
        _buflen -= 6;
      }
    };

    _this.flush = function() {

      if (_buflen > 0) {
        writeEncoded(_buffer << (6 - _buflen) );
        _buffer = 0;
        _buflen = 0;
      }

      if (_length % 3 != 0) {
        // padding
        var padlen = 3 - _length % 3;
        for (var i = 0; i < padlen; i += 1) {
          _base64 += '=';
        }
      }
    };

    _this.toString = function() {
      return _base64;
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // base64DecodeInputStream
  //---------------------------------------------------------------------

  var base64DecodeInputStream = function(str) {

    var _str = str;
    var _pos = 0;
    var _buffer = 0;
    var _buflen = 0;

    var _this = {};

    _this.read = function() {

      while (_buflen < 8) {

        if (_pos >= _str.length) {
          if (_buflen == 0) {
            return -1;
          }
          throw 'unexpected end of file./' + _buflen;
        }

        var c = _str.charAt(_pos);
        _pos += 1;

        if (c == '=') {
          _buflen = 0;
          return -1;
        } else if (c.match(/^\s$/) ) {
          // ignore if whitespace.
          continue;
        }

        _buffer = (_buffer << 6) | decode(c.charCodeAt(0) );
        _buflen += 6;
      }

      var n = (_buffer >>> (_buflen - 8) ) & 0xff;
      _buflen -= 8;
      return n;
    };

    var decode = function(c) {
      if (0x41 <= c && c <= 0x5a) {
        return c - 0x41;
      } else if (0x61 <= c && c <= 0x7a) {
        return c - 0x61 + 26;
      } else if (0x30 <= c && c <= 0x39) {
        return c - 0x30 + 52;
      } else if (c == 0x2b) {
        return 62;
      } else if (c == 0x2f) {
        return 63;
      } else {
        throw 'c:' + c;
      }
    };

    return _this;
  };

  //---------------------------------------------------------------------
  // gifImage (B/W)
  //---------------------------------------------------------------------

  var gifImage = function(width, height) {

    var _width = width;
    var _height = height;
    var _data = new Array(width * height);

    var _this = {};

    _this.setPixel = function(x, y, pixel) {
      _data[y * _width + x] = pixel;
    };

    _this.write = function(out) {

      //---------------------------------
      // GIF Signature

      out.writeString('GIF87a');

      //---------------------------------
      // Screen Descriptor

      out.writeShort(_width);
      out.writeShort(_height);

      out.writeByte(0x80); // 2bit
      out.writeByte(0);
      out.writeByte(0);

      //---------------------------------
      // Global Color Map

      // black
      out.writeByte(0x00);
      out.writeByte(0x00);
      out.writeByte(0x00);

      // white
      out.writeByte(0xff);
      out.writeByte(0xff);
      out.writeByte(0xff);

      //---------------------------------
      // Image Descriptor

      out.writeString(',');
      out.writeShort(0);
      out.writeShort(0);
      out.writeShort(_width);
      out.writeShort(_height);
      out.writeByte(0);

      //---------------------------------
      // Local Color Map

      //---------------------------------
      // Raster Data

      var lzwMinCodeSize = 2;
      var raster = getLZWRaster(lzwMinCodeSize);

      out.writeByte(lzwMinCodeSize);

      var offset = 0;

      while (raster.length - offset > 255) {
        out.writeByte(255);
        out.writeBytes(raster, offset, 255);
        offset += 255;
      }

      out.writeByte(raster.length - offset);
      out.writeBytes(raster, offset, raster.length - offset);
      out.writeByte(0x00);

      //---------------------------------
      // GIF Terminator
      out.writeString(';');
    };

    var bitOutputStream = function(out) {

      var _out = out;
      var _bitLength = 0;
      var _bitBuffer = 0;

      var _this = {};

      _this.write = function(data, length) {

        if ( (data >>> length) != 0) {
          throw 'length over';
        }

        while (_bitLength + length >= 8) {
          _out.writeByte(0xff & ( (data << _bitLength) | _bitBuffer) );
          length -= (8 - _bitLength);
          data >>>= (8 - _bitLength);
          _bitBuffer = 0;
          _bitLength = 0;
        }

        _bitBuffer = (data << _bitLength) | _bitBuffer;
        _bitLength = _bitLength + length;
      };

      _this.flush = function() {
        if (_bitLength > 0) {
          _out.writeByte(_bitBuffer);
        }
      };

      return _this;
    };

    var getLZWRaster = function(lzwMinCodeSize) {

      var clearCode = 1 << lzwMinCodeSize;
      var endCode = (1 << lzwMinCodeSize) + 1;
      var bitLength = lzwMinCodeSize + 1;

      // Setup LZWTable
      var table = lzwTable();

      for (var i = 0; i < clearCode; i += 1) {
        table.add(String.fromCharCode(i) );
      }
      table.add(String.fromCharCode(clearCode) );
      table.add(String.fromCharCode(endCode) );

      var byteOut = byteArrayOutputStream();
      var bitOut = bitOutputStream(byteOut);

      // clear code
      bitOut.write(clearCode, bitLength);

      var dataIndex = 0;

      var s = String.fromCharCode(_data[dataIndex]);
      dataIndex += 1;

      while (dataIndex < _data.length) {

        var c = String.fromCharCode(_data[dataIndex]);
        dataIndex += 1;

        if (table.contains(s + c) ) {

          s = s + c;

        } else {

          bitOut.write(table.indexOf(s), bitLength);

          if (table.size() < 0xfff) {

            if (table.size() == (1 << bitLength) ) {
              bitLength += 1;
            }

            table.add(s + c);
          }

          s = c;
        }
      }

      bitOut.write(table.indexOf(s), bitLength);

      // end code
      bitOut.write(endCode, bitLength);

      bitOut.flush();

      return byteOut.toByteArray();
    };

    var lzwTable = function() {

      var _map = {};
      var _size = 0;

      var _this = {};

      _this.add = function(key) {
        if (_this.contains(key) ) {
          throw 'dup key:' + key;
        }
        _map[key] = _size;
        _size += 1;
      };

      _this.size = function() {
        return _size;
      };

      _this.indexOf = function(key) {
        return _map[key];
      };

      _this.contains = function(key) {
        return typeof _map[key] != 'undefined';
      };

      return _this;
    };

    return _this;
  };

  var createDataURL = function(width, height, getPixel) {
    var gif = gifImage(width, height);
    for (var y = 0; y < height; y += 1) {
      for (var x = 0; x < width; x += 1) {
        gif.setPixel(x, y, getPixel(x, y) );
      }
    }

    var b = byteArrayOutputStream();
    gif.write(b);

    var base64 = base64EncodeOutputStream();
    var bytes = b.toByteArray();
    for (var i = 0; i < bytes.length; i += 1) {
      base64.writeByte(bytes[i]);
    }
    base64.flush();

    return 'data:image/gif;base64,' + base64;
  };

  //---------------------------------------------------------------------
  // returns qrcode function.

  return qrcode;
}();

// multibyte support
!function() {

  qrcode.stringToBytesFuncs['UTF-8'] = function(s) {
    // http://stackoverflow.com/questions/18729405/how-to-convert-utf8-string-to-byte-array
    function toUTF8Array(str) {
      var utf8 = [];
      for (var i=0; i < str.length; i++) {
        var charcode = str.charCodeAt(i);
        if (charcode < 0x80) utf8.push(charcode);
        else if (charcode < 0x800) {
          utf8.push(0xc0 | (charcode >> 6),
              0x80 | (charcode & 0x3f));
        }
        else if (charcode < 0xd800 || charcode >= 0xe000) {
          utf8.push(0xe0 | (charcode >> 12),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
        // surrogate pair
        else {
          i++;
          // UTF-16 encodes 0x10000-0x10FFFF by
          // subtracting 0x10000 and splitting the
          // 20 bits of 0x0-0xFFFFF into two halves
          charcode = 0x10000 + (((charcode & 0x3ff)<<10)
            | (str.charCodeAt(i) & 0x3ff));
          utf8.push(0xf0 | (charcode >>18),
              0x80 | ((charcode>>12) & 0x3f),
              0x80 | ((charcode>>6) & 0x3f),
              0x80 | (charcode & 0x3f));
        }
      }
      return utf8;
    }
    return toUTF8Array(s);
  };

}();

(function (factory) {
  if (typeof define === 'function' && define.amd) {
      define([], factory);
  } else if (typeof exports === 'object') {
      module.exports = factory();
  }
}(function () {
    return qrcode;
}));


/* ===== ELKVER: report QR verification, signature + stamp images ===== */
var ELKVER = (function () {
  var FB = window.ELK_FB || {}, DEFBASE = FB.baseUrl || '', CFG = { baseUrl: DEFBASE, apiKey: FB.apiKey || '', projectId: FB.projectId || '', configured: !!(FB.apiKey && FB.projectId) };
  try { var sc = JSON.parse(localStorage.getItem('elk_fb_cfg') || 'null'); if (sc && sc.apiKey && sc.projectId) { CFG = { baseUrl: sc.baseUrl || DEFBASE, apiKey: sc.apiKey, projectId: sc.projectId, configured: true }; } } catch (e) {}
  function sha256(str) {
    var enc = unescape(encodeURIComponent(str)), l = enc.length, i, j, w = [], hh = [], k = [];
    var rr = function (v, a) { return (v >>> a) | (v << (32 - a)); };
    var p = 0, isP = {}, c = 2;
    for (; p < 64; c++) { if (!isP[c]) { for (i = 0; i < 313; i += c) isP[i] = c; hh[p] = (Math.pow(c, .5) * 4294967296) | 0; k[p++] = (Math.pow(c, 1 / 3) * 4294967296) | 0; } }
    hh = hh.slice(0, 8);
    enc += '\x80'; while (enc.length % 64 - 56) enc += '\x00';
    for (i = 0; i < enc.length; i++) { j = enc.charCodeAt(i); w[i >> 2] |= j << ((3 - i) % 4) * 8; }
    w[w.length] = ((l * 8) / 4294967296) | 0; w[w.length] = (l * 8) | 0;
    for (j = 0; j < w.length;) {
      var ww = w.slice(j, j += 16), old = hh.slice(0);
      for (i = 0; i < 64; i++) {
        var w15 = ww[i - 15], w2 = ww[i - 2], a = hh[0], e = hh[4];
        var t1 = hh[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hh[5]) ^ (~e & hh[6])) + k[i] + (ww[i] = (i < 16) ? ww[i] : (ww[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + ww[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
        var t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hh[1]) ^ (a & hh[2]) ^ (hh[1] & hh[2]));
        hh = [(t1 + t2) | 0].concat(hh); hh[4] = (hh[4] + t1) | 0; hh.length = 8;
      }
      for (i = 0; i < 8; i++) hh[i] = (hh[i] + old[i]) | 0;
    }
    var out = ''; for (i = 0; i < 8; i++) for (j = 3; j + 1; j--) { var b = (hh[i] >> (j * 8)) & 255; out += (b < 16 ? '0' : '') + b.toString(16); }
    return out;
  }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function opts() { var o = store('elk_ver_opts') || {}; return { qr: o.qr !== false, sig: !!o.sig, stamp: !!o.stamp, hdr: !!o.hdr, ftr: !!o.ftr }; }
  function setOpt(k, v) { var o = store('elk_ver_opts') || {}; o[k] = v; store('elk_ver_opts', o); }
  function imgs() { return store('elk_ver_imgs') || {}; }
  function token() {
    var a = new Uint8Array(32), s = '', A = 'abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    (window.crypto || window.msCrypto).getRandomValues(a); for (var i = 0; i < 32; i++) s += A[a[i] % A.length]; return s;
  }
  function recFor(fp) {
    var db = store('elk_ver_reg') || { n: 0, by: {} };
    if (!db.by[fp]) { db.n++; db.by[fp] = { id: 'ELK-' + new Date().getFullYear() + '-' + ('000000' + db.n).slice(-6), tok: token(), at: new Date().toISOString(), pub: false }; store('elk_ver_reg', db); }
    return db.by[fp];
  }
  function verifyUrl(tok) { return CFG.baseUrl + '/verify.html?t=' + tok; }
  function qrData(url, cell) { var q = qrcode(0, 'M'); q.addData(url); q.make(); return q.createDataURL(cell || 4, (cell || 4) * 2); }
  function excluded(html) { return /Proctor Compaction Report|ASTM D1557|ASTM D6925/.test(html.slice(0, 4000)); }
  // runs inside the report document: adds signature images, stamp and QR without changing page flow
  function pageScript() {
    var D = window.__ELKV;
    function rel(e) { if (getComputedStyle(e).position === 'static') e.style.position = 'relative'; }
    function mk(cls, src, css, host) { var i = document.createElement('img'); i.className = 'elkv ' + cls; i.src = src; i.style.cssText = css; host.appendChild(i); return i; }
    function go() {
      var st = document.createElement('style');
      st.textContent = '.elkv{position:absolute;pointer-events:none;z-index:60}.elkv-sig{object-fit:contain;mix-blend-mode:multiply}.elkv-stamp{object-fit:contain;opacity:.7;mix-blend-mode:multiply}.elkv-id{font:5.5px/1.25 Arial;color:#333;text-align:right;white-space:nowrap}';
      document.head.appendChild(st);
      var pages = [].slice.call(document.querySelectorAll('.page,.pg')).filter(function (e) { return !(e.parentElement && e.parentElement.closest('.page')); }); if (!pages.length) pages = [document.body];
      pages.forEach(function (pg) {
        rel(pg);
        var tw = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT), n, rows = [], cells = [];
        while ((n = tw.nextNode())) { if (/^\s*Signature\s*:?\s*$/i.test(n.nodeValue) && n.parentElement) rows.push(n.parentElement); }
        function role(cell) { var t = (cell.textContent || '').slice(0, 90); return /Technical Manager|Approved By|Technical Mgr/i.test(t) ? 'manager' : /Quality Manager|Reviewed By|Checked By|Independent Reviewer/i.test(t) ? 'quality' : 'tested'; }
        function cellOf(r) { var e = r.parentElement; for (var k = 0; k < 4 && e && e !== pg; k++) { var t = e.textContent || ''; if (/Name/i.test(t) && /Date/i.test(t) && /(Manager|By|Reviewer|Staff)/i.test(t)) return e; e = e.parentElement; } return r.parentElement; }
        rows.forEach(function (r) {
          if (r.__elkd) return; r.__elkd = 1; if (r.parentElement && r.parentElement.querySelector('.elkv-sig')) return;
          var cell = cellOf(r); if (cells.indexOf(cell) < 0) cells.push(cell);
          var src = D.sig && D.sig[role(cell)]; if (!src) return;
          var ln = r.nextElementSibling; if (ln && !ln.children.length && !(ln.textContent || '').trim()) { rel(ln); var _row=ln.parentElement, _pr=_row&&_row.previousElementSibling, _g=_pr?(_row.getBoundingClientRect().bottom-_pr.getBoundingClientRect().bottom):999, _h=_g<40?Math.max(12,_g*0.85):34; mk('elkv-sig', src, 'left:4mm;bottom:0.3mm;height:'+_h.toFixed(1)+'px;width:32mm', ln); } else { rel(r); mk('elkv-sig', src, 'left:22mm;bottom:-0.5mm;height:4.2mm;width:34mm', r); }
        });
        if (!rows.length) {
          [].forEach.call(pg.querySelectorAll('.sig-cell'), function (cell) {
            if (cells.indexOf(cell) < 0) cells.push(cell);
            var src = D.sig && D.sig[role(cell)]; if (!src) return;
            rel(cell); mk('elkv-sig', src, 'left:22mm;top:3mm;height:9mm;width:30mm', cell);
          });
        }
        if (D.stamp && cells.length) {
          var lc = cells[cells.length - 1]; rel(lc);
          mk('elkv-stamp', D.stamp, 'right:2mm;bottom:0.5mm;width:16mm;height:16mm', lc);
        }
        if (D.qr) {
          var foot = null, best = -1;
          [].forEach.call(pg.querySelectorAll('*'), function (e) { if (e.children.length === 0 && /Rev\.\s*\d|Issue Date|Page\s+\d+\s+of/i.test(e.textContent || '')) { var b = e.getBoundingClientRect(), k = Math.round(b.bottom / 4) * 100000 + b.right; if (k > best) { best = k; foot = e; } } });
          var par = foot ? foot.parentElement : pg;
          if (par.dataset.elkv) return; par.dataset.elkv = '1';
          var prc = pg.getBoundingClientRect(), fb = foot ? foot.getBoundingClientRect() : null, sc = (pg.offsetWidth ? prc.width / pg.offsetWidth : 1) || 1;
          var spaceMm = fb ? (prc.bottom - fb.bottom) / sc / 3.7795 : 12;
          var idTxt = D.id + '  |  FP ' + D.fp.slice(0, 8).toUpperCase();
          if (foot) {
            var lf = null; [].forEach.call(par.querySelectorAll('*'), function (e) { if (!lf && e !== foot && e.children.length === 0 && (e.textContent || '').trim()) lf = e; });
            if (lf) { var sp = document.createElement('span'); sp.textContent = '  |  ' + idTxt; lf.appendChild(sp); }
          }
          var lcell = cells.length ? cells[cells.length - 1] : null, lch = lcell ? lcell.getBoundingClientRect().height / sc / 3.7795 : 0;
          if (foot && spaceMm < 8 && lch >= 22) { rel(lcell); mk('elkv-qr', D.qr, 'right:1.5mm;top:1mm;width:9mm;height:9mm', lcell); }
          else if (!foot || spaceMm >= 8) { var q = Math.min(10.5, (foot ? spaceMm - 1.5 : 10.5)); mk('elkv-qr', D.qr, 'right:7mm;bottom:' + (foot ? 0.4 : 8) + 'mm;width:' + q + 'mm;height:' + q + 'mm', pg); }
          else {
            if (foot) { foot.style.transform = 'translateX(-14mm)'; foot.style.display = foot.style.display || 'inline-block'; }
            rel(par); mk('elkv-qr', D.qr, 'right:2mm;bottom:0.6mm;width:9mm;height:9mm', par);
          }
        }
      });
    }
    if (document.readyState === 'complete') setTimeout(go, 50); else window.addEventListener('load', function () { setTimeout(go, 50); });
  }

  /* ---- Lab letterhead: name, second line, details, logo. Stored locally (elk_lab_lh). Off by default. ---- */
  function lhGet() { var l = store('elk_lab_lh') || {}; return { on: !!l.on, name: l.name || '', name2: l.name2 || '', details: l.details || '', logo: l.logo || '' }; }
  function lhScript() {
    var L = window.__ELKLH; if (!L) return;
    function go() {
      var pages = [].slice.call(document.querySelectorAll('.page')); if (!pages.length || document.querySelector('.elklh')) return;
      var st = document.createElement('style');
      st.textContent = '.elklh{display:flex;align-items:center;gap:3mm;height:11mm;box-sizing:border-box;padding:1mm 3mm;border-bottom:1.2px solid #222;background:#fff;color:#111;font-family:Arial,"Segoe UI",sans-serif;flex:0 0 auto;overflow:hidden}.elklh img{max-height:8.6mm;max-width:30mm;object-fit:contain}.elklh .n{flex:1;min-width:0;line-height:1.15}.elklh .n b{display:block;font-size:11pt;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.elklh .n i{display:block;font-style:normal;font-size:7.5pt;color:#444;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.elklh .d{max-width:48%;font-size:6.3pt;line-height:1.25;color:#333;text-align:end;white-space:pre-line;overflow:hidden;max-height:8.6mm}@media print{.elklh{-webkit-print-color-adjust:exact;print-color-adjust:exact}}';
      document.head.appendChild(st);
      // old brand shown by some reports is replaced by the lab letterhead
      [].forEach.call(document.querySelectorAll('.hdr-logo,.rpt-logo'), function (e) { e.style.cssText += ';visibility:hidden;width:0;min-width:0;padding:0;margin:0;border:0;overflow:hidden'; });
      [].forEach.call(document.querySelectorAll('.hdr .lab,.rpt-title .company'), function (e) { e.style.display = 'none'; });
      var hid = [].slice.call(document.querySelectorAll('.hdr-logo,.rpt-logo')).map(function (e) { return [e, e.style.cssText]; });
      var p = pages[0], cs = getComputedStyle(p), h0 = p.getBoundingClientRect().height;
      var band = document.createElement('div'); band.className = 'elklh';
      var esc = function (t) { return String(t).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); };
      band.innerHTML = (L.logo ? '<img src="' + L.logo + '">' : '') + '<div class="n"><b dir="auto">' + esc(L.name) + '</b>' + (L.name2 ? '<i dir="auto">' + esc(L.name2) + '</i>' : '') + '</div>' + (L.details ? '<div class="d" dir="auto">' + esc(L.details) + '</div>' : '');
      var w = document.createElement('div'); w.className = 'elk-in';
      while (p.firstChild) w.appendChild(p.firstChild);
      if (/flex/.test(cs.display)) { w.style.cssText = 'display:flex;flex-direction:' + cs.flexDirection + ';flex:1 1 auto;min-height:0;gap:' + cs.rowGap; } else w.style.cssText = 'display:block';
      p.appendChild(band); p.appendChild(w);
      window.__elkLhRedo = function () {
        try { while (w.firstChild) p.insertBefore(w.firstChild, band); band.remove(); w.remove(); hid.forEach(function (x) { x[0].style.cssText = x[1]; }); window.__elkLhRedo = null; var o = document.querySelector('.elklh'); if (o) o.remove(); } catch (e) {}
        setTimeout(function () { try { go(); } catch (e) {} }, 30);
      };
      var k = 1;
      for (var i = 0; i < 6; i++) {
        var bh = band.getBoundingClientRect().height, wr = w.getBoundingClientRect(), bottom = wr.bottom;
        [].forEach.call(w.querySelectorAll('*'), function (e) { var r = e.getBoundingClientRect(); if (r.height && r.bottom > bottom && getComputedStyle(e).position !== 'absolute') bottom = r.bottom; });
        var need = bottom - wr.top, avail = (h0 || p.getBoundingClientRect().height) - bh;
        var tot = p.getBoundingClientRect().height;
        if (need <= avail + 0.5 && tot <= h0 + 0.5) break;
        k = k * Math.max(0.5, Math.min(need, tot - bh) > 0 ? avail / Math.max(need, w.getBoundingClientRect().height) : 1); w.style.zoom = k;
      }
    }
    if (document.readyState === 'complete') setTimeout(go, 20); else window.addEventListener('load', function () { setTimeout(go, 20); });
  }
  /* صورة الهيدر وصورة الفوتر: تترفع زي ما هي وتتكرر في كل صفحة، مكان الهيدر والفوتر الأصليين */
  function hfScript() {
    var D = window.__ELKHF || {};
    var st = document.createElement('style');
    st.textContent = '.elkhf-hdr{display:block;width:100%;max-height:22mm;object-fit:contain;object-position:center;margin:0 0 1.5mm}'
      + '.elkhf-ftr{display:block;width:100%;max-height:13mm;object-fit:contain;object-position:center;margin:0;position:absolute;left:0;right:0;bottom:4mm}'
      + 'body.elkhf-on .page{padding-top:3mm!important;padding-bottom:2mm!important}'
      + 'body.elkhf-on .page.elkhf-hasftr{padding-bottom:15mm!important}';
    document.head.appendChild(st);
    document.body.classList.add('elkhf-on');
    [].forEach.call(document.querySelectorAll('.page'), function (p) {
      [].forEach.call(p.querySelectorAll('.header,.hdr,.rpt-header,.rpt-title-bar,.accent-bar,.footer,.ff,.page-1-footer-spacer'), function (e) { e.style.display = 'none'; });
      if (D.hdr) { var h = document.createElement('img'); h.className = 'elkhf-hdr'; h.src = D.hdr; p.insertBefore(h, p.firstChild); }
      if (D.ftr) { var f = document.createElement('img'); f.className = 'elkhf-ftr'; f.src = D.ftr; p.appendChild(f); p.classList.add('elkhf-hasftr'); if (getComputedStyle(p).position === 'static') p.style.position = 'relative'; }
    });
  }
  function wrap(out, raw) {
    try {
      var html = String(out); if (/id="elkv-data"/.test(html) || /id="elklh-data"/.test(html) || /id="elkhf-data"/.test(html)) return out;
      var o0 = opts(), im0 = imgs();
      if ((o0.hdr && im0.hdr) || (o0.ftr && im0.ftr)) {
        var hf = '<script id="elkhf-data">window.__ELKHF=' + JSON.stringify({ hdr: o0.hdr ? (im0.hdr || '') : '', ftr: o0.ftr ? (im0.ftr || '') : '' }).replace(/</g, '\\u003c') + ';(' + hfScript.toString() + ')();<\/script>';
        var hi = html.lastIndexOf('</body>');
        html = hi >= 0 ? html.slice(0, hi) + hf + html.slice(hi) : html + hf;
        out = html;
      }
      if (excluded(html)) return out;
      var LHs = lhGet();
      if (LHs.on && (LHs.name || LHs.logo)) { var lt = '<script id="elklh-data">window.__ELKLH=' + JSON.stringify(LHs).replace(/</g, '\\u003c') + ';(' + lhScript.toString() + ')();<\/script>', li = html.lastIndexOf('</body>'); html = li >= 0 ? html.slice(0, li) + lt + html.slice(li) : html + lt; out = html; }
      var o = opts(); if (!o.qr && !o.sig && !o.stamp) return out;
      var fp = sha256(String(raw)), r = recFor(fp), im = imgs();
      if (CFG.configured && !r.pub && !r.pend) { r.pend = 1; publish(html, fp, r).then(function () { var db = store('elk_ver_reg'); if (db && db.by[fp]) { db.by[fp].pub = true; store('elk_ver_reg', db); } }).catch(function () { r.pend = 0; }); }
      var D = { id: r.id, fp: fp, qr: o.qr ? qrData(verifyUrl(r.tok), 4) : null, url: o.qr ? verifyUrl(r.tok) : null, sig: o.sig ? { tested: im.tested, quality: im.quality, manager: im.manager } : null, stamp: o.stamp ? im.stamp : null };
      var tag = '<script id="elkv-data">window.__ELKV=' + JSON.stringify(D).replace(/</g, '\\u003c') + ';(' + pageScript.toString() + ')();<\/script>';
      var i = html.lastIndexOf('</body>');
      return i >= 0 ? html.slice(0, i) + tag + html.slice(i) : html + tag;
    } catch (e) { return out; }
  }
  function svgMarks(html) {
    try {
      var h = String(html); if (h.indexOf('<g id="elkqr"></g>') < 0) return html;
      var o = opts(); if (!o.qr && !o.stamp) return h.split('<g id="elkqr"></g>').join('');
      var fp = sha256(h), r = recFor(fp), im = imgs(), g = '';
      if (o.qr) g += '<image x="709" y="1036" width="42" height="42" href="' + qrData(verifyUrl(r.tok), 4) + '"/><text x="745" y="1083" text-anchor="end" font-family="Arial" font-size="5" fill="#333">' + r.id + ' | FP ' + fp.slice(0, 8).toUpperCase() + '</text>';
      if (o.stamp && im.stamp) g += '<image x="640" y="1012" width="62" height="62" opacity="0.7" href="' + im.stamp + '"/>';
      var out = h.split('<g id="elkqr"></g>').join(g);
      if (o.qr) {
        var BD = { id: r.id, qr: qrData(verifyUrl(r.tok), 4) };
        var bs = function () {
          var V = window.__ELKBQ, bar = document.querySelector('.bar'); if (!V || !bar || bar.querySelector('.qrb')) return;
          var b = document.createElement('button'); b.type = 'button'; b.className = 'qrb'; b.textContent = '\u062a\u0646\u0632\u064a\u0644 QR \u0643\u0635\u0648\u0631\u0629'; b.title = 'QR';
          b.style.cssText = 'background:#3b4252;border:1px solid #5b6577;color:#f1f2f4;border-radius:6px';
          bar.appendChild(b);
          b.onclick = function () {
            var im = new Image(); im.onload = function () {
              var sc = Math.max(1, Math.floor(340 / im.width)), w = im.width * sc, c = document.createElement('canvas'); c.width = 460; c.height = 560; var x = c.getContext('2d');
              x.fillStyle = '#fff'; x.fillRect(0, 0, 460, 560); x.textAlign = 'center'; x.fillStyle = '#111'; x.font = 'bold 24px Arial'; x.fillText('Report No.', 230, 44); x.font = 'bold 22px Arial'; x.fillStyle = '#5a4a2a'; x.fillText(V.id, 230, 76);
              x.imageSmoothingEnabled = false; x.drawImage(im, Math.round((460 - w) / 2), 100, w, w); x.fillStyle = '#222'; x.font = '17px Arial'; x.fillText('Scan to verify this report', 230, 100 + w + 40);
              c.toBlob(function (bl) { var u = URL.createObjectURL(bl), l = document.createElement('a'); l.href = u; l.download = V.id + '-qr.png'; document.body.appendChild(l); l.click(); setTimeout(function () { l.remove(); URL.revokeObjectURL(u); }, 500); }, 'image/png');
            }; im.src = V.qr;
          };
        };
        var tg = '<script id="elkbq-data">window.__ELKBQ=' + JSON.stringify(BD).replace(/</g, '\\u003c') + ';(' + bs.toString() + ')();<\/script>';
        var bi = out.lastIndexOf('</body>'); out = bi >= 0 ? out.slice(0, bi) + tg + out.slice(bi) : out + tg;
      }
      return out;
    } catch (e) { return html; }
  }
  function shrink(file, cb) {
    var fr = new FileReader(); fr.onload = function () { var im = new Image(); im.onload = function () {
      var m = 420, s = Math.min(1, m / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); cb(c.toDataURL('image/png')); }; im.src = fr.result; }; fr.readAsDataURL(file);
  }
  function panel() {
    var old = document.getElementById('elkverPanel'); if (old) { old.remove(); return; }
    var o = opts(), im = imgs(), lh = lhGet(), d = document.createElement('div'); d.id = 'elkverPanel'; var escA = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    d.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:99999;display:flex;align-items:center;justify-content:center;font-family:Arial;direction:rtl';
    var row = function (k, lbl) { return '<label class="ev-chk"><input type="checkbox" data-o="' + k + '" ' + (o[k] ? 'checked' : '') + '><span>' + lbl + '</span></label>'; };
    var up = function (k, lbl) { return '<div class="ev-up"><span class="ev-lbl">' + lbl + '</span><span class="ev-st">' + (im[k] ? '<img src="' + im[k] + '" alt=""><button type="button" class="ev-b ev-s" data-x="' + k + '">حذف</button>' : '<small>لم يُرفع</small>') + '</span><label class="ev-b ev-s ev-f">اختيار صورة<input type="file" accept="image/*" data-u="' + k + '" hidden></label></div>'; };
    var css = '#elkverPanel{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:2147483000;display:flex;align-items:center;justify-content:center;font-family:Cairo,Segoe UI,Arial,sans-serif;direction:rtl;padding:10px;box-sizing:border-box}'
      + '#elkverPanel *{box-sizing:border-box;font-family:inherit}#elkverPanel .ev-box{background:#fff;color:#2b2519;padding:18px 20px;border-radius:12px;width:min(680px,100%);max-height:94vh;overflow:auto;font-size:15px;line-height:1.5;text-align:right}'
      + '#elkverPanel h3{margin:0 0 10px;font-size:19px;color:#5a4a2a}#elkverPanel h4{margin:0 0 8px;font-size:15.5px;color:#5a4a2a}#elkverPanel .ev-sec{border:1px solid #e3dccb;border-radius:10px;padding:12px 14px;margin:12px 0;background:#fffdf8}#elkverPanel .ev-hd{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 12px;padding-bottom:10px;border-bottom:1px solid #e3dccb;position:sticky;top:-18px;background:#fff;z-index:2;padding-top:6px}#elkverPanel .ev-hd h3{margin:0}#elkverPanel h4{display:flex;align-items:center;gap:8px}#elkverPanel h4 i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;background:#3a5a8c;color:#fff;font-size:13px;flex:none}#elkverPanel .ev-d{color:#6f6552;font-size:13px;margin:-4px 0 8px}'
      + '#elkverPanel .ev-chk{display:flex;align-items:center;gap:10px;margin:7px 0;cursor:pointer}#elkverPanel .ev-chk input{width:18px;height:18px;flex:none;margin:0}'
      + '#elkverPanel .ev-up{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:8px;align-items:center;margin:7px 0}#elkverPanel .ev-st{display:flex;align-items:center;gap:6px;color:#6f6552;font-size:13px}#elkverPanel .ev-st img{height:28px;border:1px solid #ccc;border-radius:3px;background:#fff}'
      + '#elkverPanel .ev-b{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;padding:7px 14px;border:1px solid #3a5a8c;border-radius:8px;background:#3a5a8c;color:#fff;font-size:14px;font-weight:700;cursor:pointer;line-height:1.2;text-align:center;-webkit-appearance:none;appearance:none}#elkverPanel .ev-b:hover{background:#2f4b75}'
      + '#elkverPanel .ev-s{background:#f4efe3;color:#5a4a2a;border-color:#c9b48a}#elkverPanel .ev-s:hover{background:#e9e0cb}#elkverPanel .ev-x{background:#fff;color:#5a4a2a;border-color:#c9b48a}'
      + '#elkverPanel input[type=text],#elkverPanel input[type=password],#elkverPanel input:not([type]),#elkverPanel textarea{width:100%;min-height:38px;padding:7px 10px;border:1px solid #8aa0c4;border-radius:8px;background:#fff;color:#2b2519;font-size:15px}'
      + '#elkverPanel .ev-g2{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:6px 0}#elkverPanel .ev-ltr{direction:ltr;text-align:left}#elkverPanel .ev-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}'
      + '#elkverPanel .ev-info{margin:4px 0 8px;padding:8px 10px;background:#f6f7f9;border-radius:8px;color:#1f2430;font-size:14px}#elkverPanel .ev-note{color:#6f6552;font-size:12.5px;margin-top:8px;display:block}'
      + '@media(max-width:560px){#elkverPanel .ev-g2{grid-template-columns:1fr}#elkverPanel .ev-up{grid-template-columns:1fr auto}#elkverPanel .ev-up .ev-lbl{grid-column:1/-1}#elkverPanel .ev-b{flex:1 1 40%}}';
    var au = store('elk_fb_auth') || {};
    d.innerHTML = '<style>' + css + '</style><div class="ev-box"><div class="ev-hd"><h3>إعدادات المنصة</h3><button type="button" class="ev-b ev-x" id="elkverClose2">إغلاق</button></div>'
      + '<div class="ev-sec"><h4><i>1</i>التوقيعات والختم</h4><div class="ev-d">الصور بتظهر على التقارير المطبوعة لو فعّلت الخيارات.</div>'
      + row('qr', 'إظهار QR التحقق في التقارير') + row('sig', 'إظهار صور التوقيعات (افتراضي: مخفي)') + row('stamp', 'إظهار الختم (افتراضي: مخفي)') + '<div style="height:6px"></div>' + up('tested', 'توقيع الفني (Tested/Reported)') + up('quality', 'توقيع مدير الجودة') + up('manager', 'توقيع المدير الفني') + up('stamp', 'صورة الختم') + '</div>'
      + '<div class="ev-sec"><h4><i>2</i>ترويسة المعمل والشعار (Letterhead)</h4><label class="ev-chk"><input type="checkbox" id="elkLhOn" ' + (lh.on ? 'checked' : '') + '><span>استخدام ترويسة المعمل في التقارير (الافتراضي: مقفول)</span></label>'
      + '<div class="ev-g2"><input type="text" dir="auto" id="elkLhN" placeholder="اسم المعمل" value="' + escA(lh.name) + '"><input type="text" dir="auto" id="elkLhN2" placeholder="سطر ثاني (اختياري)" value="' + escA(lh.name2) + '"></div>'
      + '<textarea dir="auto" id="elkLhD" placeholder="العنوان / الهاتف / الإيميل (سطرين)" rows="2">' + escA(lh.details) + '</textarea>'
      + '<div class="ev-up"><span class="ev-lbl">شعار المعمل</span><span class="ev-st">' + (lh.logo ? '<img src="' + lh.logo + '" alt=""><button type="button" class="ev-b ev-s" id="elkLhLx">حذف الشعار</button>' : '<small>لم يُرفع شعار</small>') + '</span><label class="ev-b ev-s ev-f">اختيار صورة<input type="file" accept="image/*" id="elkLhL" hidden></label></div></div>'
      + '<div class="ev-sec"><h4><i>3</i>صورة الهيدر وصورة الفوتر</h4><div class="ev-d">صور جاهزة تترفع زي ما هي، وتتكرر في كل صفحة من التقرير (والتقرير المجمع) في مكان الهيدر والفوتر — من غير ما تاخد مساحة زيادة أو تقصّ الجداول.</div>'
      + row('hdr', 'إظهار صورة الهيدر في التقارير') + up('hdr', 'صورة الهيدر') + row('ftr', 'إظهار صورة الفوتر في التقارير') + up('ftr', 'صورة الفوتر') + '</div>'
      + '<div class="ev-sec"><h4><i>4</i>تسجيل دخول المعمل (للنشر)</h4><div class="ev-d">لازم تسجّل الدخول علشان رابط QR يفتح التقرير.</div><div id="elkverAuthSt" class="ev-info">' + (au.rt ? 'مسجّل: <bdi dir="ltr">' + escA(au.e || '') + '</bdi> <button type="button" class="ev-b ev-s" id="elkverOut" style="min-height:30px;padding:3px 10px;margin-right:8px">خروج</button>' : 'غير مسجّل') + '</div>'
      + '<div class="ev-g2"><input type="text" class="ev-ltr" id="elkverE" placeholder="Email" autocomplete="username"><input type="password" class="ev-ltr" id="elkverP" placeholder="Password" autocomplete="current-password"></div>'
      + '<div class="ev-acts"><button type="button" class="ev-b" id="elkverEB">دخول</button><button type="button" class="ev-b ev-s" id="elkverGB">تسجيل الدخول بحساب Google</button></div></div>'
      + '<div class="ev-sec"><h4><i>4</i>رمز QR للعميل</h4><div id="elkQrInfo" class="ev-info"></div><div class="ev-acts"><button type="button" class="ev-b" id="elkverQrBtn">تنزيل QR كصورة</button><button type="button" class="ev-b ev-s" id="elkverCopyBtn">نسخ رابط التحقق</button><button type="button" class="ev-b ev-s" id="elkverShareBtn" style="display:none">مشاركة</button></div></div>'
      + '<div class="ev-sec"><h4><i>5</i>إعدادات Firebase</h4><div class="ev-d">ربط المنصة بمشروع النشر (apiKey, projectId, baseUrl). مفيش أي مفتاح سري.</div><div class="ev-acts"><button type="button" class="ev-b ev-s" id="elkverCfgBtn">تعديل إعدادات Firebase</button></div></div><div class="ev-acts" style="justify-content:flex-start"><button type="button" class="ev-b" id="elkverClose">إغلاق</button></div>'
      + '<small class="ev-note">الصور على الورق لا تثبت الأصالة؛ المسح والمطابقة هو الإثبات.</small></div>';
    document.body.appendChild(d);
    d.querySelector('#elkverClose').onclick = function () { d.remove(); }; d.querySelector('#elkverClose2').onclick = function () { d.remove(); };
    [].forEach.call(d.querySelectorAll('[data-o]'), function (c) { c.onchange = function () { setOpt(c.dataset.o, c.checked); }; });
    [].forEach.call(d.querySelectorAll('[data-u]'), function (f) { f.onchange = function () { if (!f.files[0]) return; shrink(f.files[0], function (u) { var g = imgs(); g[f.dataset.u] = u; store('elk_ver_imgs', g); d.remove(); panel(); }); }; });
    [].forEach.call(d.querySelectorAll('[data-x]'), function (b) { b.onclick = function () { var g = imgs(); delete g[b.dataset.x]; store('elk_ver_imgs', g); d.remove(); panel(); }; });
    d.querySelector('#elkverQrBtn').onclick = function () { exportQr(); };
    (function () {
      var L = lastRec(), inf = d.querySelector('#elkQrInfo');
      inf.innerHTML = L ? ('آخر تقرير: <bdi dir="ltr">' + L.id + '</bdi>' + (L.pub ? ' (منشور، الرابط شغال)' : ' (لم يُنشر بعد: سجّل دخول المعمل أو انتظر النشر، الرابط مش هيفتح قبل كده)')) : 'افتح تقرير أولاً (معاينة/طباعة) علشان يتكوّن له رمز.';
      d.querySelector('#elkverCopyBtn').onclick = function () { var l = lastRec(); if (!l) return alert('افتح تقرير أولاً'); var u = verifyUrl(l.tok), ok = function () { alert('تم نسخ الرابط'); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(ok, function () { prompt('انسخ الرابط:', u); }); else prompt('انسخ الرابط:', u); };
      var sb = d.querySelector('#elkverShareBtn'); if (navigator.share) sb.style.display = '';
      sb.onclick = function () { var l = lastRec(); if (!l) return alert('افتح تقرير أولاً'); qrPng(l, function (blob) { var f = null; try { f = new File([blob], l.id + '-qr.png', { type: 'image/png' }); } catch (e) {}
        var data = { title: l.id, text: 'للتحقق من التقرير ' + l.id, url: verifyUrl(l.tok) };
        if (f && navigator.canShare && navigator.canShare({ files: [f] })) data = { files: [f], title: l.id, text: 'للتحقق من التقرير ' + l.id + ': ' + verifyUrl(l.tok) };
        navigator.share(data).catch(function () {}); }); };
    })();
    var lhSet = function (k, v) { var l = store('elk_lab_lh') || {}; l[k] = v; store('elk_lab_lh', l); };
    d.querySelector('#elkLhOn').onchange = function () { lhSet('on', this.checked); };
    [['#elkLhN', 'name'], ['#elkLhN2', 'name2'], ['#elkLhD', 'details']].forEach(function (a) { d.querySelector(a[0]).oninput = function () { lhSet(a[1], this.value); }; });
    d.querySelector('#elkLhL').onchange = function () { var f = this.files[0]; if (!f) return; shrink(f, function (u) { lhSet('logo', u); d.remove(); panel(); }); };
    var lx = d.querySelector('#elkLhLx'); if (lx) lx.onclick = function () { lhSet('logo', ''); d.remove(); panel(); };
    var done = function () { d.remove(); panel(); }, fail = function (e) { alert('فشل الدخول: ' + (e && e.message || e)); };
    d.querySelector('#elkverEB').onclick = function () { if (!CFG.configured) return alert('اضبط إعدادات Firebase أولاً'); signInEmail(d.querySelector('#elkverE').value.trim(), d.querySelector('#elkverP').value).then(done, fail); };
    d.querySelector('#elkverGB').onclick = function () { if (!CFG.configured) return alert('اضبط إعدادات Firebase أولاً'); signInGoogle().then(done, fail); };
    var ob = d.querySelector('#elkverOut'); if (ob) ob.onclick = function () { localStorage.removeItem('elk_fb_auth'); _tok = null; done(); };
    d.querySelector('#elkverCfgBtn').onclick = function () {
      var v = prompt('إعدادات Firebase الويب بصيغة JSON (apiKey, projectId, baseUrl). مفيش أي مفتاح سري.', JSON.stringify({ apiKey: CFG.apiKey, projectId: CFG.projectId, baseUrl: CFG.baseUrl })); if (!v) return;
      try { var j = JSON.parse(v); if (!j.apiKey || !j.projectId) throw 0; store('elk_fb_cfg', j); location.reload(); } catch (e) { alert('صيغة غير صحيحة'); } };
  }
  function lastRec() { var db = store('elk_ver_reg'); if (!db || !db.n) return null; var last = null; Object.keys(db.by).forEach(function (k) { if (!last || db.by[k].at > last.at) last = db.by[k]; }); return last; }
  function qrPng(last, cb) {
    var u = qrData(verifyUrl(last.tok), 10), im = new Image();
    im.onload = function () {
      var c = document.createElement('canvas'); c.width = 460; c.height = 560; var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 460, 560);
      x.fillStyle = '#111'; x.textAlign = 'center'; x.font = 'bold 24px Arial'; x.fillText('Report No.', 230, 44); x.font = 'bold 22px Arial'; x.fillStyle = '#5a4a2a'; x.fillText(last.id, 230, 76);
      x.imageSmoothingEnabled = false; x.drawImage(im, 60, 100, 340, 340); x.fillStyle = '#222'; x.font = '17px Arial'; x.fillText('Scan to verify this report', 230, 480);
      x.font = '14px Arial'; x.fillStyle = '#666'; x.fillText('\u0627\u0645\u0633\u062d \u0644\u0644\u062a\u062d\u0642\u0642 \u0645\u0646 \u0627\u0644\u062a\u0642\u0631\u064a\u0631', 230, 510);
      c.toBlob(function (b) { cb(b, c); }, 'image/png');
    }; im.src = u;
  }
  function exportQr() {
    var last = lastRec(); if (!last) { alert('افتح تقرير أولا'); return; }
    qrPng(last, function (b) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = last.id + '-qr.png'; document.body.appendChild(a); a.click(); setTimeout(function () { a.remove(); URL.revokeObjectURL(a.href); }, 500); });
  }
  /* ---- lab sign-in: Email/Password (REST) or Google popup (Firebase SDK from gstatic, loaded on demand). Only the refresh token is stored, never the password. ---- */
  var _tok = null;
  function authSave(a) { store('elk_fb_auth', { rt: a.refreshToken || a.refresh_token, e: a.email || (store('elk_fb_auth') || {}).e || '' }); _tok = null; }
  function getToken() {
    if (_tok && _tok.exp > Date.now() + 60000) return Promise.resolve(_tok.t);
    var au = store('elk_fb_auth'); if (!au || !au.rt) return Promise.reject(new Error('not signed in'));
    return fetch('https://securetoken.googleapis.com/v1/token?key=' + CFG.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(au.rt) })
      .then(function (r) { return r.json(); }).then(function (j) { if (!j.id_token) throw new Error('session expired'); _tok = { t: j.id_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }; if (j.refresh_token) authSave({ refreshToken: j.refresh_token, email: au.e }); _tok = { t: j.id_token, exp: Date.now() + (+j.expires_in || 3600) * 1000 }; return j.id_token; });
  }
  function signInEmail(e, p) {
    return fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' + CFG.apiKey, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: e, password: p, returnSecureToken: true }) })
      .then(function (r) { return r.json(); }).then(function (a) { if (!a.idToken) throw new Error((a.error && a.error.message) || 'auth failed'); authSave({ refreshToken: a.refreshToken, email: a.email || e }); return a.email || e; });
  }
  function loadJs(u) { return new Promise(function (ok, no) { var x = document.createElement('script'); x.src = u; x.onload = ok; x.onerror = function () { no(new Error('SDK load failed (internet?)')); }; document.head.appendChild(x); }); }
  function signInGoogle() {
    var base = 'https://www.gstatic.com/firebasejs/10.12.2/';
    return (window.firebase && firebase.auth ? Promise.resolve() : loadJs(base + 'firebase-app-compat.js').then(function () { return loadJs(base + 'firebase-auth-compat.js'); })).then(function () {
      if (!firebase.apps.length) firebase.initializeApp({ apiKey: CFG.apiKey, authDomain: CFG.projectId + '.firebaseapp.com', projectId: CFG.projectId });
      return firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());
    }).then(function (r) { authSave({ refreshToken: r.user.refreshToken, email: r.user.email }); return r.user.email; });
  }
  function publish(html, fp, rec) {
    if (!CFG.configured) return Promise.reject(new Error('Firebase not configured'));
    return getToken().then(function (idt) {
        return fetch('https://firestore.googleapis.com/v1/projects/' + CFG.projectId + '/databases/(default)/documents/reports?documentId=' + rec.tok, { method: 'POST', headers: { Authorization: 'Bearer ' + idt, 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: { hfp: { stringValue: sha256(html) }, id: { stringValue: rec.id }, fp: { stringValue: fp }, at: { stringValue: rec.at }, html: { stringValue: html }, status: { stringValue: 'active' } } }) });
      }).then(function (r) { if (!r.ok) throw new Error('publish failed ' + r.status); rec.pub = true; });
  }
  return { svgMarks: svgMarks, wrap: wrap, sha256: sha256, panel: panel, publish: publish, opts: opts, exportQr: exportQr, cfg: CFG };
})();

// ── Old tests: themed Chart.js charts and Excel (follows the report style) ──
var ELKCT = (function () {
  var P = {
    classic: { cols: ['#000000', '#555555', '#999999'], sw: 1.3, dash: [[], [6, 3], [1.5, 3]], ps: ['circle', 'rect', 'triangle'], hollow: 1, r: 3, grid: '#bbbbbb', bg: '#ffffff', frame: '#000000', font: 'Times New Roman,serif',
               xl: { dark: 'FF000000', light: 'FFE6E6E6', mid: 'FF808080', font: 'Times New Roman', txt: 'FF000000', bd: 'FF808080', gray: true } },
    modern:  { cols: ['#2f6f9f', '#e07a2f', '#2e9e78'], sw: 2.6, dash: [[], [], []], ps: ['circle', 'circle', 'circle'], hollow: 2, r: 3.4, grid: '#dfe9f1', bg: '#f5f9fc', frame: '#d5e0ea', font: 'Segoe UI,Cairo,Arial,sans-serif',
               xl: { dark: 'FF2F6F9F', light: 'FFDFE9F1', mid: 'FF8FB3CF', font: 'Segoe UI', txt: 'FF1B2B3A', bd: 'FFC8D8E5' } },
    formal:  { cols: ['#5a4a2a', '#9a3b2e', '#2f4a6b'], sw: 1.4, dash: [[], [5, 3], []], ps: ['rectRot', 'rect', 'rectRot'], hollow: 0, r: 3, grid: '#cfc3a3', bg: '#fbf8f0', frame: '#5a4a2a', font: 'Georgia,Times New Roman,serif',
               xl: { dark: 'FF5A4A2A', light: 'FFEFE7D0', mid: 'FFB3A57E', font: 'Georgia', txt: 'FF2F2718', bd: 'FFB3A57E' } }
  };
  function th() { var s = typeof elkStyle === 'function' ? elkStyle() : 'color'; return P[s] || null; }
  var plugin = {
    id: 'elkTheme',
    beforeUpdate: function (ch) {
      var T = th(); if (!T) return;
      try { var sc = (ch.config._config && ch.config._config.options && ch.config._config.options.scales) || ch.config.options && ch.config.options.scales || {};
        Object.keys(sc).forEach(function (k) { var q = sc[k]; if (!q || typeof q !== 'object') return;
          if (q.grid && typeof q.grid === 'object') q.grid.color = T.grid;
          if (q.ticks && typeof q.ticks === 'object' && q.ticks.font && typeof q.ticks.font === 'object') q.ticks.font.family = T.font; });
      } catch (e) {}
      var k2 = 0;
      (ch.data.datasets || []).forEach(function (d) {
        var tp = d.type || ch.config.type;
        if (tp === 'bar') { var cb = T.cols[k2 % 3]; d.backgroundColor = T.hollow === 1 ? ['#ffffff', '#cfcfcf', '#8a8a8a'][k2 % 3] : cb; d.borderColor = cb; d.borderWidth = 1; k2++; return; }
        if (!d.data || d.data.length <= 2) { if (T.hollow === 1) d.borderColor = '#444'; return; }
        var c = T.cols[k2 % 3];
        d.borderColor = c; d.borderWidth = T.sw; d.borderDash = T.dash[k2 % 3];
        d.pointStyle = T.ps[k2 % 3]; d.pointRadius = T.r;
        d.pointBackgroundColor = T.hollow === 1 ? '#fff' : (T.hollow === 2 ? '#fff' : c); d.pointBorderColor = c; d.pointBorderWidth = T.hollow ? 1.5 : 0.5;
        k2++;
      });
    },
    beforeDraw: function (ch) {
      var T = th(); if (!T || !ch.chartArea) return; var a = ch.chartArea, x = ch.ctx;
      x.save(); x.globalCompositeOperation = 'destination-over'; x.fillStyle = T.bg; x.fillRect(a.left, a.top, a.right - a.left, a.bottom - a.top); x.restore();
    },
    afterDraw: function (ch) {
      var T = th(); if (!T || !ch.chartArea) return; var a = ch.chartArea, x = ch.ctx;
      x.save(); x.strokeStyle = T.frame; x.lineWidth = 1; x.strokeRect(a.left + .5, a.top + .5, a.right - a.left - 1, a.bottom - a.top - 1); x.restore();
    }
  };
  function reg(C) { try { if (C && C.register && !(C.registry && C.registry.plugins.get && (function () { try { return C.registry.plugins.get('elkTheme'); } catch (e) { return null; } })())) C.register(plugin); } catch (e) {} }
  reg(window.Chart);
  function lum(argb) { var h = String(argb || '').slice(-6); if (h.length !== 6) return null; var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); return 0.299 * r + 0.587 * g + 0.114 * b; }
  function restyle(wb) {
    var T = th(); if (!T) return wb; var X = T.xl;
    wb.eachSheet(function (ws) {
      ws.views = [{ showGridLines: false }];
      ws.eachRow({ includeEmpty: false }, function (row) {
        row.eachCell({ includeEmpty: false }, function (c) {
          var f = c.fill, fg = f && f.type === 'pattern' && f.fgColor && f.fgColor.argb, L = fg ? lum(fg) : null, isHdr = false;
          if (L !== null && !/FFFFFFFF$/i.test(fg)) {
            if (L < 120) { c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: X.dark } }; isHdr = true; }
            else if (L < 200 && !X.gray) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: X.mid } };
            else c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: X.light } };
          }
          var old = c.font || {};
          c.font = Object.assign({}, old, { name: X.font, color: { argb: isHdr ? 'FFFFFFFF' : (old.color && old.color.argb && lum(old.color.argb) !== null && lum(old.color.argb) > 235 ? old.color.argb : X.txt) } });
          if (c.value !== null && c.value !== '' && c.value !== undefined) { var b = { style: 'thin', color: { argb: X.bd } }; c.border = { top: b, bottom: b, left: b, right: b }; }
        });
      });
    });
    return wb;
  }
  return { plugin: plugin, reg: reg, restyle: restyle };
})();

/* ---- pre-print style chooser: runs inside each report document. Style is a <style id="elkbw"> tag, so switching = swapping its text. ---- */
function elkChScript() {
  var C = window.__ELKCH, orig = C.cur, cur = C.cur, nativePrint = window.print.bind(window);
  var NAMES = { color: 'ملوّن', classic: 'كلاسيك أبيض وأسود', modern: 'حديث', formal: 'رسمي' };
  function hex2gray(v) {
    return String(v).replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, function (m, h) { if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16), y = Math.round(0.299 * r + 0.587 * g + 0.114 * b), x = (y < 16 ? '0' : '') + y.toString(16); return '#' + x + x + x; })
      .replace(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/gi, function (m, r, g, b) { var y = Math.round(0.299 * r + 0.587 * g + 0.114 * b); return m.slice(0, m.indexOf('(') + 1) + y + ',' + y + ',' + y; });
  }
  function gray(on) {
    [].forEach.call(document.querySelectorAll('svg, svg *, i[style], .leg-dot[style], .lsw[style]'), function (e) {
      ['fill', 'stroke', 'stop-color', 'style'].forEach(function (a) {
        var k = 'data-og-' + a, v = e.getAttribute(a);
        if (on) { if (v !== null && /#|rgb/i.test(v)) { if (!e.hasAttribute(k)) e.setAttribute(k, v); e.setAttribute(a, hex2gray(e.getAttribute(k))); } }
        else if (e.hasAttribute(k)) { e.setAttribute(a, e.getAttribute(k)); e.removeAttribute(k); }
      });
    });
    [].forEach.call(document.querySelectorAll('canvas, img.chart, .chart-card img'), function (e) { e.style.filter = on ? 'grayscale(1)' : ''; });
  }
  function g2(cv) { var c = cv.getContext('2d'), d = c.getImageData(0, 0, cv.width, cv.height), a = d.data; for (var i = 0; i < a.length; i += 4) { var y = 0.299 * a[i] + 0.587 * a[i + 1] + 0.114 * a[i + 2]; a[i] = a[i + 1] = a[i + 2] = y; } c.putImageData(d, 0, 0); return cv; }
  function rgray(on) {
    try {
      [].forEach.call(document.querySelectorAll('img'), function (im) {
        if (on) {
          if (im.hasAttribute('data-og-src') || im.classList.contains('elkv-qr') || !im.complete || !im.naturalWidth || /\.svg(\?|$)/i.test(im.src)) return;
          var cv = document.createElement('canvas'); cv.width = im.naturalWidth; cv.height = im.naturalHeight; var x = cv.getContext('2d'); x.drawImage(im, 0, 0);
          var u = g2(cv).toDataURL('image/png'); im.setAttribute('data-og-src', im.getAttribute('src')); im.setAttribute('src', u);
        } else if (im.hasAttribute('data-og-src')) { im.setAttribute('src', im.getAttribute('data-og-src')); im.removeAttribute('data-og-src'); }
      });
      [].forEach.call(document.querySelectorAll('img.elk-cimg'), function (e) { e.remove(); });
      [].forEach.call([], function (cv) {
        if (on) {
          if (!cv.width || !cv.height) return;
          var t = document.createElement('canvas'); t.width = cv.width; t.height = cv.height; var x = t.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); x.drawImage(cv, 0, 0);
          var im = document.createElement('img'); im.className = 'elk-cimg'; im.src = g2(t).toDataURL('image/png'); im.style.cssText = 'width:' + cv.clientWidth + 'px;height:' + cv.clientHeight + 'px;display:block';
          cv.setAttribute('data-og-disp', cv.style.display || ' '); cv.style.display = 'none'; cv.parentNode.insertBefore(im, cv);
        } else if (cv.hasAttribute('data-og-disp')) { var dd = cv.getAttribute('data-og-disp'); cv.style.display = dd === ' ' ? '' : dd; cv.removeAttribute('data-og-disp'); }
      });
    } catch (e) { }
  }
  function apply(k) {
    cur = k; var t = document.getElementById('elkbw');
    if (k === 'color') { if (t) t.remove(); }
    else { if (!t) { t = document.createElement('style'); t.id = 'elkbw'; document.head.appendChild(t); } t.textContent = C.css[k]; }
    gray(k === 'classic'); rgray(false); if (k === 'classic') rgray(true);
    if (window.__elkLhRedo) window.__elkLhRedo();
    if (k === 'classic') setTimeout(function () { rgray(true); }, 300);
  }
  var stc = document.createElement('style');
  stc.textContent = '#elkch{position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:2147483000;display:flex;align-items:center;justify-content:center;font-family:Cairo,Arial,sans-serif;direction:rtl}#elkch .bx{background:#fff;color:#111;border-radius:12px;padding:18px 20px;width:min(340px,92vw);box-shadow:0 8px 30px rgba(0,0,0,.4)}#elkch h4{margin:0 0 10px;font-size:16px}#elkch label{display:block;padding:8px 6px;border:1px solid #ddd;border-radius:8px;margin:6px 0;cursor:pointer;font-size:15px}#elkch label.on{border-color:#1e3a5f;background:#eef3fa;font-weight:700}#elkch .ac{display:flex;gap:8px;margin-top:12px}#elkch button{flex:1;padding:10px;border-radius:8px;border:1px solid #1e3a5f;font:700 15px Cairo,Arial;cursor:pointer}#elkch .go{background:#1e3a5f;color:#fff}#elkch .no{background:#fff;color:#1e3a5f}@media print{#elkch{display:none!important}}';
  document.head.appendChild(stc);
  function choose(cb) {
    var d = document.createElement('div'); d.id = 'elkch'; d.className = 'no-print';
    d.innerHTML = '<div class="bx"><h4>نمط التقرير قبل الطباعة / حفظ PDF</h4>' + ['color', 'classic', 'modern', 'formal'].map(function (k) { return '<label' + (k === cur ? ' class="on"' : '') + '><input type="radio" name="elkst" value="' + k + '"' + (k === cur ? ' checked' : '') + '> ' + NAMES[k] + '</label>'; }).join('') + '<div class="ac"><button class="go">طباعة</button><button class="no">إلغاء</button></div></div>';
    document.body.appendChild(d);
    [].forEach.call(d.querySelectorAll('input'), function (i) { i.onchange = function () { [].forEach.call(d.querySelectorAll('label'), function (l) { l.className = l.firstChild.checked ? 'on' : ''; }); }; });
    d.querySelector('.no').onclick = function () { d.remove(); };
    d.querySelector('.go').onclick = function () { var v = d.querySelector('input:checked').value; d.remove(); cb(v); };
  }
  window.__elkApply = function (k) { (function(){var G={A:'.gx-pt{display:none}.gx-bg{fill:#eef2f8}.gx-grid{stroke:#e3e8f1}',B:'.gx-pt{font-weight:700;font-size:6.6px}.gx-bg{fill:#e3eaf5}.gx-grid{stroke:#c5cfe3}',C:'.gx-bg{fill:none}.gx-grid{display:none}.gx-pt{font-weight:700;font-size:6.6px}'};var m=({color:'B',classic:'C',modern:'A',formal:'B'})[k]||'B';var st=document.getElementById('gxstyle');if(!st){st=document.createElement('style');st.id='gxstyle';document.head.appendChild(st);}st.textContent=G[m]+':root{--gxp:'+(m==='A'?'0':'1')+';--gxbg:'+(m==='A'?'#eef2f8':m==='B'?'#e3eaf5':'none')+'}';var _r=function(){try{if(window.Chart&&Chart.instances)Object.keys(Chart.instances).forEach(function(i){try{Chart.instances[i].update("none");}catch(e2){}});}catch(e){}};_r();apply(k);if(k!=="classic"){setTimeout(_r,60);setTimeout(_r,250);}})(); var m = ({ color: 'B', classic: 'C', modern: 'A', formal: 'B' })[k] || 'B'; [].forEach.call(document.querySelectorAll('svg.gv'), function (e) { e.style.display = e.classList.contains('gv' + m) ? 'block' : 'none'; }); };
  var sb = document.createElement('style');
  sb.textContent = '#elkbar{position:fixed;top:0;left:0;right:0;z-index:2147482000;background:#1f2937;color:#fff;display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:center;padding:6px 8px;font-family:Cairo,Arial,sans-serif;direction:rtl;box-shadow:0 2px 8px rgba(0,0,0,.35)}#elkbar b{font-size:13px;margin-inline-start:4px}#elkbar button{font:600 13px Cairo,Arial,sans-serif;border:1px solid #9ca3af;background:#374151;color:#fff;border-radius:16px;padding:5px 12px;cursor:pointer}#elkbar button.on{background:#fff;color:#111;border-color:#fff}#elkbar button.pr{background:#16a34a;border-color:#16a34a}@media screen{html{padding-top:46px}}@media print{#elkbar{display:none!important}html{padding-top:0!important}}';
  document.head.appendChild(sb);
  function mkbar() {
    var d = document.createElement('div'); d.id = 'elkbar'; d.className = 'no-print';
    d.innerHTML = '<b>نمط التقرير:</b>' + ['color', 'classic', 'modern', 'formal'].map(function (k) { return '<button type="button" data-k="' + k + '"' + (k === cur ? ' class="on"' : '') + '>' + NAMES[k] + '</button>'; }).join('') + '<button type="button" class="pr">🖨️ طباعة / حفظ PDF</button>';
    document.body.insertBefore(d, document.body.firstChild);
    try { if (true) { var ds = document.createElement('style'); ds.textContent = '#elkbar{background:#1f2430!important}#elkbar button.pr,#elkbar button.qrb{background:#3b4252!important;border-color:#5b6577!important;color:#f1f2f4!important}#elkbar button.on{background:#e8e2d4!important;color:#1a1d24!important}'; document.head.appendChild(ds); } } catch (e) {}
    [].forEach.call(d.querySelectorAll('button[data-k]'), function (bt) { bt.onclick = function () { apply(bt.getAttribute('data-k')); [].forEach.call(d.querySelectorAll('button[data-k]'), function (x) { x.className = x === bt ? 'on' : ''; }); }; });
    d.querySelector('.pr').onclick = function () { nativePrint(); };
  }
  if (document.body) mkbar(); else window.addEventListener('DOMContentLoaded', mkbar);
  window.addEventListener('load', function () { setTimeout(function () {
    var V = window.__ELKV, bar = document.getElementById('elkbar'); if (!V || !V.url || !V.qr || !bar || bar.querySelector('.qrb')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'qrb'; b.textContent = 'تنزيل QR كصورة'; b.title = 'صورة QR لرابط التحقق من هذا التقرير';
    bar.appendChild(b);
    b.onclick = function () {
      var im = new Image(); im.onload = function () {
        var sc = Math.max(1, Math.floor(340 / im.width)), w = im.width * sc, c = document.createElement('canvas'); c.width = 460; c.height = 560; var x = c.getContext('2d');
        x.fillStyle = '#fff'; x.fillRect(0, 0, 460, 560); x.textAlign = 'center'; x.fillStyle = '#111'; x.font = 'bold 24px Arial'; x.fillText('Report No.', 230, 44); x.font = 'bold 22px Arial'; x.fillStyle = '#5a4a2a'; x.fillText(V.id, 230, 76);
        x.imageSmoothingEnabled = false; x.drawImage(im, Math.round((460 - w) / 2), 100, w, w); x.fillStyle = '#222'; x.font = '17px Arial'; x.fillText('Scan to verify this report', 230, 100 + w + 40);
        x.font = '14px Arial'; x.fillStyle = '#666'; x.fillText('\u0627\u0645\u0633\u062d \u0644\u0644\u062a\u062d\u0642\u0642 \u0645\u0646 \u0627\u0644\u062a\u0642\u0631\u064a\u0631', 230, 100 + w + 68);
        c.toBlob(function (bl) { var u = URL.createObjectURL(bl), l = document.createElement('a'); l.href = u; l.download = V.id + '-qr.png'; document.body.appendChild(l); l.click(); setTimeout(function () { l.remove(); URL.revokeObjectURL(u); }, 500); }, 'image/png');
      }; im.src = V.qr;
    };
  }, 300); });
  window.print = function () { nativePrint(); };
  if (orig === 'classic') { gray(true); window.addEventListener('load', function () { setTimeout(function () { rgray(true); }, 700); }); }
}
function elkChTag(html) {
  try {
    var h = String(html); if (/id="elkch-data"/.test(h) || false) return html;
    var D = { cur: elkStyle(), css: { classic: ELK_BW_CSS, modern: ELK_MODERN_CSS, formal: ELK_FORMAL_CSS } };
    var tag = '<script id="elkch-data">window.__ELKCH=' + JSON.stringify(D).replace(/</g, '\\u003c') + ';(' + elkChScript.toString() + ')();<\/script>';
    var i = h.lastIndexOf('</body>'); return i >= 0 ? h.slice(0, i) + tag + h.slice(i) : h + tag;
  } catch (e) { return html; }
}
