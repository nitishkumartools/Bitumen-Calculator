// ============================================
// BITUMEN CALCULATOR - ENGINE (v3.0)
// Includes Asphalt Calculator module
// ============================================

const CONVERSIONS = {
    length: { m: 1, ft: 0.3048, km: 1000 },
    thickness: { mm: 0.001, cm: 0.01, in: 0.0254 },
    density: { kg: 1, lb: 16.018463 }
};

const UNIT_LABELS = {
    length: { m: 'm', ft: 'ft', km: 'km' },
    thickness: { mm: 'mm', cm: 'cm', in: 'in' },
    density: { kg: 'kg/m³', lb: 'lb/ft³' }
};

const VALIDATION_RANGES = {
    length: { min: 0.001, max: 100000, msg: 'Length must be between 0.001 and 100,000 units.' },
    width: { min: 0.001, max: 100000, msg: 'Width must be between 0.001 and 100,000 units.' },
    thickness: { min: 0.1, max: 5000, msg: 'Thickness must be between 0.1 and 5,000 units.' },
    bitumenPercent: { min: 0.1, max: 100, msg: 'Bitumen content must be between 0.1% and 100%.' },
    density: { min: 100, max: 5000, msg: 'Density must be between 100 and 5,000 units.' }
};

// ====== INPUT VALIDATION ======
function validateInput(input, fieldName, errorId) {
    if (!input) return null;
    const value = parseFloat(input.value);
    const errorEl = document.getElementById(errorId);
    const range = VALIDATION_RANGES[fieldName];
    let isValid = true;
    let message = '';

    if (isNaN(value)) {
        isValid = false;
        message = 'Please enter a valid number.';
    } else if (value <= 0) {
        isValid = false;
        message = 'Value must be greater than zero.';
    } else if (range && (value < range.min || value > range.max)) {
        isValid = false;
        message = range.msg;
    }

    if (errorEl) {
        if (!isValid) {
            input.classList.add('error');
            errorEl.textContent = message;
            errorEl.classList.remove('hidden');
            input.setAttribute('aria-invalid', 'true');
        } else {
            input.classList.remove('error');
            errorEl.classList.add('hidden');
            input.setAttribute('aria-invalid', 'false');
        }
    }

    return isValid ? value : null;
}

function clearValidation(input, errorId) {
    if (!input) return;
    input.classList.remove('error');
    const errorEl = document.getElementById(errorId);
    if (errorEl) errorEl.classList.add('hidden');
    input.setAttribute('aria-invalid', 'false');
}

function hideOldResults(placeholderId, contentId, extraIds = []) {
    document.getElementById(placeholderId)?.classList.remove('hidden');
    document.getElementById(contentId)?.classList.add('hidden');

    extraIds.forEach(id => {
        document.getElementById(id)?.classList.add('hidden');
    });
}

function watchForChangedInputs(formId, placeholderId, contentId, extraIds = []) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.querySelectorAll('input, select').forEach(field => {
        field.addEventListener('input', () => {
            hideOldResults(placeholderId, contentId, extraIds);
        });

        field.addEventListener('change', () => {
            hideOldResults(placeholderId, contentId, extraIds);
        });
    });
}


// ====== LIVE UNIT CONVERSION (BITUMEN CALCULATOR) ======
function updateLiveConversions() {
    const lenEl = document.getElementById('length');
    if (!lenEl) return;

    const rawLength = parseFloat(lenEl.value);
    const rawWidth = parseFloat(document.getElementById('width')?.value);
    const rawThickness = parseFloat(document.getElementById('thickness')?.value);
    const rawDensity = parseFloat(document.getElementById('density')?.value);

    const lengthUnit = document.getElementById('lengthUnit')?.value || 'm';
    const widthUnit = document.getElementById('widthUnit')?.value || 'm';
    const thicknessUnit = document.getElementById('thicknessUnit')?.value || 'mm';
    const densityUnit = document.getElementById('densityUnit')?.value || 'kg';

    const liveEl = document.getElementById('liveConversions');

    if (!isNaN(rawLength) && !isNaN(rawWidth) && !isNaN(rawThickness) && !isNaN(rawDensity)) {
        if (liveEl) liveEl.classList.remove('hidden');

        const lenM = rawLength * CONVERSIONS.length[lengthUnit];
        const widM = rawWidth * CONVERSIONS.length[widthUnit];
        const thickM = rawThickness * CONVERSIONS.thickness[thicknessUnit];
        const densKg = rawDensity * CONVERSIONS.density[densityUnit];

        const setTxt = (id, txt) => {
            const el = document.getElementById(id);
            if (el) el.textContent = txt;
        };

        setTxt('liveLen', lenM.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' m');
        setTxt('liveWid', widM.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' m');
        setTxt('liveThick', thickM.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' m');
        setTxt('liveDens', densKg.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' kg/m³');

        setTxt('thickness-conv', `${rawThickness} ${thicknessUnit} → ${thickM.toLocaleString('en-US', { maximumFractionDigits: 4 })} m`);
    } else if (liveEl) {
        liveEl.classList.add('hidden');
    }
}

