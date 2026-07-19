// ============================================
// BITUMEN CALCULATOR - SCRIPT (v3.0)
// Bulletproof conversions + live display + breakdown
// ============================================

// ====== UNIT CONVERSION CONSTANTS ======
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

// ====== VALIDATION RANGES ======
const VALIDATION_RANGES = {
    length: { min: 0.001, max: 100000, msg: 'Length must be between 0.001 and 100,000 units.' },
    width: { min: 0.001, max: 100000, msg: 'Width must be between 0.001 and 100,000 units.' },
    thickness: { min: 0.1, max: 5000, msg: 'Thickness must be between 0.1 and 5,000 units.' },
    bitumenPercent: { min: 0.1, max: 100, msg: 'Bitumen content must be between 0.1% and 100%.' },
    density: { min: 100, max: 5000, msg: 'Density must be between 100 and 5,000 units.' }
};

// ====== INPUT VALIDATION ======
function validateInput(input, fieldName, errorId) {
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
    } else if (range && value < range.min) {
        isValid = false;
        message = range.msg;
    } else if (range && value > range.max) {
        isValid = false;
        message = range.msg;
    }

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

    return isValid ? value : null;
}

function clearValidation(input, errorId) {
    input.classList.remove('error');
    document.getElementById(errorId).classList.add('hidden');
    input.setAttribute('aria-invalid', 'false');
}

// ====== LIVE UNIT CONVERSION DISPLAY ======
function updateLiveConversions() {
    const rawLength = parseFloat(document.getElementById('length').value);
    const rawWidth = parseFloat(document.getElementById('width').value);
    const rawThickness = parseFloat(document.getElementById('thickness').value);
    const rawDensity = parseFloat(document.getElementById('density').value);

    const lengthUnit = document.getElementById('lengthUnit').value;
    const widthUnit = document.getElementById('widthUnit').value;
    const thicknessUnit = document.getElementById('thicknessUnit').value;
    const densityUnit = document.getElementById('densityUnit').value;

    const liveEl = document.getElementById('liveConversions');

    if (!isNaN(rawLength) && !isNaN(rawWidth) && !isNaN(rawThickness) && !isNaN(rawDensity)) {
        liveEl.classList.remove('hidden');

        const lenM = rawLength * CONVERSIONS.length[lengthUnit];
        const widM = rawWidth * CONVERSIONS.length[widthUnit];
        const thickM = rawThickness * CONVERSIONS.thickness[thicknessUnit];
        const densKg = rawDensity * CONVERSIONS.density[densityUnit];

        document.getElementById('liveLen').textContent = lenM.toLocaleString('en-US', {maximumFractionDigits: 4}) + ' m';
        document.getElementById('liveWid').textContent = widM.toLocaleString('en-US', {maximumFractionDigits: 4}) + ' m';
        document.getElementById('liveThick').textContent = thickM.toLocaleString('en-US', {maximumFractionDigits: 4}) + ' m';
        document.getElementById('liveDens').textContent = densKg.toLocaleString('en-US', {maximumFractionDigits: 0}) + ' kg/m³';

        // Also update individual conversion labels
        document.getElementById('length-conv').textContent = '';
        document.getElementById('width-conv').textContent = '';
        document.getElementById('thickness-conv').textContent = rawThickness + ' ' + thicknessUnit + ' → ' + thickM.toLocaleString('en-US', {maximumFractionDigits: 4}) + ' m';
        document.getElementById('density-conv').textContent = '';
    } else {
        liveEl.classList.add('hidden');
        document.getElementById('length-conv').textContent = '';
        document.getElementById('width-conv').textContent = '';
        document.getElementById('thickness-conv').textContent = '';
        document.getElementById('density-conv').textContent = '';
    }
}

// Attach live conversion listeners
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
    if (select) {
        select.addEventListener('change', updateLiveConversions);
    }
});

// ====== CALCULATION ENGINE ======
document.getElementById('calcForm').addEventListener('submit', function(e) {
    e.preventDefault();

    const rawLength = validateInput(document.getElementById('length'), 'length', 'length-error');
    const rawWidth = validateInput(document.getElementById('width'), 'width', 'width-error');
    const rawThickness = validateInput(document.getElementById('thickness'), 'thickness', 'thickness-error');
    const rawBitumenPercent = validateInput(document.getElementById('bitumenPercent'), 'bitumenPercent', 'bitumen-error');
    const rawDensity = validateInput(document.getElementById('density'), 'density', 'density-error');

    if (rawLength === null || rawWidth === null || rawThickness === null || 
        rawBitumenPercent === null || rawDensity === null) {
        showToast('Please fix the errors above before calculating.', 'error');
        return;
    }

    const btn = document.getElementById('calcBtn');
    btn.disabled = true;
    btn.textContent = 'Calculating...';

    setTimeout(() => {
        performCalculation(rawLength, rawWidth, rawThickness, rawBitumenPercent, rawDensity);
        btn.disabled = false;
        btn.textContent = 'Calculate';
        showToast('Calculation complete!', 'success');
    }, 300);
});

