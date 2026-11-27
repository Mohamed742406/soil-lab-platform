/* ASTM D422 hydrometer */
const D422_A_FACTORS = {
    2.95: 0.94,
    2.90: 0.95,
    2.85: 0.96,
    2.80: 0.97,
    2.75: 0.98,
    2.70: 0.99,
    2.65: 1.00,
    2.60: 1.01,
    2.55: 1.02,
    2.50: 1.03,
    2.45: 1.05
};

// جزء من جدول 3: قيم K مقابل الحرارة و Gs (يمكن استكماله لاحقاً) [file:22]
const D422_K_TABLE = {
    16: { "2.45": 0.01510, "2.50": 0.01505, "2.55": 0.01481, "2.60": 0.01457, "2.65": 0.01435, "2.70": 0.01414, "2.75": 0.01394, "2.80": 0.01374, "2.85": 0.01356 },
    17: { "2.45": 0.01511, "2.50": 0.01486, "2.55": 0.01462, "2.60": 0.01439, "2.65": 0.01417, "2.70": 0.01396, "2.75": 0.01376, "2.80": 0.01356, "2.85": 0.01338 },
    18: { "2.45": 0.01492, "2.50": 0.01467, "2.55": 0.01443, "2.60": 0.01421, "2.65": 0.01399, "2.70": 0.01378, "2.75": 0.01359, "2.80": 0.01339, "2.85": 0.01321 },
    19: { "2.45": 0.01474, "2.50": 0.01449, "2.55": 0.01425, "2.60": 0.01403, "2.65": 0.01382, "2.70": 0.01361, "2.75": 0.01342, "2.80": 0.01323, "2.85": 0.01305 },
    20: { "2.45": 0.01456, "2.50": 0.01431, "2.55": 0.01408, "2.60": 0.01386, "2.65": 0.01365, "2.70": 0.01344, "2.75": 0.01325, "2.80": 0.01307, "2.85": 0.01289 },
    21: { "2.45": 0.01438, "2.50": 0.01414, "2.55": 0.01391, "2.60": 0.01369, "2.65": 0.01348, "2.70": 0.01328, "2.75": 0.01309, "2.80": 0.01291, "2.85": 0.01273 },
    22: { "2.45": 0.01421, "2.50": 0.01397, "2.55": 0.01374, "2.60": 0.01353, "2.65": 0.01332, "2.70": 0.01312, "2.75": 0.01294, "2.80": 0.01276, "2.85": 0.01258 },
    23: { "2.45": 0.01404, "2.50": 0.01381, "2.55": 0.01358, "2.60": 0.01337, "2.65": 0.01317, "2.70": 0.01297, "2.75": 0.01279, "2.80": 0.01261, "2.85": 0.01243 },
    24: { "2.45": 0.01388, "2.50": 0.01365, "2.55": 0.01342, "2.60": 0.01321, "2.65": 0.01301, "2.70": 0.01282, "2.75": 0.01264, "2.80": 0.01246, "2.85": 0.01229 },
    25: { "2.45": 0.01372, "2.50": 0.01349, "2.55": 0.01327, "2.60": 0.01306, "2.65": 0.01286, "2.70": 0.01267, "2.75": 0.01249, "2.80": 0.01232, "2.85": 0.01215 },
    26: { "2.45": 0.01357, "2.50": 0.01334, "2.55": 0.01312, "2.60": 0.01291, "2.65": 0.01272, "2.70": 0.01253, "2.75": 0.01235, "2.80": 0.01218, "2.85": 0.01201 },
    27: { "2.45": 0.01342, "2.50": 0.01319, "2.55": 0.01297, "2.60": 0.01277, "2.65": 0.01258, "2.70": 0.01239, "2.75": 0.01221, "2.80": 0.01204, "2.85": 0.01188 },
    28: { "2.45": 0.01327, "2.50": 0.01304, "2.55": 0.01283, "2.60": 0.01264, "2.65": 0.01244, "2.70": 0.01225, "2.75": 0.01208, "2.80": 0.01191, "2.85": 0.01175 },
    29: { "2.45": 0.01312, "2.50": 0.01290, "2.55": 0.01269, "2.60": 0.01249, "2.65": 0.01230, "2.70": 0.01212, "2.75": 0.01195, "2.80": 0.01178, "2.85": 0.01162 },
    30: { "2.45": 0.01298, "2.50": 0.01276, "2.55": 0.01256, "2.60": 0.01236, "2.65": 0.01217, "2.70": 0.01199, "2.75": 0.01182, "2.80": 0.01165, "2.85": 0.01149 }
};