// ====== BITUMEN CALCULATION ENGINE ======
function performCalculation(rawLength, rawWidth, rawThickness, rawBitumenPercent, rawDensity) {
    const lengthUnit = document.getElementById('lengthUnit').value;
    const widthUnit = document.getElementById('widthUnit').value;
    const thicknessUnit = document.getElementById('thicknessUnit').value;
    const densityUnit = document.getElementById('densityUnit').value;
    const rawPrice = parseFloat(document.getElementById('pricePerTonne')?.value);

    const lenM = rawLength * CONVERSIONS.length[lengthUnit];
    const widM = rawWidth * CONVERSIONS.length[widthUnit];
    const thickM = rawThickness * CONVERSIONS.thickness[thicknessUnit];
    const densKg = rawDensity * CONVERSIONS.density[densityUnit];

    const volume = lenM * widM * thickM;
    const totalWeightKg = volume * densKg;
    const totalWeightTonnes = totalWeightKg / 1000;
    const bitumenWeightTonnes = totalWeightTonnes * (rawBitumenPercent / 100);
    const aggregateWeightTonnes = totalWeightTonnes - bitumenWeightTonnes;

    let totalCost = (!isNaN(rawPrice) && rawPrice > 0) ? totalWeightTonnes * rawPrice : null;

    const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fmt0 = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
    const fmt4 = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

    document.getElementById('resVolume').innerText = fmt(volume);
    document.getElementById('resTotalMix').innerText = fmt(totalWeightTonnes);
    document.getElementById('resBitumen').innerText = fmt(bitumenWeightTonnes);
    document.getElementById('resAggregate').innerText = fmt(aggregateWeightTonnes);

    const costWrapper = document.getElementById('resCostWrapper');
    if (totalCost !== null && costWrapper) {
        document.getElementById('resCost').innerText = fmt(totalCost);
        costWrapper.classList.remove('hidden');
    } else if (costWrapper) {
        costWrapper.classList.add('hidden');
    }

    displayBreakdown({
        rawLength, lengthUnit, lenM,
        rawWidth, widthUnit, widM,
        rawThickness, thicknessUnit, thickM,
        rawDensity, densityUnit, densKg,
        volume, totalWeightKg, totalWeightTonnes,
        rawBitumenPercent, bitumenWeightTonnes, aggregateWeightTonnes,
        rawPrice, totalCost
    }, fmt, fmt0, fmt4);

    document.getElementById('resultsPlaceholder')?.classList.add('hidden');
    document.getElementById('resultsContent')?.classList.remove('hidden');
}

function displayBreakdown(data, fmt, fmt0, fmt4) {
    const breakdownEl = document.getElementById('calcBreakdown');
    const innerEl = document.getElementById('breakdownInner');
    if (!breakdownEl || !innerEl) return;

    const lu = UNIT_LABELS.length[data.lengthUnit];
    const wu = UNIT_LABELS.length[data.widthUnit];
    const tu = UNIT_LABELS.thickness[data.thicknessUnit];
    const du = UNIT_LABELS.density[data.densityUnit];

    let html = `
        <div class="border-b border-slate-800 pb-2 mb-2">
            <span class="text-amber-400 font-bold">Input Values</span>
        </div>
        <div class="grid grid-cols-2 gap-x-4 gap-y-1 mb-3 text-xs sm:text-sm">
            <div>Length: <span class="text-white">${fmt(data.rawLength)} ${lu}</span></div>
            <div class="text-right text-slate-400">= ${fmt4(data.lenM)} m</div>
            <div>Width: <span class="text-white">${fmt(data.rawWidth)} ${wu}</span></div>
            <div class="text-right text-slate-400">= ${fmt4(data.widM)} m</div>
            <div>Thickness: <span class="text-white">${fmt(data.rawThickness)} ${tu}</span></div>
            <div class="text-right text-slate-400">= ${fmt4(data.thickM)} m</div>
            <div>Density: <span class="text-white">${fmt(data.rawDensity)} ${du}</span></div>
            <div class="text-right text-slate-400">= ${fmt(data.densKg)} kg/m³</div>
        </div>

        <div class="border-b border-slate-800 pb-2 mb-2">
            <span class="text-amber-400 font-bold">Step-by-Step Calculation</span>
        </div>
        <div class="space-y-2 mb-3 text-xs sm:text-sm">
            <div>
                <span class="text-slate-400">1. Volume (L × W × T):</span><br>
                <span class="pl-2 text-slate-300">${fmt4(data.lenM)} × ${fmt4(data.widM)} × ${fmt4(data.thickM)} = <strong class="text-amber-400">${fmt(data.volume)} m³</strong></span>
            </div>
            <div>
                <span class="text-slate-400">2. Total Weight (Volume × Density):</span><br>
                <span class="pl-2 text-slate-300">${fmt(data.volume)} × ${fmt(data.densKg)} = ${fmt0(data.totalWeightKg)} kg = <strong class="text-amber-400">${fmt(data.totalWeightTonnes)} tonnes</strong></span>
            </div>
            <div>
                <span class="text-slate-400">3. Bitumen Weight (${data.rawBitumenPercent}%):</span><br>
                <span class="pl-2 text-slate-300">${fmt(data.totalWeightTonnes)} × ${(data.rawBitumenPercent/100).toFixed(4)} = <strong class="text-amber-400">${fmt(data.bitumenWeightTonnes)} tonnes</strong></span>
            </div>
            <div>
                <span class="text-slate-400">4. Aggregate Weight:</span><br>
                <span class="pl-2 text-slate-300">${fmt(data.totalWeightTonnes)} − ${fmt(data.bitumenWeightTonnes)} = <strong class="text-amber-400">${fmt(data.aggregateWeightTonnes)} tonnes</strong></span>
            </div>`;

    if (data.totalCost !== null) {
        html += `
            <div>
                <span class="text-slate-400">5. Total Estimated Cost:</span><br>
                <span class="pl-2 text-slate-300">${fmt(data.totalWeightTonnes)} tonnes × $${fmt(data.rawPrice)} = <strong class="text-emerald-400">$${fmt(data.totalCost)}</strong></span>
            </div>`;
    }

    html += `</div>`;
    innerEl.innerHTML = html;
    breakdownEl.classList.remove('hidden');
}

