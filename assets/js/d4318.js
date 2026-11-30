/* ASTM D4318 Atterberg limits + report */
let d4318Chart = null;
        const LL_ROW_COUNT = 4;
        const PL_ROW_COUNT = 2;

        function initD4318Tables() {
            // Initialize Liquid Limit table
            const llBody = document.getElementById('d4318_llBody');
            llBody.innerHTML = '';
            for (let i = 1; i <= LL_ROW_COUNT; i++) {
                llBody.innerHTML += `
                    <tr class="${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}">
                        <td class="p-2 border border-gray-300">
                            <input type="number" id="ll_N_${i}" min="15" max="35" step="1" 
                                class="input-field w-full border border-gray-300 rounded px-2 py-1" 
                                placeholder="15-35" onchange="updateLLRow(${i})">
                        </td>
                        <td class="p-2 border border-gray-300">
                            <input type="number" id="ll_tare_${i}" step="0.01" min="0" 
                                class="input-field w-full border border-gray-300 rounded px-2 py-1" 
                                placeholder="0.00" onchange="updateLLRow(${i})">
                        </td>
                        <td class="p-2 border border-gray-300">
                            <input type="number" id="ll_wetTare_${i}" step="0.01" min="0" 
                                class="input-field w-full border border-gray-300 rounded px-2 py-1" 
                                placeholder="0.00" onchange="updateLLRow(${i})">
                        </td>
                        <td class="p-2 border border-gray-300">
                            <input type="number" id="ll_dryTare_${i}" step="0.01" min="0" 
                                class="input-field w-full border border-gray-300 rounded px-2 py-1" 
                                placeholder="0.00" onchange="updateLLRow(${i})">
                        </td>
                        <td class="p-2 border border-gray-300 bg-yellow-50 text-center font-semibold" id="ll_water_${i}">—</td>
                        <td class="p-2 border border-gray-300 bg-yellow-50 text-center font-semibold" id="ll_drySoil_${i}">—</td>
                        <td class="p-2 border border-gray-300 bg-green-50 text-center font-bold text-green-700" id="ll_w_${i}">—</td>
                    </tr>
                `;
            }

            // Initialize Plastic Limit table
            const plBody = document.getElementById('d4318_plBody');
            plBody.innerHTML = '';
            for (let i = 1; i <= PL_ROW_COUNT; i++) {
                plBody.innerHTML += `
                    <tr class="${i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}">
                        <td class="p-2 border border-gray-300 text-center font-semibold">Roll ${i}</td>
                        <td class="p-2 border border-gray-300">
                            <input type="number" id="pl_tare_${i}" step="0.01" min="0" 
                                class="input-field w-full border border-gray-300 rounded px-2 py-1" 
                                placeholder="0.00" onchange="updatePLRow(${i})">
                        </td>
                        <td class="p-2 border border-gray-300">
                            <input type="number" id="pl_wetTare_${i}" step="0.01" min="0" 
                                class="input-field w-full border border-gray-300 rounded px-2 py-1" 
                                placeholder="0.00" onchange="updatePLRow(${i})">
                        </td>
                        <td class="p-2 border border-gray-300">
                            <input type="number" id="pl_dryTare_${i}" step="0.01" min="0" 
                                class="input-field w-full border border-gray-300 rounded px-2 py-1" 
                                placeholder="0.00" onchange="updatePLRow(${i})">
                        </td>
                        <td class="p-2 border border-gray-300 bg-yellow-50 text-center font-semibold" id="pl_water_${i}">—</td>
                        <td class="p-2 border border-gray-300 bg-yellow-50 text-center font-semibold" id="pl_drySoil_${i}">—</td>
                        <td class="p-2 border border-gray-300 bg-green-50 text-center font-bold text-green-700" id="pl_w_${i}">—</td>
                    </tr>
                `;
            }
        }

        function updateLLRow(i) {
            const tare = parseFloat(document.getElementById(`ll_tare_${i}`).value) || 0;
            const wetTare = parseFloat(document.getElementById(`ll_wetTare_${i}`).value) || 0;
            const dryTare = parseFloat(document.getElementById(`ll_dryTare_${i}`).value) || 0;

            const water = wetTare - dryTare;
            const drySoil = dryTare - tare;

            document.getElementById(`ll_water_${i}`).textContent = water > 0 ? water.toFixed(2) : '—';
            document.getElementById(`ll_drySoil_${i}`).textContent = drySoil > 0 ? drySoil.toFixed(2) : '—';

            if (drySoil > 0) {
                const w = (water / drySoil) * 100;
                document.getElementById(`ll_w_${i}`).textContent = w.toFixed(1) + '%';
            } else {
                document.getElementById(`ll_w_${i}`).textContent = '—';
            }
        }

        function updatePLRow(i) {
            const tare = parseFloat(document.getElementById(`pl_tare_${i}`).value) || 0;
            const wetTare = parseFloat(document.getElementById(`pl_wetTare_${i}`).value) || 0;
            const dryTare = parseFloat(document.getElementById(`pl_dryTare_${i}`).value) || 0;

            const water = wetTare - dryTare;
            const drySoil = dryTare - tare;

            document.getElementById(`pl_water_${i}`).textContent = water > 0 ? water.toFixed(2) : '—';
            document.getElementById(`pl_drySoil_${i}`).textContent = drySoil > 0 ? drySoil.toFixed(2) : '—';

            if (drySoil > 0) {
                const w = (water / drySoil) * 100;
                document.getElementById(`pl_w_${i}`).textContent = w.toFixed(1) + '%';
            } else {
                document.getElementById(`pl_w_${i}`).textContent = '—';
            }
        }

     /**
 * حساب حدود أتربرج — Calculate Atterberg Limits
 * ASTM D4318-17e1
 * Updated with Non-Plastic Support + Method A & B
 */
function calculateD4318() {
    const isNonPlastic = document.getElementById('isNonPlastic').checked;
    const method = document.getElementById('d4318_method').value;
    
    // ========================================
    // إذا كانت التربة غير لدنة (NP)
    // ========================================
    if (isNonPlastic) {
        updateD4318ResultsForNP();
        showD4318ValidationMessage(
            '✅ النتائج: تربة غير لدنة (NP) — LL = NP, PL = NP, PI = 0',
            'success'
        );
        return;
    }
    
    // ========================================
    // جمع نقاط حد السيولة
    // ========================================
    const llPoints = [];
    for (let i = 1; i <= LL_ROW_COUNT; i++) {
        const N = parseFloat(document.getElementById(`ll_N_${i}`).value) || 0;
        const tare = parseFloat(document.getElementById(`ll_tare_${i}`).value) || 0;
        const wetTare = parseFloat(document.getElementById(`ll_wetTare_${i}`).value) || 0;
        const dryTare = parseFloat(document.getElementById(`ll_dryTare_${i}`).value) || 0;

        if (N > 0 && tare > 0 && wetTare > 0 && dryTare > 0) {
            const water = wetTare - dryTare;
            const drySoil = dryTare - tare;
            if (drySoil > 0) {
                const w = (water / drySoil) * 100;
                llPoints.push({ N, w, logN: Math.log10(N) });
            }
        }
    }

    // ========================================
    // Method A: Multipoint (متعدد النقاط)
    // ========================================
    if (method === 'A') {
        // التحقق من عدد النقاط المطلوبة
        if (llPoints.length < 3) {
            showD4318ValidationMessage(
                `❌ عدد نقاط حد السيولة غير كافٍ: ${llPoints.length}/3 — يجب 3 نقاط على الأقل في Method A`,
                'error'
            );
            return;
        }

        // حساب LL باستخدام Linear Regression على log10(N) vs w
        const n = llPoints.length;
        const sumX = llPoints.reduce((s, p) => s + p.logN, 0);
        const sumY = llPoints.reduce((s, p) => s + p.w, 0);
        const sumXY = llPoints.reduce((s, p) => s + p.logN * p.w, 0);
        const sumX2 = llPoints.reduce((s, p) => s + p.logN * p.logN, 0);

        const xMean = sumX / n;
        const yMean = sumY / n;

        // Slope (m) و Intercept (b) للمعادلة y = mx + b
        const slope = (sumXY - n * xMean * yMean) / (sumX2 - n * xMean * xMean);
        const intercept = yMean - slope * xMean;

        // LL عند N = 25
        const log25 = Math.log10(25);
        const LL = slope * log25 + intercept;

        // إنهاء الحساب بـ Method A
        completeD4318Calculation(llPoints, LL, slope, method);
    } 
    // ========================================
    // Method B: One-Point (نقطة واحدة)
    // ========================================
    else if (method === 'B') {
        // نقطة واحدة فقط كافية
        if (llPoints.length < 1) {
            showD4318ValidationMessage(
                `❌ لم يتم إدخال أي نقاط — يجب إدخال نقطة واحدة على الأقل في Method B`,
                'error'
            );
            return;
        }

        // استخدام الصيغة: LL = w × (N/25)^0.121
        // D4318-26 §15.1.1: LL = average of the two trial values (one trial if only one point is entered)
        const LL = llPoints.slice(0, 2).reduce((sum, pt) => sum + pt.w * Math.pow(pt.N / 25, 0.121), 0) / Math.min(2, llPoints.length);

        // إنهاء الحساب بـ Method B
        completeD4318Calculation(llPoints, LL, 0, method);
    }
}

