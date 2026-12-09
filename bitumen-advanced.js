// bitumen-advanced.js — load AFTER script.js (see homepage-patch.html)
// Adds: mix presets, wastage, compaction (loose volume), binder litres/drums, currency symbol, copy results.
(function () {
    const $ = (id) => document.getElementById(id);
    const num = (id) => { const v = parseFloat($(id)?.value); return isNaN(v) ? null : v; };
    const f = (n, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

    // Typical starting values only (density kg/m³, bitumen %). Always confirm with the project mix design.
    const PRESETS = {
        hma: [2350, 5.5], dbm: [2350, 4.5], bc: [2350, 5.4],
        sma: [2400, 6.5], ogfc: [2100, 5.0], porous: [2100, 6.0], pmb: [2350, 6.0]
    };

    let last = '';

    function extras() {
        const box = $('advResults');
        if (!box) return;
        const L = num('length'), W = num('width'), T = num('thickness'), D = num('density'), B = num('bitumenPercent');
        if ([L, W, T, D, B].some((v) => v === null)) return;

        const vol = L * CONVERSIONS.length[$('lengthUnit').value]
            * W * CONVERSIONS.length[$('widthUnit').value]
            * T * CONVERSIONS.thickness[$('thicknessUnit').value];
        const densKg = D * CONVERSIONS.density[$('densityUnit').value];
        const mixT = vol * densKg / 1000;
        const bitT = mixT * B / 100;

        const waste = num('wastage') || 0;
        const cf = num('compaction') || 1;
        const bd = num('binderDensity') || 1.03;

        const litres = bitT * 1000 / bd;
        const rows = {
            advOrderBitumen: f(bitT * (1 + waste / 100)) + ' t',
            advOrderMix: f(mixT * (1 + waste / 100)) + ' t',
            advLoose: f(vol * cf) + ' m³',
            advLitres: f(litres, 0) + ' L',
            advDrums: Math.ceil(litres / 200).toLocaleString('en-US') + ' × 200 L',
            advKgM2: f(vol / (L * CONVERSIONS.length[$('lengthUnit').value] * W * CONVERSIONS.length[$('widthUnit').value]) * densKg * B / 100, 2) + ' kg/m²',
            advShortTons: f(bitT * 1.10231) + ' short tons'
        };
        Object.keys(rows).forEach((id) => { if ($(id)) $(id).textContent = rows[id]; });

        const bar = $('mobileBar');
        if (bar) { $('mobileBitumen').textContent = f(bitT) + ' t'; bar.classList.add('show'); }
        last = `Bitumen calculator results\nVolume: ${f(vol)} m³\nTotal mix: ${f(mixT)} t\nBitumen: ${f(bitT)} t (${B}%)\nAggregate: ${f(mixT - bitT)} t\n` +
            `Order bitumen (+${waste}% wastage): ${rows.advOrderBitumen}\nBitumen volume: ${rows.advLitres}\nhttps://bitumencalculator.cloud/`;
    }

    // Wrap the existing calculation so extras update every time it runs
    const original = performCalculation;
    performCalculation = function () { original.apply(this, arguments); extras(); };

    window.copyResults = function () {
        if (!last) return;
        navigator.clipboard?.writeText(last).then(
            () => showToast('Results copied', 'success'),
            () => showToast('Could not copy. Select the text manually.', 'error')
        );
    };

    document.addEventListener('DOMContentLoaded', () => {
        // close the More menu when tapping elsewhere
        document.addEventListener('click', (e) => {
            const m = $('moreMenu');
            if (m && m.open && !m.contains(e.target)) m.open = false;
        });
        $('mixPreset')?.addEventListener('change', (e) => {
            const p = PRESETS[e.target.value];
            if (!p) return;
            $('densityUnit').value = 'kg';
            $('density').value = p[0];
            $('bitumenPercent').value = p[1];
            updateLiveConversions();
            liveCalculate(true);
        });

        ['wastage', 'compaction', 'binderDensity'].forEach((id) => {
            $(id)?.addEventListener('input', () => liveCalculate(true));
        });

        $('currency')?.addEventListener('change', (e) => {
            document.querySelectorAll('.currSym').forEach((el) => { el.textContent = e.target.value; });
        });

        // Re-run once so extras show for the default values
        liveCalculate(true);
    });
})();