function resetForm() {
    const form = document.getElementById('calcForm');
    if (!form) return;
    form.reset();
    document.getElementById('resultsPlaceholder')?.classList.remove('hidden');
    document.getElementById('resultsContent')?.classList.add('hidden');
    document.getElementById('resCostWrapper')?.classList.add('hidden');
    document.getElementById('liveConversions')?.classList.add('hidden');

    const breakdownEl = document.getElementById('calcBreakdown');
    if (breakdownEl) {
        breakdownEl.classList.add('hidden');
        document.getElementById('breakdownInner').innerHTML = '';
    }

    ['length', 'width', 'thickness', 'bitumenPercent', 'density'].forEach(id => {
        const input = document.getElementById(id);
        if (input) clearValidation(input, `${id}-error`);
    });

    showToast('Form reset successfully', 'info');
}

// ====== ASPHALT CALCULATOR MODULE ======
function updateAsphaltLiveConversions() {
    const lenEl = document.getElementById('asphaltLength');
    if (!lenEl) return;

    const rawLength = parseFloat(lenEl.value);
    const rawWidth = parseFloat(document.getElementById('asphaltWidth')?.value);
    const rawThickness = parseFloat(document.getElementById('asphaltThickness')?.value);
    const rawDensity = parseFloat(document.getElementById('asphaltDensity')?.value);

    const lengthUnit = document.getElementById('asphaltLengthUnit')?.value || 'm';
    const widthUnit = document.getElementById('asphaltWidthUnit')?.value || 'm';
    const thicknessUnit = document.getElementById('asphaltThicknessUnit')?.value || 'mm';
    const densityUnit = document.getElementById('asphaltDensityUnit')?.value || 'kg';

    const liveEl = document.getElementById('asphaltLiveConversions');

    if (!isNaN(rawLength) && !isNaN(rawWidth) && !isNaN(rawThickness) && !isNaN(rawDensity)) {
        if (liveEl) liveEl.classList.remove('hidden');

        const lenM = rawLength * CONVERSIONS.length[lengthUnit];
        const widM = rawWidth * CONVERSIONS.length[widthUnit];
        const thickM = rawThickness * CONVERSIONS.thickness[thicknessUnit];
        const densKg = rawDensity * CONVERSIONS.density[densityUnit];

        const setTxt = (id, txt) => {
            const el = document.getElementById(id);
            if (el) el.textContent = txt;
        };

        setTxt('asphaltLiveLen', lenM.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' m');
        setTxt('asphaltLiveWid', widM.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' m');
        setTxt('asphaltLiveThick', thickM.toLocaleString('en-US', { maximumFractionDigits: 4 }) + ' m');
        setTxt('asphaltLiveDens', densKg.toLocaleString('en-US', { maximumFractionDigits: 0 }) + ' kg/m³');
    } else if (liveEl) {
        liveEl.classList.add('hidden');
    }
}

