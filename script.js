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

function copyAsphaltResults() {
    const area = document.getElementById('resAsphaltArea')?.innerText || '0';
    const volume = document.getElementById('resAsphaltVolume')?.innerText || '0';
    const weightKg = document.getElementById('resAsphaltWeightKg')?.innerText || '0';
    const tonnes = document.getElementById('resAsphaltTonnes')?.innerText || '0';
    const costWrapper = document.getElementById('resAsphaltCostWrapper');
    const costEl = document.getElementById('resAsphaltCost');

    let text = `Asphalt Calculator Results\n`;
    text += `========================\n`;
    text += `Pavement Area: ${area} m²\n`;
    text += `Asphalt Volume: ${volume} m³\n`;
    text += `Total Weight: ${weightKg} kg\n`;
    text += `Asphalt Required: ${tonnes} tonnes\n`;

    if (costWrapper && !costWrapper.classList.contains('hidden') && costEl) {
        text += `Estimated Cost: $${costEl.innerText}\n`;
    }
    text += `\nCalculated via Bitumen Calculator (asphalt-calculator.html)`;

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text)
            .then(() => showToast('Asphalt results copied to clipboard!', 'success'))
            .catch(() => showToast('Failed to copy. Please try manually.', 'error'));
    } else {
        showToast('Clipboard access unavailable.', 'error');
    }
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