// نسخة مبسطة من جدول 2: قيم L لبعض القراءات الفعلية [file:22]
const D422_L_151H = {
    1.000: 16.3, 1.005: 15.0, 1.010: 13.7, 1.015: 12.3, 1.020: 11.0,
    1.025: 9.7,  1.030: 8.4
};

const D422_L_152H = {
    0: 16.3, 10: 14.7, 20: 13.0, 30: 11.4, 40: 9.7, 50: 8.1
};

// استيفاء خطي عام بين قيمتين
function linearInterpolate(x, x1, y1, x2, y2) {
    if (x2 === x1) return y1;
    const r = (x - x1) / (x2 - x1);
    return y1 + r * (y2 - y1);
}

// استرجاع a من جدول 1 مع استيفاء حسب Gs [file:22]
function getAFactor(gs) {
    const keys = Object.keys(D422_A_FACTORS).map(parseFloat).sort((a,b)=>a-b);
    if (gs <= keys[0]) return D422_A_FACTORS[keys[0]];
    if (gs >= keys[keys.length-1]) return D422_A_FACTORS[keys[keys.length-1]];
    for (let i = 0; i < keys.length - 1; i++) {
        if (gs >= keys[i] && gs <= keys[i+1]) {
            const g1 = keys[i], g2 = keys[i+1];
            const a1 = D422_A_FACTORS[g1], a2 = D422_A_FACTORS[g2];
            return linearInterpolate(gs, g1, a1, g2, a2);
        }
    }
    return 1.0;
}

// استرجاع K من جدول 3 بالاستيفاء الثنائي (T و Gs) [file:22]
function getK(tempC, gs) {
    const tKeys = Object.keys(D422_K_TABLE).map(Number).sort((a,b)=>a-b);
    const gKeys = Object.keys(D422_K_TABLE[tKeys[0]]).map(parseFloat).sort((a,b)=>a-b);

    const clamp = (v, arr) => Math.min(Math.max(v, arr[0]), arr[arr.length-1]);
    tempC = clamp(tempC, tKeys);
    gs = clamp(gs, gKeys);

    let t1 = tKeys[0], t2 = tKeys[tKeys.length-1];
    for (let i = 0; i < tKeys.length - 1; i++) {
        if (tempC >= tKeys[i] && tempC <= tKeys[i+1]) { t1 = tKeys[i]; t2 = tKeys[i+1]; break; }
    }

    let g1 = gKeys[0], g2 = gKeys[gKeys.length-1];
    for (let i = 0; i < gKeys.length - 1; i++) {
        if (gs >= gKeys[i] && gs <= gKeys[i+1]) { g1 = gKeys[i]; g2 = gKeys[i+1]; break; }
    }

    const k11 = D422_K_TABLE[t1][g1.toFixed(2)];
    const k12 = D422_K_TABLE[t1][g2.toFixed(2)];
    const k21 = D422_K_TABLE[t2][g1.toFixed(2)];
    const k22 = D422_K_TABLE[t2][g2.toFixed(2)];

    const rt = (tempC - t1) / (t2 - t1 || 1);
    const rg = (gs - g1) / (g2 - g1 || 1);

    const kTg1 = k11 + rt * (k21 - k11);
    const kTg2 = k12 + rt * (k22 - k12);

    return kTg1 + rg * (kTg2 - kTg1);
}

