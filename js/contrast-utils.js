(function (root) {
    const contrast = root.contrast || {};
    const colors = root.colors;

    contrast.calculateRatio = function (color1, color2) {
        const lum1 = colors.getLuminance(color1.r, color1.g, color1.b);
        const lum2 = colors.getLuminance(color2.r, color2.g, color2.b);

        const brightest = Math.max(lum1, lum2);
        const darkest = Math.min(lum1, lum2);

        const ratio = (brightest + 0.05) / (darkest + 0.05);
        return Math.floor(ratio * 100) / 100;
    };

    contrast.updateRatings = function (ratio, ratingEl) {
        let html = '';

        const aaNormal = ratio >= 4.5;
        html += `<span class="badge ${aaNormal ? 'pass' : 'fail'}">AA Normal ${aaNormal ? '✓' : '✗'}</span>`;

        const aaLarge = ratio >= 3;
        html += `<span class="badge ${aaLarge ? 'pass' : 'fail'}">AA Large ${aaLarge ? '✓' : '✗'}</span>`;

        const aaaNormal = ratio >= 7;
        html += `<span class="badge ${aaaNormal ? 'pass' : 'fail'}">AAA Normal ${aaaNormal ? '✓' : '✗'}</span>`;

        const aaaLarge = ratio >= 4.5;
        html += `<span class="badge ${aaaLarge ? 'pass' : 'fail'}">AAA Large ${aaaLarge ? '✓' : '✗'}</span>`;

        ratingEl.innerHTML = html;
    };

    root.contrast = contrast;
})(window.ContrastMeasure);
