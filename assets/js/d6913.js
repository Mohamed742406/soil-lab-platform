/* ASTM D6913 sieve analysis (gradation) + D6913 report and Excel export */
const SIEVE_LIBRARY = [
            { name: '3 in',   opening: 75 },
            { name: '2 in',   opening: 50 },
            { name: '1.5 in', opening: 37.5 },
            { name: '1 in',   opening: 25 },
            { name: '3/4 in', opening: 19 },
            { name: '3/8 in', opening: 9.5 },
            { name: 'No.4',   opening: 4.75 },
            { name: 'No.10',  opening: 2.0 },
            { name: 'No.20',  opening: 0.85 },
            { name: 'No.40',  opening: 0.425 },
            { name: 'No.60',  opening: 0.25 },
            { name: 'No.100', opening: 0.15 },
            { name: 'No.140', opening: 0.106 },
            { name: 'No.200', opening: 0.075 },
            { name: 'Pan',    opening: 0 }
        ];

        // Default active sieves — excludes No.20, No.60, No.140
        // Stored as set of opening values (numbers)
        let activeSieveOpenings = new Set(
            [75, 50, 37.5, 25, 19, 9.5, 4.75, 2.0, 0.425, 0.15, 0.075, 0]
        );

        // ALL_SIEVES always returns only active sieves sorted descending
        const ALL_SIEVES = new Proxy([], {
            get(target, prop) {
                const arr = SIEVE_LIBRARY.filter(s => activeSieveOpenings.has(s.opening));
                if (prop === 'length') return arr.length;
                if (prop === 'forEach') return arr.forEach.bind(arr);
                if (prop === 'map')     return arr.map.bind(arr);
                if (prop === 'filter')  return arr.filter.bind(arr);
                if (prop === 'find')    return arr.find.bind(arr);
                if (prop === 'some')    return arr.some.bind(arr);
                if (typeof prop === 'string' && !isNaN(prop)) return arr[parseInt(prop)];
                return arr[prop];
            }
        });

        function updateSeparatorDropdowns() {
            // Rebuild both separator dropdowns to only show currently active sieves
            // (excluding Pan=0, No.200=0.075, and sieves coarser than 25mm which are rarely separators)
            const SEPARATOR_CANDIDATES = [
                {value: 19,   label: '3/4 in (19.0 mm)'},
                {value: 9.5,  label: '3/8 in (9.5 mm)'},
                {value: 4.75, label: 'No.4 (4.75 mm) — الافتراضي'},
                {value: 2.0,  label: 'No.10 (2.00 mm)'},
                {value: 0.85, label: 'No.20 (0.85 mm)'},
                {value: 0.425,label: 'No.40 (0.425 mm)'},
                {value: 0.25, label: 'No.60 (0.25 mm)'},
                {value: 0.15, label: 'No.100 (0.15 mm)'},
            ];

            const activeCandidates = SEPARATOR_CANDIDATES.filter(c => activeSieveOpenings.has(c.value));

            const sep1El = document.getElementById('separatorSieve');
            const sep2El = document.getElementById('separator2Sieve');

            if (sep1El) {
                const cur1 = parseFloat(sep1El.value);
                sep1El.innerHTML = activeCandidates.map(c =>
                    `<option value="${c.value}" ${c.value === cur1 ? 'selected' : ''}>${c.label}</option>`
                ).join('');
                // If current value no longer active, reset to first available
                if (!activeSieveOpenings.has(parseFloat(sep1El.value))) {
                    sep1El.value = activeCandidates[0]?.value ?? 4.75;
                }
                currentSeparator = parseFloat(sep1El.value);
                updateSeparatorDisplay();
            }

            if (sep2El) {
                const cur2 = parseFloat(sep2El.value);
                sep2El.innerHTML = activeCandidates.map(c =>
                    `<option value="${c.value}" ${c.value === cur2 ? 'selected' : ''}>${c.label}</option>`
                ).join('');
                if (!activeSieveOpenings.has(parseFloat(sep2El.value))) {
                    sep2El.value = activeCandidates[0]?.value ?? 4.75;
                }
                const sep2Disp = document.getElementById('selectedSeparator2Display');
                if (sep2El && sep2Disp) {
                    const opt = sep2El.options[sep2El.selectedIndex];
                    if (opt) sep2Disp.textContent = opt.text;
                }
            }
        }

        function toggleSieve(opening) {
            if (opening === 0 || opening === 0.075) return; // Pan & No.200 always required
            if (activeSieveOpenings.has(opening)) {
                activeSieveOpenings.delete(opening);
            } else {
                activeSieveOpenings.add(opening);
            }
            renderSieveManager();
            updateSeparatorDropdowns();
            initializeTables();
            buildDoubleTables();
        }

        function renderSieveManager() {
            const container = document.getElementById('sieveManagerChips');
            if (!container) return;
            container.innerHTML = SIEVE_LIBRARY.map(s => {
                if (s.opening === 0) return ''; // skip Pan chip
                const active = activeSieveOpenings.has(s.opening);
                const required = s.opening === 0.075; // No.200 required
                const isActive = active;
                return `<button onclick="toggleSieve(${s.opening})"
                    title="${required ? 'مطلوب دائماً' : (isActive ? 'انقر للحذف' : 'انقر للإضافة')}"
                    class="sieve-chip ${isActive ? 'sieve-chip-active' : 'sieve-chip-inactive'} ${required ? 'sieve-chip-required' : ''}"
                    ${required ? 'disabled' : ''}>
                    ${s.name}
                    <span class="sieve-chip-icon">${required ? '🔒' : (isActive ? '✕' : '+')}</span>
                </button>`;
            }).join('');
        }

        function resetSieves() {
            activeSieveOpenings = new Set([75, 50, 37.5, 25, 19, 9.5, 4.75, 2.0, 0.425, 0.15, 0.075, 0]);
            renderSieveManager();
            updateSeparatorDropdowns();
            initializeTables();
            buildDoubleTables();
        }
// =============================================
// D422 CONSTANTS (a, K, L)
// =============================================

// جدول 1: معامل التصحيح a للهيدروميتر 152H [file:22]
let currentMethod = 'single';
        let currentSeparator = 4.75;
        let currentSeparator2 = 9.5;
        let gradationChart = null;
        let results = { method:'single', SMd:0, CSCF1:0, CSCF2:0, unified:[], final:[], dValues:{}, validation:{ok:true,messages:[]} };
        window.combinedCurve = [];
        function getCoarseSieves() {
            // Includes separator sieve as last (§12.5.1 — CP includes sep sieve)
            return ALL_SIEVES.filter(s => s.opening >= currentSeparator);
        }

        function getFineSieves() {
            // Excludes separator sieve — sep belongs to CP table (§12.5.2)
            return ALL_SIEVES.filter(s => s.opening < currentSeparator);
        }

        function getSeparatorSieve() {
            return ALL_SIEVES.find(s => s.opening === currentSeparator);
        }

        function getSeparatorName() {
            const sep = getSeparatorSieve();
            return sep ? `${sep.name} (${sep.opening} mm)` : 'Unknown';
        }

        function initializeTables() {
            initializeSingleSetTable();
            initializeCompositeTables();
            updateFinalTable();
        }

        function initializeSingleSetTable() {
            const singleBody = document.getElementById('singleSetTableBody');
            singleBody.innerHTML = ALL_SIEVES.map((sieve, idx) => `
                <tr class="${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}">
                    <td class="p-2 text-center border border-gray-300 font-semibold">${sieve.name}</td>
                    <td class="p-2 text-center border border-gray-300 text-gray-600">${sieve.opening}</td>
                    <td class="p-2 text-center border border-gray-300">
                        <input type="number" step="0.01" min="0" id="single_cmrn_${idx}" class="input-field w-full border border-gray-300 rounded px-2 py-1" placeholder="0.00">
                    </td>
                    <td class="p-2 text-center border border-gray-300 result-cell font-bold" id="single_ppn_${idx}">—</td>
                </tr>
            `).join('');
        }

        function initializeCompositeTables() {
            const coarseSieves = getCoarseSieves(); // includes sep sieve as last
            const fineSieves   = getFineSieves();   // < sep only

            const sepName = getSeparatorSieve()?.name || 'No.4';
            document.getElementById('coarserTableTitle').innerHTML = `
                <span class="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span>
                جدول الجزء الخشن — Coarser Portion (3 in → ${sepName} مشمول)
            `;
            document.getElementById('finerTableTitle').innerHTML = `
                <span class="bg-teal-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">4</span>
                جدول العينة الفرعية الناعمة — SubSpecimen (&lt; ${sepName} → No.200)
            `;

            const coarserBody = document.getElementById('coarserTableBody');
            coarserBody.innerHTML = coarseSieves.map((sieve, idx) => {
                const isSeparator = sieve.opening === currentSeparator;
                return `
                <tr class="${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'} ${isSeparator ? 'separator-highlight' : ''}">
                    <td class="p-2 text-center border border-gray-300 font-semibold">
                        ${isSeparator ? '<span class="separator-badge">آخر منخل CP</span>' : ''}${sieve.name}
                    </td>
                    <td class="p-2 text-center border border-gray-300 text-gray-600">${sieve.opening}</td>
                    <td class="p-2 text-center border border-gray-300">
                        <input type="number" step="0.01" min="0" id="coarse_cmrn_${idx}" class="input-field w-full border border-gray-300 rounded px-2 py-1" placeholder="0.00">
                    </td>
                    <td class="p-2 text-center border border-gray-300 result-cell font-bold" id="coarse_ppn_${idx}">—</td>
                </tr>
            `}).join('');

            const finerBody = document.getElementById('finerTableBody');
            finerBody.innerHTML = fineSieves.map((sieve, idx) => `
                <tr class="${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'}">
                    <td class="p-2 text-center border border-gray-300 font-semibold">${sieve.name}</td>
                    <td class="p-2 text-center border border-gray-300 text-gray-600">${sieve.opening}</td>
                    <td class="p-2 text-center border border-gray-300">
                        <input type="number" step="0.01" min="0" id="fine_cmrn_${idx}" class="input-field w-full border border-gray-300 rounded px-2 py-1" placeholder="0.00">
                    </td>
                    <td class="p-2 text-center border border-gray-300 bg-yellow-50 font-semibold" id="fine_fppn_${idx}">—</td>
                    <td class="p-2 text-center border border-gray-300 result-cell font-bold" id="fine_ppn_${idx}">—</td>
                </tr>
            `).join('');

            updateLabelsForSeparator();
        }

       function updateLabelsForSeparator() {
    const sepName = getSeparatorSieve().name;
    document.getElementById('cpMdLabel').textContent =
        `الكتلة الجافة للجزء الخشن (المحتجز على ${sepName})`;
    document.getElementById('fpMmLabel').textContent =
        `الكتلة الرطبة للجزء الناعم (المار من ${sepName})`;
    document.getElementById('cscfDescription').textContent =
        `= % Passing عند ${sepName} من جدول الخشن (بدقة 0.1%)`;
}

// قيم منخلي الفصل تتقرأ من القوائم لحظة رسم الجدول — مش من متغير قديم
function getSeparatorValues() {
    const e1 = document.getElementById('separatorSieve');
    const e2 = document.getElementById('separator2Sieve');
    const v1 = e1 ? parseFloat(e1.value) : NaN;
    const v2 = e2 ? parseFloat(e2.value) : NaN;
    if (!isNaN(v1)) currentSeparator = v1;
    if (!isNaN(v2)) currentSeparator2 = v2;
    return { sep1: isNaN(v1) ? currentSeparator : v1, sep2: isNaN(v2) ? currentSeparator2 : v2 };
}

function updateFinalTable() {
    const SEPV = getSeparatorValues();
    const finalBody = document.getElementById('finalTableBody');
    const displaySieves = ALL_SIEVES.filter(s => s.name !== 'Pan');
    finalBody.innerHTML = displaySieves.map((sieve, idx) => {
        const isSeparator = Math.abs(sieve.opening - SEPV.sep1) < 0.001 ||
                            (currentMethod === 'double' && Math.abs(sieve.opening - SEPV.sep2) < 0.001);
        return `
            <tr class="${idx % 2 === 0 ? 'bg-gray-50' : 'bg-white'} ${isSeparator ? 'separator-highlight' : ''}">
                <td class="p-2 text-center border border-gray-300 font-semibold">
                    ${isSeparator ? '<span class="separator-badge">فصل</span>' : ''}${sieve.name}
                </td>
                <td class="p-2 text-center border border-gray-300 text-gray-600">${sieve.opening}</td>
                <td class="p-2 text-center border border-gray-300 text-blue-700 font-medium" id="final_mr_${idx}">—</td>
                <td class="p-2 text-center border border-gray-300 text-indigo-700 font-medium" id="final_cmr_${idx}">—</td>
                <td class="p-2 text-center border border-gray-300" id="final_ret_${idx}">—</td>
                <td class="p-2 text-center border border-gray-300" id="final_cumret_${idx}">—</td>
                <td class="p-2 text-center border border-gray-300 bg-green-50 font-bold text-green-700" id="final_ppn_${idx}">—</td>
            </tr>
        `;
    }).join('');
}

function initializeGradationChart() {
    // ══════════════════════════════════════════════════════════════
    // D-VALUE LINES PLUGIN — registered globally for Chart.js
    // Draws crosshair lines for D10, D30, D60 on the gradation chart
    // ══════════════════════════════════════════════════════════════
    const dValueLinesPlugin = {
        id: 'dValueLines',
        afterDraw(chart) {
            // Only run on the gradation chart
            if (chart.canvas.id !== 'gradationChart') return;

            const dv = (typeof results !== 'undefined' && results && results.dValues)
                       ? results.dValues : {};

            const ITEMS = [
                { d: dv.D10, pct: 10,  color: '#16a34a', name: 'D₁₀' },
                { d: dv.D30, pct: 30,  color: '#2563eb', name: 'D₃₀' },
                { d: dv.D60, pct: 60,  color: '#dc2626', name: 'D₆₀' }
            ];

            const c     = chart.ctx;
            const xAxis = chart.scales.x;
            const yAxis = chart.scales.y;
            if (!xAxis || !yAxis) return;

            const yBot  = yAxis.getPixelForValue(0);
            const xLeft = xAxis.left;
            const xRight= xAxis.right;

            // roundRect helper
            const rr = (c, x, y, w, h, r) => {
                r = Math.min(r, w/2, h/2);
                c.beginPath();
                c.moveTo(x+r, y);
                c.lineTo(x+w-r, y); c.quadraticCurveTo(x+w, y, x+w, y+r);
                c.lineTo(x+w, y+h-r); c.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
                c.lineTo(x+r, y+h); c.quadraticCurveTo(x, y+h, x, y+h-r);
                c.lineTo(x, y+r); c.quadraticCurveTo(x, y, x+r, y);
                c.closePath();
            };

            c.save();

            ITEMS.forEach(item => {
                if (!item.d || isNaN(item.d) || item.d <= 0) return;
                // Guard: D value must be within chart x-range
                if (item.d < xAxis.min || item.d > xAxis.max) return;

                const cx = xAxis.getPixelForValue(item.d);
                const cy = yAxis.getPixelForValue(item.pct);

                // ── Horizontal dashed line: from left edge → intersection ──
                c.beginPath();
                c.setLineDash([6, 4]);
                c.lineWidth = 1.6;
                c.strokeStyle = item.color;
                c.moveTo(xLeft, cy);
                c.lineTo(cx, cy);
                c.stroke();

                // ── Vertical dashed line: from intersection → x-axis ──────
                c.beginPath();
                c.moveTo(cx, cy);
                c.lineTo(cx, yBot);
                c.stroke();

                c.setLineDash([]);

                // ── Intersection dot ────────────────────────────────────────
                c.beginPath();
                c.arc(cx, cy, 5.5, 0, Math.PI * 2);
                c.fillStyle = item.color;
                c.fill();
                c.lineWidth = 2;
                c.strokeStyle = '#fff';
                c.stroke();

                // ── Y-axis label (left side, at horizontal line height) ─────
                c.font = 'bold 10px Inter, Arial, sans-serif';
                const lyTxt = item.pct + '%';
                const lyW   = c.measureText(lyTxt).width + 8;
                const lyH   = 16;
                const lyX   = xLeft - lyW - 4;
                const lyY   = cy - lyH / 2;
                rr(c, lyX, lyY, lyW, lyH, 3);
                c.fillStyle = item.color;
                c.fill();
                c.fillStyle = '#fff';
                c.fillText(lyTxt, lyX + 4, lyY + 12);

                // ── X-axis label (below x-axis, at vertical line position) ──
                c.font = 'bold 9px Inter, Arial, sans-serif';
                const lxTxt = item.name + ' = ' + item.d.toFixed(4) + ' mm';
                const lxW   = c.measureText(lxTxt).width + 10;
                const lxH   = 15;
                const lxX   = cx - lxW / 2;
                const lxY   = yBot + 5;
                rr(c, lxX, lxY, lxW, lxH, 3);
                c.fillStyle = item.color;
                c.fill();
                c.fillStyle = '#fff';
                c.fillText(lxTxt, lxX + 5, lxY + 11);
            });

            c.restore();
        }
    };
    Chart.register(dValueLinesPlugin);

    // roundRect polyfill for older browsers
    if (!CanvasRenderingContext2D.prototype.roundRect) {
        CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, r) {
            r = Math.min(r, w/2, h/2);
            this.beginPath();
            this.moveTo(x+r, y);
            this.lineTo(x+w-r, y);
            this.quadraticCurveTo(x+w, y, x+w, y+r);
            this.lineTo(x+w, y+h-r);
            this.quadraticCurveTo(x+w, y+h, x+w-r, y+h);
            this.lineTo(x+r, y+h);
            this.quadraticCurveTo(x, y+h, x, y+h-r);
            this.lineTo(x, y+r);
            this.quadraticCurveTo(x, y, x+r, y);
            this.closePath();
        };
    }

    const ctx = document.getElementById('gradationChart').getContext('2d');
    gradationChart = new Chart(ctx, {
        type: 'line',
        data: {
            datasets: [
                // ── Dataset 0: Main gradation curve ──────────────────────
                {
                    label: 'منحنى التدرج المدمج — Combined Gradation Curve (D6913 + D7928)',
                    data: [],
                    borderColor: '#a855f7',
                    backgroundColor: 'rgba(168, 85, 247, 0.08)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3,
                    pointRadius: 5,
                    pointBackgroundColor: '#a855f7',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    order: 10
                },
                // ── Dataset 1: D10 lines (vertical + horizontal) ─────────
                {
                    label: 'D₁₀',
                    data: [],
                    borderColor: '#16a34a',
                    backgroundColor: 'transparent',
                    borderWidth: 1.8,
                    borderDash: [5, 4],
                    pointRadius: 0,
                    fill: false,
                    tension: 0,
                    order: 1
                },
                // ── Dataset 2: D30 lines ──────────────────────────────────
                {
                    label: 'D₃₀',
                    data: [],
                    borderColor: '#2563eb',
                    backgroundColor: 'transparent',
                    borderWidth: 1.8,
                    borderDash: [5, 4],
                    pointRadius: 0,
                    fill: false,
                    tension: 0,
                    order: 1
                },
                // ── Dataset 3: D60 lines ──────────────────────────────────
                {
                    label: 'D₆₀',
                    data: [],
                    borderColor: '#dc2626',
                    backgroundColor: 'transparent',
                    borderWidth: 1.8,
                    borderDash: [5, 4],
                    pointRadius: 0,
                    fill: false,
                    tension: 0,
                    order: 1
                },
                // ── Dataset 4: D-value intersection dots ─────────────────
                {
                    label: '_dots',
                    data: [],
                    borderColor: 'transparent',
                    backgroundColor: ['#16a34a','#2563eb','#dc2626'],
                    pointRadius: 7,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2,
                    pointStyle: 'circle',
                    showLine: false,
                    fill: false,
                    order: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    type: 'logarithmic',
                    position: 'bottom',
                    title: {
                        display: true,
                        text: 'فتحة المنخل / القطر (mm)',
                        font: { size: 14, weight: 'bold' }
                    },
                    min: 0.0005,
                    max: 100,
                    ticks: {
                        callback: v => [
                            0.001, 0.002, 0.005, 0.01, 0.02, 0.05,
                            0.075, 0.1, 0.25, 0.5, 1, 2, 4.75,
                            10, 19, 25, 50, 75
                        ].includes(v) ? v : ''
                    },
                    grid: { color: 'rgba(0,0,0,0.1)' }
                },
                y: {
                    title: {
                        display: true,
                        text: 'النسبة المئوية المارة (%) — Percent Passing',
                        font: { size: 14, weight: 'bold' }
                    },
                    min: 0,
                    max: 100,
                    ticks: { stepSize: 10 },
                    grid: { color: 'rgba(0,0,0,0.1)' }
                }
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        filter: item => item.text !== '_dots',
                        usePointStyle: true
                    }
                },
                tooltip: {
                    filter: item => item.datasetIndex === 0,
                    callbacks: {
                        label: ctx => `Passing: ${ctx.parsed.y.toFixed(2)}%`,
                        title: ctx => `D = ${ctx[0].parsed.x.toFixed(4)} mm`
                    }
                }
            }
        }
    });
}

function readSeparator2() {
    const el = document.getElementById('separator2Sieve');
    const v = el ? parseFloat(el.value) : NaN;
    if (!isNaN(v)) currentSeparator2 = v;
    return currentSeparator2;
}

function onSeparatorChange() {
    const newSeparator = parseFloat(document.getElementById('separatorSieve').value);
    readSeparator2();
    if (newSeparator !== currentSeparator) {
        clearCompositeData();
        currentSeparator = newSeparator;
        initializeCompositeTables();
        updateFinalTable();
        updateSeparatorDisplay();
        results = { coarser: [], finer: [], final: [], CSCF: 0, SMd: 0 };

        if (gradationChart) {
            if (gradationChart.data.datasets[0]) {
                gradationChart.data.datasets[0].data = [];
            }
            gradationChart.update();
        }
    }
    // Always rebuild double tables when either separator changes
    buildDoubleTables();
    // ...and always repaint the final table: changing only the 2nd separator must move the badge too
    updateFinalTable();
    // Update 2nd separator display
    const sep2El = document.getElementById('separator2Sieve');
    const sep2Disp = document.getElementById('selectedSeparator2Display');
    if (sep2El && sep2Disp) {
        const sep2Opt = sep2El.options[sep2El.selectedIndex];
        if (sep2Opt) sep2Disp.textContent = sep2Opt.text;
    }
}

