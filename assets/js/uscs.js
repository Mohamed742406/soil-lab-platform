/* USCS / AASHTO soil classification */
function getGradationDataFromDOM() {
            // ── Read from results.unified (exact values) ─────────────────
            const getPass = (openingMm) => {
                if (results && results.unified && results.unified.length > 0) {
                    const r = results.unified.find(x => Math.abs(x.opening - openingMm) < 0.01);
                    if (r) return r.passPct;          // exact float from calculation
                }
                // fallback: results.final (rounded ints)
                if (results && results.final && results.final.length > 0) {
                    const r = results.final.find(x => Math.abs(x.opening - openingMm) < 0.01);
                    if (r) return r.ppnExact ?? r.ppn ?? null;
                }
                return null;
            };

            // ── Cu / Cc — prefer results.dValues, fallback DOM ───────────
            const dv = (results && results.dValues) ? results.dValues : {};
            const Cu = (dv.Cu  != null && !isNaN(dv.Cu))  ? dv.Cu  :
                       (() => { const t = document.getElementById('cuValue')?.textContent;
                                return (t && t !== '—') ? parseFloat(t) : null; })();
            const Cc = (dv.Cc  != null && !isNaN(dv.Cc))  ? dv.Cc  :
                       (() => { const t = document.getElementById('ccValue')?.textContent;
                                return (t && t !== '—') ? parseFloat(t) : null; })();

            return {
                percentPassingNo200: getPass(0.075),
                percentPassingNo4:   getPass(4.75),
                percentPassingNo10:  getPass(2.0),
                percentPassingNo40:  getPass(0.425),
                Cu: Cu,
                Cc: Cc,
                D10: dv.D10 ?? null,
                D30: dv.D30 ?? null,
                D60: dv.D60 ?? null
            };
        }

        /**
         * قراءة بيانات حدود أتربرج من واجهة المستخدم
         * Read Atterberg limits data from DOM
         */
        function getAtterbergDataFromDOM() {
            const llText = document.getElementById('d4318_LL_val').textContent;
            const plText = document.getElementById('d4318_PL_val').textContent;
            const piText = document.getElementById('d4318_PI_val').textContent;
            
            return {
                LL: llText !== '—' ? parseFloat(llText) : null,
                PL: plText !== '—' ? parseFloat(plText) : null,
                PI: piText !== '—' ? parseFloat(piText) : null
            };
        }

        /**
         * قراءة بيانات الدمك من واجهة المستخدم (اختياري)
         * Read Proctor data from DOM (optional)
         */
        function getProctorDataFromDOM() {
            const omcText = document.getElementById('omcResult').textContent;
            const mddText = document.getElementById('mddResult').textContent;
            const mddUnit = document.getElementById('mddUnit').textContent;
            
            return {
                OMC: omcText !== '—' ? parseFloat(omcText) : null,
                MDD: mddText !== '—' ? parseFloat(mddText) : null,
                MDD_unit: mddUnit
            };
        }

        /**
         * تحديد هل التربة خشنة أم ناعمة
         * Determine if soil is coarse-grained or fine-grained
         */
        function isCoarseGrained(percentPassingNo200) {
            return percentPassingNo200 < 50;
        }

        /**
         * تحديد هل التربة حصى أم رمل
         * Determine if coarse soil is gravel or sand
         */
        function isGravel(percentPassingNo4) {
            return percentPassingNo4 < 50;
        }

        /**
         * تقييم موقع النقطة بالنسبة لـ A-line
         * Evaluate position relative to A-line
         * A-line: PI = 0.73 × (LL - 20)
         */
        function getALinePosition(LL, PI) {
    const PI_A = 0.73 * (LL - 20);    // معادلة A-line [web:125]
    const diff = PI - PI_A;
    const tol = 0.1;                  // سماحية صغيرة (0.1%)

    if (diff > tol) {
        return { position: 'above', PI_A, diff };
    } else if (diff < -tol) {
        return { position: 'below', PI_A, diff };
    } else {
        return { position: 'on', PI_A, diff };
    }
}

        /**
         * تحديد هل التدرج جيد أم ضعيف
         * Determine if gradation is well-graded or poorly-graded
         */
        function isWellGraded(Cu, Cc, isGravelType) {
            if (Cu === null || Cc === null) return null;
            
            const cuThreshold = isGravelType ? 4 : 6;
            const ccInRange = Cc >= 1 && Cc <= 3;
            
            return Cu >= cuThreshold && ccInRange;
        }

        /**
         * تحديد نوع الغرامات (طمي أم طين)
         * Determine fines type (silt or clay)
         */
        function getFinesType(LL, PI) {
            if (LL === null || PI === null) return 'unknown';
            
            const aLinePos = getALinePosition(LL, PI);
            
            if (aLinePos.position === 'above') {
                return 'clay'; // C
            } else if (aLinePos.position === 'below') {
                return 'silt'; // M
            } else {
                return 'borderline'; // CL-ML type
            }
        }

        /**
         * الدالة الرئيسية لتصنيف التربة طبقاً لـ ASTM D2487
         * Main function to classify soil per ASTM D2487
         */
        function classifyUSCS() {
            // 1) قراءة البيانات من واجهة المستخدم
            const gradation = getGradationDataFromDOM();
            const atterberg = getAtterbergDataFromDOM();
            const proctor = getProctorDataFromDOM();
            
            // 2) التحقق من توفر البيانات الأساسية
            const errors = [];
            
            if (gradation.percentPassingNo4 === null) {
                errors.push('لم يتم العثور على % المار من منخل No.4 — يرجى حساب التدرج في تبويب D6913 أولاً');
            }
            if (gradation.percentPassingNo200 === null) {
                errors.push('لم يتم العثور على % المار من منخل No.200 — يرجى حساب التدرج في تبويب D6913 أولاً');
            }
            
            if (errors.length > 0) {
                alert('❌ خطأ في البيانات:\n\n' + errors.join('\n'));
                return;
            }
            
            // 3) بدء التصنيف
            let symbol = '';
            let description = '';
            let nameAr = '';
            let mainType = '';
            let aLinePosition = '—';
            
            const fines = gradation.percentPassingNo200;
            const passNo4 = gradation.percentPassingNo4;
            const Cu = gradation.Cu;
            const Cc = gradation.Cc;
            const LL = atterberg.LL;
            const PI = atterberg.PI;
            const PL = atterberg.PL;
            
            // تحديد نوع التربة الرئيسي
            if (isCoarseGrained(fines)) {
                // ========================================
                // التربة الخشنة (Coarse-grained) - أقل من 50% مار من 200
                // ========================================
                mainType = 'تربة خشنة (Coarse-grained)';
                
                const isGravelType = isGravel(passNo4);
                const prefix = isGravelType ? 'G' : 'S';
                const soilName = isGravelType ? 'حصى' : 'رمل';
                const soilNameEn = isGravelType ? 'Gravel' : 'Sand';
                
                // تحديد التدرج
                const wellGraded = isWellGraded(Cu, Cc, isGravelType);
                
                if (fines <= 5) {
                    // ========================================
                    // تربة نظيفة (Clean) - Fines ≤ 5%
                    // ========================================
                    if (wellGraded === true) {
                        symbol = prefix + 'W';
                        description = `Well-graded ${soilNameEn}`;
                        nameAr = `${soilName} جيد التدرج`;
                    } else if (wellGraded === false) {
                        symbol = prefix + 'P';
                        description = `Poorly-graded ${soilNameEn}`;
                        nameAr = `${soilName} ضعيف التدرج`;
                    } else {
                        // لا توجد بيانات Cu/Cc كافية
                        symbol = prefix + 'P';
                        description = `Poorly-graded ${soilNameEn} (Cu/Cc not available)`;
                        nameAr = `${soilName} ضعيف التدرج (لا توجد بيانات Cu/Cc)`;
                    }
                    
                } else if (fines >= 12) {
                    // ========================================
                    // تربة بغرامات كثيرة - Fines ≥ 12%
                    // ========================================
                    if (LL !== null && PI !== null) {
                        const finesType = getFinesType(LL, PI);
                        const aLine = getALinePosition(LL, PI);
                        
                        if (finesType === 'clay' || aLine.position === 'above') {
                            symbol = prefix + 'C';
                            description = `Clayey ${soilNameEn}`;
                            nameAr = `${soilName} طيني`;
                            aLinePosition = 'فوق خط A (Above A-line)';
                        } else if (finesType === 'silt' || aLine.position === 'below') {
                            symbol = prefix + 'M';
                            description = `Silty ${soilNameEn}`;
                            nameAr = `${soilName} طميي`;
                            aLinePosition = 'تحت خط A (Below A-line)';
                        } else {
                            symbol = prefix + 'M';
                            description = `Silty ${soilNameEn} (borderline)`;
                            nameAr = `${soilName} طميي (منطقة حدية)`;
                            aLinePosition = 'على خط A (On A-line)';
                        }
                    } else {
                        // لا توجد بيانات Atterberg
                        symbol = prefix + 'M/' + prefix + 'C';
                        description = `${soilNameEn} with fines (Atterberg limits needed)`;
                        nameAr = `${soilName} بغرامات (يلزم حدود أتربرج)`;
                    }
                    
                } else {
                    // ========================================
                    // منطقة انتقالية - 5% < Fines < 12%
                    // ========================================
                    let gradeSuffix = '';
                    let finesSuffix = '';
                    
                    // تحديد التدرج
                    if (wellGraded === true) {
                        gradeSuffix = 'W';
                    } else {
                        gradeSuffix = 'P';
                    }
                    
                    // تحديد نوع الغرامات
                    if (LL !== null && PI !== null) {
                        const finesType = getFinesType(LL, PI);
                        const aLine = getALinePosition(LL, PI);
                        
                        if (finesType === 'clay' || aLine.position === 'above') {
                            finesSuffix = 'C';
                            aLinePosition = 'فوق خط A (Above A-line)';
                        } else {
                            finesSuffix = 'M';
                            aLinePosition = 'تحت خط A (Below A-line)';
                        }
                    } else {
                        finesSuffix = 'M'; // افتراضي
                    }
                    
                    symbol = prefix + gradeSuffix + '-' + prefix + finesSuffix;
                    
                    const gradeText = gradeSuffix === 'W' ? 'Well-graded' : 'Poorly-graded';
                    const finesText = finesSuffix === 'C' ? 'clayey' : 'silty';
                    const gradeTextAr = gradeSuffix === 'W' ? 'جيد التدرج' : 'ضعيف التدرج';
                    const finesTextAr = finesSuffix === 'C' ? 'طيني' : 'طميي';
                    
                    description = `${gradeText} ${soilNameEn} with ${finesText} fines`;
                    nameAr = `${soilName} ${gradeTextAr} مع غرامات ${finesTextAr === 'طيني' ? 'طينية' : 'طميية'}`;
                }
                
            } else {
                // ========================================
                // التربة الناعمة (Fine-grained) - 50% أو أكثر مار من 200
                // ========================================
                mainType = 'تربة ناعمة (Fine-grained)';
                
                if (LL === null || PI === null) {
                    alert('❌ خطأ: التربة ناعمة وتتطلب بيانات حدود أتربرج (LL, PI)\nيرجى حساب حدود أتربرج في تبويب D4318 أولاً');
                    return;
                }
                
                const aLine = getALinePosition(LL, PI);
                const plasticity = LL < 50 ? 'L' : 'H';
                const plasticityText = LL < 50 ? 'Low plasticity' : 'High plasticity';
                const plasticityTextAr = LL < 50 ? 'منخفض اللدونة' : 'عالي اللدونة';
                
                // تحديد هل طين أم طمي
                if (aLine.position === 'above') {
                    // فوق خط A → طين (Clay)
                    symbol = 'C' + plasticity;
                    description = `${plasticityText} Clay`;
                    nameAr = `طين ${plasticityTextAr}`;
                    aLinePosition = 'فوق خط A (Above A-line)';
                    
                } else if (aLine.position === 'below') {
                    // تحت خط A → طمي (Silt)
                    symbol = 'M' + plasticity;
                    description = `${plasticityText} Silt`;
                    nameAr = `طمي ${plasticityTextAr}`;
                    aLinePosition = 'تحت خط A (Below A-line)';
                    
                } else {
                    // على خط A (منطقة انتقالية)
                    if (LL < 50) {
                        symbol = 'CL-ML';
                        description = 'Silty Clay (borderline)';
                        nameAr = 'طين طميي (منطقة حدية)';
                    } else {
                        symbol = 'CH'; // عادة يُصنف كطين عالي اللدونة
                        description = 'High plasticity Clay (near A-line)';
                        nameAr = 'طين عالي اللدونة (قرب خط A)';
                    }
                    aLinePosition = 'على خط A (On A-line)';
                }
            }
            
            // 4) عرض النتائج
            document.getElementById('uscsSection').classList.remove('hidden');
            document.getElementById('uscs_symbol').textContent = symbol;
            document.getElementById('uscs_description').textContent = description;
            document.getElementById('uscs_name_ar').textContent = nameAr;
            
            document.getElementById('uscs_mainType').textContent = mainType;
            document.getElementById('uscs_finesPercent').textContent = fines.toFixed(1) + '%';
            document.getElementById('uscs_aLinePosition').textContent = aLinePosition;
            
            // عرض القيم المستخدمة
            document.getElementById('uscs_passNo4').textContent = passNo4 !== null ? passNo4.toFixed(1) + '%' : '—';
            document.getElementById('uscs_passNo200').textContent = fines.toFixed(1) + '%';
            document.getElementById('uscs_Cu').textContent = Cu !== null ? Cu.toFixed(2) : '—';
            document.getElementById('uscs_Cc').textContent = Cc !== null ? Cc.toFixed(2) : '—';
            document.getElementById('uscs_LL').textContent = LL !== null ? LL.toFixed(1) + '%' : '—';
            document.getElementById('uscs_PL').textContent = PL !== null ? PL.toFixed(1) + '%' : '—';
            document.getElementById('uscs_PI').textContent = PI !== null ? PI.toFixed(1) + '%' : '—';
            
            // عرض بيانات الدمك إن وُجدت
            if (proctor.OMC !== null && proctor.MDD !== null) {
                document.getElementById('uscs_proctorData').classList.remove('hidden');
                document.getElementById('uscs_OMC').textContent = proctor.OMC.toFixed(1);
                document.getElementById('uscs_MDD').textContent = proctor.MDD.toFixed(3);
                document.getElementById('uscs_MDD_unit').textContent = proctor.MDD_unit;
            } else {
                document.getElementById('uscs_proctorData').classList.add('hidden');
            }
            
            // التمرير إلى قسم النتائج
            document.getElementById('uscsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });
            
            // إنشاء مخرجات JSON للتصنيف
            const uscsOutput = {
                classification: {
                    symbol: symbol,
                    description: description,
                    nameArabic: nameAr,
                    mainType: mainType
                },
                inputData: {
                    gradation: {
                        percentPassingNo4: passNo4,
                        percentPassingNo200: fines,
                        Cu: Cu,
                        Cc: Cc
                    },
                    atterberg: {
                        LL: LL,
                        PL: PL,
                        PI: PI
                    },
                    proctor: proctor.OMC !== null ? {
                        OMC: proctor.OMC,
                        MDD: proctor.MDD,
                        MDD_unit: proctor.MDD_unit
                    } : null
                },
                aLineAnalysis: LL !== null && PI !== null ? {
                    PI_A: (0.73 * (LL - 20)).toFixed(2),
                    position: aLinePosition
                } : null,
                standard: 'ASTM D2487'
            };
            
            console.log('USCS Classification Result:', uscsOutput);
        }

     // =============================================
// SOIL CLASSIFICATION TAB FUNCTIONS (USCS + AASHTO)
// =============================================
// ✅ CORRECTED FOR ASTM D3282 - TABLE 2

/**
 * قراءة البيانات تلقائياً عند فتح تبويب التصنيف
 * Auto-read data when switching to classification tab
 */
function autoReadDataForClassification() {
    const gradation = getGradationDataFromDOM();   // now returns No.10 & No.40 too
    const atterberg = getAtterbergDataFromDOM();
    const proctor   = getProctorDataFromDOM();

    const fmt  = (v, unit='%') => (v != null && !isNaN(v)) ? v.toFixed(1) + unit : '—';
    const fmt2 = (v)           => (v != null && !isNaN(v)) ? v.toFixed(2)        : '—';

    document.getElementById('sc_fines').textContent   = fmt(gradation.percentPassingNo200);
    document.getElementById('sc_LL').textContent      = fmt(atterberg.LL);
    document.getElementById('sc_PL').textContent      = fmt(atterberg.PL);
    document.getElementById('sc_PI').textContent      = fmt(atterberg.PI);
    document.getElementById('sc_passNo4').textContent  = fmt(gradation.percentPassingNo4);
    document.getElementById('sc_passNo10').textContent = fmt(gradation.percentPassingNo10);
    document.getElementById('sc_passNo40').textContent = fmt(gradation.percentPassingNo40);
    document.getElementById('sc_CuCc').textContent    =
        (gradation.Cu != null && gradation.Cc != null)
            ? fmt2(gradation.Cu) + ' / ' + fmt2(gradation.Cc) : '—';
}

/**
 * حساب دليل المجموعة (Group Index) طبقاً لـ AASHTO
 * Calculate Group Index per AASHTO M 145 / D3282
 * GI = (F-35)[0.2 + 0.005(LL-40)] + 0.01(F-15)(PI-10)
 */
function calculateGroupIndex(F, LL, PI) {
    let term1 = (F - 35) * (0.2 + 0.005 * (LL - 40));
    let term2 = 0.01 * (F - 15) * (PI - 10);
    
    if (term1 < 0) term1 = 0;
    if (term2 < 0) term2 = 0;
    
    let GI = term1 + term2;
    GI = Math.max(0, Math.round(GI));
    
    return GI;
}

/**
 * تصنيف التربة طبقاً لنظام AASHTO
 * Classify soil per AASHTO M 145 / ASTM D3282 ✅ CORRECTED
 */
function classifyAASHTO(passNo10, passNo40, passNo200, LL, PI) {
    // ══════════════════════════════════════════════════════════════════
    // AASHTO M 145 / ASTM D3282 — Full rewrite per Table 1 (left→right)
    // Classification proceeds left-to-right: first matching group wins.
    // LL / PI may be null (not tested) — handled per standard notes.
    // ══════════════════════════════════════════════════════════════════
    const F   = passNo200;          // % passing No.200 (0.075 mm)
    const p40 = passNo40;           // % passing No.40  (0.425 mm)
    const p10 = passNo10;           // % passing No.10  (2.0 mm)

    // helpers — treat null/NaN as "not available"
    const hasLL = LL !== null && !isNaN(LL);
    const hasPI = PI !== null && !isNaN(PI);
    const llV   = hasLL ? LL : null;
    const piV   = hasPI ? PI : null;

    // ── Partial GI used for A-2-6 / A-2-7 ────────────────────────────
    const partialGI = (F !== null && hasPI)
        ? Math.max(0, Math.round(0.01 * (F - 15) * (piV - 10)))
        : 0;
    // ── Full GI for silt-clay groups ─────────────────────────────────
    const fullGI = calculateGroupIndex(F, llV || 0, piV || 0);

    // ══════════════════════════════════════════════════════════════════
    // GRANULAR MATERIALS — F ≤ 35%
    // ══════════════════════════════════════════════════════════════════
    if (F <= 35) {

        // ── A-1-a ─────────────────────────────────────────────────────
        // No.10 ≤ 50,  No.40 ≤ 30,  No.200 ≤ 15,  PI ≤ 6 (or NP/N/A)
        const p10ok  = (p10  === null || p10  <= 50);
        const pi_a1a = (!hasPI || piV <= 6);
        if (F <= 15 && p40 !== null && p40 <= 30 && p10ok && pi_a1a) {
            return { group: 'A-1-a', subgroup: 'A-1',
                desc: 'Stone fragments, gravel, and sand',
                descAr: 'شظايا حجرية وحصى ورمل', gi: 0 };
        }

        // ── A-1-b ─────────────────────────────────────────────────────
        // No.40 ≤ 50,  No.200 ≤ 25,  PI ≤ 6 (or NP/N/A)
        const pi_a1b = (!hasPI || piV <= 6);
        if (F <= 25 && p40 !== null && p40 <= 50 && pi_a1b) {
            return { group: 'A-1-b', subgroup: 'A-1',
                desc: 'Stone fragments, gravel, and sand',
                descAr: 'شظايا حجرية وحصى ورمل', gi: 0 };
        }

        // ── A-3 ───────────────────────────────────────────────────────
        // No.40 > 50 min,  No.200 ≤ 10,  PI = NP (0 or null/NaN)
        const pi_a3 = (!hasPI || piV === 0);
        if (F <= 10 && p40 !== null && p40 > 50 && pi_a3) {
            return { group: 'A-3', subgroup: 'A-3',
                desc: 'Fine sand', descAr: 'رمل ناعم', gi: 0 };
        }

        // ── A-2 sub-groups (F ≤ 35, none of A-1/A-3 matched) ─────────
        // If LL/PI not available → can only narrow to A-2 range
        if (!hasLL || !hasPI) {
            // Determine best-guess sub-group with note
            let note = '(يلزم Atterberg لتحديد A-2-4/5/6/7)';
            return { group: 'A-2*', subgroup: 'A-2',
                desc: 'Silty or clayey gravel and sand ' + note,
                descAr: 'حصى ورمل طميي/طيني — ' + note, gi: 0,
                needsAtterberg: true };
        }

        // A-2-4: LL ≤ 40,  PI ≤ 10
        if (llV <= 40 && piV <= 10)
            return { group: 'A-2-4', subgroup: 'A-2',
                desc: 'Silty or clayey gravel and sand',
                descAr: 'حصى ورمل طميي أو طيني', gi: 0 };

        // A-2-5: LL ≥ 41,  PI ≤ 10
        if (llV >= 41 && piV <= 10)
            return { group: 'A-2-5', subgroup: 'A-2',
                desc: 'Silty or clayey gravel and sand',
                descAr: 'حصى ورمل طميي أو طيني', gi: 0 };

        // A-2-6: LL ≤ 40,  PI ≥ 11
        if (llV <= 40 && piV >= 11)
            return { group: 'A-2-6', subgroup: 'A-2',
                desc: 'Silty or clayey gravel and sand',
                descAr: 'حصى ورمل طميي أو طيني', gi: partialGI };

        // A-2-7: LL ≥ 41,  PI ≥ 11
        return { group: 'A-2-7', subgroup: 'A-2',
            desc: 'Silty or clayey gravel and sand',
            descAr: 'حصى ورمل طميي أو طيني', gi: partialGI };
    }

    // ══════════════════════════════════════════════════════════════════
    // SILT-CLAY MATERIALS — F > 35%
    // ══════════════════════════════════════════════════════════════════

    // If LL/PI not available → cannot classify silt-clay materials
    if (!hasLL || !hasPI) {
        return { group: 'A-4*', subgroup: 'A-4',
            desc: 'Silty soils (Atterberg limits needed for exact group)',
            descAr: 'تربة طميية — يلزم Atterberg للتحديد الدقيق',
            gi: 0, needsAtterberg: true };
    }

    // A-4: LL ≤ 40,  PI ≤ 10
    if (llV <= 40 && piV <= 10)
        return { group: 'A-4', subgroup: 'A-4',
            desc: 'Silty soils', descAr: 'تربة طميية', gi: fullGI };

    // A-5: LL ≥ 41,  PI ≤ 10
    if (llV >= 41 && piV <= 10)
        return { group: 'A-5', subgroup: 'A-5',
            desc: 'Silty soils', descAr: 'تربة طميية', gi: fullGI };

    // A-6: LL ≤ 40,  PI ≥ 11
    if (llV <= 40 && piV >= 11)
        return { group: 'A-6', subgroup: 'A-6',
            desc: 'Clayey soils', descAr: 'تربة طينية', gi: fullGI };

    // A-7-5 / A-7-6: LL ≥ 41,  PI ≥ 11
    // A-7-5 if PI ≤ (LL − 30),  else A-7-6
    if (llV >= 41 && piV >= 11) {
        if (piV <= (llV - 30))
            return { group: 'A-7-5', subgroup: 'A-7',
                desc: 'Clayey soils (elastic / high LL)',
                descAr: 'تربة طينية مرنة', gi: fullGI };
        return { group: 'A-7-6', subgroup: 'A-7',
            desc: 'Clayey soils (high volume change)',
            descAr: 'تربة طينية عالية الانتفاش', gi: fullGI };
    }

    return { group: 'Unknown', subgroup: 'Unknown',
        desc: 'Cannot classify', descAr: 'لا يمكن التصنيف', gi: 0 };
}

/**
 * تقييم التربة بناءً على دليل المجموعة
 */
function evaluateSoilByGI(gi, aashtoGroup) {
    if (aashtoGroup.startsWith('A-1') || aashtoGroup === 'A-3') {
        return { eval: 'Excellent to Good', evalAr: 'ممتاز إلى جيد', desc: 'مواد ممتازة للأساسات والقواعد' };
    }
    if (aashtoGroup.startsWith('A-2')) {
        if (gi <= 4) {
            return { eval: 'Good', evalAr: 'جيد', desc: 'مواد جيدة للأساسات' };
        } else {
            return { eval: 'Fair', evalAr: 'مقبول', desc: 'مواد مقبولة للأساسات' };
        }
    }
    
    if (gi === 0) {
        return { eval: 'Fair to Poor', evalAr: 'مقبول إلى ضعيف', desc: 'GI = 0: الحد الأدنى' };
    } else if (gi <= 4) {
        return { eval: 'Fair', evalAr: 'مقبول', desc: 'تربة مقبولة للردم' };
    } else if (gi <= 9) {
        return { eval: 'Poor', evalAr: 'ضعيف', desc: 'تربة ضعيفة للأساسات' };
    } else if (gi <= 20) {
        return { eval: 'Very Poor', evalAr: 'ضعيف جداً', desc: 'تربة غير مناسبة للأساسات' };
    } else {
        return { eval: 'Unsuitable', evalAr: 'غير مناسبة', desc: 'تربة غير صالحة للاستخدام الإنشائي' };
    }
}

/**
 * الدالة الرئيسية لحساب التصنيف
 */
function calculateSoilClassification() {
    const gradation = getGradationDataFromDOM();
    const atterberg = getAtterbergDataFromDOM();
    const proctor = getProctorDataFromDOM();
    const aashtoRef = document.querySelector('input[name="aashtoRef"]:checked').value;
    
    const messages = [];
    
    if (gradation.percentPassingNo200 === null) {
        messages.push('⚠️ لم يتم حساب التدرج — احسب D6913 أولاً للحصول على % Passing No.200');
    }
    if (gradation.percentPassingNo4 === null) {
        messages.push('⚠️ لم يتم العثور على % Passing No.4 — احسب D6913 أولاً');
    }
    
    if (messages.length > 0) {
        document.getElementById('soilClassValidation').innerHTML = messages.map(m => 
            `<div class="validation-msg validation-warning">${m}</div>`
        ).join('');
        document.getElementById('soilClassResults').classList.add('hidden');
        return;
    }
    
    // Use exact values from gradation object (reads results.unified → exact floats)
    const passNo10 = gradation.percentPassingNo10;
    const passNo40 = gradation.percentPassingNo40;
    const fines    = gradation.percentPassingNo200;
    const passNo4  = gradation.percentPassingNo4;
    const Cu = gradation.Cu;
    const Cc = gradation.Cc;
    const LL = atterberg.LL;
    const PL = atterberg.PL;
    let PI = atterberg.PI;
    
    if (PI === null && LL !== null && PL !== null) {
        PI = LL - PL;
    }
    
    // ========================================
    // USCS Classification (ASTM D2487)
    // ========================================
    let uscsSymbol = '', uscsDesc = '', uscsNameAr = '', uscsType = '', uscsALine = '', uscsNotes = '';
    
    if (isCoarseGrained(fines)) {
        uscsType = 'تربة خشنة (Coarse-grained)';
        const isGravelType = isGravel(passNo4);
        const prefix = isGravelType ? 'G' : 'S';
        const soilName = isGravelType ? 'حصى' : 'رمل';
        const soilNameEn = isGravelType ? 'Gravel' : 'Sand';
        const wellGraded = isWellGraded(Cu, Cc, isGravelType);
        
        if (fines <= 5) {
            if (wellGraded === true) {
                uscsSymbol = prefix + 'W';
                uscsDesc = `Well-graded ${soilNameEn}`;
                uscsNameAr = `${soilName} جيد التدرج`;
            } else {
                uscsSymbol = prefix + 'P';
                uscsDesc = `Poorly-graded ${soilNameEn}`;
                uscsNameAr = `${soilName} ضعيف التدرج`;
            }
            uscsNotes = 'Clean (Fines ≤ 5%)';
        } else if (fines >= 12) {
            if (LL !== null && PI !== null) {
                const aLine = getALinePosition(LL, PI);
                if (aLine.position === 'above') {
                    uscsSymbol = prefix + 'C';
                    uscsDesc = `Clayey ${soilNameEn}`;
                    uscsNameAr = `${soilName} طيني`;
                    uscsALine = 'فوق A-Line';
                } else {
                    uscsSymbol = prefix + 'M';
                    uscsDesc = `Silty ${soilNameEn}`;
                    uscsNameAr = `${soilName} طميي`;
                    uscsALine = 'تحت A-Line';
                }
            } else {
                uscsSymbol = prefix + 'M/' + prefix + 'C';
                uscsDesc = `${soilNameEn} with fines`;
                uscsNameAr = `${soilName} بغرامات`;
                uscsNotes = 'يلزم حدود أتربرج للتحديد';
            }
        } else {
            const gradeSuffix = wellGraded === true ? 'W' : 'P';
            let finesSuffix = 'M';
            if (LL !== null && PI !== null) {
                const aLine = getALinePosition(LL, PI);
                finesSuffix = aLine.position === 'above' ? 'C' : 'M';
                uscsALine = aLine.position === 'above' ? 'فوق A-Line' : 'تحت A-Line';
            }
            uscsSymbol = `${prefix}${gradeSuffix}-${prefix}${finesSuffix}`;
            uscsDesc = `${gradeSuffix === 'W' ? 'Well' : 'Poorly'}-graded ${soilNameEn} with ${finesSuffix === 'C' ? 'clay' : 'silt'}`;
            uscsNameAr = `${soilName} ${gradeSuffix === 'W' ? 'جيد' : 'ضعيف'} التدرج مع ${finesSuffix === 'C' ? 'طين' : 'طمي'}`;
            uscsNotes = 'Borderline (5% < Fines < 12%)';
        }
    } else {
        uscsType = 'تربة ناعمة (Fine-grained)';
        if (LL !== null && PI !== null) {
            const aLine = getALinePosition(LL, PI);
            const plasticity = LL < 50 ? 'L' : 'H';
            
            if (aLine.position === 'above') {
                uscsSymbol = 'C' + plasticity;
                uscsDesc = `${LL < 50 ? 'Low' : 'High'} plasticity Clay`;
                uscsNameAr = `طين ${LL < 50 ? 'منخفض' : 'عالي'} اللدونة`;
                uscsALine = 'فوق A-Line';
            } else if (aLine.position === 'below') {
                uscsSymbol = 'M' + plasticity;
                uscsDesc = `${LL < 50 ? 'Low' : 'High'} plasticity Silt`;
                uscsNameAr = `طمي ${LL < 50 ? 'منخفض' : 'عالي'} اللدونة`;
                uscsALine = 'تحت A-Line';
            } else {
                if (PI >= 4 && PI <= 7) {
                    uscsSymbol = 'CL-ML';
                    uscsDesc = 'Silty Clay (borderline)';
                    uscsNameAr = 'طين طميي (حدي)';
                    uscsALine = 'على A-Line';
                    uscsNotes = 'Borderline zone';
                } else {
                    uscsSymbol = (PI > 7 ? 'C' : 'M') + plasticity;
                    uscsDesc = `${LL < 50 ? 'Low' : 'High'} plasticity ${PI > 7 ? 'Clay' : 'Silt'}`;
                    uscsNameAr = `${PI > 7 ? 'طين' : 'طمي'} ${LL < 50 ? 'منخفض' : 'عالي'} اللدونة`;
                    uscsALine = 'قريب من A-Line';
                    uscsNotes = 'Near A-Line';
                }
            }
        } else {
            uscsSymbol = 'ML/CL';
            uscsDesc = 'Fine-grained soil';
            uscsNameAr = 'تربة ناعمة';
            uscsNotes = 'يلزم حدود أتربرج للتحديد';
        }
    }
    
    // ========================================
    // AASHTO Classification ✅ CORRECTED
    // ========================================
    const aashtoResult = classifyAASHTO(passNo10, passNo40, fines, LL, PI);
    const soilEval = evaluateSoilByGI(aashtoResult.gi, aashtoResult.group);
    
    document.getElementById('soilClassResults').classList.remove('hidden');
    // إظهار زر الحفظ
    var scSaveBtnEl = document.getElementById('scSaveBtn');
    if (scSaveBtnEl) scSaveBtnEl.style.display = 'inline-block';
    
    // USCS Results
    document.getElementById('sc_uscs_symbol').textContent = uscsSymbol;
    document.getElementById('sc_uscs_desc').textContent = uscsDesc;
    document.getElementById('sc_uscs_name_ar').textContent = uscsNameAr;
    document.getElementById('sc_uscs_type').textContent = uscsType;
    document.getElementById('sc_uscs_aline').textContent = uscsALine || '—';
    document.getElementById('sc_uscs_notes').textContent = uscsNotes || '—';
    
    // AASHTO Results
    document.getElementById('aashtoRefDisplay').textContent = aashtoRef === 'M145' ? 'AASHTO M 145' : 'ASTM D3282';

    // Show warning if Atterberg limits are needed for exact classification
    const aashtoGroupEl = document.getElementById('sc_aashto_group');
    const aashtoDescEl  = document.getElementById('sc_aashto_desc');
    if (aashtoResult.needsAtterberg) {
        aashtoGroupEl.textContent = aashtoResult.group;
        aashtoGroupEl.style.color = '#b45309'; // amber warning
        aashtoDescEl.innerHTML = aashtoResult.descAr
            + ' <span style="color:#b45309;font-size:.85em;">⚠ يلزم اختبار حدود أتربرج (D4318) لتحديد المجموعة الفرعية بدقة</span>';
    } else {
        aashtoGroupEl.textContent = aashtoResult.group;
        aashtoGroupEl.style.color = '';
        aashtoDescEl.textContent = aashtoResult.desc + ' — ' + aashtoResult.descAr;
    }
    document.getElementById('sc_aashto_gi').textContent = aashtoResult.gi;
    document.getElementById('sc_aashto_eval').textContent = `${soilEval.evalAr} (${soilEval.eval})`;
    document.getElementById('sc_aashto_eval_desc').textContent = soilEval.desc;
    
    // Proctor Data (if available)
    if (proctor.OMC !== null && proctor.MDD !== null) {
        document.getElementById('sc_proctorData').classList.remove('hidden');
        document.getElementById('sc_OMC').textContent = proctor.OMC.toFixed(1);
        document.getElementById('sc_MDD').textContent = proctor.MDD.toFixed(3);
        document.getElementById('sc_MDD_unit').textContent = proctor.MDD_unit;
    } else {
        document.getElementById('sc_proctorData').classList.add('hidden');
    }
    
    document.getElementById('soilClassValidation').innerHTML = 
        '<div class="validation-msg validation-success">✅ تم حساب التصنيف بنجاح — Classification completed successfully</div>';
    
    console.log('Soil Classification Results:', {
        USCS: { symbol: uscsSymbol, description: uscsDesc, type: uscsType, standard: 'ASTM D2487' },
        AASHTO: { group: aashtoResult.group, GI: aashtoResult.gi, evaluation: soilEval.eval, standard: aashtoRef === 'M145' ? 'AASHTO M 145' : 'ASTM D3282' },
        inputData: { fines, passNo4, passNo10, passNo40, LL, PL, PI, Cu, Cc }
    });
}

        // =============================================
        // D2216 FUNCTIONS START
        // ASTM D2216-19 Water (Moisture) Content by Mass
        // =============================================

        function resetSoilClassification() {
            // Reset display cards
            ['sc_fines', 'sc_LL', 'sc_PL', 'sc_PI', 'sc_passNo4', 'sc_passNo10', 'sc_passNo40', 'sc_CuCc'].forEach(id => {
                document.getElementById(id).textContent = '—';
            });
            
            // Reset results
            ['sc_uscs_symbol', 'sc_uscs_desc', 'sc_uscs_name_ar', 'sc_uscs_type', 'sc_uscs_aline', 'sc_uscs_notes',
             'sc_aashto_group', 'sc_aashto_desc', 'sc_aashto_gi', 'sc_aashto_eval', 'sc_aashto_eval_desc'].forEach(id => {
                document.getElementById(id).textContent = '—';
            });
        }   // ← هنا نقفل resetSoilClassification تمامًا
    var scSaveBtnEl = document.getElementById('scSaveBtn');
    if (scSaveBtnEl) scSaveBtnEl.style.display = 'none';

// =============================================
// D854 FUNCTIONS - Specific Gravity of Soil Solids
// =============================================

// كثافة الماء حسب المعادلة المرجعية (g/mL) [web:384]
window.addEventListener('load', () => {
  const soilClassResults    = document.getElementById('soilClassResults');
  const scProctorData       = document.getElementById('sc_proctorData');
  const soilClassValidation = document.getElementById('soilClassValidation');

  if (soilClassResults)    soilClassResults.classList.add('hidden');
  if (scProctorData)       scProctorData.classList.add('hidden');
  if (soilClassValidation) soilClassValidation.innerHTML = '';
});

// دالة فتح/إغلاق الكروت (مثل دليل D854)