function performAsphaltCalculation(rawLength, rawWidth, rawThickness, rawDensity) {
    const lengthUnit = document.getElementById('asphaltLengthUnit').value;
    const widthUnit = document.getElementById('asphaltWidthUnit').value;
    const thicknessUnit = document.getElementById('asphaltThicknessUnit').value;
    const densityUnit = document.getElementById('asphaltDensityUnit').value;
    const rawPrice = parseFloat(document.getElementById('asphaltPricePerTonne')?.value);

    // Explicit Unit Conversions to Standard SI
    const lenM = rawLength * CONVERSIONS.length[lengthUnit];
    const widM = rawWidth * CONVERSIONS.length[widthUnit];
    const thickM = rawThickness * CONVERSIONS.thickness[thicknessUnit];
    const densKg = rawDensity * CONVERSIONS.density[densityUnit];

    // Core Calculations
    const areaM2 = lenM * widM;
    const volumeM3 = areaM2 * thickM;
    const totalWeightKg = volumeM3 * densKg;
    const tonnes = totalWeightKg / 1000;

    // Imperial Conversions for Output
    const areaFt2 = areaM2 * 10.76391;
    const volumeYd3 = volumeM3 * 1.30795;
    const weightLbs = totalWeightKg * 2.20462;
    const usShortTons = tonnes * 1.10231;

    let totalCost = (!isNaN(rawPrice) && rawPrice > 0) ? tonnes * rawPrice : null;

    // Formatting Helpers
    const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fmt0 = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
    const fmt4 = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

    // Populate Results DOM
    document.getElementById('resAsphaltArea').innerText = fmt(areaM2);
    document.getElementById('resAsphaltAreaFt').innerText = fmt(areaFt2);
    document.getElementById('resAsphaltVolume').innerText = fmt(volumeM3);
    document.getElementById('resAsphaltVolumeYd').innerText = fmt(volumeYd3);
    document.getElementById('resAsphaltWeightKg').innerText = fmt0(totalWeightKg);
    document.getElementById('resAsphaltWeightLbs').innerText = fmt0(weightLbs);
    document.getElementById('resAsphaltTonnes').innerText = fmt(tonnes);
    document.getElementById('resAsphaltUsTons').innerText = fmt(usShortTons);

    const costWrapper = document.getElementById('resAsphaltCostWrapper');
    if (totalCost !== null && costWrapper) {
        document.getElementById('resAsphaltCost').innerText = fmt(totalCost);
        costWrapper.classList.remove('hidden');
    } else if (costWrapper) {
        costWrapper.classList.add('hidden');
    }

    displayAsphaltBreakdown({
        rawLength, lengthUnit, lenM,
        rawWidth, widthUnit, widM,
        rawThickness, thicknessUnit, thickM,
        rawDensity, densityUnit, densKg,
        areaM2, volumeM3, totalWeightKg, tonnes,
        rawPrice, totalCost
    }, fmt, fmt0, fmt4);

    document.getElementById('asphaltResultsPlaceholder')?.classList.add('hidden');
    document.getElementById('asphaltResultsContent')?.classList.remove('hidden');
}

function displayAsphaltBreakdown(data, fmt, fmt0, fmt4) {
    const breakdownEl = document.getElementById('asphaltCalcBreakdown');
    const innerEl = document.getElementById('asphaltBreakdownInner');
    if (!breakdownEl || !innerEl) return;

    const lu = UNIT_LABELS.length[data.lengthUnit];
    const wu = UNIT_LABELS.length[data.widthUnit];
    const tu = UNIT_LABELS.thickness[data.thicknessUnit];
    const du = UNIT_LABELS.density[data.densityUnit];

    let html = `
        <div class="border-b border-slate-800 pb-2 mb-2">
            <span class="text-amber-400 font-bold">Standardized Input Data</span>
        </div>
        <div class="grid grid-cols-2 gap-x-4 gap-y-1 mb-3 text-xs sm:text-sm">
            <div>Length: <span class="text-white">${fmt(data.rawLength)} ${lu}</span></div>
            <div class="text-right text-slate-400">= ${fmt4(data.lenM)} m</div>
            <div>Width: <span class="text-white">${fmt(data.rawWidth)} ${wu}</span></div>
            <div class="text-right text-slate-400">= ${fmt4(data.widM)} m</div>
            <div>Thickness: <span class="text-white">${fmt(data.rawThickness)} ${tu}</span></div>
            <div class="text-right text-slate-400">= ${fmt4(data.thickM)} m</div>
            <div>Density: <span class="text-white">${fmt(data.rawDensity)} ${du}</span></div>
            <div class="text-right text-slate-400">= ${fmt(data.densKg)} kg/m³</div>
        </div>

        <div class="border-b border-slate-800 pb-2 mb-2">
            <span class="text-amber-400 font-bold">Step-by-Step Mathematical Calculation</span>
        </div>
        <div class="space-y-2 mb-3 text-xs sm:text-sm">
            <div>
                <span class="text-slate-400">1. Surface Area (Length × Width):</span><br>
                <span class="pl-2 text-slate-300">${fmt4(data.lenM)} m × ${fmt4(data.widM)} m = <strong class="text-amber-400">${fmt(data.areaM2)} m²</strong></span>
            </div>
            <div>
                <span class="text-slate-400">2. Volume (Area × Thickness):</span><br>
                <span class="pl-2 text-slate-300">${fmt(data.areaM2)} m² × ${fmt4(data.thickM)} m = <strong class="text-amber-400">${fmt(data.volumeM3)} m³</strong></span>
            </div>
            <div>
                <span class="text-slate-400">3. Total Mass (Volume × Density):</span><br>
                <span class="pl-2 text-slate-300">${fmt(data.volumeM3)} m³ × ${fmt(data.densKg)} kg/m³ = <strong class="text-amber-400">${fmt0(data.totalWeightKg)} kg</strong></span>
            </div>
            <div>
                <span class="text-slate-400">4. Required Asphalt Tonnage (Mass ÷ 1000):</span><br>
                <span class="pl-2 text-slate-300">${fmt0(data.totalWeightKg)} kg ÷ 1000 = <strong class="text-amber-400">${fmt(data.tonnes)} Tonnes</strong></span>
            </div>`;

    if (data.totalCost !== null) {
        html += `
            <div>
                <span class="text-slate-400">5. Estimated Material Cost:</span><br>
                <span class="pl-2 text-slate-300">${fmt(data.tonnes)} Tonnes × $${fmt(data.rawPrice)}/t = <strong class="text-emerald-400">$${fmt(data.totalCost)}</strong></span>
            </div>`;
    }

    html += `</div>`;
    innerEl.innerHTML = html;
    breakdownEl.classList.remove('hidden');
}