function performCalculation(rawLength, rawWidth, rawThickness, rawBitumenPercent, rawDensity) {
    const lengthUnit = document.getElementById('lengthUnit').value;
    const widthUnit = document.getElementById('widthUnit').value;
    const thicknessUnit = document.getElementById('thicknessUnit').value;
    const densityUnit = document.getElementById('densityUnit').value;
    const rawPrice = parseFloat(document.getElementById('pricePerTonne').value);

    // EXPLICIT CONVERSIONS
    const lenM = rawLength * CONVERSIONS.length[lengthUnit];
    const widM = rawWidth * CONVERSIONS.length[widthUnit];
    const thickM = rawThickness * CONVERSIONS.thickness[thicknessUnit];
    const densKg = rawDensity * CONVERSIONS.density[densityUnit];

    // CALCULATIONS
    const volume = lenM * widM * thickM;
    const totalWeightKg = volume * densKg;
    const totalWeightTonnes = totalWeightKg / 1000;
    const bitumenWeightTonnes = totalWeightTonnes * (rawBitumenPercent / 100);
    const aggregateWeightTonnes = totalWeightTonnes - bitumenWeightTonnes;

    let totalCost = null;
    if (!isNaN(rawPrice) && rawPrice > 0) {
        totalCost = totalWeightTonnes * rawPrice;
    }

    // FORMAT
    const fmt = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const fmt0 = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 0 });
    const fmt4 = (n) => n.toLocaleString('en-US', { minimumFractionDigits: 4, maximumFractionDigits: 4 });

    // DISPLAY RESULTS
    document.getElementById('resVolume').innerText = fmt(volume);
    document.getElementById('resTotalMix').innerText = fmt(totalWeightTonnes);
    document.getElementById('resBitumen').innerText = fmt(bitumenWeightTonnes);
    document.getElementById('resAggregate').innerText = fmt(aggregateWeightTonnes);

    if (totalCost !== null) {
        document.getElementById('resCost').innerText = fmt(totalCost);
        document.getElementById('resCostWrapper').classList.remove('hidden');
    } else {
        document.getElementById('resCostWrapper').classList.add('hidden');
    }

    // BUILD BREAKDOWN (competitor-style with explicit steps)
    const breakdownData = {
        rawLength, lengthUnit, lenM,
        rawWidth, widthUnit, widM,
        rawThickness, thicknessUnit, thickM,
        rawDensity, densityUnit, densKg,
        volume,
        totalWeightKg, totalWeightTonnes,
        rawBitumenPercent, bitumenWeightTonnes, aggregateWeightTonnes,
        rawPrice, totalCost
    };
    displayBreakdown(breakdownData, fmt, fmt0, fmt4);

    document.getElementById('resultsPlaceholder').classList.add('hidden');
    document.getElementById('resultsContent').classList.remove('hidden');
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
        <div class="grid grid-cols-2 gap-x-4 gap-y-1 mb-3">
            <div>Length: <span class="text-white">${fmt(data.rawLength)} ${lu}</span></div>
            <div class="text-right text-slate-500">= ${fmt4(data.lenM)} m</div>
            <div>Width: <span class="text-white">${fmt(data.rawWidth)} ${wu}</span></div>
            <div class="text-right text-slate-500">= ${fmt4(data.widM)} m</div>
            <div>Thickness: <span class="text-white">${fmt(data.rawThickness)} ${tu}</span></div>
            <div class="text-right text-slate-500">= ${fmt4(data.thickM)} m</div>
            <div>Density: <span class="text-white">${fmt(data.rawDensity)} ${du}</span></div>
            <div class="text-right text-slate-500">= ${fmt(data.densKg)} kg/m³</div>
        </div>

        <div class="border-b border-slate-800 pb-2 mb-2">
            <span class="text-amber-400 font-bold">Calculations</span>
        </div>
        <div class="space-y-2 mb-3">
            <div class="flex items-center gap-2">
                <span class="text-slate-400">L × W × T</span>
                <span class="text-amber-500">→</span>
                <span class="text-white">Volume</span>
            </div>
            <div class="pl-4 text-slate-400">
                ${fmt4(data.lenM)} × ${fmt4(data.widM)} × ${fmt4(data.thickM)} = <span class="text-amber-400 font-bold">${fmt(data.volume)} m³</span>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-slate-400">× Density</span>
                <span class="text-amber-500">→</span>
                <span class="text-white">Total Weight</span>
            </div>
            <div class="pl-4 text-slate-400">
                ${fmt(data.volume)} × ${fmt(data.densKg)} = ${fmt0(data.totalWeightKg)} kg = <span class="text-amber-400 font-bold">${fmt(data.totalWeightTonnes)} tonnes</span>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-slate-400">× ${data.rawBitumenPercent}%</span>
                <span class="text-amber-500">→</span>
                <span class="text-white">Bitumen Qty</span>
            </div>
            <div class="pl-4 text-slate-400">
                ${fmt(data.totalWeightTonnes)} × ${(data.rawBitumenPercent/100).toFixed(4)} = <span class="text-amber-400 font-bold">${fmt(data.bitumenWeightTonnes)} tonnes</span>
            </div>
            <div class="flex items-center gap-2">
                <span class="text-slate-400">Total − Bitumen</span>
                <span class="text-amber-500">→</span>
                <span class="text-white">Aggregate</span>
            </div>
            <div class="pl-4 text-slate-400">
                ${fmt(data.totalWeightTonnes)} − ${fmt(data.bitumenWeightTonnes)} = <span class="text-amber-400 font-bold">${fmt(data.aggregateWeightTonnes)} tonnes</span>
            </div>`;

    if (data.totalCost !== null) {
        html += `
            <div class="flex items-center gap-2">
                <span class="text-slate-400">× $${fmt(data.rawPrice)}/t</span>
                <span class="text-amber-500">→</span>
                <span class="text-white">Total Cost</span>
            </div>
            <div class="pl-4 text-slate-400">
                ${fmt(data.totalWeightTonnes)} × $${fmt(data.rawPrice)} = <span class="text-emerald-400 font-bold">$${fmt(data.totalCost)}</span>
            </div>`;
    }

    html += `</div>`;

    innerEl.innerHTML = html;
    breakdownEl.classList.remove('hidden');
}

function resetForm() {
    document.getElementById('calcForm').reset();
    document.getElementById('resultsPlaceholder').classList.remove('hidden');
    document.getElementById('resultsContent').classList.add('hidden');
    document.getElementById('resCostWrapper').classList.add('hidden');
    document.getElementById('liveConversions').classList.add('hidden');

    const breakdownEl = document.getElementById('calcBreakdown');
    if (breakdownEl) {
        breakdownEl.classList.add('hidden');
        document.getElementById('breakdownInner').innerHTML = '';
    }

    ['length', 'width', 'thickness', 'bitumenPercent', 'density'].forEach(id => {
        clearValidation(document.getElementById(id), `${id}-error`);
    });

    document.getElementById('length-conv').textContent = '';
    document.getElementById('width-conv').textContent = '';
    document.getElementById('thickness-conv').textContent = '';
    document.getElementById('density-conv').textContent = '';

    showToast('Form reset successfully', 'info');
}

// ====== ACCORDION ======
function toggleAccordion(element) {
    let parent = element.parentElement;
    let content = parent.querySelector('.accordion-content');
    let isOpen = parent.classList.toggle('accordion-open');

    element.querySelector('span:last-child').innerText = isOpen ? '−' : '+';
    element.setAttribute('aria-expanded', isOpen ? 'true' : 'false');

    if (isOpen) {
        content.style.maxHeight = content.scrollHeight + 'px';
    } else {
        content.style.maxHeight = '0';
    }
}

// ====== PRINT & COPY ======
function printResults() {
    window.print();
}

function copyResults() {
    const volume = document.getElementById('resVolume').innerText;
    const totalMix = document.getElementById('resTotalMix').innerText;
    const bitumen = document.getElementById('resBitumen').innerText;
    const aggregate = document.getElementById('resAggregate').innerText;
    const costEl = document.getElementById('resCost');

    let text = `Bitumen Calculator Results\n`;
    text += `========================\n`;
    text += `Total Volume: ${volume} m³\n`;
    text += `Total Mix Weight: ${totalMix} tonnes\n`;
    text += `Bitumen Quantity: ${bitumen} tonnes\n`;
    text += `Aggregate Weight: ${aggregate} tonnes\n`;

    if (!document.getElementById('resCostWrapper').classList.contains('hidden')) {
        text += `Estimated Total Cost: $${costEl.innerText}\n`;
    }

    text += `\nCalculated on: ${new Date().toLocaleDateString('en-US')}`;

    navigator.clipboard.writeText(text).then(() => {
        showToast('Results copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy. Please try again.', 'error');
    });
}

// ====== TOAST ======
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = 'fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg text-sm font-medium opacity-0 pointer-events-none transition-opacity duration-300 z-50';

    if (type === 'success') toast.classList.add('bg-emerald-600', 'text-white');
    else if (type === 'error') toast.classList.add('bg-red-600', 'text-white');
    else toast.classList.add('bg-slate-900', 'text-white');

    toast.classList.add('show');
    setTimeout(() => { toast.classList.remove('show'); }, 3000);
}

// ====== INIT ======
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('currentYear').textContent = new Date().getFullYear();
    updateLiveConversions();
});
