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
    const canvasContainer = document.querySelector('.canvas-container');

    const { colors, contrast, image } = window.ContrastMeasure;

    let currentImage = null;
    let selectionState = 0; // 0: none, 1: picking color 1, 2: picking color 2
    let color1 = null;
    let color2 = null;
    let dragCounter = 0;

    setActiveCard(1);
    setCanvasState(false);

    fileInput.addEventListener('change', handleImageUpload);
    canvas.addEventListener('click', handleCanvasClick);
    canvas.addEventListener('mousemove', handleMouseMove);
    canvas.addEventListener('mouseleave', () => magnifier.classList.remove('active'));

    color1Card.addEventListener('click', () => setActiveCard(1));
    color2Card.addEventListener('click', () => setActiveCard(2));

    if (canvasContainer) {
        canvasContainer.addEventListener('dragenter', handleDragEnter);
        canvasContainer.addEventListener('dragover', handleDragOver);
        canvasContainer.addEventListener('dragleave', handleDragLeave);
        canvasContainer.addEventListener('drop', handleDrop);
    }

    function handleImageUpload(e) {
        const file = e.target.files[0];
        loadImageFile(file);
    }

    function loadImageFile(file) {
        if (!file || !file.type.startsWith('image/')) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                currentImage = img;
                renderImage();
                resetState();
                setCanvasState(true);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
    }

    function handleDragEnter(e) {
        if (!hasFileDrag(e)) return;
        e.preventDefault();
        dragCounter += 1;
        canvasContainer.classList.add('drag-over');
    }

    function handleDragOver(e) {
        if (!hasFileDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'copy';
    }

    function handleDragLeave(e) {
        if (!hasFileDrag(e)) return;
        e.preventDefault();
        dragCounter = Math.max(0, dragCounter - 1);
        if (dragCounter === 0) {
            canvasContainer.classList.remove('drag-over');
        }
    }

    function handleDrop(e) {
        if (!hasFileDrag(e)) return;
        e.preventDefault();
        dragCounter = 0;
        canvasContainer.classList.remove('drag-over');
        const file = e.dataTransfer.files[0];
        loadImageFile(file);
    }

    function hasFileDrag(e) {
        return e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    }

    function setCanvasState(hasImage) {
        if (!canvasContainer) return;
        canvasContainer.classList.toggle('empty', !hasImage);
        canvasContainer.classList.toggle('has-image', hasImage);
    }

    function renderImage() {
        image.renderImage(canvas, ctx, currentImage, magnifier);
    }

    function resetState() {
        color1 = null;
        color2 = null;
        colors.updateColorDisplay(color1Preview, color1Hex, null);
        colors.updateColorDisplay(color2Preview, color2Hex, null);
        contrastRatioDisplay.textContent = '-- : 1';
        wcagRatingDisplay.innerHTML = '';
        setActiveCard(1);
    }

    function handleMouseMove(e) {
        if (!currentImage) return;
        image.updateMagnifier(canvas, magnifier, ZOOM_LEVEL, e);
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
            colors.updateColorDisplay(color1Preview, color1Hex, color);
            setActiveCard(2);
        } else {
            color2 = color;
            colors.updateColorDisplay(color2Preview, color2Hex, color);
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

    function calculateAndDisplayContrast() {
        const ratio = contrast.calculateRatio(color1, color2);
        contrastRatioDisplay.textContent = `${ratio} : 1`;
        contrast.updateRatings(ratio, wcagRatingDisplay);
    }

    window.addEventListener('resize', () => {
        if (currentImage) renderImage();
    });
});
