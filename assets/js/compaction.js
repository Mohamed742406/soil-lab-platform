/* ASTM D1557 / D698 compaction + Proctor report */
let proctorChart = null;
        let proctorResults = { points: [], OMC: 0, MDD: 0 };

        // =============================================
        // INITIALIZATION
        // =============================================
        function initializeProctorChart() {
            const ctx = document.getElementById('proctorChart').getContext('2d');
            proctorChart = new Chart(ctx, {
                type: 'scatter',
                data: {
                    datasets: [
                        {
                            label: 'منحنى الدمك — Compaction Curve',
                            data: [],
                            borderColor: '#f97316',
                            backgroundColor: 'rgba(249, 115, 22, 0.2)',
                            borderWidth: 3,
                            pointRadius: 8,
                            pointBackgroundColor: '#f97316',
                            pointBorderColor: '#fff',
                            pointBorderWidth: 2,
                            showLine: true,
                            tension: 0.4
                        },
                        {
                            label: 'منحنى مصحح — Corrected Curve (D4718)',
                            data: [],
                            borderColor: '#16a34a',
                            backgroundColor: 'rgba(22, 163, 74, 0.2)',
                            borderWidth: 3,
                            pointRadius: 8,
                            pointBackgroundColor: '#16a34a',
                            pointBorderColor: '#fff',
                            pointBorderWidth: 2,
                            showLine: true,
                            tension: 0.4,
                            hidden: true
                        },
                        {
                            label: 'منحنى التشبع 100% — Zero Air Voids',
                            data: [],
                            borderColor: '#ef4444',
                            borderWidth: 2,
                            borderDash: [5, 5],
                            pointRadius: 0,
                            showLine: true,
                            fill: false
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        x: {
                            title: { display: true, text: 'المحتوى المائي (%) — Water Content', font: { size: 14, weight: 'bold' } },
                            grid: { color: 'rgba(0,0,0,0.1)' }
                        },
                        y: {
                            title: { display: true, text: 'الكثافة الجافة (g/cm³) — Dry Density', font: { size: 14, weight: 'bold' } },
                            grid: { color: 'rgba(0,0,0,0.1)' }
                        }
                    },
                    plugins: { legend: { display: true, position: 'bottom', labels: { boxWidth: 14, font: { size: 11 } } } }
                }
            });
        }

        function getProctorUnitSystem() {
            return document.querySelector('input[name="unitSystem"]:checked').value;
        }

        // =============================================
        // D4718 OVERSIZE CORRECTION FUNCTIONS
        // =============================================
        function toggleOversizeCorrection() {
            const enabled = document.getElementById('enableOversizeCorrection').checked;
            document.getElementById('oversizeCorrectionInputs').classList.toggle('hidden', !enabled);
            
            if (!enabled) {
                // Hide corrected results and curve
                document.getElementById('correctedResultsSection').classList.add('hidden');
                document.getElementById('correctedCurveLegend').style.display = 'none';
                proctorChart.data.datasets[1].hidden = true;
                proctorChart.data.datasets[1].data = [];
                proctorChart.update();
            } else if (proctorResults.points.length > 0) {
                // Recalculate with correction
                calculateProctor();
            }
        }

        function checkOversizeLimit() {
            const pc = parseFloat(document.getElementById('PCpercent').value) || 0;
            const warningEl = document.getElementById('pcLimitWarning');
            const oversizeWarning = document.getElementById('oversizeWarning');
            
            if (pc > 40) {
                warningEl.textContent = '❌ Pc يجب أن يكون ≤ 40%';
                document.getElementById('PCpercent').value = 40;
            } else if (pc > 30) {
                warningEl.textContent = '⚠️ Pc > 30% — دقة محدودة';
                oversizeWarning.classList.remove('hidden');
            } else if (pc > 5) {
                warningEl.textContent = '';
                oversizeWarning.classList.add('hidden');
            } else {
                warningEl.textContent = 'ℹ️ Pc ≤ 5% — التصحيح اختياري';
                oversizeWarning.classList.add('hidden');
            }
        }

        function calculateOversizeCorrection(testMDD_gcm3, testOMC, unitSystem) {
            const pc = parseFloat(document.getElementById('PCpercent').value) || 0;
            const Gm = parseFloat(document.getElementById('Gm_input').value) || 2.65;
            const Ac = parseFloat(document.getElementById('Ac_input').value) || 1.5;
            const rhoW = parseFloat(document.getElementById('rhoW_input').value) || 1.0;
            
            if (pc <= 0) {
                return null;
            }
            
            // Calculate corrected values per D4718
            // ρc = Gm × ρw (density of oversize particles in g/cm³)
            const rho_c = Gm * rhoW;
            
            // Corrected dry density (Eq from D4718):
            // 1/ρd,corr = (Pc/100)/ρc + (1-Pc/100)/ρd,test
            const pcFraction = pc / 100;
            const rho_d_corr_gcm3 = 1 / ((pcFraction / rho_c) + ((1 - pcFraction) / testMDD_gcm3));
            
            // Corrected water content:
            // w_corr = w_test × (1 - Pc/100) + Ac × (Pc/100)
            const w_corr = testOMC * (1 - pcFraction) + Ac * pcFraction;
            
            // Convert corrected MDD to display unit
            let mdd_corr_display;
            if (unitSystem === 'g_cm3') {
                mdd_corr_display = rho_d_corr_gcm3;
            } else if (unitSystem === 'kg_m3') {
                mdd_corr_display = rho_d_corr_gcm3 * 1000;
            } else { // kN/m³
                mdd_corr_display = rho_d_corr_gcm3 * 9.8066;
            }
            
            return {
                mdd_corr_gcm3: rho_d_corr_gcm3,
                mdd_corr_display: mdd_corr_display,
                omc_corr: w_corr,
                pc: pc,
                Gm: Gm,
                Ac: Ac
            };
        }

        function calculateCorrectedCurvePoints(originalPoints, unitSystem) {
            const pc = parseFloat(document.getElementById('PCpercent').value) || 0;
            const Gm = parseFloat(document.getElementById('Gm_input').value) || 2.65;
            const Ac = parseFloat(document.getElementById('Ac_input').value) || 1.5;
            const rhoW = parseFloat(document.getElementById('rhoW_input').value) || 1.0;
            
            if (pc <= 0) return [];
            
            const rho_c = Gm * rhoW;
            const pcFraction = pc / 100;
            
            const correctedPoints = [];
            
            originalPoints.forEach(pt => {
                // Corrected water content
                const w_corr = pt.w * (1 - pcFraction) + Ac * pcFraction;
                
                // Corrected dry density
                const rho_d_corr_gcm3 = 1 / ((pcFraction / rho_c) + ((1 - pcFraction) / pt.rho_d_gcm3));
                
                // Convert to display units
                let displayDry;
                if (unitSystem === 'g_cm3') {
                    displayDry = rho_d_corr_gcm3;
                } else if (unitSystem === 'kg_m3') {
                    displayDry = rho_d_corr_gcm3 * 1000;
                } else {
                    displayDry = rho_d_corr_gcm3 * 9.8066;
                }
                
                correctedPoints.push({ x: w_corr, y: displayDry });
            });
            
            return correctedPoints.sort((a, b) => a.x - b.x);
        }

        function updateCorrectedResults(correction, unitSystem) {
            if (!correction) {
                document.getElementById('correctedResultsSection').classList.add('hidden');
                document.getElementById('correctedCurveLegend').style.display = 'none';
                return;
            }
            
            document.getElementById('correctedResultsSection').classList.remove('hidden');
            document.getElementById('correctedCurveLegend').style.display = 'block';
            
            const decimals = unitSystem === 'kg_m3' ? 1 : 3;
            const unitText = unitSystem === 'g_cm3' ? 'g/cm³' : unitSystem === 'kg_m3' ? 'kg/m³' : 'kN/m³';
            
            // Update corrected result cards
            document.getElementById('omcCorrectedResult').textContent = correction.omc_corr.toFixed(1);
            document.getElementById('mddCorrectedResult').textContent = correction.mdd_corr_display.toFixed(decimals);
            document.getElementById('mddCorrectedUnit').textContent = unitText;
            
            // Update comparison table
            const originalOMC = proctorResults.OMC;
            const originalMDD = proctorResults.MDD;
            
            document.getElementById('omcOriginal').textContent = originalOMC.toFixed(1) + '%';
            document.getElementById('omcCorrectedTable').textContent = correction.omc_corr.toFixed(1) + '%';
            document.getElementById('omcDiff').textContent = (correction.omc_corr - originalOMC).toFixed(2) + '%';
            
            document.getElementById('mddOriginal').textContent = originalMDD.toFixed(decimals) + ' ' + unitText;
            document.getElementById('mddCorrectedTable').textContent = correction.mdd_corr_display.toFixed(decimals) + ' ' + unitText;
            document.getElementById('mddDiff').textContent = (correction.mdd_corr_display - originalMDD).toFixed(decimals) + ' ' + unitText;
        }

        function onProctorUnitChange() {
            const unit = getProctorUnitSystem();
            let moistLabel, moistUnit, dryLabel, dryUnit, chartYLabel, mddUnitText;

            if (unit === 'g_cm3') {
                moistLabel = 'ρm'; moistUnit = 'الكثافة الرطبة (g/cm³)';
                dryLabel = 'ρd'; dryUnit = 'الكثافة الجافة (g/cm³)';
                chartYLabel = 'الكثافة الجافة (g/cm³) — Dry Density';
                mddUnitText = 'g/cm³';
            } else if (unit === 'kg_m3') {
                moistLabel = 'ρm'; moistUnit = 'الكثافة الرطبة (kg/m³)';
                dryLabel = 'ρd'; dryUnit = 'الكثافة الجافة (kg/m³)';
                chartYLabel = 'الكثافة الجافة (kg/m³) — Dry Density';
                mddUnitText = 'kg/m³';
            } else {
                moistLabel = 'γm'; moistUnit = 'وزن الوحدة الرطب (kN/m³)';
                dryLabel = 'γd'; dryUnit = 'وزن الوحدة الجاف (kN/m³)';
                chartYLabel = 'وزن الوحدة الجاف (kN/m³) — Dry Unit Weight';
                mddUnitText = 'kN/m³';
            }

            document.getElementById('moistDensityLabel').textContent = moistLabel;
            document.getElementById('moistDensityUnit').textContent = moistUnit;
            document.getElementById('dryDensityLabel').textContent = dryLabel;
            document.getElementById('dryDensityUnit').textContent = dryUnit;
            document.getElementById('mddUnit').textContent = mddUnitText;

            proctorChart.options.scales.y.title.text = chartYLabel;
            proctorChart.update();

            // Recalculate if data exists
            if (proctorResults.points.length > 0) calculateProctor();
        }

        function validateProctorInputs() {
            const messages = [];
            let isValid = true;

            const moldMass = parseFloat(document.getElementById('moldMass_g').value) || 0;
            const moldVol = parseFloat(document.getElementById('moldVol_value').value) || 0;

            if (moldMass <= 0) { messages.push({ type: 'error', text: 'يجب إدخال كتلة القالب بقيمة موجبة' }); isValid = false; }
            if (moldVol <= 0) { messages.push({ type: 'error', text: 'يجب إدخال حجم القالب بقيمة موجبة' }); isValid = false; }

            // Check each point
            for (let i = 1; i <= 5; i++) {
                const wetTare = parseFloat(document.getElementById(`wcWetTare_${i}`).value) || 0;
                const dryTare = parseFloat(document.getElementById(`wcDryTare_${i}`).value) || 0;
                const tare = parseFloat(document.getElementById(`wcTare_${i}`).value) || 0;
                const moldWet = parseFloat(document.getElementById(`moldWet_${i}_g`).value) || 0;

                if (wetTare > 0 && dryTare > 0 && tare > 0) {
                    if (dryTare <= tare) { messages.push({ type: 'error', text: `النقطة ${i}: التربة الجافة + العلبة يجب أن تكون > العلبة` }); isValid = false; }
                    if (wetTare < dryTare) { messages.push({ type: 'error', text: `النقطة ${i}: التربة الرطبة يجب أن تكون ≥ التربة الجافة` }); isValid = false; }
                }
                if (moldWet > 0 && moldWet <= moldMass) { messages.push({ type: 'error', text: `النقطة ${i}: القالب + التربة يجب أن تكون > كتلة القالب` }); isValid = false; }
            }

            document.getElementById('proctorValidationMessages').innerHTML = messages.map(m =>
                `<div class="validation-msg ${m.type === 'error' ? 'validation-error' : 'validation-warning'}">
                    ${m.type === 'error' ? '❌' : '⚠️'} ${m.text}</div>`
            ).join('');

            return isValid;
        }

/* ══════════════════════════════════════════════════════════════
   PROCTOR TYPE SWITCHER — D1557 (Modified) ↔ D698 (Standard)
   ══════════════════════════════════════════════════════════════ */
var _proctorType = 'modified'; /* الحالة الافتراضية */

function switchProctorStandard(type) {
    _proctorType = type;
    var isModified = (type === 'modified');

    /* ── 1. أزرار التبديل ── */
    var btnMod = document.getElementById('prcTypeModified');
    var btnStd = document.getElementById('prcTypeStandard');
    if (btnMod && btnStd) {
        if (isModified) {
            btnMod.style.background = 'linear-gradient(135deg,#f59e0b,#d97706)';
            btnMod.style.color      = '#fff';
            btnMod.style.boxShadow  = '0 2px 8px rgba(245,158,11,.35)';
            btnStd.style.background = 'transparent';
            btnStd.style.color      = '#64748b';
            btnStd.style.boxShadow  = 'none';
        } else {
            btnStd.style.background = 'linear-gradient(135deg,#0369a1,#0c4a6e)';
            btnStd.style.color      = '#fff';
            btnStd.style.boxShadow  = '0 2px 8px rgba(3,105,161,.35)';
            btnMod.style.background = 'transparent';
            btnMod.style.color      = '#64748b';
            btnMod.style.boxShadow  = 'none';
        }
    }

    /* ── 2. تحديث المعاملات ── */
    var layers = isModified ? 5  : 3;
    var blows  = isModified ? 56 : 25;
    var methodDefault = isModified ? 'C' : 'A'; /* D698 Method A: No.4, 4-in mold */
    var el;

    el = document.getElementById('prc_layers'); if (el) el.value = layers;
    el = document.getElementById('prc_blows');  if (el) el.value = blows;

    /* D698: Method A افتراضي (No.4 sieve, 4-in mold) */
    el = document.getElementById('proctor_method');
    if (el) el.value = methodDefault;

    /* ── 3. العناوين الديناميكية ── */
    el = document.getElementById('prcMainTitle');
    if (el) el.textContent = isModified
        ? 'اختبار الدمك المعدل — Modified Proctor Compaction'
        : 'اختبار الدمك القياسي — Standard Proctor Compaction';

    el = document.getElementById('prcMainSub');
    if (el) el.textContent = isModified
        ? 'ASTM D1557-12(2021) | طاقة الدمك: 2700 kN·m/m³ | 5 طبقات × 56 ضربة'
        : 'ASTM D698-12e2  | طاقة الدمك: 600 kN·m/m³  | 3 طبقات × 25 ضربة';

    el = document.getElementById('prcMethodLabel');
    if (el) el.textContent = isModified
        ? 'طريقة الاختبار — Test Method (D1557 Method)'
        : 'طريقة الاختبار — Test Method (D698 Method)';

    /* ── 4. شريط Save ── */
    var bar = document.querySelector('#sectionD1557 [style*="Dمك"]');
    var barSpan = document.querySelector('#sectionD1557 span[style*="93c5fd"]');
    if (barSpan) barSpan.textContent = isModified
        ? '🔨 الدمك المعدل (D1557) — حفظ / استيراد'
        : '🪨 الدمك القياسي (D698) — حفظ / استيراد';

    /* ── 5. زر التقرير ── */
    el = document.getElementById('prcReportBtnLabel');
    if (el) el.textContent = isModified ? '📄 تقرير ASTM D1557' : '📄 تقرير ASTM D698';

    /* ── 5b. toast ── */
    showJSONToast(
        isModified
            ? '🔨 تم التبديل إلى الدمك المعدل — ASTM D1557'
            : '🪨 تم التبديل إلى الدمك القياسي — ASTM D698',
        isModified ? '#d97706' : '#0369a1'
    );

    /* ── 6. إعادة رسم الرسم البياني إن وُجد ── */
    if (typeof updateProctorChart === 'function') updateProctorChart();
}

        function calculateProctor() {
            if (!validateProctorInputs()) return;

            const moldMass = parseFloat(document.getElementById('moldMass_g').value) || 0;
            let moldVol = parseFloat(document.getElementById('moldVol_value').value) || 0;
            const volUnit = document.getElementById('moldVol_unit').value;
            const Gs = parseFloat(document.getElementById('Gs_input').value) || 2.65;
            const unitSystem = getProctorUnitSystem();
            const gamma_w = 9.789; // kN/m³ at 20°C

            // Convert volume to cm³ for calculations
            let V_cm3 = volUnit === 'm3' ? moldVol * 1e6 : moldVol;

            proctorResults.points = [];
            const chartData = [];
            let maxDryDensity = 0;
            let omcAtMax = 0;

            for (let i = 1; i <= 5; i++) {
                const wetTare = parseFloat(document.getElementById(`wcWetTare_${i}`).value) || 0;
                const dryTare = parseFloat(document.getElementById(`wcDryTare_${i}`).value) || 0;
                const tare = parseFloat(document.getElementById(`wcTare_${i}`).value) || 0;
                const moldWet = parseFloat(document.getElementById(`moldWet_${i}_g`).value) || 0;

                // Skip incomplete points
                if (wetTare === 0 || dryTare === 0 || tare === 0 || moldWet === 0) {
                    document.getElementById(`wcWater_${i}`).textContent = '—';
                    document.getElementById(`wcDrySoil_${i}`).textContent = '—';
                    document.getElementById(`w_${i}`).textContent = '—';
                    document.getElementById(`out_moist_${i}`).textContent = '—';
                    document.getElementById(`out_dry_${i}`).textContent = '—';
                    continue;
                }

                // Water content calculations
                const waterMass = wetTare - dryTare;
                const drySoilMass = dryTare - tare;
                const w = (waterMass / drySoilMass) * 100;

                document.getElementById(`wcWater_${i}`).textContent = waterMass.toFixed(2);
                document.getElementById(`wcDrySoil_${i}`).textContent = drySoilMass.toFixed(2);
                document.getElementById(`w_${i}`).textContent = w.toFixed(1) + '%';

                // Density calculations (Eq 4 & 5)
                // ρm in g/cm³ = (Mt - Mmd) / V (with V in cm³)
                const rho_m_gcm3 = (moldWet - moldMass) / V_cm3;
                const rho_d_gcm3 = rho_m_gcm3 / (1 + w / 100);

                // Convert to display units
                let displayMoist, displayDry;
                if (unitSystem === 'g_cm3') {
                    displayMoist = rho_m_gcm3;
                    displayDry = rho_d_gcm3;
                } else if (unitSystem === 'kg_m3') {
                    displayMoist = rho_m_gcm3 * 1000;
                    displayDry = rho_d_gcm3 * 1000;
                } else { // kN/m³ (Eq 7)
                    displayMoist = 9.8066 * rho_m_gcm3;
                    displayDry = 9.8066 * rho_d_gcm3;
                }

                document.getElementById(`out_moist_${i}`).textContent = displayMoist.toFixed(unitSystem === 'kg_m3' ? 1 : 3);
                document.getElementById(`out_dry_${i}`).textContent = displayDry.toFixed(unitSystem === 'kg_m3' ? 1 : 3);

                proctorResults.points.push({ point: i, w, rho_m_gcm3, rho_d_gcm3, displayDry });
                chartData.push({ x: w, y: displayDry });

                if (displayDry > maxDryDensity) {
                    maxDryDensity = displayDry;
                    omcAtMax = w;
                }
            }

            // Fitted peak: parabola through the highest point and its two neighbours
            // (if the highest point is at an end of the curve, the measured point is kept and a warning is shown)
            let peakRho_gcm3 = null, peakW = null, peakNote = '';
            if (proctorResults.points.length > 0) {
                const sp = [...proctorResults.points].sort((p1, p2) => p1.w - p2.w);
                let mi = 0;
                sp.forEach((pt, k) => { if (pt.rho_d_gcm3 > sp[mi].rho_d_gcm3) mi = k; });
                peakRho_gcm3 = sp[mi].rho_d_gcm3;
                peakW = sp[mi].w;
                if (sp.length >= 3 && mi > 0 && mi < sp.length - 1) {
                    const A = sp[mi - 1], B = sp[mi], C = sp[mi + 1];
                    const x1 = A.w, x2 = B.w, x3 = C.w, y1 = A.rho_d_gcm3, y2 = B.rho_d_gcm3, y3 = C.rho_d_gcm3;
                    const den = (x1 - x2) * (x1 - x3) * (x2 - x3);
                    if (den !== 0) {
                        const qa = (x3 * (y2 - y1) + x2 * (y1 - y3) + x1 * (y3 - y2)) / den;
                        const qb = (x3 * x3 * (y1 - y2) + x2 * x2 * (y3 - y1) + x1 * x1 * (y2 - y3)) / den;
                        const qc = (x2 * x3 * (x2 - x3) * y1 + x3 * x1 * (x3 - x1) * y2 + x1 * x2 * (x1 - x2) * y3) / den;
                        if (qa < 0) {
                            const xv = -qb / (2 * qa);
                            if (xv >= x1 && xv <= x3) {
                                peakW = xv;
                                peakRho_gcm3 = qa * xv * xv + qb * xv + qc;
                            }
                        }
                    }
                } else if (sp.length >= 2) {
                    peakNote = 'highest-at-end';
                }
                const toDisp = (r) => unitSystem === 'g_cm3' ? r : (unitSystem === 'kg_m3' ? r * 1000 : r * 9.8066);
                maxDryDensity = toDisp(peakRho_gcm3);
                omcAtMax = peakW;
            }

            proctorResults.OMC = omcAtMax;
            proctorResults.MDD = maxDryDensity;

            // Display results
            document.getElementById('omcResult').textContent = omcAtMax.toFixed(1);
            document.getElementById('mddResult').textContent = maxDryDensity.toFixed(unitSystem === 'kg_m3' ? 1 : 3);

            // Show alternate units for MDD
            let altText = '';
            if (unitSystem === 'g_cm3') {
                altText = `≈ ${(maxDryDensity * 1000).toFixed(0)} kg/m³ | ≈ ${(maxDryDensity * 9.8066).toFixed(2)} kN/m³`;
            } else if (unitSystem === 'kg_m3') {
                altText = `≈ ${(maxDryDensity / 1000).toFixed(3)} g/cm³ | ≈ ${(maxDryDensity * 0.0098066).toFixed(2)} kN/m³`;
            } else {
                altText = `≈ ${(maxDryDensity / 9.8066).toFixed(3)} g/cm³ | ≈ ${(maxDryDensity / 0.0098066).toFixed(0)} kg/m³`;
            }
            document.getElementById('mddAlternate').textContent = altText;

            // Update chart
            proctorChart.data.datasets[0].data = chartData.sort((a, b) => a.x - b.x);

            // =============================================
            // OVERSIZE CORRECTION (D4718)
            // =============================================
            const oversizeEnabled = document.getElementById('enableOversizeCorrection').checked;
            
            if (oversizeEnabled && proctorResults.points.length > 0) {
                // Find the point with maximum dry density for correction calculation
                const maxPoint = { rho_d_gcm3: peakRho_gcm3, w: peakW };
                
                // Calculate corrected OMC and MDD
                const correction = calculateOversizeCorrection(maxPoint.rho_d_gcm3, maxPoint.w, unitSystem);
                
                if (correction) {
                    // Calculate corrected curve points
                    const correctedPoints = calculateCorrectedCurvePoints(proctorResults.points, unitSystem);
                    
                    // Update chart with corrected curve
                    proctorChart.data.datasets[1].data = correctedPoints;
                    proctorChart.data.datasets[1].hidden = false;
                    
                    // Update corrected results display
                    updateCorrectedResults(correction, unitSystem);
                    
                    // Store corrected results
                    proctorResults.corrected = correction;
                    proctorResults.correctedPoints = correctedPoints;
                }
                
                checkOversizeLimit();
            } else {
                // Hide corrected curve
                proctorChart.data.datasets[1].data = [];
                proctorChart.data.datasets[1].hidden = true;
                document.getElementById('correctedResultsSection').classList.add('hidden');
                document.getElementById('correctedCurveLegend').style.display = 'none';
            }

            // Generate Zero Air Voids curve (Eq 8)
            const zavData = [];
            const allYValues = [...chartData.map(d => d.y)];
            if (proctorResults.correctedPoints) {
                allYValues.push(...proctorResults.correctedPoints.map(d => d.y));
            }
            const minY = Math.min(...allYValues) * 0.95;
            const maxY = Math.max(...allYValues) * 1.05;
            
            for (let yVal = maxY; yVal >= minY; yVal -= (maxY - minY) / 20) {
                let gamma_d, wsat;
                if (unitSystem === 'kN_m3') {
                    gamma_d = yVal;
                } else if (unitSystem === 'g_cm3') {
                    gamma_d = yVal * 9.8066;
                } else {
                    gamma_d = yVal * 0.0098066;
                }
                wsat = ((gamma_w * Gs / gamma_d) - 1) * 100;
                if (wsat > 0 && wsat < 50) {
                    zavData.push({ x: wsat, y: yVal });
                }
            }
            proctorChart.data.datasets[2].data = zavData;

            // Check if curve is right of ZAV (error condition)
            let hasError = false;
            chartData.forEach(pt => {
                const zavAtW = zavData.find(z => Math.abs(z.x - pt.x) < 0.5);
                if (zavAtW && pt.y > zavAtW.y) hasError = true;
            });

            if (hasError) {
                document.getElementById('proctorValidationMessages').innerHTML += 
                    '<div class="validation-msg validation-warning">⚠️ تحذير: بعض النقاط تقع يمين منحنى التشبع 100% — تحقق من قيمة Gs أو القياسات</div>';
            }

            // D1557 10.2.1: at least four (preferably five) points, at least two dry and two wet of optimum
            if (proctorResults.points.length > 0) {
                const nPts = proctorResults.points.length;
                const nDry = proctorResults.points.filter(pt => pt.w < omcAtMax - 1e-9).length;
                const nWet = proctorResults.points.filter(pt => pt.w > omcAtMax + 1e-9).length;
                let msg = '';
                if (nPts < 4) msg = `عدد النقاط ${nPts} — D1557 بند 10.2.1 يطلب 4 نقاط على الأقل (والأفضل 5).`;
                else if (nDry < 2 || nWet < 2) msg = `النقاط حوالين القمة: ${nDry} على الجاف و${nWet} على الرطب — D1557 بند 10.2.1 يطلب نقطتين على الأقل في كل جانب.`;
                if (msg) document.getElementById('proctorValidationMessages').innerHTML += 
                    '<div class="validation-msg validation-warning">⚠️ ' + msg + '</div>';
            }

            if (peakNote === 'highest-at-end') {
                document.getElementById('proctorValidationMessages').innerHTML += 
                    '<div class="validation-msg validation-warning">⚠️ أعلى كثافة عند طرف المنحنى (مفيش نقطة أعلى منها على الجانبين) — القمة مش محددة. زوّد نقاط على الجانب الآخر؛ القيمة المعروضة هي أعلى نقطة مقاسة.</div>';
            }

            proctorChart.update();

            // Generate JSON
            generateProctorJSON();

            document.getElementById('proctorValidationMessages').innerHTML += 
                '<div class="validation-msg validation-success">✅ تم الحساب بنجاح</div>';
        }

        function generateProctorJSON() {
            const unit = getProctorUnitSystem();
            const decimals = unit === 'kg_m3' ? 1 : 3;
            const unitText = unit === 'g_cm3' ? 'g/cm³' : unit === 'kg_m3' ? 'kg/m³' : 'kN/m³';
            const oversizeEnabled = document.getElementById('enableOversizeCorrection').checked;
            const pc = parseFloat(document.getElementById('PCpercent').value) || 0;
            
            const output = {
                testInfo: {
                    standard: "ASTM D1557-12(2021)",
                    method: document.getElementById('proctor_method').value,
                    sampleId: document.getElementById('proctor_sampleId').value,
                    testDate: document.getElementById('proctor_testDate').value,
                    unitSystem: unit
                },
                moldData: {
                    mass_g: parseFloat(document.getElementById('moldMass_g').value) || 0,
                    volume: parseFloat(document.getElementById('moldVol_value').value) || 0,
                    volumeUnit: document.getElementById('moldVol_unit').value,
                    Gs: parseFloat(document.getElementById('Gs_input').value) || 2.65
                },
                points: proctorResults.points,
                testResults: {
                    OMC_percent: parseFloat(proctorResults.OMC.toFixed(1)),
                    MDD: parseFloat(proctorResults.MDD.toFixed(decimals)),
                    MDD_unit: unitText
                },
                oversizeCorrection: {
                    enabled: oversizeEnabled,
                    PC_percent: pc,
                    Gm: parseFloat(document.getElementById('Gm_input').value) || 2.65,
                    Ac_percent: parseFloat(document.getElementById('Ac_input').value) || 1.5,
                    rhoW_gcm3: parseFloat(document.getElementById('rhoW_input').value) || 1.0
                }
            };
            
            // Add corrected results if oversize correction is enabled
            if (oversizeEnabled && proctorResults.corrected) {
                output.correctedResults = {
                    standard: "ASTM D4718/D4718M",
                    OMC_corrected_percent: parseFloat(proctorResults.corrected.omc_corr.toFixed(1)),
                    MDD_corrected: parseFloat(proctorResults.corrected.mdd_corr_display.toFixed(decimals)),
                    MDD_corrected_unit: unitText,
                    correctedPoints: proctorResults.correctedPoints
                };
            }
            
            console.log('D1557 Proctor Results:', output);
        }

        function resetProctor() {
            // Clear inputs
            ['proctor_sampleId', 'proctor_notes', 'moldMass_g', 'moldVol_value'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
            document.getElementById('Gs_input').value = '2.65';
            
            // Reset oversize correction inputs
            document.getElementById('PCpercent').value = '0';
            document.getElementById('Gm_input').value = '2.65';
            document.getElementById('Ac_input').value = '1.5';
            document.getElementById('rhoW_input').value = '1.000';
            document.getElementById('enableOversizeCorrection').checked = false;
            document.getElementById('oversizeCorrectionInputs').classList.add('hidden');
            document.getElementById('correctedResultsSection').classList.add('hidden');
            document.getElementById('correctedCurveLegend').style.display = 'none';
            document.getElementById('pcLimitWarning').textContent = '';

            for (let i = 1; i <= 5; i++) {
                ['wcWetTare', 'wcDryTare', 'wcTare', 'moldWet'].forEach(prefix => {
                    const el = document.getElementById(`${prefix}_${i}${prefix === 'moldWet' ? '_g' : ''}`);
                    if (el) el.value = '';
                });
                ['wcWater', 'wcDrySoil', 'w', 'out_moist', 'out_dry'].forEach(prefix => {
                    const el = document.getElementById(`${prefix}_${i}`);
                    if (el) el.textContent = '—';
                });
            }

            // Clear results
            document.getElementById('omcResult').textContent = '—';
            document.getElementById('mddResult').textContent = '—';
            document.getElementById('mddAlternate').textContent = '';
            
            // Clear corrected results
            document.getElementById('omcCorrectedResult').textContent = '—';
            document.getElementById('mddCorrectedResult').textContent = '—';
            document.getElementById('omcOriginal').textContent = '—';
            document.getElementById('omcCorrectedTable').textContent = '—';
            document.getElementById('omcDiff').textContent = '—';
            document.getElementById('mddOriginal').textContent = '—';
            document.getElementById('mddCorrectedTable').textContent = '—';
            document.getElementById('mddDiff').textContent = '—';

            // Clear chart
            if (proctorChart && proctorChart.data) {
                proctorChart.data.datasets[0].data = [];
                proctorChart.data.datasets[1].data = [];
                proctorChart.data.datasets[1].hidden = true;
                proctorChart.data.datasets[2].data = [];
                proctorChart.update();
            }

            // Clear messages
            document.getElementById('proctorValidationMessages').innerHTML = '';
            document.getElementById('oversizeWarning').classList.add('hidden');

            proctorResults = { points: [], OMC: 0, MDD: 0, corrected: null, correctedPoints: null };
        }

        function loadProctorDemo() {
    if (typeof demoProject === 'function') demoProject();
            resetProctor();
            document.getElementById('proctor_sampleId').value = 'DEMO-P-001';
            document.getElementById('moldMass_g').value = '4250';
            document.getElementById('moldVol_value').value = '943.3';
            document.getElementById('Gs_input').value = '2.68';

            // Demo data for 5 points
            const demoData = [
                { wetTare: 185.2, dryTare: 175.8, tare: 45.2, moldWet: 6125 },
                { wetTare: 192.5, dryTare: 180.1, tare: 44.8, moldWet: 6285 },
                { wetTare: 198.7, dryTare: 182.3, tare: 45.5, moldWet: 6380 },
                { wetTare: 205.3, dryTare: 183.8, tare: 44.9, moldWet: 6325 },
                { wetTare: 212.8, dryTare: 185.2, tare: 45.1, moldWet: 6210 }
            ];

            demoData.forEach((d, i) => {
                document.getElementById(`wcWetTare_${i+1}`).value = d.wetTare;
                document.getElementById(`wcDryTare_${i+1}`).value = d.dryTare;
                document.getElementById(`wcTare_${i+1}`).value = d.tare;
                document.getElementById(`moldWet_${i+1}_g`).value = d.moldWet;
            });

            // Enable oversize correction with demo values
            document.getElementById('enableOversizeCorrection').checked = true;
            document.getElementById('oversizeCorrectionInputs').classList.remove('hidden');
            document.getElementById('PCpercent').value = '15';
            document.getElementById('Gm_input').value = '2.70';
            document.getElementById('Ac_input').value = '2.0';
            document.getElementById('rhoW_input').value = '1.000';

            const proctorNotes = document.getElementById('proctor_notes');
            if (proctorNotes) proctorNotes.value = 'بيانات تجريبية مع تصحيح Oversize (15%)';
            setTimeout(() => calculateProctor(), 100);
        }

        // Demo without oversize correction
        function loadProctorDemoNoCorrection() {
    if (typeof demoProject === 'function') demoProject();
            resetProctor();
            document.getElementById('proctor_sampleId').value = 'DEMO-P-002';
            document.getElementById('moldMass_g').value = '4250';
            document.getElementById('moldVol_value').value = '943.3';
            document.getElementById('Gs_input').value = '2.68';

            const demoData = [
                { wetTare: 185.2, dryTare: 175.8, tare: 45.2, moldWet: 6125 },
                { wetTare: 192.5, dryTare: 180.1, tare: 44.8, moldWet: 6285 },
                { wetTare: 198.7, dryTare: 182.3, tare: 45.5, moldWet: 6380 },
                { wetTare: 205.3, dryTare: 183.8, tare: 44.9, moldWet: 6325 },
                { wetTare: 212.8, dryTare: 185.2, tare: 45.1, moldWet: 6210 }
            ];

            demoData.forEach((d, i) => {
                document.getElementById(`wcWetTare_${i+1}`).value = d.wetTare;
                document.getElementById(`wcDryTare_${i+1}`).value = d.dryTare;
                document.getElementById(`wcTare_${i+1}`).value = d.tare;
                document.getElementById(`moldWet_${i+1}_g`).value = d.moldWet;
            });

            {var _pn=document.getElementById('proctor_notes'); if(_pn) _pn.value = 'بيانات تجريبية بدون تصحيح';}
            setTimeout(() => calculateProctor(), 100);
        }

        // =============================================
        // D4318 ATTERBERG LIMITS FUNCTIONS
        // =============================================
        function generateProctorReport() {
  /* ══════════════════════════════════════════════════════════════
     PROCTOR REPORT v3 — Professional A4 | ISO 17025 | Bilingual
     Redesigned for field clarity, ZAV curve, D4718 correction
  ══════════════════════════════════════════════════════════════ */
  const g   = id => document.getElementById(id)?.value?.trim() || '—';
  const gt  = id => document.getElementById(id)?.textContent?.trim() || '—';
  const sel = id => { const el=document.getElementById(id); return el ? (el.options[el.selectedIndex]?.text||'—') : '—'; };
  const gn  = id => { const v=parseFloat(document.getElementById(id)?.value); return isNaN(v)?null:v; };

  // ── Collect project info ──────────────────────────────────────
  const _rp  = id => (document.getElementById(id)?.value?.trim() || '');
  const _rdp = id => _rp(id) || '—';
  const proj       = _rdp('gpi_project')    || _rdp('prc_projectName');
  const reportNo   = _rdp('gpi_reportNo')   || _rdp('prc_reportNo');
  const reportDate = _rdp('gpi_reportDate') || _rdp('prc_reportDate') || new Date().toLocaleDateString('en-GB');
  const client     = _rdp('gpi_client')     || _rdp('prc_client');
  const sampleId   = _rdp('gpi_sampleId')   || _rdp('proctor_sampleId');
  const sampleDate = _rdp('gpi_testDate') || _rdp('prc_sampleDate');
  const testDate   = _rdp('gpi_testDate')   || _rdp('proctor_testDate');
  const location   = _rdp('gpi_location')   || _rdp('prc_location');
  const ambTemp    = _rp('gpi_ambTemp')  || '';
  const humidity   = _rp('gpi_humidity') || '';
  const depth       = g('prc_depth')        || '—';
  const sampleMass  = g('prc_sampleMass')   || '—';
  const asRecWC     = g('prc_asReceivedWC') || '—';
  const testedBy    = _rdp('gpi_engineer')  || g('prc_testedBy') || '—';

  // ── Test method info ─────────────────────────────────────────
  var _prcIsStd = (typeof _proctorType !== 'undefined' && _proctorType === 'standard');
  var _prcStd   = _prcIsStd ? 'D698' : 'D1557';
  var _prcEnergy= _prcIsStd ? '600 kN·m/m³' : '2700 kN·m/m³';
  var _prcTitle = _prcIsStd
      ? 'Standard Proctor Compaction Test | اختبار الدمك القياسي'
      : 'Modified Proctor Compaction Test | اختبار الدمك المعدل';

  const method      = g('proctor_method');
  const preparation = sel('prc_preparation');
  const rammer      = sel('prc_rammer');
  const layers      = g('prc_layers')       || '5';
  const blows       = g('prc_blows')        || '56';
  const moldVol     = g('moldVol_value')    || '—';
  const moldVUnit   = g('moldVol_unit')     || 'cm³';
  const sieveMethod = sel('prc_sieveMethod');
  const oversizePc  = g('prc_oversizePc')  || '0';
  const testFrac    = g('prc_testFraction') || '100';
  const oversizeApplied = document.getElementById('prc_oversizeApplied')?.checked;

  // ── Section 3 — Sample description ──────────────────────────
  const Gs          = g('Gs_input')         || '2.65';
  const uscsSymbol  = gt('sc_uscs_symbol');
  const aashtoGroup = gt('sc_aashto_group');
  const oversizeCorr = oversizeApplied ? 'Yes ☑' : 'No ☐';

  // ── Section 4 — Equipment ───────────────────────────────────
  const balanceId   = g('prc_balanceId')   || '—';
  const mouldId     = g('prc_mouldId')     || '—';
  const rammerId    = g('prc_rammerId')    || '—';
  const ovenId      = g('prc_ovenId')      || '—';
  const calibDue    = g('prc_calibDue')    || '—';
  const mouldDiam   = g('prc_mouldDiam')   || '152.4';
  const moldMass    = g('moldMass_g')      || '—';

  // ── Unit system ──────────────────────────────────────────────
  const unitSystem = document.querySelector('input[name="unitSystem"]:checked')?.value || 'g_cm3';
  const unitLabel  = unitSystem==='g_cm3' ? 'g/cm³' : unitSystem==='kg_m3' ? 'kg/m³' : 'kN/m³';

  // ── Results ──────────────────────────────────────────────────
  const OMC = gt('omcResult');
  const MDD = gt('mddResult');
  const MDDunit = gt('mddUnit') || unitLabel;

  // ── Compaction data table rows ───────────────────────────────
  let dataRows = '';
  const params = [
    { label:'Wgt of Mold + Wet Soil (g)',  ids: [1,2,3,4,5].map(i=>`moldWet_${i}_g`) },
    { label:'Wgt of Mold (g)',             ids: [1,2,3,4,5].map(()=>'moldMass_g'), static:true },
    { label:'Wgt of Wet Soil (g)',         ids: [1,2,3,4,5].map(i=>`_wetSoil_${i}`), computed:true, fn: i => {
        const mw = parseFloat(document.getElementById(`moldWet_${i}_g`)?.value)||0;
        const mm = parseFloat(document.getElementById('moldMass_g')?.value)||0;
        return mw>0&&mm>0 ? (mw-mm).toFixed(1) : '—'; }},
    { label:`Wet Unit Wt. (${unitLabel})`, ids: [1,2,3,4,5].map(i=>`out_moist_${i}`), text:true },
    { label:`Dry Density ρd (${unitLabel})`,ids: [1,2,3,4,5].map(i=>`out_dry_${i}`),  text:true },
    { label:'Container No.',               ids: [1,2,3,4,5].map(()=>''), blank:true },
    { label:'Wgt of Cup + Soil, Wet (g)',  ids: [1,2,3,4,5].map(i=>`wcWetTare_${i}`) },
    { label:'Wgt of Cup + Soil, Dry (g)',  ids: [1,2,3,4,5].map(i=>`wcDryTare_${i}`) },
    { label:'Wgt of Water (g)',            ids: [1,2,3,4,5].map(i=>`wcWater_${i}`), text:true },
    { label:'Tare Cont. Wt. (g)',          ids: [1,2,3,4,5].map(i=>`wcTare_${i}`) },
    { label:'Wgt of Dry Soil (g)',         ids: [1,2,3,4,5].map(i=>`wcDrySoil_${i}`), text:true },
    { label:'Water Content w (%)',         ids: [1,2,3,4,5].map(i=>`w_${i}`), text:true, highlight:true },
    { label:`Dry Density ρd (${unitLabel})`,ids:[1,2,3,4,5].map(i=>`out_dry_${i}`), text:true, highlight:true },
  ];

  params.forEach(row => {
    const bg = row.highlight ? 'background:#fff7ed;font-weight:700;' : '';
    let cells = '';
    for (let i=1; i<=5; i++) {
      let val = '—';
      if (row.blank) { val = ''; }
      else if (row.static) { val = g('moldMass_g') || '—'; }
      else if (row.computed) { val = row.fn(i); }
      else if (row.text) {
        const el = document.getElementById(row.ids[i-1]);
        val = el ? (el.value || el.textContent?.trim() || '—') : '—';
        if (val === '—' || val === '') {
          // try textContent for computed cells
          const tel = document.getElementById(row.ids[i-1]);
          val = tel?.textContent?.trim() || '—';
        }
      } else {
        val = g(row.ids[i-1]) || '—';
      }
      cells += `<td style="padding:2px 4px;border:1px solid #ccc;text-align:center;font-size:.65rem;${bg}">${val}</td>`;
    }
    dataRows += `<tr><td style="padding:2px 5px;border:1px solid #ccc;font-size:.62rem;font-weight:600;background:#f8f8f8;">${row.label}</td>${cells}</tr>`;
  });

  // ── Chart capture ────────────────────────────────────────────
  const canvas = document.getElementById('proctorChart');
  let chartImg = null;
  if (canvas) { try { chartImg = canvas.toDataURL('image/png'); } catch(e){} }

  const chartHtml = chartImg
    ? `<img src="${chartImg}" style="width:100%;height:100%;object-fit:contain;display:block;" alt="Compaction Curve">`
    : `<div style="height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;color:#94a3b8;gap:6px;border:2px dashed #cbd5e1;border-radius:6px;">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" stroke-width="1.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
        <span style="font-size:7.5pt;">Click Calculate to display the curve</span>
       </div>`;

  // ── D4718 corrected values if available ──────────────────────
  const corrMDD  = gt('corrMDD_display')  || '—';
  const corrOMC  = gt('corrOMC_display')  || '—';
  const hasCorr  = oversizeApplied && corrMDD !== '—';

  // ── Method label ──────────────────────────────────────────────
  const methodLabel = method==='A' ? 'A — قالب 4 بوصة / No.4' :
                      method==='B' ? 'B — قالب 4 بوصة / 3/8 in' :
                                     'C — قالب 6 بوصة / 3/4 in';

  // ── ZAV table data from proctorResults ───────────────────────
  let zavRows = '';
  if (typeof proctorResults !== 'undefined' && proctorResults.points && proctorResults.points.length > 0) {
    const GsVal = parseFloat(Gs) || 2.65;
    proctorResults.points.forEach((pt, idx) => {
      const w  = parseFloat(pt.w)           || 0;
      const rd = parseFloat(pt.rho_d_gcm3)  || 0;
      const rdZav = w > 0 ? (GsVal / (1 + GsVal * w / 100)).toFixed(3) : '—';
      const bg = idx%2===0 ? '#fff' : '#f7f8fa';
      zavRows += `<tr style="background:${bg};">
        <td style="border:1px solid #ddd;padding:2px 4px;text-align:center;">${idx+1}</td>
        <td style="border:1px solid #ddd;padding:2px 4px;text-align:center;font-weight:600;">${w.toFixed(1)}</td>
        <td style="border:1px solid #ddd;padding:2px 4px;text-align:center;font-weight:600;">${rd > 0 ? rd.toFixed(3) : '—'}</td>
        <td style="border:1px solid #ddd;padding:2px 4px;text-align:center;color:#166534;">${rdZav}</td>
      </tr>`;
    });
  } else {
    zavRows = `<tr><td colspan="4" style="text-align:center;color:#94a3b8;font-size:7pt;padding:6px;">— لا توجد نقاط —</td></tr>`;
  }

  // ════════════════════════════════════════════════════════════
  //  BUILD REPORT HTML — Professional A4 Bilingual Design
  // ════════════════════════════════════════════════════════════
  const reportHTML = `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="UTF-8">
<title>Proctor Compaction Report — ${proj}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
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
</style>
</head>
<body>
<div class="page">

<!-- TOP ACCENT -->
<div class="accent-bar"></div>

<!-- HEADER -->
<div class="header">
  <div class="header-left">
    <div class="header-title">Moisture-Density Relationship Test</div>
    <div class="header-sub">${_prcTitle}</div>
    <div class="header-std">ASTM ${_prcStd}-12(2021) &nbsp;|&nbsp; ASTM D4718 &nbsp;|&nbsp; ISO/IEC 17025:2017</div>
  </div>
  <div class="header-right">
    <div class="report-no-box">
      <span class="report-no-lbl">Report No.</span>
      <span class="report-no-val">${reportNo}</span>
    </div>
    <div class="report-form">Form: ${_prcStd}-R03 | Rev.01 | Page 1/1</div>
  </div>
</div>

<!-- ①  PROJECT & SAMPLE -->
<div class="sec"><span class="sec-num">①</span><span class="sec-ar">Project &amp; Sample Information</span><span class="sec-en">Section 1</span></div>
<div class="info-grid">
  <div class="ic"><span class="ic-lbl">Project Name</span><span class="ic-val">${proj}</span></div>
  <div class="ic"><span class="ic-lbl">Client</span><span class="ic-val">${client}</span></div>
  <div class="ic"><span class="ic-lbl">Sample ID</span><span class="ic-val">${sampleId}</span></div>
  <div class="ic"><span class="ic-lbl">Location</span><span class="ic-val">${location}</span></div>
  <div class="ic"><span class="ic-lbl">Sample Date</span><span class="ic-val">${sampleDate}</span></div>
  <div class="ic"><span class="ic-lbl">Test Date</span><span class="ic-val">${testDate}</span></div>
  <div class="ic"><span class="ic-lbl">Depth (m)</span><span class="ic-val">${depth}</span></div>
  <div class="ic"><span class="ic-lbl">Report Date</span><span class="ic-val">${reportDate}</span></div>
</div>
<div class="info-strip">
  <div class="is-item"><span class="is-lbl">Sample Mass:</span><span class="is-val">${sampleMass} kg</span></div>
  <div class="is-item"><span class="is-lbl">As-Received Water Content:</span><span class="is-val">${asRecWC} %</span></div>
  <div class="is-item"><span class="is-lbl">Tested By:</span><span class="is-val">${testedBy}</span></div>
  ${ambTemp ? `<div class="is-item"><span class="is-lbl">🌡️ Lab Temp.:</span><span class="is-val">${ambTemp} °C</span></div>` : ''}
  ${humidity ? `<div class="is-item"><span class="is-lbl">💧 Humidity:</span><span class="is-val">${humidity} %</span></div>` : ''}
  ${gpiCustomIcItems()}
</div>

<!-- ②  TEST METHOD -->
<div class="sec"><span class="sec-num">②</span><span class="sec-ar">Test Method</span><span class="sec-en">D1557 Section 5</span></div>
<div style="border:1px solid #dde2ed;padding:4px 8px;">
  <div class="method-row">
    <div class="mbox ${method==='A'?'active':''}">
      <div class="mbox-chk">${method==='A'?'✓':''}</div>
      <span><b>Method A</b> — 4-in Mold | No.4 Sieve</span>
    </div>
    <div class="mbox ${method==='B'?'active':''}">
      <div class="mbox-chk">${method==='B'?'✓':''}</div>
      <span><b>Method B</b> — 4-in Mold | 3/8-in Sieve</span>
    </div>
    <div class="mbox ${method==='C'?'active':''}">
      <div class="mbox-chk">${method==='C'?'✓':''}</div>
      <span><b>Method C</b> — 6-in Mold | 3/4-in Sieve</span>
    </div>
  </div>
  <div style="display:flex;flex-wrap:wrap;gap:12px;font-size:7pt;margin-top:3px;padding-top:3px;border-top:1px dashed #e5e7eb;">
    <span><b>Preparation:</b> ${preparation||'—'}</span>
    <span><b>Rammer:</b> ${rammer||'—'}</span>
    <span><b>Layers:</b> ${layers}</span>
    <span><b>Blows/Layer:</b> ${blows}</span>
    <span><b>Mold Volume:</b> ${moldVol} ${moldVUnit}</span>
    <span><b>Oversize %:</b> ${oversizePc}%</span>
    <span style="font-weight:700;color:${oversizeApplied?'#16a34a':'#6b7280'};">D4718 Correction: ${oversizeApplied?'☑ Applied':'☐ Not Applied'}</span>
  </div>
</div>

<!-- ③  SAMPLE DESCRIPTION + EQUIPMENT -->
<div class="sec"><span class="sec-num">③</span><span class="sec-ar">Sample Description &amp; Equipment Traceability</span><span class="sec-en">ISO 17025</span></div>
<div style="border:1px solid #dde2ed;padding:4px 8px;display:flex;flex-wrap:wrap;gap:10px;font-size:7pt;">
  <span><b>Gs (Specific Gravity):</b> ${Gs}</span>
  <span><b>USCS (D2487):</b> ${uscsSymbol!=='—'?uscsSymbol:'________'}</span>
  <span><b>AASHTO:</b> ${aashtoGroup!=='—'?aashtoGroup:'________'}</span>
  <span style="border-left:1px solid #dde2ed;padding-right:10px;"></span>
  <span><b>Balance ID:</b> ${balanceId}</span>
  <span><b>Mould ID:</b> ${mouldId}</span>
  <span><b>Rammer ID:</b> ${rammerId}</span>
  <span><b>Oven ID:</b> ${ovenId}</span>
  <span><b>Calibration Due:</b> ${calibDue}</span>
  <span><b>Mould Diam.:</b> ${mouldDiam} mm</span>
</div>

<!-- ④  COMPACTION DATA TABLE -->
<div class="sec"><span class="sec-num">④</span><span class="sec-ar">Compaction Data Table (5 Trials)</span><span class="sec-en">Section 4</span></div>
<table class="dtbl">
  <thead>
    <tr>
      <th style="width:140px;text-align:left;">Variable</th>
      <th>Point 1</th><th>Point 2</th><th>Point 3</th><th>Point 4</th><th>Point 5</th>
    </tr>
  </thead>
  <tbody>
    ${dataRows}
  </tbody>
</table>

<!-- ⑤  CURVE + ZAV TABLE -->
<div class="sec"><span class="sec-num">⑤</span><span class="sec-ar">Compaction Curve &amp; Zero Air Voids Curve (ZAV)</span><span class="sec-en">Gs = ${Gs}</span></div>
<div class="curve-wrap">

  <!-- Chart image -->
  <div class="curve-img-box">${chartHtml}</div>

  <!-- ZAV table + legend -->
  <div class="zav-panel">
    <div class="zav-title">
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      ZAV Curve (S = 100%)
    </div>
    <table class="zav-tbl">
      <thead><tr>
        <th>#</th>
        <th>w (%)</th>
        <th>ρd<br><span style="font-weight:400;font-size:6pt;">Measured</span></th>
        <th>ρd,zav<br><span style="font-weight:400;font-size:6pt;">Computed</span></th>
      </tr></thead>
      <tbody>${zavRows}</tbody>
    </table>
    <div style="font-size:5.5pt;color:#166534;background:#f0fdf4;padding:3px 5px;border:1px solid #bbf7d0;margin-top:2px;border-radius:0 0 4px 4px;">
      ρd,ZAV = Gs·γw / (1 + Gs·w/100) &nbsp;|&nbsp; Eq.8 D1557
    </div>

    <div class="legend-box">
      <div class="leg-item">
        <div class="leg-dot" style="background:#ea580c;"></div>
        <span>Measured Compaction Points</span>
      </div>
      <div class="leg-item">
        <div class="leg-line" style="background:#3b82f6;"></div>
        <span>Compaction Curve</span>
      </div>
      <div class="leg-item">
        <div class="leg-line" style="background:repeating-linear-gradient(90deg,#16a34a 0,#16a34a 4px,transparent 4px,transparent 7px);"></div>
        <span>ZAV Curve (S = 100%)</span>
      </div>
      ${hasCorr ? `<div class="leg-item">
        <div class="leg-line" style="background:repeating-linear-gradient(90deg,#9333ea 0,#9333ea 4px,transparent 4px,transparent 7px);"></div>
        <span>D4718 Corrected Curve</span>
      </div>` : ''}
    </div>
  </div>
</div>

<!-- ⑥  RESULTS -->
<div class="sec"><span class="sec-num">⑥</span><span class="sec-ar">Final Test Results Summary</span><span class="sec-en">Section 6</span></div>
<div class="results-band">
  <div class="rb rb-mdd">
    <span class="rb-lbl">Maximum Dry Density</span>
    <span class="rb-sym">MDD — ρ<sub>d,max</sub></span>
    <span class="rb-val">${MDD}</span>
    <span class="rb-unit">${MDDunit}</span>
  </div>
  <div class="rb rb-omc">
    <span class="rb-lbl">Optimum Moisture Content</span>
    <span class="rb-sym">OMC — w<sub>opt</sub></span>
    <span class="rb-val">${OMC}</span>
    <span class="rb-unit">%</span>
  </div>
  <div class="rb rb-corr">
    <span class="rb-lbl">${hasCorr ? 'D4718 Corrected MDD' : 'USCS Classification'}</span>
    <span class="rb-sym">${hasCorr ? 'Corrected MDD' : 'D2487 Symbol'}</span>
    <span class="rb-val" style="font-size:${hasCorr?'13pt':'13pt'};">${hasCorr ? corrMDD : (uscsSymbol!=='—'?uscsSymbol:'—')}</span>
    <span class="rb-unit">${hasCorr ? MDDunit : ''}</span>
  </div>
</div>

<!-- REMARKS -->
<div style="font-size:7pt;font-weight:700;color:#374151;margin:3px 0 2px;">Remarks / Notes:</div>
<div class="remarks">&#8203;</div>

<!-- ⑦  SIGNATURES -->
<div class="sec" style="margin-top:3px;"><span class="sec-num">⑦</span><span class="sec-ar">Signatures &amp; Authorization</span><span class="sec-en">ISO 17025 §7.8.2</span></div>
<div class="sig-grid">
  <div class="sig-cell">
    <span class="sig-role">Tested By</span>
    <span class="sig-name">${testedBy}</span>
    <span class="sig-date">Date: ${testDate}</span>
    <span class="sig-stamp"></span>
  </div>
  <div class="sig-cell">
    <span class="sig-role">Reviewed By</span>
    <span class="sig-name"></span>
    <span class="sig-date">Date: _______________</span>
    <span class="sig-stamp"></span>
  </div>
  <div class="sig-cell">
    <span class="sig-role">Technical Manager</span>
    <span class="sig-name"></span>
    <span class="sig-date">Date: _______________</span>
    <span class="sig-stamp"></span>
  </div>
</div>

<!-- FOOTER -->
<div class="footer">
  <span class="footer-left">
    ASTM D1557-12(2021) | ASTM D4718 | ASTM D854 | ASTM D2487
    <span class="iso-badge">ISO/IEC 17025:2017</span>
  </span>
  <span class="footer-right">
    Issue Date: ${reportDate} &nbsp;|&nbsp; Rev.01
  </span>
</div>

</div><!-- .page -->

<div class="no-print" style="text-align:center;padding:14px;background:#1e293b;">
  <button onclick="window.print()" style="background:linear-gradient(135deg,#2563eb,#1d4ed8);color:#fff;padding:10px 32px;border:none;border-radius:8px;font-size:1rem;font-weight:700;cursor:pointer;font-family:Inter,sans-serif;margin-right:8px;">
    🖨️ Print Report
  </button>
  <button onclick="window.close()" style="background:linear-gradient(135deg,#475569,#334155);color:#fff;padding:10px 24px;border:none;border-radius:8px;font-size:1rem;font-weight:700;cursor:pointer;font-family:Inter,sans-serif;">
    ✕ Close
  </button>
</div>
</body>
</html>`;

  // ── عرض التقرير — srcdoc يتجنب قيود file:// تماماً ──────────
  const modal   = document.getElementById('proctorReportModal');
  const content = document.getElementById('proctorReportContent');
  content.innerHTML = '';
  const iframe = document.createElement('iframe');
  iframe.style.cssText = 'width:100%;height:88vh;border:none;border-radius:0 0 12px 12px;';
  // srcdoc لا يحتاج URL — يعمل على file:// وhttp:// على حد سواء
  iframe.srcdoc = elkBW(reportHTML);
  content.appendChild(iframe);
  modal.style.display = 'block';
}

// ══════════════════════════════════════════════════════════════════
// GRADATION REPORT GENERATOR — يولّد تقرير A4 كامل من نتائج D6913
// ══════════════════════════════════════════════════════════════════

/* D698/D1557 sections 1.3: Methods A and B use 25 blows (4-in mold); Method C uses 56 blows (6-in mold) */
(function () {
    var m = document.getElementById('proctor_method');
    if (m) m.addEventListener('change', function () {
        var b = document.getElementById('prc_blows');
        if (b) b.value = (m.value === 'C') ? 56 : 25;
    });
})();