/**
 * إكمال حساب D4318 (المشترك بين Method A و B)
 * Complete D4318 Calculation
 */
function completeD4318Calculation(llPoints, LL, slope, method) {
    // جمع قيم حد اللدونة
    const plValues = [];
    for (let i = 1; i <= PL_ROW_COUNT; i++) {
        const tare = parseFloat(document.getElementById(`pl_tare_${i}`).value) || 0;
        const wetTare = parseFloat(document.getElementById(`pl_wetTare_${i}`).value) || 0;
        const dryTare = parseFloat(document.getElementById(`pl_dryTare_${i}`).value) || 0;

        if (tare > 0 && wetTare > 0 && dryTare > 0) {
            const water = wetTare - dryTare;
            const drySoil = dryTare - tare;
            if (drySoil > 0) {
                const w = (water / drySoil) * 100;
                plValues.push(w);
            }
        }
    }

    if (plValues.length === 0) {
        showD4318ValidationMessage(
            '❌ لا توجد بيانات صالحة لحد اللدونة',
            'error'
        );
        return;
    }

    // PL = متوسط جميع اختبارات حد اللدونة
    const PL = plValues.reduce((s, v) => s + v, 0) / plValues.length;

    // PI = LL - PL
    const PI = LL - PL;

    // عرض النتائج
    document.getElementById('d4318_LL_val').textContent = LL.toFixed(1);
    document.getElementById('d4318_PL_val').textContent = PL.toFixed(1);
    document.getElementById('d4318_PI_val').textContent = PI.toFixed(1);

    // تصنيف التربة
    let classification = '';
    if (PI < 4 || (PI < 0.73 * (LL - 20))) {
        classification = 'تربة غير لدنة أو طميية (ML/OL) — Non-plastic or Silt';
    } else if (LL < 50) {
        classification = 'طين منخفض اللدونة (CL) — Low Plasticity Clay';
    } else {
        classification = 'طين عالي اللدونة (CH) — High Plasticity Clay';
    }
    document.getElementById('d4318_classification').textContent = classification;

    // إظهار قسم النتائج
    document.getElementById('d4318_results').classList.remove('hidden');
    
    // إظهار الرسم البياني فقط في Method A
    if (method === 'A') {
        document.getElementById('d4318_chartWrap').classList.remove('hidden');
        drawD4318Chart(llPoints, LL, slope, LL - slope * Math.log10(25));
    } else {
        document.getElementById('d4318_chartWrap').classList.add('hidden');
    }

    // إنشاء JSON
    generateD4318JSON(llPoints, plValues, LL, PL, PI, slope, method);

    // D4318-26 spec checks (warnings only)
    const specMsgs = d4318SpecChecks(llPoints, plValues, LL, PL, method);

    // رسالة النجاح
    const methodText = method === 'A' ? 'Method A (Multipoint)' : 'Method B (One-Point)';
    document.getElementById('d4318_validationMessages').innerHTML = 
        `<div class="validation-msg validation-success">✅ تم الحساب بنجاح (${methodText}) — Calculation completed successfully</div>`
        + specMsgs.map(m => `<div class="validation-msg" style="background:${m.t==='info'?'#eff6ff':'#fef3c7'};color:${m.t==='info'?'#1e40af':'#92400e'};border:1px solid ${m.t==='info'?'#bfdbfe':'#fcd34d'};border-radius:8px;padding:8px 12px;margin-top:6px;font-size:.85rem;">${m.t==='info'?'ℹ️':'⚠️'} ${m.x}</div>`).join('');
}

/**
 * D4318-26 checks. Every number below is read from the supplied spec:
 * §12.9 (3 trials: 25-35, 20-30, 15-25 drops), §12.5 (always <25 drops = NP), §14.1 (one-point 20-30 drops),
 * §14.4 (two closures within 2 drops), §15.1.1/§13.2/§18.1 (round to whole number), §15.2 (trial LL within 1 point),
 * §17.7 (two PL containers), §18.2 + Table 2 col.5 (PL repeatability limit 1 point), §19.2 (PL >= LL = NP).
 * Warnings only, results are not changed.
 */
function d4318SpecChecks(llPoints, plValues, LL, PL, method) {
    const out = [];
    const Ns = llPoints.map(p => p.N);
    if (method === 'A') {
        // each of the 3 ranges needs its own trial
        const ranges = [[25, 35], [20, 30], [15, 25]];
        let ok = false;
        const perms = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
        if (Ns.length >= 3) {
            const idx = Ns.map((_, i) => i);
            outer: for (const a of idx) for (const b of idx) for (const c of idx) {
                if (a === b || a === c || b === c) continue;
                const pick = [Ns[a], Ns[b], Ns[c]];
                for (const pm of perms) {
                    if (pick.every((n, k) => n >= ranges[pm[k]][0] && n <= ranges[pm[k]][1])) { ok = true; break outer; }
                }
            }
        }
        if (!ok) out.push({ t: 'warn', x: `D4318 §12.9: المطلوب 3 تجارب على الأقل: واحدة بين 25 و35 ضربة، وواحدة بين 20 و30، وواحدة بين 15 و25. الضربات المدخلة: ${Ns.join(', ')}` });
        if (Ns.length && Ns.every(n => n < 25)) out.push({ t: 'warn', x: 'D4318 §12.5: لو عدد الضربات دايماً أقل من 25 يتسجل إن حد السيولة مش ممكن يتحدد والتربة NP.' });
    } else {
        const bad = Ns.filter(n => n < 20 || n > 30);
        if (bad.length) out.push({ t: 'warn', x: `D4318 §14.1: في Method B لازم عدد الضربات من 20 لـ 30. خارج المدى: ${bad.join(', ')}` });
        if (llPoints.length < 2) {
            out.push({ t: 'warn', x: 'D4318 §14.4 و§15.1.1: Method B محتاج قفلتين متتاليتين (فرق الضربات لا يزيد عن 2) والـ LL هو متوسط التجربتين. اتحسب من تجربة واحدة بس.' });
        } else {
            const dN = Math.abs(llPoints[0].N - llPoints[1].N);
            if (dN > 2) out.push({ t: 'warn', x: `D4318 §14.4: الفرق بين عدد ضربات القفلتين ${dN} (المسموح 2 كحد أقصى). أعد الخلط والتجربة.` });
            const l1 = llPoints[0].w * Math.pow(llPoints[0].N / 25, 0.121), l2 = llPoints[1].w * Math.pow(llPoints[1].N / 25, 0.121);
            if (Math.abs(l1 - l2) > 1) out.push({ t: 'warn', x: `D4318 §15.2: الفرق بين قيمتي LL للتجربتين ${Math.abs(l1 - l2).toFixed(1)} نقطة (المسموح 1). أعد الاختبار.` });
            if (llPoints.length > 2) out.push({ t: 'info', x: 'Method B بياخد أول تجربتين بس في الحساب.' });
        }
    }
    if (plValues.length < 2) out.push({ t: 'warn', x: 'D4318 §17.7: حد اللدونة محتاج حاويتين (6 جم تربة على الأقل في كل واحدة). المدخل: ' + plValues.length });
    else if (plValues.length === 2 || true) {
        const d = Math.max(...plValues) - Math.min(...plValues);
        if (d > 1) out.push({ t: 'warn', x: `D4318 §18.2 وTable 2 (عمود 5): الفرق بين تجربتي PL = ${d.toFixed(1)} نقطة والمسموح للمشغّل الواحد 1 نقطة. أعد الاختبار.` });
        if (plValues.length > 2) out.push({ t: 'info', x: 'D4318 بيحدد حاويتين لـ PL. الكود بياخد متوسط كل القيم المدخلة.' });
    }
    if (PL >= LL) out.push({ t: 'warn', x: 'D4318 §19.2: لو PL أكبر من أو يساوي LL تتسجل التربة NP.' });
    const rl = Math.round(LL), rp = Math.round(PL);
    out.push({ t: 'info', x: `بالتقريب المطلوب في D4318 (§13.2/§15.1.1/§18.1/§19): LL = ${rl}، PL = ${rp}، PI = ${rl - rp}. (الشاشة بتعرض أرقام بكسر عشري.)` });
    return out;
}