function resetAsphaltForm() {
    const form = document.getElementById('asphaltForm');
    if (!form) return;
    form.reset();
    document.getElementById('asphaltResultsPlaceholder')?.classList.remove('hidden');
    document.getElementById('asphaltResultsContent')?.classList.add('hidden');
    document.getElementById('resAsphaltCostWrapper')?.classList.add('hidden');
    document.getElementById('asphaltLiveConversions')?.classList.add('hidden');

    const breakdownEl = document.getElementById('asphaltCalcBreakdown');
    if (breakdownEl) {
        breakdownEl.classList.add('hidden');
        document.getElementById('asphaltBreakdownInner').innerHTML = '';
    }

    ['asphaltLength', 'asphaltWidth', 'asphaltThickness', 'asphaltDensity'].forEach(id => {
        const input = document.getElementById(id);
        if (input) clearValidation(input, `${id}-error`);
    });

    showToast('Asphalt calculator reset successfully', 'info');
}


// ====== COMMON UTILITIES ======
function toggleAccordion(element) {
    const parent = element.parentElement;
    const content = parent.querySelector('.accordion-content');
    const isOpen = parent.classList.toggle('accordion-open');

    const toggleIcon = element.querySelector('span:last-child');
    if (toggleIcon) toggleIcon.innerText = isOpen ? '−' : '+';
    element.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

    if (content) {
        content.style.maxHeight = isOpen ? content.scrollHeight + 'px' : '0';
    }
}