function clearCompositeData() {
    document.querySelectorAll('[id^="coarse_cmrn_"], [id^="fine_cmrn_"]').forEach(i => i.value = '');
    ['comp_CPMd', 'comp_FPMm', 'comp_wfp', 'comp_SubSMd', 'comp_FPMd', 'comp_SMd']
        .forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    document.getElementById('cscfDisplay').textContent = '—';
    document.querySelectorAll('[id^="coarse_ppn_"], [id^="fine_fppn_"], [id^="fine_ppn_"]')
        .forEach(c => c.textContent = '—');
    document.getElementById('separatorWarning').classList.add('hidden');
}

function updateSeparatorDisplay() {
    document.getElementById('selectedSeparatorDisplay').textContent = getSeparatorName();
}

function toggleMethod() {
    currentMethod = document.querySelector('input[name="method"]:checked').value;
    const isDouble = currentMethod === 'double';
    const isComposite = currentMethod === 'composite' || isDouble;

    document.getElementById('singleSetSection')
        .classList.toggle('hidden', currentMethod !== 'single');
    document.getElementById('compositeSection')
        .classList.toggle('hidden', !isComposite);
    document.getElementById('doubleSection')
        .classList.toggle('hidden', !isDouble);
    document.getElementById('separatorSelection')
        .classList.toggle('hidden', false);
    document.getElementById('separator2Selection')
        .classList.toggle('hidden', !isDouble);

    // SubS (finer) table only shown for Single Separation, not Double
    const finerSection = document.getElementById('finerTableSection');
    if (finerSection) finerSection.classList.toggle('hidden', isDouble);

    // Update composite section labels for double mode
    const coarserTitle = document.getElementById('coarserTableTitle');
    if (coarserTitle) coarserTitle.innerHTML = isDouble
        ? '<span class="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span> جدول الجزء الخشن الأول (1st CP) — 1st Coarser Portion'
        : '<span class="bg-blue-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">3</span> جدول الجزء الخشن (CP) — Coarser Portion (3 in → No.4)';
    const finerTitle = document.getElementById('finerTableTitle');
    if (finerTitle) finerTitle.innerHTML = isDouble
        ? '<span class="bg-teal-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">3b</span> 1st SubSpecimen — العينة الفرعية الأولى'
        : '<span class="bg-teal-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm">4</span> جدول الجزء الناعم (SubS) — Finer Subspecimen (No.4 → No.200)';

    buildDoubleTables();
    updateFinalTable();
}

// Helper: returns active sieves only (respects sieve manager toggles)
function getSieveList() {
    const full = [
        {id:'s75',   label:'3 in',    mm:75},
        {id:'s50',   label:'2 in',    mm:50},
        {id:'s375',  label:'1.5 in',  mm:37.5},
        {id:'s25',   label:'1 in',    mm:25},
        {id:'s19',   label:'3/4 in',  mm:19},
        {id:'s95',   label:'3/8 in',  mm:9.5},
        {id:'s475',  label:'No.4',    mm:4.75},
        {id:'s2',    label:'No.10',   mm:2.0},
        {id:'s085',  label:'No.20',   mm:0.85},
        {id:'s0425', label:'No.40',   mm:0.425},
        {id:'s025',  label:'No.60',   mm:0.25},
        {id:'s015',  label:'No.100',  mm:0.15},
        {id:'s0106', label:'No.140',  mm:0.106},
        {id:'s0075', label:'No.200',  mm:0.075}
    ];
    return full.filter(s => activeSieveOpenings.has(s.mm));
}


function buildDoubleTables() {
    if (currentMethod !== 'double') return;
    const sep1 = parseFloat(document.getElementById('separatorSieve').value) || 4.75;
    const sep2 = parseFloat(document.getElementById('separator2Sieve').value) || 2.0;
    currentSeparator2 = sep2;
    const allSieves = getSieveList();

    // 2nd Coarser: from sep1 down to sep2
    const c2Sieves = allSieves.filter(s => s.mm <= sep1 && s.mm >= sep2);
    const c2Body = document.getElementById('coarser2TableBody');
    if (c2Body) {
        c2Body.innerHTML = c2Sieves.map(s => `<tr>
            <td class="p-2 text-center border border-gray-300 font-medium">${s.label}</td>
            <td class="p-2 text-center border border-gray-300">${s.mm}</td>
            <td class="p-2 border border-gray-300">
                <input type="number" id="d_c2_${s.id}_cmr" step="0.01" min="0"
                    class="input-field w-full border border-gray-300 rounded px-2 py-1 text-center"
                    placeholder="0.00" oninput="calculateDouble()">
            </td>
            <td class="p-2 text-center border border-gray-300 font-bold text-green-700" id="d_c2_${s.id}_pp">—</td>
        </tr>`).join('');
    }

    // 2nd Finer: from sep2 down to No.200
    const f2Sieves = allSieves.filter(s => s.mm <= sep2);
    const f2Body = document.getElementById('finer2TableBody');
    if (f2Body) {
        f2Body.innerHTML = f2Sieves.map(s => `<tr>
            <td class="p-2 text-center border border-gray-300 font-medium">${s.label}</td>
            <td class="p-2 text-center border border-gray-300">${s.mm}</td>
            <td class="p-2 border border-gray-300">
                <input type="number" id="d_f2_${s.id}_cmr" step="0.01" min="0"
                    class="input-field w-full border border-gray-300 rounded px-2 py-1 text-center"
                    placeholder="0.00" oninput="calculateDouble()">
            </td>
            <td class="p-2 text-center border border-gray-300 text-yellow-700 font-semibold" id="d_f2_${s.id}_fpp">—</td>
            <td class="p-2 text-center border border-gray-300 font-bold text-green-700" id="d_f2_${s.id}_pp">—</td>
        </tr>`).join('');
    }
}

function calculateDouble() {
    if (currentMethod !== 'double') return;
    const sep1 = parseFloat(document.getElementById('separatorSieve').value) || 4.75;
    const sep2 = parseFloat(document.getElementById('separator2Sieve').value) || 2.0;
    const allSieves = getSieveList();

    // Get 1stCSCF from composite section (already computed)
    const cscfEl = document.getElementById('cscfDisplay');
    const cscf1 = cscfEl ? (parseFloat(cscfEl.textContent) || 0) / 100 : 0;

    // 2nd Coarser: §12.6.2.1
    const c2Sieves = allSieves.filter(s => s.mm <= sep1 && s.mm >= sep2);
    const subSMd = parseFloat(document.getElementById('comp_SubSMd').value) || 0; // 1stSubS,Md
    const c2Md = parseFloat(document.getElementById('d_2ndCPMd').value) || 0;
    const c2wMd = parseFloat(document.getElementById('d_2ndCPwMd').value) || 0;
    const pan2El = document.getElementById('d_c2_pan_cmr');
    const pan2 = pan2El ? parseFloat(pan2El.value) || 0 : 0;

    let cscf2 = 0;
    c2Sieves.forEach(s => {
        const cmrEl = document.getElementById('d_c2_' + s.id + '_cmr');
        const ppEl  = document.getElementById('d_c2_' + s.id + '_pp');
        if (!cmrEl || !ppEl) return;
        const cmr = parseFloat(cmrEl.value) || 0;
        // §12.6.2.1: 2ndCP,PPN = 1stCSCF × (1 - 2ndCP,FCMRN / 1stSubS,Md) × 100
        const pp = subSMd > 0 ? cscf1 * (1 - cmr / subSMd) * 100 : null;
        ppEl.textContent = pp !== null ? pp.toFixed(1) + '%' : '—';
        // 2ndCSCF = % passing the 2nd sep sieve (last in coarser set)
        if (Math.abs(s.mm - sep2) < 0.01) cscf2 = pp !== null ? pp / 100 : 0;
    });

    // Display 2ndCSCF
    const cscf2El = document.getElementById('d_2ndCSCF_display');
    if (cscf2El) cscf2El.textContent = cscf2 > 0 ? (cscf2 * 100).toFixed(1) + '%' : '—';

    // 2nd Loss §12.6.2.3: 2ndCPL = 100 × ((2ndCP,Md - 2ndCPw,Md) + pan) / 1stSubS,Md
    const cpl2 = subSMd > 0 && c2Md > 0
        ? 100 * ((c2Md - c2wMd) + pan2) / subSMd : null;
    const cpl2El = document.getElementById('d_2ndCPL_display');
    if (cpl2El) {
        if (cpl2 !== null) {
            const ok = cpl2 <= 0.5;
            cpl2El.textContent = cpl2.toFixed(2) + '%';
            cpl2El.className = 'font-bold text-lg text-center py-2 ' + (ok ? 'text-green-700' : 'text-red-600');
            if (!ok) cpl2El.textContent += ' ⚠️ يتجاوز 0.5%';
        } else cpl2El.textContent = '—';
    }

    // 2nd Subspecimen: §12.6.3.1 — 2ndSubS,PPN = 2ndCSCF × (1 - 2ndSubS,FCMRN / 2ndSubS,Md)
    const subS2Md = parseFloat(document.getElementById('d_2ndSubSMd').value) || 0;
    const f2Sieves = allSieves.filter(s => s.mm <= sep2);
    f2Sieves.forEach(s => {
        const cmrEl = document.getElementById('d_f2_' + s.id + '_cmr');
        const fppEl = document.getElementById('d_f2_' + s.id + '_fpp');
        const ppEl  = document.getElementById('d_f2_' + s.id + '_pp');
        if (!cmrEl || !ppEl) return;
        const cmr = parseFloat(cmrEl.value) || 0;
        const fpp = subS2Md > 0 ? (1 - cmr / subS2Md) : null;
        const pp  = fpp !== null && cscf2 > 0 ? cscf2 * fpp * 100 : null;
        if (fppEl) fppEl.textContent = fpp !== null ? (fpp * 100).toFixed(1) + '%' : '—';
        ppEl.textContent = pp !== null ? pp.toFixed(1) + '%' : '—';
    });

    updateFinalTable();
}

function updateUnitLabels() {
    const unit = document.getElementById('massUnit').value;
    document.querySelectorAll('.unit-label').forEach(el => el.textContent = unit);
}

function convertToGrams(value) {
    const unit = document.getElementById('massUnit').value;
    return unit === 'kg' ? value * 1000 : value;
}

