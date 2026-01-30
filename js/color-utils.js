(function (root) {
    const colors = root.colors || {};

    colors.rgbToHex = function (r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    };

    colors.getLuminance = function (r, g, b) {
        const a = [r, g, b].map(function (v) {
            v /= 255;
            return v <= 0.03928
                ? v / 12.92
                : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    };

    colors.updateColorDisplay = function (previewEl, hexEl, color) {
        if (color) {
            const hex = colors.rgbToHex(color.r, color.g, color.b);
            previewEl.style.backgroundColor = hex;
            hexEl.textContent = hex;
        } else {
            previewEl.style.backgroundColor = 'transparent';
            hexEl.textContent = 'Select point';
        }
    };

    root.colors = colors;
})(window.ContrastMeasure);