function printResults() {
    window.print();
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = 'fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg text-sm font-medium opacity-0 pointer-events-none transition-opacity duration-300 z-50';

    if (type === 'success') toast.classList.add('bg-emerald-600', 'text-white');
    else if (type === 'error') toast.classList.add('bg-red-600', 'text-white');
    else toast.classList.add('bg-slate-900', 'text-white');

    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

// ====== INITIALIZATION & EVENT LISTENERS ======
document.addEventListener('DOMContentLoaded', () => {
    const currentYearEl = document.getElementById('currentYear');
    if (currentYearEl) currentYearEl.textContent = new Date().getFullYear();

    // Init Bitumen Form if present
    const calcForm = document.getElementById('calcForm');
    if (calcForm) {
        calcForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const rawLength = validateInput(document.getElementById('length'), 'length', 'length-error');
            const rawWidth = validateInput(document.getElementById('width'), 'width', 'width-error');
            const rawThickness = validateInput(document.getElementById('thickness'), 'thickness', 'thickness-error');
            const rawBitumenPercent = validateInput(document.getElementById('bitumenPercent'), 'bitumenPercent', 'bitumen-error');
            const rawDensity = validateInput(document.getElementById('density'), 'density', 'density-error');

            if (rawLength === null || rawWidth === null || rawThickness === null || 
                rawBitumenPercent === null || rawDensity === null) {
                showToast('Please fix errors before calculating.', 'error');
                return;
            }

            const btn = document.getElementById('calcBtn');
            if (btn) { btn.disabled = true; btn.textContent = 'Calculating...'; }

            setTimeout(() => {
                performCalculation(rawLength, rawWidth, rawThickness, rawBitumenPercent, rawDensity);
                if (btn) { btn.disabled = false; btn.textContent = 'Calculate'; }
                showToast('Calculation complete!', 'success');
            }, 250);
        });

        ['length', 'width', 'thickness', 'bitumenPercent', 'density'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => {
                    clearValidation(input, `${id}-error`);
                    updateLiveConversions();
                });
            }
        });

        ['lengthUnit', 'widthUnit', 'thicknessUnit', 'densityUnit'].forEach(id => {
            const select = document.getElementById(id);
            if (select) select.addEventListener('change', updateLiveConversions);
        });

        updateLiveConversions();
    }

    // Init Asphalt Form if present
    const asphaltForm = document.getElementById('asphaltForm');
    if (asphaltForm) {
        asphaltForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const rawLength = validateInput(document.getElementById('asphaltLength'), 'length', 'asphaltLength-error');
            const rawWidth = validateInput(document.getElementById('asphaltWidth'), 'width', 'asphaltWidth-error');
            const rawThickness = validateInput(document.getElementById('asphaltThickness'), 'thickness', 'asphaltThickness-error');
            const rawDensity = validateInput(document.getElementById('asphaltDensity'), 'density', 'asphaltDensity-error');

            if (rawLength === null || rawWidth === null || rawThickness === null || rawDensity === null) {
                showToast('Please fix validation errors before calculating.', 'error');
                return;
            }

            const btn = document.getElementById('asphaltCalcBtn');
            if (btn) { btn.disabled = true; btn.textContent = 'Calculating...'; }

            setTimeout(() => {
                performAsphaltCalculation(rawLength, rawWidth, rawThickness, rawDensity);
                if (btn) { btn.disabled = false; btn.textContent = 'Calculate Asphalt'; }
                showToast('Asphalt calculation complete!', 'success');
            }, 250);
        });

        ['asphaltLength', 'asphaltWidth', 'asphaltThickness', 'asphaltDensity'].forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.addEventListener('input', () => {
                    clearValidation(input, `${id}-error`);
                    updateAsphaltLiveConversions();
                });
            }
        });

        ['asphaltLengthUnit', 'asphaltWidthUnit', 'asphaltThicknessUnit', 'asphaltDensityUnit'].forEach(id => {
            const select = document.getElementById(id);
            if (select) select.addEventListener('change', updateAsphaltLiveConversions);
        });

        updateAsphaltLiveConversions();
    }
});

// ============================================
// EXTENDED CALCULATOR MODULES
// ============================================