/**
 * تحديث النتائج للتربة غير اللدنة (NP)
 * Update Results for Non-Plastic Soil
 */
function updateD4318ResultsForNP() {
    document.getElementById('d4318_LL_val').textContent = 'NP';
    document.getElementById('d4318_PL_val').textContent = 'NP';
    document.getElementById('d4318_PI_val').textContent = 'NP';
    document.getElementById('d4318_classification').textContent = 'A-3, SW, SP (رمل نقي بدون لدونة)';
    
    // إظهار قسم النتائج وإخفاء الرسم البياني
    document.getElementById('d4318_results').classList.remove('hidden');
    document.getElementById('d4318_chartWrap').classList.add('hidden');
}

/**
 * التعامل مع اختيار Non-Plastic
 * Handle Non-Plastic Checkbox
 */
function handleNonPlasticChange() {
    const isNonPlastic = document.getElementById('isNonPlastic').checked;
    const llTableContainer = document.getElementById('llTableContainer');
    const plTableContainer = document.getElementById('plTableContainer');
    const chartWrap = document.getElementById('d4318_chartWrap');
    
    if (isNonPlastic) {
        // إخفاء الجداول والرسم البياني
        llTableContainer.classList.add('hidden');
        plTableContainer.classList.add('hidden');
        chartWrap.classList.add('hidden');
        
        // عرض النتائج كـ NP
        updateD4318ResultsForNP();
        
        // عرض رسالة نجاح
        showD4318ValidationMessage(
            '✅ تم اختيار تربة غير لدنة (NP) — تم تعيين LL = NP, PL = NP, PI = 0',
            'success'
        );
        
        console.log('✅ تم تحديد تربة غير لدنة (NP)');
    } else {
        // إظهار الجداول
        llTableContainer.classList.remove('hidden');
        plTableContainer.classList.remove('hidden');
        
        // مسح الرسائل والنتائج
        document.getElementById('d4318_validationMessages').innerHTML = '';
        document.getElementById('d4318_results').classList.add('hidden');
        
        console.log('🔄 تم إلغاء خيار NP');
    }
}

/**
 * قراءة بيانات حدود أتربرج من الـ DOM
 * Updated to handle Non-Plastic
 */
function getAtterbergDataFromDOM() {
    const isNonPlastic = document.getElementById('isNonPlastic').checked;
    
    if (isNonPlastic) {
        // إرجاع بيانات NP
        return {
            LL: null,
            PL: null,
            PI: 0,  // NP يعني PI = 0 (بدون لدونة)
            isNonPlastic: true
        };
    }
    
    // الكود الأصلي
    const llText = document.getElementById('d4318_LL_val').textContent;
    const plText = document.getElementById('d4318_PL_val').textContent;
    const piText = document.getElementById('d4318_PI_val').textContent;
    
    return {
        LL: llText !== '—' && llText !== 'NP' ? parseFloat(llText) : null,
        PL: plText !== '—' && plText !== 'NP' ? parseFloat(plText) : null,
        PI: piText !== '—' && piText !== 'NP' ? parseFloat(piText) : null,
        isNonPlastic: false
    };
}

/**
 * رسم الرسم البياني
 * Draw D4318 Flow Curve Chart
 */
function drawD4318Chart(points, LL, slope, intercept) {
    const ctx = document.getElementById('d4318_chart').getContext('2d');
    
    // تدمير الرسم البياني القديم إن وجد
    if (d4318Chart) {
        d4318Chart.destroy();
    }

    // تحضير نقاط البيانات
    const dataPoints = points.map(p => ({ x: p.N, y: p.w }));

    // إنشاء بيانات الخط الأفضل تمثيلاً
    const minN = Math.min(...points.map(p => p.N), 15);
    const maxN = Math.max(...points.map(p => p.N), 35);
    const lineData = [];
    for (let n = minN; n <= maxN; n += 1) {
        const w = slope * Math.log10(n) + intercept;
        lineData.push({ x: n, y: w });
    }

    // نقطة LL عند N=25
    const llPoint = [{ x: 25, y: LL }];

    d4318Chart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [
                {
                    label: 'نقاط البيانات — Data Points',
                    data: dataPoints,
                    backgroundColor: '#3b82f6',
                    borderColor: '#1d4ed8',
                    pointRadius: 8,
                    pointBorderWidth: 2
                },
                {
                    label: 'خط أفضل تمثيل — Best-fit Line',
                    data: lineData,
                    type: 'line',
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: false,
                    tension: 0
                },
                {
                    label: 'LL @ N=25',
                    data: llPoint,
                    backgroundColor: '#ef4444',
                    borderColor: '#dc2626',
                    pointRadius: 12,
                    pointBorderWidth: 3,
                    pointStyle: 'star'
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
                        text: 'عدد الضربات (N) — Number of Blows', 
                        font: { size: 14, weight: 'bold' } 
                    },
                    min: 10,
                    max: 50,
                    ticks: {
                        callback: function(value) {
                            if ([10, 15, 20, 25, 30, 35, 40, 50].includes(value)) return value;
                            return '';
                        }
                    },
                    grid: { color: 'rgba(0,0,0,0.1)' }
                },
                y: {
                    title: { 
                        display: true, 
                        text: 'المحتوى المائي (%) — Moisture Content', 
                        font: { size: 14, weight: 'bold' } 
                    },
                    grid: { color: 'rgba(0,0,0,0.1)' }
                }
            },
            plugins: {
                legend: { display: true, position: 'top' },
                annotation: {
                    annotations: {
                        line25: {
                            type: 'line',
                            xMin: 25,
                            xMax: 25,
                            borderColor: 'rgba(239, 68, 68, 0.5)',
                            borderWidth: 2,
                            borderDash: [5, 5],
                            label: {
                                display: true,
                                content: 'N = 25',
                                position: 'start'
                            }
                        }
                    }
                }
            }
        }
    });
}

/**
 * إنشاء JSON للنتائج
 * Generate D4318 JSON Output
 */
function generateD4318JSON(llPoints, plValues, LL, PL, PI, flowIndex, method) {
    const isNonPlastic = document.getElementById('isNonPlastic').checked;
    
    const output = {
        testInfo: {
            standard: "ASTM D4318-17e1",
            method: isNonPlastic ? 'Non-Plastic (NP)' : (method === 'A' ? 'Method A - Multipoint' : 'Method B - One-Point'),
            sampleId: document.getElementById('d4318_sampleId').value,
            testDate: document.getElementById('d4318_testDate').value
        },
        liquidLimit: isNonPlastic ? {
            points: [],
            flowIndex: null,
            LL_percent: 'NP',
            method: 'NP'
        } : {
            points: llPoints.map(p => ({ N: p.N, w_percent: parseFloat(p.w.toFixed(1)) })),
            flowIndex: method === 'A' ? parseFloat(flowIndex.toFixed(3)) : 0.121,
            LL_percent: parseFloat(LL.toFixed(1)),
            method: method,
            formula: method === 'A' ? 'Linear Regression: LL = w @ N=25' : 'One-Point: LL = w × (N/25)^0.121'
        },
        plasticLimit: isNonPlastic ? {
            values_percent: [],
            PL_percent: 'NP'
        } : {
            values_percent: plValues.map(v => parseFloat(v.toFixed(1))),
            PL_percent: parseFloat(PL.toFixed(1))
        },
        results: {
            LL: isNonPlastic ? 'NP' : parseFloat(LL.toFixed(1)),
            PL: isNonPlastic ? 'NP' : parseFloat(PL.toFixed(1)),
            PI: isNonPlastic ? 0 : parseFloat(PI.toFixed(1)),
            isNonPlastic: isNonPlastic,
            classification: document.getElementById('d4318_classification').textContent
        }
    };
    console.log('D4318 Atterberg Limits Results:', output);
}