// استرجاع L (effective depth) من جدول 2 بشكل مبسط [file:22]
function getEffectiveDepth(reading, hydType) {
    if (hydType === '151H') {
        const keys = Object.keys(D422_L_151H).map(parseFloat).sort((a,b)=>a-b);
        const r = reading;
        if (r <= keys[0]) return D422_L_151H[keys[0]];
        if (r >= keys[keys.length-1]) return D422_L_151H[keys[keys.length-1]];
        for (let i = 0; i < keys.length - 1; i++) {
            if (r >= keys[i] && r <= keys[i+1]) {
                return linearInterpolate(r, keys[i], D422_L_151H[keys[i]], keys[i+1], D422_L_151H[keys[i+1]]);
            }
        }
    } else {
        const keys = Object.keys(D422_L_152H).map(parseFloat).sort((a,b)=>a-b);
        const r = reading;
        if (r <= keys[0]) return D422_L_152H[keys[0]];
        if (r >= keys[keys.length-1]) return D422_L_152H[keys[keys.length-1]];
        for (let i = 0; i < keys.length - 1; i++) {
            if (r >= keys[i] && r <= keys[i+1]) {
                return linearInterpolate(r, keys[i], D422_L_152H[keys[i]], keys[i+1], D422_L_152H[keys[i+1]]);
            }
        }
    }
    return 10; // قيمة احتياطية
}
// D422 Hydrometer State
window.d422Points = window.d422Points || [];
var d422Points = window.d422Points; // shared reference

function resetD422() {
    // مسح حقول الأرقام
    const ids = ['d422Gs','d422Temp','d422PassNo10','d422Wair','d422Hfactor'];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    // مسح جدول القراءات
    for (let i = 1; i <= 7; i++) {
        const t  = document.getElementById(`d422T${i}`);
        const rh = document.getElementById(`d422Rh${i}`);
        if (t)  t.value  = i === 1 ? 2 : i === 2 ? 5 : i === 3 ? 15 : i === 4 ? 30 : i === 5 ? 60 : i === 6 ? 250 : 1440;
        if (rh) rh.value = '';

        ['R','L','K','D','Ps','Pass'].forEach(suffix => {
            const cell = document.getElementById(`d422${suffix}${i}`);
            if (cell) cell.textContent = '';
        });
    }

    d422Points = [];
}