// --- 1. ASPHALT COST CALCULATOR ---
document.addEventListener('DOMContentLoaded', () => {
    const costForm = document.getElementById('asphaltCostForm');
    if (costForm) {
        const prepCheckbox = document.getElementById('costEnableBasePrep');
        const remCheckbox = document.getElementById('costEnableRemoval');

        if (prepCheckbox) {
            prepCheckbox.addEventListener('change', (e) => {
                document.getElementById('costBasePrepWrapper').classList.toggle('hidden', !e.target.checked);
            });
        }
        if (remCheckbox) {
            remCheckbox.addEventListener('change', (e) => {
                document.getElementById('costRemovalWrapper').classList.toggle('hidden', !e.target.checked);
            });
        }

        costForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const len = parseFloat(document.getElementById('costLength').value);
            const wid = parseFloat(document.getElementById('costWidth').value);
            const thick = parseFloat(document.getElementById('costThickness').value);
            const dens = parseFloat(document.getElementById('costDensity').value);
            const matPrice = parseFloat(document.getElementById('costMaterialPrice').value);

          if (
    isNaN(len) || isNaN(wid) || isNaN(thick) ||
    isNaN(dens) || isNaN(matPrice) ||
    len <= 0 || wid <= 0 || thick <= 0 ||
    dens <= 0 || matPrice < 0
) {
    document.getElementById('costResultsPlaceholder')?.classList.remove('hidden');
    document.getElementById('costResultsContent')?.classList.add('hidden');
    showToast('Please enter valid positive values.', 'error');
    return;
}


            const lenUnit = document.getElementById('costLengthUnit').value;
            const widUnit = document.getElementById('costWidthUnit').value;
            const thickUnit = document.getElementById('costThicknessUnit').value;
            const densUnit = document.getElementById('costDensityUnit').value;
            const laborUnit = document.getElementById('costLaborUnit').value;
            const laborRate = parseFloat(document.getElementById('costLaborRate').value) || 0;

            if (laborRate < 0) {
    document.getElementById('costResultsPlaceholder')?.classList.remove('hidden');
    document.getElementById('costResultsContent')?.classList.add('hidden');
    showToast('Labor rate cannot be negative.', 'error');
    return;
}

            const lenM = len * CONVERSIONS.length[lenUnit];
            const widM = wid * CONVERSIONS.length[widUnit];
            const thickM = thick * CONVERSIONS.thickness[thickUnit];
            const densKg = dens * CONVERSIONS.density[densUnit];

            const areaM2 = lenM * widM;
            const areaFt2 = areaM2 * 10.76391;
            const volM3 = areaM2 * thickM;
            const weightKg = volM3 * densKg;
            const tonnes = weightKg / 1000;

            const matCost = tonnes * matPrice;
            const laborCost = (laborUnit === 'm2') ? (areaM2 * laborRate) : (areaFt2 * laborRate);

            let basePrep = 0;
            if (document.getElementById('costEnableBasePrep')?.checked) {
                basePrep = parseFloat(document.getElementById('costBasePrepAmount').value) || 0;
            }

            let remCost = 0;
            if (document.getElementById('costEnableRemoval')?.checked) {
                remCost = parseFloat(document.getElementById('costRemovalAmount').value) || 0;
            }

            const totalCost = matCost + laborCost + basePrep + remCost;
            const costPerArea = (laborUnit === 'm2') ? (totalCost / areaM2) : (totalCost / areaFt2);

            const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

            document.getElementById('resTotalCost').innerText = fmt(totalCost);
            document.getElementById('resCostPerArea').innerText = fmt(costPerArea);
            document.getElementById('resUnitAreaLabel').innerText = (laborUnit === 'm2') ? 'm²' : 'ft²';

            document.getElementById('resCostArea').innerText = `${fmt(areaM2)} m² (${fmt(areaFt2)} ft²)`;
            document.getElementById('resCostTonnes').innerText = `${fmt(tonnes)} Tonnes`;
            document.getElementById('resMaterialCost').innerText = `$${fmt(matCost)}`;
            document.getElementById('resLaborCost').innerText = `$${fmt(laborCost)}`;
            document.getElementById('resBasePrepCost').innerText = `$${fmt(basePrep)}`;
            document.getElementById('resRemovalCost').innerText = `$${fmt(remCost)}`;

            document.getElementById('costResultsPlaceholder').classList.add('hidden');
            document.getElementById('costResultsContent').classList.remove('hidden');
            showToast('Paving cost calculated!', 'success');
        });
    }

    // --- 2. SEAL COAT CALCULATOR ---
    const sealForm = document.getElementById('sealForm');
    if (sealForm) {
        sealForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const area = parseFloat(document.getElementById('sealArea').value);
            const rate = parseFloat(document.getElementById('sealRate').value);
            const coats = parseInt(document.getElementById('sealCoats').value, 10);

            if (isNaN(area) || isNaN(rate)) {
                showToast('Please enter valid area and rate.', 'error');
                return;
            }

            const areaUnit = document.getElementById('sealAreaUnit').value;
            const rateUnit = document.getElementById('sealRateUnit').value;

            // Normalize Area to m²
            let areaM2 = area;
            if (areaUnit === 'ft2') areaM2 = area * 0.092903;
            else if (areaUnit === 'yd2') areaM2 = area * 0.836127;

            // Normalize Rate to L/m²
            let rateLM2 = rate;
            if (rateUnit === 'gal_yd2') rateLM2 = (rate * 3.78541) / 0.836127;
            else if (rateUnit === 'gal_1000ft2') rateLM2 = (rate * 3.78541) / 92.903;

            const totalLitres = areaM2 * rateLM2 * coats;
            const totalGallons = totalLitres / 3.78541;

            const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

            document.getElementById('resSealLitres').innerText = fmt(totalLitres);
            document.getElementById('resSealGallons').innerText = fmt(totalGallons);
            document.getElementById('resSealNormArea').innerText = `${fmt(areaM2)} m²`;
            document.getElementById('resSealNumCoats').innerText = `${coats} Coat(s)`;

            document.getElementById('sealResultsPlaceholder').classList.add('hidden');
            document.getElementById('sealResultsContent').classList.remove('hidden');
            showToast('Seal coat quantity calculated!', 'success');
        });
    }

    // --- 3. REMOVAL CALCULATOR ---
    const remForm = document.getElementById('removalForm');
    if (remForm) {
        remForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const area = parseFloat(document.getElementById('remArea').value);
            const depth = parseFloat(document.getElementById('remDepth').value);
            const dens = parseFloat(document.getElementById('remDensity').value);
            const swell = parseFloat(document.getElementById('remSwellFactor').value) || 1.2;
            const truckCap = parseFloat(document.getElementById('remTruckCap').value) || 15;
            const haulRate = parseFloat(document.getElementById('remHaulRate').value) || 0;

            if (isNaN(area) || isNaN(depth) || isNaN(dens)) {
                showToast('Please enter valid removal parameters.', 'error');
                return;
            }

            const areaUnit = document.getElementById('remAreaUnit').value;
            const depthUnit = document.getElementById('remDepthUnit').value;
            const densUnit = document.getElementById('remDensityUnit').value;

            let areaM2 = area;
            if (areaUnit === 'ft2') areaM2 = area * 0.092903;
            else if (areaUnit === 'yd2') areaM2 = area * 0.836127;

            const depthM = depth * CONVERSIONS.thickness[depthUnit];
            const densKg = dens * CONVERSIONS.density[densUnit];

            const inPlaceVolM3 = areaM2 * depthM;
            const looseVolM3 = inPlaceVolM3 * swell;
            const totalKg = inPlaceVolM3 * densKg;
            const tonnes = totalKg / 1000;
            const trucks = Math.ceil(tonnes / truckCap);
            const totalHaulCost = tonnes * haulRate;

            const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

            document.getElementById('resRemTonnes').innerText = fmt(tonnes);
            document.getElementById('resRemTrucks').innerText = trucks;
            document.getElementById('resRemInPlaceVol').innerText = `${fmt(inPlaceVolM3)} m³`;
            document.getElementById('resRemLooseVol').innerText = `${fmt(looseVolM3)} m³`;
            document.getElementById('resRemCost').innerText = `$${fmt(totalHaulCost)}`;

            document.getElementById('remResultsPlaceholder').classList.add('hidden');
            document.getElementById('remResultsContent').classList.remove('hidden');
            showToast('Removal estimation complete!', 'success');
        });
    }
});