function validateInputs() {
    const messages = [];
    let isValid = true;

    document.querySelectorAll('.input-error, .input-warning')
        .forEach(el => el.classList.remove('input-error', 'input-warning'));

    if (currentMethod === 'single') {
        const sMd = parseFloat(document.getElementById('single_SMd').value) || 0;
        if (sMd <= 0) {
            messages.push({
                type: 'error',
                text: 'يجب إدخال كتلة العينة الجافة S,Md بقيمة موجبة'
            });
            document.getElementById('single_SMd').classList.add('input-error');
            isValid = false;
        }
    } else {
        const cpMd   = parseFloat(document.getElementById('comp_CPMd').value) || 0;
        const fpMm   = parseFloat(document.getElementById('comp_FPMm').value) || 0;
        const subsMd = parseFloat(document.getElementById('comp_SubSMd').value) || 0;

        if (cpMd <= 0) {
            messages.push({ type: 'error', text: 'يجب إدخال CP,Md بقيمة موجبة' });
            isValid = false;
        }
        if (fpMm <= 0) {
            messages.push({ type: 'error', text: 'يجب إدخال FP,Mm بقيمة موجبة' });
            isValid = false;
        }
        if (subsMd <= 0) {
            messages.push({ type: 'error', text: 'يجب إدخال SubS,Md بقيمة موجبة' });
            isValid = false;
        }
    }

    document.getElementById('validationMessages').innerHTML = messages.map(m =>
        `<div class="validation-msg ${m.type === 'error' ? 'validation-error' : 'validation-warning'}">
            ${m.type === 'error' ? '❌' : '⚠️'} ${m.text}
        </div>`
    ).join('');

    return isValid;
}
        // ═══════════════════════════════════════════════════════════════
        // CALCULATION ENGINE — ASTM D6913/D6913M-17
        // Pure functions → unified state → UI rendering (one-way flow)
        // ═══════════════════════════════════════════════════════════════

        // ── §12.3 Single Sieve-Set ────────────────────────────────────────
        function calculateSingleSieveGradation() {
            const sMd = convertToGrams(parseFloat(document.getElementById('single_SMd').value) || 0);
            if (sMd <= 0) return null;

            const sieves = ALL_SIEVES.filter(s => s.name !== 'Pan');
            const rows = [];
            let prevCMR = 0;

            sieves.forEach((sieve, idx) => {
                const cmr = convertToGrams(parseFloat(document.getElementById(`single_cmrn_${idx}`)?.value) || 0);
                const mr  = Math.max(0, cmr - prevCMR);
                prevCMR   = cmr;
                const retPct    = sMd > 0 ? (mr  / sMd) * 100 : 0;
                const cumRetPct = sMd > 0 ? (cmr / sMd) * 100 : 0;
                const passPct   = Math.max(0, 100 - cumRetPct);
                // Update input table cell
                const ppEl = document.getElementById(`single_ppn_${idx}`);
                if (ppEl) ppEl.textContent = `${Math.round(passPct)}%`;
                rows.push({ sieve: sieve.name, opening: sieve.opening, MR: mr, CMR: cmr, retPct, cumRetPct, passPct, source: 'single' });
            });

            return { SMd: sMd, CSCF1: 0, CSCF2: 0, unified: rows };
        }

        // ── §12.5 Composite — Single Separation ──────────────────────────
        function calculateCompositeSingleSeparation() {
            const cpMd   = convertToGrams(parseFloat(document.getElementById('comp_CPMd')?.value)   || 0);
            const fpMm   = convertToGrams(parseFloat(document.getElementById('comp_FPMm')?.value)   || 0);
            const wfp    = parseFloat(document.getElementById('comp_wfp')?.value)   || 0;
            const subsMd = convertToGrams(parseFloat(document.getElementById('comp_SubSMd')?.value) || 0);
            if (cpMd <= 0 || fpMm <= 0 || subsMd <= 0) return null;

            const fpMd = fpMm / (1 + wfp / 100);   // §12.4
            const sMd  = cpMd + fpMd;               // §12.4

            document.getElementById('comp_FPMd').value = fpMd.toFixed(2);
            document.getElementById('comp_SMd').value  = sMd.toFixed(2);

            const coarseSieves = getCoarseSieves();   // ≥ sep1
            const fineSieves   = getFineSieves();     // ≤ sep1

            // ── Coarser Portion ──────────────────────────────────────────
            let cscf1 = 0;
            let prevCMR_c = 0;
            const coarseRows = [];
            coarseSieves.forEach((sieve, idx) => {
                const cmr = convertToGrams(parseFloat(document.getElementById(`coarse_cmrn_${idx}`)?.value) || 0);
                const mr  = Math.max(0, cmr - prevCMR_c);
                prevCMR_c = cmr;
                // §12.5.1.1: CP,PPN = 100 × (1 − CP,CMRN / S,Md)
                const passPct   = Math.max(0, Math.min(100, 100 * (1 - cmr / sMd)));
                const cumRetPct = 100 - passPct;
                const retPct    = sMd > 0 ? (mr / sMd) * 100 : 0;
                if (sieve.opening === currentSeparator) cscf1 = passPct;
                const ppEl = document.getElementById(`coarse_ppn_${idx}`);
                if (ppEl) ppEl.textContent = `${Math.round(passPct)}%`;
                coarseRows.push({ sieve: sieve.name, opening: sieve.opening, MR: mr, CMR: cmr, retPct, cumRetPct, passPct, source: 'CP' });
            });

            // §12.5.1.2 CSCF
            document.getElementById('cscfDisplay').textContent = `${cscf1.toFixed(1)}%`;

            // ── Finer SubSpecimen ─────────────────────────────────────────
            let prevFCMR = 0;
            const fineRows = [];
            fineSieves.forEach((sieve, idx) => {
                // fineSieves already excludes separator sieve (opening < sep)
                const fcmr = convertToGrams(parseFloat(document.getElementById(`fine_cmrn_${idx}`)?.value) || 0);
                const fmr  = Math.max(0, fcmr - prevFCMR);
                prevFCMR   = fcmr;
                // §12.5.2.1: SubS,PPN = CSCF × (1 − SubS,FCMRN / SubS,Md)
                const fppFrac = subsMd > 0 ? Math.max(0, Math.min(1, 1 - fcmr / subsMd)) : 0;
                const passPct = Math.max(0, Math.min(100, (cscf1 / 100) * fppFrac * 100));
                // Equivalent mass on this sieve if full specimen sieved:
                // MR_equiv = (fmr / subsMd) × fpMd  [scale subspecimen mass to full finer portion]
                const MR_equiv = subsMd > 0 ? (fmr / subsMd) * fpMd : 0;
                const retPct   = sMd > 0 ? (MR_equiv / sMd) * 100 : 0;
                const cumRetPct = 100 - passPct;
                const fppEl = document.getElementById(`fine_fppn_${idx}`);
                const ppEl  = document.getElementById(`fine_ppn_${idx}`);
                if (fppEl) fppEl.textContent = `${(fppFrac * 100).toFixed(1)}%`;
                if (ppEl)  ppEl.textContent  = `${Math.round(passPct)}%`;
                if (sieve.name !== 'Pan') {
                    fineRows.push({ sieve: sieve.name, opening: sieve.opening, MR: MR_equiv, CMR: 0, retPct, cumRetPct, passPct, source: 'SubS' });
                }
            });

            // ── Merge & compute final CMR ─────────────────────────────────
            const merged = buildFinalUnifiedGradation([...coarseRows, ...fineRows], sMd, currentSeparator, null);
            return { SMd: sMd, CSCF1: cscf1, CSCF2: 0, unified: merged };
        }

        // ── §12.6 Composite — Double Separation ──────────────────────────
        function calculateCompositeDoubleSeparation() {
            // First run single-separation to get 1st CP + 1st SubS + CSCF1
            const base = calculateCompositeSingleSeparation();
            if (!base) return null;

            const sep1 = currentSeparator;
            const sep2 = parseFloat(document.getElementById('separator2Sieve')?.value) || 2.0;
            const cscf1 = base.CSCF1 / 100;    // as fraction
            const subS1Md = convertToGrams(parseFloat(document.getElementById('comp_SubSMd')?.value) || 0);
            const sub2Md  = convertToGrams(parseFloat(document.getElementById('d_2ndSubSMd')?.value) || 0);

            if (sub2Md <= 0) return base; // fallback if 2nd data missing

            // ── 2nd Coarser Portion (§12.6.2.1) ──────────────────────────
            const allSieves = getSieveList();
            const c2Sieves  = allSieves.filter(s => s.mm < sep1 && s.mm >= sep2);
            let cscf2 = 0;
            let prevFCMR_c2 = 0;
            const c2Rows = [];
            c2Sieves.forEach(s => {
                const el  = document.getElementById('d_c2_' + s.id + '_cmr');
                const fcmr = el ? (convertToGrams(parseFloat(el.value) || 0)) : 0;
                const fmr  = Math.max(0, fcmr - prevFCMR_c2);
                prevFCMR_c2 = fcmr;
                // §12.6.2.1: 2ndCP,PPN = CSCF1 × (1 − 2ndCP,FCMRN / 1stSubS,Md)
                const passPct = subS1Md > 0 ? Math.max(0, Math.min(100, cscf1 * (1 - fcmr / subS1Md) * 100)) : 0;
                if (Math.abs(s.mm - sep2) < 0.001) cscf2 = passPct / 100;
                const ppEl = document.getElementById('d_c2_' + s.id + '_pp');
                if (ppEl) ppEl.textContent = `${Math.round(passPct)}%`;
                const MR_equiv = subS1Md > 0 ? (fmr / subS1Md) * (base.SMd * cscf1) : 0;
                c2Rows.push({ sieve: s.label, opening: s.mm, MR: MR_equiv, CMR: 0, retPct: 0, cumRetPct: 0, passPct, source: '2ndCP' });
            });

            // §12.6.2.2 2ndCSCF
            const cscf2El = document.getElementById('d_2ndCSCF_display');
            if (cscf2El) cscf2El.textContent = `${(cscf2 * 100).toFixed(1)}%`;

            // ── 2nd SubSpecimen (§12.6.3.1) ──────────────────────────────
            const f2Sieves = allSieves.filter(s => s.mm < sep2);
            let prevFCMR_f2 = 0;
            const f2Rows = [];
            f2Sieves.forEach(s => {
                const el   = document.getElementById('d_f2_' + s.id + '_cmr');
                const fcmr = el ? (convertToGrams(parseFloat(el.value) || 0)) : 0;
                const fmr  = Math.max(0, fcmr - prevFCMR_f2);
                prevFCMR_f2 = fcmr;
                const fppFrac = sub2Md > 0 ? Math.max(0, Math.min(1, 1 - fcmr / sub2Md)) : 0;
                // §12.6.3.1: 2ndSubS,PPN = 2ndCSCF × fppFrac
                const passPct = Math.max(0, Math.min(100, cscf2 * fppFrac * 100));
                const MR_equiv = sub2Md > 0 ? (fmr / sub2Md) * (base.SMd * cscf2) : 0;
                const fppEl = document.getElementById('d_f2_' + s.id + '_fpp');
                const ppEl  = document.getElementById('d_f2_' + s.id + '_pp');
                if (fppEl) fppEl.textContent = `${(fppFrac * 100).toFixed(1)}%`;
                if (ppEl)  ppEl.textContent  = `${Math.round(passPct)}%`;
                if (s.mm > 0) {
                    f2Rows.push({ sieve: s.label, opening: s.mm, MR: MR_equiv, CMR: 0, retPct: 0, cumRetPct: 0, passPct, source: '2ndSubS' });
                }
            });

            // ── Merge all: 1st CP (coarse > sep1) + 2nd CP + 2nd SubS ────
            const cp1Rows = base.unified.filter(r => r.opening >= sep1);
            const merged = buildFinalUnifiedGradation([...cp1Rows, ...c2Rows, ...f2Rows], base.SMd, sep1, sep2);
            return { SMd: base.SMd, CSCF1: base.CSCF1, CSCF2: cscf2 * 100, unified: merged };
        }

        // ── Build unified gradation — recomputes CMR/MR from passPct × S,Md ──
        // This gives the equivalent masses AS IF the full specimen was sieved.
        // sep1/sep2: at separator sieves, CP source wins over SubS (§12.5.2.3)
        function buildFinalUnifiedGradation(rows, sMd, sep1, sep2) {
            // Sort descending by opening (largest sieve first)
            const sorted = [...rows]
                .filter(r => r.opening > 0)
                .sort((a, b) => b.opening - a.opening);

            // Deduplicate: at separator openings, CP always wins (§12.5.2.3)
            const deduped = [];
            const seen = new Map();
            sorted.forEach(r => {
                const key = r.opening.toFixed(4);
                if (!seen.has(key)) {
                    seen.set(key, r); deduped.push(r);
                } else {
                    const existing = seen.get(key);
                    // CP or 2ndCP overwrites SubS/2ndSubS at separator
                    const rIsCP = r.source === 'CP' || r.source === '2ndCP';
                    const exIsFine = existing.source === 'SubS' || existing.source === '2ndSubS';
                    if (rIsCP && exIsFine) {
                        const idx = deduped.indexOf(existing);
                        deduped[idx] = r;
                        seen.set(key, r);
                    }
                }
            });

            // Recompute MR and CMR from passPct using actual S,Md
            // MR_i  = (PP_{i-1} − PP_i) / 100 × S,Md   [equivalent mass retained on sieve i]
            // CMR_i = (100 − PP_i) / 100 × S,Md         [cumulative mass retained through sieve i]
            let prevPP = 100;
            return deduped.map(r => {
                const retPct    = Math.max(0, prevPP - r.passPct);
                const cumRetPct = Math.max(0, 100 - r.passPct);
                const MR  = (retPct / 100) * sMd;
                const CMR = (cumRetPct / 100) * sMd;
                prevPP = r.passPct;
                return { ...r, MR, CMR, retPct, cumRetPct };
            });
        }

        // ── Validation ────────────────────────────────────────────────────
        function validateGradation(unified, sMd) {
            const msgs = [];
            let ok = true;

            // All retained non-negative
            unified.forEach(r => {
                if (r.MR < -0.1) { msgs.push(`⚠️ كتلة محتجزة سالبة على منخل ${r.sieve}`); ok = false; }
            });

            // Passing % decreases monotonically
            let prevPP = 100;
            unified.forEach(r => {
                if (r.passPct > prevPP + 0.5) {
                    msgs.push(`⚠️ % المار يزيد عند منخل ${r.sieve} (${r.passPct.toFixed(1)}% > ${prevPP.toFixed(1)}%)`);
                }
                prevPP = r.passPct;
            });

            // Last sieve % passing should be close to 0 (allows 5% fines passing No.200)
            if (unified.length > 0) {
                const last = unified[unified.length - 1];
                if (last.passPct > 50) {
                    msgs.push(`ℹ️ نسبة المار عند ${last.sieve}: ${last.passPct.toFixed(1)}% — تأكد من صحة البيانات`);
                }
            }

            return { ok, messages: msgs };
        }


        // ── D6913-17 spec checks (warnings only; results are not changed) ──
        // Table 2 (min. dry mass, Method A), Table 3 (overloading), Eq. 5 (CP loss <= 0.5 %)
        const D6913_T2 = [
            { mm: 0.425, lbl: 'No.40', A: 50 }, { mm: 2, lbl: 'No.10', A: 50 }, { mm: 4.75, lbl: 'No.4', A: 75 },
            { mm: 9.5, lbl: '3/8"', A: 165 }, { mm: 19, lbl: '3/4"', A: 1300 }, { mm: 25, lbl: '1"', A: 3000 },
            { mm: 37.5, lbl: '1.5"', A: 10000 }, { mm: 50, lbl: '2"', A: 25000 }, { mm: 75, lbl: '3"', A: 70000 }
        ];
        const D6913_LADDER = [0.425, 2, 4.75, 9.5, 19, 25, 37.5, 50, 63, 75];
        // Table 3: max mass retained, g, on 200 mm / 305 mm / 370x580 mm sieve
        const D6913_T3 = {
            75: [2700, 6100, 18000], 50: [2000, 4500, 13000], 37.5: [1500, 3400, 10000], 25: [1100, 2500, 7000],
            19: [900, 2000, 6000], 9.5: [550, 1200, 3600], 4.75: [325, 730, 2000], 2: [180, 410, 1000],
            0.85: [115, 260, 800], 0.425: [75, 170, 500], 0.25: [60, 140, 400], 0.15: [40, 90, 300],
            0.106: [30, 70, 200], 0.075: [20, 50, 100]
        };
        function d6913SpecChecks(calcResult) {
            const out = [];
            try {
                const sMd = calcResult.SMd;
                const rows = calcResult.unified || [];
                const fmt = g => g >= 1000 ? (g / 1000).toFixed(2) + ' كجم' : g.toFixed(1) + ' جم';
                // --- Table 2: minimum dry mass for the largest particle size ---
                const sorted = [...rows].filter(r => r.opening > 0).sort((a, b) => b.opening - a.opening);
                const first = sorted.find(r => r.cumRetPct > 1e-6);
                if (first && sMd > 0) {
                    let idx = D6913_LADDER.findIndex(v => v >= first.opening - 1e-9);
                    if (idx < 0) idx = D6913_LADDER.length - 1;
                    let why = `أكبر منخل محجوز عليه مادة: ${first.sieve} (${first.cumRetPct.toFixed(1)}%)`;
                    if (first.cumRetPct > 1 && idx + 1 < D6913_LADDER.length) {
                        idx += 1;
                        why += ' — أكتر من 1% فالمقاس الأقصى هو المنخل الأكبر منه';
                    }
                    const effMm = D6913_LADDER[idx];
                    const t2 = D6913_T2.find(r => r.mm >= effMm - 1e-9) || D6913_T2[D6913_T2.length - 1];
                    if (sMd + 1e-9 < t2.A) {
                        out.push(`⚠️ وزن العينة أقل من الحد الأدنى في D6913 Table 2 (Method A): ${why}. المطلوب لمقاس ${t2.lbl} = ${fmt(t2.A)} والفعلي = ${fmt(sMd)}. سجّلها undersized في الداتا شيت.`);
                    }
                }
                // --- Table 3: overloading, from the physical masses entered ---
                const di = parseInt((document.getElementById('sieveDiameter') || {}).value || '0', 10);
                const diName = ['200 مم', '305 مم', '370×580 مم'][di] || '200 مم';
                const chk = (list, prefix, label) => {
                    let prev = 0;
                    list.forEach((sv, idx) => {
                        const el = document.getElementById(prefix + idx);
                        if (!el || String(el.value).trim() === '') return;
                        const cmr = convertToGrams(parseFloat(el.value) || 0);
                        const mr = cmr - prev; prev = cmr;
                        const key = Object.keys(D6913_T3).find(k => Math.abs(parseFloat(k) - sv.opening) < 0.001);
                        if (key === undefined) return;
                        const lim = D6913_T3[key][di];
                        if (mr > lim + 1e-9) out.push(`⚠️ تحميل زيادة على منخل ${sv.name} (${label}): المحجوز ${mr.toFixed(1)} جم أكبر من الحد ${lim} جم لمنخل ${diName} (D6913 Table 3). انخل على دفعات.`);
                    });
                };
                if (currentMethod === 'single') {
                    chk(ALL_SIEVES.filter(s => s.name !== 'Pan'), 'single_cmrn_', 'العينة');
                } else {
                    chk(getCoarseSieves(), 'coarse_cmrn_', 'الجزء الخشن');
                    chk(getFineSieves().filter(s => s.opening > 0), 'fine_cmrn_', 'العينة الجزئية');
                }
                // --- Eq. 5: coarser portion loss (washing + dry sieving) ---
                if (currentMethod !== 'single') {
                    const cpwEl = document.getElementById('d6913_cpw_Md');
                    const panEl = document.getElementById('d6913_cp_pan');
                    if (cpwEl && String(cpwEl.value).trim() !== '') {
                        const cpMd = convertToGrams(parseFloat(document.getElementById('comp_CPMd').value) || 0);
                        const cpw = convertToGrams(parseFloat(cpwEl.value) || 0);
                        const pan = convertToGrams(parseFloat(panEl.value) || 0);
                        const cpl = sMd > 0 ? 100 * ((cpMd - cpw) + pan) / sMd : NaN;
                        if (!isNaN(cpl)) {
                            if (cpl > 0.5) out.push(`❌ فقد الجزء الخشن أثناء الغسيل والنخل (معادلة 5) = ${cpl.toFixed(2)}% — أكبر من 0.5% فالنخل غير مطابق لـ D6913 (إلا لو مياه الغسيل اتضافت للجزء الناعم). سجّل ده في الداتا شيت.`);
                            else out.push(`ℹ️ فقد الجزء الخشن (معادلة 5) = ${cpl.toFixed(2)}% — في الحد (0.5% أو أقل) ✅`);
                        }
                    }
                }
                // --- 2% limit on the separating sieve in the finer set (Eq. 7, 11, 13) and 2nd coarser portion loss (Eq. 10) ---
                const gnum = id => { const el = document.getElementById(id); return (el && String(el.value).trim() !== '') ? convertToGrams(parseFloat(el.value) || 0) : null; };
                if (currentMethod !== 'single') {
                    const sub1 = gnum('comp_SubSMd');
                    const sf = gnum('d6913_sub_first');
                    if (sf !== null && sub1 > 0) {
                        const v = 100 * sf / sub1;
                        if (v > 2) out.push(`❌ المحجوز على المنخل الفاصل في مجموعة المناخل الناعمة (معادلة 7) = ${v.toFixed(2)}% من وزن العينة الجزئية — أكبر من 2% (D6913 12.5.2.2). أعد الفصل أو اعمل نخل مزدوج.`);
                        else if (v > 0) out.push(`ℹ️ المحجوز على المنخل الفاصل في المجموعة الناعمة = ${v.toFixed(2)}% (حد 2%) ✅ — في الحالة دي القيمة المعتمدة للنسبة المارة من المنخل الفاصل هي قيمة المجموعة الخشنة (12.5.2.3).`);
                    }
                    if (currentMethod === 'double') {
                        const c2f = gnum('d6913_c2_first');
                        if (c2f !== null && sub1 > 0) {
                            const v = 100 * c2f / sub1;
                            if (v > 2) out.push(`❌ المحجوز على أول منخل في مجموعة الجزء الخشن الثاني (معادلة 11) = ${v.toFixed(2)}% — أكبر من 2% (D6913 12.6.2.4).`);
                        }
                        const sub2 = gnum('d_2ndSubSMd'), f2f = gnum('d6913_f2_first');
                        if (f2f !== null && sub2 > 0) {
                            const v = 100 * f2f / sub2;
                            if (v > 2) out.push(`❌ المحجوز على أول منخل في مجموعة العينة الجزئية الثانية (معادلة 13) = ${v.toFixed(2)}% — أكبر من 2% (D6913 12.6.3.2).`);
                        }
                        // Eq. 10: 2nd coarser portion loss, relative to the 1st subspecimen mass
                        const c2Md = gnum('d_2ndCPMd'), c2w = gnum('d_2ndCPwMd'), pan2 = gnum('d_c2_pan_cmr');
                        if (c2Md !== null && c2w !== null && sub1 > 0) {
                            const l = 100 * ((c2Md - c2w) + (pan2 || 0)) / sub1;
                            if (l > 0.5) out.push(`❌ فقد الجزء الخشن الثاني أثناء الغسيل والنخل (معادلة 10) = ${l.toFixed(2)}% — أكبر من 0.5% (D6913 12.6.2.3).`);
                            else out.push(`ℹ️ فقد الجزء الخشن الثاني (معادلة 10) = ${l.toFixed(2)}% — في الحد (0.5% أو أقل) ✅`);
                        }
                    }
                }
            } catch (e) { console.warn('d6913SpecChecks', e); }
            return out;
        }

        // ── Master calculate() ────────────────────────────────────────────
        function calculate() {
            if (!validateInputs()) return;

            let calcResult = null;
            if (currentMethod === 'single') {
                calcResult = calculateSingleSieveGradation();
            } else if (currentMethod === 'double') {
                calcResult = calculateCompositeDoubleSeparation();
            } else {
                calcResult = calculateCompositeSingleSeparation();
            }

            if (!calcResult) {
                document.getElementById('validationMessages').innerHTML =
                    '<div class="validation-msg validation-error">❌ البيانات غير مكتملة — أدخل جميع الكتل المطلوبة</div>';
                return;
            }

            // Update global state
            results.method   = currentMethod;
            results.SMd      = calcResult.SMd;
            results.CSCF1    = calcResult.CSCF1;
            results.CSCF2    = calcResult.CSCF2;
            results.unified  = calcResult.unified;
            results.final    = calcResult.unified.map(r => ({   // backward-compat alias
                sieve: r.sieve, opening: r.opening,
                ppn: Math.round(r.passPct), ppnExact: r.passPct,
                cumRetained: Math.round(r.cumRetPct), retained: Math.round(r.retPct)
            }));

            // Validation
            const val = validateGradation(calcResult.unified, calcResult.SMd);
            d6913SpecChecks(calcResult).forEach(m => val.messages.push(m));
            results.validation = val;

            // Render
            updateFinalTableValues();
            buildCombinedCurve();
            updateGradationChart();
            calculateDValues();
            generateJSON();

            const msgs = val.messages.map(m => `<div class="validation-msg validation-warning">${m}</div>`).join('');
            document.getElementById('validationMessages').innerHTML =
                msgs + '<div class="validation-msg validation-success">✅ تم الحساب بنجاح</div>';
            updateReportBadge();
        }

        // ── Render unified table ──────────────────────────────────────────
        function updateFinalTableValues() {
            const displaySieves = ALL_SIEVES.filter(s => s.name !== 'Pan');
            displaySieves.forEach((sieve, idx) => {
                const row = results.unified.find(r => Math.abs(r.opening - sieve.opening) < 0.001);
                const ppEl  = document.getElementById(`final_ppn_${idx}`);
                const crEl  = document.getElementById(`final_cumret_${idx}`);
                const rEl   = document.getElementById(`final_ret_${idx}`);
                const mrEl  = document.getElementById(`final_mr_${idx}`);
                const cmrEl = document.getElementById(`final_cmr_${idx}`);
                if (row && ppEl) {
                    ppEl.textContent  = `${row.passPct.toFixed(1)}%`;
                    crEl.textContent  = `${row.cumRetPct.toFixed(1)}%`;
                    rEl.textContent   = `${row.retPct.toFixed(1)}%`;
                    if (mrEl)  mrEl.textContent  = row.MR  > 0 ? row.MR.toFixed(1)  : '0.0';
                    if (cmrEl) cmrEl.textContent = row.CMR > 0 ? row.CMR.toFixed(1) : '0.0';
                } else if (ppEl) {
                    ppEl.textContent = '—'; crEl.textContent = '—'; rEl.textContent = '—';
                    if (mrEl) mrEl.textContent = '—'; if (cmrEl) cmrEl.textContent = '—';
                }
            });
        }

        // ── Build combined curve for chart & D-values ─────────────────────
        function buildCombinedCurve() {
            const sieveData = results.unified
                .filter(r => r.opening > 0)
                .map(r => ({ x: r.opening, y: r.passPct }))
                .sort((a, b) => b.x - a.x);

            const hydroData = (window.d422Points || [])
                .filter(p => p.D > 0 && p.pass >= 0 && p.pass <= 100)
                .map(p => ({ x: p.D, y: p.pass }));

            window.combinedCurve = [...sieveData, ...hydroData].sort((a, b) => b.x - a.x);
        }

        function updateGradationChart() {
            buildCombinedCurve();
            if (gradationChart && gradationChart.data.datasets[0]) {
                gradationChart.data.datasets[0].data = window.combinedCurve;
                gradationChart.update();
            }
        }

        // ── D-values & coefficients ───────────────────────────────────────
        // interpolateD — Log-Linear interpolation per ASTM D6913
        // data: array sorted ascending by opening (mm), with exact passPct (float)
        function interpolateD(data, targetPercent) {
            for (let i = 0; i < data.length - 1; i++) {
                const p1 = data[i], p2 = data[i + 1];
                // p1 = smaller opening (lower passing%), p2 = larger opening (higher passing%)
                const lo = Math.min(p1.passPct, p2.passPct);
                const hi = Math.max(p1.passPct, p2.passPct);
                if (targetPercent >= lo && targetPercent <= hi && p2.passPct !== p1.passPct) {
                    // Log-Linear Interpolation: diameter axis is logarithmic
                    const logD1  = Math.log10(p1.opening);
                    const logD2  = Math.log10(p2.opening);
                    const ratio  = (targetPercent - p1.passPct) / (p2.passPct - p1.passPct);
                    return Math.pow(10, logD1 + ratio * (logD2 - logD1));
                }
            }
            return null;
        }

        function calculateDValues() {
            // Build data from results.unified (exact passPct floats — not rounded chart points)
            let data = [];
            if (results && results.unified && results.unified.length > 0) {
                data = results.unified
                    .filter(r => r.opening > 0 && r.passPct >= 0 && r.passPct <= 100)
                    .map(r => ({ opening: r.opening, passPct: r.passPct }))
                    .sort((a, b) => a.opening - b.opening);   // ascending: small→large
            }
            // Fallback: combinedCurve (includes hydrometer points if available)
            if (data.length < 2) {
                data = (window.combinedCurve || [])
                    .filter(p => p.x > 0 && p.y >= 0 && p.y <= 100)
                    .map(p => ({ opening: p.x, passPct: p.y }))
                    .sort((a, b) => a.opening - b.opening);
            }

            if (data.length < 2) return;

            // Calculate D10, D30, D60, D85, D90
            const d10 = interpolateD(data, 10);
            const d30 = interpolateD(data, 30);
            const d60 = interpolateD(data, 60);
            const d85 = interpolateD(data, 85);
            const d90 = interpolateD(data, 90);

            results.dValues = { D10: d10, D30: d30, D60: d60, D85: d85, D90: d90, Cu: null, Cc: null };

            // Update display
            const set = (id, val, decimals=4) => {
                const el = document.getElementById(id);
                if (el) el.textContent = (val != null && !isNaN(val)) ? val.toFixed(decimals) : '—';
            };
            set('d10Value', d10); set('d30Value', d30); set('d60Value', d60);
            set('d85Value', d85); set('d90Value', d90);

            // Cu and Cc
            if (d10 && d60) {
                const cu = d60 / d10;
                results.dValues.Cu = cu;
                const elCu = document.getElementById('cuValue');
                if (elCu) elCu.textContent = cu.toFixed(3);
                if (d30) {
                    const cc = (d30 * d30) / (d10 * d60);
                    results.dValues.Cc = cc;
                    const elCc = document.getElementById('ccValue');
                    if (elCc) elCc.textContent = cc.toFixed(3);
                }
            }

            // ── Redraw chart to show D-value lines ─────────────────────
            if (gradationChart) gradationChart.update();
        }

        // ── Generate JSON output ──────────────────────────────────────────
        function generateJSON() {
            const output = {
                standard: 'ASTM D6913/D6913M-17',
                method: results.method,
                SMd_g: results.SMd,
                CSCF1_pct: results.CSCF1?.toFixed(1),
                CSCF2_pct: results.CSCF2?.toFixed(1),
                gradation: results.unified.map(r => ({
                    sieve: r.sieve, opening_mm: r.opening,
                    MR_g: +r.MR.toFixed(2), CMR_g: +r.CMR.toFixed(2),
                    retained_pct: +r.retPct.toFixed(2),
                    cumRetained_pct: +r.cumRetPct.toFixed(2),
                    passing_pct: +r.passPct.toFixed(2)
                })),
                dValues: results.dValues
            };
            console.log('D6913 Results:', output);
        }

        // ── Reset ─────────────────────────────────────────────────────────
        function resetAll() {
            document.querySelectorAll('#sectionD6913 input[type="number"], #sectionD6913 input[type="text"]')
                .forEach(i => { if (i.id !== 'testDate') i.value = ''; i.classList.remove('input-error', 'input-warning'); });
            document.querySelectorAll('[id^="single_ppn_"],[id^="coarse_ppn_"],[id^="fine_fppn_"],[id^="fine_ppn_"],[id^="final_ppn_"],[id^="final_cumret_"],[id^="final_ret_"]')
                .forEach(c => c.textContent = '—');
            const cscfEl = document.getElementById('cscfDisplay'); if (cscfEl) cscfEl.textContent = '—';
            ['d10Value','d30Value','d60Value','cuValue','ccValue'].forEach(id => { const el = document.getElementById(id); if (el) el.textContent = '—'; });
            if (gradationChart?.data?.datasets?.[0]) { gradationChart.data.datasets[0].data = []; gradationChart.update(); }
            document.getElementById('validationMessages').innerHTML = '';
            results = { method: currentMethod, SMd: 0, CSCF1: 0, CSCF2: 0, unified: [], final: [], dValues: {}, validation: { ok: true, messages: [] } };
            window.d422Points = [];
            window.combinedCurve = [];
        }

        function loadDemoData() {
    if (typeof demoProject === 'function') demoProject();
            resetAll();
            if (currentMethod === 'single') {
                document.getElementById('sampleId').value = 'DEMO-SS-001';
                document.getElementById('single_SMd').value = '500';
                [0, 0, 12, 35, 58, 95, 142, 198, 265, 312, 358, 402, 435, 462, 485].forEach((val, idx) => {
                    const input = document.getElementById(`single_cmrn_${idx}`);
                    if (input) input.value = val;
                });
            } else {
                document.getElementById('sampleId').value = 'DEMO-COMP-001';
                document.getElementById('comp_CPMd').value = '850';
                document.getElementById('comp_FPMm').value = '680';
                document.getElementById('comp_wfp').value = '8.5';
                document.getElementById('comp_SubSMd').value = '150';
                [0, 25, 68, 125, 198, 345, 520].forEach((val, idx) => { const i = document.getElementById(`coarse_cmrn_${idx}`); if (i) i.value = val; });
                [2, 18, 42, 68, 92, 112, 128, 140, 148].forEach((val, idx) => { const i = document.getElementById(`fine_cmrn_${idx}`); if (i) i.value = val; });
            }
            document.getElementById('notes').value = 'بيانات تجريبية';
            setTimeout(() => calculate(), 100);
        }

        // =============================================
        // D1557 PROCTOR FUNCTIONS
        // =============================================
        function openGradationReport() {
    if (!results || !results.unified || results.unified.length === 0) {
        alert('No results found. Please click Calculate first.');
        return;
    }

    // ── Collect data ──────────────────────────────────────────────
    // Read global project panel fields directly for reliability
    const _r  = id => (document.getElementById(id)?.value?.trim() || '');
    const _rd = id => _r(id) || '—';

    const projName   = _rd('gpi_project');
    const clientName = _rd('gpi_client');
    const repNo      = _rd('gpi_reportNo');
    const repDate    = _rd('gpi_reportDate') || new Date().toLocaleDateString('en-GB');
    const location   = _rd('gpi_location');
    const engineer   = _rd('gpi_engineer');
    const remarks    = _r('gpi_remarks');
    const ambTemp    = _r('gpi_ambTemp') || _r('d854_ambTemp') || '';
    const humidity   = _r('gpi_humidity') || _r('d854_humidity') || '';

    const sampleId   = _rd('gpi_sampleId')  || _rd('sampleId');
    const testDate   = _rd('gpi_testDate')  || _rd('testDate');
    const notes      = document.getElementById('notes')?.value || remarks;
    const massUnit   = document.getElementById('massUnit')?.value   || 'g';

    const methodMap = {
        single:    'Single Stage (§10.3)',
        composite: 'Composite — Single Separation (§11.5 / §12.5)',
        double:    'Composite — Double Separation (§11.6 / §12.6)'
    };
    const methodLabel = methodMap[results.method] || results.method;

    const cscf1 = (results.CSCF1 != null && results.CSCF1 > 0) ? results.CSCF1.toFixed(1) + '%' : '—';
    const cscf2 = (results.CSCF2 != null && results.CSCF2 > 0) ? results.CSCF2.toFixed(1) + '%' : '—';
    const sMd   = results.SMd || 0;

    const dv  = results.dValues || {};
    const d10 = dv.D10 ? dv.D10.toFixed(4) : 'N/A';
    const d30 = dv.D30 ? dv.D30.toFixed(4) : 'N/A';
    const d60 = dv.D60 ? dv.D60.toFixed(4) : 'N/A';
    const cu  = dv.Cu  ? dv.Cu.toFixed(3)  : 'N/A';
    const cc  = dv.Cc  ? dv.Cc.toFixed(3)  : 'N/A';

    // Atterberg
    const _gt  = id => { const e = document.getElementById(id); return e ? e.textContent.trim() : '—'; };
    const llRaw = _gt('sc_LL'), plRaw = _gt('sc_PL'), piRaw = _gt('sc_PI');
    const LL_str = (llRaw && llRaw !== '—') ? llRaw : _gt('d4318_LL_val');
    const PL_str = (plRaw && plRaw !== '—') ? plRaw : _gt('d4318_PL_val');
    const PI_str = (piRaw && piRaw !== '—') ? piRaw : _gt('d4318_PI_val');

    // classification is pulled from the Classification tab; if it was not calculated yet, calculate it now from the tabs' data
    if (['', '—'].indexOf(_gt('sc_uscs_symbol')) >= 0 || ['', '—'].indexOf(_gt('sc_aashto_group')) >= 0) {
      try { calculateSoilClassification(); } catch (e) { /* leave the row as "not available" */ }
    }
    // USCS
    const uscsSymbol = _gt('sc_uscs_symbol');
    const uscsDesc   = _gt('sc_uscs_desc');
    const uscsNameAr = _gt('sc_uscs_name_ar');
    const uscsType   = _gt('sc_uscs_type');
    const uscsALine  = _gt('sc_uscs_aline');
    const uscsNotes  = _gt('sc_uscs_notes');
    const hasUSCS    = uscsSymbol && uscsSymbol !== '—';

    // AASHTO
    const aashtoGroup  = _gt('sc_aashto_group');
    const aashtoDesc   = _gt('sc_aashto_desc');
    const aashtoGI     = _gt('sc_aashto_gi');
    const aashtoEval   = _gt('sc_aashto_eval');
    const aashtoEvalD  = _gt('sc_aashto_eval_desc');
    const aashtoRefEl  = document.getElementById('aashtoRefDisplay');
    const aashtoRef    = aashtoRefEl ? aashtoRefEl.textContent.trim() : 'AASHTO M 145';
    const hasAASHTO    = aashtoGroup && aashtoGroup !== '—';

    // Gradation %
    const unified = results.unified;
    const no4row   = unified.find(r => Math.abs(r.opening - 4.75)  < 0.01);
    const no200row = unified.find(r => Math.abs(r.opening - 0.075) < 0.01);
    const pGravel = no4row   ? Math.max(0, 100 - no4row.passPct).toFixed(1)                   : '—';
    const pFines  = no200row ? Math.max(0, no200row.passPct).toFixed(1)                        : '—';
    const pSand   = (no4row && no200row) ? Math.max(0, no4row.passPct - no200row.passPct).toFixed(1) : '—';

    // Proctor
    const proctorHidden = document.getElementById('sc_proctorData')?.classList.contains('hidden');
    const OMC      = proctorHidden ? null : _gt('sc_OMC');
    const MDD      = proctorHidden ? null : _gt('sc_MDD');
    const MDD_unit = proctorHidden ? null : _gt('sc_MDD_unit');

    // Sep sieve name
    const SEP_NAMES = [{n:'3/4 in',mm:19},{n:'3/8 in',mm:9.5},{n:'No.4',mm:4.75},
                       {n:'No.10',mm:2.0},{n:'No.20',mm:0.85},{n:'No.40',mm:0.425}];
    const SEPVALS = getSeparatorValues();
    const sep1Val = SEPVALS.sep1;
    const sep1Name = (() => { const s = SEP_NAMES.find(x => Math.abs(x.mm - sep1Val) < 0.01); return s ? s.n : sep1Val + ' mm'; })();
    const sep2Val = SEPVALS.sep2;

    // ── Sieve table rows ──────────────────────────────────────────
    const tableRows = unified.map(r => {
        const isSep = Math.abs(r.opening - sep1Val) < 0.01 ||
                      (results.method === 'double' && Math.abs(r.opening - sep2Val) < 0.01);
        const sepBadge = isSep ? ' <span style="background:#1e3a5f;color:#fff;border-radius:2px;font-size:5pt;padding:1px 4px;margin-left:2px;">SEP</span>' : '';
        return `<tr>
            <td class="sc">${r.sieve}${sepBadge}</td>
            <td class="sc ltr">${r.opening.toFixed(3)}</td>
            <td class="tcalc ltr">${r.MR  > 0 ? r.MR.toFixed(2)  : '0.00'}</td>
            <td class="tcalc ltr">${r.CMR > 0 ? r.CMR.toFixed(2) : '0.00'}</td>
            <td class="tcalc ltr">${r.retPct.toFixed(2)}</td>
            <td class="tcalc ltr">${r.cumRetPct.toFixed(2)}</td>
            <td class="tcalc hi ltr">${r.passPct.toFixed(2)}</td>
        </tr>`;
    }).join('');

    // ── SVG Chart ─────────────────────────────────────────────────
    function buildChartSVG(pts, V) {
        const W=560,H=150,ml=58,mr=12,mt=24,mb=34;
        const cw=W-ml-mr, ch=H-mt-mb;
        const xMn=Math.log10(0.04), xMx=Math.log10(100);
        const xS=x=>ml+(Math.log10(x)-xMn)/(xMx-xMn)*cw;
        const yS=y=>mt+ch-(y/100)*ch;
        const NV='#2f4b75', INK='#1f2430', SUB='#5b6475', GR='#d9dde5';
        const tint=V==='B'?['#c9d6ea','#dde6f3','#e9eff8','#dde6f3','#eceff4']:V==='A'?['#e9eef7','#f3f5f9','#e9eef7','#f3f5f9','#e9eef7']:['none','none','none','none','none'];
        const zones=[
            {lo:0.04,hi:0.075,lb:'FINES',ar:'دقائق'},
            {lo:0.075,hi:0.425,lb:'FINE SAND',ar:'رمل ناعم'},
            {lo:0.425,hi:2.0,lb:'MED. SAND',ar:'رمل متوسط'},
            {lo:2.0,hi:4.75,lb:'CSE. SAND',ar:'رمل خشن'},
            {lo:4.75,hi:100,lb:'GRAVEL',ar:'حصى'},
        ];
        const xTicks=[0.075,0.15,0.25,0.425,0.85,2,4.75,9.5,19,37.5,75];
        const yTicks=[0,10,20,30,40,50,60,70,80,90,100];
        let s='';
        zones.forEach((z,i)=>{
            const x1=xS(z.lo),x2=xS(z.hi),xm=(x1+x2)/2;
            if(tint[i]!=='none') s+=`<rect x="${x1}" y="${mt}" width="${x2-x1}" height="${ch}" fill="${tint[i]}"/>`;
            if(V==='B'){const w=Math.min(x2-x1-3,52);s+=`<rect x="${xm-w/2}" y="${mt-15}" width="${w}" height="12" rx="6" fill="${NV}"/><text x="${xm}" y="${mt-6.5}" text-anchor="middle" font-size="5" font-weight="700" fill="#fff" font-family="Inter,Arial">${z.lb}</text>`;}
            else{s+=`<text x="${xm}" y="${mt-10}" text-anchor="middle" font-size="5.4" font-weight="700" fill="${INK}" font-family="Inter,Arial">${z.lb}</text><text x="${xm}" y="${mt-3.5}" text-anchor="middle" font-size="5.2" fill="${SUB}" font-family="Cairo,Arial">${z.ar}</text>`;}
            if(i<4) s+=`<line x1="${x2}" y1="${mt}" x2="${x2}" y2="${mt+ch}" stroke="#9aa6bd" stroke-width="0.6" stroke-dasharray="3,2"/>`;
        });
        yTicks.forEach(y=>{
            const yv=yS(y);
            s+=`<line x1="${ml}" y1="${yv}" x2="${ml+cw}" y2="${yv}" stroke="${(y===0||y===100)?'#8b95a8':GR}" stroke-width="${(y===0||y===100)?'0.8':'0.5'}"/>`;
            s+=`<text x="${ml-3}" y="${yv+2.5}" text-anchor="end" font-size="6.5" fill="${SUB}" font-family="Inter,Arial">${y}</text>`;
        });
        xTicks.forEach(x=>{
            const xv=xS(x);
            s+=`<line x1="${xv}" y1="${mt}" x2="${xv}" y2="${mt+ch}" stroke="${GR}" stroke-width="0.4"/><line x1="${xv}" y1="${mt+ch}" x2="${xv}" y2="${mt+ch+3}" stroke="#6b7690" stroke-width="0.8"/>`;
            s+=`<text x="${xv}" y="${mt+ch+11}" text-anchor="middle" font-size="6" fill="${SUB}" font-family="Inter,Arial">${x}</text>`;
        });
        s+=`<rect x="${ml}" y="${mt}" width="${cw}" height="${ch}" fill="none" stroke="#6b7690" stroke-width="1"/>`;
        s+=`<text x="${ml+cw/2}" y="${H-11}" text-anchor="middle" font-size="7" fill="${INK}" font-family="Inter,Arial" font-weight="600">Particle Size (mm) — log scale</text>`;
        s+=`<text x="${ml+cw/2}" y="${H-2.5}" text-anchor="middle" font-size="7" fill="${INK}" font-family="Cairo,Arial" font-weight="600">قطر الحبيبة / فتحة المنخل (mm)</text>`;
        s+=`<text x="9" y="${mt+ch/2}" text-anchor="middle" font-size="7" fill="${INK}" font-family="Inter,Arial" font-weight="600" transform="rotate(-90,9,${mt+ch/2})">Percent Passing (%)</text>`;
        s+=`<text x="23" y="${mt+ch/2}" text-anchor="middle" font-size="6.5" fill="${INK}" font-family="Cairo,Arial" font-weight="600" transform="rotate(-90,23,${mt+ch/2})">النسبة المارة %</text>`;
        const validPts = pts.filter(p=>p.x>0&&p.y>=0&&p.y<=100).sort((a,b)=>a.x-b.x);
        if(validPts.length>=2){
            const d=validPts.map((p,i)=>`${i?'L':'M'}${xS(p.x).toFixed(1)},${yS(p.y).toFixed(1)}`).join(' ');
            if(V!=='C') s+=`<path d="${d} L${xS(validPts[validPts.length-1].x).toFixed(1)},${yS(0)} L${xS(validPts[0].x).toFixed(1)},${yS(0)} Z" fill="${NV}" fill-opacity="0.10" stroke="none"/>`;
            s+=`<path d="${d}" fill="none" stroke="${NV}" stroke-width="${V==='C'?1.6:2.2}" stroke-linejoin="round" stroke-linecap="round"/>`;
            validPts.forEach(p=>{ const cx=xS(p.x).toFixed(1),cy=yS(p.y).toFixed(1);
              s+= V==='C'?`<rect x="${cx-2.2}" y="${cy-2.2}" width="4.4" height="4.4" fill="${NV}" stroke="#fff" stroke-width="0.8"/>`:`<circle cx="${cx}" cy="${cy}" r="3" fill="${NV}" stroke="#fff" stroke-width="1.2"/>`; });
        }
        const dv=(typeof results!=='undefined'&&results&&results.dValues)||{};
        const items=[['D10',dv.D10,10],['D30',dv.D30,30],['D60',dv.D60,60]].filter(r=>r[1]>0&&r[1]>=0.04&&r[1]<=100);
        items.forEach(r=>{ const cx=xS(r[1]),cy=yS(r[2]);
            s+=`<path d="M${ml},${cy} L${cx},${cy} L${cx},${yS(0)}" fill="none" stroke="${INK}" stroke-width="0.8" stroke-dasharray="3,2"/>`;
            s+=`<circle cx="${cx}" cy="${cy}" r="3.4" fill="${NV}" stroke="#fff" stroke-width="1.2"/>`;
            if(V!=='C'){const t=r[0]+' = '+r[1].toFixed(3)+' mm',w=t.length*3.3+8;const bx=Math.min(cx-w/2,ml+cw-w);s+=`<rect x="${bx}" y="${cy-13}" width="${w}" height="9.5" rx="2.5" fill="${NV}"/><text x="${bx+w/2}" y="${cy-6.3}" text-anchor="middle" font-size="5.2" font-weight="700" fill="#fff" font-family="Inter,Arial">${t}</text>`;}
        });
        if(V==='C'&&items.length){const rows=items.map(r=>r[0]+'  '+r[1].toFixed(3)+' mm');if(dv.Cu)rows.push('Cu  '+(+dv.Cu).toFixed(2));if(dv.Cc)rows.push('Cc  '+(+dv.Cc).toFixed(2));
            const bw=70,bh=rows.length*8+6,bx=ml+cw-bw-5,by=mt+ch-bh-5;
            s+=`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="#fff" stroke="#6b7690" stroke-width="0.6"/>`;
            rows.forEach((t,i)=>{s+=`<text x="${bx+5}" y="${by+9+i*8}" font-size="5.6" font-weight="600" fill="${INK}" font-family="Inter,Arial">${t}</text>`;});}
        return s;
    }
    const sievePts = unified.filter(r=>r.opening>0).map(r=>({x:r.opening,y:r.passPct}));
    const hydroPts = (window.d422Points||[]).filter(p=>p.D>0&&p.pass>=0&&p.pass<=100).map(p=>({x:p.D,y:p.pass}));
    const _gp=[...sievePts,...hydroPts];const chartSVG=['A','B','C'].map(v=>'<svg class="gv gv'+v+'" viewBox="0 0 560 150" preserveAspectRatio="xMidYMid meet" style="width:100%;height:190px;">'+buildChartSVG(_gp,v)+'</svg>').join('');

    // ── Classification HTML (no nested template literals) ─────────
    let classificationHTML = '';

    // USCS row
    if (hasUSCS) {
        classificationHTML +=
            '<tr><td class="rl" rowspan="2">USCS<br><span class="rs">(ASTM D2487)</span></td>'
            + '<td class="rl">Symbol</td>'
            + '<td colspan="3" style="padding:3px 6px;background:#12325a;color:#fff;font-weight:900;font-size:11pt;text-align:center;letter-spacing:.5px;">'
            + uscsSymbol + '</td></tr>'
            + '<tr><td class="rl">Description</td>'
            + '<td colspan="3" style="padding:3px 6px;font-size:6.8pt;font-weight:600;">' + uscsDesc + '</td></tr>'
            + '<tr><td class="rl">USCS Detail</td><td class="rl">Type</td><td class="rv">' + uscsType + '</td>'
            + '<td class="rl">A-Line</td><td class="rv">' + (uscsALine||'—') + '</td></tr>'
            + '<tr><td class="rl"></td><td class="rl">Notes</td><td colspan="3" class="rv">' + (uscsNotes||'—') + '</td></tr>';
    } else {
        classificationHTML +=
            '<tr><td class="rl">USCS<br><span class="rs">(ASTM D2487)</span></td>'
            + '<td colspan="4" class="rv" style="color:#aaa;">— not available: enter D4318 / sieve data first —</td></tr>';
    }

    // AASHTO row
    if (hasAASHTO) {
        classificationHTML +=
            '<tr><td class="rl" rowspan="2">AASHTO<br><span class="rs">(' + aashtoRef + ')</span></td>'
            + '<td class="rl">Group</td>'
            + '<td style="padding:3px 6px;background:#006d74;color:#fff;font-weight:900;font-size:10pt;text-align:center;white-space:nowrap;">'
            + aashtoGroup + '</td>'
            + '<td class="rl">GI</td><td class="rv"><b>' + aashtoGI + '</b></td></tr>'
            + '<tr><td class="rl">Description</td><td colspan="3" class="rv" style="font-size:6.5pt;">' + aashtoDesc + '</td></tr>'
            + '<tr><td class="rl">Subgrade Eval.</td><td colspan="4" class="rv" style="color:#006d74;font-weight:700;">'
            + aashtoEval + ' <span style="color:#666;font-weight:400;font-size:5.8pt;">— ' + aashtoEvalD + '</span></td></tr>';
    } else {
        classificationHTML +=
            '<tr><td class="rl">AASHTO<br><span class="rs">(' + aashtoRef + ')</span></td>'
            + '<td colspan="4" class="rv" style="color:#aaa;">— not available: enter D4318 / sieve data first —</td></tr>';
    }

    // Proctor
    if (OMC && MDD) {
        classificationHTML +=
            '<tr><td class="rl">Proctor<br><span class="rs">(ASTM D1557)</span></td>'
            + '<td class="rl">OMC</td><td class="rv"><b>' + OMC + '</b> %</td>'
            + '<td class="rl">MDD</td><td class="rv"><b>' + MDD + '</b> ' + (MDD_unit||'g/cm³') + '</td></tr>';
    }

    // Hydrometer
    classificationHTML +=
        '<tr><td class="rl">Hydrometer<br><span class="rs">(ASTM D7928)</span></td>'
        + '<td colspan="4" class="rv">☐ Yes (attach report) &nbsp;&nbsp; ☐ No</td></tr>';

    // ── Report HTML ───────────────────────────────────────────────
    const reportHTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Soil Gradation Report — ${sampleId}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --ink:#0b1f35;--navy:#12325a;--teal:#006d74;--teal2:#008a93;
  --line:#c8d8e0;--bg:#f4f9fa;--alt:#ebf4f5;--calc:#dff0f1;
  --hi:#b8e8ea;--fn:'Inter','Segoe UI',sans-serif;
}
body{font-family:var(--fn);font-size:7.5pt;color:var(--ink);background:#cdd8da;}
.page{
  width:210mm;min-height:297mm;max-height:297mm;background:#fff;
  margin:8mm auto;padding:5mm 6mm;
  box-shadow:0 4px 24px rgba(0,0,0,.18);
  display:flex;flex-direction:column;gap:4px;overflow:hidden;
}
/* HEADER */
.hdr{display:grid;grid-template-columns:34px 1fr 95px;align-items:center;
  background:var(--navy);border-radius:4px;padding:5px 10px;gap:9px;}
.hdr-logo{width:30px;height:30px;background:rgba(255,255,255,.15);border-radius:50%;
  display:flex;align-items:center;justify-content:center;font-size:14px;color:#fff;}
.hdr-mid{color:#fff;}
.hdr-mid .lab{font-size:6pt;letter-spacing:1.5px;text-transform:uppercase;opacity:.7;margin-bottom:1px;}
.hdr-mid .ttl{font-size:11pt;font-weight:700;letter-spacing:.3px;line-height:1.1;}
.hdr-mid .sub{font-size:6.5pt;opacity:.85;margin-top:1px;}
.hdr-right{text-align:right;color:#fff;}
.hdr-right .std{font-size:5.5pt;opacity:.75;text-transform:uppercase;letter-spacing:.5px;}
.hdr-right .pg{font-size:7.5pt;font-weight:700;margin-top:1px;}
.hdr-right .rev{font-size:5pt;opacity:.6;margin-top:1px;}
/* SECTION TITLE */
.st{display:flex;align-items:center;gap:5px;margin-bottom:2px;margin-top:2px;}
.st::before{content:'';display:block;width:3px;height:11px;background:var(--teal);border-radius:2px;flex-shrink:0;}
.st-lbl{font-size:6.5pt;font-weight:700;color:var(--navy);text-transform:uppercase;letter-spacing:.5px;}
.st-rule{flex:1;height:1px;background:var(--line);}
/* PROJECT INFO */
.pi{display:grid;gap:1.5px 5px;}
.pi4{grid-template-columns:repeat(4,1fr);}
.pi3{grid-template-columns:repeat(3,1fr);}
.pf{display:flex;flex-direction:column;gap:.5px;}
.pf label{font-size:4.8pt;font-weight:600;color:var(--teal);text-transform:uppercase;letter-spacing:.3px;}
.pf .val{border-bottom:1px solid var(--line);height:12px;font-size:6.2pt;color:var(--ink);padding:0 1px;line-height:12px;}
/* METHOD BAR */
.mbar{display:grid;grid-template-columns:repeat(5,1fr);gap:2px;margin-top:2px;}
.mi{border:1px solid var(--line);border-radius:3px;padding:2.5px 3px;text-align:center;}
.mi .ml{font-size:4.5pt;font-weight:600;text-transform:uppercase;color:var(--teal);}
.mi .mv{font-size:8pt;font-weight:700;color:var(--ink);height:14px;line-height:14px;}
.mi .mu{font-size:4.5pt;color:#888;}
.mi.calc{background:var(--calc);}.mi.calc .mv{color:var(--teal);}
/* SIEVE TABLE */
table.sieve{width:100%;border-collapse:collapse;font-size:7.5pt;table-layout:fixed;}
.tbl-wrap{border:1px solid var(--line);border-radius:3px;overflow:hidden;}
table.sieve thead tr th{background:var(--navy);color:#fff;text-align:center;padding:4px 2px;
  font-size:6.5pt;font-weight:600;border-right:1px solid rgba(255,255,255,.12);line-height:1.3;}
table.sieve thead tr th:last-child{border-right:none;}
table.sieve tbody tr td{border-bottom:1px solid var(--line);border-right:1px solid var(--line);
  padding:2.5px 2px;height:17px;text-align:center;vertical-align:middle;}
table.sieve tbody tr:nth-child(even) td{background:#f8fbfc;}
table.sieve tbody tr:last-child td{border-bottom:none;}
.sc{font-size:7.5pt;font-weight:600;color:var(--navy);background:var(--alt)!important;padding:1px 3px;}
.ltr{direction:ltr;}
.tcalc{font-size:7.5pt;color:var(--teal);background:var(--calc)!important;padding:1px 2px;}
.tcalc.hi{background:var(--hi)!important;font-weight:700;color:#005a60;}
/* CHART */
.gv{display:none}html[data-gv="A"] .gvA,html[data-gv="B"] .gvB,html[data-gv="C"] .gvC{display:block}html:not([data-gv]) .gvB{display:block}
.chart-box{flex-shrink:0;border:1px solid var(--line);border-radius:3px;overflow:hidden;background:#fff;}
.chart-legend{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;
  padding:2px 4px;border-top:1px solid var(--line);background:var(--bg);}
.chart-legend span{display:flex;align-items:center;gap:2px;font-size:5.2pt;color:#555;}
.lsw{width:11px;height:7px;border:1px solid rgba(0,0,0,.08);}
/* CLASSIFICATION TABLE */
table.cls{width:100%;border-collapse:collapse;font-size:6.5pt;}
table.cls td{border:1px solid var(--line);padding:2.5px 4px;vertical-align:middle;}
.rl{background:var(--alt);font-weight:700;color:var(--navy);font-size:6pt;white-space:nowrap;width:68px;}
.rs{font-size:5pt;color:#888;font-weight:400;}
.rv{font-size:6.5pt;color:var(--ink);}
/* AUTH */
.auth{border:1px solid var(--line);border-radius:3px;overflow:hidden;margin-top:2px;}
.auth-hdr{background:var(--navy);color:#fff;text-align:center;font-size:6pt;
  font-weight:700;letter-spacing:.6px;text-transform:uppercase;padding:2px;}
.auth-rem{padding:2px 6px;border-bottom:1px solid var(--line);background:var(--bg);
  font-size:6pt;display:flex;align-items:center;gap:4px;}
.auth-rem label{font-weight:700;color:var(--navy);white-space:nowrap;}
.auth-rem .rv2{flex:1;border-bottom:1px solid var(--line);height:12px;font-size:6.5pt;}
.auth-cols{display:grid;grid-template-columns:repeat(3,1fr);}
.ac{padding:4px 6px;border-right:1px solid var(--line);}
.ac:last-child{border-right:none;}
.ac .ac-hdr{font-size:5.5pt;font-weight:700;color:var(--navy);text-align:center;
  border-bottom:1px solid var(--line);margin-bottom:3px;padding-bottom:2px;}
.ac .afl{font-size:5.5pt;color:#777;display:grid;grid-template-columns:48px 1fr;
  align-items:center;margin-bottom:3px;}
.ac .afl .line{border-bottom:1px solid var(--line);height:13px;}
/* FOOTER */
.ff{display:flex;justify-content:space-between;align-items:center;
  border-top:1px solid var(--line);padding-top:2px;margin-top:auto;font-size:5.2pt;color:#aaa;}
/* PRINT */
@media print{
  @page{size:A4 portrait;margin:0;}
  body{background:#fff;}
  .page{width:210mm;height:297mm;min-height:unset;max-height:297mm;margin:0;padding:5mm 6mm;box-shadow:none;overflow:hidden;}
  .no-print{display:none!important;}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
}
.pbtn{position:fixed;bottom:16px;left:16px;background:var(--navy);color:#fff;border:none;
  border-radius:6px;padding:8px 18px;font-family:var(--fn);font-size:11px;font-weight:700;
  cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.25);z-index:99;}
</style>
</head>
<body>
<button class="pbtn no-print" onclick="window.print()">🖨 Print</button>
<div class="page">

  <!-- HEADER -->
  <div class="hdr">
    <div class="hdr-logo">🏛</div>
    <div class="hdr-mid">
      <div class="lab">Elkasaby for Materials &amp; Design</div>
      <div class="ttl">SOIL GRADATION REPORT &nbsp;·&nbsp; ASTM D6913/D6913M-17</div>
      <div class="sub">Sieve Analysis of Soils &nbsp;·&nbsp; ASTM D6913/D6913M-17 &nbsp;·&nbsp; ISO/IEC 17025:2017</div>
    </div>
    <div class="hdr-right">
      <div class="std">ASTM D6913/D6913M-17<br>ISO/IEC 17025:2017</div>
      <div class="pg">Page 1 of 1</div>
      <div class="rev">FM-SOIL-GSD-01 · Rev.03</div>
    </div>
  </div>

  <!-- PROJECT INFO -->
  <div class="st"><div class="st-lbl">Project Information</div><div class="st-rule"></div></div>
  <div style="display:flex;flex-direction:column;gap:1px;">
    <div class="pi pi4">
      <div class="pf"><label>Project Name</label><div class="val">${projName}</div></div>
      <div class="pf"><label>Client</label><div class="val">${clientName}</div></div>
      <div class="pf"><label>Report No.</label><div class="val">${repNo}</div></div>
      <div class="pf"><label>Report Date</label><div class="val">${repDate}</div></div>
    </div>
    <div class="pi pi4">
      <div class="pf"><label>Sample ID</label><div class="val">${sampleId}</div></div>
      <div class="pf"><label>Engineer</label><div class="val">${engineer}</div></div>
      <div class="pf"><label>Location</label><div class="val">${location}</div></div>
      <div class="pf"><label>Test Date</label><div class="val">${testDate}</div></div>
    </div>
    ${(ambTemp || humidity) ? `
    <div class="pi pi4">
      <div class="pf"><label>🌡️ Lab Temp.</label><div class="val">${ambTemp ? ambTemp+' °C' : '—'}</div></div>
      <div class="pf"><label>💧 Relative Humidity</label><div class="val">${humidity ? humidity+' %' : '—'}</div></div>
      <div class="pf"></div><div class="pf"></div>
    </div>` : ''}
    <div class="pi pi3">
      <div class="pf"><label>Soil Description</label><div class="val"></div></div>
      <div class="pf"><label>Max Particle Size (mm)</label><div class="val">${unified[0] ? unified[0].opening + ' mm' : '—'}</div></div>
      <div class="pf"><label>Notes</label><div class="val">${notes}</div></div>
    </div>
    ${gpiCustomPiItems('val')}
  </div>

  <!-- TEST PROCEDURE -->
  <div class="st"><div class="st-lbl">Test Procedure</div><div class="st-rule"></div></div>
  <div style="background:var(--bg);border:1px solid var(--line);border-radius:3px;padding:2.5px 7px;">
    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:6.5pt;margin-bottom:2px;">
      <span style="background:#12325a;color:#fff;border-radius:10px;padding:1.5px 8px;font-size:6.5pt;font-weight:700;">${methodLabel}</span>
      ${results.method !== 'single' ? `<span>Sep. Sieve 1: <b>${sep1Name}</b></span>` : ''}
      ${results.CSCF1 > 0 ? `<span>CSCF₁: <b>${cscf1}</b></span>` : ''}
      ${results.CSCF2 > 0 ? `<span>CSCF₂: <b>${cscf2}</b></span>` : ''}
      <span style="color:#888;">Standard: ASTM D6913/D6913M-17 · Method A</span>
    </div>
    <div class="mbar">
      <div class="mi"><div class="ml">Specimen Dry Mass (S,Md)</div><div class="mv">${sMd.toFixed(2)}</div><div class="mu">${massUnit}</div></div>
      <div class="mi"><div class="ml">Gravel (&gt; 4.75 mm)</div><div class="mv">${pGravel}</div><div class="mu">%</div></div>
      <div class="mi"><div class="ml">Sand (0.075–4.75 mm)</div><div class="mv">${pSand}</div><div class="mu">%</div></div>
      <div class="mi"><div class="ml">Fines (&lt; 0.075 mm)</div><div class="mv">${pFines}</div><div class="mu">%</div></div>
      <div class="mi calc"><div class="ml">Technician</div><div class="mv" style="font-size:6.5pt;"></div><div class="mu">Signature on file</div></div>
    </div>
  </div>

  <!-- SIEVE TABLE -->
  <div class="st"><div class="st-lbl">Sieve Analysis Data Table</div><div class="st-rule"></div></div>
  <div class="tbl-wrap">
    <table class="sieve">
      <colgroup>
        <col style="width:9%"><col style="width:9%">
        <col style="width:18%"><col style="width:18%">
        <col style="width:15%"><col style="width:15%"><col style="width:16%">
      </colgroup>
      <thead><tr>
        <th>SIEVE SIZE</th><th>OPENING (mm)</th>
        <th>IND. MASS RETAINED MR (${massUnit})</th>
        <th>CUM. MASS RETAINED CMR (${massUnit})</th>
        <th>PERCENT RETAINED (%)</th>
        <th>CUM. % RETAINED (%)</th>
        <th>PERCENT PASSING (%)</th>
      </tr></thead>
      <tbody>${tableRows}</tbody>
    </table>
  </div>

  <!-- CHART — big and clear -->
  <div class="st"><div class="st-lbl">Grain Size Distribution Curve</div><div class="st-rule"></div></div>
  <div class="chart-box">
    ${chartSVG}
    <div class="chart-legend"><span><div style="width:18px;height:2px;background:#2f4b75;"></div>&nbsp;Gradation Curve</span><span><div style="width:18px;height:0;border-top:1.5px dashed #1f2430;"></div>&nbsp;D10 / D30 / D60</span>
    </div>
  </div>

  <!-- CLASSIFICATION TABLE — directly below chart -->
  <div class="st"><div class="st-lbl">Classification &amp; Summary</div><div class="st-rule"></div></div>
  <div class="tbl-wrap">
    <table class="cls">
      <thead><tr style="background:var(--navy);">
        <th style="color:#fff;padding:2.5px 5px;font-size:5.8pt;font-weight:700;text-align:left;width:70px;">Category</th>
        <th style="color:#fff;padding:2.5px 5px;font-size:5.8pt;font-weight:700;text-align:left;width:65px;">Parameter</th>
        <th style="color:#fff;padding:2.5px 5px;font-size:5.8pt;font-weight:700;text-align:left;" colspan="3">Value / Result</th>
      </tr></thead>
      <tbody>
        <!-- Atterberg -->
        <tr>
          <td class="rl" rowspan="1">Atterberg Limits<br><span class="rs">(ASTM D4318)</span></td>
          <td class="rl">LL / PL / PI</td>
          <td class="rv" colspan="3"><b>${LL_str}</b> / <b>${PL_str}</b> / <b>${PI_str}</b></td>
        </tr>
        <!-- Particle parameters -->
        <tr>
          <td class="rl" rowspan="2">Particle Params.</td>
          <td class="rl">D₁₀ / D₃₀ / D₆₀</td>
          <td class="rv" colspan="3">${d10} / ${d30} / ${d60} mm</td>
        </tr>
        <tr>
          <td class="rl">Cu / Cc</td>
          <td class="rv"><b>${cu}</b></td>
          <td class="rl" style="width:40px;">Cc</td>
          <td class="rv"><b>${cc}</b></td>
        </tr>
        <!-- Gradation summary -->
        <tr>
          <td class="rl">Gradation Summary</td>
          <td class="rl">Gravel / Sand / Fines</td>
          <td class="rv" colspan="3"><b>${pGravel}%</b> Gravel &nbsp;|&nbsp; <b>${pSand}%</b> Sand &nbsp;|&nbsp; <b>${pFines}%</b> Fines</td>
        </tr>
        <!-- USCS + AASHTO + Proctor + Hydro -->
        ${classificationHTML}
      </tbody>
    </table>
  </div>

  <!-- AUTHORIZATION -->
  <div class="auth">
    <div class="auth-hdr">Authorization &amp; Approval</div>
    <div class="auth-rem"><label>Remarks:</label><div class="rv2">${notes}</div></div>
    <div class="auth-cols">
      <div class="ac">
        <div class="ac-hdr">Quality Manager</div>
        <div class="afl"><span>Name:</span><div class="line"></div></div>
        <div class="afl"><span>Signature:</span><div class="line"></div></div>
        <div class="afl"><span>Date:</span><div class="line"></div></div>
      </div>
      <div class="ac">
        <div class="ac-hdr">Technical Manager</div>
        <div class="afl"><span>Name:</span><div class="line"></div></div>
        <div class="afl"><span>Signature:</span><div class="line"></div></div>
        <div class="afl"><span>Date:</span><div class="line"></div></div>
      </div>
      <div class="ac">
        <div class="ac-hdr">Independent Reviewer (ISO 17025)</div>
        <div class="afl"><span>Name:</span><div class="line"></div></div>
        <div class="afl"><span>Signature:</span><div class="line"></div></div>
        <div class="afl"><span>Date:</span><div class="line"></div></div>
      </div>
    </div>
  </div>

  <div class="ff">
    <span>ASTM D6913 / D6913M-17 &nbsp;·&nbsp; ISO/IEC 17025:2017</span>
    <span style="font-weight:700;color:var(--navy);">Page 1 of 1</span>
    <span>FM-SOIL-GSD-01 &nbsp;·&nbsp; Rev.03 &nbsp;·&nbsp; ${new Date().toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</span>
  </div>

</div>
</body>
</html>`;

    // Blob URL — يعمل على file:// وhttp:// بدون قيود security origin
    const blob = new Blob([elkBW(reportHTML)], { type: 'text/html; charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const win = window.open(blobUrl, '_blank', 'width=900,height=780');
    if (win) {
      win.focus();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } else {
      alert('⚠️ البراوزر منع فتح التقرير. يرجى السماح بالنوافذ المنبثقة لهذا الموقع.');
      URL.revokeObjectURL(blobUrl);
    }
}


// تحديث badge الطريقة عند كل حساب
const _origCalc = typeof calculate !== 'undefined' ? calculate : null;
function updateReportBadge() {
    const badge = document.getElementById('reportMethodBadge');
    if (!badge) return;
    if (!results || !results.unified || results.unified.length === 0) {
        badge.textContent = 'لا توجد نتائج بعد';
        badge.className = 'ml-3 px-3 py-1 rounded-full text-xs font-bold bg-gray-200 text-gray-600';
        return;
    }
    const labels = {
        single:    '✅ نخل مفرد',
        composite: '✅ مركب — فصل واحد',
        double:    '✅ مركب — فصلين'
    };
    badge.textContent = labels[results.method] || '✅ محسوب';
    badge.className = 'ml-3 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800';
}

/* ================================================================
   exportToExcel(mode)
   يُستدعى من زر التصدير داخل كل تبويب بتمرير اسم التبويب مباشرة
   ================================================================ */
async function exportToExcel(mode) {

    /* ── 0. تحميل ExcelJS إن لزم ── */
    if (typeof ExcelJS === 'undefined') {
        try {
            await new Promise(function(res, rej) {
                var s = document.createElement('script');
                s.src = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
                s.crossOrigin = 'anonymous';
                s.onload = res;
                s.onerror = function(){ rej(new Error('فشل تحميل ExcelJS')); };
                document.head.appendChild(s);
            });
        } catch(err) { alert('❌ ExcelJS load error:\n'+err.message); return; }
    }

    /* ── 1. Workbook ── */
    var wb = new ExcelJS.Workbook();
    wb.creator = 'م. محمد القصبي — Soil Lab Platform v2.0';
    wb.created = wb.modified = new Date();
    var ws = wb.addWorksheet('نتائج الاختبار', {
        views: [{ rightToLeft: true }],
        pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1 }
    });
    ws.properties.defaultRowHeight = 20;
    ws.columns = [
        {width:38},{width:18},{width:18},{width:18},
        {width:18},{width:16},{width:16},{width:16}
    ];

    /* ── 1b. Chart helper ── */
    async function addChartToSheet(canvasIds, labelText) {
        // canvasIds: string or array of canvas element IDs
        var ids = Array.isArray(canvasIds) ? canvasIds : [canvasIds];
        var images = [];
        for (var i = 0; i < ids.length; i++) {
            var canvas = document.getElementById(ids[i]);
            if (!canvas || canvas.width === 0) continue;
            try {
                var _ch=null,_rs=false,_w=canvas.width,_h=canvas.height;try{if(mode!=='D1557'&&mode!=='D6925'&&window.Chart&&Chart.getChart){_ch=Chart.getChart(canvas);if(_ch){_ch.stop();_ch.resize(900,480);_rs=true;_w=canvas.width;_h=canvas.height}}}catch(e){setTimeout(function(){throw new Error('RS:'+e)},0);_ch=null}var dataUrl = canvas.toDataURL('image/png');if(_rs){try{_ch.stop();_ch.resize()}catch(e){}}
                var base64  = dataUrl.replace(/^data:image\/png;base64,/, '');
                images.push({ base64: base64, w: _w, h: _h, label: ids[i] });
            } catch(e) { console.warn('Chart capture failed:', ids[i], e); }
        }
        if (!images.length) return;

        // Section header row
        blankRow();
        R++;
        var hdr = ws.getRow(R);
        var hc = hdr.getCell(1);
        hc.value = labelText || '📈 الرسم البياني — Chart';
        hc.font = { bold: true, size: 11, color: { argb: 'FFFFFFFF' }, name: 'Cairo' };
        hc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E3A5F' } };
        hc.alignment = { horizontal: 'right', vertical: 'middle', readingOrder: 2 };
        hdr.height = 22;
        ws.mergeCells(R, 1, R, 8);

        // For each chart image: calculate cell span and embed
        for (var j = 0; j < images.length; j++) {
            var img = images[j];
            // Target width ≈ 8 columns wide, maintain aspect ratio
            var targetW = 900; // px approx for 8 cols
            var aspect  = img.h / img.w;
            var targetH = Math.round(targetW * aspect);
            // Rows needed (each row ≈ 20px height → use 15px for calc)
            var rowsNeeded = Math.ceil(targetH / 18) + 1;

            var startRow = R + 1;
            for (var k = 0; k < rowsNeeded; k++) {
                var rr = ws.getRow(startRow + k);
                rr.height = 18;
            }

            var imgId = wb.addImage({ base64: img.base64, extension: 'png' });
            ws.addImage(imgId, {
                tl: { col: 0, row: startRow - 1 },
                br: { col: 8, row: startRow + rowsNeeded - 1 },
                editAs: 'oneCell'
            });

            R = startRow + rowsNeeded;
        }
        blankRow();
    }

    /* ── 2. Palette ── */
    var C = {
        navyDark:'1E3A5F', navyMid:'2D5A87', orange:'EA580C',
        green:'059669',    teal:'0D9488',     purple:'7C3AED',
        red:'DC2626',      amber:'D97706',    blue:'1D4ED8',
        cyan:'0891B2',     grayBg:'F3F4F6',   greenBg:'F0FDF4',
        amberBg:'FEFCE8',  white:'FFFFFF'
    };
    var THIN  = { style:'thin', color:{argb:'FFCCCCCC'} };
    var BORD  = { top:THIN, bottom:THIN, left:THIN, right:THIN };
    var R = 0;

    /* ── 3. DOM helpers ── */
    function _g(id) {
        var el=document.getElementById(id); if(!el) return '—';
        var t=el.textContent.trim(); return (t===''||t==='-'||t==='—')?'—':t;
    }
    function _v(id) {
        var el=document.getElementById(id); if(!el) return '—';
        return (el.value===undefined||el.value==='')?'—':el.value;
    }

    /* ── 4. Style helper ── */
    function S(cell, opts) {
        if (opts.font)  cell.font  = opts.font;
        if (opts.fill)  cell.fill  = {type:'pattern',pattern:'solid',fgColor:{argb:'FF'+opts.fill}};
        cell.alignment = opts.align || {vertical:'middle',horizontal:'right',readingOrder:2,wrapText:true};
        cell.border    = BORD;
    }

    /* ── 5. Row builders ── */
    function titleRow(text, fill) {
        R++; var row=ws.getRow(R); row.height=34;
        var c=row.getCell(1); c.value=text;
        S(c,{font:{bold:true,size:14,color:{argb:'FFFFFFFF'},name:'Cairo'},fill:fill,
             align:{vertical:'middle',horizontal:'center',wrapText:true,readingOrder:2}});
        ws.mergeCells(R,1,R,8);
    }
    function secHdr(text, fill) {
        R++; var row=ws.getRow(R); row.height=24;
        var c=row.getCell(1); c.value=text;
        S(c,{font:{bold:true,size:10,color:{argb:'FFFFFFFF'},name:'Cairo'},fill:fill,
             align:{vertical:'middle',horizontal:'right',readingOrder:2}});
        ws.mergeCells(R,1,R,8);
    }
    function blankRow(){ R++; ws.getRow(R).height=6; }
    function lvRow(label, value) {
        R++; var row=ws.getRow(R); row.height=20;
        var lc=row.getCell(1); lc.value=label;
        S(lc,{font:{bold:true,size:9,name:'Cairo'},fill:C.grayBg,
              align:{vertical:'middle',horizontal:'right',readingOrder:2}});
        var vc=row.getCell(2);
        vc.value=(value===undefined||value===null||value==='')?'—':value;
        S(vc,{font:{bold:true,size:9,color:{argb:'FF'+C.green},name:'Cairo'},fill:C.greenBg,
              align:{vertical:'middle',horizontal:'center'}});
        ws.mergeCells(R,2,R,8);
    }
    function tblHdr(headers, fills) {
        R++; var row=ws.getRow(R); row.height=26;
        headers.forEach(function(h,i){
            var c=row.getCell(i+1); c.value=h||'';
            S(c,{font:{bold:true,size:9,color:{argb:'FFFFFFFF'},name:'Cairo'},
                 fill:fills?fills[i]||C.navyDark:C.navyDark,
                 align:{vertical:'middle',horizontal:'center',wrapText:true}});
        });
    }
    function tblRow(vals, alt, boldFirst) {
        R++; var row=ws.getRow(R); row.height=18;
        vals.forEach(function(v,i){
            var c=row.getCell(i+1);
            c.value=(v===undefined||v===null)?'':v;
            S(c,{font:{bold:(boldFirst&&i===0),size:9,name:'Cairo'},
                 fill:alt?'F9FAFB':C.white,
                 align:{vertical:'middle',horizontal:i===0?'right':'center',
                        readingOrder:i===0?2:1,wrapText:true}});
        });
    }
    function bigRow(items, fillColor) {
        R++; var row=ws.getRow(R); row.height=34;
        items.forEach(function(it){
            var c=row.getCell(it.col); c.value=it.value;
            S(c,{font:{bold:true,size:it.size||15,
                       color:{argb:'FF'+(it.color||C.green)},name:'Cairo'},
                 fill:fillColor||C.amberBg,
                 align:{vertical:'middle',horizontal:'center',wrapText:true}});
        });
    }

    /* ── 6. Global header ── */
    var today = new Date().toLocaleDateString('ar-SA',
        {year:'numeric',month:'long',day:'numeric'});
    titleRow('🔬 منظومة القصبي للاختبارات الجيوتقنية والمواد — Elkasaby Geotechnical & Materials Testing System', C.navyDark);
    R++;
    var hRow=ws.getRow(R); hRow.height=15;
    var dc=hRow.getCell(1);
    dc.value='المطور: م. محمد القصبي  |  Developer: Eng. Mohammed Elkasaby';
    dc.font={italic:true,size:8,color:{argb:'FF6B7280'},name:'Cairo'};
    dc.alignment={horizontal:'right',readingOrder:2};
    dc.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF8FAFC'}};
    ws.mergeCells(R,1,R,5);
    var dtc=hRow.getCell(6);
    dtc.value='تاريخ التقرير: '+today;
    dtc.font={italic:true,size:8,color:{argb:'FF6B7280'},name:'Cairo'};
    dtc.alignment={horizontal:'center'};
    dtc.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF8FAFC'}};
    ws.mergeCells(R,6,R,8);
    blankRow();

    /* ══════════════════════════════════════════════════════════
       تبويب D6913 — تدرج حبيبي
       ══════════════════════════════════════════════════════════ */
    if (mode === 'D6913') {
        titleRow('📊 تحليل التدرج الحبيبي — Particle-Size Distribution | ASTM D6913/D6913M-17', C.navyDark);
        blankRow();

        secHdr('① بيانات العينة — Sample Information', C.navyMid);
        lvRow('رقم العينة / Sample ID',        _v('sampleId'));
        lvRow('تاريخ الاختبار / Test Date',     _v('testDate'));
        lvRow('وحدة الكتلة / Mass Unit',        _v('massUnit'));
        var selM=document.querySelector('input[name="method"]:checked');
        lvRow('طريقة الغربلة / Method', selM?selM.value:'—');
        lvRow('منخل الفصل / Separator', (_g('selectedSeparatorDisplay')!=='—')?_g('selectedSeparatorDisplay'):'فصل واحد');
        lvRow('ملاحظات / Notes', _v('notes'));
        blankRow();

        secHdr('② جدول التدرج النهائي — Final Gradation Table', C.orange);
        tblHdr(
            ['المنخل\nSieve','الفتحة\nmm','MR\n(g)','CMR\n(g)','%Ret\nمحتجز%','Cum%\nتراكمي%','%Pass\nمار%',''],
            [C.orange,C.orange,C.orange,C.orange,C.orange,C.orange,C.orange,'FFFFFF']
        );
        var fRows=document.querySelectorAll('#finalTableBody tr');
        if (fRows.length) {
            fRows.forEach(function(tr,idx){
                var vals=Array.from(tr.querySelectorAll('td')).map(function(td){
                    var sp=td.querySelector('.separator-badge');
                    var t=sp?td.textContent.replace(sp.textContent,'').trim():td.textContent.trim();
                    return t||'—';
                });
                while(vals.length<7) vals.push(''); vals.push('');
                tblRow(vals.slice(0,8),idx%2===1,true);
            });
        } else {
            R++; ws.getRow(R).getCell(1).value='⚠️ اضغط "احسب" أولاً لتوليد الجدول';
            ws.getRow(R).getCell(1).font={italic:true,size:9,color:{argb:'FFDC2626'}};
            ws.mergeCells(R,1,R,8);
        }
        blankRow();

        secHdr('③ معاملات التدرج — Gradation Parameters', C.teal);
        tblHdr(
            ['D₁₀ (mm)','D₃₀ (mm)','D₆₀ (mm)','Cu','Cc','','',''],
            [C.teal,C.teal,C.teal,C.teal,C.teal,'FFFFFF','FFFFFF','FFFFFF']
        );
        R++; var gpr=ws.getRow(R); gpr.height=28;
        [{id:'d10Value',col:1},{id:'d30Value',col:2},{id:'d60Value',col:3},
         {id:'cuValue',col:4},{id:'ccValue',col:5}].forEach(function(it){
            var c=gpr.getCell(it.col); c.value=_g(it.id);
            S(c,{font:{bold:true,size:14,color:{argb:'FF'+C.teal},name:'Cairo'},
                 fill:'F0FDFA',align:{vertical:'middle',horizontal:'center'}});
        });
        await addChartToSheet('gradationChart', '④ منحنى التدرج الحبيبي — Particle-Size Distribution Curve');
    }

    /* ══════════════════════════════════════════════════════════
       تبويب D4318 — حدود أتربرج
       ══════════════════════════════════════════════════════════ */
    else if (mode === 'D4318') {
        titleRow('🏋️ حدود أتربرج — Atterberg Limits | ASTM D4318-17e1', C.purple);
        blankRow();

        secHdr('① بيانات العينة — Sample Information', '7C3AED');
        lvRow('رقم العينة / Sample ID', _v('d4318_sampleId'));
        lvRow('تاريخ الاختبار / Date',  _v('d4318_testDate'));
        lvRow('الطريقة / Method',        _v('d4318_method'));
        var np=document.getElementById('isNonPlastic');
        lvRow('غير لدنة / NP', (np&&np.checked)?'نعم / Yes':'لا / No');
        blankRow();

        secHdr('② جدول حد السيولة — Liquid Limit (Casagrande)', '3B82F6');
        tblHdr(
            ['N ضربات','Tare (g)','Wet+Tare (g)','Dry+Tare (g)','Water (g)','Dry Soil (g)','w%',''],
            ['3B82F6','3B82F6','3B82F6','3B82F6','EAB308','EAB308','16A34A','FFFFFF']
        );
        var llR=document.querySelectorAll('#d4318_llBody tr');
        if(llR.length){
            llR.forEach(function(tr,idx){
                var vals=Array.from(tr.querySelectorAll('td')).map(function(td){
                    var inp=td.querySelector('input'); return inp?(inp.value||'—'):td.textContent.trim()||'—';
                });
                while(vals.length<7) vals.push(''); vals.push('');
                tblRow(vals.slice(0,8),idx%2===1,true);
            });
        } else {
            R++; ws.getRow(R).getCell(1).value='⚠️ لم تُدخَل بيانات LL بعد';
            ws.getRow(R).getCell(1).font={italic:true,size:9,color:{argb:'FFDC2626'}};
            ws.mergeCells(R,1,R,8);
        }
        blankRow();

        secHdr('③ جدول حد اللدونة — Plastic Limit (Thread Rolling)', '7C3AED');
        tblHdr(
            ['Roll#','Tare (g)','Wet+Tare (g)','Dry+Tare (g)','Water (g)','Dry Soil (g)','w%',''],
            ['7C3AED','7C3AED','7C3AED','7C3AED','EAB308','EAB308','16A34A','FFFFFF']
        );
        var plR=document.querySelectorAll('#d4318_plBody tr');
        if(plR.length){
            plR.forEach(function(tr,idx){
                var vals=Array.from(tr.querySelectorAll('td')).map(function(td){
                    var inp=td.querySelector('input'); return inp?(inp.value||'—'):td.textContent.trim()||'—';
                });
                while(vals.length<7) vals.push(''); vals.push('');
                tblRow(vals.slice(0,8),idx%2===1,true);
            });
        } else {
            R++; ws.getRow(R).getCell(1).value='⚠️ لم تُدخَل بيانات PL بعد';
            ws.getRow(R).getCell(1).font={italic:true,size:9,color:{argb:'FFDC2626'}};
            ws.mergeCells(R,1,R,8);
        }
        blankRow();

        secHdr('④ النتائج النهائية — Final Results', C.green);
        tblHdr(
            ['LL — حد السيولة (%)','PL — حد اللدونة (%)','PI — دليل اللدونة (%)','التصنيف / Classification','','','',''],
            ['3B82F6','7C3AED','EA580C','059669','FFFFFF','FFFFFF','FFFFFF','FFFFFF']
        );
        bigRow([
            {col:1,value:_g('d4318_LL_val'),color:'1D4ED8',size:18},
            {col:2,value:_g('d4318_PL_val'),color:'7C3AED',size:18},
            {col:3,value:_g('d4318_PI_val'),color:'EA580C',size:18},
            {col:4,value:_g('d4318_classification'),color:'059669',size:10}
        ],'FFF0F9FF');
        await addChartToSheet('d4318_chart', '④ منحنى حدود أتربرج — Atterberg Limits Flow Curve');
    }

    /* ══════════════════════════════════════════════════════════
       تبويب D1557 — الدمك المعدل
       ══════════════════════════════════════════════════════════ */
    else if (mode === 'D1557') {
        titleRow('🔨 الدمك المعدل — Modified Proctor | ASTM D1557-12(2021)', C.orange);
        blankRow();

        secHdr('① بيانات المشروع والعينة — Project & Sample Information', C.blue);
        lvRow('اسم المشروع / Project',       _v('gpi_project')    || _v('prc_projectName'));
        lvRow('رقم التقرير / Report No.',    _v('gpi_reportNo')   || _v('prc_reportNo'));
        lvRow('العميل / Client',              _v('gpi_client')     || _v('prc_client'));
        lvRow('رقم العينة / Sample ID',       _v('gpi_sampleId')   || _v('proctor_sampleId'));
        lvRow('تاريخ الاختبار / Test Date',   _v('gpi_testDate')   || _v('proctor_testDate'));
        lvRow('الموقع / Location',             _v('gpi_location')   || _v('prc_location'));
        lvRow('العمق / Depth (m)',             _v('prc_depth'));
        lvRow('الطريقة / Method',              _v('proctor_method'));
        lvRow('حجم القالب / Mold Vol. (cm³)', _v('moldVol_value'));
        lvRow('Gs — الكثافة النوعية',         _v('Gs_input'));
        blankRow();

        secHdr('② جدول المحتوى المائي — Water Content Table (5 Points)', 'F97316');
        tblHdr(
            ['البيان / Parameter','P1','P2','P3','P4','P5','',''],
            ['F97316','F97316','F97316','F97316','F97316','F97316','FFFFFF','FFFFFF']
        );
        [
            {label:'Wet+Tare (g)',          ids:['wcWetTare_1','wcWetTare_2','wcWetTare_3','wcWetTare_4','wcWetTare_5'],  inp:true},
            {label:'Dry+Tare (g)',           ids:['wcDryTare_1','wcDryTare_2','wcDryTare_3','wcDryTare_4','wcDryTare_5'],  inp:true},
            {label:'Tare (g)',               ids:['wcTare_1','wcTare_2','wcTare_3','wcTare_4','wcTare_5'],                  inp:true},
            {label:'Mw — الماء (g)',         ids:['wcWater_1','wcWater_2','wcWater_3','wcWater_4','wcWater_5'],            inp:false},
            {label:'Ms — تربة جافة (g)',     ids:['wcDrySoil_1','wcDrySoil_2','wcDrySoil_3','wcDrySoil_4','wcDrySoil_5'],inp:false},
            {label:'w% (محسوب)',             ids:['w_1','w_2','w_3','w_4','w_5'],                                          inp:false}
        ].forEach(function(p,idx){
            var row=[p.label];
            p.ids.forEach(function(id){
                var el=document.getElementById(id);
                row.push(el?(p.inp?(el.value||'—'):el.textContent.trim()||'—'):'—');
            });
            while(row.length<8) row.push('');
            tblRow(row.slice(0,8),idx%2===1,true);
        });
        blankRow();

        secHdr('③ جدول الكثافة — Density/Compaction Table (5 Points)', C.navyDark);
        tblHdr(
            ['البيان / Parameter','P1','P2','P3','P4','P5','',''],
            [C.navyDark,C.navyDark,C.navyDark,C.navyDark,C.navyDark,C.navyDark,'FFFFFF','FFFFFF']
        );
        [
            {label:'Mt — قالب+تربة رطبة (g)', ids:['moldWet_1_g','moldWet_2_g','moldWet_3_g','moldWet_4_g','moldWet_5_g'], inp:true},
            {label:'ρm — كثافة رطبة (محسوب)', ids:['out_moist_1','out_moist_2','out_moist_3','out_moist_4','out_moist_5'], inp:false},
            {label:'ρd — كثافة جافة (محسوب)', ids:['out_dry_1','out_dry_2','out_dry_3','out_dry_4','out_dry_5'],            inp:false}
        ].forEach(function(p,idx){
            var row=[p.label];
            p.ids.forEach(function(id){
                var el=document.getElementById(id);
                row.push(el?(p.inp?(el.value||'—'):el.textContent.trim()||'—'):'—');
            });
            while(row.length<8) row.push('');
            tblRow(row.slice(0,8),idx%2===1,true);
        });
        blankRow();

        secHdr('④ النتائج الرئيسية — OMC & MDD', C.green);
        tblHdr(
            ['OMC — المحتوى المائي الأمثل (%)','MDD — الكثافة الجافة القصوى','الوحدة','','','','',''],
            [C.green,C.green,C.green,'FFFFFF','FFFFFF','FFFFFF','FFFFFF','FFFFFF']
        );
        bigRow([
            {col:1,value:_g('omcResult'),color:'C2410C',size:18},
            {col:2,value:_g('mddResult'),color:'1D4ED8',size:18},
            {col:3,value:_g('mddUnit'),  color:'4B5563',size:10}
        ],C.amberBg);

        var corrSec=document.getElementById('correctedResultsSection');
        if(corrSec&&!corrSec.classList.contains('hidden')){
            blankRow();
            secHdr('⑤ تصحيح D4718 — Oversize Corrected Results', C.amber);
            tblHdr(
                ['البيان','القيمة الأصلية','المصححة','الفرق','','','',''],
                [C.amber,C.amber,C.amber,C.amber,'FFFFFF','FFFFFF','FFFFFF','FFFFFF']
            );
            tblRow(['OMC (%)',_g('omcOriginal'),_g('omcCorrectedTable'),_g('omcDiff'),'','','',''],false,true);
            tblRow(['MDD',    _g('mddOriginal'),_g('mddCorrectedTable'),_g('mddDiff'),'','','',''],true, true);
        }
        await addChartToSheet('proctorChart', '⑤ منحنى الدمك — Compaction Curve (w% vs MDD)');
    }

    /* ══════════════════════════════════════════════════════════
       تبويب D2216 — محتوى مائي
       ══════════════════════════════════════════════════════════ */
    else if (mode === 'D2216') {
        titleRow('💧 تحديد المحتوى المائي — Water Content | ASTM D2216-19', C.cyan);
        blankRow();

        secHdr('① بيانات العينة — Sample Information', C.cyan);
        lvRow('رقم العينة / Sample ID',     _v('d2216_sampleId'));
        lvRow('تاريخ الاختبار / Test Date', _v('d2216_testDate'));
        lvRow('الطريقة / Method',            _v('d2216_method'));
        lvRow('درجة حرارة الفرن (°C)',       _v('d2216_ovenTemp'));
        lvRow('ملاحظات / Notes',             _v('d2216_notes'));
        blankRow();

        secHdr('② بيانات الاختبار — Test Data (3 Determinations)', '164E63');
        tblHdr(
            ['البيان / Parameter','علبة 1','علبة 2','علبة 3','','','',''],
            ['164E63','164E63','164E63','164E63','FFFFFF','FFFFFF','FFFFFF','FFFFFF']
        );
        [
            {label:'Mc — كتلة العلبة (g)',   ids:['d2216_Mc_1','d2216_Mc_2','d2216_Mc_3'],      inp:true},
            {label:'Mcms — رطب+علبة (g)',   ids:['d2216_Mcms_1','d2216_Mcms_2','d2216_Mcms_3'],  inp:true},
            {label:'Mcds — جاف+علبة (g)',   ids:['d2216_Mcds_1','d2216_Mcds_2','d2216_Mcds_3'],  inp:true},
            {label:'Mw — كتلة الماء (g)',   ids:['d2216_Mw_1','d2216_Mw_2','d2216_Mw_3'],        inp:false},
            {label:'Ms — تربة جافة (g)',     ids:['d2216_Ms_1','d2216_Ms_2','d2216_Ms_3'],        inp:false},
            {label:'w% — المحتوى المائي',   ids:['d2216_w_1','d2216_w_2','d2216_w_3'],            inp:false}
        ].forEach(function(f,idx){
            var row=[f.label];
            f.ids.forEach(function(id){
                var el=document.getElementById(id);
                row.push(el?(f.inp?(el.value||'—'):el.textContent.trim()||'—'):'—');
            });
            while(row.length<8) row.push('');
            tblRow(row.slice(0,8),idx%2===1,true);
        });
        blankRow();

        secHdr('③ النتائج — Results', C.green);
        tblHdr(
            ['w% علبة 1','w% علبة 2','w% علبة 3','المتوسط / Average w%','','','',''],
            [C.teal,C.teal,C.teal,C.green,'FFFFFF','FFFFFF','FFFFFF','FFFFFF']
        );
        bigRow([
            {col:1,value:_g('d2216_result_w1'),color:C.teal, size:16},
            {col:2,value:_g('d2216_result_w2'),color:C.teal, size:16},
            {col:3,value:_g('d2216_result_w3'),color:C.teal, size:16},
            {col:4,value:_g('d2216_result_avg'),color:C.green,size:18}
        ],C.greenBg);
    }

    /* ══════════════════════════════════════════════════════════
       تبويب D854 — الكثافة النوعية
       ══════════════════════════════════════════════════════════ */
    else if (mode === 'D854') {
        titleRow('⚖️ الكثافة النوعية — Specific Gravity | ASTM D854', 'B45309');
        blankRow();

        secHdr('① بيانات الاختبار — Test Data (Test No. 1)', 'B45309');
        lvRow('درجة الحرارة T (°C)',              _v('d854_T'));
        lvRow('Ms — كتلة التربة الجافة (g)',       _v('d854_Ms'));
        lvRow('Mpws — فلاسك+تربة+ماء (g)',        _v('d854_Mpws'));
        var dm=document.querySelector('input[name="d854_mode"]:checked');
        lvRow('طريقة الإدخال', dm?(dm.value==='MpVp'?'Mp + Vp':'W₁ مباشر'):'—');
        blankRow();

        secHdr('② نتائج الحساب — Calculation Results', C.green);
        tblHdr(
            ['البيان / Item','القيمة / Value','','','','','',''],
            [C.navyDark,C.green,'FFFFFF','FFFFFF','FFFFFF','FFFFFF','FFFFFF','FFFFFF']
        );
        [
            {label:'W₁ — فلاسك+ماء حتى العلامة (g)',            id:'d854_W1'},
            {label:'W₂ — فلاسك+تربة+ماء حتى العلامة (g)',      id:'d854_W2'},
            {label:'Ws — كتلة التربة الجافة (g)',                id:'d854_Ws'},
            {label:'Ww — كتلة الماء المكافئ لحجم الحبيبات (g)', id:'d854_Ww'},
            {label:'Gs(T)  =  Ws / Ww  [at T°C]',               id:'d854_Gt'},
            {label:'✅  Gs(20°C)  =  Gs(T) × K  [corrected]',   id:'d854_G20'}
        ].forEach(function(it,idx){
            tblRow([it.label,_g(it.id),'','','','','',''],idx%2===1,true);
        });
    }

    /* ══════════════════════════════════════════════════════════
       تبويب SoilClass — USCS + AASHTO
       ══════════════════════════════════════════════════════════ */
    else if (mode === 'SoilClass') {
        titleRow('🏗️ تصنيف التربة — Soil Classification | USCS (D2487) + AASHTO', C.teal);
        blankRow();

        secHdr('① بيانات الإدخال — Input Data (Auto-Read)', '0D9488');
        lvRow('% Fines — الغرامات (No.200)',  _g('sc_fines'));
        lvRow('% Passing No.4',                _g('sc_passNo4'));
        lvRow('% Passing No.10',               _g('sc_passNo10'));
        lvRow('% Passing No.40',               _g('sc_passNo40'));
        lvRow('Cu / Cc',                       _g('sc_CuCc'));
        lvRow('LL — حد السيولة',               _g('sc_LL'));
        lvRow('PL — حد اللدونة',               _g('sc_PL'));
        lvRow('PI — دليل اللدونة',             _g('sc_PI'));
        var pb=document.getElementById('uscs_proctorData');
        if(pb&&!pb.classList.contains('hidden')){
            lvRow('OMC (%)',  _g('uscs_OMC'));
            lvRow('MDD',      _g('uscs_MDD')+' '+_g('uscs_MDD_unit'));
        }
        blankRow();

        secHdr('② تصنيف USCS — Unified Soil Classification System (ASTM D2487)', C.blue);
        tblHdr(
            ['الرمز\nSymbol','الوصف\nDescription','الاسم بالعربي','نوع التربة','A-Line','ملاحظات','',''],
            [C.blue,C.blue,C.blue,C.blue,C.blue,C.blue,'FFFFFF','FFFFFF']
        );
        R++; var ur=ws.getRow(R); ur.height=30;
        [{id:'sc_uscs_symbol',col:1,sz:18},{id:'sc_uscs_desc',col:2,sz:9},
         {id:'sc_uscs_name_ar',col:3,sz:9},{id:'sc_uscs_type',col:4,sz:9},
         {id:'sc_uscs_aline',col:5,sz:9},{id:'sc_uscs_notes',col:6,sz:8}
        ].forEach(function(it){
            var c=ur.getCell(it.col); c.value=_g(it.id);
            S(c,{font:{bold:true,size:it.sz,color:{argb:'FF'+C.blue},name:'Cairo'},
                 fill:'EFF6FF',align:{vertical:'middle',horizontal:'center',wrapText:true}});
        });
        blankRow();

        secHdr('③ تصنيف AASHTO', C.green);
        tblHdr(
            ['المجموعة\nGroup','الوصف\nDescription','GI — دليل المجموعة','التقييم\nEvaluation','','','',''],
            [C.green,C.green,C.green,C.green,'FFFFFF','FFFFFF','FFFFFF','FFFFFF']
        );
        R++; var ar=ws.getRow(R); ar.height=32;
        [{id:'sc_aashto_group',col:1,sz:18},{id:'sc_aashto_desc',col:2,sz:9},
         {id:'sc_aashto_gi',col:3,sz:15},{id:'sc_aashto_eval',col:4,sz:9}
        ].forEach(function(it){
            var c=ar.getCell(it.col); c.value=_g(it.id);
            S(c,{font:{bold:true,size:it.sz,color:{argb:'FF'+C.green},name:'Cairo'},
                 fill:'ECFDF5',align:{vertical:'middle',horizontal:'center',wrapText:true}});
        });
    }

    /* ══════════════════════════════════════════════════════════
       تبويب CBR — نسبة تحمل كاليفورنيا
       ══════════════════════════════════════════════════════════ */
    else if (mode === 'CBR') {
        titleRow('🚜 نسبة تحمل كاليفورنيا — CBR | ASTM D1883', C.red);
        blankRow();

        secHdr('① بيانات المشروع والحلقة — Project & Ring Information', C.blue);
        lvRow('اسم المشروع / Project',           _v('cbr_projectName'));
        lvRow('رقم العينة / Sample ID',           _v('cbr_sampleId'));
        lvRow('تاريخ الاختبار / Test Date',       _v('cbr_testDate'));
        lvRow('المهندس / Engineer',               _v('cbr_engineer'));
        lvRow('رقم الحلقة / Ring No.',             _v('cbr_ringNo'));
        lvRow('معامل الحلقة / Ring Factor',       _v('cbr_ringFactor'));
        lvRow('مساحة الكباسة / Piston Area (cm²)',_v('cbr_pistonArea'));
        var cc=document.querySelector('input[name="cbr_soakCondition"]:checked');
        lvRow('حالة العينة',cc?(cc.value==='soaked'?'منقوع / Soaked':'غير منقوع / Unsoaked'):'—');
        lvRow('MDD مرجع الدمك (g/cm³)', _v('cbr_MDD'));
        lvRow('OMC مرجع الدمك (%)',     _v('cbr_OMC'));
        blankRow();

        var nM=parseInt((document.querySelector('input[name="cbrTemplateCount"]:checked')||{}).value||'1');
        var mL=['E1 — 56 ضربة','E2 — 25 ضربة','E3 — 10 ضربات'].slice(0,nM);
        function mHdr(){ var h=['المتغير / Variable'].concat(mL); while(h.length<8) h.push(''); return h; }
        function mFill(c){ var f=Array(8).fill(c); return f; }

        secHdr('② بيانات الدمك — Compaction Input Data', 'F97316');
        tblHdr(mHdr(), mFill('F97316'));
        [
            {label:'Mm — القالب الفارغ (g)',    ids:['cbrMmE1','cbrMmE2','cbrMmE3']},
            {label:'Mw — قالب+تربة رطبة (g)',  ids:['cbrMwE1','cbrMwE2','cbrMwE3']},
            {label:'Vm — حجم القالب (cm³)',     ids:['cbrVmE1','cbrVmE2','cbrVmE3']},
            {label:'w% — المحتوى المائي',        ids:['cbrWaterE1','cbrWaterE2','cbrWaterE3']},
            {label:'hi — ارتفاع مبدئي (mm)',     ids:['cbrHeightInitE1','cbrHeightInitE2','cbrHeightInitE3']},
            {label:'hf — ارتفاع نهائي (mm)',     ids:['cbrHeightFinE1','cbrHeightFinE2','cbrHeightFinE3']}
        ].forEach(function(p,idx){
            var row=[p.label];
            p.ids.slice(0,nM).forEach(function(id){ var el=document.getElementById(id); row.push(el?(el.value||'—'):'—'); });
            while(row.length<8) row.push('');
            tblRow(row,idx%2===1,true);
        });
        blankRow();

        secHdr('③ نتائج الكثافة والانتفاش — Density & Swell Results', C.navyDark);
        tblHdr(mHdr(), mFill(C.navyDark));
        [
            {label:'ρd — كثافة جافة (g/cm³)',  ids:['cbrRhoDryE1','cbrRhoDryE2','cbrRhoDryE3']},
            {label:'PCF — وزن وحدة (lb/ft³)',   ids:['cbrPCFE1','cbrPCFE2','cbrPCFE3']},
            {label:'γd (kN/m³)',                 ids:['cbrKNm3E1','cbrKNm3E2','cbrKNm3E3']},
            {label:'Swell% — الانتفاش',          ids:['cbrSwellE1','cbrSwellE2','cbrSwellE3']},
            {label:'% الدمك / Compaction',       ids:['cbrCompE1','cbrCompE2','cbrCompE3']}
        ].forEach(function(p,idx){
            var row=[p.label];
            p.ids.slice(0,nM).forEach(function(id){ row.push(_g(id)); });
            while(row.length<8) row.push('');
            tblRow(row,idx%2===1,true);
        });
        blankRow();

        secHdr('④ بيانات الاختراق — Full Penetration Data (11 Points)', '7C3AED');
        var ph=['#','الاختراق (in)'].concat(mL.map(function(m){return m+'\nضغط';}));
        while(ph.length<8) ph.push('');
        tblHdr(ph, mFill('7C3AED'));
        [
            {pt:'025',lbl:'0.025″ (0.64mm)'},  {pt:'050',lbl:'0.050″ (1.27mm)'},
            {pt:'075',lbl:'0.075″ (1.91mm)'},  {pt:'100',lbl:'★ 0.100″ (2.54mm)'},
            {pt:'125',lbl:'0.125″ (3.18mm)'},  {pt:'150',lbl:'0.150″ (3.81mm)'},
            {pt:'175',lbl:'0.175″ (4.45mm)'},  {pt:'200',lbl:'★ 0.200″ (5.08mm)'},
            {pt:'300',lbl:'0.300″ (7.62mm)'},  {pt:'400',lbl:'0.400″ (10.16mm)'},
            {pt:'500',lbl:'0.500″ (12.70mm)'}
        ].forEach(function(p,idx){
            var row=[idx+1,p.lbl];
            ['E1','E2','E3'].slice(0,nM).forEach(function(en){
                var el=document.getElementById('penetration'+p.pt+en+'pressure');
                row.push(el?(el.value||'—'):'—');
            });
            while(row.length<8) row.push('');
            tblRow(row,idx%2===1,false);
        });
        blankRow();

        secHdr('⑤ نتائج CBR النهائية ✅ — Final CBR Results', C.red);
        tblHdr(mHdr(), mFill(C.red));
        [
            {label:'CBR @ 0.1″ (2.54mm) %',              ids:['cbrValue01E1','cbrValue01E2','cbrValue01E3']},
            {label:'CBR @ 0.2″ (5.08mm) %',              ids:['cbrValue02E1','cbrValue02E2','cbrValue02E3']},
            {label:'✅ CBR النهائي / Final (الأعلى) %', ids:['cbrFinalE1','cbrFinalE2','cbrFinalE3']},
            {label:'ρd عند الاختبار (g/cm³)',             ids:['cbrDdAtTestE1','cbrDdAtTestE2','cbrDdAtTestE3']}
        ].forEach(function(p,idx){
            var row=[p.label];
            p.ids.slice(0,nM).forEach(function(id){ row.push(_g(id)); });
            while(row.length<8) row.push('');
            tblRow(row,idx%2===1,true);
        });
        // CBR has multiple charts — embed all available
        await addChartToSheet(
            ['cbrPenetrationChart','cbrDensityChart','cbrSwellChart','cbrVsDensityChart'],
            '⑥ الرسوم البيانية — CBR Load-Penetration & Density Curves'
        );
    }

    /* ══════════════════════════════════════════════════════════
       تبويب D422 — الهيدروميتر
       ══════════════════════════════════════════════════════════ */
    else if (mode === 'D422') {
        titleRow('🧪 تحليل الهيدروميتر — Hydrometer Analysis | ASTM D7928-17', '7C3AED');
        blankRow();

        secHdr('① إعدادات الاختبار — Test Settings', '7C3AED');
        lvRow('نوع الهيدروميتر / Type',          _v('d422HydrometerType'));
        lvRow('Gs — الكثافة النوعية',            _v('d422Gs'));
        lvRow('T — درجة الحرارة (°C)',            _v('d422Temp'));
        lvRow('% Passing No.10',                  _v('d422PassNo10'));
        lvRow('Mm — الكتلة الرطبة (g)',           _v('d422Wair'));
        lvRow('wc (%)',  _v('d422Wc'));
        blankRow();

        secHdr('② نتائج جدول الهيدروميتر — Hydrometer Results Table', '5B21B6');
        tblHdr(
            ['t (min)','R — قراءة','R_c — مصحح','L (cm)','D (mm)','% Passing','',''],
            ['5B21B6','5B21B6','5B21B6','5B21B6','5B21B6','5B21B6','FFFFFF','FFFFFF']
        );
        var hR=document.querySelectorAll('#d422ResultsTableBody tr, #d422ResultsTable tbody tr');
        if(hR.length){
            hR.forEach(function(tr,idx){
                var vals=Array.from(tr.querySelectorAll('td')).map(function(td){return td.textContent.trim();});
                while(vals.length<8) vals.push('');
                tblRow(vals.slice(0,8),idx%2===1,false);
            });
        } else {
            R++; ws.getRow(R).getCell(1).value='⚠️ اضغط "احسب نتائج الهيدروميتر" أولاً';
            ws.getRow(R).getCell(1).font={italic:true,size:9,color:{argb:'FFDC2626'}};
            ws.mergeCells(R,1,R,8);
        }
    }

    /* ══════════════════════════════════════════════════════════
       تبويب SandCone — كثافة حقلية ASTM D1556
       ══════════════════════════════════════════════════════════ */
    else if (mode === 'SandCone') {

        /* ── حفظ بيانات النقطة الحالية أولاً ── */
        if (typeof saveSCPointInputs === 'function') saveSCPointInputs(typeof scCurrentPoint !== 'undefined' ? scCurrentPoint : 1);
        if (typeof calcAllSandCone  === 'function') calcAllSandCone();

        /* ── عنوان التبويب ── */
        titleRow('🏺 اختبار الكثافة الحقلية — Sand Cone Field Density Test | ASTM D1556 / D1556M', 'B45309');
        blankRow();

        /* ─── ① بيانات المشروع من الهيدر ─── */
        secHdr('① بيانات المشروع — Project Information (Global Header)', C.navyDark);
        lvRow('اسم المشروع / Project Name',      _v('gpi_project'));
        lvRow('اسم العميل / Client',             _v('gpi_client'));
        lvRow('الموقع / Location',               _v('gpi_location'));
        lvRow('رقم التقرير / Report No.',        _v('gpi_reportNo'));
        lvRow('رقم العينة / Sample ID',          _v('gpi_sampleId'));
        lvRow('المهندس / Engineer',              _v('gpi_engineer'));
        lvRow('تاريخ الاختبار / Test Date',      _v('gpi_testDate'));
        lvRow('تاريخ التقرير / Report Date',     _v('gpi_reportDate'));
        lvRow('درجة حرارة المختبر / Lab Temp (°C)', _v('gpi_ambTemp'));
        lvRow('الرطوبة النسبية / Humidity (%)',  _v('gpi_humidity'));
        lvRow('ملاحظات / Remarks',               _v('gpi_remarks'));
        blankRow();

        /* ─── ② مرجع الدمك ─── */
        secHdr('② مرجع الدمك — Proctor Reference (ASTM D1557)', 'D97706');
        lvRow('أقصى كثافة جافة / MDD (gm/cm³)',        _v('sc_mdd'));
        lvRow('المحتوى المائي الأمثل / OMC (%)',        _v('sc_omc'));
        lvRow('الحد الأدنى للدمك المطلوب / Min PC (%)', _v('sc_minCompaction'));
        blankRow();

        /* ─── ③ جدول القياسات لكل نقطة ─── */
        secHdr('③ قياسات الحقل والمختبر — Field & Lab Measurements', C.orange);

        /* رؤوس الجدول */
        var scPtCols = ['البيان / Item', 'الوحدة / Unit'];
        var scPtFills = [C.orange, C.orange];
        var scActPts = 0;
        for (var pi = 0; pi < 5; pi++) {
            var sd = (typeof scData !== 'undefined') ? scData[pi] : null;
            if (!sd) continue;
            var hasData = sd.wetSoilWt || sd.jarConeBefore || sd.jarConeAfter;
            if (hasData) {
                scPtCols.push('نقطة ' + (pi+1) + '\nPoint ' + (pi+1));
                scPtFills.push(C.orange);
                scActPts++;
            }
        }
        if (scActPts === 0) {
            /* لا توجد بيانات — أنشئ 5 أعمدة على الأقل */
            for (var qq = 0; qq < 5; qq++) {
                scPtCols.push('نقطة ' + (qq+1));
                scPtFills.push(C.orange);
            }
        }
        while (scPtCols.length < 8) { scPtCols.push(''); scPtFills.push('FFFFFF'); }
        tblHdr(scPtCols.slice(0,8), scPtFills.slice(0,8));

        /* helper: قيمة نقطة معينة */
        function scCell(d, field) {
            if (!d) return '—';
            var v = d[field];
            return (v === undefined || v === null || v === '' || v === 'NaN') ? '—' : String(v);
        }
        function scResult(d, field, dec) {
            if (!d) return '—';
            var v = d[field];
            if (v === undefined || v === null || isNaN(v)) return '—';
            return parseFloat(v).toFixed(dec);
        }

        /* حدد النقاط الفعّالة */
        var activePts = [];
        if (typeof scData !== 'undefined') {
            for (var pi2 = 0; pi2 < 5; pi2++) {
                var sd2 = scData[pi2];
                if (sd2 && (sd2.wetSoilWt || sd2.jarConeBefore)) activePts.push(sd2);
            }
            if (activePts.length === 0) activePts = scData.slice(0,5); /* عرض الكل إن كانت فارغة */
        }

        function scRow(label, unit, fieldOrFn, dec) {
            var row = [label, unit];
            activePts.forEach(function(sd3) {
                if (typeof fieldOrFn === 'function') {
                    row.push(fieldOrFn(sd3));
                } else if (dec !== undefined) {
                    row.push(scResult(sd3, fieldOrFn, dec));
                } else {
                    row.push(scCell(sd3, fieldOrFn));
                }
            });
            while (row.length < 8) row.push('');
            return row;
        }

        var scRowIdx = 0;
        function addScRow(label, unit, fieldOrFn, dec) {
            tblRow(scRow(label, unit, fieldOrFn, dec), scRowIdx%2===1, true);
            scRowIdx++;
        }

        addScRow('رقم الاختبار / Test No.',                  '—',    'testNo');
        addScRow('رقم الطبقة / Layer No.',                   '—',    'layerNo');
        addScRow('نوع المادة / Material',                    '—',    'material');
        blankRow();

        /* ── قياسات الحقل ── */
        R++;
        var subHdrRow = ws.getRow(R);
        subHdrRow.height = 18;
        var subC = subHdrRow.getCell(1);
        subC.value = '⚙️ قياسات الحقل — Field Measurements';
        S(subC, {font:{bold:true,size:9,color:{argb:'FF'+C.navyDark},name:'Cairo'}, fill:'EFF6FF',
                 align:{vertical:'middle',horizontal:'right',readingOrder:2}});
        ws.mergeCells(R, 1, R, 8);

        scRowIdx = 0;
        addScRow('وزن التربة الرطبة / Wet Soil Wt.',         'gm',   'wetSoilWt');
        addScRow('الجهاز+المخروط قبل / App.+Cone Before',      'gm',   'jarConeBefore');
        addScRow('الجهاز+المخروط بعد / App.+Cone After',       'gm',   'jarConeAfter');
        addScRow('رمل المخروط+الحفرة / Sand Cone+Hole',      'gm',   'sandConeHole');
        addScRow('رمل المخروط+الصفيحة / Sand Cone+Plate',    'gm',   'sandConePlate');
        addScRow('كثافة الرمل السائب / Sand Bulk Density',   'g/cm³','sandBulkDensity');
        blankRow();

        /* ── محتوى مائي ── */
        R++;
        var wcHdrRow = ws.getRow(R);
        wcHdrRow.height = 18;
        var wcC = wcHdrRow.getCell(1);
        wcC.value = '💧 المحتوى المائي — Moisture Content';
        S(wcC, {font:{bold:true,size:9,color:{argb:'FF0369A1'},name:'Cairo'}, fill:'EFF6FF',
                align:{vertical:'middle',horizontal:'right',readingOrder:2}});
        ws.mergeCells(R, 1, R, 8);

        scRowIdx = 0;
        addScRow('الطبق + تربة رطبة / Container+Wet',        'gm',   'wetTare');
        addScRow('الطبق + تربة جافة / Container+Dry',        'gm',   'dryTare');
        addScRow('وزن الطبق / Container Wt.',               'gm',   'tare');
        addScRow('المحتوى المائي المُدخل / w% Input',          '%',    'waterContent');
        blankRow();

        /* ─── ④ نتائج الحسابات ─── */
        secHdr('④ نتائج الحسابات — Calculation Results (ASTM D1556)', C.green);
        tblHdr(scPtCols.slice(0,8), scPtFills.map(function(f){ return f===C.orange?C.green:f; }).slice(0,8));

        scRowIdx = 0;
        addScRow('رمل الحفرة Sₕ / Sand in Hole',             'gm',   'r_sandInHole',  1);
        addScRow('حجم الحفرة V / Hole Volume',                'cm³',  'r_holeVolume',  1);
        addScRow('الكثافة الرطبة γw / Wet Density',           'g/cm³','r_wetDensity',  3);
        addScRow('المحتوى المائي w / Water Content',          '%',    'r_wc',          1);
        addScRow('الكثافة الجافة γd / Dry Density',           'g/cm³','r_dryDensity',  3);

        /* صف نسبة الدمك — ألوان حسب النتيجة */
        R++;
        var pcRow = ws.getRow(R);
        pcRow.height = 26;
        var minComp = parseFloat((document.getElementById('sc_minCompaction')||{}).value) || 95;
        ['نسبة الدمك PC / Compaction %', '%'].concat(activePts.map(function(sd4){
            return scResult(sd4, 'r_compaction', 2);
        })).forEach(function(v, ci) {
            var cell = pcRow.getCell(ci+1);
            cell.value = v === '—' ? '—' : (ci>=2 && v !== '—' ? parseFloat(v) : v);
            var pass = (ci >= 2 && v !== '—' && !isNaN(parseFloat(v)) && parseFloat(v) >= minComp);
            var fail = (ci >= 2 && v !== '—' && !isNaN(parseFloat(v)) && parseFloat(v) < minComp);
            S(cell, {
                font: {bold:true, size: ci>=2 ? 12 : 9,
                       color: {argb: ci<2 ? 'FF1F2937' : (pass ? 'FF065F46' : (fail ? 'FF991B1B' : 'FF1F2937'))},
                       name:'Cairo'},
                fill: ci<2 ? C.grayBg : (pass ? 'D1FAE5' : (fail ? 'FEE2E2' : C.amberBg)),
                align: {vertical:'middle', horizontal: ci===0?'right':'center',
                        readingOrder: ci===0?2:1, wrapText:true}
            });
        });
        blankRow();

        /* ─── ⑤ ملخص النتائج ─── */
        secHdr('⑤ ملخص جميع النقاط — All Points Summary', C.teal);
        tblHdr(
            ['النقطة','Test No.','Layer','γd (g/cm³)','w%','PC%','النتيجة',''],
            [C.teal,C.teal,C.teal,C.teal,C.teal,C.teal,C.teal,'FFFFFF']
        );
        activePts.forEach(function(sd5, sidx) {
            var pc = parseFloat(sd5.r_compaction);
            var pass = (!isNaN(pc) && pc >= minComp);
            var verdict = isNaN(pc) ? '—' : (pass ? '✅ PASS' : '❌ FAIL');
            var row = [
                'نقطة '+(sd5.pt||sidx+1),
                scCell(sd5,'testNo'),
                scCell(sd5,'layerNo'),
                scResult(sd5,'r_dryDensity',3),
                scResult(sd5,'r_wc',1),
                scResult(sd5,'r_compaction',2)+'%',
                verdict,
                ''
            ];
            R++;
            var sumRow = ws.getRow(R);
            sumRow.height = 22;
            row.forEach(function(v, ci) {
                var cell = sumRow.getCell(ci+1);
                cell.value = v;
                var isPass = (ci===6 && verdict==='✅ PASS');
                var isFail = (ci===6 && verdict==='❌ FAIL');
                S(cell, {
                    font: {bold: ci===0||ci===5||ci===6, size:9,
                           color: {argb: isPass?'FF065F46':(isFail?'FF991B1B':'FF1F2937')},
                           name:'Cairo'},
                    fill: isPass?'D1FAE5':(isFail?'FEE2E2':(sidx%2===1?'F9FAFB':C.white)),
                    align: {vertical:'middle', horizontal: ci===0?'right':'center',
                            readingOrder: ci===0?2:1}
                });
            });
        });
        blankRow();

        /* ─── ⑥ ملاحظات ─── */
        secHdr('⑥ ملاحظات — Notes & Remarks', C.navyMid);
        var rmk = _v('sc_remarks');
        lvRow('ملاحظات الاختبار / Test Remarks', rmk !== '—' ? rmk : 'لا توجد ملاحظات');
        lvRow('المعيار / Standard', 'ASTM D1556 / D1556M — Field Density by Sand Cone Method');
        lvRow('نظام الجودة / QA System', 'ISO/IEC 17025:2017');
        blankRow();
    }
    else if (mode === 'BoringLog') {
    /* ══════════════════════════════════════════════════════════
       BORING LOG EXCEL EXPORT — جدول طبقات الجسة
       Elkasaby Geotechnical & Materials Testing System
    ══════════════════════════════════════════════════════════ */

        /* ── helper: get header field value ── */
        function blV(id) {
            var el = document.getElementById(id);
            return el ? (el.value || '').trim() || '—' : '—';
        }

        /* ── header data ── */
        var bhNo      = blV('bl_bhNo');
        var dateStart = blV('bl_dateStart');
        var dateEnd   = blV('bl_dateEnd');
        var depth     = blV('bl_totalDepth');
        var geologist = blV('bl_geologist');
        var driller   = blV('bl_driller');
        var drilRig   = blV('bl_drilRig');
        var gwlDrill  = blV('bl_gwl');
        var gwlDry    = blV('bl_gwl_dry');
        var gwlWet    = blV('bl_gwl_wet');
        var gwlHigh   = blV('bl_gwl_high');
        var north     = blV('bl_north');
        var east      = blV('bl_east');
        var elev      = blV('bl_elevation');
        var projNo    = blV('bl_projNo');
        var bhDiam    = blV('bl_bhDiam');
        var casing    = blV('bl_casing');
        var hammerEr  = blV('bl_hammerEr');
        var cnMethod  = blV('bl_cnMethod');

        /* ── custom column widths for BL ── */
        ws.columns = [
            {width:6},  // #
            {width:8},  // From
            {width:8},  // To
            {width:9},  // Thick
            {width:11}, // USCS
            {width:13}, // Type
            {width:42}, // Description
            {width:9},  // SPT N
            {width:9},  // N60
            {width:11}, // Density/Consist
            {width:9},  // Su kPa
            {width:9},  // φ°
            {width:9},  // wc%
            {width:9},  // LL
            {width:9},  // PI
            {width:9},  // Rec%
            {width:13}, // Sample No.
        ];

        /* ── palette for BL ── */
        var BLC = {
            navy:   '1E3A5F', navyMid:'2D5A87', navyLight:'DBEAFE',
            orange: 'EA580C', orangeBg:'FFF7ED',
            green:  '065F46', greenBg:'D1FAE5',
            amber:  '92400E', amberBg:'FEF3C7',
            purple: '5B21B6', purpleBg:'EDE9FE',
            teal:   '0F766E', tealBg:'CCFBF1',
            gray:   '374151', grayBg:'F9FAFB',
            white:  'FFFFFF',
            sand:   'FEF9C3', gravel:'D1FAE5', clay:'EDE9FE',
            silt:   'FCE7F3', rock:  'E2E8F0', organic:'FEF3C7',
        };

        var THIN2 = { style:'thin', color:{argb:'FFDDDDDD'} };
        var BORD2 = { top:THIN2, bottom:THIN2, left:THIN2, right:THIN2 };
        var BORD_MED = { top:{style:'medium',color:{argb:'FF1E3A5F'}}, bottom:{style:'medium',color:{argb:'FF1E3A5F'}}, left:{style:'medium',color:{argb:'FF1E3A5F'}}, right:{style:'medium',color:{argb:'FF1E3A5F'}} };

        function blCell(row, col, val, opts) {
            var c = row.getCell(col);
            c.value = (val === null || val === undefined || val === '') ? '—' : val;
            if (opts.font)  c.font  = Object.assign({name:'Cairo', size:9}, opts.font);
            if (opts.fill)  c.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FF'+opts.fill}};
            c.alignment = Object.assign({vertical:'middle', wrapText:true}, opts.align || {});
            c.border = opts.bord || BORD2;
            return c;
        }

        var NCOLS = 17;

        function blMergeHdr(text, fillHex, fontColor, height) {
            R++; var row = ws.getRow(R); row.height = height || 28;
            var c = row.getCell(1);
            c.value = text;
            c.font  = {bold:true, size:13, color:{argb:'FF'+(fontColor||'FFFFFF')}, name:'Cairo'};
            c.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FF'+fillHex}};
            c.alignment = {vertical:'middle', horizontal:'center', wrapText:true, readingOrder:2};
            c.border = BORD_MED;
            ws.mergeCells(R, 1, R, NCOLS);
        }

        function blSecHdr(text, fillHex) {
            R++; var row = ws.getRow(R); row.height = 20;
            var c = row.getCell(1);
            c.value = text;
            c.font  = {bold:true, size:10, color:{argb:'FFFFFFFF'}, name:'Cairo'};
            c.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FF'+fillHex}};
            c.alignment = {vertical:'middle', horizontal:'right', wrapText:true, readingOrder:2};
            ws.mergeCells(R, 1, R, NCOLS);
        }

        function blInfoRow(pairs) {
            // pairs: [{label, value}, ...]  — 2 pairs per row
            for (var pi = 0; pi < pairs.length; pi += 2) {
                R++; var row = ws.getRow(R); row.height = 19;
                var p1 = pairs[pi], p2 = pairs[pi+1];
                // Label 1 (cols 1-2)
                blCell(row, 1, p1.label, {font:{bold:true,size:9}, fill:BLC.navyLight, align:{horizontal:'right',readingOrder:2}, bord:BORD2});
                blCell(row, 2, p1.value, {font:{bold:true,size:9,color:{argb:'FF'+BLC.teal}}, fill:'F0FDFA', align:{horizontal:'center'}, bord:BORD2});
                ws.mergeCells(R, 1, R, 2);
                ws.mergeCells(R, 3, R, 4);
                blCell(row, 3, p1.value, {font:{bold:true,size:9,color:{argb:'FF'+BLC.teal}}, fill:'F0FDFA', align:{horizontal:'center'}, bord:BORD2});
                // rebuild — simple 4-col layout:
                // Unmerge and redo properly
                // col1-3 label, col4-6 value, col7-9 label2, col10-12 value2
                // Reset row
                row.spliceRows && row.spliceRows();
                row.eachCell(function(cell){ cell.value=''; });
                // Label1 cols 1-3
                for(var ci=1; ci<=3; ci++) {
                    var lc = row.getCell(ci);
                    lc.value = ci===1 ? (p1.label||'') : '';
                    lc.font  = {bold:true, size:9, name:'Cairo', color:{argb:'FF'+BLC.navy}};
                    lc.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FF'+BLC.navyLight}};
                    lc.alignment = {vertical:'middle', horizontal: ci===1?'right':'center', readingOrder:2, wrapText:true};
                    lc.border = BORD2;
                }
                ws.mergeCells(R, 1, R, 3);
                // Value1 cols 4-6
                for(var ci2=4; ci2<=6; ci2++) {
                    var vc = row.getCell(ci2);
                    vc.value = ci2===4 ? (p1.value||'—') : '';
                    vc.font  = {bold:true, size:9, name:'Cairo', color:{argb:'FF'+BLC.teal}};
                    vc.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FFF0FDFA'}};
                    vc.alignment = {vertical:'middle', horizontal:'center', wrapText:true};
                    vc.border = BORD2;
                }
                ws.mergeCells(R, 4, R, 6);
                if (p2) {
                    // Label2 cols 7-9
                    for(var ci3=7; ci3<=9; ci3++) {
                        var lc2 = row.getCell(ci3);
                        lc2.value = ci3===7 ? (p2.label||'') : '';
                        lc2.font  = {bold:true, size:9, name:'Cairo', color:{argb:'FF'+BLC.navy}};
                        lc2.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FF'+BLC.navyLight}};
                        lc2.alignment = {vertical:'middle', horizontal: ci3===7?'right':'center', readingOrder:2, wrapText:true};
                        lc2.border = BORD2;
                    }
                    ws.mergeCells(R, 7, R, 9);
                    // Value2 cols 10-17
                    for(var ci4=10; ci4<=NCOLS; ci4++) {
                        var vc2 = row.getCell(ci4);
                        vc2.value = ci4===10 ? (p2.value||'—') : '';
                        vc2.font  = {bold:true, size:9, name:'Cairo', color:{argb:'FF'+BLC.teal}};
                        vc2.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FFF0FDFA'}};
                        vc2.alignment = {vertical:'middle', horizontal:'center', wrapText:true};
                        vc2.border = BORD2;
                    }
                    ws.mergeCells(R, 10, R, NCOLS);
                } else {
                    // extend value to end
                    for(var ci5=7; ci5<=NCOLS; ci5++) {
                        var ec = row.getCell(ci5);
                        ec.value = '';
                        ec.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FFF0FDFA'}};
                        ec.border = BORD2;
                    }
                    ws.mergeCells(R, 7, R, NCOLS);
                }
            }
        }

        /* ── SOIL TYPE → FILL COLOR ── */
        function soilFill(type) {
            var m = { Sand:'FEF9C3', Gravel:'D1FAE5', Clay:'EDE9FE',
                      Silt:'FCE7F3', Rock:'E2E8F0', Organic:'FEF3C7' };
            return m[type] || 'FFFFFF';
        }

        /* ═══════════════════════════════════
           ROW 1: TITLE
        ═══════════════════════════════════ */
        blMergeHdr('🕳️ سجل الجسة — Boring Log Report | Elkasaby Geotechnical & Materials Testing System', BLC.navy, 'FFFFFF', 40);

        /* ═══════════════════════════════════
           SECTION A: Borehole Information
        ═══════════════════════════════════ */
        blSecHdr('① بيانات الحفرة — Borehole Information', BLC.navyMid);
        blInfoRow([
            {label:'رقم الجسة — Boring No.',        value: bhNo},
            {label:'رقم المشروع — Project No.',      value: projNo},
        ]);
        blInfoRow([
            {label:'تاريخ البدء — Date Started',     value: dateStart},
            {label:'تاريخ الانتهاء — Date Finished', value: dateEnd},
        ]);
        blInfoRow([
            {label:'العمق الكلي — Total Depth (m)',   value: depth + ' m'},
            {label:'جيولوجي — Geologist',            value: geologist},
        ]);
        blInfoRow([
            {label:'حفّار — Driller',                 value: driller},
            {label:'جهاز الحفر — Drill Rig',         value: drilRig},
        ]);
        blInfoRow([
            {label:'قطر الجسة — Borehole Diam.',     value: bhDiam},
            {label:'غلاف — Casing',                  value: casing},
        ]);
        blInfoRow([
            {label:'المنسوب — Elevation (m)',         value: elev},
            {label:'إحداثي شمالي / شرقي',            value: north + ' N / ' + east + ' E'},
        ]);
        blInfoRow([
            {label:'كفاءة المطرقة — Hammer Er%',      value: hammerEr + '%'},
            {label:'طريقة Cn — Cn Method',           value: cnMethod},
        ]);

        /* ═══════════════════════════════════
           SECTION B: Groundwater Levels
        ═══════════════════════════════════ */
        R++;
        blSecHdr('② منسوب المياه الجوفية — Groundwater Levels (GWL)', '0369A1');
        blInfoRow([
            {label:'🕐 وقت الحفر — At Time of Drilling',   value: gwlDrill !== '—' ? gwlDrill + ' m' : 'NF'},
            {label:'🌿 موسم الجفاف — Dry Season GWL',       value: gwlDry   !== '—' ? gwlDry   + ' m' : 'NF'},
        ]);
        blInfoRow([
            {label:'🌊 موسم الفيضان — Wet Season GWL',      value: gwlWet  !== '—' ? gwlWet   + ' m' : 'NF'},
            {label:'⬆️ أعلى منسوب — Highest Seasonal GWL', value: gwlHigh !== '—' ? gwlHigh  + ' m' : 'NF'},
        ]);

        /* ═══════════════════════════════════
           SECTION C: Layers Table
        ═══════════════════════════════════ */
        R++;
        blSecHdr('③ جدول الطبقات — Soil Layers', BLC.orange);

        /* table header */
        var hdrs = [
            '#',
            'من\nFrom (m)',
            'إلى\nTo (m)',
            'سُمك\nThick (m)',
            'USCS',
            'نوع التربة\nSoil Type',
            'الوصف الجيولوجي — Geological Description',
            'SPT\n(N)',
            'N₆₀',
            'كثافة/قوام\nDensity',
            'Su\n(kPa)',
            'φ°',
            'wc\n(%)',
            'LL\n(%)',
            'PI\n(%)',
            'Rec\n(%)',
            'رقم العينة\nSample No.',
        ];

        R++; var hRow = ws.getRow(R); hRow.height = 38;
        hdrs.forEach(function(h, i) {
            var c = hRow.getCell(i+1);
            c.value = h;
            c.font  = {bold:true, size:8.5, color:{argb:'FFFFFFFF'}, name:'Cairo'};
            c.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FF'+BLC.navy}};
            c.alignment = {vertical:'middle', horizontal:'center', wrapText:true, readingOrder: i<=5?2:1};
            c.border = {
                top:    {style:'medium', color:{argb:'FF'+BLC.navy}},
                bottom: {style:'medium', color:{argb:'FF'+BLC.navy}},
                left:   THIN2,
                right:  THIN2
            };
        });

        /* get rows */
        var blRows = blGetRows();

        blRows.forEach(function(row, idx) {
            R++; var tr = ws.getRow(R); tr.height = 24;
            var alt  = idx % 2 === 1;
            var sF   = soilFill(row.soilType);
            var n    = row.spt;
            var n60v = (row.n60 !== null && row.n60 !== undefined && !isNaN(row.n60)) ? +row.n60 : null;

            /* density/consistency label */
            var densLabel = '—';
            if (n !== null && !isNaN(n)) {
                var gr = ['Sand','Gravel','Rock'].indexOf(row.soilType) >= 0;
                var co = ['Clay','Silt','Organic'].indexOf(row.soilType) >= 0;
                if (gr) {
                    if (n < 4)  densLabel = 'Very Loose';
                    else if (n < 10) densLabel = 'Loose';
                    else if (n < 30) densLabel = 'Medium Dense';
                    else if (n < 50) densLabel = 'Dense';
                    else densLabel = 'Very Dense';
                } else if (co) {
                    if (n < 2)  densLabel = 'Very Soft';
                    else if (n < 4)  densLabel = 'Soft';
                    else if (n < 8)  densLabel = 'Medium Stiff';
                    else if (n < 15) densLabel = 'Stiff';
                    else if (n < 30) densLabel = 'Very Stiff';
                    else densLabel = 'Hard';
                }
            }

            var suVal  = (n !== null && ['Clay','Silt','Organic'].indexOf(row.soilType) >= 0) ? Math.round(6.25*n) : null;
            var phiVal = (row.phi && row.phi.avg) ? row.phi.avg + '°' : null;
            var thick  = Math.round((row.to - row.from) * 100) / 100;

            var vals = [
                idx + 1,
                row.from,
                row.to,
                thick,
                row.uscs || '—',
                row.soilType || '—',
                row.desc || '',
                n !== null ? n : '—',
                n60v !== null ? n60v : '—',
                densLabel,
                suVal !== null ? suVal : '—',
                phiVal || '—',
                row.wc  || '—',
                row.ll  || '—',
                row.pi  || '—',
                row.rec || '—',
                row.sampleNo || '—',
            ];

            /* color coding by SPT */
            var sptColor = 'FF1F2937';
            if (n !== null && !isNaN(n)) {
                if (n < 4)  sptColor = 'FFDC2626';
                else if (n < 10) sptColor = 'FFEA580C';
                else if (n < 30) sptColor = 'FF065F46';
                else sptColor = 'FF1D4ED8';
            }

            vals.forEach(function(v, ci) {
                var c = tr.getCell(ci+1);
                c.value = (v === null || v === undefined) ? '—' : v;

                var fillHex;
                if (ci === 6) {
                    fillHex = alt ? 'F8FAFC' : 'FFFFFF'; // description col stays white
                } else if (ci >= 4 && ci <= 5) {
                    fillHex = sF; // soil-type color for USCS & Type cols
                } else {
                    fillHex = alt ? 'F9FAFB' : 'FFFFFF';
                }

                c.font = {
                    name:'Cairo', size: ci===6 ? 8 : 9,
                    bold: ci===0 || ci===7,
                    color: { argb: ci===7 ? sptColor : 'FF1F2937' }
                };
                c.fill = {type:'pattern', pattern:'solid', fgColor:{argb:'FF'+fillHex}};
                c.alignment = {
                    vertical:'middle',
                    horizontal: ci===0||ci===1||ci===2||ci===3 ? 'center'
                              : ci===6 ? 'right'
                              : 'center',
                    wrapText: ci===6,
                    readingOrder: ci===6 ? 2 : 1
                };
                c.border = BORD2;
            });
        });

        /* ── summary row ── */
        R++; var sumR = ws.getRow(R); sumR.height = 20;
        var sumVals = ['', '', '', blRows.reduce(function(a,r){return a+(r.to-r.from);},0).toFixed(1)+' m',
                       '','','جمع الطبقات / Total Layers: '+blRows.length,'','','','','','','','','',''];
        sumVals.forEach(function(v,ci){
            var c = sumR.getCell(ci+1);
            c.value = v;
            c.font  = {bold:true, size:9, name:'Cairo', color:{argb:'FF1E3A5F'}};
            c.fill  = {type:'pattern', pattern:'solid', fgColor:{argb:'FFDBEAFE'}};
            c.alignment = {vertical:'middle', horizontal:'center', wrapText:true};
            c.border = {top:{style:'medium',color:{argb:'FF1E3A5F'}}, bottom:THIN2, left:THIN2, right:THIN2};
        });
        ws.mergeCells(R, 7, R, NCOLS);

        /* ═══════════════════════════════════
           SECTION D: SPT Summary
        ═══════════════════════════════════ */
        R++;
        blSecHdr('④ ملخص قيم SPT — SPT Summary', BLC.teal);
        var sptVals = blRows.filter(function(r){return r.spt !== null && !isNaN(r.spt);}).map(function(r){return r.spt;});
        if (sptVals.length) {
            var minSPT = Math.min.apply(null, sptVals);
            var maxSPT = Math.max.apply(null, sptVals);
            var avgSPT = (sptVals.reduce(function(a,b){return a+b;},0)/sptVals.length).toFixed(1);
            blInfoRow([
                {label:'أقل قيمة SPT — Min SPT (N)', value: minSPT},
                {label:'أعلى قيمة SPT — Max SPT (N)', value: maxSPT},
            ]);
            blInfoRow([
                {label:'متوسط SPT — Avg SPT (N)', value: avgSPT},
                {label:'عدد قراءات SPT — Count',  value: sptVals.length},
            ]);
        }

        /* ═══════════════════════════════════
           SECTION E: Notes & Standards
        ═══════════════════════════════════ */
        R++;
        blSecHdr('⑤ ملاحظات ومعايير — Notes & Standards', BLC.gray);
        blInfoRow([
            {label:'المعيار — Standard',             value: 'ASTM D1586 / D6913 / BS EN ISO 22476'},
            {label:'نظام الجودة — QA System',        value: 'ISO/IEC 17025:2017'},
        ]);
        blInfoRow([
            {label:'N₆₀ Correction — تصحيح N₆₀',   value: 'Er = ' + hammerEr + '%  |  CN: ' + cnMethod},
            {label:'ملاحظات / Notes',                value: '—'},
        ]);

    }
    /* END BoringLog */

    /* END SandCone */

    /* ══ Footer ══ */
    blankRow(); blankRow();
    R++;
    var ftRow=ws.getRow(R); ftRow.height=13;
    var ft1=ftRow.getCell(1);
    ft1.value='ASTM D6913 | D4318 | D1557 | D2216 | D854 | D1883 | D7928 | ISO/IEC 17025:2017';
    ft1.font={italic:true,size:7,color:{argb:'FF9CA3AF'},name:'Cairo'};
    ft1.alignment={horizontal:'right',readingOrder:2};
    ft1.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF8FAFC'}};
    ws.mergeCells(R,1,R,5);
    var ft2=ftRow.getCell(6);
    ft2.value='© منظومة القصبي للاختبارات الجيوتقنية والمواد v2.0';
    ft2.font={italic:true,size:7,color:{argb:'FF9CA3AF'},name:'Cairo'};
    ft2.alignment={horizontal:'center'};
    ft2.fill={type:'pattern',pattern:'solid',fgColor:{argb:'FFF8FAFC'}};
    ws.mergeCells(R,6,R,8);

    /* ══ اسم الملف + تنزيل ══ */
    var sId=(_v('gpi_sampleId')!=='—'?_v('gpi_sampleId'):
             _v('sampleId')!=='—'?_v('sampleId'):
             _v('proctor_sampleId')!=='—'?_v('proctor_sampleId'):
             _v('cbr_sampleId')!=='—'?_v('cbr_sampleId'):
             _v('d4318_sampleId')!=='—'?_v('d4318_sampleId'):
             _v('d2216_sampleId')!=='—'?_v('d2216_sampleId'):'Sample');
    var tabNames={
        D6913:'D6913-Sieve',D4318:'D4318-Atterberg',D1557:'D1557-Proctor',
        D2216:'D2216-WaterContent',D854:'D854-SpecificGravity',
        SoilClass:'SoilClassification',CBR:'CBR-D1883',D422:'D7928-Hydrometer',
        SandCone:'D1556-SandCone',
        BoringLog:'BoringLog-Layers'
    };
    var dateStr=new Date().toISOString().slice(0,10);
    var fileName=(sId!=='—'?sId.replace(/[^a-zA-Z0-9\u0600-\u06FF\-_]/g,'_')+'_':'')
                +(tabNames[mode]||mode)+'_'+dateStr+'.xlsx';

    try {
        var buffer=await (mode==='D1557'||mode==='D6925'?wb:ELKCT.restyle(wb)).xlsx.writeBuffer();
        var blob=new Blob([buffer],
            {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
        var url=URL.createObjectURL(blob);
        var a=document.createElement('a');
        a.href=url; a.download=fileName;
        document.body.appendChild(a); a.click();
        document.body.removeChild(a); URL.revokeObjectURL(url);
    } catch(err){
        alert('❌ خطأ في إنشاء ملف Excel:\n'+err.message);
    }
}
/* END exportToExcel */

// ══════════════════════════════════════════════════════════════════════
// ATTERBERG LIMITS REPORT GENERATOR — ASTM D4318-17e1
// Elkasaby Geotechnical & Materials Testing System | تقرير حدود أتربرج
// ══════════════════════════════════════════════════════════════════════
