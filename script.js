document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('image-upload');
    const canvas = document.getElementById('image-canvas');
    const ctx = canvas.getContext('2d', { willReadFrequently: true });

    const color1Preview = document.getElementById('color-1-preview');
    const color1Hex = document.getElementById('color-1-hex');
    const color1Card = document.getElementById('color-1-card');

    const color2Preview = document.getElementById('color-2-preview');
    const color2Hex = document.getElementById('color-2-hex');
    const color2Card = document.getElementById('color-2-card');

    const contrastRatioDisplay = document.getElementById('contrast-ratio');
    const wcagRatingDisplay = document.getElementById('wcag-rating');

    const magnifier = document.getElementById('magnifier');
    const ZOOM_LEVEL = 4;

    let currentImage = null;
    let selectionState = 0; // 0: none, 1: picking color 1, 2: picking color 2
    let color1 = null; // {r, g, b}
    let color2 = null; // {r, g, b}

    // Initialize with Color 1 active
    setActiveCard(1);

    fileInput.addEventListener('change', handleImageUpload);
    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', () => magnifier.classList.remove('active'));

    // Allow clicking cards to manually switch selection focus
    color1Card.addEventListener('click', () => setActiveCard(1));
    color2Card.addEventListener('click', () => setActiveCard(2));

    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                currentImage = img;
                renderImage();
                resetState();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    function renderImage() {
        if (!currentImage) return;

        // Set canvas to original image dimensions
        canvas.width = currentImage.width;
        canvas.height = currentImage.height;

        // Draw at full resolution
        ctx.drawImage(currentImage, 0, 0);

        // Update magnifier background once
        magnifier.style.backgroundImage = `url(${canvas.toDataURL()})`;
        magnifier.style.backgroundRepeat = 'no-repeat';
    }

    function resetState() {
        color1 = null;
        color2 = null;
        updateColorDisplay(1, null);
        updateColorDisplay(2, null);
        contrastRatioDisplay.textContent = '-- : 1';
        wcagRatingDisplay.innerHTML = '';
        setActiveCard(1);
    }

    function handleMouseMove(e) {
        if (!currentImage) return;

        const rect = canvas.getBoundingClientRect();
        const containerRect = canvas.parentElement.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        // Calculate scale factors
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        // Actual coordinates in the image
        const actualX = x * scaleX;
        const actualY = y * scaleY;

        // Show magnifier
        magnifier.classList.add('active');

        // Position magnifier centered on cursor
        const magWidth = magnifier.offsetWidth;
        const magHeight = magnifier.offsetHeight;

        const offsetX = rect.left - containerRect.left;
        const offsetY = rect.top - containerRect.top;
        magnifier.style.left = `${offsetX + x - magWidth / 2}px`;
        magnifier.style.top = `${offsetY + y - magHeight / 2}px`;

        // Calculate background size (zoomed)
        const bgWidth = canvas.width * ZOOM_LEVEL;
        const bgHeight = canvas.height * ZOOM_LEVEL;
        magnifier.style.backgroundSize = `${bgWidth}px ${bgHeight}px`;

        // Position: center actualX, actualY
        const bgPosX = -(actualX * ZOOM_LEVEL) + magWidth / 2;
        const bgPosY = -(actualY * ZOOM_LEVEL) + magHeight / 2;

        magnifier.style.backgroundPosition = `${bgPosX}px ${bgPosY}px`;
    }

    function handleCanvasClick(e) {
        if (!currentImage) return;

        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const actualX = Math.floor(x * scaleX);
        const actualY = Math.floor(y * scaleY);

        const pixel = ctx.getImageData(actualX, actualY, 1, 1).data;
        const color = { r: pixel[0], g: pixel[1], b: pixel[2] };

        if (selectionState === 1) {
            color1 = color;
            updateColorDisplay(1, color);
            setActiveCard(2); // Auto-advance
        } else {
            color2 = color;
            updateColorDisplay(2, color);
            // Stay on 2 or maybe go back to 1? Let's stay on 2 for easy adjustment
        }

        if (color1 && color2) {
            calculateAndDisplayContrast();
        }
    }

    function setActiveCard(num) {
        selectionState = num;
        if (num === 1) {
            color1Card.classList.add('active');
            color2Card.classList.remove('active');
        } else {
            color1Card.classList.remove('active');
            color2Card.classList.add('active');
        }
    }

    function updateColorDisplay(num, color) {
        const preview = num === 1 ? color1Preview : color2Preview;
        const hexText = num === 1 ? color1Hex : color2Hex;

        if (color) {
            const hex = rgbToHex(color.r, color.g, color.b);
            preview.style.backgroundColor = hex;
            hexText.textContent = hex;
        } else {
            preview.style.backgroundColor = 'transparent';
            hexText.textContent = 'Select point';
        }
    }

    function rgbToHex(r, g, b) {
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
    }

    function getLuminance(r, g, b) {
        const a = [r, g, b].map(function (v) {
            v /= 255;
            return v <= 0.03928
                ? v / 12.92
                : Math.pow((v + 0.055) / 1.055, 2.4);
        });
        return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
    }

    function calculateAndDisplayContrast() {
        const lum1 = getLuminance(color1.r, color1.g, color1.b);
        const lum2 = getLuminance(color2.r, color2.g, color2.b);

        const brightest = Math.max(lum1, lum2);
        const darkest = Math.min(lum1, lum2);

        const ratio = (brightest + 0.05) / (darkest + 0.05);
        const roundedRatio = Math.floor(ratio * 100) / 100; // Truncate to 2 decimal places

        contrastRatioDisplay.textContent = `${roundedRatio} : 1`;

        updateRatings(roundedRatio);
    }

    function updateRatings(ratio) {
        let html = '';

        // AA Normal (4.5:1)
        const aaNormal = ratio >= 4.5;
        html += `<span class="badge ${aaNormal ? 'pass' : 'fail'}">AA Normal ${aaNormal ? '✓' : '✗'}</span>`;

        // AA Large (3:1)
        const aaLarge = ratio >= 3;
        html += `<span class="badge ${aaLarge ? 'pass' : 'fail'}">AA Large ${aaLarge ? '✓' : '✗'}</span>`;

        // AAA Normal (7:1)
        const aaaNormal = ratio >= 7;
        html += `<span class="badge ${aaaNormal ? 'pass' : 'fail'}">AAA Normal ${aaaNormal ? '✓' : '✗'}</span>`;

        // AAA Large (4.5:1)
        const aaaLarge = ratio >= 4.5;
        html += `<span class="badge ${aaaLarge ? 'pass' : 'fail'}">AAA Large ${aaaLarge ? '✓' : '✗'}</span>`;

        wcagRatingDisplay.innerHTML = html;
    }

    // Handle window resize
    window.addEventListener('resize', () => {
        if (currentImage) renderImage();
    });
});
