/* ASTM D2216 water content */
let d2216Results = { determinations: [], average: null };

        /**
         * فحص درجة حرارة الفرن
         * Check oven temperature and show/hide reason field
         */
        function checkOvenTemp() {
            const temp = parseFloat(document.getElementById('d2216_ovenTemp').value) || 110;
            const reasonWrap = document.getElementById('d2216_tempReasonWrap');
            
            // Standard temperature is 110 ± 5°C (105 to 115)
            if (temp < 105 || temp > 115) {
                reasonWrap.classList.remove('hidden');
            } else {
                reasonWrap.classList.add('hidden');
                document.getElementById('d2216_tempReason').value = '';
            }
        }

        /**
         * تحديث صف واحد في جدول D2216
         * Update a single row in D2216 table
         */
        function updateD2216Row(rowNum) {
            const Mc = parseFloat(document.getElementById(`d2216_Mc_${rowNum}`).value) || 0;
            const Mcms = parseFloat(document.getElementById(`d2216_Mcms_${rowNum}`).value) || 0;
            const Mcds = parseFloat(document.getElementById(`d2216_Mcds_${rowNum}`).value) || 0;
            
            const MwEl = document.getElementById(`d2216_Mw_${rowNum}`);
            const MsEl = document.getElementById(`d2216_Ms_${rowNum}`);
            const wEl = document.getElementById(`d2216_w_${rowNum}`);
            const statusEl = document.getElementById(`d2216_status_${rowNum}`);
            
            // Reset display
            MwEl.textContent = '—';
            MsEl.textContent = '—';
            wEl.textContent = '—';
            statusEl.textContent = '—';
            statusEl.className = 'p-2 border border-gray-300 text-center';
            
            // Check if all values are entered
            if (Mc === 0 && Mcms === 0 && Mcds === 0) {
                return;
            }
            
            // Calculate
            const Mw = Mcms - Mcds;
            const Ms = Mcds - Mc;
            
            MwEl.textContent = Mw.toFixed(2);
            MsEl.textContent = Ms.toFixed(2);
            
            if (Ms > 0) {
                const w = (Mw / Ms) * 100;
                const method = document.getElementById('d2216_method').value;
                const decimals = method === 'A' ? 0 : 1;
                wEl.textContent = w.toFixed(decimals) + '%';
            }
        }

        /**
         * تحديث عرض النتائج حسب الطريقة
         * Update display based on method selection
         */
        function updateD2216Display() {
            // Recalculate all rows with new precision
            for (let i = 1; i <= 3; i++) {
                updateD2216Row(i);
            }
        }

        /**
         * التحقق من صحة بيانات صف
         * Validate a single row data
         */
        function validateD2216Row(rowNum) {
            const Mc = parseFloat(document.getElementById(`d2216_Mc_${rowNum}`).value);
            const Mcms = parseFloat(document.getElementById(`d2216_Mcms_${rowNum}`).value);
            const Mcds = parseFloat(document.getElementById(`d2216_Mcds_${rowNum}`).value);
            const statusEl = document.getElementById(`d2216_status_${rowNum}`);
            
            const errors = [];
            const warnings = [];
            
            // Check if row has any data
            if (isNaN(Mc) && isNaN(Mcms) && isNaN(Mcds)) {
                return { valid: false, empty: true, errors: [], warnings: [] };
            }
            
            // Validation rules
            if (Mc < 0 || Mcms < 0 || Mcds < 0) {
                errors.push('قيم سالبة غير مسموحة');
            }
            
            if (Mcms <= Mc && !isNaN(Mcms) && !isNaN(Mc) && Mcms > 0) {
                errors.push('Mcms يجب أن تكون > Mc');
            }
            
            if (Mcds <= Mc && !isNaN(Mcds) && !isNaN(Mc) && Mcds > 0) {
                errors.push('Mcds يجب أن تكون > Mc');
            }
            
            if (Mcms < Mcds && !isNaN(Mcms) && !isNaN(Mcds)) {
                errors.push('Mcms يجب أن تكون >= Mcds');
            }
            
            const Ms = Mcds - Mc;
            const Mw = Mcms - Mcds;
            
            if (Ms <= 0 && !isNaN(Mcds) && !isNaN(Mc)) {
                errors.push('Ms يجب أن تكون > 0');
            }
            
            if (Mw === 0 && Ms > 0) {
                warnings.push('Mw = 0 (تربة جافة تماماً)');
            }
            
            // Check for very high w%
            if (Ms > 0) {
                const w = (Mw / Ms) * 100;
                if (w > 200) {
                    warnings.push(`w% = ${w.toFixed(1)}% عالي جداً — راجع الأوزان`);
                }
            }
            
            // Update status display
            if (errors.length > 0) {
                statusEl.innerHTML = '❌';
                statusEl.className = 'p-2 border border-gray-300 text-center bg-red-100';
                statusEl.title = errors.join('\n');
            } else if (warnings.length > 0) {
                statusEl.innerHTML = '⚠️';
                statusEl.className = 'p-2 border border-gray-300 text-center bg-yellow-100';
                statusEl.title = warnings.join('\n');
            } else if (!isNaN(Mc) && !isNaN(Mcms) && !isNaN(Mcds)) {
                statusEl.innerHTML = '✅';
                statusEl.className = 'p-2 border border-gray-300 text-center bg-green-100';
                statusEl.title = 'صالح';
            }
            
            return {
                valid: errors.length === 0,
                empty: false,
                errors,
                warnings,
                data: { Mc, Mcms, Mcds, Mw, Ms, w: Ms > 0 ? (Mw / Ms) * 100 : 0 }
            };
        }

        /**
         * حساب D2216
         * Calculate water content for all determinations
         */
        function calculateD2216() {
            const messages = [];
            const method = document.getElementById('d2216_method').value;
            const decimals = method === 'A' ? 0 : 1;
            const temp = parseFloat(document.getElementById('d2216_ovenTemp').value) || 110;
            const tempReason = document.getElementById('d2216_tempReason').value.trim();
            
            // Check temperature reason if non-standard
            if ((temp < 105 || temp > 115) && tempReason === '') {
                messages.push({ type: 'error', text: 'يجب إدخال سبب استخدام درجة حرارة غير قياسية (110 ± 5°C)' });
                document.getElementById('d2216_validationMessages').innerHTML = messages.map(m => 
                    `<div class="validation-msg validation-error">❌ ${m.text}</div>`
                ).join('');
                return;
            }
            
            d2216Results.determinations = [];
            let validCount = 0;
            let sumW = 0;
            
            for (let i = 1; i <= 3; i++) {
                const validation = validateD2216Row(i);
                
                if (validation.empty) {
                    continue;
                }
                
                if (!validation.valid) {
                    messages.push({ type: 'error', text: `علبة ${i}: ${validation.errors.join(', ')}` });
                    continue;
                }
                
                if (validation.warnings.length > 0) {
                    validation.warnings.forEach(w => {
                        messages.push({ type: 'warning', text: `علبة ${i}: ${w}` });
                    });
                }
                
                d2216Results.determinations.push({
                    container: i,
                    Mc: validation.data.Mc,
                    Mcms: validation.data.Mcms,
                    Mcds: validation.data.Mcds,
                    Mw: validation.data.Mw,
                    Ms: validation.data.Ms,
                    w: validation.data.w
                });
                
                validCount++;
                sumW += validation.data.w;
            }
            
            if (validCount === 0) {
                messages.push({ type: 'error', text: 'لا توجد بيانات صالحة للحساب' });
                document.getElementById('d2216_validationMessages').innerHTML = messages.map(m => 
                    `<div class="validation-msg ${m.type === 'error' ? 'validation-error' : 'validation-warning'}">
                        ${m.type === 'error' ? '❌' : '⚠️'} ${m.text}</div>`
                ).join('');
                return;
            }
            
            // Calculate average
            d2216Results.average = sumW / validCount;
            
            // Update result cards
            for (let i = 1; i <= 3; i++) {
                const det = d2216Results.determinations.find(d => d.container === i);
                const el = document.getElementById(`d2216_result_w${i}`);
                if (det) {
                    el.textContent = det.w.toFixed(decimals) + '%';
                } else {
                    el.textContent = '—';
                }
            }
            
            document.getElementById('d2216_result_avg').textContent = d2216Results.average.toFixed(decimals) + '%';
            
            // Show results
            document.getElementById('d2216_results').classList.remove('hidden');
            
            // Add success message
            messages.push({ type: 'success', text: `تم الحساب بنجاح — ${validCount} علب صالحة — المتوسط: ${d2216Results.average.toFixed(decimals)}%` });
            
            document.getElementById('d2216_validationMessages').innerHTML = messages.map(m => 
                `<div class="validation-msg ${m.type === 'error' ? 'validation-error' : m.type === 'warning' ? 'validation-warning' : 'validation-success'}">
                    ${m.type === 'error' ? '❌' : m.type === 'warning' ? '⚠️' : '✅'} ${m.text}</div>`
            ).join('');
            
            // Log results
            console.log('D2216 Water Content Results:', d2216Results);
        }

        /**
         * إعادة تعيين D2216
         * Reset D2216 section
         */
        function resetD2216() {
            // Clear inputs
            for (let i = 1; i <= 3; i++) {
                document.getElementById(`d2216_Mc_${i}`).value = '';
                document.getElementById(`d2216_Mcms_${i}`).value = '';
                document.getElementById(`d2216_Mcds_${i}`).value = '';
                document.getElementById(`d2216_Mw_${i}`).textContent = '—';
                document.getElementById(`d2216_Ms_${i}`).textContent = '—';
                document.getElementById(`d2216_w_${i}`).textContent = '—';
                document.getElementById(`d2216_status_${i}`).textContent = '—';
                document.getElementById(`d2216_status_${i}`).className = 'p-2 border border-gray-300 text-center';
            }
            
            // Clear settings
            document.getElementById('d2216_sampleId').value = '';
            document.getElementById('d2216_ovenTemp').value = '110';
            document.getElementById('d2216_tempReason').value = '';
            document.getElementById('d2216_tempReasonWrap').classList.add('hidden');
            document.getElementById('d2216_notes').value = '';
            document.getElementById('d2216_method').value = 'A';
            
            // Clear results
            document.getElementById('d2216_result_w1').textContent = '—';
            document.getElementById('d2216_result_w2').textContent = '—';
            document.getElementById('d2216_result_w3').textContent = '—';
            document.getElementById('d2216_result_avg').textContent = '—';
            document.getElementById('d2216_results').classList.add('hidden');
            
            // Clear messages
            document.getElementById('d2216_validationMessages').innerHTML = '';
            
            // Reset state
            d2216Results = { determinations: [], average: null };
        }

        /**
         * تحميل بيانات تجريبية لـ D2216
         * Load example data for D2216
         */
        function loadD2216Example() {
    if (typeof demoProject === 'function') demoProject();
            resetD2216();
            
            document.getElementById('d2216_sampleId').value = 'B-1-2';
            document.getElementById('d2216_testDate').valueAsDate = new Date();
            document.getElementById('d2216_notes').value = 'بيانات تجريبية';
            
            // Example data: C1 from test cases
            // Mc=25.00, Mcms=75.00, Mcds=65.00 => w=25%
            document.getElementById('d2216_Mc_1').value = '25.00';
            document.getElementById('d2216_Mcms_1').value = '75.00';
            document.getElementById('d2216_Mcds_1').value = '65.00';
            
            // Example data: C2 from test cases
            // Mc=20.00, Mcms=70.00, Mcds=60.11 => w≈24.66%
            document.getElementById('d2216_Mc_2').value = '20.00';
            document.getElementById('d2216_Mcms_2').value = '70.00';
            document.getElementById('d2216_Mcds_2').value = '60.11';
            
            // Third determination
            document.getElementById('d2216_Mc_3').value = '22.50';
            document.getElementById('d2216_Mcms_3').value = '80.00';
            document.getElementById('d2216_Mcds_3').value = '68.25';
            
            // Update rows
            updateD2216Row(1);
            updateD2216Row(2);
            updateD2216Row(3);
            
            // Calculate
            setTimeout(() => calculateD2216(), 100);
        }

        /**
         * إرسال النتائج إلى D1557 (Proctor)
         * Send water content to Proctor test
         */
        function sendToProctor() {
            if (d2216Results.average === null) {
                alert('⚠️ يجب حساب المحتوى المائي أولاً');
                return;
            }
            
            // Try to find the water content input for point 1 in D1557
            const wcInput = document.getElementById('w_1');
            if (wcInput) {
                // This is a display element, not input - find the source inputs
                const wetTare = document.getElementById('wcWetTare_1');
                const dryTare = document.getElementById('wcDryTare_1');
                const tare = document.getElementById('wcTare_1');
                
                if (wetTare && dryTare && tare) {
                    // Calculate reverse values to achieve the target w%
                    // Using standard values: tare=50, drySoil=100
                    const targetW = d2216Results.average;
                    const tareVal = 50;
                    const drySoilVal = 100;
                    const waterVal = (targetW / 100) * drySoilVal;
                    
                    tare.value = tareVal.toFixed(2);
                    dryTare.value = (tareVal + drySoilVal).toFixed(2);
                    wetTare.value = (tareVal + drySoilVal + waterVal).toFixed(2);
                    
                    alert(`✅ تم نقل w% = ${d2216Results.average.toFixed(1)}% إلى نقطة 1 في D1557`);
                    return;
                }
            }
            
            alert('⚠️ لم يتم العثور على حقول D1557 — تأكد من فتح تبويب D1557 أولاً');
        }

        /**
         * إرسال النتائج إلى D6913 Composite
         * Send water content to D6913 as wfp
         */
        function sendToD6913() {
            if (d2216Results.average === null) {
                alert('⚠️ يجب حساب المحتوى المائي أولاً');
                return;
            }
            
            const wfpInput = document.getElementById('comp_wfp');
            if (wfpInput) {
                wfpInput.value = d2216Results.average.toFixed(2);
                alert(`✅ تم نقل w% = ${d2216Results.average.toFixed(2)}% إلى حقل wfp في D6913 Composite`);
            } else {
                alert('⚠️ لم يتم العثور على حقل wfp — تأكد من اختيار طريقة Composite في D6913');
            }
        }

        // =============================================
        // D2216 FUNCTIONS END
        // =============================================

        /**
         * إعادة تعيين تبويب التصنيف
         * Reset Soil Classification tab
         */
              