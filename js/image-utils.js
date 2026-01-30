(function (root) {
    const image = root.image || {};

    image.renderImage = function (canvas, ctx, img, magnifier) {
        if (!img) return;

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        if (magnifier) {
            magnifier.style.backgroundImage = `url(${canvas.toDataURL()})`;
            magnifier.style.backgroundRepeat = 'no-repeat';
        }
    };

    image.updateMagnifier = function (canvas, magnifier, zoomLevel, event) {
        const rect = canvas.getBoundingClientRect();
        const containerRect = canvas.parentElement ? canvas.parentElement.getBoundingClientRect() : rect;
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        const actualX = x * scaleX;
        const actualY = y * scaleY;

        magnifier.classList.add('active');

        const magWidth = magnifier.offsetWidth;
        const magHeight = magnifier.offsetHeight;

        const offsetX = rect.left - containerRect.left;
        const offsetY = rect.top - containerRect.top;
        magnifier.style.left = `${offsetX + x - magWidth / 2}px`;
        magnifier.style.top = `${offsetY + y - magHeight / 2}px`;

        const bgWidth = canvas.width * zoomLevel;
        const bgHeight = canvas.height * zoomLevel;
        magnifier.style.backgroundSize = `${bgWidth}px ${bgHeight}px`;

        const bgPosX = -(actualX * zoomLevel) + magWidth / 2;
        const bgPosY = -(actualY * zoomLevel) + magHeight / 2;

        magnifier.style.backgroundPosition = `${bgPosX}px ${bgPosY}px`;
    };

    root.image = image;
})(window.ContrastMeasure);