/**
 * إعادة تعيين البيانات
 * Reset D4318 Data
 */
function resetD4318() {
    // مسح Checkbox
    document.getElementById('isNonPlastic').checked = false;
    
    // إظهار الجداول
    document.getElementById('llTableContainer').classList.remove('hidden');
    document.getElementById('plTableContainer').classList.remove('hidden');
    
    // مسح جميع مدخلات LL
    for (let i = 1; i <= LL_ROW_COUNT; i++) {
        ['ll_N', 'll_tare', 'll_wetTare', 'll_dryTare'].forEach(prefix => {
            const el = document.getElementById(`${prefix}_${i}`);
            if (el) el.value = '';
        });
        ['ll_water', 'll_drySoil', 'll_w'].forEach(prefix => {
            const el = document.getElementById(`${prefix}_${i}`);
            if (el) el.textContent = '—';
        });
    }

    // مسح جميع مدخلات PL
    for (let i = 1; i <= PL_ROW_COUNT; i++) {
        ['pl_tare', 'pl_wetTare', 'pl_dryTare'].forEach(prefix => {
            const el = document.getElementById(`${prefix}_${i}`);
            if (el) el.value = '';
        });
        ['pl_water', 'pl_drySoil', 'pl_w'].forEach(prefix => {
            const el = document.getElementById(`${prefix}_${i}`);
            if (el) el.textContent = '—';
        });
    }

    // مسح معلومات العينة
    document.getElementById('d4318_sampleId').value = '';

    // مسح النتائج
    document.getElementById('d4318_LL_val').textContent = '—';
    document.getElementById('d4318_PL_val').textContent = '—';
    document.getElementById('d4318_PI_val').textContent = '—';
    document.getElementById('d4318_classification').textContent = '—';

    // إخفاء النتائج والرسم البياني
    document.getElementById('d4318_results').classList.add('hidden');
    document.getElementById('d4318_chartWrap').classList.add('hidden');

    // تدمير الرسم البياني إن وجد
    if (d4318Chart) {
        d4318Chart.destroy();
        d4318Chart = null;
    }

    // مسح الرسائل
    document.getElementById('d4318_validationMessages').innerHTML = '';
}

/**
 * تحميل بيانات مثال
 * Load Example Data
 */
function loadD4318Example() {
    if (typeof demoProject === 'function') demoProject();
    resetD4318();
    
    document.getElementById('d4318_sampleId').value = 'B-1-3';

    // بيانات مثال لحد السيولة (قيم نموذجية للطين)
    const llData = [
        { N: 35, tare: 10.52, wetTare: 28.45, dryTare: 22.18 },
        { N: 28, tare: 10.38, wetTare: 27.92, dryTare: 21.35 },
        { N: 22, tare: 10.45, wetTare: 28.12, dryTare: 21.02 },
        { N: 17, tare: 10.61, wetTare: 29.35, dryTare: 21.58 }
    ];

    llData.forEach((d, i) => {
        document.getElementById(`ll_N_${i+1}`).value = d.N;
        document.getElementById(`ll_tare_${i+1}`).value = d.tare;
        document.getElementById(`ll_wetTare_${i+1}`).value = d.wetTare;
        document.getElementById(`ll_dryTare_${i+1}`).value = d.dryTare;
        updateLLRow(i + 1);
    });

    // بيانات مثال لحد اللدونة
    const plData = [
        { tare: 8.25, wetTare: 12.85, dryTare: 11.92 },
        { tare: 8.18, wetTare: 13.02, dryTare: 12.05 }
    ];

    plData.forEach((d, i) => {
        document.getElementById(`pl_tare_${i+1}`).value = d.tare;
        document.getElementById(`pl_wetTare_${i+1}`).value = d.wetTare;
        document.getElementById(`pl_dryTare_${i+1}`).value = d.dryTare;
        updatePLRow(i + 1);
    });

    // حساب بعد التحميل
    setTimeout(() => calculateD4318(), 100);
}

/**
 * دالة مساعدة لعرض رسائل التحقق
 * Helper function to display validation messages
 */
