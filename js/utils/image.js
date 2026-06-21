function loadImage(src) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = reject;
        if (typeof src === 'string') {
            img.src = src;
        } else {
            img.src = URL.createObjectURL(src);
        }
    });
}

function getImageData(img, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, width, height);
    return ctx.getImageData(0, 0, width, height);
}

function getPixelColor(imageData, x, y) {
    const { width, height, data } = imageData;
    const px = Math.max(0, Math.min(width - 1, Math.floor(x)));
    const py = Math.max(0, Math.min(height - 1, Math.floor(y)));
    const idx = (py * width + px) * 4;
    return {
        r: data[idx],
        g: data[idx + 1],
        b: data[idx + 2],
        a: data[idx + 3]
    };
}

function extractDominantColors(imageData, numColors = 5) {
    const pixels = imageData.data;
    const colorMap = {};
    
    for (let i = 0; i < pixels.length; i += 4) {
        const r = Math.floor(pixels[i] / 32) * 32;
        const g = Math.floor(pixels[i + 1] / 32) * 32;
        const b = Math.floor(pixels[i + 2] / 32) * 32;
        const key = `${r},${g},${b}`;
        colorMap[key] = (colorMap[key] || 0) + 1;
    }
    
    const sortedColors = Object.entries(colorMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, numColors)
        .map(([key]) => {
            const [r, g, b] = key.split(',').map(Number);
            return { r, g, b };
        });
    
    return sortedColors;
}

function createCenteredLogoImage(logoImg, canvasSize, logoPercent = 0.2) {
    const canvas = document.createElement('canvas');
    canvas.width = canvasSize;
    canvas.height = canvasSize;
    const ctx = canvas.getContext('2d');
    
    const logoPixelSize = Math.floor(canvasSize * logoPercent);
    const logoOffset = Math.floor((canvasSize - logoPixelSize) / 2);
    
    const padding = Math.floor(logoPixelSize * 0.08);
    const innerSize = logoPixelSize - padding * 2;
    
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    const cornerRadius = Math.floor(logoPixelSize * 0.15);
    roundRect(ctx, logoOffset, logoOffset, logoPixelSize, logoPixelSize, cornerRadius);
    ctx.fill();
    
    ctx.strokeStyle = 'rgba(200, 200, 200, 0.5)';
    ctx.lineWidth = Math.max(1, padding * 0.3);
    roundRect(ctx, logoOffset, logoOffset, logoPixelSize, logoPixelSize, cornerRadius);
    ctx.stroke();
    
    const imgAspect = logoImg.width / logoImg.height;
    let drawW, drawH;
    if (imgAspect > 1) {
        drawW = innerSize;
        drawH = innerSize / imgAspect;
    } else {
        drawH = innerSize;
        drawW = innerSize * imgAspect;
    }
    
    const drawX = logoOffset + padding + (innerSize - drawW) / 2;
    const drawY = logoOffset + padding + (innerSize - drawH) / 2;
    
    ctx.drawImage(logoImg, drawX, drawY, drawW, drawH);
    
    return {
        canvas,
        logoRect: {
            x: logoOffset,
            y: logoOffset,
            width: logoPixelSize,
            height: logoPixelSize
        }
    };
}

function imageToDataUrl(img, format = 'image/png') {
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
    return canvas.toDataURL(format);
}

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

export {
    loadImage,
    getImageData,
    getPixelColor,
    extractDominantColors,
    createCenteredLogoImage,
    imageToDataUrl,
    roundRect
};