// --- DENSITY CONVERTERS ---
function convertAsphaltDensity() {
    const val = parseFloat(document.getElementById('densityValue').value);
    const unit = document.getElementById('densityFromUnit').value;
    if (isNaN(val)) return;

    let kgM3 = val;
    if (unit === 't_m3') kgM3 = val * 1000;
    else if (unit === 'lb_ft3') kgM3 = val * 16.018463;

    const tM3 = kgM3 / 1000;
    const lbFt3 = kgM3 / 16.018463;

    document.getElementById('resKgM3').innerText = kgM3.toLocaleString('en-US', { maximumFractionDigits: 2 });
    document.getElementById('resTM3').innerText = tM3.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    document.getElementById('resLbFt3').innerText = lbFt3.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function convertBitumenDensity() {
    const val = parseFloat(document.getElementById('bitDensityValue').value);
    const unit = document.getElementById('bitDensityFromUnit').value;
    if (isNaN(val)) return;

    let kgM3 = val;
    if (unit === 'g_cm3' || unit === 'kg_l' || unit === 't_m3') kgM3 = val * 1000;
    else if (unit === 'lb_ft3') kgM3 = val * 16.018463;

    const gCm3 = kgM3 / 1000;
    const lbFt3 = kgM3 / 16.018463;

    document.getElementById('resBitKgM3').innerText = kgM3.toLocaleString('en-US', { maximumFractionDigits: 2 });
    document.getElementById('resBitGCm3').innerText = gCm3.toFixed(3);
    document.getElementById('resBitKgL').innerText = gCm3.toFixed(3);
    document.getElementById('resBitTM3').innerText = gCm3.toFixed(3);
    document.getElementById('resBitLbFt3').innerText = lbFt3.toFixed(2);
}

function resetCostForm() {
    document.getElementById('asphaltCostForm')?.reset();
    document.getElementById('costBasePrepWrapper')?.classList.add('hidden');
    document.getElementById('costRemovalWrapper')?.classList.add('hidden');
    document.getElementById('costResultsPlaceholder')?.classList.remove('hidden');
    document.getElementById('costResultsContent')?.classList.add('hidden');
}

function resetSealForm() {
    document.getElementById('sealForm')?.reset();
    document.getElementById('sealResultsPlaceholder')?.classList.remove('hidden');
    document.getElementById('sealResultsContent')?.classList.add('hidden');
}

function resetRemovalForm() {
    document.getElementById('removalForm')?.reset();
    document.getElementById('remResultsPlaceholder')?.classList.remove('hidden');
    document.getElementById('remResultsContent')?.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', () => {
    watchForChangedInputs(
        'calcForm',
        'resultsPlaceholder',
        'resultsContent',
        ['resCostWrapper', 'calcBreakdown']
    );

    watchForChangedInputs(
        'asphaltForm',
        'asphaltResultsPlaceholder',
        'asphaltResultsContent',
        ['resAsphaltCostWrapper', 'asphaltCalcBreakdown']
    );

    watchForChangedInputs(
        'asphaltCostForm',
        'costResultsPlaceholder',
        'costResultsContent'
    );

    watchForChangedInputs(
        'sealForm',
        'sealResultsPlaceholder',
        'sealResultsContent'
    );

    watchForChangedInputs(
        'removalForm',
        'remResultsPlaceholder',
        'remResultsContent'
    );
});