function showD4318ValidationMessage(message, type = 'info') {
    const messagesDiv = document.getElementById('d4318_validationMessages');
    const bgColor = type === 'success' ? 'bg-green-100 border-green-300' : (type === 'error' ? 'bg-red-100 border-red-300' : 'bg-blue-100 border-blue-300');
    const textColor = type === 'success' ? 'text-green-800' : (type === 'error' ? 'text-red-800' : 'text-blue-800');
    
    messagesDiv.innerHTML = `
        <div class="validation-msg ${bgColor} ${textColor} p-4 rounded-lg border-2">
            ${message}
        </div>
    `;
}

        // =============================================
        // USCS CLASSIFICATION FUNCTIONS (ASTM D2487)
        // =============================================

        /**
         * قراءة بيانات التدرج من واجهة المستخدم
         * Read gradation data from DOM
         */
        function generateD4318Report() {

    const LL_val = document.getElementById('d4318_LL_val').textContent.trim();
    const PL_val = document.getElementById('d4318_PL_val').textContent.trim();
    const PI_val = document.getElementById('d4318_PI_val').textContent.trim();

    if (LL_val === '—' || LL_val === '') {
        alert('⚠️ يرجى الضغط على "احسب" أولاً قبل فتح التقرير.');
        return;
    }

    // ── Helpers ──────────────────────────────────────────────────────
    const gv  = id => { const e = document.getElementById(id); return e ? (e.value || '—') : '—'; };
    const gt  = id => { const e = document.getElementById(id); return e ? (e.textContent.trim() || '—') : '—'; };
    const gn  = id => { const e = document.getElementById(id); return e ? (parseFloat(e.value) || 0) : 0; };
    const gtf = id => { const t = gt(id); return (t === '—' || t === '') ? null : parseFloat(t); };

    const isNP    = document.getElementById('isNonPlastic').checked;
    const method  = gv('d4318_method');
    const _rg = id => (document.getElementById(id)?.value?.trim() || '');
    const _dg = id => _rg(id) || '—';
    const sampleId  = _dg('gpi_sampleId')  || gv('d4318_sampleId');
    const testDate  = _dg('gpi_testDate')  || gv('d4318_testDate');
    const proj4     = _dg('gpi_project');
    const client4   = _dg('gpi_client');
    const engineer4 = _dg('gpi_engineer');
    const repNo4    = _dg('gpi_reportNo')  || ('ATT-' + new Date().toISOString().slice(2,10).replace(/-/g,''));
    const ambTemp   = _rg('gpi_ambTemp') || '';
    const humidity  = _rg('gpi_humidity') || '';
    const classif = gt('d4318_classification');
    const today   = new Date().toLocaleDateString('en-GB', {year:'numeric',month:'long',day:'numeric'});
    const repNo   = repNo4;
    const LL_num  = isNP ? null : parseFloat(LL_val);
    const PL_num  = isNP ? null : parseFloat(PL_val);
    const PI_num  = isNP ? null : parseFloat(PI_val);
    const methodLabel = isNP ? 'Non-Plastic (NP)' :
                        (method === 'A' ? 'Method A — Multipoint' : 'Method B — One-Point');

    // ── LL Table Rows ─────────────────────────────────────────────────
    const LL_COUNT = 4;
    let llRows = '';
    const llPts = [];
    for (let i = 1; i <= LL_COUNT; i++) {
        const N       = gn(`ll_N_${i}`);
        const tare    = gn(`ll_tare_${i}`);
        const wetTare = gn(`ll_wetTare_${i}`);
        const dryTare = gn(`ll_dryTare_${i}`);
        const water   = wetTare > 0 ? gt(`ll_water_${i}`) : '—';
        const dry     = wetTare > 0 ? gt(`ll_drySoil_${i}`) : '—';
        const wPct    = wetTare > 0 ? gt(`ll_w_${i}`) : '—';
        const alt     = i % 2 === 0 ? '#f5f0ff' : '#fff';
        llRows += `<tr style="background:${alt};">
            <td class="rc" style="font-weight:700;color:#5b21b6;">${i}</td>
            <td class="rc" style="font-weight:700;color:#1e3a5f;">${N || '—'}</td>
            <td class="rc">${tare || '—'}</td>
            <td class="rc">${wetTare || '—'}</td>
            <td class="rc">${dryTare || '—'}</td>
            <td class="rc" style="background:#fdf6b2;">${water}</td>
            <td class="rc" style="background:#fdf6b2;">${dry}</td>
            <td class="rc" style="background:#d1fae5;font-weight:700;color:#065f46;">${wPct}</td>
        </tr>`;
        if (N > 0 && wetTare > 0) {
            const w = (wetTare - dryTare) / (dryTare - tare) * 100;
            if (isFinite(w) && w > 0) llPts.push({ N, w });
        }
    }

    // ── PL Table Rows ─────────────────────────────────────────────────
    const PL_COUNT = 2;
    let plRows = '';
    const plVals = [];
    for (let i = 1; i <= PL_COUNT; i++) {
        const tare    = gn(`pl_tare_${i}`);
        const wetTare = gn(`pl_wetTare_${i}`);
        const dryTare = gn(`pl_dryTare_${i}`);
        const water   = wetTare > 0 ? gt(`pl_water_${i}`) : '—';
        const dry     = wetTare > 0 ? gt(`pl_drySoil_${i}`) : '—';
        const wPct    = wetTare > 0 ? gt(`pl_w_${i}`) : '—';
        const alt     = i % 2 === 0 ? '#fdf4ff' : '#fff';
        plRows += `<tr style="background:${alt};">
            <td class="rc" style="font-weight:700;color:#2f4b75;">${i}</td>
            <td class="rc">${tare || '—'}</td>
            <td class="rc">${wetTare || '—'}</td>
            <td class="rc">${dryTare || '—'}</td>
            <td class="rc" style="background:#fdf6b2;">${water}</td>
            <td class="rc" style="background:#fdf6b2;">${dry}</td>
            <td class="rc" style="background:#d1fae5;font-weight:700;color:#065f46;">${wPct}</td>
        </tr>`;
        if (wetTare > 0 && tare > 0) {
            const w = (wetTare - dryTare) / (dryTare - tare) * 100;
            if (isFinite(w) && w > 0) plVals.push(w);
        }
    }
    const PL_avg = plVals.length ? plVals.reduce((a,b)=>a+b,0)/plVals.length : null;

    // ── Flow Curve SVG ────────────────────────────────────────────────
    function buildFlowCurve(pts, LL) {
        const W=280, H=155, ml=36, mr=10, mt=14, mb=32;
        const cw=W-ml-mr, ch=H-mt-mb;

        // log scale: N from 10 to 50
        const xS = N => ml + (Math.log10(N)-Math.log10(10))/(Math.log10(50)-Math.log10(10))*cw;
        // y: water content, auto range
        const allW = pts.map(p=>p.w);
        const minW = Math.max(0, Math.floor(Math.min(...allW, LL||0) - 5));
        const maxW = Math.ceil(Math.max(...allW, LL||0) + 5);
        const yS = w => mt + ch - (w - minW)/(maxW - minW)*ch;

        let s = `<rect class="gx-bg" x="${ml}" y="${mt}" width="${cw}" height="${ch}" fill="#f6f7f9"/>`;
        // Grid lines & Y ticks
        for (let w = Math.ceil(minW/5)*5; w <= maxW; w+=5) {
            const yv = yS(w);
            s += `<line x1="${ml}" y1="${yv}" x2="${ml+cw}" y2="${yv}" stroke="#d9dde5" stroke-width="0.5" class="gx-grid"/>`;
            s += `<text x="${ml-2}" y="${yv+3}" text-anchor="end" font-size="6" fill="#555">${w}</text>`;
        }
        // X ticks (log)
        [10,15,20,25,30,40,50].forEach(N => {
            const xv = xS(N);
            s += `<line x1="${xv}" y1="${mt+ch}" x2="${xv}" y2="${mt+ch+3}" stroke="#888" stroke-width="0.8"/>`;
            s += `<text x="${xv}" y="${mt+ch+10}" text-anchor="middle" font-size="6" fill="#444">${N}</text>`;
        });
        // Border
        s += `<rect x="${ml}" y="${mt}" width="${cw}" height="${ch}" fill="none" stroke="#6b7690" stroke-width="1"/>`;
        // Axis labels
        s += `<text x="${ml+cw/2}" y="${H-1}" text-anchor="middle" font-size="6.5" fill="#1f2430" font-weight="600">Number of Blows (N) — log scale</text>`;
        s += `<text x="8" y="${mt+ch/2}" text-anchor="middle" font-size="6.5" fill="#1f2430" font-weight="600" transform="rotate(-90,8,${mt+ch/2})">Water Content (%)</text>`;

        // Best-fit line (if ≥2 pts and method A)
        if (pts.length >= 2) {
            const logN = pts.map(p => Math.log10(p.N));
            const w    = pts.map(p => p.w);
            const n    = pts.length;
            const sumX = logN.reduce((a,b)=>a+b,0);
            const sumY = w.reduce((a,b)=>a+b,0);
            const sumXY= logN.reduce((s,x,i)=>s+x*w[i],0);
            const sumX2= logN.reduce((s,x)=>s+x*x,0);
            const slope = (n*sumXY - sumX*sumY)/(n*sumX2 - sumX*sumX);
            const intc  = (sumY - slope*sumX)/n;
            const x1 = xS(10), x2 = xS(50);
            const y1 = yS(slope*Math.log10(10)+intc);
            const y2 = yS(slope*Math.log10(50)+intc);
            s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#2f4b75" stroke-width="1.5" stroke-dasharray="4,2"/>`;
        }
        // Data points
        pts.forEach(p => {
            const cx = xS(p.N), cy = yS(p.w);
            s += `<circle cx="${cx}" cy="${cy}" r="4" fill="#2f4b75" stroke="#fff" stroke-width="1.2"/>`;
            s += `<text x="${cx}" y="${cy-6}" text-anchor="middle" font-size="5.2" fill="#1f2430" class="gx-pt">${p.w.toFixed(1)}%</text>`;
        });
        // LL vertical at N=25
        if (LL) {
            const xLL = xS(25), yLL = yS(LL);
            s += `<line x1="${xLL}" y1="${mt}" x2="${xLL}" y2="${mt+ch}" stroke="#dc2626" stroke-width="1" stroke-dasharray="3,2"/>`;
            s += `<circle cx="${xLL}" cy="${yLL}" r="5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>`;
            s += `<text x="${xLL-7}" y="${yLL+11}" text-anchor="end" font-size="6" fill="#dc2626" font-weight="700">LL=${LL.toFixed(1)}%</text>`;
        }
        return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:215px;">${s}</svg>`;
    }

    // ── Plasticity Chart SVG (Casagrande) ────────────────────────────
    function buildPlasticityChart(LL, PI) {
        const W=280, H=155, ml=36, mr=10, mt=14, mb=32;
        const cw=W-ml-mr, ch=H-mt-mb;
        const xS = v => ml + (v/100)*cw;
        const yS = v => mt + ch - (v/60)*ch;

        let s = `<rect class="gx-bg" x="${ml}" y="${mt}" width="${cw}" height="${ch}" fill="#f6f7f9"/>`;
        // Grid
        for (let x=0;x<=100;x+=20) {
            const xv=xS(x);
            s += `<line x1="${xv}" y1="${mt}" x2="${xv}" y2="${mt+ch}" stroke="#d9dde5" stroke-width="0.5" class="gx-grid"/>`;
            s += `<text x="${xv}" y="${mt+ch+10}" text-anchor="middle" font-size="6" fill="#555">${x}</text>`;
        }
        for (let y=0;y<=60;y+=10) {
            const yv=yS(y);
            s += `<line x1="${ml}" y1="${yv}" x2="${ml+cw}" y2="${yv}" stroke="#d9dde5" stroke-width="0.5" class="gx-grid"/>`;
            s += `<text x="${ml-2}" y="${yv+3}" text-anchor="end" font-size="6" fill="#555">${y}</text>`;
        }
        s += `<rect x="${ml}" y="${mt}" width="${cw}" height="${ch}" fill="none" stroke="#6b7690" stroke-width="1"/>`;
        // Zone labels
        s += `<text x="${xS(30)}" y="${yS(18)}" font-size="5.5" fill="#3a5a8c" font-weight="600" text-anchor="middle">CL</text>`;
        s += `<text x="${xS(70)}" y="${yS(35)}" font-size="5.5" fill="#1d4ed8" font-weight="600" text-anchor="middle">CH</text>`;
        s += `<text x="${xS(30)}" y="${yS(6)}" font-size="5.5" fill="#64748b" font-weight="600" text-anchor="middle">ML/MH</text>`;
        // A-Line: PI = 0.73(LL-20), LL≥20
        const aLine = [];
        for (let ll=20;ll<=100;ll+=2) { aLine.push({x:ll, y:0.73*(ll-20)}); }
        const aPath = aLine.filter(p=>p.y>=0&&p.y<=60).map((p,i)=>`${i?'L':'M'}${xS(p.x).toFixed(1)},${yS(p.y).toFixed(1)}`).join(' ');
        s += `<path d="${aPath}" fill="none" stroke="#2f4b75" stroke-width="1.4"/>`;
        s += `<text x="${xS(78)}" y="${yS(42)}" font-size="5.5" fill="#2f4b75" font-weight="700" transform="rotate(-32,${xS(78)},${yS(42)})">A-Line</text>`;
        // U-Line: PI = 0.9(LL-8)
        const uLine = [];
        for (let ll=8;ll<=100;ll+=2) { uLine.push({x:ll, y:0.9*(ll-8)}); }
        const uPath = uLine.filter(p=>p.y>=0&&p.y<=60).map((p,i)=>`${i?'L':'M'}${xS(p.x).toFixed(1)},${yS(p.y).toFixed(1)}`).join(' ');
        s += `<path d="${uPath}" fill="none" stroke="#6b7280" stroke-width="0.8" stroke-dasharray="4,2"/>`;
        s += `<text x="${xS(60)}" y="${yS(50)}" font-size="5" fill="#6b7280" transform="rotate(-42,${xS(60)},${yS(50)})">U-Line</text>`;
        // LL=50 vertical
        s += `<line x1="${xS(50)}" y1="${mt}" x2="${xS(50)}" y2="${mt+ch}" stroke="#94a3b8" stroke-width="0.8" stroke-dasharray="3,2"/>`;
        s += `<text x="${xS(50)+3}" y="${mt+8}" font-size="5" fill="#94a3b8">LL=50</text>`;
        // Sample point
        if (LL != null && PI != null && LL >= 0 && PI >= 0) {
            const px = xS(LL), py = yS(PI);
            s += `<circle cx="${px}" cy="${py}" r="5.5" fill="#dc2626" stroke="#fff" stroke-width="1.5"/>`;
            s += `<text x="${px+7}" y="${py+3}" font-size="6" fill="#dc2626" font-weight="700">Sample</text>`;
            s += `<text x="${px+7}" y="${py+10}" font-size="5.5" fill="#b91c1c" class="gx-pt">LL=${LL}, PI=${PI}</text>`;
        }
        // Axes
        s += `<text x="${ml+cw/2}" y="${H-1}" text-anchor="middle" font-size="6.5" fill="#1f2430" font-weight="600">Liquid Limit LL (%)</text>`;
        s += `<text x="8" y="${mt+ch/2}" text-anchor="middle" font-size="6.5" fill="#1f2430" font-weight="600" transform="rotate(-90,8,${mt+ch/2})">Plasticity Index PI (%)</text>`;
        return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:215px;">${s}</svg>`;
    }

    const flowChartSVG = (!isNP && llPts.length >= 1)
        ? buildFlowCurve(llPts, LL_num)
        : `<div style="text-align:center;padding:20px;color:#888;font-size:7pt;">No LL data points entered</div>`;

    const plastChartSVG = (!isNP && LL_num != null && PI_num != null)
        ? buildPlasticityChart(LL_num, PI_num)
        : `<div style="text-align:center;padding:20px;color:#888;font-size:7pt;">Non-Plastic soil — chart not applicable</div>`;

    // ── USCS from classification text ────────────────────────────────
    const uscsText = gt('sc_uscs_symbol') !== '—' ? gt('sc_uscs_symbol') : classif.split(' ')[0];

    // ── Precision check ──────────────────────────────────────────────
    const llPrec = llPts.length >= 2 ? (() => {
        const ws = llPts.map(p=>p.w);
        const diff = Math.max(...ws) - Math.min(...ws);
        return diff <= 2.5 ? '✅ Pass' : '⚠️ Check';
    })() : '—';
    const plPrec = plVals.length >= 2 ? (() => {
        const diff = Math.max(...plVals) - Math.min(...plVals);
        return diff <= 2.4 ? '✅ Pass' : '⚠️ Check';
    })() : '—';

    // ── Build LI if possible ─────────────────────────────────────────
    // LI requires natural water content (not available here, leave blank)

    // ══════════════════════════════════════════════════════════════════
    // Report HTML
    // ══════════════════════════════════════════════════════════════════
    const reportHTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Atterberg Limits Report — ${sampleId}</title>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
:root{
  --navy:#1e1b4b;--violet:#4c1d95;--purple:#2f4b75;--light:#ede9fe;
  --mint:#d1fae5;--amber:#fef3c7;--line:#ddd6fe;--ink:#1e1b4b;
  --calc:#f0fdf4;--hi:#c4b5fd;--fn:'Inter','Segoe UI',sans-serif;
}
body{font-family:var(--fn);font-size:7.4pt;color:var(--ink);background:#c4b5fd22;}
.page{
  width:210mm;min-height:297mm;max-height:297mm;background:#fff;
  margin:6mm auto;padding:5mm 6mm;
  box-shadow:0 6px 32px rgba(76,29,149,.2);
  display:flex;flex-direction:column;gap:5px;overflow:hidden;
}
/* ── HEADER ── */
.hdr{
  display:grid;grid-template-columns:46px 1fr 112px;align-items:center;
  background:var(--navy);border-radius:5px;padding:6px 12px;gap:10px;
}
.hdr-logo{
  width:40px;height:40px;background:rgba(196,181,253,.18);border-radius:50%;
  display:flex;align-items:center;justify-content:center;font-size:20px;
}
.hdr-mid{color:#fff;}
.hdr-mid .lab{font-size:5.5pt;letter-spacing:1.8px;text-transform:uppercase;opacity:.7;margin-bottom:2px;}
.hdr-mid .ttl{font-size:12.5pt;font-weight:800;letter-spacing:.2px;line-height:1.1;color:#c9d6ea;}
.hdr-mid .sub{font-size:6pt;opacity:.8;margin-top:3px;}
.hdr-right{text-align:right;color:#fff;}
.hdr-right .lbl{font-size:5pt;opacity:.6;text-transform:uppercase;letter-spacing:.5px;}
.hdr-right .val{font-size:7.5pt;font-weight:700;line-height:1.7;}
.hdr-right .pg{font-size:8pt;font-weight:800;color:#c9d6ea;margin-top:2px;}
/* ── SECTION TITLE ── */
.st{display:flex;align-items:center;gap:5px;margin:2px 0 1px;}
.st-bar{width:4px;border-radius:2px;height:13px;background:var(--purple);flex-shrink:0;}
.st-lbl{font-size:6.5pt;font-weight:800;color:var(--navy);text-transform:uppercase;letter-spacing:.6px;}
.st-rule{flex:1;height:1px;background:var(--line);}
.st-num{width:17px;height:17px;border-radius:50%;background:var(--purple);color:#fff;
  display:flex;align-items:center;justify-content:center;font-size:6pt;font-weight:800;flex-shrink:0;}
/* ── PROJECT INFO GRID ── */
.pi-grid{display:grid;gap:3px 6px;}
.pi4{grid-template-columns:repeat(4,1fr);}
.pi3{grid-template-columns:repeat(3,1fr);}
.pf{display:flex;flex-direction:column;gap:1px;}
.pf label{font-size:4.8pt;font-weight:700;color:var(--purple);text-transform:uppercase;letter-spacing:.3px;}
.pf .pv{border-bottom:1.5px solid var(--line);min-height:13px;font-size:6.5pt;color:var(--ink);padding:0 2px;line-height:13px;font-weight:500;}
/* ── TABLES ── */
.tbl-wrap{border:1px solid var(--line);border-radius:4px;overflow:hidden;height:100%;}
.tbl-wrap table{height:100%;font-size:8.5pt;}.tbl-wrap .rc{height:auto;font-size:8.5pt;font-weight:600;}.tbl-wrap thead tr th{font-size:6.8pt;}
table{width:100%;border-collapse:collapse;font-size:7pt;table-layout:fixed;}
thead tr th{background:var(--violet);color:#fff;text-align:center;padding:5px 2px;
  font-size:6pt;font-weight:700;border-right:1px solid rgba(255,255,255,.15);line-height:1.3;}
thead tr th:last-child{border-right:none;}
.rc{border-bottom:1px solid var(--line);border-right:1px solid var(--line);
  padding:3px 2px;height:19px;text-align:center;vertical-align:middle;font-size:7pt;}
tr:last-child .rc{border-bottom:none;}
.pl-head{background:linear-gradient(135deg,#6d28d9,#2f4b75)!important;}
/* ── CHARTS AREA ── */
.chart-card{border:1px solid var(--line);border-radius:4px;overflow:hidden;}
.chart-hdr{background:var(--navy);color:#c9d6ea;text-align:center;font-size:5.8pt;
  font-weight:700;padding:3px 4px;letter-spacing:.4px;text-transform:uppercase;}
.chart-legend{display:flex;gap:7px;justify-content:center;flex-wrap:wrap;
  padding:2.5px 4px;border-top:1px solid var(--line);background:#fafafa;}
.chart-legend span{display:flex;align-items:center;gap:2px;font-size:5pt;color:#555;}
/* ── RESULTS SUMMARY ── */
.res-row{display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin:2px 0;}
.res-box{border-radius:6px;text-align:center;padding:10px 4px;border:1.5px solid;}
.res-lbl{font-size:5.2pt;font-weight:700;text-transform:uppercase;letter-spacing:.3px;opacity:.75;margin-bottom:4px;}
.res-val{font-size:18pt;font-weight:800;line-height:1.1;}
.res-unit{font-size:5.2pt;opacity:.65;margin-top:2px;}
.box-ll{background:#ede9fe;border-color:#2f4b75;color:#4c1d95;}
.box-pl{background:#f3e8ff;border-color:#9333ea;color:#6b21a8;}
.box-pi{background:#fce7f3;border-color:#db2777;color:#9d174d;}
.box-li{background:#fff7ed;border-color:#ea580c;color:#9a3412;}
.box-cls{background:#ecfdf5;border-color:#059669;color:#065f46;}
/* ── PREC / FLAGS ── */
.flag-row{display:flex;gap:5px;margin:3px 0;font-size:6pt;flex-wrap:wrap;align-items:center;}
.flag{padding:3px 8px;border-radius:10px;font-weight:700;}
.flag-ok{background:#d1fae5;color:#065f46;border:1px solid #6ee7b7;}
.flag-warn{background:#fef3c7;color:#92400e;border:1px solid #fcd34d;}
/* ── AUTH ── */
.auth{border:1px solid var(--line);border-radius:4px;overflow:hidden;}
.auth-hdr{background:var(--navy);color:#c9d6ea;text-align:center;font-size:6pt;
  font-weight:800;letter-spacing:.8px;text-transform:uppercase;padding:4px;}
.auth-rem{padding:4px 8px;border-bottom:1px solid var(--line);background:#fafafa;
  font-size:6pt;display:flex;align-items:center;gap:5px;}
.auth-rem label{font-weight:800;color:var(--navy);white-space:nowrap;}
.auth-rem .rv2{flex:1;border-bottom:1px solid var(--line);height:14px;font-size:6.5pt;}
.auth-cols{display:grid;grid-template-columns:repeat(3,1fr);}
.ac{padding:5px 8px;border-right:1px solid var(--line);}
.ac:last-child{border-right:none;}
.ac .ac-hdr{font-size:5.5pt;font-weight:800;color:var(--navy);text-align:center;
  border-bottom:1px solid var(--line);margin-bottom:4px;padding-bottom:2px;}
.ac .afl{font-size:5.5pt;color:#777;display:grid;grid-template-columns:52px 1fr;
  align-items:center;margin-bottom:4px;}
.ac .line{border-bottom:1px solid var(--line);height:14px;}
/* ── FOOTER ── */
.ff{display:flex;justify-content:space-between;align-items:center;
  border-top:1px solid var(--line);padding-top:3px;margin-top:3px;font-size:5pt;color:#aaa;}
/* ── PRINT ── */
@media print{
  @page{size:A4 portrait;margin:0;}
  body{background:#fff;}
  .page{width:210mm;height:297mm;min-height:unset;max-height:297mm;margin:0;padding:5mm 6mm;box-shadow:none;}
  .no-print{display:none!important;}
  *{-webkit-print-color-adjust:exact;print-color-adjust:exact;}
}
.pbtn{position:fixed;bottom:14px;left:14px;background:var(--violet);color:#fff;border:none;
  border-radius:6px;padding:8px 18px;font-family:var(--fn);font-size:11px;font-weight:800;
  cursor:pointer;box-shadow:0 4px 16px rgba(76,29,149,.35);z-index:99;letter-spacing:.3px;}
</style>
</head>
<body>
<button class="pbtn no-print" onclick="window.print()">🖨 Print Report</button>
<div class="page">

  <!-- HEADER -->
  <div class="hdr">
    <div class="hdr-logo">🔬</div>
    <div class="hdr-mid">
      <div class="lab">Elkasaby Geotechnical &amp; Materials Testing System</div>
      <div class="ttl">ATTERBERG LIMITS TEST REPORT &nbsp;·&nbsp; ASTM D4318-17e1</div>
      <div class="sub">Standard Test Methods for Liquid Limit, Plastic Limit, and Plasticity Index of Soils</div>
    </div>
    <div class="hdr-right">
      <div><div class="lbl">Form No.</div><div class="val">${repNo}</div></div>
      <div><div class="lbl">Issue Date</div><div class="val">${today}</div></div>
      <div class="pg">Page 1 of 1</div>
    </div>
  </div>

  <!-- PROJECT & SAMPLE INFO -->
  <div class="st"><div class="st-num">1</div><div class="st-bar"></div><div class="st-lbl">Project &amp; Sample Information</div><div class="st-rule"></div></div>
  <div style="display:flex;flex-direction:column;gap:4px;">
    <div class="pi-grid pi4">
      <div class="pf"><label>Project Name</label><div class="pv">${proj4}</div></div>
      <div class="pf"><label>Client / Contractor</label><div class="pv">${client4}</div></div>
      <div class="pf"><label>Report No.</label><div class="pv">${repNo}</div></div>
      <div class="pf"><label>Report Date</label><div class="pv">${today}</div></div>
    </div>
    <div class="pi-grid pi4">
      <div class="pf"><label>Sample ID</label><div class="pv">${sampleId}</div></div>
      <div class="pf"><label>Engineer</label><div class="pv">${engineer4}</div></div>
      <div class="pf"><label>Location / Borehole</label><div class="pv">${_rg('gpi_location')}</div></div>
      <div class="pf"><label>Test Date</label><div class="pv">${testDate}</div></div>
    </div>
    <div class="pi-grid pi3">
      <div class="pf"><label>Soil Description</label><div class="pv"></div></div>
      <div class="pf"><label>Preparation</label><div class="pv">Air Dry</div></div>
      <div class="pf"><label>Standard</label><div class="pv">ASTM D4318-17e1 &nbsp;|&nbsp; ${methodLabel}</div></div>
    </div>
    ${(ambTemp||humidity) ? `<div class="pi-grid pi4">
      <div class="pf"><label>🌡️ Lab Temp.</label><div class="pv">${ambTemp ? ambTemp+' °C' : '—'}</div></div>
      <div class="pf"><label>💧 Relative Humidity</label><div class="pv">${humidity ? humidity+' %' : '—'}</div></div>
      <div class="pf"></div><div class="pf"></div>
    </div>` : ''}
    ${gpiCustomPiItems('pv')}
  </div>

  <!-- LL TABLE -->
  <div class="st"><div class="st-num">2</div><div class="st-bar"></div><div class="st-lbl">Liquid Limit (LL) Data Table &amp; Flow Curve</div><div class="st-rule"></div></div>
  <div style="display:grid;grid-template-columns:1fr 280px;gap:5px;align-items:stretch;">
    <div class="tbl-wrap">
      <table>
        <thead><tr>
          <th style="width:7%;">Trial<br>No.</th>
          <th style="width:9%;">No. of<br>Blows (N)</th>
          <th>Tare (g)</th>
          <th>Wet+Tare<br>(g)</th>
          <th>Dry+Tare<br>(g)</th>
          <th style="background:#b45309;">Mass of<br>Water (g)</th>
          <th style="background:#b45309;">Dry Soil<br>(g)</th>
          <th style="background:#059669;">Water<br>Content (%)</th>
        </tr></thead>
        <tbody>${llRows}</tbody>
      </table>
    </div>
    <div class="chart-card">
      <div class="chart-hdr">📈 Flow Curve — Water Content vs. Blows (N) Log Scale</div>
      ${flowChartSVG}
      <div class="chart-legend">
        <span><svg width="10" height="10"><circle cx="5" cy="5" r="4" fill="#2f4b75"/></svg> Data Pts</span>
        <span><svg width="14" height="6"><line x1="0" y1="3" x2="14" y2="3" stroke="#2f4b75" stroke-width="1.5" stroke-dasharray="4,2"/></svg> Best-fit</span>
        <span><svg width="10" height="10"><circle cx="5" cy="5" r="4" fill="#dc2626"/></svg> LL@N=25</span>
      </div>
    </div>
  </div>

  <!-- PL TABLE + Plasticity Chart -->
  <div class="st"><div class="st-num">3</div><div class="st-bar"></div><div class="st-lbl">Plastic Limit (PL) Data Table &amp; Plasticity Chart (USCS — Casagrande)</div><div class="st-rule"></div></div>
  <div style="display:grid;grid-template-columns:1fr 280px;gap:5px;align-items:stretch;">
    <div class="tbl-wrap">
      <table>
        <thead><tr class="pl-head">
          <th style="width:8%;">Trial<br>No.</th>
          <th>Tare (g)</th>
          <th>Wet+Tare<br>(g)</th>
          <th>Dry+Tare<br>(g)</th>
          <th style="background:#92400e;">Mass of<br>Water (g)</th>
          <th style="background:#92400e;">Dry Soil<br>(g)</th>
          <th style="background:#059669;">Water<br>Content (%)</th>
        </tr></thead>
        <tbody>${plRows}</tbody>
      </table>
    </div>
    <div class="chart-card">
      <div class="chart-hdr">📊 Plasticity Chart (USCS — Casagrande Diagram)</div>
      ${plastChartSVG}
      <div class="chart-legend">
        <span><svg width="22" height="6"><line x1="0" y1="3" x2="22" y2="3" stroke="#2f4b75" stroke-width="1.4"/></svg> A-Line: PI=0.73(LL-20)</span>
        <span><svg width="22" height="6"><line x1="0" y1="3" x2="22" y2="3" stroke="#6b7280" stroke-width="0.8" stroke-dasharray="4,2"/></svg> U-Line</span>
        <span><svg width="10" height="10"><circle cx="5" cy="5" r="4" fill="#dc2626"/></svg> Sample</span>
      </div>
    </div>
  </div>

  <!-- RESULTS SUMMARY -->
  <div class="st"><div class="st-num">4</div><div class="st-bar"></div><div class="st-lbl">Test Results Summary</div><div class="st-rule"></div></div>
  <div class="res-row">
    <div class="res-box box-ll">
      <div class="res-lbl">Liquid Limit (LL)</div>
      <div class="res-val">${isNP ? 'NP' : LL_val}</div>
      <div class="res-unit">%</div>
    </div>
    <div class="res-box box-pl">
      <div class="res-lbl">Plastic Limit (PL)</div>
      <div class="res-val">${isNP ? 'NP' : PL_val}</div>
      <div class="res-unit">%</div>
    </div>
    <div class="res-box box-pi">
      <div class="res-lbl">Plasticity Index (PI)</div>
      <div class="res-val">${isNP ? '0' : PI_val}</div>
      <div class="res-unit">${isNP ? '' : '% (LL − PL)'}</div>
    </div>
    <div class="res-box box-li">
      <div class="res-lbl">Liquidity Index (LI)</div>
      <div class="res-val" style="font-size:9pt;margin-top:4px;">— / —</div>
      <div class="res-unit">requires w<sub>n</sub></div>
    </div>
    <div class="res-box box-cls">
      <div class="res-lbl">USCS Classification</div>
      <div class="res-val" style="font-size:${uscsText.length > 4 ? '8pt' : '13pt'};">${uscsText !== '—' ? uscsText : (isNP ? 'NP' : '—')}</div>
      <div class="res-unit">ASTM D2487</div>
    </div>
  </div>

  <!-- FLAGS -->
  <div class="flag-row">
    <div class="flag ${isNP ? 'flag-ok' : 'flag-warn'}" style="${isNP?'':'display:none;'}">✅ Non-Plastic Soil (NP)</div>
    <div class="flag flag-ok" style="font-size:5.5pt;">LL Method: ${methodLabel}</div>
    <div class="flag ${llPrec.startsWith('✅') ? 'flag-ok' : 'flag-warn'}">LL Precision: ${llPrec} (±2.5%)</div>
    <div class="flag ${plPrec.startsWith('✅') ? 'flag-ok' : 'flag-warn'}">PL Precision: ${plPrec} (±2.4%)</div>
    ${classif !== '—' ? `<div class="flag flag-ok" style="font-size:5.5pt;">Classification: ${classif}</div>` : ''}
  </div>

  <!-- AUTH -->
  <div class="auth">
    <div class="auth-hdr">Authorization &amp; Approval — ISO/IEC 17025:2017</div>
    <div class="auth-rem"><label>Remarks:</label><div class="rv2"></div></div>
    <div class="auth-cols">
      <div class="ac">
        <div class="ac-hdr">Technician / Lab Staff</div>
        <div class="afl"><span>Name:</span><div class="line"></div></div>
        <div class="afl"><span>Signature:</span><div class="line"></div></div>
        <div class="afl"><span>Date:</span><div class="line"></div></div>
      </div>
      <div class="ac">
        <div class="ac-hdr">Quality Manager</div>
        <div class="afl"><span>Name:</span><div class="line"></div></div>
        <div class="afl"><span>Signature:</span><div class="line"></div></div>
        <div class="afl"><span>Date:</span><div class="line"></div></div>
      </div>
      <div class="ac">
        <div class="ac-hdr">Technical Manager</div>
        <div class="afl"><span>Name:</span><div class="line"></div></div>
        <div class="afl"><span>ASTM Ref:</span><div class="line"></div></div>
        <div class="afl"><span>Date:</span><div class="line"></div></div>
      </div>
    </div>
  </div>

  <!-- FOOTER -->
  <div class="ff">
    <span>ASTM D4318-17e1 &nbsp;·&nbsp; ISO/IEC 17025:2017</span>
    <span style="font-weight:800;color:var(--navy);">Page 1 of 1</span>
    <span>FM-ATT-D4318-01 &nbsp;·&nbsp; Rev.01 &nbsp;·&nbsp; ${new Date().toLocaleDateString('en-GB',{month:'long',year:'numeric'})}</span>
  </div>

</div>
</body>
</html>`;

    // Blob URL — يعمل على file:// وhttp:// بدون قيود security origin
    const blob = new Blob([elkBW(reportHTML)], { type: 'text/html; charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const win = window.open(blobUrl, '_blank', 'width=900,height=800');
    if (win) {
      win.focus();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
    } else {
      alert('⚠️ البراوزر منع فتح التقرير. يرجى السماح بالنوافذ المنبثقة لهذا الموقع.');
      URL.revokeObjectURL(blobUrl);
    }
}