function loadD422Demo() {
    if (typeof demoProject === 'function') demoProject();
    // إعادة التعيين أولاً
    resetD422();

    // إعدادات عامة للمثال
    const typeEl = document.getElementById('d422HydrometerType');
    if (typeEl) typeEl.value = '152H';

    const setVal = (id, v) => {
        const el = document.getElementById(id);
        if (el) el.value = v;
    };

    setVal('d422Gs',        2.65);
    setVal('d422Temp',      20.0);
    setVal('d422PassNo10',  70.0);
    setVal('d422Wair',      50.0);
    setVal('d422Hfactor',   1.000);

    // أزمنة وقراءات Rh كمثال تعليمي
    const times    = [2, 5, 15, 30, 60, 250, 1440];
    const readings = [28.0, 24.5, 20.0, 17.0, 14.0,  8.0,  4.0]; // مثال تقريبي [web:3][web:6]

    for (let i = 0; i < times.length; i++) {
        const row = i + 1;
        const t  = document.getElementById(`d422T${row}`);
        const rh = document.getElementById(`d422Rh${row}`);
        if (t)  t.value  = times[i];
        if (rh) rh.value = readings[i];
    }
}
function calculateD422() {
    const hydTypeEl = document.getElementById('d422HydrometerType');
    const GsEl      = document.getElementById('d422Gs');
    const TempEl    = document.getElementById('d422Temp');
    const WairEl    = document.getElementById('d422Wair');
    const HEl       = document.getElementById('d422Hfactor');
    const Pass10El  = document.getElementById('d422PassNo10');

    if (!hydTypeEl || !GsEl || !TempEl || !WairEl || !HEl || !Pass10El) {
        alert('لم يتم العثور على عناصر إعدادات الهيدروميتر في الصفحة.');
        return;
    }

    const hydType  = hydTypeEl.value;
    const Gs       = parseFloat(GsEl.value)      || 2.65;
    const Tlab     = parseFloat(TempEl.value)    || 20.0;
    const Wair     = parseFloat(WairEl.value)    || 0;
    const H        = parseFloat(HEl.value)       || 1.0;
    const passNo10 = parseFloat(Pass10El.value)  || 100;

    if (!Wair || !passNo10) {
        alert('أدخل W_air و %Passing No.10 أولاً في إعدادات الهيدروميتر.');
        return;
    }

    const Wod = Wair * H;                 // 14.1
    const W   = Wod * 100 / passNo10;     // 14.2
    const G1  = 1.0;

    const aFactor = hydType === '152H' ? getAFactor(Gs) : null; // جدول 1 [file:22]
    const K       = getK(Tlab, Gs);                             // جدول 3 [file:22]

    d422Points = [];

    for (let i = 1; i <= 7; i++) {
        const Tval = parseFloat(document.getElementById(`d422T${i}`).value)  || 0;
        const Rhval = parseFloat(document.getElementById(`d422Rh${i}`).value) || 0;
        if (!Tval || !Rhval) continue;

        const Cc = 0; // composite correction مؤقتاً صفر
        const R  = Rhval + Cc;
        const Rcell = document.getElementById(`d422R${i}`);
        if (Rcell) Rcell.textContent = R.toFixed(3);

        const L  = getEffectiveDepth(R, hydType);
        const Lcell = document.getElementById(`d422L${i}`);
        if (Lcell) Lcell.textContent = L.toFixed(2);

        const Kcell = document.getElementById(`d422K${i}`);
        if (Kcell) Kcell.textContent = K.toFixed(5);

        const D  = K * Math.sqrt(L / Tval); // D = K sqrt(L/T)
        const Dcell = document.getElementById(`d422D${i}`);
        if (Dcell) Dcell.textContent = D.toFixed(4);

        let P; // % الباقي في التعليق
        if (hydType === '151H') {
            const C = (100000 / W) * (Gs / (Gs - G1)); // 14.3 [file:22]
            P = C * (R - G1);
        } else {
            P = (R * aFactor / W) * 100;              // معادلة 152H [file:22]
        }

        if (P < 0) P = 0;
        if (P > 100) P = 100;

        const pass = 100 - P;

        const Pcell    = document.getElementById(`d422Ps${i}`);
        const PassCell = document.getElementById(`d422Pass${i}`);
        if (Pcell)    Pcell.textContent    = P.toFixed(1);
        if (PassCell) PassCell.textContent = pass.toFixed(1);

        d422Points.push({ D, pass });
    }

    // ترتيب النقاط من الأكبر للأصغر لتحضيرها للرسم والدمج
    d422Points.sort((a, b) => b.D - a.D);
    window.d422Points = d422Points;  // sync
    // تحديث المنحنى إذا كانت النتائج موجودة
    if (results && results.unified && results.unified.length > 0) {
        buildCombinedCurve();
        updateGradationChart();
        calculateDValues();
    }
}
        // D6913 State
        window.d422Points = window.d422Points || [];


        // D1557 State
        function toggleD422Glossary() {
  const content = document.getElementById('d422GlossaryContent');
  const icon = document.getElementById('d422GlossaryToggleIcon');
  if (!content || !icon) return;

  const isHidden = content.classList.contains('hidden');
  if (isHidden) {
    content.classList.remove('hidden'); // يظهر الدليل
    icon.textContent = '−';             // علامة ناقص عند الفتح
  } else {
    content.classList.add('hidden');    // يخفي الدليل
    icon.textContent = '+';             // علامة زائد عند الإغلاق
  }
}
// ===== CBR MODULE — ASTM D1883 (11 points, fixed chart, curve correction) =====
